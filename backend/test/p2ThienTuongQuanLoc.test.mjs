import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {readV3Inputs, deriveV3Release} from '../scripts/buildV3Release.mjs';
import {V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
import {TT_ROOT, TT_UNIT, TT_TOKEN, ttCases} from './fixtures/p2ThienTuongQuanLoc.mjs';

const inputs = readV3Inputs(), record = JSON.parse(inputs.packet).records.find(r => r.starId === TT_TOKEN);
const execute = createPublishedP2Executor(TT_ROOT);

test('TT5 source identity, exact LF span, predicates and Rule E remain frozen', () => {
    const source = fs.readFileSync(TT_ROOT + 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', 'utf8').replaceAll('\r\n', '\n');
    const hash = s => createHash('sha256').update(s).digest('hex');
    assert.equal(hash(source), 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
    assert.equal(hash(source.split('\n')[750]), 'c78d91e28fdeebeb5b1068befdb3b2288b3873892bb21d3be9f9cca6dd5c8f88');
    assert.equal(record.definition.clause, '武曲同邊夷之職');
    assert.equal(record.sourceRevision, '57e0a72171a958cbe2dc2fcd2ffc5b53a610068e04b2cead9836281429e0d03e');
    assert.equal(record.definition.exclusion, null);
    assert.deepEqual(record.definition.conventions, []);
    assert.deepEqual(record.definition.lineage.relations, []);
    assert.deepEqual(record.definition.condition, {op: 'and', items: [
        {op: 'star_present', target: 'quan_loc', starId: 'thien_tuong'},
        {op: 'same_palace', target: 'quan_loc', starIds: ['thien_tuong', 'vu_khuc']}
    ]});
    assert.equal(record.publicContent.polarity, 'mixed');
});

test('TT5 real engine casts match hand-positive/host-negative geometry and uncertain nominal positive', () => {
    for (const f of ttCases) {
        const chart = normalizedChartOf(f.input), palace = chart.palaces.find(p => p.functionId === 'quan_loc');
        assert.equal(palace.branchId, f.branchId, f.id);
        assert.deepEqual(palace.stars.filter(s => s.list === 'major').map(s => s.starId).sort(), f.stars, f.id);
        assert.equal(convertB3(f.input).calendar.certainty, f.certainty);
        const result = execute(chart, TT_UNIT);
        assert.equal(result.result, f.result, f.id);
        assert.equal(result.result === 'CONTESTED', false, 'no registered peer exists for TT5');
    }
    assert.equal(execute(normalizedChartOf({...ttCases[0].input, gender: -1}), TT_UNIT).result, 'APPLIES');
    // Synthetic missing-required-input control, never presented as a natal chart.
    const partial = structuredClone(normalizedChartOf(ttCases[0].input));
    partial.palaces = partial.palaces.filter(p => p.functionId !== 'quan_loc');
    assert.equal(execute(partial, TT_UNIT), null);
});

test('TT5 is released on the recorded rejection path and every released digest is pinned', () => {
    assert.equal(inputs.revisionProblem, null);
    assert.equal(record.contentDigest, '501e9ab578a25b877a2284af85456a6030f18a628ad46be3cf1f1dabe2b5ff06');
    const ledger = JSON.parse(inputs.aiLedger).entries.find(e => e.starId === TT_TOKEN);
    assert.deepEqual(ledger.aiVerification.map(d => [d.decision, d.profileId, d.reviewedDigest]), [
        ['rejected', 'claude-opus-editorial', '0059c1c1787ed516d746da7e3daf01f7994a9b544cf044a1c3f9a95566e30812'],
        ['approved', 'claude-opus-editorial', '75d23744956f8d97735d914ff5da2a4cbc3f7038d643d66eb7889b5d52107db0'],
        ['approved', 'carbon-high-editorial', record.contentDigest]]);
    const {artifact, evaluation} = deriveV3Release(inputs);
    assert.equal(artifact.candidates.find(c => c.candidateId === TT_TOKEN).publication, 'released');
    assert.deepEqual(evaluation.records.find(r => r.starId === TT_TOKEN).reasons, []);
    assert.deepEqual(Object.fromEntries(artifact.candidates.filter(c => c.publication === 'released').map(c => [c.candidateId, c.contentDigest])), V3_COMMITTED_RELEASED_DIGESTS);
    // The superseded correction path stays closed: its digest-7d4d3400 report is kept outside ai-reviews/.
    assert.equal(fs.existsSync(TT_ROOT + 'docs/knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ-7d4d34009ec9.json'), false);
});
