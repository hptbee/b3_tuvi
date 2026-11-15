import { request } from 'node:http';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';
import { localRequestAllowed } from '../localPreviewServer.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const configFile = resolve(root, 'vite.config.js');
const statusWithHeaders = (url, headers) => new Promise((resolveStatus, reject) => {
  const req = request(url, { headers }, res => { res.resume(); resolveStatus(res.statusCode); });
  req.on('error', reject); req.end();
});
// Preserve alternate separators and dot segments instead of a URL client's normalization.
const rawResponse = (base, path) => new Promise((resolveResponse, reject) => {
  const url = new URL(base);
  const req = request({hostname: url.hostname, port: url.port, path}, res => {
    const chunks = [];
    res.on('data', chunk => chunks.push(chunk));
    res.on('end', () => resolveResponse({status: res.statusCode, body: Buffer.concat(chunks).toString()}));
  });
  req.on('error', reject); req.end();
});
test('loopback workflow checks connection, Host and Origin', () => {
  const local = { socket: { remoteAddress: '127.0.0.1' }, headers: { host: 'localhost:5173' } };
  assert.equal(localRequestAllowed(local), true);
  assert.equal(localRequestAllowed({ ...local, socket: { remoteAddress: '10.0.0.1' } }), false);
  assert.equal(localRequestAllowed({ ...local, headers: { host: 'attacker.example' } }), false);
  assert.equal(localRequestAllowed({ ...local, headers: { host: 'attacker.example@localhost' } }), false);
  assert.equal(localRequestAllowed({ ...local, headers: { ...local.headers, origin: 'https://attacker.example' } }), false);
});
test('real internal Vite server accepts loopback requests and denies foreign Host/Origin', async () => {
  const server = await createServer({ root, configFile, mode: 'internal-preview', logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
  try {
    await server.listen();
    const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
    assert.equal((await fetch(url)).status, 200);
    assert.equal(await statusWithHeaders(url, { Host: 'attacker.example' }), 403);
    assert.equal((await fetch(url, { headers: { Origin: 'https://attacker.example' } })).status, 403);
  } finally { await server.close(); }
});
test('ordinary dev blocks case, encoded and Windows filesystem aliases even with a wider Vite allowlist', async () => {
  const server = await createServer({root, configFile, mode: 'development', logLevel: 'error', server: {port: 0, host: '127.0.0.1', fs: {allow: [resolve(root, '..')]}}});
  try {
    await server.listen();
    const base = `http://127.0.0.1:${server.httpServer.address().port}`;
    const repo = resolve(root, '..').replaceAll('\\', '/');
    const targets = [
      'frontend/src/preview/p5Registry.js',
      'frontend/src/test/v3PublicHost.mjs',
      'frontend/src/tuvi/v3PreviewData.js',
      'frontend/src/tuvi/v3PreviewHostIds.js',
      'frontend/.v3-preview/provider.js',
      'backend/src/knowledge/semantics/interpretationV3/temporalContext.js',
      'docs/knowledge/releases/ai-reviewers.json',
      'docs/knowledge/research/v3-p7-temporal-domain/fixtures.authored.json'
    ];
    const paths = ['/src/Preview/p5Registry.js', '/SRC/PREVIEW/p5Registry.js', '/src/preview/../Preview/p5Registry.js', '/src//preview/p5Registry.js', '/src/%50review/p5Registry.js', '/src/%2550review/p5Registry.js', '/src%5cPreview%5cp5Registry.js', '/src/tuvi/v3Preview.js', '/src/tuvi/v3PalacePreview.js', '/src/tuvi/v3ChartPreview.js'];
    for (const target of targets) {
      const file = `${repo}/${target}`;
      paths.push(`/@fs/${file}`, `/@fs${file.replaceAll('/', '\\')}`, `/@fs/${file.replaceAll('/', '%5c')}`, `/@fs/${file.toUpperCase()}`);
    }
    for (const path of paths) {
      const response = await rawResponse(base, path + '?raw');
      assert.equal(response.status, 403, path);
      assert.doesNotMatch(response.body, /P5_SOURCE_BINDING|prepareTemporalNatal|claude-opus-editorial|SYNTHETIC|<!doctype html>/i, path);
    }
    for (const path of ['/src/%zz/preview/x', '/%252525252ev3-preview/provider.js']) assert.equal((await rawResponse(base, path)).status, 400, path);
    for (const path of ['/src/main.jsx?raw', '/src/tuvi/v3PublicInterpretations.js?raw', `/@fs/${root.replaceAll('\\', '/')}/src/tuvi/v3PublicInterpretations.js?raw`, '/la-so']) {
      assert.equal((await rawResponse(base, path)).status, 200, `public control ${path}`);
    }
  } finally {await server.close();}
});
test('internal workflow rejects an external network bind', async () => {
  await assert.rejects(createServer({ root, configFile, mode: 'internal-preview', server: { host: '0.0.0.0' }, logLevel: 'error' }), /network binding is forbidden/);
});
test('ordinary dev denies direct preview/provider and raw /@fs routes', async () => {
  const server = await createServer({ root, configFile, mode: 'development', logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
  try {
    await server.listen();
    const url = `http://127.0.0.1:${server.httpServer.address().port}`;
    for (const path of ['/src/preview/InternalV3Inspector.jsx', '/src/preview/InternalV3ChartInspector.jsx', '/src/preview/p5Registry.js', '/src/preview/natalEvidence.js', '/src/preview/natalRegistry.js', '/src/preview/NatalRelationEvidence.jsx', '/src/preview/InternalTemporalInspector.jsx', '/src/preview/temporalPreview.js', '/src/preview/temporalRegistry.js', '/src/preview/InternalReleasedSynthesisInspector.jsx', '/src/preview/InternalTemporalEvaluationInspector.jsx', '/src/preview/privateSynthesisPreview.js', '/src/preview/PrivateSynthesis.css', '/.v3-preview/provider.js?raw', `/@fs${root}/.v3-preview/provider.js`, '/%2ev3-preview/provider.js', '/%252ev3-preview/provider.js']) {
      assert.equal((await fetch(url + path)).status, 403, path);
    }
    for(const file of ['temporalContext.js','temporal-context.v1.schema.json','preview/temporal.js','temporalClauseContract.js','temporalClauseReadiness.js','preview/temporalReadiness.js','temporalEvaluation.js','preview/temporalEvaluation.js','temporalNatalOverlay.js','preview/temporalNatalOverlay.js','preview/releasedSynthesis.js','preview/synthesisWorker.js','preview/transport.js']) {
      const path=`/@fs${resolve(root,'..')}/backend/src/knowledge/semantics/interpretationV3/${file}?raw`;
      assert.equal((await fetch(url+path)).status,403,path);
    }
    const synthesisPath=`/@fs${resolve(root,'..')}/backend/src/interpretation/releasedSynthesis.js?raw`;
    assert.equal((await fetch(url+synthesisPath)).status,403,synthesisPath);
  } finally { await server.close(); }
});
for (const mode of ['production', 'internal-preview']) test(`production build removes the preview/provider graph even with mode ${mode}`, async () => {
  const result = await build({ root, configFile, mode, logLevel: 'error', build: { write: false } });
  const outputs = Array.isArray(result) ? result.flatMap(r => r.output) : result.output;
  assert.ok(outputs.some(item=>item.type==='chunk'&&Object.keys(item.modules).some(id=>id.endsWith('/v3PublicInterpretations.js'))),'public V3 presentation must be built independently of the private graph');
  for (const item of outputs) {
    if (item.type === 'chunk') {
      assert.ok(!Object.keys(item.modules).some(id => id.includes('/src/test/') || id.includes('/docs/knowledge/research/') || id.includes('/backend/') || id.includes('/src/preview/') || id.includes('/.v3-preview/') || id.endsWith('/v3PalacePreview.js') || id.endsWith('/v3ChartPreview.js') || id.endsWith('/v3PreviewData.js') || id.endsWith('/v3PreviewHostIds.js')), item.fileName);
      assert.doesNotMatch(item.code, /v3-temporal-readiness\/1|v3-temporal-evaluation-preview\/1|b3\.temporal-evaluation\/1|b3\.temporal-evaluation-request\/1|b3\.temporal-natal-overlay\/1|v3-temporal-natal-overlay-preview\/1|v3-released-synthesis-preview\/1|b3\.private-released-synthesis\/1|Tổng hợp luận giải đã phát hành|Đánh giá thời hạn nội bộ|Hồ sơ mười hai cung|RELEASED_SYNTHESIS_WARMING|b3\.temporal-clause-readiness\/1|v3-temporal-preview\/1|b3\.temporal-context\/1|Kiểm tra vị trí thời hạn|P7-C-CLASSICAL|SYN_F3_FIXTURE_ONLY|H-MC-0[123]|H-HOUR-0[12]|b3\.natal-relation-preview|廉貞同福薄|Toàn Thư ghi: Tham Lang đồng cung Liêm Trinh|v3-chart-preview\/1|P5_SOURCE_BINDING|Tổng quan chứng cứ V3|v3-palace-preview\/1|Chứng cứ cung V3|v3-preview\/1|SYNTHETIC:|Xem trước diễn giải V3 nội bộ|virtual:internal-v3/);
    } else if (typeof item.source === 'string') assert.doesNotMatch(item.source, /\.v3-preview|SYNTHETIC:/);
  }
});
