// Read-only integrity checks for the missing-palace-candidates-v1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/missing-palace-candidates-v1/validate-missing-palace-candidates.mjs
// Structure, status and licensing guards only. A pass is not human review, expert verification, a MET gate or release.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/missing-palace-candidates-v1';
export const CLASSES = ['ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'INSUFFICIENT_EVIDENCE', 'BLOCKED_HARM_POLICY'];
export const PALACES = ['tu_tuc', 'tat_ach', 'phu_mau'];
const FORBIDDEN = [
  /"(approved|verified|humanVerified|expertApproved|sourceVerified|applied|releaseAuthorized|publicRelease)"\s*:\s*true/,
  /"(recorded|gateStatus)"\s*:\s*"MET"/,
];
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const HAN_ALLOWED = ['紫微斗數全書'];

export function checkPacket(dir = DIR) {
  const p = [];
  for (const f of ['README.md', 'CANDIDATES.json']) if (!fs.existsSync(path.join(dir, f))) p.push(`missing ${f}`);
  if (p.length) return p;
  for (const f of fs.readdirSync(dir)) {
    const buf = fs.readFileSync(path.join(dir, f)); const s = buf.toString('utf8');
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${f}`);
    if (!/\.(md|json|mjs)$/.test(f)) p.push(`unexpected file type: ${f}`);
    if (!f.endsWith('.mjs')) {
      for (const re of FORBIDDEN) if (re.test(s)) p.push(`forbidden claim in ${f}`);
      let h = s; for (const a of HAN_ALLOWED) h = h.split(a).join(' ');
      for (const m of h.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${f}`);
    }
  }
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, 'CANDIDATES.json'), 'utf8')); } catch { return [...p, 'invalid JSON: CANDIDATES.json']; }
  const c = Array.isArray(d.candidates) ? d.candidates : [];
  if (!c.length) p.push('no candidates');
  const ids = new Set();
  for (const x of c) {
    if (ids.has(x.candidateId)) p.push(`duplicate candidateId ${x.candidateId}`); ids.add(x.candidateId);
    if (!PALACES.includes(x.palace)) p.push(`unknown palace ${x.palace} in ${x.candidateId}`);
    const cls = typeof x.classification === 'string' ? x.classification : x.classification?.class ?? x.classification?.state;
    if (!CLASSES.includes(cls)) p.push(`unknown classification ${JSON.stringify(x.classification)} in ${x.candidateId}`);
    if (!Number.isInteger(x.line)) p.push(`non-integer line in ${x.candidateId}`);
  }
  return [...new Set(p)];
}

export function runCounts(dir = DIR, run = (f) => spawnSync(process.execPath, [f], { encoding: 'utf8' })) {
  const f = path.join(dir, 'counts.mjs');
  if (!fs.existsSync(f)) return [];
  const r = run(f); return r.status === 0 ? [] : [`counts.mjs failed (exit ${r.status})`];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = [...checkPacket(), ...runCounts()];
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log('missing-palace-candidates-v1 checks PASSED');
}
