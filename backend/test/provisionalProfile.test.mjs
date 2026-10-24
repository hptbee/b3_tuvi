// Internal provisional editorial profile (gate internal-provisional-profile/v1, status PROVISIONAL_AI_BOARD).
// Spec: docs/engineering/semantic-engine/J_PROVISIONAL_PROFILE.md. Engineering evidence only: an AI board record is
// not a human, expert or owner approval and not a release grant.
//
// Witness expectations are read from the adjudication JSON (docs/engineering/quality/adjudication/*.json), which was
// produced earlier by separate scripts; they are never derived from provisionalProfile.js or the scenario files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import {
    DEFAULT_PROVISIONAL_PROFILE, PROVISIONAL_GATE, PROVISIONAL_STATUS, evaluateProvisionalProfile, validateProvisionalProfile, withEnabledDecisions
} from '../src/knowledge/semantics/provisionalProfile.js';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(BACKEND, '..');
const readJson = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8'));
const CLAIMS = claimsDoc.claims;
const ID = Object.fromEntries(CLAIMS.map((c, i) => [i + 1, c.claimId]));
const ADJ_A = readJson('docs/engineering/quality/adjudication/claims_01_02_07.json');
const ADJ_B = readJson('docs/engineering/quality/adjudication/claims_09_12_13_14.json');
const DECISIONS = readJson('docs/engineering/quality/adjudication-board/DECISIONS.json');
const PROFILE_FILE = readJson('backend/src/knowledge/semantics/profiles/b3-provisional-editorial.v1.json');
const TUPLE = /^(\d{4})-(\d{2})-(\d{2}) h(\d{1,2}) g(-?1)$/;
const isDeepFrozen = (v) => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(isDeepFrozen));

function cast([year, month, day, hour, gender], input = {}) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}
const fromTuple = (t) => { const m = TUPLE.exec(t); assert.ok(m, t); return m.slice(1).map(Number); };
const tupleOf = ([y, m, d, h, g]) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} h${h} g${g}`;
const charts = new Map();
const chartOf = (tuple) => { if (!charts.has(tuple)) charts.set(tuple, cast(fromTuple(tuple))); return charts.get(tuple); };
// run(tuple) uses the committed profile; run(tuple, p) passes p as an own `profile` property, even when p is undefined.
const run = (tuple, ...profile) => evaluateProvisionalProfile(chartOf(tuple), profile.length ? { enabled: true, profile: profile[0] } : { enabled: true });
const recordOf = (res, claimId) => res.records.find((r) => r.claimId === claimId);

// Witnesses per decision, with expected provisional values from the adjudication JSON (positive = fires under the
// adjudicated reading, negative = does not). `enable` = the decisions switched on for that reading.
function adjB(n, reading) {
    const i = ADJ_B.claims[String(n)].interpretations[reading];
    return { positive: i.positiveCases.map((c) => tupleOf(c.input)), negative: i.negativeCases.map((c) => tupleOf(c.input)), firesAfter: i.firesAfter };
}
const I2B = ADJ_A.claims.find((c) => c.claimId === ID[2]).interpretations.find((i) => i.id === 'I2-B');
const WITNESSES = [
    { decisions: ['B3-ADJ-v1-001'], claimId: ID[2], reading: 'I2-B', removal: false,
        positive: I2B.positives.map((p) => p.tuple), negative: I2B.negatives.map((p) => p.tuple), gained: I2B.cohort.gained, firesAfter: I2B.cohort.firesAfter },
    { decisions: ['B3-ADJ-v1-003'], claimId: ID[9], reading: '9B', removal: true, ...adjB(9, '9B') },
    { decisions: ['B3-ADJ-v1-004'], claimId: ID[12], reading: '12B-host', removal: true, ...adjB(12, '12B-host') },
    { decisions: ['B3-ADJ-v1-005'], claimId: ID[13], reading: '13B-host', removal: true, ...adjB(13, '13B-host') },
    { decisions: ['B3-ADJ-v1-006'], claimId: ID[14], reading: '14B-host', removal: true, ...adjB(14, '14B-host') },
    { decisions: ['B3-ADJ-v1-007'], claimId: ID[14], reading: '14V', removal: true, ...adjB(14, '14V') },
    { decisions: ['B3-ADJ-v1-006', 'B3-ADJ-v1-007'], claimId: ID[14], reading: '14P-T', removal: true, ...adjB(14, '14P-T') }
];
const ALL_TUPLES = [...new Set(WITNESSES.flatMap((w) => [...w.positive, ...w.negative, ...(w.gained ?? [])]))].sort();
const DECISION_IDS = DEFAULT_PROVISIONAL_PROFILE.entries.map((e) => e.decisionId);

// ---------------------------------------------------------------- board record and profile shape
test('profile entries are exactly the board decisions marked implementInProvisionalProfile', () => {
    assert.equal(DECISIONS.status, 'FINAL_AI_BOARD_V1');
    const board = DECISIONS.decisions.filter((d) => d.implementInProvisionalProfile === true);
    assert.deepEqual(board.map((d) => d.decisionId).sort(), ['B3-ADJ-v1-001', 'B3-ADJ-v1-003', 'B3-ADJ-v1-004', 'B3-ADJ-v1-005', 'B3-ADJ-v1-006', 'B3-ADJ-v1-007', 'B3-ADJ-v1-020']);
    assert.deepEqual([...DECISION_IDS].sort(), board.map((d) => d.decisionId).sort());
    for (const e of DEFAULT_PROVISIONAL_PROFILE.entries) {
        const d = board.find((x) => x.decisionId === e.decisionId);
        assert.equal(d.verdict, 'PROVISIONAL_B3_EDITORIAL');
        assert.equal(d.claims, `#${CLAIMS.findIndex((c) => c.claimId === e.claimId) + 1}`, e.decisionId);
        if (e.effect === 'QUARANTINES') assert.deepEqual([e.readingId, e.condition, d.reading.includes('WORDING_QUARANTINED')], [null, null, true]);
        else assert.ok(d.reading.startsWith(`${e.readingId}:`), `${e.decisionId} names ${e.readingId}`);
        assert.equal(e.confidence, d.confidence, `${e.decisionId} confidence`);
        assert.equal(e.reversalConditions, d.reversalConditions, `${e.decisionId} reversal`);
        assert.equal(e.enabled, true);
    }
    // Board record conditions carried by the entries (Lead, final record).
    const field = (id, key) => DEFAULT_PROVISIONAL_PROFILE.entries.find((e) => e.decisionId === id)[key];
    assert.deepEqual(DECISION_IDS.map((id) => field(id, 'confidence')), ['HIGH (safety)', 'MEDIUM', 'LOW-MEDIUM', 'MEDIUM', 'LOW', 'LOW-MEDIUM', 'LOW']);
    assert.deepEqual(DECISION_IDS.filter((id) => field(id, 'wordingStatus')), ['B3-ADJ-v1-001']);
    assert.equal(field('B3-ADJ-v1-001', 'wordingStatus'), 'NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP');
    assert.deepEqual(DECISION_IDS.filter((id) => field(id, 'disclosureStatus') === 'HOST_TAIL_EVALUATED_IN_PROFILE'), ['B3-ADJ-v1-004', 'B3-ADJ-v1-005', 'B3-ADJ-v1-006']);
    assert.match(field('B3-ADJ-v1-006', 'reversalConditions'), /Liêm-only tail reading/);
    // Liêm clause (B3-ADJ-v1-008 ABSTAIN) is not evaluated and no brightness operand is used anywhere.
    const text = JSON.stringify(PROFILE_FILE);
    for (const token of ['liem_trinh', 'brightness', 'unresolved', 'B3-ADJ-v1-008', '"approval"', '"approved"', 'APPROVED', 'activation']) assert.equal(text.includes(token), false, token);
    assert.equal(PROFILE_FILE.status, PROVISIONAL_STATUS);
    assert.match(PROFILE_FILE.authority, /Not human, classical-expert, Source Review or owner approval; not a publication or release grant/);
    assert.deepEqual(DEFAULT_PROVISIONAL_PROFILE, PROFILE_FILE);
    assert.ok(isDeepFrozen(DEFAULT_PROVISIONAL_PROFILE));
});

