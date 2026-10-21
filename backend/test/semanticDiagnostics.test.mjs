// Internal semantic diagnostics runner (docs/engineering/semantic-engine/F_DIAGNOSTICS.md).
// Expected counts and witnesses are read from the adjudication JSON (an independent oracle computed
// earlier by separate reproducer scripts), never from the scenario files or the report.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { synthesize } from '../src/interpretation/wholeChart.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import { loadBrightnessProfiles, profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import {
    COMPARISONS, DIAGNOSTICS_GATE, DIAGNOSTIC_LABEL, DEFAULT_SCENARIO_DIR, loadScenarios, runClaimDiagnostics, validateScenario
} from '../src/knowledge/semantics/diagnostics.js';
import {
    buildDiagnosticsReport, castChart, parseTuple, renderReport, REPORT_PATH, SYNTHETIC_LABEL, syntheticApprovalProfiles, tupleOf
} from '../scripts/semanticDiagnosticsReport.mjs';
import { fixedCoverageInputs, interpretationApplicabilityReport } from '../scripts/interpretationApplicability.mjs';
import { parseRegister } from '../scripts/claimTraceability.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const BACKEND = new URL('../', import.meta.url);
const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const ADJ_A = readJson('docs/engineering/quality/adjudication/claims_01_02_07.json');
const ADJ_B = readJson('docs/engineering/quality/adjudication/claims_09_12_13_14.json');
const REGISTER = parseRegister(readFileSync(join(ROOT, 'docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md'), 'utf8').replace(/\r\n?/g, '\n'));
const pad2 = (n) => String(n).padStart(2, '0');
const arrTuple = ([y, m, d, h, g]) => `${y}-${pad2(m)}-${pad2(d)} h${h} g${g}`;

// Oracle: claimId -> readingId -> recorded adjudication values.
const ORACLE = {};
for (const c of ADJ_A.claims) {
    ORACLE[c.claimId] = Object.fromEntries(c.interpretations.map((i) => [i.id, {
        firesBefore: i.cohort.firesBefore, firesAfter: i.cohort.firesAfter, gained: i.cohort.gained, lost: i.cohort.lost,
        expressible: null, noteFires: null, positive: i.positives.map((w) => w.tuple), negative: i.negatives.map((w) => w.tuple)
    }]));
}
for (const c of Object.values(ADJ_B.claims)) {
    ORACLE[c.claimId] = Object.fromEntries(Object.entries(c.interpretations).map(([id, i]) => [id, {
        firesBefore: i.firesBefore, firesAfter: i.firesAfter, removed: i.removed, removedBySex: i.removedBySex,
        expressible: i.expressibleInCurrentGrammar, noteFires: i.alternativeCaseNoteFires ?? null,
        positive: i.positiveCases.map((w) => arrTuple(w.input)), negative: i.negativeCases.map((w) => arrTuple(w.input))
    }]));
}
const DISPUTED = Object.keys(ORACLE);
const BRIGHTNESS_GATED = ['14L', '14T', '14P-T', '14P-L'];
const UNREPRESENTABLE = ['I7-G', '13G-male', '13G-male+B-host', '14G-male', '14G-male+B-host', '14P-T+male'];

const scenarios = loadScenarios();
const profiles = loadBrightnessProfiles();
let reportCache = null;
const report = () => (reportCache ??= buildDiagnosticsReport({ scenarios, profiles }));
const readingRow = (claimId, id) => report().claims.find((c) => c.claimId === claimId).readings.find((r) => r.id === id);
const allReadings = (doc) => [...doc.readings, ...doc.unrepresentableReadings];
const sample = fixedCoverageInputs()[100];

