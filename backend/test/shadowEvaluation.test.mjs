// Internal shadow evaluation (gate internal-shadow-evaluation/v1) and the claim condition adapter.
// Spec: docs/engineering/semantic-engine/G_SHADOW.md. Engineering evidence only: no source, owner or expert verification.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { synthesize } from '../src/interpretation/wholeChart.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';
import { CLAIM_CONDITION_ADAPTER_VERSION, adaptClaimCondition, adaptConditionTree } from '../src/knowledge/semantics/claimConditionAdapter.js';
import { PARITY_BASES, SHADOW_GATE, SHADOW_CLASSIFICATIONS, runShadowEvaluation } from '../src/knowledge/semantics/shadow.js';

const BACKEND = new URL('../', import.meta.url);
const CLAIMS = claimsDoc.claims;
const ID = Object.fromEntries(CLAIMS.map((c, i) => [i + 1, c.claimId]));
const deepFreeze = (v) => { if (v && typeof v === 'object') { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const isDeepFrozen = (v) => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(isDeepFrozen));

function cast({ year, month, day, hour, gender }, input = {}) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}

// ---------------------------------------------------------------- adapter on the 14 real claims (literal expectations)
const sp = (target, starId) => ({ op: 'star_present', target, starId });
const EXPECTED_NODES = {
    [ID[2]]: { op: 'and', items: [sp('tai_bach', 'tu_vi'), { op: 'or', items: [sp('tai_bach', 'kinh_duong'), sp('tai_bach', 'da_la'), sp('tai_bach', 'hoa_tinh'), sp('tai_bach', 'linh_tinh')] }] },
    [ID[3]]: { op: 'same_palace', target: 'phuc_duc', starIds: ['thien_dong', 'thien_luong'] },
    [ID[4]]: { op: 'and', items: [{ op: 'same_palace', target: 'quan_loc', starIds: ['thien_co', 'cu_mon'] }, { op: 'branch', target: 'quan_loc', branchIds: [10] }] },
    [ID[5]]: { op: 'same_palace', target: 'phuc_duc', starIds: ['thien_co', 'cu_mon'] },
    [ID[6]]: { op: 'same_palace', target: 'tai_bach', starIds: ['tu_vi', 'pha_quan'] },
    [ID[7]]: { op: 'and', items: [{ op: 'same_palace', target: 'quan_loc', starIds: ['thien_co', 'cu_mon'] }, { op: 'branch', target: 'quan_loc', branchIds: [4] }] },
    [ID[8]]: sp('thien_di', 'thien_luong'),
    [ID[9]]: sp('no_boc', 'thien_luong'),
    [ID[10]]: sp('thien_di', 'cu_mon'),
    [ID[11]]: sp('dien_trach', 'thien_co'),
    [ID[12]]: sp('huynh_de', 'tu_vi'),
    [ID[13]]: sp('phu_the', 'thien_luong'),
    [ID[14]]: sp('phu_the', 'thien_tuong')
};

test('adapter: 13 real claims ADAPTED to exact semantic trees, #1 FORMULA_BOUND', () => {
    assert.equal(CLAIM_CONDITION_ADAPTER_VERSION, 'claim-condition-adapter/v1');
    assert.equal(CLAIMS.length, 14);
    assert.equal(ID[1], 'interp-tu-phu-dong-cung-giap-menh');
    const statuses = { ADAPTED: 0, FORMULA_BOUND: 0, UNSUPPORTED: 0 };
    const before = JSON.stringify(CLAIMS);
    for (const claim of CLAIMS) {
        const r = adaptClaimCondition(claim);
        statuses[r.status]++;
        assert.equal(r.version, CLAIM_CONDITION_ADAPTER_VERSION);
        assert.ok(isDeepFrozen(r));
        if (claim.claimId === ID[1]) {
            assert.deepEqual(r, { status: 'FORMULA_BOUND', version: CLAIM_CONDITION_ADAPTER_VERSION,
                formula: { catalogId: 'tu_phu_dong_cung', target: 'menh', sourceProfile: 'tan-bien', yearStem: 'Giáp' } });
        } else {
            assert.deepEqual(r, { status: 'ADAPTED', version: CLAIM_CONDITION_ADAPTER_VERSION, node: EXPECTED_NODES[claim.claimId], placeholders: [] }, claim.claimId);
        }
        assert.deepEqual(adaptClaimCondition(claim), r, 'deterministic');
    }
    assert.deepEqual(statuses, { ADAPTED: 13, FORMULA_BOUND: 1, UNSUPPORTED: 0 });
    assert.equal(JSON.stringify(CLAIMS), before, 'claims not mutated');
});