test('each entry encodes its EXPERIMENTAL scenario reading literally (condition, kind, precedence, source edition)', () => {
    for (const e of DEFAULT_PROVISIONAL_PROFILE.entries.filter((x) => x.effect !== 'QUARANTINES')) {
        const scenario = readJson(`backend/src/knowledge/semantics/scenarios/${e.claimId}.json`);
        const reading = scenario.readings.find((r) => r.id === e.readingId);
        assert.ok(reading, `${e.claimId} ${e.readingId}`);
        assert.equal(e.sourceProfile, scenario.sourceProfile);
        assert.deepEqual(e.sourceEdition, scenario.sourceEdition);
        if (e.effect === 'WIDENS') {
            assert.deepEqual(reading.qualifiers, []);
            assert.deepEqual(e.condition, reading.condition);
            assert.equal(e.kind, 'ALTERNATIVE_CASE');
        } else {
            const own = reading.qualifiers;
            assert.equal(own.length, 1, `${e.readingId} has one qualifier`);
            assert.equal(own[0].activation, 'inactive', 'the scenario stays inactive');
            assert.deepEqual(e.condition, own[0].condition);
            assert.equal(e.kind, own[0].kind);
            assert.deepEqual(e.precedence, own[0].precedence ?? null);
        }
    }
});

// ---------------------------------------------------------------- gate
test('gate off: nothing is read or evaluated', () => {
    let touched = 0;
    const chart = new Proxy({}, { get() { touched++; throw new Error('read'); }, has() { touched++; return false; }, ownKeys() { touched++; return []; },
        getOwnPropertyDescriptor() { touched++; return undefined; }, getPrototypeOf() { touched++; return Object.prototype; } });
    let getter = 0;
    const accessor = Object.defineProperty({}, 'enabled', { get() { getter++; return true; }, enumerable: true });
    const proxyOptions = new Proxy({ enabled: true }, { getOwnPropertyDescriptor() { touched++; return undefined; }, get() { touched++; return true; } });
    for (const options of [undefined, {}, { enabled: false }, { enabled: 'true' }, { enabled: 1 }, accessor, Object.create({ enabled: true }), proxyOptions, null, [true]]) {
        const res = evaluateProvisionalProfile(chart, options);
        assert.deepEqual(res, { enabled: false, gate: PROVISIONAL_GATE });
        assert.ok(Object.isFrozen(res));
    }
    assert.equal(touched, 0, 'the chart or a Proxy option was touched with the gate off');
    assert.equal(getter, 0, 'an enabled getter was invoked');
});

