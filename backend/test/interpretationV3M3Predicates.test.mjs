import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {m3PredicateCases} from './fixtures/m3PredicateCases.mjs';
import {castLocalChart, LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {prepareV3Chart, evaluateV3Condition, evaluateV3Applicability, classifyApplicability} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {loadP2ExecutionCorpus, evaluateP2Corpus, evaluateP2Cell} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {loadP2EncodingInputs, compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {validateInterpretationUnit} from '../src/knowledge/semantics/interpretationV3/validate.js';
import {placement, context as sourceContext} from './fixtures/interpretationV3Fixtures.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const corpus = loadP2ExecutionCorpus(root);
const source = loadP2EncodingInputs(root);
const cast = fixture => castLocalChart(fixture.input).normalizedChart;
const prepare = (chart, input) => prepareV3Chart(chart, {...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour)});
const soloId = 'P2:liem_trinh:phuc_duc:1';
const positiveId = 'P2:vu_khuc:thien_di:2';
const entry = id => corpus.entries.find(e => e.id === id);
const present = {op: 'star_present', target: 'thien_di', starId: 'vu_khuc'};
const absent = {op: 'star_present', target: 'thien_di', starId: 'thai_am'};
const brightness = {op: 'brightness', target: 'tat_ach', star: 'thai_duong', grades: ['M','V','Đ','B','H']};

for (const fixture of m3PredicateCases) {
    test(`${fixture.id}: existing exact-host leaf uses actual main-star occupancy, not supporting-star absence`, () => {
        const chart = cast(fixture), palace = chart.palaces.find(p => p.functionId === fixture.palace);
        const major = palace.stars.filter(s => s.category === 'chinh_tinh').map(s => s.starId).sort();
        assert.equal(palace.branchId, fixture.branchId);
        assert.deepEqual(major, [...fixture.main]);
        assert.ok(palace.stars.length > major.length, 'supporting stars deliberately distinguish no-main-star from no-stars');
        const prepared = prepare(chart, fixture.input);
        assert.equal(prepared.valid, true);
        const exact = stars => evaluateV3Condition({op: 'host_stars', target: fixture.palace, stars, mode: 'exact'}, prepared.handle);
        assert.equal(exact(fixture.main).status, 'MATCH');
        assert.equal(exact(fixture.main.length ? [] : ['liem_trinh']).status, 'NO_MATCH');
        assert.equal(exact(fixture.main).invalid, false);
        // This structural diagnostic is not a source ruling, VCD borrowing or publication permission.
        assert.equal(evaluateV3Condition({op: 'host_stars', target: fixture.palace, stars: fixture.main, mode: 'exact'}, {}).status, 'UNRESOLVED');
    });
}

test('incomplete main-star inventories cannot manufacture solitude or preserve an apparent APPLIES', () => {
    const fixture = m3PredicateCases[1], chart = cast(fixture);
    const original = prepare(chart, fixture.input);
    assert.equal(evaluateV3Applicability(entry(soloId).handle, original.handle).result, 'DOES_NOT_APPLY');
    assert.equal(evaluateV3Applicability(entry(positiveId).handle, original.handle).result, 'APPLIES');
    // SYNTHETIC data-corruption controls only. Missing != an actual negative placement.
    // Remove every possible main identity in turn, including stars unrelated to the selected unit.
    const ids = chart.palaces.flatMap(p => p.stars.filter(s => s.category === 'chinh_tinh').map(s => s.starId));
    assert.equal(ids.length, 14);
    for (const id of ids) {
        const partial = structuredClone(chart);
        for (const p of partial.palaces) p.stars = p.stars.filter(s => s.starId !== id);
        const prepared = prepare(partial, fixture.input);
        assert.equal(prepared.valid, false, `${id}: a partial roster is missing data`);
        assert.equal(prepared.handle, null);
        assert.ok(prepared.errors.some(e => e.code === 'INVALID_CHART_FACTS'));
        assert.equal(evaluateV3Applicability(entry(positiveId).handle, prepared.handle).result, 'NOT_EVALUABLE');
        assert.equal(evaluateV3Condition({op: 'host_stars', target: 'phuc_duc', stars: ['liem_trinh'], mode: 'exact'}, prepared.handle).status, 'UNRESOLVED');
    }
});

test('an emptied major-star list cannot become a known empty-palace fact', () => {
    const fixture = m3PredicateCases[1], chart = cast(fixture);
    for (const p of chart.palaces) p.stars = p.stars.filter(s => s.category !== 'chinh_tinh');
    const prepared = prepare(chart, fixture.input);
    assert.equal(prepared.valid, false);
    assert.equal(evaluateV3Condition({op: 'host_stars', target: 'tu_tuc', stars: [], mode: 'exact'}, prepared.handle).status, 'UNRESOLVED');
});

test('real engine contexts keep brightness unknown despite displayed grades and preserve Kleene masking and NOT', () => {
    const fixture = m3PredicateCases[1], chart = cast(fixture), handle = prepare(chart, fixture.input).handle;
    const sun = chart.palaces.flatMap(p => p.stars).find(s => s.starId === 'thai_duong');
    assert.ok(sun.brightness, 'the displayed engine grade exists but is not an approved interpretation operand');
    const unknown = evaluateV3Condition(brightness, handle);
    assert.equal(unknown.status, 'UNRESOLVED'); assert.equal(unknown.invalid, false);
    assert.equal(unknown.trace[0].reasonCode, 'BRIGHTNESS_UNAPPROVED');
    const leaves = {MATCH: present, NO_MATCH: absent, UNRESOLVED: brightness};
    // Literal Kleene contract oracle, independent of the evaluator's branching code.
    const truth = [
        ['MATCH','MATCH','MATCH','MATCH'],
        ['MATCH','NO_MATCH','NO_MATCH','MATCH'],
        ['MATCH','UNRESOLVED','UNRESOLVED','MATCH'],
        ['NO_MATCH','MATCH','NO_MATCH','MATCH'],
        ['NO_MATCH','NO_MATCH','NO_MATCH','NO_MATCH'],
        ['NO_MATCH','UNRESOLVED','NO_MATCH','UNRESOLVED'],
        ['UNRESOLVED','MATCH','UNRESOLVED','MATCH'],
        ['UNRESOLVED','NO_MATCH','NO_MATCH','UNRESOLVED'],
        ['UNRESOLVED','UNRESOLVED','UNRESOLVED','UNRESOLVED']
    ];
    for (const [left,right,and,or] of truth) for (const [op,expected] of [['and',and],['or',or]]) {
        const actual = evaluateV3Condition({op, items: [leaves[left],leaves[right]]}, handle);
        assert.equal(actual.status, expected, `${op}(${left},${right})`); assert.equal(actual.invalid, false);
        if (left === 'UNRESOLVED' || right === 'UNRESOLVED') assert.ok(actual.trace.some(t => t.reasonCode === 'BRIGHTNESS_UNAPPROVED'));
    }
    for (const [input,expected] of [['MATCH','NO_MATCH'],['NO_MATCH','MATCH'],['UNRESOLVED','UNRESOLVED']]) {
        assert.equal(evaluateV3Condition({op: 'not', item: leaves[input]}, handle).status, expected);
    }
    assert.equal(classifyApplicability('UNRESOLVED', null), 'UNRESOLVED');
    assert.equal(classifyApplicability('MATCH', 'UNRESOLVED'), 'UNRESOLVED');
});

test('missing required birth input is NOT_EVALUABLE, distinct from an unapproved source definition', () => {
    const fixture = m3PredicateCases[1], chart = cast(fixture);
    chart.input.hour = null; // SYNTHETIC missing-input control, not a claimed complete natal fixture.
    const prepared = prepare(chart, fixture.input);
    assert.equal(prepared.valid, true);
    assert.equal(evaluateV3Applicability(entry(positiveId).handle, prepared.handle).result, 'NOT_EVALUABLE');
});

test('four unadopted predicate names are not executable aliases, even behind a known true OR arm', () => {
    const fixture = m3PredicateCases[1], handle = prepare(cast(fixture), fixture.input).handle;
    for (const op of ['solo_host','day_night_birth','brightness_any_palace','vo_chinh_dieu']) {
        const leaf = {op, target: 'thien_di'};
        const sourceUnit = placement(); sourceUnit.condition.op = op;
        const validation = validateInterpretationUnit(sourceUnit, sourceContext());
        assert.equal(validation.valid, false, op);
        assert.ok(validation.errors.some(e => e.code === 'UNKNOWN_PREDICATE'), op);
        for (const tree of [leaf, {op: 'or', items: [present,leaf]}]) {
            const actual = evaluateV3Condition(tree, handle);
            assert.equal(actual.status, 'UNRESOLVED'); assert.equal(actual.invalid, true);
        }
    }
});

test('unresolved source terms, source-bound conventions and all five predicate-blocked section identities remain explicit', () => {
    const solo = source.p2Conventions.conventions.find(c => c.id === 'SOLO-DEF');
    assert.equal(solo.origin, 'PROJECT_CONVENTION');
    assert.ok(solo.alternatives.some(a => a.id === 'NO_OTHER_STAR' && a.rewrite === 'NOT_COMPUTABLE_YET'));
    const blocked = corpus.packet.units.filter(u => u.encodeStatus === 'NEEDS_PREDICATE');
    assert.equal(blocked.length, 5);
    for (const fixture of m3PredicateCases.slice(0,3)) {
        const handle = prepare(cast(fixture), fixture.input).handle;
        for (const unit of blocked) {
            const cell = evaluateP2Cell(corpus, handle, unit.palace, unit.starId);
            const result = cell.units.find(r => r.unit.unitId === unit.unitId);
            assert.equal(result.disposition, 'BLOCKED_DOMAIN');
            assert.equal(result.applicability.result, 'NOT_EVALUABLE');
            assert.equal(cell.publication, 'WITHHELD');
            assert.equal(cell.method, 'NONE');
            assert.equal(result.unit.clause, unit.clause);
            assert.deepEqual(result.unit.locator, unit.locator);
        }
    }
});

test('arbitrary real charts retain full peer batches and exact source identity; no absent host can APPLIES', () => {
    for (const fixture of [m3PredicateCases[0], m3PredicateCases[2]]) {
        const chart = cast(fixture), handle = prepare(chart, fixture.input).handle, batch = evaluateP2Corpus(corpus, handle);
        assert.equal(batch.valid, true);
        assert.equal(batch.results.length, corpus.entries.length);
        for (const unit of corpus.packet.units.filter(u => u.starId)) {
            const result = batch.results.find(r => r.unitId === unit.unitId);
            const present = chart.palaces.find(p => p.functionId === unit.palace).stars.some(s => s.starId === unit.starId);
            if (!present && result) assert.ok(['DOES_NOT_APPLY','NOT_EVALUABLE'].includes(result.result), unit.unitId);
        }
    }
    const raw = source.packet.units.find(u => u.unitId === soloId), changed = structuredClone(raw);
    changed.condition = {op: 'solo_host', target: 'phuc_duc', starId: 'liem_trinh'};
    const rejected = compileP2Placement({...source, raw: changed});
    assert.equal(rejected.valid, false);
    assert.ok(rejected.errors.some(e => e.code === 'P2_REGISTRY_MISMATCH'));
});