test('adapter: unknown names, ops and shapes are UNSUPPORTED, never guessed', () => {
    const t = (extra) => ({ op: 'star_present', target: 'tai_bach', star: 'Tử Vi', ...extra });
    const cases = [
        [{ op: 'star_present', target: 'tai_bach', star: 'Tử Vy' }, 'UNKNOWN_STAR_NAME'],
        [{ op: 'star_present', target: 'tai_bach', star: 'Tử Vi (M)' }, 'UNKNOWN_STAR_NAME'],
        [{ op: 'star_present', target: 'tai_bach', star: ' Tử Vi' }, 'UNKNOWN_STAR_NAME'],
        [{ op: 'star_present', target: 'tai_bach', star: 'tu_vi' }, 'UNKNOWN_STAR_NAME'],
        [{ op: 'star_present', target: 'tai_bach', starId: 'tu_vi' }, 'UNEXPECTED_KEYS'],
        [{ op: 'star_present', target: 'tai_bach', star: 7 }, 'INVALID_STAR_NAME'],
        [{ op: 'star_present', target: 'tai_bach', star: 'Tuần' }, 'MARKER_NOT_A_STAR'],
        [{ op: 'star_present', star: 'Tử Vi' }, 'UNEXPECTED_KEYS'],
        [{ op: 'star_present', target: 'than', star: 'Tử Vi' }, 'UNKNOWN_TARGET'],
        [t({ schoolId: 'vn-tam-hop-default' }), 'UNEXPECTED_KEYS'],
        [{ op: 'star_absent', target: 'tai_bach', star: 'Tử Vi', zone: 'opposite' }, 'UNSUPPORTED_ZONE'],
        [{ op: 'xor', items: [t()] }, 'UNKNOWN_OPERATOR'],
        [{ op: 'host_star', target: 'tai_bach' }, 'UNKNOWN_OPERATOR'],
        [{ op: 'marker', target: 'tai_bach', marker: 'tuan' }, 'NO_CONTRACT_OPERAND'],
        [{ op: 'same_palace', target: 'tai_bach', stars: ['Tử Vi', 'Tử Vi'] }, 'DUPLICATE_OPERAND'],
        [{ op: 'same_palace', target: 'tai_bach', stars: [] }, 'OPERAND_COUNT'],
        [{ op: 'flank_split', target: 'tai_bach', stars: ['Kình Dương', 'Đà La', 'Tử Vi'] }, 'OPERAND_COUNT'],
        [{ op: 'branch', target: 'quan_loc', branches: ['Dau'] }, 'UNKNOWN_BRANCH_NAME'],
        [{ op: 'branch', target: 'quan_loc', branches: ['Ty'] }, 'AMBIGUOUS_BRANCH_NAME'],
        [{ op: 'branch', target: 'quan_loc', branches: ['Dậu', 'Ty'] }, 'AMBIGUOUS_BRANCH_NAME'],
        [{ op: 'branch', target: 'quan_loc', branches: ['Tỵ.'] }, 'UNKNOWN_BRANCH_NAME'],
        [{ op: 'branch', target: 'quan_loc', branches: [' Dậu'] }, 'UNKNOWN_BRANCH_NAME'],
        [{ op: 'branch', target: 'quan_loc', branches: ['Tí', 'Tý'] }, 'DUPLICATE_OPERAND'],
        [{ op: 'and', items: [] }, 'MALFORMED_NODE'],
        [{ op: 'and', items: [t(), null] }, 'MALFORMED_NODE'],
        [{ op: 'not', item: t(), extra: 1 }, 'UNEXPECTED_KEYS'],
        [{ op: 'brightness', target: 'tai_bach', star: 'Tử Vi', marks: [] }, 'OPERAND_COUNT'],
        [{ op: 'tu_hoa', target: 'tai_bach', hoa: 'Hóa Lộc', source: 'Tử Vy' }, 'UNKNOWN_STAR_NAME'],
        [null, 'MALFORMED_NODE'],
        ['star_present', 'MALFORMED_NODE']
    ];
    let deep = t();
    for (let i = 0; i < 8; i++) deep = { op: 'not', item: deep };
    cases.push([deep, 'TREE_LIMIT']);
    const cyclic = { op: 'and', items: [] }; cyclic.items.push(cyclic);
    cases.push([cyclic, 'INVALID_INPUT']);
    let getterCalled = false;
    cases.push([{ op: 'and', get items() { getterCalled = true; return [t()]; } }, 'INVALID_INPUT']);
    for (const [tree, code] of cases) {
        for (const wrapped of [tree, { op: 'or', items: [t(), tree] }]) {
            if (wrapped !== tree && (code === 'TREE_LIMIT' || code === 'INVALID_INPUT')) continue;
            const r = adaptConditionTree(wrapped);
            assert.equal(r.status, 'UNSUPPORTED', code);
            assert.ok(r.reasons.includes(code), `${code}: ${r.reasons}`);
            assert.equal(r.node, undefined, 'no partial tree');
            const viaClaim = adaptClaimCondition({ claimId: 'synthetic-shadow-test', relatedPalaces: ['tai_bach'], conditionTree: wrapped });
            assert.equal(viaClaim.status, 'UNSUPPORTED');
            assert.deepEqual(viaClaim.reasons, r.reasons);
        }
    }
    assert.equal(getterCalled, false, 'getters are never invoked');
    // Explicit table entries only: the runtime's branch aliases and the default zone are kept; brightness and
    // tu_hoa become the grammar's unresolved placeholder (never evaluated).
    assert.deepEqual(adaptConditionTree({ op: 'branch', target: 'menh', branches: ['Tý', 'Tỵ'] }).node, { op: 'branch', target: 'menh', branchIds: [1, 6] });
    assert.deepEqual(adaptConditionTree({ op: 'star_absent', target: 'menh', star: 'Tử Vi', zone: 'target' }).node, { op: 'star_absent', target: 'menh', starId: 'tu_vi' });
    assert.deepEqual(adaptConditionTree({ op: 'flank_split', target: 'menh', stars: ['Kình Dương', 'Đà La'] }).node, { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] });
    const placeholder = adaptConditionTree({ op: 'and', items: [t(), { op: 'brightness', target: 'tai_bach', star: 'Tử Vi', marks: ['M'] }, { op: 'tu_hoa', target: 'tai_bach', hoa: 'Hóa Lộc', source: 'Tử Vi' }] });
    assert.equal(placeholder.status, 'ADAPTED');
    assert.deepEqual(placeholder.node.items.slice(1), [{ op: 'unresolved', operand: 'brightness' }, { op: 'unresolved', operand: 'tu_hoa' }]);
    assert.deepEqual(placeholder.placeholders, ['brightness', 'tu_hoa']);
    // Claim-level shapes.
    const tree = CLAIMS[1].conditionTree;
    const claimCases = [
        [null, 'INVALID_CLAIM'], [[], 'INVALID_CLAIM'], [{ conditionTree: tree }, 'INVALID_CLAIM'],
        [{ claimId: 'x', relatedPalaces: ['tai_bach'] }, 'NO_CONDITION'],
        [{ claimId: 'x', relatedPalaces: ['tai_bach'], relatedStars: ['tu_vi'] }, 'LEGACY_CONDITION_PATH_NOT_ADAPTED'],
        [{ claimId: 'x', relatedPalaces: ['tai_bach'], rule: { samePalace: ['Tử Vi'] } }, 'LEGACY_CONDITION_PATH_NOT_ADAPTED'],
        [{ claimId: 'x', relatedPalaces: ['tai_bach'], conditionTree: tree, yearStem: 'Giáp' }, 'MIXED_CONDITION_SOURCES'],
        [{ claimId: 'x', relatedPalaces: ['tai_bach'], conditionTree: tree, formulaCatalogId: 'tu_phu_dong_cung' }, 'MIXED_CONDITION_SOURCES'],
        [{ claimId: 'x', relatedPalaces: ['tai_bach'], conditionTree: tree, conditions: ['starId=tu_vi'] }, 'MIXED_CONDITION_SOURCES'],
        [{ claimId: 'x', relatedPalaces: ['menh'], formulaCatalogId: 'tu_phu_dong_cung', relatedStars: ['tu_vi'] }, 'MIXED_CONDITION_SOURCES'],
        [{ claimId: 'x', relatedPalaces: ['menh'], formulaCatalogId: 'tu_phu_dong_cung', yearStem: 'Giap' }, 'UNKNOWN_YEAR_STEM'],
        [{ claimId: 'x', relatedPalaces: ['menh', 'than'], formulaCatalogId: 'tu_phu_dong_cung' }, 'UNKNOWN_TARGET'],
        [{ claimId: 'x', relatedPalaces: ['menh'], formulaCatalogId: 'Tử Phủ' }, 'INVALID_FORMULA_ID'],
        [{ claimId: 'x', relatedPalaces: ['menh'], get formulaCatalogId() { throw new Error('getter'); } }, 'INVALID_INPUT']
    ];
    for (const [claim, code] of claimCases) {
        const r = adaptClaimCondition(claim);
        assert.equal(r.status, 'UNSUPPORTED', code);
        assert.ok(r.reasons.includes(code), `${code}: ${r.reasons}`);
    }
});

