// Committed release state of the thirteen supporting-star contextual (function-palace) V3 units registered by the
// supporting-giai / khong-dao / tue-cai-tuong / luu-pha / kiep-sat / toan-thu-wave3 context handoffs. Twelve are RELEASED by genuine
// committed AI approvals bound to their current digest (Kiếp Sát ×2: #641; Đà La × Phụ Mẫu :1 and Linh Tinh × Phụ Mẫu :1: wave-3
// Toàn Thư reviews, 873b85e1); Đà La × Tật Ách :1 is WITHHELD on a recorded rejection of its current digest (AI_REJECTED). P2:pha_toai:menh:1 is released as its governed r2 successor (supporting-pha-toai-context-2),
// which replaced the never-reviewed base in place: no decision on file may bind that base digest. These helpers only read the
// committed ledger and artifact; they record or fabricate no approval.
import assert from 'node:assert/strict';
import {V3_COMMITTED_RELEASED_DIGESTS} from './v3CommittedRelease.mjs';
import {tokenOf} from '../../src/knowledge/v3Release/v3Content.js';
import {RECORDED_V3_QA_FINDINGS, V3_POST_RELEASE_KIND} from '../../src/knowledge/v3Release/v3Revisions.js';
import {SUPPORTING_LEVELC_UNIT_IDS} from '../../src/knowledge/v3Release/supportingLevelCCohorts.js';

export const SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS = Object.freeze(['P2:giai_than:dien_trach:1', 'P2:giai_than:tai_bach:1',
    'P2:thien_khong:menh:1', 'P2:thai_tue:menh:1', 'P2:tuong_quan:menh:1', 'P2:luu_ha:menh:1', 'P2:luu_ha:menh:2', 'P2:pha_toai:menh:1',
    'P2:kiep_sat:menh:1', 'P2:kiep_sat:tat_ach:1', 'P2:da_la:phu_mau:1', 'P2:da_la:tat_ach:1', 'P2:linh_tinh:phu_mau:1',
    'P2:hoa_tinh:phuc_duc:1', 'P2:dia_kiep:menh:2',
    'P2:da_la:quan_loc:1', 'P2:huu_bat:huynh_de:1', 'P2:huu_bat:phu_mau:1', 'P2:huu_bat:phuc_duc:1', 'P2:huu_bat:tat_ach:1',
    'P2:huu_bat:thien_di:1', 'P2:huu_bat:tu_tuc:1', 'P2:loc_ton:dien_trach:2', 'P2:loc_ton:phu_mau:1', 'P2:loc_ton:phuc_duc:1',
    'P2:loc_ton:thien_di:1', 'P2:ta_phu:dien_trach:1', 'P2:ta_phu:huynh_de:1', 'P2:ta_phu:phu_mau:1', 'P2:ta_phu:tat_ach:1',
    'P2:ta_phu:thien_di:1', 'P2:van_khuc:thien_di:1', 'P2:van_xuong:tat_ach:1', 'P2:van_xuong:thien_di:1',
    'P2:da_la:menh:1', 'P2:kinh_duong:dien_trach:1', 'P2:kinh_duong:no_boc:1', 'P2:kinh_duong:quan_loc:1', 'P2:kinh_duong:tai_bach:1',
    'P2:van_khuc:phu_mau:1', 'P2:da_la:dien_trach:1', 'P2:hoa_tinh:dien_trach:1', 'P2:hoa_tinh:phu_mau:1', 'P2:hoa_tinh:thien_di:1',
    'P2:kinh_duong:tat_ach:1', 'P2:linh_tinh:phuc_duc:1', 'P2:loc_ton:quan_loc:1', 'P2:loc_ton:tat_ach:1', 'P2:da_la:no_boc:1',
    'P2:da_la:thien_di:1', 'P2:loc_ton:tu_tuc:1', 'P2:van_xuong:dien_trach:1', 'P2:van_khuc:huynh_de:1', 'P2:van_xuong:huynh_de:1',
    'P2:da_la:phuc_duc:1', 'P2:da_la:phuc_duc:2', 'P2:da_la:phuc_duc:3', 'P2:da_la:phuc_duc:4',
    'P2:kinh_duong:thien_di:1', 'P2:kinh_duong:thien_di:2', 'P2:kinh_duong:thien_di:3',
    'P2:van_khuc:no_boc:1', 'P2:van_khuc:no_boc:2', 'P2:van_khuc:no_boc:3',
    'P2:da_la:tai_bach:1', 'P2:da_la:tai_bach:2', 'P2:da_la:tai_bach:3',
    'P2:dia_khong:tat_ach:1', 'P2:dia_kiep:tat_ach:1', 'P2:dia_khong:no_boc:1', 'P2:dia_kiep:no_boc:1', 'P2:dia_khong:quan_loc:1', 'P2:dia_kiep:quan_loc:1', 'P2:dia_khong:huynh_de:1', 'P2:dia_kiep:huynh_de:1', 'P2:dia_khong:thien_di:1', 'P2:dia_kiep:thien_di:1', 'P2:dia_khong:dien_trach:1', 'P2:dia_kiep:dien_trach:1', 'P2:dai_hao:dien_trach:1', 'P2:tieu_hao:dien_trach:1', 'P2:dai_hao:phu_the:1', 'P2:tieu_hao:phu_the:1', 'P2:dai_hao:phuc_duc:1', 'P2:tieu_hao:phuc_duc:1', 'P2:dai_hao:tai_bach:1', 'P2:tieu_hao:tai_bach:1', 'P2:kinh_duong:phu_the:1', 'P2:kinh_duong:phu_the:2', 'P2:kinh_duong:phu_the:3', 'P2:da_la:phu_the:1', 'P2:da_la:phu_the:2', 'P2:da_la:phu_the:3', 'P2:kinh_duong:phuc_duc:1', 'P2:kinh_duong:phuc_duc:2', 'P2:kinh_duong:phuc_duc:3', 'P2:kinh_duong:phuc_duc:4', 'P2:linh_tinh:thien_di:1', 'P2:linh_tinh:thien_di:2', 'P2:huu_bat:no_boc:1', 'P2:loc_ton:no_boc:1', 'P2:loc_ton:tai_bach:1', 'P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2', 'P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2', 'P2:van_khuc:quan_loc:1', 'P2:van_khuc:quan_loc:2',
    ...SUPPORTING_LEVELC_UNIT_IDS]);
