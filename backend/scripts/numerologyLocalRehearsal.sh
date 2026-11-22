#!/usr/bin/env bash
# Disposable loopback-only rehearsal using a createApp wrapper and Vite preview.
# It is not a deployed server, production reverse proxy, or live staging check.
set -Eeuo pipefail

repo=$(git rev-parse --show-toplevel)
if [[ $# -ne 2 ]]; then
  echo 'Usage: bash backend/scripts/numerologyLocalRehearsal.sh <post-861-commit> <pre-861-commit>' >&2
  exit 2
fi
current=$(git -C "$repo" rev-parse --verify "$1^{commit}")
rollback=$(git -C "$repo" rev-parse --verify "$2^{commit}")
if [[ "$current" == "$rollback" ]]; then echo 'Use two distinct commits.' >&2; exit 2; fi
for executable in git tar node npm curl; do command -v "$executable" >/dev/null || { echo "Missing $executable" >&2; exit 2; }; done
work=$(mktemp -d "${TMPDIR:-/tmp}/numerology-rehearsal.XXXXXXXX")
backend_pid=''
frontend_pid=''
cleanup() {
  for pid in "$frontend_pid" "$backend_pid"; do
    if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
  done
  rm -rf -- "$work"
}
trap cleanup EXIT

# Bind to loopback only. Allocated ports are released before starting each process.
allocate_port() { node --input-type=module -e "import net from 'node:net'; const s=net.createServer(); s.listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})"; }
api_port=$(allocate_port)
web_port=$(allocate_port)
if [[ "$api_port" == "$web_port" ]]; then echo 'Allocated duplicate ports; retry.' >&2; exit 1; fi
api="http://127.0.0.1:$api_port"
web="http://127.0.0.1:$web_port"
mkdir -p "$work/current" "$work/rollback"
git -C "$repo" archive "$current" | tar -x -C "$work/current"
git -C "$repo" archive "$rollback" | tar -x -C "$work/rollback"
for tree in current rollback; do
  (cd "$work/$tree/backend" && npm ci --no-audit --no-fund > "$work/$tree-backend-install.log" 2>&1)
  (cd "$work/$tree/frontend" && npm ci --no-audit --no-fund > "$work/$tree-frontend-install.log" 2>&1)
  (cd "$work/$tree/frontend" && VITE_API_BASE_URL="$api" npm run build > "$work/$tree-build.log" 2>&1)
  echo "PASS $tree production frontend build"
done
cat > "$work/server.mjs" <<'SERVER'
import { pathToFileURL } from 'node:url';
const root = process.env.NUM_REHEARSAL_ROOT;
const from = path => import(pathToFileURL(`${root}/backend/${path}`).href);
const { initDatabase } = await from('src/db/sqlite.js');
const { createApp } = await from('src/app.js');
const { defaultV3Release } = await from('src/knowledge/v3Release/v3Runtime.js');
initDatabase();
try { defaultV3Release.warm(); } catch (e) { console.error('pre-warm failed:', e?.message); }
createApp().listen(Number(process.env.PORT), '127.0.0.1');
SERVER
wait_ready() {
  local url=$1 pid=$2
  for _ in {1..90}; do
    if ! kill -0 "$pid" 2>/dev/null; then echo 'Process exited before readiness' >&2; return 1; fi
    if curl --fail --silent "$url" > /dev/null; then return 0; fi
    sleep 1
  done
  echo "Timed out waiting for $url" >&2; return 1
}
start_backend() {
  local tree=$1
  NUM_REHEARSAL_ROOT="$work/$tree" SQLITE_PATH="$work/$tree.sqlite" PORT="$api_port" node "$work/server.mjs" > "$work/backend.log" 2>&1 & backend_pid=$!
  wait_ready "$api/api/health" "$backend_pid" || { cat "$work/backend.log" >&2; return 1; }
}
stop_backend() { kill "$backend_pid"; wait "$backend_pid" 2>/dev/null || true; backend_pid=''; }
start_frontend() {
  local tree=$1
  (cd "$work/$tree/frontend" && exec ./node_modules/.bin/vite preview --host 127.0.0.1 --port "$web_port" --strictPort) > "$work/frontend.log" 2>&1 & frontend_pid=$!
  wait_ready "$web/than-so-hoc" "$frontend_pid" || { cat "$work/frontend.log" >&2; return 1; }
}
stop_frontend() { kill "$frontend_pid"; wait "$frontend_pid" 2>/dev/null || true; frontend_pid=''; }
verify_withheld() {
  NUM_REHEARSAL_API="$api" node --input-type=module <<'VERIFY'
import assert from 'node:assert/strict';
const response = await fetch(`${process.env.NUM_REHEARSAL_API}/api/numerology/calculate`, {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({birthDate:{year:1990,month:6,day:15},targetDate:'2026-10-13'})});
const body = await response.json();
assert.equal(response.status,200); assert.equal(body.contentVersion,null); assert.equal(body.metrics.lifePath.value,4); assert.equal(body.metrics.lifePath.meaning,null); assert.equal(body.metrics.lifePath.meaningStatus,'withheld');
VERIFY
}
verify_release_marker() {
  NUM_REHEARSAL_API="$api" NUM_REHEARSAL_EXPECT_MARKER="$1" node --input-type=module <<'VERIFY'
import assert from 'node:assert/strict';
const response = await fetch(`${process.env.NUM_REHEARSAL_API}/api/numerology/meanings/p1/22`);
const body = await response.json();
assert.equal(response.status, 200);
assert.equal(body.meaningStatus, 'experimental_editorial');
if (process.env.NUM_REHEARSAL_EXPECT_MARKER === 'present') {
  assert.deepEqual(body.calculationReachability, {status:'unreachable',policy:'component-reduce-root-age-v1'});
} else {
  assert.equal(Object.hasOwn(body, 'calculationReachability'), false);
}
VERIFY
}
verify_browser() {
  local tree=$1
  (cd "$work/$tree/frontend" && NUM_REHEARSAL_WEB="$web" node --input-type=module <<'BROWSER'
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const executablePath = process.env.NUM_REHEARSAL_CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({headless:true, ...(executablePath ? {executablePath} : {})});
try {
  const page = await browser.newPage();
  for (let attempt=0; attempt<2; attempt++) {
    if (!attempt) { const r=await page.goto(`${process.env.NUM_REHEARSAL_WEB}/than-so-hoc`); assert.equal(r.status(),200); }
    else await page.reload();
    await page.locator('#num-day').fill('15'); await page.locator('#num-month').fill('6'); await page.locator('#num-year').fill('1990');
    const pending=page.waitForResponse(r=>r.url().endsWith('/api/numerology/calculate'));
    await page.getByRole('button',{name:'Xem kết quả'}).click();
    assert.equal((await pending).status(),200);
    await page.getByRole('status',{name:'Đường đời',exact:true}).waitFor();
    assert.equal(await page.getByRole('status',{name:'Đường đời',exact:true}).textContent(),'4');
  }
} finally { await browser.close(); }
BROWSER
  )
}
echo "Rehearsal current=$current rollback=$rollback"
start_backend current
node "$work/current/backend/scripts/numerologySmoke.mjs" "$api"
verify_release_marker present
echo 'PASS current artifact has post-861 reachability marker'
start_frontend current
verify_browser current
echo 'PASS current direct SPA navigation, refresh and calculation'
stop_frontend
stop_backend
printf ' ' >> "$work/current/backend/src/numerology/data/catalog.vi.json"
start_backend current
verify_withheld
echo 'PASS altered catalog fails closed with arithmetic available'
stop_backend
rm "$work/current/backend/src/numerology/data/catalog.vi.json"
start_backend current
verify_withheld
echo 'PASS missing catalog fails closed with arithmetic available'
stop_backend
start_backend rollback
node "$work/current/backend/scripts/numerologySmoke.mjs" "$api"
verify_release_marker absent
echo 'PASS rollback artifact lacks post-861 reachability marker'
start_frontend rollback
verify_browser rollback
echo 'PASS rollback artifact SPA, refresh and calculation'
stop_frontend
stop_backend
echo 'PASS disposable rehearsal; no proxy quota, live staging or production claim'
