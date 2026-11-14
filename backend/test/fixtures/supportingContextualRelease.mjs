// Committed release state of the eight supporting-star contextual (function-palace) V3 units registered by the
// supporting-giai / khong-dao / tue-cai-tuong / luu-pha context handoffs. Seven are RELEASED by genuine committed AI
// approvals bound to their current digest; P2:pha_toai:menh:1 has no decision and stays WITHHELD. These helpers only
// read the committed ledger and artifact; they record or fabricate no approval.
import assert from 'node:assert/strict';
import {V3_COMMITTED_RELEASED_DIGESTS} from './v3CommittedRelease.mjs';
import {RECORDED_V3_QA_FINDINGS, V3_POST_RELEASE_KIND} from '../../src/knowledge/v3Release/v3Revisions.js';

export const SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS = Object.freeze(['P2:giai_than:dien_trach:1', 'P2:giai_than:tai_bach:1',
    'P2:thien_khong:menh:1', 'P2:thai_tue:menh:1', 'P2:tuong_quan:menh:1', 'P2:luu_ha:menh:1', 'P2:luu_ha:menh:2']);
export const SUPPORTING_CONTEXTUAL_WITHHELD_UNIT_IDS = Object.freeze(['P2:pha_toai:menh:1']);
// Han characters (CJK ideographs) never appear in served Vietnamese interpretation text.
export const HAN = /[㐀-䶿一-鿿豈-﫿]/u;

const unitOf = record => record.definition?.unitId ?? record.unitId;

// The effective record of a registered base: identical to it, or the base plus a committed revision chain whose latest step is a
// governed post-release correction motivated by a listed QA finding of this record. postReleaseBases is the verified map that
// readV3Inputs derives while applying the committed chain (each finding's committed report hash checked); a base digest outside
// it is never accepted as superseded.
export function assertEffectiveRecord(base, effective, postReleaseBases = new Map()) {
    const id = base.starId, unitId = unitOf(base);
    assert.equal(effective.starId, id, unitId);
    if (effective.contentDigest === base.contentDigest) { assert.deepEqual(effective, base, unitId); return; }
    const verified = postReleaseBases.get(id) ?? new Set(), rev = effective.editorialDefinition.revision;
    assert.ok(verified.has(base.contentDigest), `${unitId}: registered base digest is a verified post-release-correction base`);
    assert.equal(rev?.motivatedBy?.kind, V3_POST_RELEASE_KIND, unitId);
    const finding = RECORDED_V3_QA_FINDINGS[rev.motivatedBy.findingId];
    assert.ok(finding && finding.starId === id && verified.has(finding.reviewedDigest) && verified.has(rev.baseDigest), unitId);
    assert.equal(verified.has(effective.contentDigest), false, unitId);
    // An editorial revision never changes the evaluated definition, the source revision or the record identity.
    for (const key of ['recordId', 'sourceRevision', 'definition']) assert.deepEqual(effective[key], base[key], `${unitId}: ${key}`);
}

// A released unit: evaluation passes every gate, the latest committed AI decision approves exactly the current digest, every
// earlier decision is an approval of a verified post-release-correction base of this record (history; none without a verified
// correction), and the candidate publishes exactly the record's public content at that digest (the digest the committed fixture pins).
export function assertGenuinelyReleased({record, evaluation, ledger, artifact, postReleaseBases = new Map()}) {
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
    assert.equal(entry.aiVerification.at(-1).reviewedDigest, record.contentDigest, `${unitId}: latest decision binds the current digest`);
    const history = postReleaseBases.get(id) ?? new Set();
    assert.equal(history.has(record.contentDigest), false, unitId);
    if (history.size && record.editorialDefinition) assert.equal(record.editorialDefinition.revision?.motivatedBy?.kind, V3_POST_RELEASE_KIND, unitId);
    for (const decision of entry.aiVerification) {
        assert.equal(decision.decision, 'approved', unitId);
        assert.ok(decision.reviewedDigest === record.contentDigest || history.has(decision.reviewedDigest), `${unitId}: ${decision.reviewedDigest}`);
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

// postReleaseBases (released units only): the verified map from readV3Inputs; omit it to forbid any historical approval.
export function assertCommittedState(args) {
    const unitId = unitOf(args.record);
    if (SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(unitId)) assertGenuinelyReleased(args);
    else assertStillWithheld(args);
}

// A served V3 public payload: one provenance note at most per interpretation, no Han, and no internals.
export const INTERNALS = /contentDigest|reviewedDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|reportSha256|aiVerification|sourceScopeEvidence|lineage|rightsStatus|"rights"|docs\/|P2:|v3u-|native_sex|luuHaTable|CALCULATION_IDENTITY|conditionTree|"op"/u;