// Registered WITHHELD with no decision on file. None at the committed state: registration is not review or release.
export const SUPPORTING_CONTEXTUAL_WITHHELD_UNIT_IDS = Object.freeze([]);
// Registered WITHHELD on a recorded AI rejection of the current digest (AI_REJECTED). None at the committed state after Wave A approval of Đà La × Tật Ách :1.
export const SUPPORTING_CONTEXTUAL_REJECTED_UNIT_IDS = Object.freeze([]);
// Registered base digests replaced in place by a governed successor registration before any review. They are never approved,
// released or served; the successor is released only on approvals of its own digest.
export const SUPPORTING_CONTEXTUAL_REPLACED_BASE_DIGESTS = Object.freeze({
    'P2:pha_toai:menh:1': '1ae38750dc0cd3658cd327defa6c4c5a3fe656e7caff7dd2868ceb86d8c53ae7'});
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
    const replaced = SUPPORTING_CONTEXTUAL_REPLACED_BASE_DIGESTS[unitId];
    if (replaced) {
        assert.notEqual(record.contentDigest, replaced, `${unitId}: the replaced base is never the released digest`);
        assert.equal(history.has(replaced), false, `${unitId}: the replaced base is not a post-release-correction base`);
        assert.ok(entry.aiVerification.every(d => d.reviewedDigest !== replaced), `${unitId}: no decision binds the replaced base`);
    }
    if (history.size && record.editorialDefinition) assert.equal(record.editorialDefinition.revision?.motivatedBy?.kind, V3_POST_RELEASE_KIND, unitId);
    for (const decision of entry.aiVerification) {
        if (decision.decision === 'rejected' && decision.reviewedDigest !== record.contentDigest) continue;
        assert.equal(decision.decision, 'approved', unitId);
        assert.ok(decision.reviewedDigest === record.contentDigest || history.has(decision.reviewedDigest), `${unitId}: ${decision.reviewedDigest}`);
    }
    const candidate = artifact.candidates.find(c => c.candidateId === id);
    assert.equal(candidate.publication, 'released', unitId);
    assert.equal(candidate.contentDigest, record.contentDigest, unitId);
    assert.equal(V3_COMMITTED_RELEASED_DIGESTS[id], record.contentDigest, unitId);
    if (record.publicContent) assert.deepEqual(candidate.publicContent, record.publicContent, unitId);
}

// A withheld unit with no decision: no decision on file and a metadata-only candidate.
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