// ---------------------------------------------------------------- shadow on the cohort
// Runtime fires per claim on the 1152 cohort (CODEX_HANDOFF.md section 3 and interpretationApplicability.mjs).
const KNOWN_FIRES = { [ID[1]]: 2, [ID[2]]: 22, [ID[7]]: 18, [ID[9]]: 92, [ID[12]]: 88, [ID[13]]: 96, [ID[14]]: 114 };
const RECORD_KEYS = ['adapterStatus', 'claimId', 'classification', 'legacyEligible', 'legacyReasons', 'parityBasis', 'reasonCodes', 'semanticStatus', 'sourceProfile', 'unresolvedConditions'];
const OUT_KEYS = ['adapterVersion', 'conditionVersion', 'enabled', 'errors', 'gate', 'ok', 'records'];
let cohortCharts = null;
function cohort() {
    if (!cohortCharts) cohortCharts = fixedCoverageInputs().map((input) => ({ input, chart: cast(input) }));
    return cohortCharts;
}

test('cohort: 16,128 decisions, every one PARITY (#1 through formula delegation), totals 647 / 770', () => {
    const charts = cohort();
    assert.equal(charts.length, 1152);
    const classes = Object.fromEntries(SHADOW_CLASSIFICATIONS.map((c) => [c, 0]));
    const byReason = {};
    const bases = {};
    const fires = Object.fromEntries(CLAIMS.map((c) => [c.claimId, 0]));
    const semanticMatch = Object.fromEntries(CLAIMS.map((c) => [c.claimId, 0]));
    let decisions = 0, chartsWithAny = 0, hits = 0;
    for (const { chart } of charts) {
        const out = runShadowEvaluation(chart, { enabled: true });
        assert.deepEqual(Object.keys(out).sort(), OUT_KEYS);
        assert.equal(out.ok, true);
        assert.equal(out.records.length, 14);
        let any = false;
        for (const [i, rec] of out.records.entries()) {
            decisions++;
            assert.deepEqual(Object.keys(rec).sort(), RECORD_KEYS);
            assert.equal(rec.claimId, CLAIMS[i].claimId);
            assert.equal(rec.sourceProfile, CLAIMS[i].sourceProfile);
            assert.equal(typeof rec.legacyEligible, 'boolean');
            assert.deepEqual(rec.unresolvedConditions, []);
            classes[rec.classification]++;
            bases[rec.parityBasis] = (bases[rec.parityBasis] || 0) + 1;
            const key = `${rec.adapterStatus}|${rec.classification}|${rec.reasonCodes.join(',')}`;
            byReason[key] = (byReason[key] || 0) + 1;
            assert.equal(rec.semanticStatus === 'MATCH', rec.legacyEligible, `${rec.claimId}: MATCH <=> eligible`);
            if (rec.semanticStatus === 'MATCH') semanticMatch[rec.claimId]++;
            if (rec.legacyEligible) { fires[rec.claimId]++; hits++; any = true; }
            else assert.deepEqual(rec.legacyReasons, rec.adapterStatus === 'FORMULA_BOUND'
                ? rec.legacyReasons.filter((r) => ['formula_runtime_not_matched', 'year_stem_not_met'].includes(r))
                : ['conditions_not_met'], rec.claimId);
        }
        if (any) chartsWithAny++;
    }
    assert.equal(decisions, 16128);
    assert.deepEqual(classes, { PARITY: 16128, EXPECTED_UNRESOLVED: 0, CONTRACT_GAP: 0, IMPLEMENTATION_DEFECT: 0, SOURCE_DECISION_REQUIRED: 0 });
    assert.deepEqual(byReason, { 'ADAPTED|PARITY|': 13 * 1152, 'FORMULA_BOUND|PARITY|FORMULA_BOUND_DELEGATED': 1152 });
    // Headline split: only the adapted claims are an independent semantic comparison; #1 restates the runtime's own gate.
    assert.deepEqual(bases, { ADAPTED_PARITY: 14976, FORMULA_DELEGATED: 1152 });
    assert.deepEqual([...PARITY_BASES], ['ADAPTED_PARITY', 'FORMULA_DELEGATED']);
    assert.equal(chartsWithAny, 647);
    assert.equal(hits, 770);
    for (const [id, n] of Object.entries(KNOWN_FIRES)) assert.equal(fires[id], n, id);
    for (const claim of CLAIMS) {
        assert.equal(semanticMatch[claim.claimId], fires[claim.claimId]);
        assert.ok(fires[claim.claimId] > 0 && fires[claim.claimId] < 1152, `${claim.claimId} non-vacuous`);
    }
});