// ---------------------------------------------------------------- default path unchanged
test('default path is byte-identical with the profile evaluated; defaultEligible is the unchanged runtime gate', () => {
    for (const tuple of ALL_TUPLES) {
        const chart = chartOf(tuple);
        const chartText = JSON.stringify(chart);
        const analysis = JSON.stringify(interpretChart(chart));
        const pub = JSON.stringify(publicAnalysis(interpretChart(chart)));
        const res = run(tuple);
        assert.equal(res.ok, true);
        assert.equal(JSON.stringify(chart), chartText, 'chart mutated');
        assert.equal(JSON.stringify(interpretChart(chart)), analysis, 'pipeline output changed');
        assert.equal(JSON.stringify(publicAnalysis(interpretChart(chart))), pub, 'public output changed');
        // Independent read of the runtime gate on each claim's host statement.
        const reading = interpretChart(chart);
        for (const claim of CLAIMS) {
            const st = reading.statements.find((s) => s.functionId === claim.relatedPalaces[0] && !s.thanOverlay);
            const gate = st.claimApplicability.filter((g) => g.claimId === claim.claimId);
            assert.equal(gate.length, 1);
            assert.equal(recordOf(res, claim.claimId).defaultEligible, gate[0].eligible, `${tuple} ${claim.claimId}`);
        }
    }
    assert.deepEqual(DEFAULT_PROVISIONAL_PROFILE, PROFILE_FILE, 'profile changed by evaluation');
});

test('result shape: deep-frozen, one record per claim in catalog order, no birth input or chart payload', () => {
    const sentinel = 'PRIVATE_PROVISIONAL_INPUT_41D2';
    const chart = cast(fromTuple(WITNESSES[2].negative[0]), { name: sentinel, day: 15, month: 5, year: 1984, hour: 6, gender: 1 });
    const res = evaluateProvisionalProfile(chart, { enabled: true });
    assert.ok(isDeepFrozen(res));
    assert.deepEqual(Object.keys(res), ['enabled', 'gate', 'profileId', 'version', 'status', 'ok', 'errors', 'records']);
    assert.equal(res.status, 'PROVISIONAL_AI_BOARD');
    assert.deepEqual(res.records.map((r) => r.claimId), CLAIMS.map((c) => c.claimId));
    for (const r of res.records) {
        assert.deepEqual(Object.keys(r), ['claimId', 'defaultEligible', 'provisionalEligible', 'appliedDecisions', 'reasons', 'wordingStatus', 'disclosureStatus']);
        assert.ok(r.reasons.every((code) => /^(?:(?:B3-ADJ-v1-\d{3}|profile):[A-Z_]+|[A-Z_]+)$/.test(code)), r.reasons.join());
    }
    const text = JSON.stringify(res);
    for (const token of [sentinel, '1984', '"year"', '"month"', '"day"', '"hour"', '"gender"', 'lunar', 'palaces', 'locator', 'Wording', 'section'])
        assert.equal(text.includes(token), false, token);
    assert.throws(() => { res.records[0].provisionalEligible = true; }, TypeError);
});

// ---------------------------------------------------------------- witnesses (expected values from the adjudication JSON)
for (const w of WITNESSES) {
    test(`${w.decisions.join(' + ')} (${w.reading}): adjudication witnesses`, () => {
        assert.ok(w.positive.length >= 2 && w.negative.length >= 2, 'at least two positive and two negative witnesses');
        const profile = withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, w.decisions);
        for (const t of w.positive) {
            const r = recordOf(run(t, profile), w.claimId);
            assert.equal(r.provisionalEligible, true, `${t} fires under ${w.reading}`);
        }
        for (const t of w.negative) {
            const r = recordOf(run(t, profile), w.claimId);
            assert.equal(r.provisionalEligible, false, `${t} does not fire under ${w.reading}`);
            if (w.removal) {
                assert.equal(r.defaultEligible, true, `${t} is a removal witness (runtime fires today)`);
                assert.ok(r.appliedDecisions.length >= 1 && r.appliedDecisions.every((id) => w.decisions.includes(id)), `${t} removed by ${w.decisions}`);
            }
        }
        for (const t of w.gained ?? []) {
            const r = recordOf(run(t, profile), w.claimId);
            assert.deepEqual([r.defaultEligible, r.provisionalEligible, r.appliedDecisions], [false, true, w.decisions], `${t} gained`);
        }
    });
}

test('#2 widening never removes and never overrides a non-condition gate', () => {
    const profile = withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, ['B3-ADJ-v1-001']);
    const positives = I2B.positives.map((p) => p.tuple);
    const old = ADJ_A.claims.find((c) => c.claimId === ID[2]).interpretations.find((i) => i.id === 'I2-A').positives.map((p) => p.tuple);
    for (const t of [...positives, ...old]) {
        const r = recordOf(run(t, profile), ID[2]);
        assert.equal(r.provisionalEligible, true, t);
    }
    // A chart without Tử Vi in Tài Bạch is not widened even with Không/Kiếp there.
    for (const t of I2B.negatives.map((p) => p.tuple)) assert.equal(recordOf(run(t, profile), ID[2]).appliedDecisions.length, 0);
});