// A rejected withheld unit: evaluation fails only on AI_REJECTED, the ledger holds exactly one decision, a rejection binding the
// current digest (no approval of any digest), and the candidate is metadata only.
export function assertRejectedWithheld({record, evaluation, ledger, artifact}) {
    const id = record.starId, unitId = unitOf(record);
    assert.ok(SUPPORTING_CONTEXTUAL_REJECTED_UNIT_IDS.includes(unitId), unitId);
    assert.ok(!SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(unitId) && !SUPPORTING_CONTEXTUAL_WITHHELD_UNIT_IDS.includes(unitId), unitId);
    if (evaluation) {
        const evaluated = evaluation.records.find(e => e.starId === id);
        assert.deepEqual(evaluated.reasons, ['AI_REJECTED'], unitId);
        assert.deepEqual(evaluated.checks, {integrity: true, regression: true, aiVerification: false}, unitId);
    }
    const entry = ledger.entries.find(e => e.starId === id);
    assert.equal(entry.contentDigest, record.contentDigest, unitId);
    assert.equal(entry.aiVerification.length, 1, `${unitId}: exactly one decision on file`);
    const [decision] = entry.aiVerification;
    assert.equal(decision.decision, 'rejected', unitId);
    assert.equal(decision.reviewedDigest, record.contentDigest, `${unitId}: the rejection binds the current digest`);
    assert.ok(entry.aiVerification.every(d => d.decision !== 'approved'), `${unitId}: no approval on file`);
    assert.deepEqual(artifact.candidates.find(c => c.candidateId === id), {candidateId: id, publication: 'withheld'}, unitId);
    assert.equal(V3_COMMITTED_RELEASED_DIGESTS[id], undefined, unitId);
}

// postReleaseBases (released units only): the verified map from readV3Inputs; omit it to forbid any historical approval.
export function assertCommittedState(args) {
    const unitId = unitOf(args.record);
    if (SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(unitId)) assertGenuinelyReleased(args);
    else if (SUPPORTING_CONTEXTUAL_REJECTED_UNIT_IDS.includes(unitId)) assertRejectedWithheld(args);
    else assertStillWithheld(args);
}

// A served V3 public payload: one provenance note at most per interpretation, no Han, and no internals.
export const INTERNALS = /contentDigest|reviewedDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|reportSha256|aiVerification|sourceScopeEvidence|lineage|rightsStatus|"rights"|docs\/|P2:|v3u-|native_sex|luuHaTable|CALCULATION_IDENTITY|conditionTree|"op"/u;

// Shared deterministic trine-disclosure lint for live and historical review-ready tests.
const ADVERSE=new Set(['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep']);
const HARD_DECISION=/^MDC-P2SETS\/1#P2-(KIAN|SISHA|SHA)$/;
const OPPOSITE=/đối cung|xung chiếu|cung đối diện/iu;
const TRINE=/tam hợp|tam phương/iu;
const NOT_EVALUATED=/không (?:được )?(?:tự động )?(?:xét|đánh giá|tính)|chưa (?:được )?(?:xét|đánh giá|tính)|không loại trừ|không thuộc điều kiện|nằm ngoài phạm vi/iu;

const nodes=n=>!n||typeof n!=='object'?[]:Array.isArray(n)?n.flatMap(nodes):[...(typeof n.op==='string'?[n]:[]),...Object.values(n).flatMap(nodes)];
const sentences=s=>typeof s==='string'?s.split(/(?<=[.;:!?])\s+/u):[];

