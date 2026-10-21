import test from 'node:test';
import assert from 'node:assert/strict';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { resolveStar } from '../src/engine/starCatalog.js';
import { normalizeChi } from '../src/engine/starNames.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import { CONDITION_VERSION } from '../src/knowledge/conditional/contract.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';
import { SEMANTIC_CONDITION_VERSION, evaluateSemanticCondition, factsForChart } from '../src/knowledge/semantics/condition.js';

const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';
const TRI = [M, N, U];
const NO_FACTS = adaptChartFacts({});
const probe = value => ({ op: 'probe', value });
const resolvers = { probe: leaf => leaf.value };
const run = (node, facts = NO_FACTS, ctx = { resolvers }) => evaluateSemanticCondition(node, facts, ctx);

function cast([year, month, day, hour, gender]) {
    const l = solarToLunar(day, month, year);
    const tuviInfo = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth);
    return { tuviInfo, chart: normalizeChart({ input: {}, lunarInfo: l, tuviInfo }) };
}

// Independent reference data (hand-written, not read from the engine catalogs).
const MAIN_BY_NAME = {
    'Tử Vi': 'tu_vi', 'Thiên Cơ': 'thien_co', 'Thái Dương': 'thai_duong', 'Vũ Khúc': 'vu_khuc', 'Thiên Đồng': 'thien_dong',
    'Liêm Trinh': 'liem_trinh', 'Thiên Phủ': 'thien_phu', 'Thái Âm': 'thai_am', 'Tham Lang': 'tham_lang', 'Cự Môn': 'cu_mon',
    'Thiên Tướng': 'thien_tuong', 'Thiên Lương': 'thien_luong', 'Thất Sát': 'that_sat', 'Phá Quân': 'pha_quan'
};
const FUNCTION_BY_LABEL = {
    'MỆNH': 'menh', 'PHỤ MẪU': 'phu_mau', 'PHÚC ĐỨC': 'phuc_duc', 'ĐIỀN TRẠCH': 'dien_trach', 'QUAN LỘC': 'quan_loc', 'NÔ BỘC': 'no_boc',
    'THIÊN DI': 'thien_di', 'TẬT ÁCH': 'tat_ach', 'TÀI BẠCH': 'tai_bach', 'TỬ TỨC': 'tu_tuc', 'PHU THÊ': 'phu_the', 'HUYNH ĐỆ': 'huynh_de'
};
/** Main stars per function palace, read straight from the engine's raw box lists. */
function mainsByFunction(tuviInfo) {
    const out = {};
    for (let i = 1; i <= 12; i++) {
        const box = tuviInfo.boxes[i];
        const label = box.cungName.split('/').map(s => s.trim()).find(s => s !== 'THÂN');
        const fn = FUNCTION_BY_LABEL[label];
        assert.ok(fn, `label ${box.cungName}`);
        const mains = [...box.majorStars, ...box.goodStars, ...box.badStars, ...(box.minorStars || [])]
            .map(raw => raw.replace(/\s*\([^)]*\)\s*$/, '').trim()).filter(name => Object.hasOwn(MAIN_BY_NAME, name)).map(name => MAIN_BY_NAME[name]);
        out[fn] = mains.sort();
    }
    return out;
}

test('version constant and result shape', () => {
    assert.equal(SEMANTIC_CONDITION_VERSION, 'semantic-condition/v1');
    const r = run(probe(M));
    assert.deepEqual(Object.keys(r).sort(), ['evaluated', 'reasons', 'status', 'unresolved', 'version']);
    assert.equal(r.version, 'semantic-condition/v1');
    assert.deepEqual(r.evaluated, [{ path: '$', op: 'probe', status: M }]);
});