// A W2 copy whose approval (pinned to version and content hash, covering the grade-fold inference) is set in memory.
// The same helper the report's --check uses. FIXTURE ONLY: not a decision, no real reviewers, never written to disk.
function syntheticallyApproved({ covers = ['INF-W2-FOLD-01'] } = {}) {
    const copy = syntheticApprovalProfiles(profiles, ['w2-iztro-juan2'], { covers });
    assert.equal(copy['w2-iztro-juan2'].approval.ref, SYNTHETIC_LABEL);
    assert.equal(profiles['w2-iztro-juan2'].approval.status, 'unapproved', 'the loaded profile is untouched');
    assert.equal(copy['w2-iztro-juan2'].approval.contentSha256, profileContentSha256(profiles['w2-iztro-juan2']));
    return copy;
}
function deepFreeze(v) { if (v && typeof v === 'object') { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; }

// ---------------------------------------------------------------- gate
test('gate: disabled unless enabled === true, and then nothing is read or evaluated', () => {
    assert.equal(DIAGNOSTICS_GATE, 'internal-semantic-diagnostics/v1');
    const trap = new Proxy({}, { get() { throw new Error('touched'); }, has() { throw new Error('touched'); }, ownKeys() { throw new Error('touched'); },
        getOwnPropertyDescriptor() { throw new Error('touched'); } });
    const id = DISPUTED[0];
    for (const options of [undefined, null, {}, { enabled: 'true' }, { enabled: 1 }, { enabled: false }, { scenarios: trap, profiles: trap },
        Object.defineProperty({}, 'enabled', { get: () => true, enumerable: true })]) {
        assert.deepEqual(runClaimDiagnostics(id, trap, options), { enabled: false, gate: DIAGNOSTICS_GATE });
    }
    const on = runClaimDiagnostics(id, castChart(sample), { enabled: true, scenarios, profiles });
    assert.equal(on.enabled, true);
    assert.equal(on.ok, true);
    assert.equal(on.records.length, allReadings(scenarios[id]).length);
});

test('gate on: missing or invalid scenario fails closed with no records', () => {
    const chart = castChart(sample);
    assert.deepEqual(runClaimDiagnostics('no-such-claim', chart, { enabled: true, scenarios, profiles }).errors, ['NO_SCENARIO']);
    const id = DISPUTED[2];
    const bad = structuredClone(scenarios[id]);
    bad.readings[1].qualifiers[0].activation = 'approved';
    bad.readings[1].qualifiers[0].approvalRef = 'X';
    const r = runClaimDiagnostics(id, chart, { enabled: true, scenarios: { [id]: bad }, profiles });
    assert.equal(r.ok, false);
    assert.equal(r.errors[0], 'INVALID_SCENARIO');
    assert.deepEqual(r.records, []);
});

// ---------------------------------------------------------------- scenario files
test('scenario files: one per disputed claim, valid, every adjudication reading present with its exact id', () => {
    const files = readdirSync(DEFAULT_SCENARIO_DIR).filter((f) => f.endsWith('.json')).sort();
    assert.deepEqual(files, DISPUTED.map((id) => `${id}.json`).sort());
    const decisionIds = new Set(REGISTER.rows.map((r) => r.id));
    for (const id of DISPUTED) {
        const doc = scenarios[id];
        assert.deepEqual(validateScenario(doc), { ok: true, errors: [] });
        assert.equal(doc.label, DIAGNOSTIC_LABEL);
        assert.deepEqual(allReadings(doc).map((r) => r.id).sort(), Object.keys(ORACLE[id]).sort(), id);
        for (const r of allReadings(doc)) {
            assert.ok(r.dependsOnDecisions.length > 0 && r.dependsOnDecisions.every((d) => decisionIds.has(d)), `${r.id} decisions`);
            assert.deepEqual(r.witnesses, { positive: ORACLE[id][r.id].positive, negative: ORACLE[id][r.id].negative }, `${r.id} witnesses copied`);
            if (ORACLE[id][r.id].expressible === false) assert.equal(r.representable, false, `${r.id} is marked not expressible by the adjudication`);
            for (const q of r.qualifiers ?? []) assert.equal(q.activation, 'inactive');
        }
        assert.ok(doc.readings.some((r) => r.id === doc.baselineReadingId));
        const text = readFileSync(join(DEFAULT_SCENARIO_DIR, `${id}.json`), 'utf8');
        assert.equal(/\b(?:T1|V1|H1)\b/.test(text), false, 'no restricted witness codes');
        assert.equal(/[㐀-鿿]{5,}/.test(text), false, 'no Han run longer than 4');
        assert.equal(/R-CO|R-ZONE/.test(text.replace(/R-CO and R-ZONE are not applied as defaults/g, '')), false, 'no framing rule is encoded as a default');
    }
    const unrep = DISPUTED.flatMap((id) => scenarios[id].unrepresentableReadings.map((r) => r.id)).sort();
    assert.deepEqual(unrep, [...UNREPRESENTABLE].sort());
});

test('unrepresentable readings are flagged with the missing operand and always come out UNRESOLVED', () => {
    const operands = Object.fromEntries(DISPUTED.flatMap((id) => scenarios[id].unrepresentableReadings.map((r) => [r.id, r.unsupportedOperand])));
    assert.deepEqual(operands, { 'I7-G': 'year_stem', '13G-male': 'owner_sex', '13G-male+B-host': 'owner_sex', '14G-male': 'owner_sex',
        '14G-male+B-host': 'owner_sex', '14P-T+male': 'owner_sex' });
    for (const id of UNREPRESENTABLE) {
        const claimId = DISPUTED.find((c) => ORACLE[c][id]);
        const row = readingRow(claimId, id);
        assert.equal(row.parity, 'NOT_REPRESENTABLE');
        assert.equal(row.counts.UNRESOLVED, 1152);
        assert.equal(row.comparison.UNRESOLVED, 1152);
    }
    const rec = runClaimDiagnostics('interp-quanshu-phu-the-thien-luong-host', castChart(sample), { enabled: true, scenarios, profiles })
        .records.find((r) => r.readingId === '13G-male');
    assert.equal(rec.representable, false);
    assert.equal(rec.hypotheticalApplicability, 'UNRESOLVED');
    assert.equal(rec.comparison, 'UNRESOLVED');
    assert.ok(rec.reasonCodes.includes('NOT_REPRESENTABLE') && rec.reasonCodes.includes('UNSUPPORTED_OPERAND_OWNER_SEX'));
});

test('validateScenario fails closed on approval, unknown keys and an unbound brightness leaf', () => {
    const doc = scenarios['interp-quanshu-phu-the-thien-tuong-host'];
    const cases = [
        (d) => { d.readings[0].qualifiers.push({ id: 'x', kind: 'EXCLUSION', condition: { op: 'star_present', target: 'phu_the', starId: 'da_la' },
            activation: 'approved', approvalRef: 'R', sourceRef: d.sourceRef }); },
        (d) => { d.extra = 1; },
        (d) => { d.readings.find((r) => r.id === '14L').brightnessProfile = null; },
        (d) => { d.readings[0].brightnessProfile = 'w2-iztro-juan2'; },
        (d) => { d.readings[0].representable = false; },
        (d) => { d.baselineReadingId = '14G-male'; },
        (d) => { d.readings[1].witnesses.positive.push('1984-01-15 18 1'); },
        (d) => { d.readings[2].id = d.readings[1].id; }
    ];
    for (const mutate of cases) {
        const d = structuredClone(doc);
        mutate(d);
        assert.equal(validateScenario(d).ok, false, mutate.toString());
    }
});

// ---------------------------------------------------------------- cohort
test('baseline reading reproduces current runtime eligibility on all 1152 charts; cohort totals unchanged', () => {
    const app = interpretationApplicabilityReport();
    assert.equal(app.summary.charts, 1152);
    assert.equal(app.summary.chartsWithAnyClaim, 647);
    assert.equal(app.summary.claimHits, 770);
    assert.equal(app.perClaim && Object.keys(app.perClaim).length, 14);
    const r = report();
    assert.equal(r.cohort.charts, 1152);
    assert.equal(r.cohort.inputSha256, app.inputSha256);
    for (const c of r.claims) {
        assert.equal(c.baselineUnavailable, 0, c.claimId);
        assert.equal(c.baselineFires, app.perClaim[c.claimId].positive, c.claimId);
        const base = c.readings.find((x) => x.id === c.baselineReadingId);
        assert.equal(base.comparison.SAME, 1152, `${c.claimId} baseline differs from runtime`);
        assert.equal(base.fires, c.baselineFires);
        assert.equal(Object.values(ORACLE[c.claimId])[0].firesBefore, c.baselineFires, 'firesBefore matches runtime');
    }
});

test('adjudication parity: every determinate representable reading reproduces the recorded firesAfter', () => {
    let checked = 0;
    for (const c of report().claims) {
        for (const row of c.readings.filter((x) => x.representable && !BRIGHTNESS_GATED.includes(x.id))) {
            const o = ORACLE[c.claimId][row.id];
            assert.equal(row.counts.UNRESOLVED, 0, `${row.id} unresolved`);
            assert.equal(row.fires, o.firesAfter, `${row.id} fires ${row.fires} vs recorded ${o.firesAfter}`);
            assert.equal(row.parity, 'MATCH');
            if (o.noteFires !== null) assert.equal(row.noteFires, o.noteFires, `${row.id} note fires`);
            else assert.equal(row.noteFires, 0);
            if (o.lost) {
                assert.deepEqual([...row.lost].sort(), [...o.lost].sort(), `${row.id} lost charts`);
                assert.deepEqual([...row.gained].sort(), [...o.gained].sort(), `${row.id} gained charts`);
            } else {
                assert.equal(row.gained.length, 0);
                assert.equal(row.lost.length, o.removed, `${row.id} removed`);
                const bySex = { male: row.lost.filter((t) => t.endsWith(' g1')).length, female: row.lost.filter((t) => t.endsWith(' g-1')).length };
                assert.deepEqual(bySex, o.removedBySex, `${row.id} removed by sex`);
            }
            checked++;
        }
    }
    assert.equal(checked, 51);
    assert.equal(report().summary.parity.MISMATCH, 0);
});

test('brightness-gated readings: UNRESOLVED with the unapproved W2 profile, recorded counts only under a synthetic approval', () => {
    const id = 'interp-quanshu-phu-the-thien-tuong-host';
    const liemCharts = [];
    const synthetic = syntheticallyApproved();
    const fires = Object.fromEntries(BRIGHTNESS_GATED.map((r) => [r, 0]));
    for (const input of fixedCoverageInputs()) {
        const chart = castChart(input);
        const phuThe = chart.palaces.find((p) => p.functionId === 'phu_the');
        const stars = new Set(phuThe.stars.map((s) => s.starId));
        if (stars.has('thien_tuong') && stars.has('liem_trinh')) liemCharts.push(tupleOf(input));
        if (!stars.has('thien_tuong')) continue;
        const res = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles: synthetic });
        for (const rec of res.records.filter((x) => BRIGHTNESS_GATED.includes(x.readingId))) {
            assert.notEqual(rec.hypotheticalApplicability, 'UNRESOLVED', `${rec.readingId} ${tupleOf(input)}`);
            if (rec.hypotheticalApplicability === 'APPLIES') fires[rec.readingId]++;
        }
    }
    assert.equal(liemCharts.length, 18);
    for (const r of BRIGHTNESS_GATED) assert.equal(fires[r], ORACLE[id][r].firesAfter, `${r} under synthetic approval`);
    for (const r of ['14L', '14T']) {
        const row = readingRow(id, r);
        assert.equal(row.parity, 'BOUNDED_UNRESOLVED');
        assert.deepEqual([...row.unresolved].sort(), [...liemCharts].sort());
        assert.equal(row.fires, 96);
    }
    for (const r of ['14P-T', '14P-L']) {
        const row = readingRow(id, r);
        assert.equal(row.parity, 'BOUNDED_UNRESOLVED');
        assert.equal(row.unresolved.length, 15, 'Liêm charts not already removed by the tail');
        assert.ok(row.unresolved.every((t) => liemCharts.includes(t)));
    }
    const chart = castChart(parseTuple(liemCharts[0]));
    const real = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles }).records.find((x) => x.readingId === '14L');
    assert.equal(real.hypotheticalApplicability, 'UNRESOLVED');
    assert.equal(real.comparison, 'UNRESOLVED');
    assert.ok(real.reasonCodes.includes('PROFILE_NOT_APPROVED'));
    assert.ok(real.unresolvedOperands.some((u) => u.op === 'brightness_in' && u.profileId === 'w2-iztro-juan2'));
    const none = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles: {} }).records.find((x) => x.readingId === '14T');
    assert.equal(none.hypotheticalApplicability, 'UNRESOLVED');
    assert.ok(none.reasonCodes.includes('PROFILE_NOT_FOUND'), 'no fallback to another profile');
    // Even an approved W2 serves nothing when the fold inference is not covered (both Liêm and Tướng cells are folded labels).
    const noFold = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles: syntheticallyApproved({ covers: [] }) }).records.find((x) => x.readingId === '14T');
    assert.equal(noFold.hypotheticalApplicability, 'UNRESOLVED');
    assert.ok(noFold.reasonCodes.includes('FOLD_NOT_APPROVED'));
    // The leaf is bound to the claim's edition: a scenario naming another edition cannot read W2 (PROFILE_MISMATCH).
    const other = structuredClone(scenarios[id]);
    other.sourceEdition.editionId = 'some-other-edition';
    const mismatch = runClaimDiagnostics(id, chart, { enabled: true, scenarios: { [id]: other }, profiles: syntheticallyApproved() }).records.find((x) => x.readingId === '14T');
    assert.equal(mismatch.hypotheticalApplicability, 'UNRESOLVED');
    assert.ok(mismatch.reasonCodes.includes('PROFILE_MISMATCH'));
});

