// Independent acceptance probes for PC-001 (LF knowledge bytes / stored decision replay on a CRLF checkout)
// and PC-008 (scalar meaning query parameters, no double decoding of route parameters).
// Audit record: docs/engineering/quality/PC_ACCEPTANCE_AUDIT.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const git = (args, cwd = repoRoot) => execFileSync('git', args, { cwd, stdio: 'pipe', encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// ---------------------------------------------------------------------------------------------
// PC-001 — exact LF knowledge bytes on a checkout that forces core.autocrlf=true.
// ---------------------------------------------------------------------------------------------

let crlfCheckout = null;
function crlfClone() {
    if (crlfCheckout) return crlfCheckout;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc001-crlf-'));
    git(['-c', 'core.autocrlf=true', 'clone', '--quiet', '--no-checkout', '--shared', repoRoot, dir]);
    git(['config', 'core.autocrlf', 'true'], dir);
    git(['config', 'core.eol', 'crlf'], dir);
    // Attributes must exist before the knowledge files are written, as in a normal checkout.
    git(['checkout', '--quiet', 'HEAD', '--', '.gitattributes'], dir);
    git(['checkout', '--quiet', 'HEAD', '--', 'docs/knowledge'], dir);
    crlfCheckout = dir;
    return dir;
}
test.after(() => { if (crlfCheckout) fs.rmSync(crlfCheckout, { recursive: true, force: true }); });

function storedDecisionInputs(knowledgeRoot) {
    const manifest = JSON.parse(fs.readFileSync(path.join(knowledgeRoot, 'combination-passages.json'), 'utf8'));
    const files = fs.readdirSync(path.join(knowledgeRoot, 'decisions')).filter((name) => name.endsWith('.json')).sort();
    return files.map((file) => {
        const slug = file.replace(/\.json$/, '');
        const decision = JSON.parse(fs.readFileSync(path.join(knowledgeRoot, 'decisions', file), 'utf8'));
        const passage = manifest.entries.find((entry) => entry.claimId === decision.subjectId);
        const spanPath = path.join(knowledgeRoot, passage.spanFile.replace('docs/knowledge/', ''));
        const promptPath = path.join(knowledgeRoot, 'reviews', slug, 'prompt-v1.txt');
        return {
            slug, decision, spanPath, promptPath,
            reviews: ['review-a.json', 'review-b.json'].map((name) => JSON.parse(fs.readFileSync(path.join(knowledgeRoot, 'reviews', slug, name), 'utf8')))
        };
    });
}

test('PC-001 control: the forced CRLF checkout really converts unprotected LF text', () => {
    const dir = crlfClone();
    // DECISION_REVALIDATION.md is LF in Git and has no eol attribute, so CRLF conversion must apply to it.
    const bytes = fs.readFileSync(path.join(dir, 'docs/knowledge/DECISION_REVALIDATION.md'));
    assert.ok(bytes.includes(Buffer.from('\r\n')), 'expected CRLF conversion to be active in the probe checkout');
});

test('PC-001: every stored decision span and prompt keeps LF bytes and its recorded digest on a CRLF checkout', () => {
    const dir = crlfClone();
    const inputs = storedDecisionInputs(path.join(dir, 'docs/knowledge'));
    assert.ok(inputs.length >= 20, `expected the stored decision set, got ${inputs.length}`);
    for (const { slug, decision, spanPath, promptPath } of inputs) {
        const spanBytes = fs.readFileSync(spanPath);
        const promptBytes = fs.readFileSync(promptPath);
        assert.equal(spanBytes.includes(13), false, `${slug} span has CR bytes`);
        assert.equal(promptBytes.includes(13), false, `${slug} prompt has CR bytes`);
        const span = spanBytes.toString('utf8').replace(/\n$/, '');
        assert.equal(sha256(span), decision.sourceDigest, `${slug} digest drift on CRLF checkout`);
        // Byte-identical to the committed blob, not merely hash-equal after some normalization.
        const rel = path.relative(dir, spanPath).replace(/\\/g, '/');
        assert.equal(spanBytes.toString('utf8'), git(['show', `HEAD:${rel}`]), `${slug} span differs from the Git blob`);
    }
});

