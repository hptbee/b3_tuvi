import assert from 'node:assert/strict';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import { contradictionResolution } from '../src/engine/contradiction.js';
import { synthesize } from '../src/interpretation/wholeChart.js';
import { chartForDate } from './fixtures/timeContextChart.mjs';
import { validateKnowledgeBundle } from '../src/knowledge/validateKnowledge.js';
import sources from '../../docs/knowledge/sources.json' with { type: 'json' };
import pilot from '../../docs/knowledge/pilotClaims.json' with { type: 'json' };
import matrix from '../../docs/knowledge/combination-source-matrix.json' with { type: 'json' };
import contract from '../../docs/knowledge/provenance-contract.json' with { type: 'json' };
import combinations from '../src/data/combinations.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';

// Synthetic metadata tests. No real contradiction is declared or approved.
const chart = chartForDate(15, 6, 1990);
const synthetic = (claimId, target = 'tai_bach', fields = {}) => ({ claimId, usage: 'synthetic_test_fixture',
    relatedPalaces: [target], approvedWording: 'V2-PRIVATE-SENTINEL', ...fields });
const physical = (reading, target) => reading.statements.find(s => !s.thanOverlay && s.functionId === target);
const clean = interpretChart(chart);
// Real source-scoped complementary pair, not an inferred declaration.
const l = solarToLunar(15, 8, 1988);
const cofire = normalizeChart({ lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
    l.lunarDay, l.lunarMonth, hourBranchIndex(6), -1, l.isLeapMonth) });
const tai = physical(interpretChart(cofire), 'tai_bach');
for (const id of ['interp-quanshu-tai-bach-tu-vi-four-adverse-host', 'interp-quanshu-tai-tuvi-pha-quan-host'])
    assert.equal(tai.claimApplicability.find(g => g.claimId === id).eligible, true);
assert.deepEqual(tai.contradictoryEvidence, []);
assert.equal(tai.contradictionResolution.status, 'none');
assert.equal(tai.publicInterpretationReleased, false);
for (const fields of [{}, { supports: ['v2-b'] }, { conditions: ['different context, not executable'] }]) {
    const result = interpretChart(chart, { claims: [synthetic('v2-a', 'tai_bach', fields), synthetic('v2-b')] });
    assert.equal(result.ok, true);
    assert.equal(physical(result, 'tai_bach').contradictionResolution.status, 'none');
    assert.deepEqual(physical(result, 'tai_bach').contradictoryEvidence, []);
    // Supported/co-context statements do not fabricate contradiction metadata.
    assert.deepEqual(publicAnalysis(result), publicAnalysis(clean));
}
for (const target of ['tai_bach', 'no_boc', 'thien_di', 'phu_the']) {
    const result = interpretChart(chart, { includeInternal: true, claims: [
        synthetic('v2-a', target, { contradicts: ['v2-b'] }), synthetic('v2-b', target)
    ] });
    const host = physical(result, target);
    assert.equal(host.availabilityStatus, 'contradiction');
    assert.deepEqual(host.contradictionResolution, { status: 'unresolved', winner: null,
        sides: [{ fromClaimId: 'v2-a', toClaimId: 'v2-b' }] });
    assert.equal(host.prose, null); assert.equal(host.internalProse, null);
    assert.equal(host.publicInterpretationReleased, false);
    assert.ok(host.claimApplicability.every(g => !g.publicRelease));
    assert.ok(host.claimApplicability.filter(g => g.claimId.startsWith('v2-')).every(g => !g.eligible));
    assert.ok(synthesize(result).topics.some(t => t.availabilityStatus === 'contradiction'));
    // The public allowlist is invariant under every internal declaration above.
    const projected = publicAnalysis(result);
    assert.deepEqual(projected, publicAnalysis(clean));
    assert.ok(!JSON.stringify(projected).includes('V2-PRIVATE-SENTINEL'));
    assert.ok(!JSON.stringify(projected).includes('v2-a'));
    assert.ok(projected.statements.every(s => s.claimIds.length === 0 && s.claimApplicability.length === 0
        && s.sourceReferences.length === 0 && s.contradictoryEvidence.length === 0));
}
const cross = interpretChart(chart, { claims: [synthetic('v2-a', 'tai_bach', { contradicts: ['v2-b'] }), synthetic('v2-b', 'no_boc')] });
assert.ok(cross.statements.every(s => s.contradictionResolution.status === 'none'));
assert.deepEqual(contradictionResolution([]), { status: 'none', winner: null, sides: [] });
const pair = [{ fromClaimId: 'v2-a', toClaimId: 'v2-b' }], before = JSON.stringify(pair);
assert.equal(contradictionResolution(pair).winner, null);
assert.equal(JSON.stringify(pair), before);
// Existing validated pilot-link contract. Malformed shape gaps are separate probes.
const bundle = { sources, pilot, matrix, contract, combinationNames: combinations.map(c => c.name) };
assert.equal(validateKnowledgeBundle(bundle).ok, true);
const missing = structuredClone(bundle);
missing.pilot.claims[0].contradicts = ['v2-unknown-id'];
const checked = validateKnowledgeBundle(missing);
assert.equal(checked.ok, false);
assert.ok(checked.errors.some(e => e.code === 'broken_reference'));
console.log('V2 contradiction: complementary/context cases, four synthetic host conflicts, public invariance and validated dangling links');