test('#2 widening applies only when conditions_not_met is the sole runtime failure', () => {
    const tuple = '1984-03-15 h0 g1';
    assert.ok(I2B.cohort.gained.includes(tuple), 'a chart the adjudication JSON lists as gained by I2-B');
    const base = chartOf(tuple);
    const gateOf = (chart) => {
        const st = interpretChart(chart).statements.find((s) => s.functionId === 'tai_bach' && !s.thanOverlay);
        return st.claimApplicability.find((g) => g.claimId === ID[2]);
    };
    // Control: the unforged chart is gained.
    assert.deepEqual(gateOf(base).reasons, ['conditions_not_met']);
    assert.deepEqual(recordOf(evaluateProvisionalProfile(base, { enabled: true }), ID[2]).appliedDecisions, ['B3-ADJ-v1-001']);
    // A failing non-condition gate next to conditions_not_met (forged school) and a condition the runtime could not
    // evaluate (host palace functionStatus unknown) must not be widened. Star placement, and so the I2-B predicate, is unchanged.
    const school = { ...base, schoolId: 'forged-school' };
    const unknownHost = { ...base, palaces: base.palaces.map((p) => (p.functionId === 'tai_bach' ? { ...p, functionStatus: 'unknown' } : p)) };
    for (const [name, chart, reasons] of [['school', school, ['school_mismatch', 'conditions_not_met']], ['functionStatus', unknownHost, ['conditions_not_evaluated']]]) {
        assert.deepEqual(gateOf(chart).reasons, reasons, `${name} runtime reasons`);
        for (const options of [{ enabled: true }, { enabled: true, profile: withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, ['B3-ADJ-v1-001']) }]) {
            const r = recordOf(evaluateProvisionalProfile(chart, options), ID[2]);
            assert.deepEqual([r.defaultEligible, r.provisionalEligible, r.appliedDecisions, r.reasons, r.wordingStatus], [false, false, [], [], null], `${name} not widened`);
        }
    }
});

test('excluded witnesses carry the exact exclusion reason (not a fail-closed reason)', () => {
    const cases = [
        [ID[9], adjB(9, '9B').negative, 'B3-ADJ-v1-003', 'ALTERNATIVE_CASE_EXCLUDES', null],
        [ID[12], adjB(12, '12B-host').negative, 'B3-ADJ-v1-004', 'EXCLUSION_EXCLUDES', null],
        [ID[13], adjB(13, '13B-host').negative, 'B3-ADJ-v1-005', 'EXCLUSION_EXCLUDES', null]
    ];
    for (const [claimId, tuples, id, code] of cases) {
        assert.ok(tuples.length >= 2);
        for (const t of tuples) {
            const r = recordOf(run(t), claimId);
            assert.deepEqual(r, { claimId, defaultEligible: true, provisionalEligible: false, appliedDecisions: [id], reasons: [`${id}:${code}`], wordingStatus: null, disclosureStatus: null }, `${t} ${id}`);
        }
    }
});

test('B3-ADJ-v1-020: #1 is quarantined on every chart; default unchanged; toggling it off restores the default', () => {
    const i1a = ADJ_A.claims.find((c) => c.claimId === ID[1]).interpretations.find((i) => i.id === 'I1-A');
    const positives = i1a.positives.map((p) => p.tuple);
    const negatives = i1a.negatives.map((p) => p.tuple);
    assert.ok(positives.length >= 2 && negatives.length >= 2);
    const off = withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, DECISION_IDS.filter((id) => id !== 'B3-ADJ-v1-020'));
    for (const [tuples, fires] of [[positives, true], [negatives, false]]) {
        for (const t of tuples) {
            const r = recordOf(run(t), ID[1]);
            assert.deepEqual([r.defaultEligible, r.provisionalEligible, r.appliedDecisions, r.reasons, r.wordingStatus], [fires, false, ['B3-ADJ-v1-020'], ['WORDING_QUARANTINED'], null], t);
            const back = recordOf(run(t, off), ID[1]);
            assert.deepEqual([back.provisionalEligible, back.reasons], [fires, []], `${t} without the quarantine`);
        }
    }
});

test('record flags: #2 gained charts need the wording update; host-tail claims disclose the evaluated tail', () => {
    const gained = I2B.cohort.gained;
    const i2a = ADJ_A.claims.find((c) => c.claimId === ID[2]).interpretations.find((i) => i.id === 'I2-A').positives.map((p) => p.tuple);
    for (const t of gained) assert.equal(recordOf(run(t), ID[2]).wordingStatus, 'NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP', t);
    for (const t of i2a) {
        const r = recordOf(run(t), ID[2]);
        assert.deepEqual([r.defaultEligible, r.provisionalEligible, r.wordingStatus], [true, true, null], `${t} fires by default: not flagged`);
    }
    for (const w of WITNESSES.filter((x) => x.removal)) {
        const discloses = w.decisions.some((id) => ['B3-ADJ-v1-004', 'B3-ADJ-v1-005', 'B3-ADJ-v1-006'].includes(id));
        const profile = withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, w.decisions);
        for (const t of w.positive) assert.equal(recordOf(run(t, profile), w.claimId).disclosureStatus, discloses ? 'HOST_TAIL_EVALUATED_IN_PROFILE' : null, `${w.reading} ${t}`);
        for (const t of w.negative) assert.equal(recordOf(run(t, profile), w.claimId).disclosureStatus, null, `${w.reading} ${t} withheld`);
    }
    // Claims without a host-tail entry never carry the disclosure flag.
    for (const t of ALL_TUPLES) for (const r of run(t).records) if (![ID[12], ID[13], ID[14]].includes(r.claimId)) assert.equal(r.disclosureStatus, null);
});