test('report check pins brightness-gated readings exactly under the synthetic approval; a star swap fails it', () => {
    const id = 'interp-quanshu-phu-the-thien-tuong-host';
    const summary = report().summary.syntheticApprovalCheck;
    assert.deepEqual(summary, { label: SYNTHETIC_LABEL, readings: 4, MATCH: 4, MISMATCH: 0 });
    for (const r of BRIGHTNESS_GATED) {
        const c = readingRow(id, r).syntheticApprovalCheck;
        assert.deepEqual(c, { label: SYNTHETIC_LABEL, profileId: 'w2-iztro-juan2', fires: ORACLE[id][r].firesAfter, unresolved: 0, parity: 'MATCH' }, r);
    }
    // Swap the 入廟 star of 14L (Liêm Trinh -> Thiên Tướng): the bounded parity cannot see it, the synthetic check does.
    const swapped = structuredClone(scenarios[id]);
    const leaf = swapped.readings.find((x) => x.id === '14L').qualifiers[0].condition.items[1].item;
    assert.equal(leaf.star, 'liem_trinh');
    leaf.star = 'thien_tuong';
    const doc = buildDiagnosticsReport({ scenarios: { [id]: swapped }, profiles });
    const row = doc.claims[0].readings.find((x) => x.id === '14L');
    assert.equal(row.parity, 'BOUNDED_UNRESOLVED', '96 <= 96 <= 114 still holds');
    assert.equal(row.syntheticApprovalCheck.fires, 114);
    assert.equal(row.syntheticApprovalCheck.parity, 'MISMATCH');
    assert.equal(doc.summary.syntheticApprovalCheck.MISMATCH, 1);
});

