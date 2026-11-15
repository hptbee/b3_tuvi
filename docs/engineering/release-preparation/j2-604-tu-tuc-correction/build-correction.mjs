// Author-side preparation of the J2:604 post-release correction of the five pre-adoption Tử Tức batch-1 records
// (MDC-P2SETS/1 S8, P2-J2-604). It writes ONLY files in this folder:
//   bundles/qa/<unit>.qa-bundle.json           input for an independent b3.v3-qa-finding/1 review of the CURRENT digest
//   proposed/REVISIONS-NEXT.json               the proposed b3.v3-editorial-revisions/1 file (NOT in the live revisions dir)
//   bundles/editorial-preview/<unit>.json      the proposed new publicContent and digest, for planning the fresh review
//   manifest.json                              old and proposed digests, bundle sha256s, finding ids
// It records no QA finding, no review and no approval, and it never touches the release artifact, ledger or revisions dir.
// The proposed digests are valid only if the revision lands byte-for-byte as written here (findingId and rationale are part
// of editorialVersion, so they are part of the content digest).
//   node docs/engineering/release-preparation/j2-604-tu-tuc-correction/build-correction.mjs --write | --check
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const HERE=fileURLToPath(new URL('./',import.meta.url));
const imp=p=>import(pathToFileURL(path.join(ROOT,p)).href);
const {readV3Inputs,V3_LIBRARY}=await imp('backend/scripts/buildV3Release.mjs');
const {tokenOf,recordOf,validEditorial,validPublicContent,digestOf,rightsWordingIn,servedTexts,EDITORIAL_FIELDS}=await imp('backend/src/knowledge/v3Release/v3Content.js');
const {sectionNoticeProblem,j2_604NoticeProblem,J2_604_NOTICE,J2_604_PENDING_CORRECTION,J2_604_DECISION}=await imp('backend/src/knowledge/v3Release/sectionScopeNotices.js');
const {RECORDED_V3_QA_FINDINGS,V3_POST_RELEASE_KIND,V3_QA_FINDING_SCHEMA,V3_REVISIONS_SCHEMA,qaFindingReportPath}=await imp('backend/src/knowledge/v3Release/v3Revisions.js');
const {RELEASE_POLICY}=await imp('backend/src/knowledge/stars/aiReleasePolicy.js');
const {L604}=await imp('docs/engineering/release-preparation/batch-e-cohorts/build-candidates.mjs');

const lf=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const ser=v=>`${JSON.stringify(v,null,1)}\n`;
const HAN=/[⺀-⿟々〇〡-〩㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}]/u;
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const ARTIFACT='backend/src/knowledge/v3Release/v3-release.v1.json';
const DECISION_FILES=['backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md','docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',
 'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json','docs/knowledge/research/chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md','docs/planning/adoption/AI-QA-POST-RELEASE-01.decision.md',
 'backend/src/knowledge/v3Release/sectionScopeNotices.js'];

// Finding ids are proposals: they must be the next free keys of RECORDED_V3_QA_FINDINGS when the findings are recorded.
export const TARGETS=Object.freeze([
 {unitId:'P2:vu_khuc:tu_tuc:1',findingId:'V3-QA-05',pair:'Vũ Khúc + Tham Lang'},
 {unitId:'P2:liem_trinh:tu_tuc:1',findingId:'V3-QA-06',pair:'Liêm Trinh + Thiên Phủ'},
 {unitId:'P2:thien_phu:tu_tuc:1',findingId:'V3-QA-07',pair:'Thiên Phủ + Vũ Khúc'},
 {unitId:'P2:cu_mon:tu_tuc:1',findingId:'V3-QA-08',pair:'Cự Môn + Thiên Cơ'},
 {unitId:'P2:thien_luong:tu_tuc:1',findingId:'V3-QA-09',pair:'Thiên Lương + Thiên Cơ'}]);
const COMPLIANT=['P2:thien_tuong:tu_tuc:1','P2:that_sat:tu_tuc:1','P2:that_sat:tu_tuc:2','P2:pha_quan:tu_tuc:1','P2:pha_quan:tu_tuc:2','P2:tu_vi:tu_tuc:1','P2:thien_co:tu_tuc:7'];
const LUMINARIES=['thai_am','thai_duong'];