// ---------------------------------------------------------------- per-decision toggles
test('per-decision toggles: all off equals default; each decision touches only its claim; #14 decisions are independent', () => {
    const none = withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, []);
    assert.equal(validateProvisionalProfile(none).ok, true);
    const singles = Object.fromEntries(DECISION_IDS.map((id) => [id, withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, [id])]));
    const allBut = (id) => withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, DECISION_IDS.filter((x) => x !== id));
    let changed = 0;
    for (const t of ALL_TUPLES) {
        for (const r of run(t, none).records) {
            assert.equal(r.provisionalEligible, r.defaultEligible, `${t} ${r.claimId} all off`);
            assert.deepEqual([r.appliedDecisions, r.reasons], [[], []]);
        }
        const full = run(t);
        for (const [id, profile] of Object.entries(singles)) {
            const claimId = DEFAULT_PROVISIONAL_PROFILE.entries.find((e) => e.decisionId === id).claimId;
            for (const r of run(t, profile).records) {
                if (r.claimId !== claimId) assert.equal(r.provisionalEligible, r.defaultEligible, `${id} changed ${r.claimId}`);
                else if (r.provisionalEligible !== r.defaultEligible) changed++;
            }
        }
        // Locality: every claim's full-profile result equals the result with only that claim's decisions on.
        for (const r of full.records) {
            const own = DEFAULT_PROVISIONAL_PROFILE.entries.filter((e) => e.claimId === r.claimId).map((e) => e.decisionId);
            assert.deepEqual(recordOf(run(t, withEnabledDecisions(DEFAULT_PROVISIONAL_PROFILE, own)), r.claimId), r);
        }
        // Switching one #14 decision off leaves exactly the other one.
        assert.deepEqual(recordOf(run(t, allBut('B3-ADJ-v1-007')), ID[14]), recordOf(run(t, singles['B3-ADJ-v1-006']), ID[14]));
        assert.deepEqual(recordOf(run(t, allBut('B3-ADJ-v1-006')), ID[14]), recordOf(run(t, singles['B3-ADJ-v1-007']), ID[14]));
    }
    assert.ok(changed > 10, 'the single-decision profiles changed witness charts');
    // Charts lost only under 14V (Vũ Khúc co-host, no host sát) or only under 14B-host, from the diagnostics report:
    // each is withheld only while its own decision is on.
    const diag = readJson('docs/engineering/semantic-engine/diagnostics-report.json').claims.find((c) => c.claimId === ID[14]);
    const lostOf = (id) => diag.readings.find((r) => r.id === id).lost;
    const vuOnly = lostOf('14V').filter((t) => !lostOf('14B-host').includes(t)).slice(0, 2);
    const sixOnly = lostOf('14B-host').filter((t) => !lostOf('14V').includes(t)).slice(0, 2);
    assert.deepEqual([vuOnly.length, sixOnly.length], [2, 2]);
    for (const [tuples, id, other] of [[vuOnly, 'B3-ADJ-v1-007', 'B3-ADJ-v1-006'], [sixOnly, 'B3-ADJ-v1-006', 'B3-ADJ-v1-007']]) {
        for (const t of tuples) {
            assert.equal(recordOf(run(t), ID[14]).provisionalEligible, false, `${t} full`);
            assert.equal(recordOf(run(t, allBut(id)), ID[14]).provisionalEligible, true, `${t} without ${id}`);
            assert.deepEqual(recordOf(run(t, allBut(other)), ID[14]).appliedDecisions, [id], `${t} without ${other}`);
        }
    }
});