// ---------------------------------------------------------------- gate
test('gate off: no work and no reads (proxies prove it)', () => {
    const touched = [];
    const trap = (name) => (...args) => { touched.push([name, String(args[1])]); return Reflect[name](...args); };
    const handler = Object.fromEntries(['get', 'has', 'ownKeys', 'getOwnPropertyDescriptor', 'getPrototypeOf', 'set', 'defineProperty', 'deleteProperty'].map((n) => [n, trap(n)]));
    const chart = new Proxy({ ok: true, palaces: [] }, handler);
    const claims = new Proxy([...CLAIMS], handler);
    let legacyCalls = 0;
    const legacyEvaluate = () => { legacyCalls++; return { eligible: true, reasons: [] }; };
    let getterCalled = false;
    const optionSets = [undefined, null, {}, { enabled: false }, { enabled: 'true' }, { enabled: 1 }, { enabled: [true] },
        { get enabled() { getterCalled = true; return true; } }, Object.create({ enabled: true }), [true]];
    for (const opts of optionSets) {
        const extra = opts && typeof opts === 'object' && !Array.isArray(opts) && Object.getPrototypeOf(opts) === Object.prototype
            ? Object.defineProperties(opts, { claims: { value: claims, enumerable: true }, legacyEvaluate: { value: legacyEvaluate, enumerable: true } })
            : opts;
        const out = runShadowEvaluation(chart, extra);
        assert.deepEqual(out, { enabled: false, gate: SHADOW_GATE });
        assert.ok(Object.isFrozen(out));
    }
    assert.equal(runShadowEvaluation(chart).enabled, false, 'disabled by default');
    assert.deepEqual(touched, []);
    assert.equal(legacyCalls, 0);
    assert.equal(getterCalled, false);
    assert.equal(SHADOW_GATE, 'internal-shadow-evaluation/v1');
});