test('REPLACES_CONDITION_TREE keeps every non-condition runtime reason (school mismatch -> NOT_APPLICABLE)', () => {
    // Chart fixture through the existing input seam: the claims carry schoolId vn-tam-hop-default, so another schoolId
    // makes eligibility add school_mismatch (a non-condition reason) while the structural facts are unchanged.
    const id = 'interp-quanshu-no-boc-thien-luong-host';
    const chart = castChart(parseTuple(scenarios[id].readings[0].witnesses.positive[0]));
    const real = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles });
    assert.equal(real.baseline.eligible, true);
    assert.ok(real.records.every((r) => r.hypotheticalApplicability === 'APPLIES'));
    const other = runClaimDiagnostics(id, { ...chart, schoolId: 'synthetic-other-school' }, { enabled: true, scenarios, profiles });
    assert.deepEqual(other.baseline, { eligible: false, reasons: ['school_mismatch'] });
    for (const rec of other.records) {
        assert.equal(rec.baseStatus, 'MATCH', `${rec.readingId}: the reading condition itself still matches`);
        assert.equal(rec.hypotheticalApplicability, 'NOT_APPLICABLE', rec.readingId);
        assert.equal(rec.comparison, 'SAME', rec.readingId);
        assert.ok(rec.reasonCodes.includes('NON_CONDITION_GATE_FAILED') && rec.reasonCodes.includes('school_mismatch'), rec.readingId);
    }
});