// ---------------------------------------------------------------- fail closed
function mutate(fn) { const p = structuredClone(PROFILE_FILE); fn(p); return p; }
const E = (p, n) => p.entries.find((e) => e.decisionId === `B3-ADJ-v1-${n}`);
const MALFORMED = {
    getter: () => mutate((p) => Object.defineProperty(E(p, '001'), 'enabled', { get() { throw new Error('getter invoked'); }, enumerable: true })),
    cycle: () => mutate((p) => { E(p, '004').condition.items[0].loop = E(p, '004').condition; }),
    sparseEntries: () => mutate((p) => { delete p.entries[1]; }),
    sparseItems: () => mutate((p) => { E(p, '004').condition.items.length = 9; }),
    proxy: () => new Proxy(structuredClone(PROFILE_FILE), {}),
    classInstance: () => Object.assign(new (class Profile {})(), structuredClone(PROFILE_FILE)),
    protoKey: () => mutate((p) => { Object.defineProperty(E(p, '001'), '__proto__', { value: {}, enumerable: true }); }),
    symbolKey: () => mutate((p) => { E(p, '001')[Symbol('x')] = 1; }),
    unknownStarId: () => mutate((p) => { E(p, '004').condition.items[4].starId = 'dia_khong_x'; }),
    starNameNotId: () => mutate((p) => { E(p, '004').condition.items[0] = { op: 'star_present', target: 'huynh_de', star: 'Kình Dương' }; }),
    starIdAndName: () => mutate((p) => { E(p, '003').condition.star = 'Thiên Cơ'; }),
    targetNotHost: () => mutate((p) => { E(p, '004').condition.items[0].target = 'menh'; }),
    brightnessLeaf: () => mutate((p) => { E(p, '007').condition = { op: 'brightness_in', target: 'phu_the', star: 'thien_tuong', grades: ['廟'] }; }),
    placeholderLeaf: () => mutate((p) => { E(p, '007').condition = { op: 'unresolved', operand: 'brightness' }; }),
    zoneLeaf: () => mutate((p) => { E(p, '005').condition = { op: 'tam_phuong_tu_chinh', target: 'phu_the', starIds: ['kinh_duong'] }; }),
    statusApproved: () => mutate((p) => { p.status = 'APPROVED'; }),
    statusLower: () => mutate((p) => { p.status = 'approved'; }),
    approvalObject: () => mutate((p) => { E(p, '001').approval = { decisionRef: 'D-04', reviewers: ['a', 'b'], evidenceTuple: [1984, 3, 15, 0, -1] }; }),
    activationApproved: () => mutate((p) => { E(p, '001').activation = 'approved'; }),
    profileApproval: () => mutate((p) => { p.approval = { status: 'approved' }; }),
    authorityMissing: () => mutate((p) => { p.authority = 'Owner approved.'; }),
    contextualNote: () => mutate((p) => { E(p, '004').kind = 'CONTEXTUAL_NOTE'; }),
    intensifier: () => mutate((p) => { E(p, '004').kind = 'OPTIONAL_INTENSIFIER'; }),
    noteEffect: () => mutate((p) => { E(p, '004').effect = 'NOTE'; }),
    basePrevails: () => mutate((p) => { E(p, '003').precedence.decision = 'BASE_PREVAILS'; }),
    foreignPrecedence: () => mutate((p) => { E(p, '003').precedence.sourceId = 'thai-thu-lang-tan-bien'; }),
    wideningExclusion: () => mutate((p) => { E(p, '001').kind = 'EXCLUSION'; }),
    duplicateDecision: () => mutate((p) => { E(p, '007').decisionId = 'B3-ADJ-v1-006'; }),
    badDecisionId: () => mutate((p) => { E(p, '001').decisionId = 'D-04'; }),
    unknownClaim: () => mutate((p) => { E(p, '001').claimId = 'interp-unknown'; }),
    sourceProfileMismatch: () => mutate((p) => { E(p, '001').sourceProfile = 'tan-bien'; }),
    editionMismatch: () => mutate((p) => { E(p, '001').sourceEdition.editionId = 'iztro-juan2-other'; }),
    enabledString: () => mutate((p) => { E(p, '001').enabled = 'true'; }),
    emptyEntries: () => mutate((p) => { p.entries = []; }),
    extraTopKey: () => mutate((p) => { p.note = 'x'; }),
    wrongVersion: () => mutate((p) => { p.version = 'v2'; }),
    quarantineWithCondition: () => mutate((p) => { E(p, '020').condition = { op: 'star_present', target: 'menh', starId: 'tu_vi' }; }),
    quarantineWithReading: () => mutate((p) => { E(p, '020').readingId = 'I1-A'; }),
    quarantineKind: () => mutate((p) => { E(p, '020').kind = 'ALTERNATIVE_CASE'; }),
    readingMissing: () => mutate((p) => { E(p, '004').readingId = null; }),
    confidenceUnknown: () => mutate((p) => { E(p, '005').confidence = 'VERY HIGH'; }),
    confidenceMissing: () => mutate((p) => { delete E(p, '005').confidence; }),
    reversalEmpty: () => mutate((p) => { E(p, '006').reversalConditions = ' '; }),
    wordingUnknown: () => mutate((p) => { E(p, '001').wordingStatus = 'READY'; }),
    wordingOnExclusion: () => mutate((p) => { E(p, '004').wordingStatus = 'NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP'; }),
    disclosureUnknown: () => mutate((p) => { E(p, '004').disclosureStatus = 'DISCLOSED'; }),
    disclosureOnWidening: () => mutate((p) => { E(p, '001').disclosureStatus = 'HOST_TAIL_EVALUATED_IN_PROFILE'; }),
    nullProfile: () => null,
    undefinedProfile: () => undefined
};

test('malformed profiles fail closed: every claim provisionally not eligible, getters never invoked', () => {
    const t = WITNESSES[2].negative[0];
    for (const [name, make] of Object.entries(MALFORMED)) {
        const profile = make();
        assert.equal(validateProvisionalProfile(profile).ok, false, `${name} validated`);
        const res = run(t, profile);
        assert.equal(res.ok, false, name);
        assert.ok(res.errors.length > 0, name);
        assert.equal(res.records.length, CLAIMS.length);
        for (const r of res.records) assert.deepEqual([r.provisionalEligible, r.appliedDecisions, r.reasons], [false, [], ['PROFILE_INVALID']], `${name} ${r.claimId}`);
        assert.ok(isDeepFrozen(res));
    }
    const accessorProfile = Object.defineProperty({ enabled: true }, 'profile', { get() { throw new Error('getter invoked'); }, enumerable: true });
    const res = evaluateProvisionalProfile(chartOf(t), accessorProfile);
    assert.equal(res.ok, false);
    assert.ok(res.records.every((r) => r.provisionalEligible === false));
});