/** Lint verdict of one packet record: null when out of scope, else {unitId, hard, opposite, trine}. */
export function trineDisclosureOf(record){
 const d=record.definition;if(!/^P2:/.test(d?.unitId??''))return null;
 const palace=d.anchors?.functionPalaceId,all=nodes([d.condition,d.exclusion]);
 if(!all.some(n=>n.op==='star_present'&&n.target===palace&&ADVERSE.has(n.starId)))return null;
 const subjectStar=d.unitId.split(':')[1]??'';
 const exclAdverse=nodes([d.exclusion]).some(n=>n.op==='star_present'&&n.target===palace&&ADVERSE.has(n.starId));
 const condOtherAdverse=nodes([d.condition]).some(n=>n.op==='star_present'&&n.target===palace&&ADVERSE.has(n.starId)&&n.starId!==subjectStar);
 if(ADVERSE.has(subjectStar)&&!exclAdverse&&!condOtherAdverse)return null; // adverse star is the unit's own primary subject star
 if(all.some(n=>n.op==='tam_phuong_tu_chinh'&&(n.starIds??[]).some(s=>ADVERSE.has(s))))return null; // the zone is named and evaluated
 const text=[record.publicContent?.exclusionVi,record.publicContent?.conditionVi].flatMap(sentences);
 const hard=(record.editorialDefinition?.servedUnder?.decisions??[]).some(k=>HARD_DECISION.test(k));
 // J2:502's accepted co-occupancy clause uses an explicit no-combination phrase
 // and separately defines other-palace influence as not co-occupancy. Only that
 // combination is an alternative disclosure for non-hard, explicit host-only
 // conditions without an exclusion; it does not relax required hard-key sentences.
 const explicitNoCombination=!hard&&d.exclusion===null&&condOtherAdverse
  &&text.some(s=>/không gộp vế tam phương hay đối cung[.;!?]?$/iu.test(s.trim()))
  &&sentences(record.publicContent?.relationNoticeVi).some(s=>/chiếu hay hội từ cung khác không tính là đồng cung[.;!?]?$/iu.test(s.trim()));
 return {unitId:d.unitId,hard,
  opposite:text.some(s=>OPPOSITE.test(s)),trine:text.some(s=>TRINE.test(s)&&NOT_EVALUATED.test(s))||explicitNoCombination};
}
/** {hard: [unitId…] failing the hard rule, offenders: [unitId…] of the baseline class, newOffenders: offenders not in baseline}. */
export function trineDisclosureFindings(records,baseline){
 const base=new Set(baseline),hard=[],offenders=[];
 for(const r of records){const v=trineDisclosureOf(r);if(!v||(v.opposite&&v.trine))continue;(v.hard?hard:offenders).push(v.unitId);}
 return {hard:hard.sort(),offenders:offenders.sort(),newOffenders:offenders.filter(u=>!base.has(u)).sort()};
}


// Cross-cohort test oracle for the historical EXP-4 split-cell positive witness.
// The later Phase 9E-04 FD-03/combo_36 registration (45ace637) does not change
// explicit-over-derived P2 precedence. It adds its own exact formation peer.

export const EXP4_HUU_BAT_FORMATION_ID = 'P3:formation:ta_huu_dong_cung:1';
const EXPECTED_AUTHORITY = [
  'MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'
].sort();

export function assertExp4HuuBatFormation(trace, chart, artifact, ledger) {
  // FD-03 requires the two named stars together at Mệnh. Check the recorded
  // witness's raw cast placement independently, not the formation evaluator.
  const menh = chart.palaces.find(p => p.functionId === 'menh');
  assert.equal(menh?.branchId, 2);
  assert.ok(['ta_phu','huu_bat'].every(s => menh.stars.some(x => x.starId === s)));
  const expected = [EXP4_HUU_BAT_FORMATION_ID,'P2:huu_bat:menh:2','P2:huu_bat:menh:3'];
  assert.equal(trace.response.availability,'released');
  assert.deepEqual(trace.served.map(s => s.unitId), expected);
  assert.equal(trace.response.interpretations.length, expected.length);
  const identity = trace.served[0], token = tokenOf(EXP4_HUU_BAT_FORMATION_ID);
  const candidate = artifact.candidates.find(c => c.candidateId === token);
  assert.equal(candidate?.publication,'released');
  assert.equal(candidate.contentDigest,V3_COMMITTED_RELEASED_DIGESTS[token]);
  assert.equal(identity.candidateId,token);
  assert.equal(identity.contentDigest,candidate.contentDigest);
  assert.deepEqual([...identity.servedUnder].sort(),EXPECTED_AUTHORITY);
  const entry = ledger.entries.find(e => e.starId === token);
  assert.equal(entry?.contentDigest,candidate.contentDigest);
  assert.equal(entry.aiVerification.at(-1).decision,'approved');
  assert.equal(entry.aiVerification.at(-1).reviewedDigest,candidate.contentDigest);
  const dto = trace.response.interpretations[0];
  assert.equal(dto.regime,'formation_peer');
  assert.equal(dto.formationId,'ta-huu-dong-cung');
  assert.equal(dto.starId,'huu_bat');
  assert.deepEqual(dto.cohostStarIds,['ta_phu']);
  assert.equal(dto.applicability,'APPLIES');
  assert.deepEqual(dto.peerPolicy,{precedence:'NONE',netting:false,suppression:false,polarityRead:false});
  assert.equal(trace.served.some(s => s.unitId === 'P2:huu_bat:menh:1'),false);
}