// ---------------------------------------------------------------- privacy, determinism, immutability
const BIRTH_KEYS = new Set(['day', 'month', 'year', 'hour', 'gender', 'name', 'input', 'lunar', 'lunarDay', 'lunarMonth', 'lunarYear',
    'canName', 'chiName', 'canIndex', 'chiIndex', 'palaces', 'stars', 'menhPalaceId', 'thanPalaceId', 'cuc', 'banMenh']);

test('output holds claim ids and codes only: no birth input, chart payload, wording or locator', () => {
    const sample = cohort().filter((_, k) => k % 97 === 0);
    assert.ok(sample.length >= 12);
    const forbiddenText = new Set();
    for (const c of CLAIMS) {
        for (const v of [c.approvedWording, c.sourceId, c.editionId, c.section, c.interpretationDecisionRef, c.pageNumber]) if (v) forbiddenText.add(String(v));
    }
    let checked = 0;
    for (const { input } of sample) {
        const named = { name: 'Shadow Probe Person', day: input.day, month: input.month, year: input.year, hour: input.hour, gender: input.gender };
        const chart = cast(input, named);
        assert.equal(chart.input.year, input.year, 'the chart really carries the birth input');
        const out = runShadowEvaluation(chart, { enabled: true });
        const text = JSON.stringify(out);
        const walk = (v, path) => {
            if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
            if (v && typeof v === 'object') {
                for (const [k, x] of Object.entries(v)) { assert.equal(BIRTH_KEYS.has(k), false, `${path}.${k}`); walk(x, `${path}.${k}`); }
                return;
            }
            assert.notEqual(typeof v, 'number', `${path}: no numeric values at all`);
            if (typeof v === 'string') {
                assert.equal(v.includes('Shadow Probe'), false);
                assert.equal(v.includes(String(input.year)), false, `${path} contains the birth year`);
                for (const n of [input.day, input.month, input.hour, chart.lunar.lunarDay, chart.lunar.lunarMonth]) assert.notEqual(v, String(n), path);
                for (const n of [chart.lunar.canName, chart.lunar.chiName]) assert.equal(v.includes(n), false, `${path} contains ${n}`);
            }
        };
        walk(out, '$');
        for (const token of forbiddenText) assert.equal(text.includes(token), false, `wording/locator leaked: ${token.slice(0, 30)}`);
        checked++;
    }
    assert.equal(checked, sample.length);
});

test('deterministic, deep-frozen output; inputs and legacy results are never mutated', () => {
    const { chart } = cohort()[5];
    const before = JSON.stringify(chart);
    const a = runShadowEvaluation(chart, { enabled: true });
    const b = runShadowEvaluation(chart, { enabled: true });
    assert.deepEqual(a, b);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.ok(isDeepFrozen(a));
    assert.equal(JSON.stringify(chart), before);
    // Deep-frozen chart and claims: any write would throw in these strict-mode modules.
    const frozenChart = deepFreeze(structuredClone(chart));
    const frozenClaims = deepFreeze(structuredClone(CLAIMS));
    assert.deepEqual(runShadowEvaluation(frozenChart, { enabled: true, claims: frozenClaims }), a);
    // Injected legacy results are deep-frozen and returned objects are copies.
    const gates = new Map();
    const legacyEvaluate = (claim, c) => {
        const reading = interpretChart(c);
        const g = reading.statements.find((s) => s.functionId === claim.relatedPalaces[0] && !s.thanOverlay).claimApplicability.find((x) => x.claimId === claim.claimId);
        const frozen = deepFreeze(structuredClone(g));
        gates.set(claim.claimId, frozen);
        return frozen;
    };
    const injected = runShadowEvaluation(frozenChart, { enabled: true, claims: frozenClaims, legacyEvaluate });
    assert.deepEqual(injected, a, 'injected unchanged pipeline gives the same records as the default');
    for (const rec of injected.records) {
        assert.notEqual(rec.legacyReasons, gates.get(rec.claimId).reasons, 'copied, not shared');
        assert.ok(isDeepFrozen(gates.get(rec.claimId)));
    }
});