test('non-throwing getters and nested Proxies are rejected without a single invocation or trap hit', () => {
    const t = WITNESSES[2].negative[0];
    let calls = 0;
    const counted = (value) => ({ get() { calls++; return value; }, enumerable: true, configurable: true });
    let traps = 0;
    const trapAll = Object.fromEntries(['get', 'set', 'has', 'ownKeys', 'getOwnPropertyDescriptor', 'getPrototypeOf', 'setPrototypeOf', 'defineProperty',
        'deleteProperty', 'isExtensible', 'preventExtensions', 'apply', 'construct'].map((name) => [name, (...args) => { traps++; return Reflect[name](...args); }]));
    const variants = {
        // Getters that would return perfectly valid values.
        entryEnabled: () => mutate((p) => Object.defineProperty(E(p, '001'), 'enabled', counted(true))),
        entryCondition: () => mutate((p) => { const c = E(p, '004').condition; Object.defineProperty(E(p, '004'), 'condition', counted(c)); }),
        profileStatus: () => mutate((p) => Object.defineProperty(p, 'status', counted(PROVISIONAL_STATUS))),
        entriesItem: () => mutate((p) => { const e = p.entries[0]; Object.defineProperty(p.entries, '0', counted(e)); }),
        // Proxies nested below plain data (a counting handler that forwards everything).
        conditionItems: () => mutate((p) => { E(p, '004').condition.items = new Proxy(E(p, '004').condition.items, trapAll); }),
        reviewers: () => mutate((p) => { E(p, '001').approval = { decisionRef: 'D-04', reviewers: new Proxy(['a', 'b'], trapAll), evidenceTuple: [1984, 3, 15, 0, -1] }; }),
        sourceEdition: () => mutate((p) => { E(p, '003').sourceEdition = new Proxy(E(p, '003').sourceEdition, trapAll); }),
        entriesArray: () => mutate((p) => { p.entries = new Proxy(p.entries, trapAll); })
    };
    for (const [name, make] of Object.entries(variants)) {
        const profile = make();
        calls = 0; traps = 0;
        assert.equal(validateProvisionalProfile(profile).ok, false, `${name} validated`);
        const res = run(t, profile);
        assert.equal(res.ok, false, name);
        for (const r of res.records) assert.deepEqual([r.provisionalEligible, r.reasons], [false, ['PROFILE_INVALID']], `${name} ${r.claimId}`);
        assert.deepEqual([calls, traps], [0, 0], `${name}: getter calls / Proxy trap hits`);
    }
    calls = 0;
    const options = Object.defineProperty({ enabled: true }, 'profile', counted(structuredClone(PROFILE_FILE)));
    assert.equal(evaluateProvisionalProfile(chartOf(t), options).ok, false);
    assert.equal(calls, 0, 'profile option getter invoked');
});

test('unresolved conditions and unavailable runtime gates fail closed', () => {
    // A chart whose fact snapshot cannot be built (Thân index removed) while the runtime still answers: the #12
    // exclusion and the #2 widening are UNRESOLVED, so the claims are provisionally not eligible.
    const base = chartOf(WITNESSES[2].negative[0]);
    const forged = { ...base, thanPalaceId: null };
    const res = evaluateProvisionalProfile(forged, { enabled: true });
    assert.equal(res.ok, true);
    const r12 = recordOf(res, ID[12]);
    assert.equal(r12.defaultEligible, true);
    assert.equal(r12.provisionalEligible, false);
    assert.ok(r12.reasons.includes('PROVISIONAL_UNRESOLVED_FAIL_CLOSED') && r12.reasons.includes('B3-ADJ-v1-004:EXCLUSION_UNRESOLVED'), r12.reasons.join());
    const r2 = recordOf(res, ID[2]);
    assert.deepEqual([r2.provisionalEligible, r2.reasons.includes('B3-ADJ-v1-001:UNRESOLVED')], [false, true]);
    // Claims without entries keep the default.
    for (const r of res.records.filter((x) => ![ID[1], ID[2], ID[9], ID[12], ID[13], ID[14]].includes(x.claimId))) assert.equal(r.provisionalEligible, r.defaultEligible);
    for (const bad of [{}, { ok: false }, null, 'chart']) {
        const out = evaluateProvisionalProfile(bad, { enabled: true });
        assert.equal(out.ok, true);
        for (const r of out.records) {
            const reasons = r.claimId === ID[1] ? ['LEGACY_GATE_UNAVAILABLE', 'WORDING_QUARANTINED'] : ['LEGACY_GATE_UNAVAILABLE'];
            assert.deepEqual([r.defaultEligible, r.provisionalEligible, r.reasons], [null, false, reasons]);
        }
    }
});

// ---------------------------------------------------------------- isolation
function reachableFiles(entry) {
    const seen = new Set();
    const stack = [entry];
    const spec = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    while (stack.length) {
        const file = stack.pop();
        if (seen.has(file)) continue;
        seen.add(file);
        if (!/\.(m?js)$/.test(file)) continue;
        for (const m of readFileSync(file, 'utf8').matchAll(spec)) {
            const s = m[1] ?? m[2] ?? m[3];
            if (!s.startsWith('.')) continue;
            const base = path.resolve(path.dirname(file), s);
            const hit = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')].find((c) => { try { return statSync(c).isFile(); } catch { return false; } });
            if (hit) stack.push(hit);
        }
    }
    return seen;
}
function scan(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? (d.name === 'node_modules' ? [] : scan(path.join(dir, d.name))) : [path.join(dir, d.name)]));
}

