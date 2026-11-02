import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {readV3Inputs, deriveV3Release} from '../scripts/buildV3Release.mjs';
import {applyV3Revisions} from '../src/knowledge/v3Release/v3Revisions.js';
import {V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
import {TT_ROOT, TT_UNIT, TT_TOKEN, ttCases} from './fixtures/p2ThienTuongQuanLoc.mjs';

const inputs = readV3Inputs(), record = JSON.parse(inputs.packet).records.find(r => r.starId === TT_TOKEN);
const execute = createPublishedP2Executor(TT_ROOT);
const read = p => fs.readFileSync(new URL(p, new URL('../', import.meta.url)), 'utf8');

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

test('TT5 text-only correction cannot invent a review or alter any existing released digest', () => {
    assert.equal(inputs.revisionProblem, null);
    assert.equal(record.contentDigest, '7d4d34009ec99429941d1b7986b36c6fe511cb71ca430f3d5ecab5c7ba3a19f6');
    const ledger = JSON.parse(inputs.aiLedger).entries.find(e => e.starId === TT_TOKEN);
    // The only decision is the registered reviewer's rejection of this exact digest; it never releases.
    assert.deepEqual(ledger.aiVerification.map(d => [d.decision, d.profileId, d.reviewedDigest]),
        [['rejected', 'claude-opus-editorial', record.contentDigest]]);
    const {artifact, evaluation} = deriveV3Release(inputs);
    assert.equal(artifact.candidates.find(c => c.candidateId === TT_TOKEN).publication, 'withheld');
    assert.deepEqual(evaluation.records.find(r => r.starId === TT_TOKEN).reasons, ['AI_REJECTED']);
    assert.deepEqual(Object.fromEntries(artifact.candidates.filter(c => c.publication === 'released').map(c => [c.candidateId, c.contentDigest])), V3_COMMITTED_RELEASED_DIGESTS);
    const base = inputs.derivation.packet;
    const revision = read('../docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-6.json');
    assert.throws(() => applyV3Revisions(base, [revision], {}, () => false, () => false), /V3_REVISION_CORRECTION_BASE_REVIEWED/);
    const wrong = JSON.parse(revision);
    wrong.revisions[0].motivatedBy.correctionId = 'V3-CORR-01';
    assert.throws(() => applyV3Revisions(base, [JSON.stringify(wrong)], {}, () => false, () => true), /V3_REVISION_CORRECTION_MISMATCH/);
    const reuse = JSON.parse(revision);
    reuse.revisions[0].baseDigest = record.contentDigest;
    reuse.revisions[0].revision = 2;
    assert.throws(() => applyV3Revisions(base, [revision, JSON.stringify(reuse)], {}, () => false, () => true), /V3_REVISION_CORRECTION_MISMATCH/);
    assert.doesNotMatch(JSON.stringify(record.publicContent), /MIXED|hồ sơ|đơn vị|danh tính|Giữ nguyên|Đuôi|P2:|v3u-|docs\//u);
});