const fail=m=>{throw Error(m);};
if(J2_604_NOTICE.text!==L604)fail('J2_604_NOTICE.text differs from the released batch E L604 text');
if(HAN.test(J2_604_NOTICE.text))fail('J2:604 notice carries Han characters');
for(const t of TARGETS)if(Object.hasOwn(RECORDED_V3_QA_FINDINGS,t.findingId))fail(`${t.findingId} is already a recorded finding: choose the next free id`);

const inputs=readV3Inputs(V3_LIBRARY,ROOT);
if(inputs.revisionProblem)fail(inputs.revisionProblem);
const records=new Map(JSON.parse(inputs.packet).records.map(r=>[r.starId,r]));
const artifact=JSON.parse(lf(ARTIFACT));
const served=new Map(artifact.candidates.map(c=>[c.candidateId,c]));
const ledger=JSON.parse(lf(V3_LIBRARY.paths.aiLedger));
const decisionsOf=t=>(ledger.entries.find(e=>e.starId===t)?.aiVerification??[]).map(d=>({decision:d.decision,reviewedDigest:d.reviewedDigest,reportPath:d.reportPath}));
const j2=lf(J2).split('\n');
const line=n=>j2[n-1];
const SECTION=Object.fromEntries(Array.from({length:33},(_,i)=>600+i).map(n=>[`J2:${n}`,line(n)]));
const tuTucReleased=[...records.values()].filter(r=>r.publicContent.palace==='tu_tuc').map(r=>({unitId:r.definition.unitId,cohostStarIds:r.publicContent.cohostStarIds,
 publication:served.get(r.starId)?.publication??'absent',carriesJ2_604:r.publicContent.relationNoticeVi.normalize('NFC').includes(J2_604_NOTICE.required.normalize('NFC'))}));

const rationale=(t,base)=>`Post-release correction (AI-QA-POST-RELEASE-01), finding ${t.findingId}: an independent QA review of the approved and released base digest ${base.slice(0,12)} confirmed that relationNoticeVi lacks the J2:604 notice. MDC-P2SETS/1 S8 (${J2_604_DECISION}, H5-A modified; AI-delegated record P2-SETS.ai-delegated.v2, active through AUTHORITY_V2) requires that notice on every Tu Tuc reading: attributed, the 必然 / 恐 strength contrast kept, conditions UNRESOLVED, never excluding or dropped. This record was released in the pre-adoption Tu Tuc batch-1 cohort, before S8, with only the J2:601 notice. Fix: relationNoticeVi only. The generic J2:604 notice (sectionScopeNotices.js J2_604_NOTICE.text) is appended after the J2:601 notice. It is byte-identical to the released Thien Tuong, That Sat, Pha Quan and Tu Vi Tu Tuc texts and has no Han characters. Its luminary sentence only reports what the book says. It is not attached as an applicable arm: S8 attaches the arms only to tu_tuc:thai_am and tu_tuc:thai_duong, and neither luminary is host or co-host of ${t.pair}. The frozen batch-1 definition does not list J2-604 among its sourceRefs, and a text revision may cite only existing locators, so the relationNoticeVi sentence map keeps its existing sourceIds. J2:604 is identified in the public text by its attribution and here. Paragraphs, conditionVi, exclusionVi, cautionVi, detailVi, attributionVi and sourceDisclosureVi are unchanged. Encoded conditions, exclusions and polarity are unchanged.`;

