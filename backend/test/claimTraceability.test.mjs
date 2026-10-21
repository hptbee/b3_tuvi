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
import { loadBrightnessProfiles as loadProfiles } from '../src/knowledge/semantics/brightnessProfiles.js';
import { OUT_JSON, OUT_MD, SCENARIO_DIR, buildTraceability, main, parseRegister, renderJson, renderMarkdown } from '../scripts/claimTraceability.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCRIPT = join(ROOT, 'backend', 'scripts', 'claimTraceability.mjs');
const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const readText = (rel) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

const claims = readJson('docs/knowledge/interpretation-claims.json').claims;
const adjA = readJson('docs/engineering/quality/adjudication/claims_01_02_07.json');
const adjB = readJson('docs/engineering/quality/adjudication/claims_09_12_13_14.json');
const DISPUTED = [1, 2, 7, 9, 12, 13, 14];

// One shared cache: the probe and the witness re-run are keyed by scenario content, so only a mutated scenario is re-run.
const witnessCache = new Map();
const build = (options = {}) => buildTraceability({ witnessCache, ...options });
const built = build();
// The only CLI spawn in this file: --check, once. Output files are snapshotted around it to prove it writes nothing.
const OUTPUT_FILES = [OUT_JSON, OUT_MD].map((rel) => join(ROOT, rel));
const snapshot = () => OUTPUT_FILES.map((f) => [statSync(f).mtimeMs, readFileSync(f, 'utf8')]);
const filesBefore = snapshot();
const cliCheck = run('--check');
const filesAfter = snapshot();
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
    assert.equal(cliCheck.status, 0, cliCheck.stderr + cliCheck.stdout);
    assert.match(cliCheck.stdout, /BROKEN 0/);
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
    const file = join(dir, SCENARIO_DIR, `${id}.json`);
    const real = JSON.parse(readFileSync(file, 'utf8'));
    // keep only 9A and 9B: the hook marks what the scenario file names, and the baseline stays RUNTIME_CURRENT
    writeFileSync(file, JSON.stringify({ ...real, readings: real.readings.filter((r) => ['9A', '9B'].includes(r.id)) }));
    const ok = build({ root: dir }).doc;
    const impl = byN(ok, 9).implementationStatus;
    assert.equal(impl.find((s) => s.reading === '9B').status, 'DIAGNOSTIC_ONLY');
    assert.equal(impl.find((s) => s.reading === '9A').status, 'RUNTIME_CURRENT');
    assert.equal(impl.find((s) => s.reading === '9C').status, 'NOT_IMPLEMENTED');
    assert.equal(ok.brokenLinks.filter((b) => b.kind === 'scenario-reading').length, 0);
    // a reading the adjudication does not know is reported
    writeFileSync(file, JSON.stringify({ ...real, readings: [...real.readings, { ...real.readings[0], id: '9Z' }] }));
    const bad = build({ root: dir }).doc;
    assert.ok(bad.brokenLinks.some((b) => b.kind === 'scenario-reading' && b.claimId === id));
    assert.ok(bad.brokenLinks.some((b) => b.kind === 'scenario-adjudication-map' && b.to.endsWith('#9Z')));
});