test('isolation: unreachable from server.js; no production module refers to the profile', () => {
    const reached = reachableFiles(path.join(BACKEND, 'server.js'));
    assert.ok(reached.size > 20 && [...reached].some((f) => f.endsWith(path.join('src', 'app.js'))), 'the walk sees the real server graph');
    for (const f of reached) assert.ok(!/provisionalProfile|b3-provisional-editorial/.test(f), `${f} is reachable from server.js`);
    // Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): the only profile files the server reaches are
    // the committed contextual profile, its school tables and the domain profile loaded by the shared core, all through
    // the contextual runtime; never the provisional profile.
    const PROFILES = /[\\/]semantics[\\/]profiles[\\/]/;
    assert.deepEqual([...reached].filter((f) => PROFILES.test(f)).map((f) => path.basename(f)).sort(), ['b3-contextual-stars.v2.json', 'b3-domain-candidates.v1.json', 'tu-hoa-school-tables.v1.json']);
    const allowed = new Set([path.join(BACKEND, 'src', 'knowledge', 'semantics', 'provisionalProfile.js'), path.join(BACKEND, 'scripts', 'provisionalProfileReport.mjs'),
        // Read-only independent audit script (docs/engineering/quality/PROVISIONAL_PROFILE_AUDIT.md); not runtime code.
        path.join(BACKEND, 'scripts', 'provisionalProfileAudit.mjs'),
        // The test runner registers this test file by name; it is not runtime code.
        path.join(BACKEND, 'scripts', 'runTests.mjs')]);
    for (const f of [...scan(path.join(BACKEND, 'src')), ...scan(path.join(BACKEND, 'scripts')), path.join(BACKEND, 'server.js')].filter((x) => /\.(m?js)$/.test(x))) {
        if (allowed.has(f)) continue;
        const text = readFileSync(f, 'utf8');
        assert.ok(!/provisionalProfile|b3-provisional-editorial|PROVISIONAL_AI_BOARD/.test(text), `${f} refers to the provisional profile`);
    }
    // The module itself imports only the unchanged pipeline, catalogs and the semantic engine.
    const own = readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'provisionalProfile.js'), 'utf8');
    const specs = [...own.matchAll(/^import [^;]*?from '([^']+)'/gm)].map((m) => m[1]).sort();
    assert.deepEqual(specs, ['../../../../docs/knowledge/interpretation-claims.json', '../../engine/starCatalog.js', '../../interpretation/pipeline.js',
        './condition.js', './profiles/b3-provisional-editorial.v1.json', './qualifiers.js', 'node:util']);
});

// ---------------------------------------------------------------- committed report
test('committed report: board counts, default parity baseline, synthetic tuple ids only', () => {
    const report = readJson('docs/engineering/semantic-engine/provisional-profile-report.json');
    const shadow = readJson('docs/engineering/semantic-engine/shadow-parity-report.json');
    assert.equal(report.status, 'PROVISIONAL_AI_BOARD');
    assert.equal(report.gate, PROVISIONAL_GATE);
    assert.deepEqual(report.crossChecks, { problems: 0, status: 'PASS' });
    assert.equal(report.cohort.applicabilityOutputSha256, shadow.cohort.applicabilityOutputSha256);
    assert.ok(report.cohort.applicabilityOutputSha256.startsWith('f6ba17c8'));
    assert.deepEqual(report.totals.baseline, { chartsWithAnyClaim: 647, claimHits: 770 });
    assert.deepEqual(report.totals.baseline, { chartsWithAnyClaim: shadow.totals.chartsWithAnyClaim, claimHits: shadow.totals.claimHits });
    // Board record cohortImpact strings, parsed here (independent of the report script's constants).
    const impact = {};
    for (const d of DECISIONS.decisions.filter((x) => x.implementInProvisionalProfile)) {
        const m = /#(\d+)(?: fires|:) (\d+) -> (\d+)/.exec(d.cohortImpact);
        if (m) impact[m[1]] = [Number(m[2]), Number(m[3])];
    }
    assert.deepEqual(impact, { 1: [2, 0], 2: [22, 28], 9: [92, 74], 12: [88, 45], 13: [96, 56], 14: [114, 56] });
    const delta = Object.values(impact).reduce((n, [before, after]) => n + after - before, 0);
    assert.equal(report.totals.provisional.claimHits, 770 + delta);
    assert.ok(report.totals.provisional.chartsWithAnyClaim < 647);
    assert.deepEqual([report.totals.wordingFlagged, report.totals.gained], [6, 6]);
    for (const c of report.claims) {
        const legacy = shadow.claims.find((x) => x.claimId === c.claimId);
        assert.equal(c.defaultFires, legacy.legacyEligible, c.claimId);
        if (impact[c.n]) assert.deepEqual([c.defaultFires, c.provisionalFires], impact[c.n], `#${c.n}`);
        else assert.deepEqual([c.provisionalFires, c.gained, c.lost], [c.defaultFires, [], []], `#${c.n} unchanged`);
        assert.equal(c.crossCheck, 'MATCH');
        assert.equal(c.gained.length - c.lost.length, c.provisionalFires - c.defaultFires);
        for (const t of [...c.gained, ...c.lost]) assert.match(t, TUPLE);
    }
    assert.deepEqual(adjB(14, '14P-T').firesAfter, 56);
    const forbidden = new Set(['year', 'month', 'day', 'hour', 'gender', 'lunar', 'name', 'input', 'chart', 'palaces', 'stars', 'locator', 'approvedWording', 'approval']);
    const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        for (const [k, v] of Object.entries(node)) { assert.equal(forbidden.has(k), false, k); walk(v); }
    };
    walk(report);
});