test('PC-001: original stored decisions replay through the real comparator from CRLF-checkout bytes', async () => {
    const { verifyDecisionBinding } = await import('../src/knowledge/decisionIntegrity.js');
    const { reviewBaseline } = await import('../src/knowledge/extractionBaseline.js');
    const dir = crlfClone();
    // Same fallback anchors as the canonical replay (backend/test/storedDecision.test.mjs).
    const fallbackAnchors = ['Cung Mệnh hay Quan Lộc an tại Hợi có Nguyệt tọa thủ', 'xa lánh Tuần', 'Sát tinh và Bại tinh', 'Khoa, Quyền, Lộc'];
    let accepted = 0;
    for (const { slug, decision, spanPath, promptPath, reviews } of storedDecisionInputs(path.join(dir, 'docs/knowledge'))) {
        const span = fs.readFileSync(spanPath, 'utf8').replace(/\n$/, '');
        const prompt = fs.readFileSync(promptPath, 'utf8');
        assert.equal(prompt.split('SPAN:\n')[1]?.replace(/\n$/, ''), span, `${slug} prompt span`);
        const baseline = reviewBaseline({ span, prompt, editionId: decision.editionId, schoolId: decision.schoolId,
            locator: decision.locator, sourceDigest: decision.sourceDigest, fallbackAnchors });
        const binding = verifyDecisionBinding({ record: decision, reviews, storedSpan: span, baseline });
        assert.equal(binding.ok, true, `${slug} ${binding.reason || ''}`);
        assert.equal(binding.compared.decision, decision.decision, slug);
        if (decision.decision === 'AI_ACCEPTED') accepted += 1;

        // Negative control: the same comparator must reject the bytes a CRLF checkout would have produced
        // without the attribute, proving the digest binding is byte-sensitive and the protection matters.
        if (span.includes('\n') && decision.decision === 'AI_ACCEPTED') {
            const crlfBinding = verifyDecisionBinding({ record: decision, reviews, storedSpan: span.replace(/\n/g, '\r\n'), baseline });
            assert.equal(crlfBinding.ok, false, `${slug} accepted CRLF bytes`);
        }
    }
    assert.ok(accepted > 0, 'expected at least one AI_ACCEPTED decision to be replayed');
});

const LF_ENFORCING_PACKETS = [
    'citation-readiness-v1', 'human-review-preparation-v1', 'knowledge-wave-3', 'knowledge-wave-3-1',
    'source-reproducibility-v1', 'source-reproducibility-v2', 'source-reproducibility-v3',
    'targeted-closure-v1', 'vietnamese-editorial-adjudication-v1'
];
function crBearingPacketFiles(dir) {
    const offenders = [];
    for (const packet of LF_ENFORCING_PACKETS) {
        const root = path.join(dir, 'docs/knowledge/research', packet);
        if (!fs.existsSync(root)) continue;
        (function walk(d) {
            for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
                const full = path.join(d, entry.name);
                if (entry.isDirectory()) walk(full);
                else if (fs.readFileSync(full).includes(13)) offenders.push(path.relative(dir, full).replace(/\\/g, '/'));
            }
        })(root);
    }
    return offenders;
}

// Regression for audit gap G1: research packets whose own validators reject CR bytes were not covered by an eol=lf
// attribute, so a core.autocrlf=true checkout broke them (the local failure of validate-research.test.mjs
// "real base-anchored CLI ..."). .gitattributes now applies text=auto eol=lf to docs/knowledge/research/**.
test('PC-001 scope: LF-enforcing research packets keep LF bytes on a CRLF checkout', () => {
    const offenders = crBearingPacketFiles(crlfClone());
    assert.deepEqual(offenders.slice(0, 5), [], `${offenders.length} CR-bearing files in LF-enforcing packets`);
});