test('mutated fixtures produce BROKEN links instead of dropping them', () => {
    const base = fixture();
    assert.equal(build({ root: base }).doc.summary.broken, 0, 'unmodified copy is clean');

    // 1. span text changes: digest and length no longer match the recorded values
    let dir = fixture();
    const spanRel = byN(built.doc, 9).source.spanFile;
    mutate(dir, spanRel, (t) => `${t.replace(/\r?\n$/, '')}X\n`);
    let doc = build({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[8].claimId && b.kind === 'span-digest'));
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[8].claimId && b.kind === 'span-length'));
    assert.equal(doc.claims.length, 14, 'record is kept');
    assert.ok(byN(doc, 9).links.some((l) => l.status === 'BROKEN'));

    // 2. a source review package is removed
    dir = fixture();
    const pkg = byN(built.doc, 3).sourceReview.file;
    rmSync(join(dir, pkg));
    doc = build({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[2].claimId && b.kind === 'source-review-package'));
    assert.equal(byN(doc, 3).sourceReview.c1, 'BROKEN');

    // 3. a register row disappears (D-06 is the #7 decision)
    dir = fixture();
    mutate(dir, 'docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md', (t) => t.split('\n').filter((l) => !l.startsWith('| D-06 ')).join('\n'));
    doc = build({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[6].claimId && b.kind === 'owner-decision'));
    assert.ok(doc.brokenLinks.some((b) => b.claimId === '*' && b.kind === 'register-rows'));

    // 4. the recommended reading disappears from the adjudication JSON
    dir = fixture();
    mutate(dir, 'docs/engineering/quality/adjudication/claims_09_12_13_14.json', (t) => {
        const j = JSON.parse(t);
        j.claims['12'].recommendation.choice = '12Q-missing';
        return JSON.stringify(j);
    });
    doc = build({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[11].claimId && b.kind === 'recommended-reading'));

    // 5. a status in the package table drifts from its own counts
    dir = fixture();
    mutate(dir, byN(built.doc, 2).sourceReview.file, (t) => t.replace('| c1 source identity | EVIDENCE_AVAILABLE |', '| c1 source identity | EVIDENCE_MISSING |'));
    doc = build({ root: dir }).doc;
    assert.ok(doc.brokenLinks.some((b) => b.claimId === claims[1].claimId && b.kind === 'package-counts'));

    // 6. --check on a tree whose outputs are absent would be stale: a mutated tree never equals the committed JSON
    assert.notEqual(renderJson(doc), readText(OUT_JSON));
});

test('output is deterministic: two builds are byte-identical and the CLI prints the same summary', () => {
    const a = build();
    const b = build();
    assert.equal(renderJson(a.doc), renderJson(b.doc));
    assert.equal(renderMarkdown(a.doc), renderMarkdown(b.doc));
    assert.deepEqual(a.inputs, b.inputs);
    const sm = a.doc.summary;
    assert.equal(cliCheck.stdout, `claim traceability OK: claims ${sm.claims} (disputed ${sm.disputed}); register ${sm.registerRows} rows, ${sm.registerDistinct} distinct; links ${sm.links}; BROKEN ${sm.broken}\n`);
    assert.ok(!/\d{4}-\d{2}-\d{2}T\d{2}:/.test(renderJson(a.doc)), 'no timestamps in the output');
});