test('runtime conditions_not_evaluated (data-integrity failure) is never overridden: UNRESOLVED', () => {
    const id = 'interp-quanshu-no-boc-thien-luong-host';
    const chart = castChart(parseTuple(scenarios[id].readings[0].witnesses.positive[0]));
    const fixtures = {
        // inconsistent_star_index: one host star dropped from the star index only (palaces unchanged)
        inconsistentStarIndex: (() => {
            const c = structuredClone(chart);
            const star = c.palaces.find((p) => p.functionId === 'no_boc').stars.find((s) => s.starId && s.starId !== 'thien_luong').starId;
            delete c.byStarId[star];
            return c;
        })(),
        // missing_or_ambiguous_palace: host palace function status not known
        unknownPalace: (() => {
            const c = structuredClone(chart);
            c.palaces.find((p) => p.functionId === 'no_boc').functionStatus = 'unknown';
            return c;
        })()
    };
    for (const [name, c] of Object.entries(fixtures)) {
        const res = runClaimDiagnostics(id, c, { enabled: true, scenarios, profiles });
        assert.deepEqual(res.baseline, { eligible: false, reasons: ['conditions_not_evaluated'] }, name);
        for (const rec of res.records) {
            assert.equal(rec.hypotheticalApplicability, 'UNRESOLVED', `${name} ${rec.readingId}`);
            assert.equal(rec.comparison, 'UNRESOLVED');
            assert.ok(rec.reasonCodes.includes('RUNTIME_CONDITIONS_NOT_EVALUATED'));
        }
    }
    // The star-index fixture leaves the semantic facts intact, so without the fail-closed rule it would read as GAINED.
    const rec = runClaimDiagnostics(id, fixtures.inconsistentStarIndex, { enabled: true, scenarios, profiles }).records[0];
    assert.equal(rec.baseStatus, 'MATCH');
});