test('Kleene truth tables for and/or/not (literal expectations)', () => {
    const AND = { MATCH: { MATCH: M, NO_MATCH: N, UNRESOLVED: U }, NO_MATCH: { MATCH: N, NO_MATCH: N, UNRESOLVED: N }, UNRESOLVED: { MATCH: U, NO_MATCH: N, UNRESOLVED: U } };
    const OR = { MATCH: { MATCH: M, NO_MATCH: M, UNRESOLVED: M }, NO_MATCH: { MATCH: M, NO_MATCH: N, UNRESOLVED: U }, UNRESOLVED: { MATCH: M, NO_MATCH: U, UNRESOLVED: U } };
    const NOT = { MATCH: N, NO_MATCH: M, UNRESOLVED: U };
    for (const a of TRI) {
        assert.equal(run(probe(a)).status, a);
        assert.equal(run({ op: 'not', item: probe(a) }).status, NOT[a]);
        assert.equal(run({ op: 'not', item: { op: 'not', item: probe(a) } }).status, a);
        assert.equal(run({ op: 'and', items: [probe(a)] }).status, a);
        assert.equal(run({ op: 'or', items: [probe(a)] }).status, a);
        for (const b of TRI) {
            assert.equal(run({ op: 'and', items: [probe(a), probe(b)] }).status, AND[a][b], `and ${a} ${b}`);
            assert.equal(run({ op: 'or', items: [probe(a), probe(b)] }).status, OR[a][b], `or ${a} ${b}`);
            // De Morgan holds in Kleene logic.
            assert.equal(run({ op: 'not', item: { op: 'and', items: [probe(a), probe(b)] } }).status,
                run({ op: 'or', items: [{ op: 'not', item: probe(a) }, { op: 'not', item: probe(b) }] }).status);
            for (const c of TRI) {
                assert.equal(run({ op: 'and', items: [probe(a), probe(b), probe(c)] }).status, AND[AND[a][b]][c]);
                assert.equal(run({ op: 'or', items: [probe(a), probe(b), probe(c)] }).status, OR[OR[a][b]][c]);
            }
        }
    }
    const r = run({ op: 'or', items: [probe(U), probe(N)] });
    assert.deepEqual(r.evaluated.map(e => [e.path, e.status]), [['$', U], ['$.items[0]', U], ['$.items[1]', N]]);
    assert.deepEqual(r.unresolved, [{ path: '$.items[0]', op: 'probe', reason: 'RESOLVER_UNRESOLVED' }]);
    assert.deepEqual(r.reasons, ['RESOLVER_UNRESOLVED']);
});

const HOST_TUPLES = [[1988, 8, 15, 6, -1], [1987, 12, 15, 0, 1], [1984, 1, 15, 18, 1], [1985, 2, 15, 18, 1], [1994, 2, 15, 0, -1], [1990, 11, 15, 6, -1]];

test('host_stars includes/exact on real engine charts (expected stars read from raw palace lists)', () => {
    const sizes = new Set();
    let checks = 0;
    for (const tuple of HOST_TUPLES) {
        const { tuviInfo, chart } = cast(tuple);
        const facts = factsForChart(chart);
        assert.equal(facts.ok, true);
        const mains = mainsByFunction(tuviInfo);
        assert.equal(Object.values(mains).flat().length, 14, 'each main star sits in exactly one palace');
        assert.equal(new Set(Object.values(mains).flat()).size, 14);
        for (const [target, stars] of Object.entries(mains)) {
            sizes.add(stars.length);
            const absent = Object.values(MAIN_BY_NAME).filter(id => !stars.includes(id));
            const host = (list, mode) => run({ op: 'host_stars', target, stars: list, mode }, facts).status;
            assert.equal(host(stars, 'exact'), M, `${tuple} ${target} exact`);
            assert.equal(host([...stars].reverse(), 'exact'), M, 'order-insensitive');
            assert.equal(host([...stars, absent[0]], 'exact'), N);
            assert.equal(host([...stars, absent[0]], 'includes'), N);
            assert.equal(host([absent[1]], 'includes'), N);
            if (stars.length) {
                assert.equal(host(stars, 'includes'), M);
                for (const one of stars) assert.equal(host([one], 'includes'), M);
                assert.equal(host([], 'exact'), N, 'not an empty host');
            } else {
                assert.equal(host([], 'exact'), M, 'no main star (minor stars ignored)');
            }
            if (stars.length >= 2) {
                assert.equal(host([stars[0]], 'exact'), N, 'multi-star host is not a single-star exact host');
                assert.equal(host([stars[0]], 'includes'), M);
            }
            checks++;
        }
    }
    assert.equal(checks, HOST_TUPLES.length * 12);
    assert.ok([0, 1, 2].every(n => sizes.has(n)), `host sizes covered: ${[...sizes]}`);
});