// ---------------------------------------------------------------------------------------------
// PC-008 — retained private lookup contracts and the production withholding boundary.
// The legacy handlers are tested in isolation, never enabled on the public application.
// ---------------------------------------------------------------------------------------------

const userDbFiles = ['tuvi.sqlite', 'tuvi.sqlite-wal'].map((name) => path.join(repoRoot, 'backend/data', name));
const statOf = (file) => (fs.existsSync(file) ? (({ size, mtimeMs }) => ({ size, mtimeMs }))(fs.statSync(file)) : null);
const userDbBefore = userDbFiles.map(statOf);

const testDbPath = path.join(os.tmpdir(), `tuvi-pc008-${process.pid}-${Date.now()}.sqlite`);
process.env.SQLITE_PATH = testDbPath;
const sqlite = await import('../src/db/sqlite.js');
const repo = await import('../src/db/repositories.js');
const { createApp } = await import('../src/app.js');
const { default: express } = await import('express');
const { default: meaningRoutes } = await import('../src/routes/meaningRoutes.js');
const { apiErrorHandler } = await import('../src/http/apiErrors.js');
sqlite.initDatabase();
repo.upsertStar({ name: 'Tử Vi', basic_meaning: 'Sao chủ.', palace_meanings: { Mệnh: 'Tại Mệnh.', 'Phụ Mẫu': 'Tại Phụ Mẫu.' } });
repo.upsertStar({ name: 'Sao A', basic_meaning: 'Decoded A star.', palace_meanings: {} });
repo.upsertStar({ name: 'Sao %41', basic_meaning: 'Literal percent-41 star.', palace_meanings: {} });
repo.upsertStar({ name: '100%', basic_meaning: 'Literal hundred percent star.', palace_meanings: {} });
repo.upsertPalace({ palace_name: 'MỆNH', short_name: 'Mệnh', core_meaning: 'Cung mệnh.' });
repo.upsertPalace({ palace_name: 'THÂN', short_name: 'Thân', core_meaning: 'Cung thân.' });
repo.upsertPalace({ palace_name: 'A', short_name: 'A', core_meaning: 'Decoded A palace.' });
repo.upsertPalace({ palace_name: '%41', short_name: '%41', core_meaning: 'Literal percent-41 palace.' });
const horoscopesBefore = repo.countHoroscopes();

const legacyApp = express();
legacyApp.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
legacyApp.use('/api/meanings', meaningRoutes);
legacyApp.use(apiErrorHandler);
const listen = (app) => new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const server = await listen(legacyApp);
const publicServer = await listen(createApp());
const base = `http://127.0.0.1:${server.address().port}`;
const publicBase = `http://127.0.0.1:${publicServer.address().port}`;
const quietLogs = () => { const saved = [console.log, console.error, console.warn]; console.log = console.error = console.warn = () => {}; return () => { [console.log, console.error, console.warn] = saved; }; };
async function get(pathname, origin = base) {
    const restore = quietLogs();
    try {
        const response = await fetch(`${origin}${pathname}`);
        const raw = await response.text();
        let body = null;
        try { body = JSON.parse(raw); } catch { /* keep null */ }
        return { status: response.status, type: response.headers.get('content-type') || '', cache: response.headers.get('cache-control'), raw, body };
    } finally { restore(); }
}
const enc = encodeURIComponent;

test.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await new Promise((resolve) => publicServer.close(resolve));
    sqlite.closeDatabase();
    for (const suffix of ['', '-wal', '-shm']) fs.rmSync(testDbPath + suffix, { force: true });
});