test('witnesses behave as recorded', () => {
    const synthetic = syntheticallyApproved();
    let n = 0;
    for (const claimId of DISPUTED) {
        const doc = scenarios[claimId];
        const cache = new Map();
        const at = (t, p = profiles) => {
            const key = `${t}|${p === profiles ? 'real' : 'synthetic'}`;
            if (!cache.has(key)) cache.set(key, runClaimDiagnostics(claimId, castChart(parseTuple(t)), { enabled: true, scenarios, profiles: p }));
            return cache.get(key);
        };
        for (const r of allReadings(doc)) {
            for (const [polarity, list] of Object.entries(r.witnesses)) {
                for (const t of list) {
                    const rec = at(t).records.find((x) => x.readingId === r.id);
                    if (!r.representable) assert.equal(rec.hypotheticalApplicability, 'UNRESOLVED');
                    else {
                        const decided = BRIGHTNESS_GATED.includes(r.id) ? at(t, synthetic).records.find((x) => x.readingId === r.id) : rec;
                        if (polarity === 'positive') assert.equal(decided.hypotheticalApplicability, 'APPLIES', `${r.id} +${t}`);
                        else assert.notEqual(decided.hypotheticalApplicability, 'APPLIES', `${r.id} -${t}`);
                        if (polarity === 'positive') assert.notEqual(rec.hypotheticalApplicability, 'NOT_APPLICABLE');
                        if (polarity === 'negative') assert.notEqual(rec.hypotheticalApplicability, 'APPLIES');
                    }
                    n++;
                }
            }
        }
    }
    assert.ok(n > 250, `${n} witness checks`);
});

test('committed diagnostics report is current', () => {
    const committed = readFileSync(join(ROOT, REPORT_PATH), 'utf8').replace(/\r\n?/g, '\n');
    assert.equal(committed, renderReport(report()));
});