// ---------------------------------------------------------------- classification rules (synthetic legacy gates)
function findChart(pred) {
    for (const entry of cohort()) if (pred(entry.chart)) return entry.chart;
    throw new Error('no chart');
}
const hostHas = (fn, starId) => (chart) => chart.palaces.find((p) => p.functionId === fn).stars.some((s) => s.starId === starId);

test('classification rules: every class is reachable and fails closed', () => {
    const claim9 = CLAIMS[8];
    const yes = findChart(hostHas('no_boc', 'thien_luong'));
    const no = findChart((c) => !hostHas('no_boc', 'thien_luong')(c));
    const one = (chart, claims, legacy) => {
        const out = runShadowEvaluation(chart, { enabled: true, claims, ...(legacy ? { legacyEvaluate: legacy } : {}) });
        assert.equal(out.ok, true);
        return out.records[0];
    };
    const gate = (eligible, reasons) => () => ({ eligible, reasons });
    const expect = (rec, classification, codes) => {
        assert.equal(rec.classification, classification, JSON.stringify(rec));
        for (const c of codes) assert.ok(rec.reasonCodes.includes(c), `${c} in ${rec.reasonCodes}`);
    };
    // PARITY
    expect(one(yes, [claim9], gate(true, [])), 'PARITY', []);
    expect(one(no, [claim9], gate(false, ['conditions_not_met'])), 'PARITY', []);
    expect(one(yes, [claim9], gate(false, ['school_mismatch'])), 'PARITY', ['NON_CONDITION_GATE']);
    assert.equal(one(yes, [claim9], gate(true, [])).parityBasis, 'ADAPTED_PARITY');
    // Runtime skipped the tree (unverified binding): the condition layers were never compared, so never PARITY.
    for (const chart of [yes, no]) {
        const rec = one(chart, [claim9], gate(false, ['interpretation_binding_mismatch', 'conditions_not_evaluated']));
        expect(rec, 'EXPECTED_UNRESOLVED', ['NOT_COMPARABLE', 'NON_CONDITION_GATE', 'LEGACY_CONDITIONS_NOT_EVALUATED']);
        assert.equal(rec.parityBasis, null);
    }
    assert.equal(one(no, [claim9], gate(true, [])).parityBasis, null, 'no basis for a non-PARITY record');
    // IMPLEMENTATION_DEFECT
    expect(one(no, [claim9], gate(true, [])), 'IMPLEMENTATION_DEFECT', ['CONDITION_DISAGREEMENT']);
    expect(one(yes, [claim9], gate(false, ['conditions_not_met'])), 'IMPLEMENTATION_DEFECT', ['CONDITION_DISAGREEMENT']);
    expect(one(no, [claim9], gate(false, ['school_mismatch'])), 'IMPLEMENTATION_DEFECT', ['CONDITION_DISAGREEMENT']);
    expect(one(yes, [claim9], gate(false, ['conditions_not_evaluated'])), 'IMPLEMENTATION_DEFECT', ['LEGACY_NOT_EVALUATED_SEMANTIC_RESOLVED']);
    for (const bad of [() => null, () => { throw new Error('legacy'); }, () => ({ eligible: 'yes', reasons: [] }), () => ({ eligible: true, reasons: ['x'] }),
        () => ({ eligible: false, reasons: [1] }), () => ({ get eligible() { return true; }, reasons: [] })]) {
        const rec = one(yes, [claim9], bad);
        expect(rec, 'IMPLEMENTATION_DEFECT', ['LEGACY_GATE_UNAVAILABLE']);
        assert.equal(rec.legacyEligible, null);
        assert.equal(rec.semanticStatus, 'MATCH', 'the semantic side still runs');
    }
    // UNRESOLVED semantic side: no usable chart facts.
    const broken = { ok: false };
    expect(one(broken, [claim9], gate(false, ['conditions_not_evaluated'])), 'EXPECTED_UNRESOLVED', ['LEGACY_CONDITIONS_NOT_EVALUATED', 'INSUFFICIENT_FACTS']);
    expect(one(broken, [claim9], gate(false, ['conditions_not_met'])), 'IMPLEMENTATION_DEFECT', ['SEMANTIC_UNRESOLVED_LEGACY_EVALUATED']);
    const unresolvedRec = one(broken, [claim9], gate(false, ['conditions_not_evaluated']));
    assert.deepEqual(unresolvedRec.unresolvedConditions, [{ path: '$', op: 'star_present', reason: 'INSUFFICIENT_FACTS' }]);
    // SOURCE_DECISION_REQUIRED: a brightness clause is an unresolved placeholder (never evaluated, never defaulted).
    const bright = { ...claim9, claimId: 'synthetic-shadow-brightness', conditionTree: { op: 'and', items: [claim9.conditionTree, { op: 'brightness', target: 'no_boc', star: 'Thiên Lương', marks: ['M', 'V'] }] } };
    const sdr = one(yes, [bright], gate(true, []));
    expect(sdr, 'SOURCE_DECISION_REQUIRED', ['SOURCE_OPERAND_UNRESOLVED', 'UNSUPPORTED_OPERAND']);
    assert.equal(sdr.semanticStatus, 'UNRESOLVED');
    // ... but Kleene logic still settles it where the structural clause fails.
    expect(one(no, [bright], gate(false, ['conditions_not_met'])), 'PARITY', []);
    // CONTRACT_GAP: the adapter refuses; the semantic side is not evaluated.
    const marker = { ...claim9, claimId: 'synthetic-shadow-marker', conditionTree: { op: 'marker', target: 'no_boc', marker: 'tuan' } };
    const gap = one(yes, [marker], gate(false, ['conditions_not_met']));
    expect(gap, 'CONTRACT_GAP', ['ADAPTER_UNSUPPORTED', 'ADAPTER_NO_CONTRACT_OPERAND']);
    assert.equal(gap.semanticStatus, null);
    assert.equal(gap.adapterStatus, 'UNSUPPORTED');
    // Invalid options fail closed.
    for (const opts of [{ enabled: true, claims: 'all' }, { enabled: true, legacyEvaluate: 'pipeline' }]) {
        const out = runShadowEvaluation(yes, opts);
        assert.equal(out.ok, false);
        assert.deepEqual(out.records, []);
    }
});

