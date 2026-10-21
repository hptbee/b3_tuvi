// Tests for backend/scripts/claimTraceability.mjs (read-only claim traceability tooling).
// Expected values are read straight from the committed adjudication JSON and register, not from
// the generator. Mutation tests run on a temporary copy of exactly the files the generator reads.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OUT_JSON, OUT_MD, SCENARIO_DIR, buildTraceability, parseRegister, renderJson, renderMarkdown } from '../scripts/claimTraceability.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCRIPT = join(ROOT, 'backend', 'scripts', 'claimTraceability.mjs');
const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const readText = (rel) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

const claims = readJson('docs/knowledge/interpretation-claims.json').claims;
const adjA = readJson('docs/engineering/quality/adjudication/claims_01_02_07.json');
const adjB = readJson('docs/engineering/quality/adjudication/claims_09_12_13_14.json');
const DISPUTED = [1, 2, 7, 9, 12, 13, 14];

const built = buildTraceability();
const byN = (doc, n) => doc.claims.find((c) => c.n === n);

const tmpRoots = [];
after(() => { for (const dir of tmpRoots) rmSync(dir, { recursive: true, force: true }); });

// Copy exactly the files the generator read into a temporary tree.
function fixture() {
    const dir = mkdtempSync(join(tmpdir(), 'claim-trace-'));
    tmpRoots.push(dir);
    for (const rel of built.inputs) {
        if (!existsSync(join(ROOT, rel))) continue;
        mkdirSync(dirname(join(dir, rel)), { recursive: true });
        copyFileSync(join(ROOT, rel), join(dir, rel));
    }
    return dir;
}
const mutate = (dir, rel, fn) => {
    const file = join(dir, rel);
    writeFileSync(file, fn(readFileSync(file, 'utf8')));
};

test('--check passes on the committed outputs', () => {
    const result = run('--check');
    assert.equal(result.status, 0, result.stderr + result.stdout);
    assert.match(result.stdout, /BROKEN 0/);
});

test('committed outputs equal a fresh generation (LF-normalised) and carry no BROKEN link', () => {
    assert.equal(readText(OUT_JSON), renderJson(built.doc));
    assert.equal(readText(OUT_MD), renderMarkdown(built.doc));
    assert.equal(built.doc.summary.broken, 0);
    assert.deepEqual(built.doc.brokenLinks, []);
});