// ---------------------------------------------------------------- records, purity, determinism
test('records: label, shape, comparison values; unresolved applicability always compares UNRESOLVED', () => {
    for (const input of fixedCoverageInputs().filter((_, i) => i % 97 === 0)) {
        const chart = castChart(input);
        for (const id of DISPUTED) {
            for (const rec of runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles }).records) {
                assert.equal(rec.label, DIAGNOSTIC_LABEL);
                assert.equal(rec.claimId, id);
                assert.equal(rec.sourceProfile, scenarios[id].sourceProfile);
                assert.ok(COMPARISONS.includes(rec.comparison));
                assert.equal(typeof rec.baselineEligible, 'boolean');
                if (rec.hypotheticalApplicability === 'UNRESOLVED') assert.equal(rec.comparison, 'UNRESOLVED');
                for (const k of ['evaluatedConditions', 'unresolvedOperands', 'reasonCodes', 'qualifiers', 'alternativeNotes']) assert.ok(Array.isArray(rec[k]), k);
            }
        }
    }
});

test('fail closed: an unresolved required operand makes the reading UNRESOLVED', () => {
    const id = 'interp-quanshu-no-boc-thien-luong-host';
    const doc = structuredClone(scenarios[id]);
    doc.readings[0].condition = { op: 'and', items: [doc.readings[0].condition, { op: 'unresolved', operand: 'tu_hoa' }] };
    doc.readings[1].condition = { op: 'brightness', target: 'no_boc', star: 'thien_luong' };
    for (const input of fixedCoverageInputs().slice(0, 48)) {
        const recs = runClaimDiagnostics(id, castChart(input), { enabled: true, scenarios: { [id]: doc }, profiles }).records;
        const [a, b] = recs;
        if (a.baseStatus !== 'NO_MATCH') {
            assert.equal(a.hypotheticalApplicability, 'UNRESOLVED');
            assert.equal(a.comparison, 'UNRESOLVED');
            assert.ok(a.unresolvedOperands.some((u) => u.reason === 'UNSUPPORTED_OPERAND'));
        } else assert.equal(a.hypotheticalApplicability, 'NOT_APPLICABLE');
        assert.equal(b.hypotheticalApplicability, 'UNRESOLVED', 'blocked operator never evaluates');
        assert.ok(b.reasonCodes.includes('BLOCKED_OPERATOR'));
    }
});

test('pure and deterministic: frozen inputs, unchanged chart, identical results', () => {
    const frozen = deepFreeze(structuredClone(scenarios));
    const chart = castChart(sample);
    const before = JSON.stringify(chart);
    for (const id of DISPUTED) {
        const a = runClaimDiagnostics(id, chart, { enabled: true, scenarios: frozen, profiles });
        const b = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles });
        assert.deepEqual(a, b);
        assert.deepEqual(JSON.parse(JSON.stringify(a)), a, 'plain JSON data');
    }
    assert.equal(JSON.stringify(chart), before);
    assert.deepEqual(frozen, scenarios);
});

// ---------------------------------------------------------------- not wired, no leak
const CHILD = `
const [backend, mode] = process.argv.slice(1);
const u = (p) => new URL(p, backend).href;
const { createHash } = await import('node:crypto');
const { solarToLunar } = await import(u('src/engine/lunar.js'));
const { hourBranchIndex } = await import(u('src/engine/hourBranch.js'));
const { calculateTuVi } = await import(u('src/engine/tuviRules.mjs'));
const { normalizeChart } = await import(u('src/engine/normalizeChart.js'));
const { interpretChart } = await import(u('src/interpretation/pipeline.js'));
const { synthesize } = await import(u('src/interpretation/wholeChart.js'));
const { publicAnalysis } = await import(u('src/interpretation/publicAnalysis.js'));
const { fixedCoverageInputs } = await import(u('scripts/interpretationApplicability.mjs'));
let d = null, scenarios = null, profiles = null;
if (mode === 'with') {
    d = await import(u('src/knowledge/semantics/diagnostics.js'));
    scenarios = d.loadScenarios();
    profiles = (await import(u('src/knowledge/semantics/brightnessProfiles.js'))).loadBrightnessProfiles();
}
const hash = createHash('sha256');
let n = 0, records = 0;
for (const [k, i] of fixedCoverageInputs().entries()) {
    if (k % 8) continue;
    const l = solarToLunar(i.day, i.month, i.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(i.hour), i.gender, l.isLeapMonth) });
    if (d) for (const id of Object.keys(scenarios)) records += d.runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles }).records.length;
    const internal = interpretChart(chart, { includeInternal: true });
    hash.update(JSON.stringify([internal, interpretChart(chart), synthesize(internal), publicAnalysis(internal)]));
    n++;
}
process.stdout.write(JSON.stringify({ n, records, sha: hash.digest('hex') }));
`;
function child(mode) {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', CHILD, BACKEND.href, mode],
        { cwd: fileURLToPath(BACKEND), encoding: 'utf8', maxBuffer: 1 << 20 });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
}