const out={qa:{},preview:{},revisions:[],manifest:[]};
for(const t of TARGETS){
 const starId=tokenOf(t.unitId),r=records.get(starId)??fail(`${t.unitId} missing`);
 const base=r.contentDigest;
 if(J2_604_PENDING_CORRECTION[starId]!==base)fail(`${t.unitId}: current digest ${base} is not the exempted base`);
 if(r.editorialDefinition.revision||r.editorialDefinition.servedUnder)fail(`${t.unitId}: unexpected prior revision or servedUnder`);
 if(r.publicContent.relationNoticeVi.includes(J2_604_NOTICE.required))fail(`${t.unitId} already carries the notice`);
 if(served.get(starId)?.publication!=='released'||served.get(starId).contentDigest!==base)fail(`${t.unitId} is not released at its base digest`);
 const decisions=decisionsOf(starId);
 if(!decisions.some(d=>d.reviewedDigest===base&&d.decision==='approved'))fail(`${t.unitId}: no recorded approval of the base digest`);
 if([r.publicContent.starId,...r.publicContent.cohostStarIds].some(s=>LUMINARIES.includes(s)))fail(`${t.unitId}: a luminary arm would apply; the generic form is not enough`);
 const ed=r.editorialDefinition;
 const editorial={...ed.editorial,relationNoticeVi:`${ed.editorial.relationNoticeVi} ${J2_604_NOTICE.text}`};
 const sentenceMap=ed.sentenceMap.map(m=>({field:m.field,sha256:digestOf(editorial[m.field]),sourceIds:[...m.sourceIds]}));
 const motivatedBy={kind:V3_POST_RELEASE_KIND,findingId:t.findingId};
 const rev={starId,baseDigest:base,revision:1,motivatedBy,editorial,sentenceMap,rationale:rationale(t,base)};
 // The same construction applyV3Revisions uses.
 const next=recordOf(r.definition,{candidateVersion:`${ed.candidateVersion}+r1`,editorial,sentenceMap,revision:{revision:1,baseDigest:base,motivatedBy,rationale:rev.rationale}});
 const pc=next.publicContent;
 const problems=[!validEditorial(editorial)&&'EDITORIAL_SHAPE',!validPublicContent(pc,t.unitId)&&'PUBLIC_CONTENT',sectionNoticeProblem(pc),j2_604NoticeProblem(next),
  rightsWordingIn(pc)&&'RIGHTS_WORDING',servedTexts(pc).some(s=>HAN.test(s??''))&&'HAN_IN_PUBLIC_TEXT',
  sentenceMap.length!==EDITORIAL_FIELDS.length&&'SENTENCE_MAP',!sentenceMap.every(m=>m.sourceIds.every(id=>r.definition.lineage.sourceRefs.some(s=>s.id===id)))&&'SENTENCE_MAP_REFS',
  EDITORIAL_FIELDS.filter(k=>k!=='relationNoticeVi').some(k=>JSON.stringify(editorial[k])!==JSON.stringify(ed.editorial[k]))&&'OTHER_FIELD_CHANGED'].filter(Boolean);
 if(problems.length)fail(`${t.unitId}: ${problems.join(', ')}`);
 const file=t.unitId.replaceAll(':','_');
 const bundle={
  purpose:'Independent post-release QA review of the CURRENT digest of one V3 interpretation record. Confirm or refute the alleged defect against the decision record, the source text and the editorial policy. This is a QA finding, not an editorial approval or rejection. Do not review any proposed fix.',
  unitId:t.unitId,starId,reviewedDigest:base,
  servedPublicContent:served.get(starId).publicContent,
  allegedDefect:`Alleged: this released Tử Tức reading (${t.pair}) does not carry the J2:604 notice required by MDC-P2SETS/1 S8 (${J2_604_DECISION}): "the J2:604 notice (必然絕祀, verbatim, attributed) on every Tử Tức reading, conditions UNRESOLVED, never excluding or dropped". servedPublicContent.relationNoticeVi ends with the J2:601 section notice and contains no rendering of J2:604; no other served field renders it either.`,
  requirement:{
   contract:{path:DECISION_FILES[0],row:'S8',text:'| S8 | `P2-J2-604` | H5-A modified: the J2:604 notice (必然絕祀, verbatim, attributed) on every Tử Tức reading, conditions UNRESOLVED, never excluding or dropped; luminary arms only for tu_tuc:thai_am and tu_tuc:thai_duong. |'},
   recommendation:{path:DECISION_FILES[3],section:'H5: J2:604 (H5-A, modified)'},
   adoption:{path:DECISION_FILES[1],decisionKey:J2_604_DECISION,note:'AI-delegated domain decision listed in the AUTHORITY_V2 genesis contracts (P2-J2-604).'},
   publicTextRule:'Public Vietnamese text has no Han characters (STAR_KNOWLEDGE_V2, route leak scan). The released compliant Tử Tức readings render 必然絕祀 in Vietnamese ("tất yếu tuyệt tự", with 必然 named as "tất nhiên, tức tất yếu") and keep the 必然 / 恐 contrast.'},
  evidence:{
   decisionFileSha256:Object.fromEntries(DECISION_FILES.map(p=>[p,sha(lf(p))])),
   j2_604:{locator:'J2:604',path:J2,lfLineSha256:sha(line(604)),original:line(604)},
   compliantPeers:COMPLIANT.map(u=>{const c=served.get(tokenOf(u));return {unitId:u,contentDigest:c.contentDigest,carriesGenericForm:c.publicContent.relationNoticeVi.includes(J2_604_NOTICE.text),carriesPredicate1:c.publicContent.relationNoticeVi.includes(J2_604_NOTICE.required)};}),
   genericFormAsReleased:J2_604_NOTICE.text,
   releasedOrigin:'docs/engineering/release-preparation/tu-tuc-batch1-cohort/RELEASE_RECORD.md (pre-adoption batch 1; basis OD-H5-SCOPE-01 T-D, J2:601 only)',
   recordLineageSourceIds:r.definition.lineage.sourceRefs.map(s=>s.id),
   recordedLedgerDecisions:decisions,
   tuTucRecordsInArtifact:tuTucReleased},
  sourceSection:{source:'Tử Vi Đẩu Số Toàn Thư, quyển 2 (J2), iztro transcription, section 子女宮',lines:SECTION},
  projectRules:['Preserve classical meaning and polarity, favourable and adverse; never hide, weaken or drop a kin or fertility reading (OD-INTERP-02).',
   'Never make a certain fertility prediction; classical statements are framed as the book\'s words.',
   'Encode only conditions the source supports; unsupported conditions stay UNRESOLVED.',
   'A relation disclosure must not quote an unreleased peer clause (policy section 7).',
   'Internal rights, review, release or authentication status is never served to readers.'],
  reportInstructions:{
   writeTo:qaFindingReportPath(starId,base),
   schema:V3_QA_FINDING_SCHEMA,
   requiredKeys:['schema','libraryId','unitId','starId','reviewedDigest','bundleSha256','allegedDefect','verdict','findings','recommendedFix','fixNeedsConditionChange','reviewer','reviewedAt'],
   verdicts:['defect_confirmed','not_confirmed'],
   findingKeys:['defect','evidence','severity','servingUnsafe'],
   reviewer:'{kind:"ai-agent", provider:"anthropic", model:"claude-opus-5-5" or "claude-fable-5-1", agentId:<your own agent id>}; a fresh agent that did not author this bundle or the correction',
   bundleSha256:'sha256 of this bundle file bytes with LF line endings (manifest.json lists it)',
   reviewedAt:'actual ISO-8601 UTC time of the review, not a placeholder and not in the future'}};
 const qaText=ser(bundle);
 out.qa[file]=qaText;
 out.preview[file]=ser({purpose:'Planning preview only. NOT a b3.ai-review-bundle/1. After the revision lands, generate the canonical bundle with: node scripts/release/prepare-ai-review.mjs --library v3 --star '+starId,
  unitId:t.unitId,starId,baseDigest:base,proposedDigest:next.contentDigest,proposedEditorialVersion:next.editorialVersion,changedFields:['relationNoticeVi'],
  appendedText:J2_604_NOTICE.text,proposedPublicContent:pc});
 out.revisions.push(rev);
 out.manifest.push({unitId:t.unitId,starId,findingId:t.findingId,baseDigest:base,proposedDigest:next.contentDigest,qaReportPath:qaFindingReportPath(starId,base),
  qaBundle:`docs/engineering/release-preparation/j2-604-tu-tuc-correction/bundles/qa/${file}.qa-bundle.json`,qaBundleSha256:sha(qaText)});
}
const files={'proposed/REVISIONS-NEXT.json':`${JSON.stringify({schema:V3_REVISIONS_SCHEMA,libraryId:V3_LIBRARY.libraryId,policy:RELEASE_POLICY,revisions:out.revisions},null,2)}\n`,
 'manifest.json':ser({schema:'b3.j2-604-correction-manifest/1',status:'PREPARED_NOT_RECORDED',note:'No QA finding, review or approval is recorded. Proposed digests hold only if proposed/REVISIONS-NEXT.json lands byte-for-byte with these finding ids.',records:out.manifest}),
 ...Object.fromEntries(Object.entries(out.qa).map(([f,t])=>[`bundles/qa/${f}.qa-bundle.json`,t])),
 ...Object.fromEntries(Object.entries(out.preview).map(([f,t])=>[`bundles/editorial-preview/${f}.json`,t]))};
const mode=process.argv[2];
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
 if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 const stale=[];
 for(const [rel,text] of Object.entries(files)){const p=path.join(HERE,rel);
  if(mode==='--write'){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,text);}
  else if(!fs.existsSync(p)||fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')!==text)stale.push(rel);}
 if(stale.length){console.error('STALE: '+stale.join(', '));process.exit(1);}
 console.log(JSON.stringify(out.manifest.map(m=>({unitId:m.unitId,findingId:m.findingId,base:m.baseDigest,proposed:m.proposedDigest})),null,1));
}
