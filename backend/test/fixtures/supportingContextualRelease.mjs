// Committed release state of the eight supporting-star contextual (function-palace) V3 units registered by the
// supporting-giai / khong-dao / tue-cai-tuong / luu-pha context handoffs. Seven are RELEASED by genuine committed AI
// approvals bound to their current digest; P2:pha_toai:menh:1 has no decision and stays WITHHELD. These helpers only
// read the committed ledger and artifact; they record or fabricate no approval.
import assert from 'node:assert/strict';
import {V3_COMMITTED_RELEASED_DIGESTS} from './v3CommittedRelease.mjs';

export const SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS = Object.freeze(['P2:giai_than:dien_trach:1', 'P2:giai_than:tai_bach:1',
    'P2:thien_khong:menh:1', 'P2:thai_tue:menh:1', 'P2:tuong_quan:menh:1', 'P2:luu_ha:menh:1', 'P2:luu_ha:menh:2']);
export const SUPPORTING_CONTEXTUAL_WITHHELD_UNIT_IDS = Object.freeze(['P2:pha_toai:menh:1']);
// Han characters (CJK ideographs) never appear in served Vietnamese interpretation text.
export const HAN = /[㐀-䶿一-鿿豈-﫿]/u;

const unitOf = record => record.definition?.unitId ?? record.unitId;

// A released unit: evaluation passes every gate, every committed AI decision approves exactly the current digest, and the
// candidate publishes exactly the record's public content at that digest (the digest the committed fixture pins).
export function assertGenuinelyReleased({record, evaluation, ledger, artifact}) {
    const id = record.starId, unitId = unitOf(record);
    assert.ok(SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(unitId), unitId);
    if (evaluation) {
        const evaluated = evaluation.records.find(e => e.starId === id);
        assert.deepEqual(evaluated.reasons, [], unitId);
        assert.deepEqual(evaluated.checks, {integrity: true, regression: true, aiVerification: true}, unitId);
    }
    const entry = ledger.entries.find(e => e.starId === id);
    assert.equal(entry.contentDigest, record.contentDigest, unitId);
    assert.ok(entry.aiVerification.length >= 1, unitId);
    for (const decision of entry.aiVerification) {
        assert.equal(decision.decision, 'approved', unitId);
        assert.equal(decision.reviewedDigest, record.contentDigest, unitId);
    }
    const candidate = artifact.candidates.find(c => c.candidateId === id);
    assert.equal(candidate.publication, 'released', unitId);
    assert.equal(candidate.contentDigest, record.contentDigest, unitId);
    assert.equal(V3_COMMITTED_RELEASED_DIGESTS[id], record.contentDigest, unitId);
    if (record.publicContent) assert.deepEqual(candidate.publicContent, record.publicContent, unitId);
}

// The withheld unit: no decision on file and a metadata-only candidate.
export function assertStillWithheld({record, evaluation, ledger, artifact}) {
    const id = record.starId, unitId = unitOf(record);
    assert.ok(SUPPORTING_CONTEXTUAL_WITHHELD_UNIT_IDS.includes(unitId), unitId);
    if (evaluation) {
        const evaluated = evaluation.records.find(e => e.starId === id);
        assert.deepEqual(evaluated.reasons, ['AI_NO_DECISION'], unitId);
        assert.deepEqual(evaluated.checks, {integrity: true, regression: true, aiVerification: false}, unitId);
    }
    assert.deepEqual(ledger.entries.find(e => e.starId === id).aiVerification, [], unitId);
    assert.deepEqual(artifact.candidates.find(c => c.candidateId === id), {candidateId: id, publication: 'withheld'}, unitId);
    assert.equal(V3_COMMITTED_RELEASED_DIGESTS[id], undefined, unitId);
}

export function assertCommittedState(args) {
    const unitId = unitOf(args.record);
    if (SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(unitId)) assertGenuinelyReleased(args);
    else assertStillWithheld(args);
}

// A served V3 public payload: one provenance note at most per interpretation, no Han, and no internals.
export const INTERNALS = /contentDigest|reviewedDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|reportSha256|aiVerification|sourceScopeEvidence|lineage|rightsStatus|"rights"|docs\/|P2:|v3u-|native_sex|luuHaTable|CALCULATION_IDENTITY|conditionTree|"op"/u;