test('host_stars validation fails closed', () => {
    const { chart } = cast(HOST_TUPLES[0]);
    const facts = factsForChart(chart);
    const bad = [
        { op: 'host_stars', target: 'tai_bach', stars: ['kinh_duong'], mode: 'includes' }, // not a main star
        { op: 'host_stars', target: 'tai_bach', stars: ['Tử Vi'], mode: 'includes' },       // display name, not id
        { op: 'host_stars', target: 'tai_bach', stars: ['tu_vi', 'tu_vi'], mode: 'exact' },
        { op: 'host_stars', target: 'tai_bach', stars: [], mode: 'includes' },
        { op: 'host_stars', target: 'than', stars: ['tu_vi'], mode: 'includes' },
        { op: 'host_stars', target: 'tai_bach', stars: ['tu_vi'], mode: 'subset' },
        { op: 'host_stars', target: 'tai_bach', stars: ['tu_vi'] },
        { op: 'host_stars', target: 'tai_bach', stars: ['tu_vi'], mode: 'includes', extra: true },
        { op: 'host_stars', target: 'tai_bach', stars: 'tu_vi', mode: 'includes' }
    ];
    for (const node of bad) {
        const r = run(node, facts);
        assert.equal(r.status, U, JSON.stringify(node));
        assert.deepEqual(r.reasons, ['INVALID_LEAF']);
        assert.equal(run({ op: 'or', items: [{ op: 'host_stars', target: 'tai_bach', stars: ['tu_vi'], mode: 'includes' }, node] }, facts).status, U);
    }
});