test('FORMULA_BOUND (#1): delegated to the formula runtime and year stem, compared reason by reason', () => {
    const claim1 = CLAIMS[0];
    const charts = cohort().map((e) => e.chart);
    const delegated = charts.map((c) => runShadowEvaluation(c, { enabled: true, claims: [claim1] }).records[0]);
    const fire = charts[delegated.findIndex((r) => r.legacyEligible)];
    const stemOnly = charts[delegated.findIndex((r) => !r.legacyEligible && r.legacyReasons.join() === 'year_stem_not_met')];
    const formulaOnly = charts[delegated.findIndex((r) => !r.legacyEligible && r.legacyReasons.join() === 'formula_runtime_not_matched')];
    assert.ok(fire && stemOnly && formulaOnly, 'cohort has a fire, a stem-only miss and a formula-only miss');
    const one = (chart, legacy) => runShadowEvaluation(chart, { enabled: true, claims: [claim1], legacyEvaluate: () => legacy }).records[0];
    assert.equal(one(fire, { eligible: true, reasons: [] }).classification, 'PARITY');
    assert.equal(one(fire, { eligible: true, reasons: [] }).semanticStatus, 'MATCH');
    assert.equal(one(fire, { eligible: true, reasons: [] }).parityBasis, 'FORMULA_DELEGATED');
    assert.equal(one(stemOnly, { eligible: true, reasons: [] }).parityBasis, null);
    assert.deepEqual(one(fire, { eligible: false, reasons: ['breaking_not_evaluated'] }).reasonCodes, ['FORMULA_BOUND_DELEGATED', 'NON_CONDITION_GATE']);
    assert.equal(one(stemOnly, { eligible: false, reasons: ['year_stem_not_met'] }).classification, 'PARITY');
    assert.equal(one(stemOnly, { eligible: false, reasons: ['year_stem_not_met'] }).semanticStatus, 'NO_MATCH');
    // Disagreement on either half of the delegated gate is a defect, not parity.
    for (const [chart, legacy] of [[stemOnly, { eligible: true, reasons: [] }], [stemOnly, { eligible: false, reasons: ['formula_runtime_not_matched'] }],
        [formulaOnly, { eligible: false, reasons: ['year_stem_not_met'] }], [fire, { eligible: false, reasons: ['year_stem_not_met'] }]]) {
        const rec = one(chart, legacy);
        assert.equal(rec.classification, 'IMPLEMENTATION_DEFECT');
        assert.deepEqual(rec.reasonCodes, ['DELEGATION_DISAGREEMENT', 'FORMULA_BOUND_DELEGATED']);
    }
    const noHost = one({ ok: true, palaces: [] }, { eligible: false, reasons: ['formula_runtime_not_matched'] });
    assert.equal(noHost.semanticStatus, 'UNRESOLVED');
    assert.deepEqual(noHost.reasonCodes, ['DELEGATED_GATE_UNRESOLVED', 'FORMULA_BOUND_DELEGATED']);
});