test('PC-008 public boundary: malformed, repeated and encoded lookup names remain withheld', async () => {
    const cases = [
        '/api/meanings/star/%E0%A4',
        '/api/meanings/palace/%',
        '/api/meanings/star/%zz',
        `/api/meanings/star/${enc('Tử Vi')}?palace=a&palace=b`,
        `/api/meanings/v2/star/${enc('Tử Vi')}?palace=a&palace=b`,
        `/api/meanings/star/${enc('Tử Vi')}?palace[a]=${enc('Mệnh')}`,
        `/api/meanings/star/${enc('Sao %41')}`,
        `/api/meanings/palace/${enc('%41')}`,
        `/api/meanings/v2/star/${enc('100%')}`,
        `/api/meanings/v2/palace/${enc('Mệnh / Thân')}`
    ];
    for (const route of cases) {
        const res = await get(route, publicBase);
        assert.equal(res.status, 403, route);
        assert.equal(res.cache, 'no-store', route);
        assert.match(res.type, /application\/json/, route);
        assert.deepEqual(res.body, {
            error: 'Interpretation content is not publicly released.', code: 'INTERPRETATION_WITHHELD'
        }, route);
        assert.doesNotMatch(res.raw, /Literal|Decoded|URIError|node_modules/, route);
    }
});