test('default and --check write nothing; the script has no network or process access', () => {
    assert.deepEqual(filesAfter, filesBefore, '--check writes nothing');
    const source = readFileSync(SCRIPT, 'utf8');
    for (const forbidden of ['node:http', 'node:https', 'node:net', 'node:dgram', 'node:child_process', 'fetch(', 'XMLHttpRequest', 'WebSocket']) {
        assert.equal(source.includes(forbidden), false, forbidden);
    }
    // Writes are confined to --write and to the two traceability outputs.
    assert.equal((source.match(/writeFileSync\(/g) || []).length, 2);
    const { error } = console;
    const errs = [];
    console.error = (...a) => errs.push(a.join(' '));
    try { assert.equal(main(['--write', '--check']), 2); } finally { console.error = error; }
    assert.match(errs.join('\n'), /either --write or --check/);
    assert.deepEqual(snapshot(), filesBefore, 'rejected combination writes nothing');
});

test('generated files do not record a decision, a grant or a MET outcome', () => {
    const text = readText(OUT_MD) + readText(OUT_JSON);
    assert.equal(/\bMET\b/.test(text.replace(/Nothing is MET/g, '')), false);
    assert.equal(/RECORD_GRANTS/.test(text), false);
    for (const rec of built.doc.claims) assert.equal(rec.releasePermission, 'withheld');
    for (const row of built.doc.register) assert.equal(row.status, 'OPEN');
});

// ---------------------------------------------------------------- scenario / decision / witness checks
const SCEN = (n) => `${SCENARIO_DIR}/${claims[n - 1].claimId}.json`;
const REPORT = 'docs/engineering/semantic-engine/diagnostics-report.json';
const REGISTER = 'docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md';
const mutateJson = (dir, rel, fn) => mutate(dir, rel, (t) => { const j = JSON.parse(t); fn(j); return JSON.stringify(j); });
const mutateText = mutate;
const kinds = (doc, kind) => doc.brokenLinks.filter((b) => b.kind === kind);

test('committed scenarios: 61 candidate readings, every one mapped, bounded or unrepresentable as recorded, 311 witness tuples re-run', () => {
    const s = built.doc.summary;
    assert.equal(s.scenarioReadings, 61);
    assert.equal(s.witnessTuples, 311);
    const all = built.doc.claims.flatMap((c) => c.scenarioReadings);
    assert.equal(all.length, 61);
    assert.ok(all.every((r) => r.maps === 'ADJUDICATION'));
    assert.ok(all.filter((r) => r.representable).every((r) => r.witnesses.reproduced === true));
    assert.deepEqual(all.filter((r) => r.determinacy === 'UNRESOLVED_BOUNDED').map((r) => r.id).sort(), ['14L', '14P-L', '14P-T', '14T']);
    assert.equal(all.filter((r) => r.determinacy === 'NOT_REPRESENTABLE').length, 6);
    assert.equal(all.filter((r) => r.determinacy === 'DETERMINATE').length, 51);
    assert.ok(all.filter((r) => r.brightnessProfile).every((r) => r.brightnessProfile === 'w2-iztro-juan2' && r.determinacy === 'UNRESOLVED_BOUNDED'));
    // owner decision rows: every distinct row maps to a reading or is declared cross-cutting, exactly one of them
    const rows = built.doc.decisionMapping;
    assert.equal(rows.length, 26);
    for (const r of rows) assert.ok((r.readings.length > 0) !== (r.crossCutting !== null), r.id);
    assert.deepEqual(rows.filter((r) => r.crossCutting !== null).map((r) => r.id), ['Q-BR-02', 'Q-BR-03', 'X-06', 'X-07', 'X-08', 'X-09']);
    assert.equal(rows.find((r) => r.id === 'D-13').readings.filter((x) => /#14[LT]$/.test(x)).length, 2);
});

test('--check fails on a scenario reading that maps to no adjudication reading and has no PROPOSAL label', () => {
    const dir = fixture();
    mutateJson(dir, SCEN(9), (j) => { const r = j.readings.find((x) => x.id === '9B'); r.adjudicationRef = r.adjudicationRef.replace('/9B', '/9Z'); });
    let doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'scenario-adjudication-map').some((b) => b.to.endsWith('#9B')));
    // a reading pointing at another claim's adjudication entry is just as unmapped
    mutateJson(dir, SCEN(9), (j) => { j.readings.find((x) => x.id === '9B').adjudicationRef = 'docs/engineering/quality/adjudication/claims_09_12_13_14.json#/claims/12/interpretations/12A'; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'scenario-adjudication-map').some((b) => b.to.endsWith('#9B')));
    // a labelled PROPOSAL is the only alternative to a mapping
    mutateJson(dir, SCEN(9), (j) => { const r = j.readings.find((x) => x.id === '9B'); r.adjudicationRef = null; r.label = 'PROPOSAL_NOT_IN_ADJUDICATION'; });
    doc = build({ root: dir }).doc;
    assert.equal(kinds(doc, 'scenario-adjudication-map').length, 0);
    assert.equal(byN(doc, 9).scenarioReadings.find((r) => r.id === '9B').maps, 'PROPOSAL');
});

test('--check fails on a brightness condition without an edition or a profile of that edition', () => {
    const cases = [
        (j) => { j.readings.find((r) => r.id === '14L').brightnessProfile = null; },
        (j) => { j.readings.find((r) => r.id === '14L').brightnessProfile = 'rt-engine-convention'; },
        (j) => { j.readings.find((r) => r.id === '14L').brightnessProfile = 'no-such-profile'; },
        (j) => { j.sourceEdition.editionId = 'another-edition'; }
    ];
    cases.forEach((mutateIt, i) => {
        const dir = fixture();
        mutateJson(dir, SCEN(14), mutateIt);
        const doc = build({ root: dir }).doc;
        assert.ok(kinds(doc, 'brightness-edition-profile').length > 0, `case ${i}`);
    });
    assert.equal(kinds(built.doc, 'brightness-edition-profile').length, 0);
});

test('--check fails on an owner decision row mapped to no candidate reading, and on a stale cross-cutting declaration', () => {
    let dir = fixture();
    mutateText(dir, REGISTER, (t) => t.replace('| X-01 (= R-CO) |', '| D-15 | #9 | Extra question | none | none | none | owner | OPEN |\n| X-01 (= R-CO) |'));
    let doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'decision-reading-map').some((b) => b.to.endsWith('#D-15')));
    // remove every dependency on X-04: the row is neither mapped nor declared
    dir = fixture();
    for (const n of [2, 9, 14]) mutateJson(dir, SCEN(n), (j) => { for (const r of [...j.readings, ...j.unrepresentableReadings]) r.dependsOnDecisions = r.dependsOnDecisions.filter((d) => d !== 'X-04'); });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'decision-reading-map').some((b) => b.to.endsWith('#X-04')));
    // a cross-cutting row that gains a reading must be taken off the declaration
    dir = fixture();
    mutateJson(dir, SCEN(13), (j) => { j.readings[0].dependsOnDecisions.push('X-06'); });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'cross-cutting-declared').some((b) => b.to.endsWith('#X-06')));
    // an unknown register id in a reading, or a reading with no decision at all
    dir = fixture();
    mutateJson(dir, SCEN(13), (j) => { j.readings[0].dependsOnDecisions = ['D-99']; j.readings[1].dependsOnDecisions = []; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'scenario-decision').length >= 2);
    assert.equal(kinds(built.doc, 'decision-reading-map').length, 0);
});