test('pipeline, whole-chart and public outputs are byte-identical with diagnostics enabled (sample of 144 charts)', () => {
    const without = child('without');
    const withDiag = child('with');
    assert.equal(without.n, 144);
    assert.equal(without.records, 0);
    assert.equal(withDiag.records, 144 * 61);
    assert.equal(withDiag.sha, without.sha);
    // Same process: outputs before and after running diagnostics on the same chart object.
    const chart = castChart(sample);
    const snap = () => { const internal = interpretChart(chart, { includeInternal: true }); return JSON.stringify([internal, interpretChart(chart), synthesize(internal), publicAnalysis(internal)]); };
    const before = snap();
    for (const id of DISPUTED) runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles });
    assert.equal(snap(), before);
});

test('no runtime file imports the diagnostics runner or the scenario files', () => {
    const backend = fileURLToPath(BACKEND);
    const files = [];
    // Skipped at the backend top level only: the test suite, c8 coverage output, installed packages and dot-directories.
    // A directory named `test`, `coverage` or `.x` deeper inside src/ or scripts/ is still scanned.
    const TOP_SKIP = new Set(['node_modules', 'test', 'coverage']);
    const walk = (dir, top) => { for (const name of readdirSync(dir)) {
        if (top && (TOP_SKIP.has(name) || name.startsWith('.'))) continue;
        const full = join(dir, name);
        if (statSync(full).isDirectory()) walk(full, false); else if (/\.(m?js|cjs|json)$/.test(name)) files.push(full);
    } };
    walk(backend, true);
    const src = join(backend, 'src') + sep;
    const self = join(backend, 'src', 'knowledge', 'semantics', 'diagnostics.js');
    const scenarioDir = join(backend, 'src', 'knowledge', 'semantics', 'scenarios') + sep;
    assert.ok(files.length > 50);
    for (const file of files) {
        if (file === self || file.startsWith(scenarioDir)) continue;
        const text = readFileSync(file, 'utf8');
        const rel = relative(backend, file);
        if (file.startsWith(src)) {
            // Nothing under backend/src (pipeline, eligibility, publicAnalysis, routes, app.js, the other semantics modules) refers to it.
            for (const token of ['semantics/diagnostics', './diagnostics.js', 'semantics/scenarios', 'scenarios/', DIAGNOSTICS_GATE, 'semanticDiagnosticsReport', 'runClaimDiagnostics']) {
                assert.equal(text.includes(token), false, `${rel} references ${token}`);
            }
        } else if (file !== join(backend, 'scripts', 'semanticDiagnosticsReport.mjs')) {
            // Other scripts may read scenario files by path (claimTraceability.mjs does) but do not run diagnostics.
            assert.equal(/semantics\/diagnostics\.js|runClaimDiagnostics/.test(text), false, `${rel} imports the runner`);
        }
    }
    for (const rel of ['src/interpretation/pipeline.js', 'src/interpretation/eligibility.js', 'src/interpretation/publicAnalysis.js', 'src/app.js']) {
        assert.ok(files.includes(join(backend, ...rel.split('/'))), `${rel} scanned`);
    }
});