test('default legacy evaluator: real non-condition gates, extra claims and ambiguous ids', () => {
    const chart = findChart(hostHas('no_boc', 'thien_luong'));
    // School mismatch through the chart: the runtime withholds every claim; the semantic side still matches.
    const other = { ...chart, schoolId: 'synthetic-other-school' };
    const out = runShadowEvaluation(other, { enabled: true });
    const rec9 = out.records[8];
    assert.equal(rec9.semanticStatus, 'MATCH');
    assert.equal(rec9.legacyEligible, false);
    assert.ok(rec9.legacyReasons.includes('school_mismatch'));
    assert.equal(rec9.classification, 'PARITY');
    assert.ok(rec9.reasonCodes.includes('NON_CONDITION_GATE'));
    assert.ok(out.records.every((r) => SHADOW_CLASSIFICATIONS.includes(r.classification) && r.classification !== 'CONTRACT_GAP'));
    // An extra claim (not in the catalog) goes through the pipeline's own `claims` option. Its binding is not
    // verified, so the runtime never evaluates its tree: withheld either way.
    const extra = { ...CLAIMS[8], claimId: 'synthetic-shadow-extra' };
    const recExtra = runShadowEvaluation(chart, { enabled: true, claims: [extra] }).records[0];
    assert.equal(recExtra.semanticStatus, 'MATCH');
    assert.equal(recExtra.legacyEligible, false);
    assert.ok(recExtra.legacyReasons.includes('conditions_not_evaluated'));
    assert.equal(recExtra.classification, 'EXPECTED_UNRESOLVED');
    assert.deepEqual(recExtra.reasonCodes, ['LEGACY_CONDITIONS_NOT_EVALUATED', 'NON_CONDITION_GATE', 'NOT_COMPARABLE']);
    assert.equal(recExtra.parityBasis, null);
    // A catalog id with different content cannot be read from the pipeline unambiguously.
    const changed = { ...CLAIMS[8], conditionTree: { op: 'star_present', target: 'no_boc', star: 'Tử Vi' } };
    const recChanged = runShadowEvaluation(chart, { enabled: true, claims: [changed] }).records[0];
    assert.equal(recChanged.classification, 'IMPLEMENTATION_DEFECT');
    assert.deepEqual(recChanged.reasonCodes, ['LEGACY_GATE_UNAVAILABLE']);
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
const shadow = mode === 'with' ? await import(u('src/knowledge/semantics/shadow.js')) : null;
const hash = createHash('sha256');
let n = 0, records = 0;
for (const [k, i] of fixedCoverageInputs().entries()) {
    if (k % 8) continue;
    const l = solarToLunar(i.day, i.month, i.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(i.hour), i.gender, l.isLeapMonth) });
    if (shadow) records += shadow.runShadowEvaluation(chart, { enabled: true }).records.length;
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

test('pipeline, whole-chart and public outputs are byte-identical with the shadow running (144-chart sample + same process)', () => {
    const without = child('without');
    const withShadow = child('with');
    assert.equal(without.n, 144);
    assert.equal(without.records, 0);
    assert.equal(withShadow.records, 144 * 14);
    assert.equal(withShadow.sha, without.sha);
    const { chart } = cohort()[42];
    const snap = () => { const internal = interpretChart(chart, { includeInternal: true }); return JSON.stringify([internal, interpretChart(chart), synthesize(internal), publicAnalysis(internal)]); };
    const before = snap();
    const out = runShadowEvaluation(chart, { enabled: true });
    assert.equal(out.records.length, 14);
    assert.equal(snap(), before);
    assert.equal(snap().includes(SHADOW_GATE), false, 'the shadow result is never merged into the legacy output');
});

test('no runtime file imports the shadow runner or the adapter', () => {
    const backend = fileURLToPath(BACKEND);
    const src = join(backend, 'src');
    const semantics = join(src, 'knowledge', 'semantics') + sep;
    const files = [];
    const walk = (dir) => { for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) walk(full); else if (/\.(m?js|cjs|json)$/.test(name)) files.push(full);
    } };
    walk(src);
    walk(join(backend, 'scripts'));
    assert.ok(files.length > 50);
    const tokens = ['shadow.js', 'claimConditionAdapter', 'runShadowEvaluation', 'adaptClaimCondition', SHADOW_GATE];
    const shadowFile = join(semantics, 'shadow.js');
    const adapterFile = join(semantics, 'claimConditionAdapter.js');
    // The shadow parity report generator is the one offline consumer outside src (it is not imported by any runtime file).
    const parityReport = join(backend, 'scripts', 'shadowParityReport.mjs');
    for (const file of files) {
        if (file === shadowFile || file === adapterFile) continue;
        if (file === parityReport) {
            assert.equal(file.startsWith(src), false, 'the parity report lives outside src');
            continue;
        }
        const text = readFileSync(file, 'utf8');
        assert.equal(readFileSync(file, 'utf8').includes('shadowParityReport'), false, `${relative(backend, file)} references the parity report`);
        for (const token of tokens) assert.equal(text.includes(token), false, `${relative(backend, file)} references ${token}`);
    }
    for (const rel of ['src/interpretation/pipeline.js', 'src/interpretation/eligibility.js', 'src/interpretation/publicAnalysis.js', 'src/app.js']) {
        assert.ok(files.includes(join(backend, ...rel.split('/'))), `${rel} scanned`);
    }
    // Inside semantics/ only the shadow runner imports the adapter.
    assert.ok(readFileSync(shadowFile, 'utf8').includes("from './claimConditionAdapter.js'"));
});