test('--check fails on a regression witness that does not reproduce through the diagnostics runner', () => {
    // 1. the scenario condition no longer selects the stored positive witnesses
    let dir = fixture();
    mutateJson(dir, SCEN(9), (j) => { j.readings.find((r) => r.id === '9B').condition.starId = 'thien_dong'; });
    let doc = build({ root: dir }).doc;
    const hit = kinds(doc, 'witness-reproduce').find((b) => b.to.endsWith('#9B'));
    assert.ok(hit, 'witness-reproduce on 9B');
    assert.match(hit.detail, /positive 1985-01-15 h18 g1 -> /);
    assert.equal(byN(doc, 9).scenarioReadings.find((r) => r.id === '9B').witnesses.reproduced, false);
    // 2. the stored witness tuple in the adjudication changes to a chart that cannot fire
    dir = fixture();
    mutateJson(dir, 'docs/engineering/quality/adjudication/claims_09_12_13_14.json', (j) => { j.claims['9'].interpretations['9A'].positiveCases[0].input = [1984, 1, 15, 18, 1]; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'witness-reproduce').some((b) => b.to.endsWith('#9A') && /positive 1984-01-15 h18 g1/.test(b.detail)));
    assert.ok(kinds(doc, 'witness-parity').some((b) => b.to.endsWith('#9A')));
    // 3. a negative witness that does fire
    dir = fixture();
    mutateJson(dir, SCEN(9), (j) => { j.readings.find((r) => r.id === '9A').witnesses.negative.push('1985-01-15 h18 g1'); });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'witness-reproduce').some((b) => b.to.endsWith('#9A') && /negative 1985-01-15 h18 g1 -> APPLIES/.test(b.detail)));
    // 4. a brightness-gated reading is decided on the fixture approval; a wrong base star breaks its positive witnesses
    dir = fixture();
    mutateJson(dir, SCEN(14), (j) => { j.readings.find((r) => r.id === '14L').condition.starId = 'thien_luong'; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'witness-reproduce').some((b) => b.to.endsWith('#14L') && /3 of 5 witness tuples do not reproduce: positive/.test(b.detail)), JSON.stringify(kinds(doc, 'witness-reproduce')));
    assert.equal(kinds(built.doc, 'witness-reproduce').length, 0);
});

