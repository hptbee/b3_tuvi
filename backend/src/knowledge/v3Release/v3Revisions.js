// Text-only successor revisions. No mutation of a frozen source packet or prior report.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {readReport,aiReportPath,postPublicationReviewsFor,reportSha256Of,RELEASE_POLICY} from '../stars/aiReleasePolicy.js';
import {V3_LIBRARY_ID,V3_RECORD_IDS,recordOf,exact,equal,validEditorial,EDITORIAL_FIELDS,digestOf} from './v3Content.js';
export const V3_REVISIONS_SCHEMA='b3.v3-editorial-revisions/1';
/**
 * Pre-publication editorial corrections recorded in code (like RECORDED_DELEGATIONS in aiReleasePolicy.js). A revision may
 * cite one of these instead of a recorded rejection: `motivatedBy: { kind: 'pre_publication_correction', correctionId }`.
 * It exists because the Owner directive of 2026-11-01 (MASTER_ROADMAP §M2 step 2) asks for the minimal source-faithful
 * revision of this unit under a NEW digest with a genuine fresh review, while the only review of the base digest is an
 * unrecorded approval and the former owner correction-path option (M1, OD-3) is deferred by the same directive.
 * Each correction is bound to one record and one base digest, may motivate exactly one revision, and is valid only while
 * the AI ledger records NO decision for that base digest (so no recorded approval or published text is ever replaced,
 * and a rejected digest keeps using the rejection path). It never carries a review: the corrected digest is withheld
 * until its own independent review is recorded. Adding an entry is a code change under CODEOWNERS.
 */