test('every one of the 14 claims has a record, in claims-file order', () => {
    assert.equal(built.doc.claims.length, 14);
    assert.deepEqual(built.doc.claims.map((c) => c.claimId), claims.map((c) => c.claimId));
    for (const rec of built.doc.claims) {
        const claim = claims[rec.n - 1];
        assert.equal(rec.claimId, claim.claimId);
        assert.equal(rec.palace, claim.relatedPalaces[0]);
        assert.equal(rec.source.sourceId, claim.sourceId);
        assert.equal(rec.source.editionId, claim.editionId);
        assert.equal(rec.source.locator, claim.section);
        assert.match(rec.source.spanSha256, /^[0-9a-f]{64}$/);
        assert.ok(rec.source.length > 0);
        assert.deepEqual(Object.keys(rec.sourceReview).filter((k) => /^c\d+$/.test(k)), ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10']);
        assert.ok(rec.semanticClassification.classification);
        assert.ok(rec.implementationStatus.some((s) => s.status === 'RUNTIME_CURRENT'));
        assert.equal(rec.brokenLinks, 0);
    }
});

test('disputed claims have at least two readings, one recommended, and an OPEN primary owner decision', () => {
    assert.deepEqual(built.doc.claims.filter((c) => c.disputed).map((c) => c.n), DISPUTED);
    for (const n of DISPUTED) {
        const rec = byN(built.doc, n);
        assert.ok(rec.adjudication.readings.length >= 2, `#${n} readings`);
        assert.equal(rec.adjudication.readings.filter((r) => r.recommended).length, 1, `#${n} recommended`);
        assert.ok(rec.ownerDecisions.some((d) => d.role === 'PRIMARY' && d.status === 'OPEN'), `#${n} OPEN decision`);
        assert.deepEqual(Object.keys(rec.witnesses), rec.adjudication.readings.map((r) => r.id));
    }
    for (const rec of built.doc.claims.filter((c) => !c.disputed)) {
        assert.equal(rec.adjudication, null);
        assert.equal(rec.witnesses, null);
        assert.deepEqual(rec.ownerDecisions, []);
    }
});

test('readings, fires and witnesses are copied from the adjudication JSON', () => {
    // #1, #2, #7: array form with cohort block
    for (const entry of adjA.claims) {
        const rec = byN(built.doc, entry.n);
        assert.equal(rec.adjudication.readings.length, entry.interpretations.length);
        entry.interpretations.forEach((i, idx) => {
            const r = rec.adjudication.readings[idx];
            assert.equal(r.id, i.id);
            assert.equal(r.firesBefore, i.cohort.firesBefore);
            assert.equal(r.firesAfter, i.cohort.firesAfter);
            assert.equal(r.recommended, i.id === entry.aiRecommendation.choice);
            assert.deepEqual(rec.witnesses[i.id].positive, i.positives.map((p) => p.tuple));
            assert.deepEqual(rec.witnesses[i.id].negative, i.negatives.map((p) => p.tuple));
        });
    }
    // #9, #12, #13, #14: object form keyed by reading id
    for (const [key, entry] of Object.entries(adjB.claims)) {
        const rec = byN(built.doc, Number(key));
        const ids = Object.keys(entry.interpretations);
        assert.deepEqual(rec.adjudication.readings.map((r) => r.id), ids);
        for (const r of rec.adjudication.readings) {
            const src = entry.interpretations[r.id];
            assert.equal(r.firesBefore, src.firesBefore);
            assert.equal(r.firesAfter, src.firesAfter);
            assert.equal(rec.witnesses[r.id].positive.length, src.positiveCases.length);
            assert.equal(rec.witnesses[r.id].negative.length, src.negativeCases.length);
        }
    }
    // Spot values that appear in the owner decision register.
    const fires = (n, id) => byN(built.doc, n).adjudication.readings.find((r) => r.id === id);
    assert.equal(fires(9, '9B').firesAfter, 74);
    assert.equal(fires(12, '12B-host').firesAfter, 45);
    assert.equal(fires(13, '13G-male+B-host').firesAfter, 30);
    assert.equal(fires(14, '14P-T').firesAfter, 56);
    assert.equal(fires(14, '14P-T').recommended, true);
    assert.equal(fires(2, 'I2-B').firesAfter, 28);
    assert.equal(fires(7, 'I7-B6').firesAfter, 14);
});

test('register parsing: 27 rows, 26 distinct, D-13 equals Q-BR-05, every status as recorded', () => {
    const register = parseRegister(readText('docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md'));
    assert.equal(register.rows.length, 27);
    assert.equal(register.distinct.length, 26);
    const q05 = register.rows.find((r) => r.id === 'Q-BR-05');
    assert.equal(q05.duplicateOf, 'D-13');
    assert.ok(register.rows.find((r) => r.id === 'D-13').aliases.includes('Q-BR-05'));
    assert.equal(register.rows.filter((r) => r.id.startsWith('D-')).length, 14);
    assert.equal(register.rows.filter((r) => r.id.startsWith('X-')).length, 9);
    assert.ok(register.rows.every((r) => r.status === 'OPEN'));
    assert.equal(register.rows.find((r) => r.id === 'D-06').claim, 7);
    assert.equal(built.doc.register.length, 27);
    // #14 owner decisions: D-11..D-14 primary, Q-BR-05 folded into D-13.
    const ids = byN(built.doc, 14).ownerDecisions.filter((d) => d.role === 'PRIMARY').map((d) => d.id);
    assert.deepEqual(ids, ['D-11', 'D-12', 'D-13', 'D-14']);
});

test('implementation status: current reading is RUNTIME_CURRENT, scenario readings DIAGNOSTIC_ONLY, the rest NOT_IMPLEMENTED', () => {
    for (const n of DISPUTED) {
        const rec = byN(built.doc, n);
        const impl = rec.implementationStatus;
        // Readings listed under `readings` in the committed scenario file (semantics/scenarios, F_DIAGNOSTICS.md);
        // unrepresentable readings are kept in a separate key and stay NOT_IMPLEMENTED.
        const scenarioPath = join(ROOT, SCENARIO_DIR, `${rec.claimId}.json`);
        const named = existsSync(scenarioPath) ? JSON.parse(readFileSync(scenarioPath, 'utf8')).readings.map((r) => r.id) : [];
        assert.equal(impl.filter((s) => s.status === 'RUNTIME_CURRENT').length, 1, `#${n}`);
        for (const s of impl.filter((x) => x.status !== 'RUNTIME_CURRENT')) {
            assert.equal(s.status, named.includes(s.reading) ? 'DIAGNOSTIC_ONLY' : 'NOT_IMPLEMENTED', `#${n} ${s.reading}`);
        }
    }
    assert.equal(byN(built.doc, 9).implementationStatus.find((s) => s.reading === '9A').status, 'RUNTIME_CURRENT');
    assert.equal(byN(built.doc, 1).implementationStatus.find((s) => s.reading === 'I1-A').status, 'RUNTIME_CURRENT');
    assert.ok(!existsSync(join(ROOT, SCENARIO_DIR)) || built.doc.claims.every((c) => c.scenarioFile === null || existsSync(join(ROOT, c.scenarioFile))));
});

test('scenario hook marks named readings DIAGNOSTIC_ONLY and rejects unknown ones (temporary copy)', () => {
    const dir = fixture();
    const id = claims[8].claimId; // #9
    mkdirSync(join(dir, SCENARIO_DIR), { recursive: true });
    writeFileSync(join(dir, SCENARIO_DIR, `${id}.json`), JSON.stringify({ scenarios: [{ reading: '9B' }, { reading: '9A' }] }));
    const ok = buildTraceability({ root: dir }).doc;
    const impl = byN(ok, 9).implementationStatus;
    assert.equal(impl.find((s) => s.reading === '9B').status, 'DIAGNOSTIC_ONLY');
    assert.equal(impl.find((s) => s.reading === '9A').status, 'RUNTIME_CURRENT');
    assert.equal(impl.find((s) => s.reading === '9C').status, 'NOT_IMPLEMENTED');
    assert.equal(ok.summary.broken, 0);
    writeFileSync(join(dir, SCENARIO_DIR, `${id}.json`), JSON.stringify({ readings: ['9Z'] }));
    const bad = buildTraceability({ root: dir }).doc;
    assert.ok(bad.brokenLinks.some((b) => b.kind === 'scenario-reading' && b.claimId === id));
});

test('mutated fixtures produce BROKEN links instead of dropping them', () => {
    const base = fixture();
    assert.equal(buildTraceability({ root: base }).doc.summary.broken, 0, 'unmodified copy is clean');

    // 1. span text changes: digest and length no longer match the recorded values
    let dir = fixture();
    const spanRel = byN(built.doc, 9).source.spanFile;
    mutate(dir, spanRel, (t) => `${t.replace(/\r?\n$/, '')}X\n`);
    let doc = buildTraceability({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[8].claimId && b.kind === 'span-digest'));
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[8].claimId && b.kind === 'span-length'));
    assert.equal(doc.claims.length, 14, 'record is kept');
    assert.ok(byN(doc, 9).links.some((l) => l.status === 'BROKEN'));

    // 2. a source review package is removed
    dir = fixture();
    const pkg = byN(built.doc, 3).sourceReview.file;
    rmSync(join(dir, pkg));
    doc = buildTraceability({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[2].claimId && b.kind === 'source-review-package'));
    assert.equal(byN(doc, 3).sourceReview.c1, 'BROKEN');

    // 3. a register row disappears (D-06 is the #7 decision)
    dir = fixture();
    mutate(dir, 'docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md', (t) => t.split('\n').filter((l) => !l.startsWith('| D-06 ')).join('\n'));
    doc = buildTraceability({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[6].claimId && b.kind === 'owner-decision'));
    assert.ok(doc.brokenLinks.some((b) => b.claimId === '*' && b.kind === 'register-rows'));

    // 4. the recommended reading disappears from the adjudication JSON
    dir = fixture();
    mutate(dir, 'docs/engineering/quality/adjudication/claims_09_12_13_14.json', (t) => {
        const j = JSON.parse(t);
        j.claims['12'].recommendation.choice = '12Q-missing';
        return JSON.stringify(j);
    });
    doc = buildTraceability({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[11].claimId && b.kind === 'recommended-reading'));

    // 5. a status in the package table drifts from its own counts
    dir = fixture();
    mutate(dir, byN(built.doc, 2).sourceReview.file, (t) => t.replace('| c1 source identity | EVIDENCE_AVAILABLE |', '| c1 source identity | EVIDENCE_MISSING |'));
    doc = buildTraceability({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[1].claimId && b.kind === 'package-counts'));

    // 6. --check on a tree whose outputs are absent would be stale: a mutated tree never equals the committed JSON
    assert.notEqual(renderJson(doc), readText(OUT_JSON));
});