test('--check fails when an UNRESOLVED or ambiguity reading is recorded as a boolean', () => {
    // the committed report says 14L is bounded; a MATCH there would record it as a decided count
    let dir = fixture();
    mutateJson(dir, REPORT, (j) => { j.claims.find((c) => c.n === 14).readings.find((r) => r.id === '14L').parity = 'MATCH'; });
    let doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'unresolved-not-boolean').some((b) => b.to.endsWith('#14L') && /UNRESOLVED/.test(b.detail)));
    // an unrepresentable reading decided on some chart
    dir = fixture();
    mutateJson(dir, REPORT, (j) => { const r = j.claims.find((c) => c.n === 13).readings.find((x) => x.id === '13G-male'); r.counts.APPLIES = 5; r.counts.UNRESOLVED -= 5; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'unresolved-not-boolean').some((b) => b.to.endsWith('#13G-male')));
    // a boolean constant standing in for a condition (reading condition or qualifier condition)
    dir = fixture();
    mutateJson(dir, SCEN(12), (j) => { j.readings.find((r) => r.id === '12B-host').qualifiers[0].condition = true; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'unresolved-not-boolean').some((b) => b.to.endsWith('#12B-host') && /boolean constant/.test(b.detail)));
    dir = fixture();
    mutateJson(dir, SCEN(12), (j) => { j.readings.find((r) => r.id === '12B-host').condition = { op: 'true' }; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'unresolved-not-boolean').some((b) => b.to.endsWith('#12B-host')));
    // an unrepresentable reading must carry no condition
    dir = fixture();
    mutateJson(dir, SCEN(13), (j) => { j.unrepresentableReadings[0].condition = { op: 'star_present', target: 'phu_the', starId: 'thien_luong' }; });
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'unresolved-not-boolean').some((b) => /carries a condition/.test(b.detail)));
    assert.equal(kinds(built.doc, 'unresolved-not-boolean').length, 0);
});

test('--check fails on any candidate whose status is not OPEN / EXPERIMENTAL, or any active qualifier or approved profile', () => {
    let dir = fixture();
    mutateJson(dir, SCEN(12), (j) => { j.readings.find((r) => r.id === '12B-host').qualifiers[0].activation = 'approved'; });
    let doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'candidate-status').some((b) => b.to.endsWith('#12B-host')));
    dir = fixture();
    mutateJson(dir, SCEN(12), (j) => { j.label = 'APPROVED'; });
    assert.ok(kinds(build({ root: dir }).doc, 'scenario-label').length > 0);
    dir = fixture();
    mutateJson(dir, SCEN(12), (j) => { j.readings.find((r) => r.id === '12B-host').decision = 'D-08:B'; });
    assert.ok(kinds(build({ root: dir }).doc, 'candidate-status').some((b) => /decision/.test(b.detail)));
    // register row with a status other than OPEN
    dir = fixture();
    mutateText(dir, REGISTER, (t) => t.replace(/(\| D-06 .*\| )OPEN( \|)/, '$1APPROVED$2'));
    doc = build({ root: dir }).doc;
    assert.ok(kinds(doc, 'register-status-open').some((b) => b.to.endsWith('#D-06')));
    // an approved brightness profile makes its readings active
    const profiles = structuredClone(loadProfiles());
    profiles['w2-iztro-juan2'].approval = { status: 'approved' };
    doc = build({ profiles }).doc;
    assert.ok(kinds(doc, 'profile-unapproved').some((b) => b.to.endsWith('w2-iztro-juan2')));
    // a decision queue entry that is not OPEN
    dir = fixture();
    const queueRel = 'docs/engineering/quality/decision-packets/DECISION_QUEUE.json';
    assert.ok(existsSync(join(dir, queueRel)), 'queue is an input');
    mutateJson(dir, queueRel, (j) => { j.entries[0].status = 'DECIDED'; });
    assert.ok(kinds(build({ root: dir }).doc, 'queue-status-open').length > 0);
    assert.equal(kinds(built.doc, 'candidate-status').length + kinds(built.doc, 'register-status-open').length + kinds(built.doc, 'profile-unapproved').length, 0);
});