export const V3_CORRECTION_KIND='pre_publication_correction';
export const RECORDED_V3_CORRECTIONS=Object.freeze({
 'V3-CORR-01':Object.freeze({
  starId:'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy',
  baseDigest:'8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538',
  basis:'Owner directive 2026-11-01, docs/planning/MASTER_ROADMAP.md M2 step 2: make the minimal source-faithful Vietnamese editorial revision if necessary, register a new digest, and obtain a genuine fresh review; previous approval cannot be reused for changed bytes. M1 (including the owner correction-path option OD-3) is deferred by the same directive.',
  defects:Object.freeze(['relationNoticeVi serves internal vocabulary to readers ("hai đơn vị", "một danh tính")','editor-directive sentences served as reader text (cautionVi "Giữ nguyên…", exclusionVi "Không thêm…; không suy rộng…")','detailVi uses "sao chủ quản" and "Đuôi"; paragraphs narrow the clause to "hoàn cảnh ra ngoài" and do not render 靜守']),
  unrecordedReviewReportSha256:'30a2be6345eca107791fa3785419f3b2c1e78552fa1e47b1ca8ab85a98e2d007',
  statement:'The unrecorded Sprint AB approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 }),
 'V3-CORR-02':Object.freeze({
  starId:'v3u-UDI6dHVfdmk6ZGllbl90cmFjaDox',
  baseDigest:'5aa671119646d2f398b2354b5508a1f67b333976329eb87d5ede80d6f07d0360',
  basis:'Bundle serving rule and editorial policy section 7: a relation disclosure must not quote an unreleased peer clause. The base digest was approved, but the approval was not recorded because of this defect (docs/engineering/release-preparation/dien-trach-batch4-cohort/RELEASE_RECORD.md); the ledger holds no decision for it.',
  defects:Object.freeze(['relationNoticeVi quotes the unreleased pair clauses of the Tu Vi entry (with Pha Quan; with Thien Tuong)']),
  unrecordedReviewReportSha256:'eb8c7ac94f9fee127ee6ccba27a8aa4c589faa0d538ee2ec32a0a0b9e0baca90',
  statement:'The unrecorded approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 }),
 'V3-CORR-03':Object.freeze({
  starId:'v3u-UDI6dGhpZW5fbHVvbmc6ZGllbl90cmFjaDox',
  baseDigest:'36fbf4f1ec5bd1a9b4724d404a4220854442d0cb0a528bd5d7513e75a332caf0',
  basis:'Bundle serving rule and editorial policy section 7: a relation disclosure must not quote an unreleased peer clause. The base digest was approved, but the approval was not recorded because of this defect (docs/engineering/release-preparation/dien-trach-batch4-cohort/RELEASE_RECORD.md); the ledger holds no decision for it.',
  defects:Object.freeze(['relationNoticeVi quotes the unreleased Thien Co entry clause J2:767 for the same pair']),
  unrecordedReviewReportSha256:'6c09c9f495697297b155ec69d11da63cb71538dd73b208ae894c221b3697c0f3',
  statement:'The unrecorded approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 }),
 'V3-CORR-04':Object.freeze({
  starId:'v3u-UDI6dHVfdmk6aHV5bmhfZGU6MQ',
  baseDigest:'e975b5e9f96d8a56612149ece115ccc7faca972f9bc3cedde23c0043729c994b',
  basis:'Open CROSS_TEXT dispute DSP-05 (docs/knowledge/research/contextual-stars-v1/PILOT.md) says the J2 image must not be presented as the only reading. The base digest was approved, but that approval was not recorded (docs/engineering/release-preparation/huynh-de-batch1-cohort/RELEASE_RECORD.md); the ledger holds no decision for it.',
  defects:Object.freeze(['the reading does not disclose that it is not the only reading of this cell (DSP-05)']),
  unrecordedReviewReportSha256:'116441a7dfe97fc215d9ad3668aa2b186680cfe48e2d21514ab4ce0ecd92e1f9',
  statement:'The unrecorded approval of the base digest is history only: it is never recorded as a release decision and never transfers to the corrected digest.',
  recordedBy:Object.freeze({kind:'ai-agent',agent:'claude-code',model:'claude-opus-5-5'})
 })
});
const isCorrection=m=>exact(m,['kind','correctionId'])&&m.kind===V3_CORRECTION_KIND&&typeof m.correctionId==='string'&&Object.hasOwn(RECORDED_V3_CORRECTIONS,m.correctionId);
/**
 * `verifyMotivation(reportPath, digest, starId)` confirms a recorded rejection (for a listed `-pp` path: a recorded
 * commissioned post-publication rejection, OD-PP-1); `verifyCorrection(digest, starId)` confirms
 * that the AI ledger records no decision for `digest`. Both default to refusal.
 */
export function applyV3Revisions(packet,files,reports,verifyMotivation,verifyCorrection){
 const records=new Map(packet.records.map(r=>[r.starId,r])),counts=new Map();const superseded=new Set(),supersededByRecord=new Map(),usedCorrections=new Set();
 for(const text of files){
  const f=parseStrictJson(text);
  if(!exact(f,['schema','libraryId','policy','revisions'])||f.schema!==V3_REVISIONS_SCHEMA||f.libraryId!==V3_LIBRARY_ID||f.policy!==RELEASE_POLICY||!Array.isArray(f.revisions)||!f.revisions.length)throw Error('V3_REVISION_MALFORMED');
  for(const rev of f.revisions){
   let record=records.get(rev.starId);
   if(!exact(rev,['starId','baseDigest','revision','motivatedBy','editorial','sentenceMap','rationale'])||!V3_RECORD_IDS.includes(rev.starId)||!record||rev.baseDigest!==record.contentDigest
    ||!Number.isInteger(rev.revision)||rev.revision!==(counts.get(rev.starId)??0)+1||typeof rev.rationale!=='string'||!rev.rationale.trim()||!validEditorial(rev.editorial))throw Error('V3_REVISION_BASE_OR_PATCH_INVALID');
   const correction=typeof rev.motivatedBy==='object'&&rev.motivatedBy!==null;
   if(correction){
    if(!isCorrection(rev.motivatedBy))throw Error('V3_REVISION_CORRECTION_UNKNOWN');
    const c=RECORDED_V3_CORRECTIONS[rev.motivatedBy.correctionId];
    if(c.starId!==rev.starId||c.baseDigest!==record.contentDigest||usedCorrections.has(rev.motivatedBy.correctionId))throw Error('V3_REVISION_CORRECTION_MISMATCH');
    if(typeof verifyCorrection!=='function'||verifyCorrection(record.contentDigest,rev.starId)!==true)throw Error('V3_REVISION_CORRECTION_BASE_REVIEWED');
    usedCorrections.add(rev.motivatedBy.correctionId);
   }else{
    // The rejection of the base digest at its ordinary report path, or a commissioned post-publication rejection
    // (OD-PP-1) at its listed -pp path, whose committed bytes must hash to the listed sha256.
    const commissioned=postPublicationReviewsFor(V3_LIBRARY_ID,rev.starId,record.contentDigest).find(e=>e.reportPath===rev.motivatedBy)??null;
    if(rev.motivatedBy!==aiReportPath(V3_LIBRARY_ID,rev.starId,record.contentDigest)&&!commissioned)throw Error('V3_REVISION_REPORT_MISMATCH');
    const reportText=reports&&typeof rev.motivatedBy==='string'&&Object.hasOwn(reports,rev.motivatedBy)?reports[rev.motivatedBy]:undefined;
    if(commissioned&&(typeof reportText!=='string'||reportSha256Of(reportText)!==commissioned.reportSha256))throw Error('V3_REVISION_REPORT_MISMATCH');
    const parsed=readReport(reportText);const report=parsed.value;
    if(parsed.reason||report.libraryId!==V3_LIBRARY_ID||report.starId!==rev.starId||report.reviewedDigest!==record.contentDigest||report.decision!=='rejected')throw Error('V3_REVISION_REPORT_MISMATCH');
    if(typeof verifyMotivation!=='function'||!verifyMotivation(rev.motivatedBy,record.contentDigest,rev.starId))throw Error('V3_REVISION_UNREGISTERED_REPORT');
   }
   if(!Array.isArray(rev.sentenceMap)||rev.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(rev.sentenceMap.map(m=>m.field)).size!==EDITORIAL_FIELDS.length
    ||!rev.sentenceMap.every(m=>exact(m,['field','sha256','sourceIds'])&&EDITORIAL_FIELDS.includes(m.field)&&m.sha256===digestOf(rev.editorial[m.field])
     &&Array.isArray(m.sourceIds)&&m.sourceIds.every(id=>record.definition.lineage.sourceRefs.some(s=>s.id===id))))throw Error('V3_REVISION_SENTENCE_MAP_INVALID');
   // Only a rejection-motivated base may later carry a chained rejection (check-star-ledger); a corrected base never
   // receives a decision, so it is not offered as a superseded digest.
   if(!correction){
    superseded.add(record.contentDigest);
    if(!supersededByRecord.has(rev.starId))supersededByRecord.set(rev.starId,new Set());supersededByRecord.get(rev.starId).add(record.contentDigest);
   }
   record=recordOf(record.definition,{candidateVersion:`${record.editorialDefinition.candidateVersion}+r${rev.revision}`,editorial:rev.editorial,
    sentenceMap:rev.sentenceMap,revision:{revision:rev.revision,baseDigest:rev.baseDigest,motivatedBy:rev.motivatedBy,rationale:rev.rationale},
    // A text revision never adds, drops or changes a reviewed domain-decision declaration.
    ...(record.editorialDefinition.servedUnder?{servedUnder:record.editorialDefinition.servedUnder}:{})});
   records.set(rev.starId,record);counts.set(rev.starId,rev.revision);
  }
 }
 return {packet:{...packet,records:packet.records.map(r=>records.get(r.starId))},superseded,supersededByRecord};
}
