// Private released-unit synthesis (docs/engineering/M6_RELEASED_SYNTHESIS.md). Uses an injected fake runtime so no
// release derivation or Git authority is loaded; the fake mirrors the interpreter's interpretIdentified contract.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildReleasedSynthesis, groupPalaceEvidence, GAP_TEXT_VI, RELEASED_SYNTHESIS_SCHEMA } from '../src/interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const INPUT = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
const chart = normalizedChartCastOf({ ...INPUT, name: '' }).chart;
// Fixture palace: the first function palace with a chính tinh and at least two phụ tinh (no assumption about Mệnh).
const host = chart.palaces.find((p) => p.stars.some((s) => s.category === 'chinh_tinh') && p.stars.filter((s) => s.category === 'phu_tinh').length >= 2);
assert.ok(host, 'fixture chart needs a palace with a chính tinh and two phụ tinh');
const PALACE = host.functionId;
const major = host.stars.find((s) => s.category === 'chinh_tinh');
const supporting = host.stars.find((s) => s.category === 'phu_tinh');
const other = host.stars.find((s) => s.category === 'phu_tinh' && s.starId !== supporting.starId);

function fakeRuntime({ servedPolarities = { [major.starId]: 'favourable', [supporting.starId]: 'unfavourable' }, undeterminedStar = null } = {}) {
    const calls = [];
    const content = (starId, polarity) => ({ starId, palace: PALACE, cohostStarIds: [], polarity, paragraphs: [`p:${starId}`], applicability: 'APPLIES', provenance: { sourceAuthentication: 'unverified', noteVi: 'n' } });
    return {
        calls,
        activeDecisionIds: () => ['MDC-P2SETS/1#P2-SISHA'],
        authorizedSelections: () => [...Object.keys(servedPolarities), ...(undeterminedStar ? [undeterminedStar] : [])].map((starId) => ({ starId, palaceId: PALACE })),
        interpretIdentified(input, selection) {
            calls.push(selection);
            if (selection.starId === undeterminedStar) return { response: { availability: 'not_evaluable', interpretations: [] }, served: [], undetermined: [{ unitId: `P2:${selection.starId}:${PALACE}:9`, candidateId: 'c9', contentDigest: 'd9', servedUnder: null }] };
            const polarity = servedPolarities[selection.starId];
            return { response: { availability: 'released', interpretations: [content(selection.starId, polarity)] },
                served: [{ unitId: `P2:${selection.starId}:${PALACE}:1`, candidateId: `c-${selection.starId}`, contentDigest: `d-${selection.starId}`, servedUnder: selection.starId === major.starId ? ['MDC-D8/1#D8-REG'] : null }], undetermined: [] };
        },
    };
}

test('groups are reference views: no score, no netting, both polarities kept', async () => {
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime(), supportingRuntime: null });
    assert.equal(out.schema, RELEASED_SYNTHESIS_SCHEMA);
    assert.equal(out.ok, true);
    assert.equal(out.palaces.length, 12);
    const p = out.palaces.find((x) => x.functionId === PALACE);
    assert.deepEqual(p.groups.majorStarHosted, [`unit:P2:${major.starId}:${PALACE}:1`]);
    assert.deepEqual(p.groups.supporting, [`unit:P2:${supporting.starId}:${PALACE}:1`]);
    assert.equal(p.groups.countervailing.length, 1);
    assert.equal(p.groups.countervailing[0].winner, null);
    assert.equal(p.groups.countervailing[0].netting, false);
    assert.equal(p.groups.countervailing[0].contradiction, false);
    assert.deepEqual(p.groups.conditional, [{ evidenceId: `unit:P2:${major.starId}:${PALACE}:1`, decisions: ['MDC-D8/1#D8-REG'] }]);
    assert.equal(p.method, 'NONE');
    assert.equal(p.publication, 'WITHHELD');
    assert.equal(out.publication, 'WITHHELD');
    assert.equal(out.wholeChart.publication, 'WITHHELD');
    assert.ok(!('dominant' in p.groups));
    assert.equal(p.interpretation, null);
    const text = JSON.stringify(out);
    assert.ok(!/"score"|"verdict"|"rank"/.test(text));
    assert.equal(out.wholeChart.method, 'NONE');
});

test('only runtime-authorized selections are queried; gaps use the fixed marker', async () => {
    const rt = fakeRuntime();
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    assert.deepEqual(rt.calls.map((c) => c.starId).sort(), [major.starId, supporting.starId].sort());
    for (const p of out.palaces.filter((x) => x.functionId !== PALACE)) {
        assert.equal(p.evidence.length, 0);
        assert.equal(p.gaps[0].textVi, GAP_TEXT_VI);
    }
});

test('undetermined authorized records are disclosed, never dropped or read as negative', async () => {
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime({ undeterminedStar: other.starId }) });
    const unresolved = out.palaces.find((x) => x.functionId === PALACE).groups.unresolved;
    assert.ok(unresolved.some((u) => u.kind === 'SELECTION_NOT_EVALUABLE' && u.starId === other.starId));
    assert.ok(unresolved.some((u) => u.kind === 'AUTHORIZED_RECORD_UNDETERMINED' && u.unitId === `P2:${other.starId}:${PALACE}:9`));
});

test('deterministic and fails closed', async () => {
    const a = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime() });
    const b = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime() });
    assert.equal(a.synthesisDigest, b.synthesisDigest);
    assert.equal((await buildReleasedSynthesis({ day: 99 }, { v3Runtime: fakeRuntime() })).ok, false);
    const refusedOut = await buildReleasedSynthesis(INPUT, { v3Runtime: {} });
    assert.equal(refusedOut.code, 'RUNTIME_UNAVAILABLE');
    assert.equal(refusedOut.publication, 'WITHHELD');
});

test('mixed or neutral alongside favourable is not countervailing', () => {
    const e = (id, sourcePolarity) => ({ evidenceId: id, hostCategory: 'chinh_tinh', sourcePolarity, servedUnder: null });
    assert.deepEqual(groupPalaceEvidence([e('a', 'favourable'), e('b', 'mixed'), e('c', 'neutral')], []).countervailing, []);
});

test('isolation: no route or app module imports the synthesis, and it reads no packet or ledger', () => {
    const src = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
    assert.ok(!/releasedSynthesis/.test(src('../src/app.js')));
    const own = src('../src/interpretation/releasedSynthesis.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    assert.ok(!/v3-release\.v1\.json|supporting-star-release\.v1\.json|ledger|packet\.json|readV3Inputs/.test(own));
});

test('no loaded capability reports UNKNOWN, never NOT_ADOPTED', async () => {
    const rt = { ...fakeRuntime(), activeDecisionIds: () => null };
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    assert.equal(out.wholeChart.domain.d4.status, 'UNKNOWN_NO_CAPABILITY');
    assert.equal(out.wholeChart.domain.activeDecisions, null);
});

test('an incomplete identity trace is disclosed', async () => {
    const base = fakeRuntime();
    const rt = { ...base, interpretIdentified: (input, selection) => ({ response: { availability: 'not_evaluable', interpretations: [] }, served: [], undetermined: [], traceStatus: 'RESPONSE_BUDGET_EXCEEDED' }) };
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    const unresolved = out.palaces.find((x) => x.functionId === PALACE).groups.unresolved;
    assert.ok(unresolved.some((u) => u.kind === 'SELECTION_TRACE_INCOMPLETE' && u.traceStatus === 'RESPONSE_BUDGET_EXCEEDED'));
});
