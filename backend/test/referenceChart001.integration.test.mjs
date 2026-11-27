import { CANONICAL_SUPPORTING_STAR_IDS } from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { captureReference, FIXTURE, REFERENCE_INPUT } from './fixtures/referenceChart001.mjs';
import { normalizeStarKnowledge } from '../../frontend/src/tuvi/starKnowledge.js';
import { normalizeContextualInterpretations } from '../../frontend/src/tuvi/contextualInterpretations.js';
import { isDbReady } from '../src/db/sqlite.js';

test('mounted HTTP Reference 001 replays the calculation BASELINE and observes release state without freezing it', async () => {
    const fixture = JSON.parse(readFileSync(FIXTURE, 'utf8'));
    assert.equal(isDbReady(), false, 'baseline runner does not initialize a database');
    const result = await captureReference();
    assert.equal(isDbReady(), false);
    assert.deepEqual(result.snapshot.calculation, fixture.calculation, 'BASELINE regression, not an independent domain oracle');
    assert.deepEqual(result.snapshot.formations, fixture.formations);
    assert.equal(result.chartResponse.normalizedChart.input.name, '');
    assert.equal(result.chartResponse.normalizedChart.schoolId, result.snapshot.calculation.school.id);
    assert.equal(result.main.stars.length, 14);
    for (const r of result.main.stars) {
        assert.deepEqual(Object.keys(r).sort(), ['displayName', 'publication', 'schema', 'scope', 'starId']);
        if (r.publication.state === 'withheld') assert.equal(Object.hasOwn(r, 'content'), false);
    }
    assert.equal(result.mainDetails.length, 14);
    for (const detail of result.mainDetails) {
        assert.notEqual(normalizeStarKnowledge(detail, detail.starId).status, 'invalid_response');
        if (detail.publication.state === 'withheld') assert.equal(Object.hasOwn(detail, 'content'), false);
    }
    assert.deepEqual(result.supporting.stars.map(r => r.starId), CANONICAL_SUPPORTING_STAR_IDS);
    for (const r of result.supporting.stars) {
        assert.ok(['released', 'withheld'].includes(r.publication.state));
        if (r.publication.state === 'withheld') assert.equal(Object.hasOwn(r, 'content'), false);
    }
    assert.equal(normalizeContextualInterpretations(result.contextual).status, 'available');
    for (const item of result.contextual.interpretations) {
        const host = result.chartResponse.normalizedChart.palaces.find(p => p.functionId === item.palace);
        assert.ok(host?.stars.some(s => s.starId === item.starId), 'released reading is anchored to its star and function palace');
    }
    for (const s of result.publicAnalysis.statements) {
        assert.equal(s.prose, null);
        assert.deepEqual(s.claimIds, []);
        assert.deepEqual(s.claimApplicability, []);
        assert.equal(Object.hasOwn(s, 'internalProse'), false);
    }
    assert.equal(result.snapshot.availability.internal.resolver.eligibility, 'WITHHELD');
    assert.equal(result.snapshot.availability.internal.asIfEnabled.eligibility, 'WITHHELD');
});

test('mounted generation ignores display-only state and remains deterministic across requests', async () => {
    const first = await captureReference();
    const second = await captureReference({ ...REFERENCE_INPUT, selectedStarId: 'tu_vi', selectedPalace: 'quan_loc', viewMode: 'reading', expanded: true });
    assert.deepEqual(second.chartResponse, first.chartResponse);
    assert.deepEqual(second.snapshot, first.snapshot);
});