test('PC-008: repeated palace query on the legacy star route rejects with a clean 400 JSON body', async () => {
    const cases = [
        `/api/meanings/star/${enc('Tử Vi')}?palace=${enc('Mệnh')}&palace=${enc('Tài Bạch')}`,
        `/api/meanings/star/${enc('Tử Vi')}?palace=${enc('Mệnh')}&palace=${enc('Mệnh')}`,
        `/api/meanings/star/${enc('Tử Vi')}?palace=&palace=`,
        `/api/meanings/star/${enc('Tử Vi')}?palace=a&palace=b&palace=c`,
        `/api/meanings/star/${enc('Không Có Sao')}?palace=a&palace=b`,
        `/api/meanings/star/${enc('100%')}?palace=a&palace=b`
    ];
    for (const url of cases) {
        const res = await get(url);
        assert.equal(res.status, 400, url);
        assert.match(res.type, /application\/json/, url);
        assert.equal(res.body?.code, 'INVALID_PALACE', url);
        assert.equal(typeof res.body?.error, 'string', url);
        assert.deepEqual(Object.keys(res.body).sort(), ['code', 'error'], url);
        assert.doesNotMatch(res.raw, /TypeError|stack|split is not a function|at \w+ \(/, url);
    }
});

test('PC-008: repeated palace query on the v2 star route rejects with a clean 400 JSON body', async () => {
    const res = await get(`/api/meanings/v2/star/${enc('Tử Vi')}?palace=${enc('Mệnh')}&palace=${enc('Tài Bạch')}`);
    assert.equal(res.status, 400);
    assert.equal(res.body?.code, 'INVALID_PALACE');
    assert.equal(res.cache, 'no-store');
});

test('PC-008: bracket-style palace keys do not crash the lookup', async () => {
    for (const query of ['palace[]=Mệnh', 'palace[a]=Mệnh', 'palace[]=a&palace[]=b']) {
        const res = await get(`/api/meanings/star/${enc('Tử Vi')}?${query.replace('Mệnh', enc('Mệnh'))}`);
        assert.ok(res.status === 200 || res.status === 400, `${query} -> ${res.status}`);
        assert.ok(res.body && typeof res.body === 'object', query);
    }
});

test('PC-008: literal percent star and palace names do not throw and are echoed literally', async () => {
    for (const name of ['%', '100%', '%E0%A4', '%%', '%zz', '50%25', '%C3']) {
        const star = await get(`/api/meanings/star/${enc(name)}`);
        assert.equal(star.status, 200, `star ${name}`);
        if (name === '100%') assert.equal(star.body.text.includes('Literal hundred percent'), true);
        else assert.equal(star.body.text, `Chưa có dữ liệu hồ sơ cho sao ${name}.`, `star ${name}`);

        const palace = await get(`/api/meanings/palace/${enc(name)}`);
        assert.equal(palace.status, 200, `palace ${name}`);
        assert.deepEqual(palace.body, [{ title: name, desc: 'Chưa có thông tin luận giải.' }], `palace ${name}`);

        const withPalace = await get(`/api/meanings/star/${enc('Tử Vi')}?palace=${enc(name)}`);
        assert.equal(withPalace.status, 200, `palace query ${name}`);
        assert.equal(typeof withPalace.body.text, 'string');

        for (const v2 of [`/api/meanings/v2/star/${enc(name)}`, `/api/meanings/v2/palace/${enc(name)}`]) {
            const res = await get(v2);
            assert.ok([200, 400].includes(res.status), `${v2} -> ${res.status}`);
            assert.notEqual(res.body?.code, 'MEANING_LOOKUP_FAILED', v2);
        }
    }
});

test('PC-008: route parameters are decoded exactly once (no double decoding)', async () => {
    // '%41' sent as %2541 must stay '%41'; a second decode would turn it into 'A'.
    const star = await get(`/api/meanings/star/${enc('Sao %41')}`);
    assert.equal(star.status, 200);
    assert.match(star.body.text, /Literal percent-41 star/);
    const palace = await get(`/api/meanings/palace/${enc('%41')}`);
    assert.deepEqual(palace.body, [{ title: '%41', desc: 'Literal percent-41 palace.' }]);
    const plain = await get(`/api/meanings/palace/A`);
    assert.deepEqual(plain.body, [{ title: 'A', desc: 'Decoded A palace.' }]);
});

test('PC-008: a malformed raw percent escape in the path is a sanitized 4xx, not a crash', async () => {
    for (const raw of ['/api/meanings/star/%E0%A4', '/api/meanings/palace/%', '/api/meanings/star/%zz']) {
        const res = await get(raw);
        assert.ok(res.status >= 400 && res.status < 500, `${raw} -> ${res.status}`);
        assert.match(res.type, /application\/json/, raw);
        assert.doesNotMatch(res.raw, /URIError|at \w+ \(|node_modules/, raw);
    }
});

test('PC-008: Vietnamese names and palace aliases still resolve', async () => {
    const expectations = [
        [`/api/meanings/star/${enc('Tử Vi')}?palace=${enc('Mệnh')}`, 'Tại Mệnh.'],
        [`/api/meanings/star/${enc('Tử Vi')}?palace=${enc('MỆNH')}`, 'Tại Mệnh.'],
        [`/api/meanings/star/${enc('Tử Vi')}?palace=${enc('mệnh / Thân')}`, 'Tại Mệnh.'],
        [`/api/meanings/star/${enc('Tử Vi (M)')}?palace=${enc('Mệnh')}`, 'Tại Mệnh.'],
        [`/api/meanings/star/${enc('Tử Vi')}?palace=${enc('PHỤ MẪU')}`, 'Tại Phụ Mẫu.'],
        [`/api/meanings/star/${enc('Tử Vi')}?palace=${enc('phụ mẫu')}`, 'Tại Phụ Mẫu.']
    ];
    for (const [url, text] of expectations) {
        const res = await get(url);
        assert.equal(res.status, 200, url);
        assert.equal(res.body.text, text, url);
    }
    const dual = await get(`/api/meanings/palace/${enc('Mệnh / Thân')}`);
    assert.deepEqual(dual.body, [{ title: 'Mệnh', desc: 'Cung mệnh.' }, { title: 'Thân', desc: 'Cung thân.' }]);
    // v2 resolves a catalog alias and a dual palace without the legacy DB.
    const v2 = await get(`/api/meanings/v2/star/${enc('tử vi')}?palace=${enc('Mệnh / Thân')}`);
    assert.equal(v2.status, 200);
    assert.equal(v2.body.meta.requestedPalace, 'Mệnh / Thân');
    assert.equal(v2.body.meta.resolvedPalace, 'Mệnh');
});

test('PC-008: lookups write no user SQLite and no horoscope rows', () => {
    assert.equal(sqlite.resolveDbPath(), path.resolve(testDbPath));
    assert.notEqual(path.resolve(testDbPath), path.resolve(userDbFiles[0]));
    assert.equal(repo.countHoroscopes(), horoscopesBefore);
    assert.deepEqual(userDbFiles.map(statOf), userDbBefore, 'backend/data user SQLite files changed during the test');
});