test('output is deterministic: two builds and two CLI runs are byte-identical', () => {
    const a = buildTraceability();
    const b = buildTraceability();
    assert.equal(renderJson(a.doc), renderJson(b.doc));
    assert.equal(renderMarkdown(a.doc), renderMarkdown(b.doc));
    assert.deepEqual(a.inputs, b.inputs);
    const first = run();
    const second = run();
    assert.equal(first.status, 0);
    assert.equal(first.stdout, second.stdout);
    assert.ok(!/\d{4}-\d{2}-\d{2}T\d{2}:/.test(renderJson(a.doc)), 'no timestamps in the output');
});

test('default and --check write nothing; the script has no network or process access', () => {
    const files = [OUT_JSON, OUT_MD].map((rel) => join(ROOT, rel));
    const before = files.map((f) => [statSync(f).mtimeMs, readFileSync(f, 'utf8')]);
    run();
    run('--check');
    const after = files.map((f) => [statSync(f).mtimeMs, readFileSync(f, 'utf8')]);
    assert.deepEqual(after, before);
    const source = readFileSync(SCRIPT, 'utf8');
    for (const forbidden of ['node:http', 'node:https', 'node:net', 'node:dgram', 'node:child_process', 'fetch(', 'XMLHttpRequest', 'WebSocket']) {
        assert.equal(source.includes(forbidden), false, forbidden);
    }
    // Writes are confined to --write and to the two traceability outputs.
    assert.equal((source.match(/writeFileSync\(/g) || []).length, 2);
    assert.equal(run('--write', '--check').status, 2);
});

test('generated files do not record a decision, a grant or a MET outcome', () => {
    const text = readText(OUT_MD) + readText(OUT_JSON);
    assert.equal(/\bMET\b/.test(text.replace(/Nothing is MET/g, '')), false);
    assert.equal(/RECORD_GRANTS/.test(text), false);
    for (const rec of built.doc.claims) assert.equal(rec.releasePermission, 'withheld');
    for (const row of built.doc.register) assert.equal(row.status, 'OPEN');
});