function toContractTree(e) {
    const keys = Object.keys(e).sort().join();
    const id = name => resolveStar(name).starId;
    if ((e.op === 'and' || e.op === 'or') && keys === 'items,op') return { op: e.op, items: e.items.map(toContractTree) };
    if (e.op === 'not' && keys === 'item,op') return { op: 'not', item: toContractTree(e.item) };
    if (['star_present', 'star_absent', 'nhi_hop'].includes(e.op) && keys === 'op,star,target') return { op: e.op, target: e.target, starId: id(e.star) };
    if (['same_palace', 'opposite', 'tam_hop', 'tam_phuong_tu_chinh', 'flank_split'].includes(e.op) && keys === 'op,stars,target') return { op: e.op, target: e.target, starIds: e.stars.map(id) };
    if (e.op === 'branch' && keys === 'branches,op,target') return { op: 'branch', target: e.target, branchIds: e.branches.map(b => ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'].indexOf(normalizeChi(b)) + 1) };
    throw new Error(`not representable: ${e.op}`);
}

test('parity with current eligibility on all 1152 cohort charts for every representable claim tree', () => {
    const inputs = fixedCoverageInputs();
    assert.equal(inputs.length, 1152);
    const representable = [], notRepresentable = [];
    for (const claim of claimsDoc.claims) {
        if (!claim.conditionTree) { notRepresentable.push(claim.claimId); continue; }
        representable.push({ claimId: claim.claimId, target: claim.relatedPalaces[0], tree: toContractTree(claim.conditionTree) });
    }
    assert.equal(claimsDoc.claims.length, 14);
    assert.deepEqual(notRepresentable, ['interp-tu-phu-dong-cung-giap-menh'], 'only the FORMULA_BOUND claim has no condition tree');
    assert.equal(representable.length, 13);
    const counts = Object.fromEntries(representable.map(c => [c.claimId, { [M]: 0, [N]: 0, [U]: 0 }]));
    let claimHits = 0, chartsWithAny = 0;
    for (const input of inputs) {
        const { tuviInfo, chart } = cast([input.year, input.month, input.day, input.hour, input.gender]);
        assert.equal(chart.ok, true);
        const facts = factsForChart(chart);
        assert.equal(facts.ok, true);
        assert.deepEqual(facts.palaces, adaptChartFacts({ tuviInfo }).palaces, 'factsForChart equals the raw adapter');
        const reading = interpretChart(chart);
        const physical = reading.statements.filter(s => !s.thanOverlay);
        const gates = physical.flatMap(s => s.claimApplicability);
        let any = false;
        for (const claim of claimsDoc.claims) {
            const gate = gates.filter(g => g.claimId === claim.claimId);
            assert.equal(gate.length, 1, claim.claimId);
            if (gate[0].eligible) { claimHits++; any = true; }
        }
        if (any) chartsWithAny++;
        for (const c of representable) {
            const gate = gates.find(g => g.claimId === c.claimId);
            const r = evaluateSemanticCondition(c.tree, facts);
            counts[c.claimId][r.status]++;
            assert.notEqual(r.status, U, `${c.claimId} ${JSON.stringify(input)}`);
            assert.equal(r.status === M, gate.eligible, `${c.claimId} eligibility ${JSON.stringify(input)}`);
            assert.equal(gate.layers.runtimeConditions, r.status === M ? 'satisfied' : 'unsatisfied', c.claimId);
        }
    }
    // Cohort baseline (interpretationApplicability.mjs on main): 647 charts, 770 claim hits.
    assert.equal(chartsWithAny, 647);
    assert.equal(claimHits, 770);
    for (const c of representable) assert.ok(counts[c.claimId][M] > 0 && counts[c.claimId][N] > 0, `${c.claimId} non-vacuous`);
});

test('structural leaves agree with the existing evaluate.js path on real charts', () => {
    const leaves = [
        { op: 'star_present', starId: 'tu_vi' }, { op: 'star_absent', starId: 'tu_vi' }, { op: 'same_palace', starIds: ['thien_co', 'cu_mon'] },
        { op: 'opposite', starIds: ['thien_luong'] }, { op: 'tam_hop', starIds: ['tu_vi'] }, { op: 'tam_phuong_tu_chinh', starIds: ['kinh_duong'] },
        { op: 'nhi_hop', starId: 'that_sat' }, { op: 'flank_split', starIds: ['kinh_duong', 'da_la'] }, { op: 'branch', branchIds: [1, 4, 7, 10] }
    ];
    const profile = { sourceId: 'semantic-test', editionId: 'e1', schoolId: null };
    let matches = 0, total = 0;
    for (const tuple of HOST_TUPLES.slice(0, 4)) {
        const facts = factsForChart(cast(tuple).chart);
        for (const target of Object.values(FUNCTION_BY_LABEL)) for (const base of leaves) {
            const leaf = { ...base, target };
            const old = evaluateInternalCondition({ schemaVersion: CONDITION_VERSION, conditionId: 'c1', profile, evidenceRefs: [], expression: leaf }, facts, { profile }).evaluation;
            const now = run(leaf, facts).status;
            assert.ok([M, N].includes(old));
            assert.equal(now, old, JSON.stringify(leaf));
            matches += now === M; total++;
        }
    }
    assert.ok(matches > 0 && matches < total);
});

test('fail-closed inputs never MATCH and poison the whole tree', () => {
    const { chart } = cast(HOST_TUPLES[0]);
    const facts = factsForChart(chart);
    const hit = { op: 'star_present', target: 'tai_bach', starId: 'tu_vi' };
    assert.equal(run(hit, facts).status, M);
    let deep = hit;
    for (let i = 0; i < 8; i++) deep = { op: 'not', item: deep };
    let ok7 = hit;
    for (let i = 0; i < 7; i++) ok7 = { op: 'not', item: ok7 };
    assert.equal(run(ok7, facts).status, N, 'depth 8 is accepted');
    const wide = { op: 'and', items: Array.from({ length: 8 }, () => ({ op: 'and', items: Array.from({ length: 8 }, () => hit) })) };
    const cyclic = { op: 'and', items: [] }; cyclic.items.push(cyclic);
    let getterCalled = false;
    const getter = { op: 'and', get items() { getterCalled = true; return [hit]; } };
    const cases = {
        UNKNOWN_OPERATOR: [{ op: 'brightness_in', target: 'tai_bach' }, { op: 'xor', items: [hit] }, { op: 'host_star', target: 'tai_bach' }],
        BLOCKED_OPERATOR: [{ op: 'brightness', target: 'tai_bach', star: 'Tử Vi', marks: ['M'] }, { op: 'marker', target: 'tai_bach', marker: 'tuan' },
            { op: 'tu_hoa', target: 'tai_bach', hoa: 'Hóa Lộc', source: 'Tử Vi' }],
        MALFORMED_NODE: [null, 'star_present', 42, [hit], {}, { op: 7 }, { op: 'and' }, { op: 'and', items: [] }, { op: 'or', items: hit },
            { op: 'and', items: Array.from({ length: 9 }, () => hit) }, { op: 'not' }, { op: 'not', item: hit, extra: 1 }, { op: 'and', items: [hit, null] }],
        INVALID_LEAF: [{ op: 'star_present', target: 'tai_bach', star: 'Tử Vi' }, { op: 'star_present', target: 'tai_bach', starId: 'tuan' },
            { op: 'star_present', target: 'tai_bach', starId: 'tu_vi', zone: 'opposite' }, { op: 'star_present', target: 'nowhere', starId: 'tu_vi' },
            { op: 'branch', target: 'tai_bach', branches: ['Tí'] }, { op: 'branch', target: 'tai_bach', branchIds: [13] },
            { op: 'flank_split', target: 'tai_bach', starIds: ['tu_vi'] }, { op: 'unresolved', operand: 'sex' }],
        TREE_LIMIT: [deep, wide],
        INVALID_INPUT: [cyclic, getter, { op: 'and', items: [hit], [Symbol('x')]: 1 }]
    };
    for (const [reason, nodes] of Object.entries(cases)) for (const [i, node] of nodes.entries()) {
        for (const [j, tree] of [node, { op: 'or', items: [hit, node] }, { op: 'not', item: node }].entries()) {
            const r = run(tree, facts);
            assert.equal(r.status, U, `${reason} #${i}/${j}`);
            assert.deepEqual(r.evaluated, [], 'grammar failures are never evaluated');
            assert.ok(r.unresolved.length > 0);
            if (tree === node) assert.ok(r.reasons.includes(reason), `${reason}: ${r.reasons}`);
        }
    }
    assert.equal(getterCalled, false, 'getters are never invoked');
    // A resolver may answer a blocked or new operator; a built-in operator can never be overridden.
    const brightnessIn = { op: 'brightness_in', target: 'tai_bach', starId: 'tu_vi', marks: ['M'] };
    assert.equal(run(brightnessIn, facts, { resolvers: { brightness_in: () => M } }).status, M);
    assert.equal(run({ op: 'marker', target: 'tai_bach', marker: 'tuan' }, facts, { resolvers: { marker: () => N } }).status, N);
    assert.equal(run(hit, facts, { resolvers: { star_present: () => N, and: () => N } }).status, M);
    assert.equal(run({ op: 'unresolved', operand: 'brightness' }, facts, { resolvers: { unresolved: () => M } }).status, U);
    for (const answer of ['match', true, 1, null, undefined, { status: M }, 'PASS']) {
        const r = run(brightnessIn, facts, { resolvers: { brightness_in: () => answer } });
        assert.equal(r.status, U); assert.deepEqual(r.reasons, ['RESOLVER_INVALID_RESULT']);
    }
    const thrown = run(brightnessIn, facts, { resolvers: { brightness_in: () => { throw new Error('boom'); } } });
    assert.equal(thrown.status, U); assert.deepEqual(thrown.reasons, ['RESOLVER_ERROR']);
    // Resolver getters and non-plain ctx are ignored, not invoked.
    let ctxGetter = false;
    assert.equal(run(brightnessIn, facts, { get resolvers() { ctxGetter = true; return { brightness_in: () => M }; } }).reasons[0], 'UNKNOWN_OPERATOR');
    assert.equal(ctxGetter, false);
    assert.equal(run(hit, facts, null).status, M);
    // Placeholder leaf is grammar-valid and three-valued.
    const placeholder = { op: 'unresolved', operand: 'brightness' };
    assert.deepEqual(run(placeholder, facts).reasons, ['UNSUPPORTED_OPERAND']);
    assert.equal(run(placeholder, facts).status, U);
    assert.equal(run({ op: 'and', items: [hit, placeholder] }, facts).status, U);
    assert.equal(run({ op: 'not', item: placeholder }, facts).status, U);
});

test('facts: misuse throws, failure and forged snapshots are UNRESOLVED', () => {
    const hit = { op: 'star_present', target: 'tai_bach', starId: 'tu_vi' };
    for (const missing of [undefined, null, 'facts', 3]) assert.throws(() => evaluateSemanticCondition(hit, missing), TypeError);
    const real = factsForChart(cast(HOST_TUPLES[0]).chart);
    const forged = JSON.parse(JSON.stringify(real));
    for (const facts of [NO_FACTS, forged, factsForChart(null), factsForChart({ ok: false }), factsForChart({ ok: true, palaces: [] }),
        factsForChart({ ok: true, palaces: Array.from({ length: 12 }, () => ({})) }), adaptChartFacts({ tuviInfo: { boxes: {} } })]) {
        for (const node of [hit, { op: 'host_stars', target: 'tai_bach', stars: ['tu_vi'], mode: 'includes' }, { op: 'not', item: hit }]) {
            const r = evaluateSemanticCondition(node, facts);
            assert.equal(r.status, U);
            assert.deepEqual(r.reasons, ['INSUFFICIENT_FACTS']);
        }
    }
    assert.equal(factsForChart(null).ok, false);
    // A resolver still answers without chart facts; an independent NO_MATCH settles and().
    assert.equal(evaluateSemanticCondition({ op: 'and', items: [hit, probe(N)] }, NO_FACTS, { resolvers }).status, N);
});

test('immutability and determinism', () => {
    const facts = factsForChart(cast(HOST_TUPLES[1]).chart);
    const factsBefore = JSON.stringify(facts);
    const tree = { op: 'or', items: [{ op: 'host_stars', target: 'no_boc', stars: ['thien_luong'], mode: 'includes' },
        { op: 'and', items: [{ op: 'star_present', target: 'no_boc', starId: 'thien_co' }, { op: 'probe', value: U }, { op: 'mutate', note: 'x' }] }] };
    const before = JSON.stringify(tree);
    let seen;
    const ctx = { resolvers: { ...resolvers, mutate: (leaf, f) => { seen = Object.isFrozen(leaf); leaf.note = 'changed'; return M; } } };
    const first = evaluateSemanticCondition(tree, facts, ctx);
    assert.equal(seen, true, 'resolver receives a frozen copy');
    assert.equal(JSON.stringify(tree), before, 'input tree unchanged');
    assert.equal(JSON.stringify(facts), factsBefore, 'facts unchanged');
    assert.deepEqual(first.reasons.includes('RESOLVER_ERROR'), true, 'a mutating resolver fails closed');
    const frozen = structuredClone(tree);
    (function freeze(v) { if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); } })(frozen);
    const outputs = Array.from({ length: 5 }, () => evaluateSemanticCondition(frozen, facts, ctx));
    for (const out of outputs) assert.deepEqual(out, first);
    assert.equal(JSON.stringify(outputs[0]), JSON.stringify(first));
    first.evaluated.length = 0;
    assert.notDeepEqual(evaluateSemanticCondition(tree, facts, ctx).evaluated, [], 'results are fresh objects');
});
