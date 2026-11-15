// Author-side preparation of the J2:604 post-release correction of the five pre-adoption Tử Tức batch-1 records
// (MDC-P2SETS/1 S8, P2-J2-604). It writes ONLY files in this folder:
//   proposed/REVISIONS-NEXT.json               the b3.v3-editorial-revisions/1 file, landed as the next revisions/REVISIONS-<n>.json
//                                              only after the fresh QA findings are recorded
//   bundles/editorial-preview/<unit>.json      the new publicContent and digest, for planning the fresh review
//   manifest.json                              old and new digests, QA bundle (and, once committed, report) sha256s, finding ids
// bundles/qa/*.qa-bundle.json are never rewritten here; when a committed QA report exists, its bundleSha256 must match those
// bytes. This builder records no QA finding, review or approval, and never touches the
// release artifact, ledger or revisions dir. findingId, rationale and addedSourceRefs are part of editorialVersion, so of the
// content digest. The base records are read from the pre-revision packet, so the build is stable before and after landing.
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
const {sectionNoticeProblem,j2_604NoticeProblem,J2_604_NOTICE,J2_604_DECISION}=await imp('backend/src/knowledge/v3Release/sectionScopeNotices.js');
const {RECORDED_V3_QA_FINDINGS,V3_POST_RELEASE_KIND,V3_REVISIONS_SCHEMA,qaFindingReportPath,J2_REF_KEYS}=await imp('backend/src/knowledge/v3Release/v3Revisions.js');
const {RELEASE_POLICY}=await imp('backend/src/knowledge/stars/aiReleasePolicy.js');
const {L604}=await imp('docs/engineering/release-preparation/batch-e-cohorts/build-candidates.mjs');

const lf=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const ser=v=>`${JSON.stringify(v,null,1)}\n`;
const HAN=/[⺀-⿟々〇〡-〩㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}]/u;
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';

export const TARGETS=Object.freeze([
 {unitId:'P2:vu_khuc:tu_tuc:1',findingId:'V3-QA-05',pair:'Vũ Khúc + Tham Lang',base:'272899f654a6cc93a137b576d6754fb7de8a92653234b362d4f064a51b0c433d'},
 {unitId:'P2:liem_trinh:tu_tuc:1',findingId:'V3-QA-06',pair:'Liêm Trinh + Thiên Phủ',base:'b197e47257aba73bf5944b77a8e7b9484e7cfe5d2779316b40c0af4fbd4cca7c'},
 {unitId:'P2:thien_phu:tu_tuc:1',findingId:'V3-QA-07',pair:'Thiên Phủ + Vũ Khúc',base:'a760081b9a2811321fc7d6bf7c506b26355e6ea27aa1abf299906df69414932a'},
 {unitId:'P2:cu_mon:tu_tuc:1',findingId:'V3-QA-08',pair:'Cự Môn + Thiên Cơ',base:'bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289'},
 {unitId:'P2:thien_luong:tu_tuc:1',findingId:'V3-QA-09',pair:'Thiên Lương + Thiên Cơ',base:'1fd1fc71bd42089adfe48656e14b9879101144159e1feaf5dc4697b68f2d6bc9'}]);
const LUMINARIES=['thai_am','thai_duong'];
const fail=m=>{throw Error(m);};
if(J2_604_NOTICE.text!==L604)fail('J2_604_NOTICE.text differs from the released batch E L604 text');
if(HAN.test(J2_604_NOTICE.text))fail('J2:604 notice carries Han characters');

const inputs=readV3Inputs(V3_LIBRARY,ROOT);
if(inputs.revisionProblem)fail(inputs.revisionProblem);
const baseRecords=new Map(inputs.derivation.packet.records.map(r=>[r.starId,r]));
const ledger=JSON.parse(lf(V3_LIBRARY.paths.aiLedger));
const j2=lf(J2),j2Lines=j2.split('\n');
// J2-604 in the exact shape (and key order) of the records' own J2 refs.
const ref604=Object.fromEntries(J2_REF_KEYS.map(k=>[k,{id:'J2-604',path:J2,startLine:604,endLine:604,sha256:sha(j2Lines[603]),fullFileSha256:sha(j2),
 hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:j2Lines[603],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}[k]]));

const rationale=(t,base)=>`Post-release correction (AI-QA-POST-RELEASE-01), finding ${t.findingId}: an independent QA review of the approved and released base digest ${base.slice(0,12)} confirmed that relationNoticeVi lacks the J2:604 notice. MDC-P2SETS/1 S8 (${J2_604_DECISION}, H5-A modified; decision record DECISION-RECORD:P2-SETS, P2-SETS.ai-delegated.v2, active through AUTHORITY_V2) requires that notice on every Tu Tuc reading: attributed, the 必然 / 恐 strength contrast kept, conditions UNRESOLVED, never excluding or dropped. This record was released in the pre-adoption Tu Tuc batch-1 cohort, before S8, with only the J2:601 notice. Fix: relationNoticeVi only. The generic J2:604 notice (sectionScopeNotices.js J2_604_NOTICE.text) is appended after the J2:601 notice. It is byte-identical to the released Thien Tuong, That Sat, Pha Quan and Tu Vi Tu Tuc texts and has no Han characters. Its luminary sentence only reports what the book says. It is not attached as an applicable arm: S8 attaches the arms only to tu_tuc:thai_am and tu_tuc:thai_duong, and neither luminary is host or co-host of ${t.pair}. The frozen batch-1 definition does not cite J2:604, so J2-604 is added as a revision-level source (addedSourceRefs, H-D; named in the finding report) and cited in the relationNoticeVi sentence map. The decision record is named here only. Paragraphs, conditionVi, exclusionVi, cautionVi, detailVi, attributionVi and sourceDisclosureVi are unchanged. Encoded conditions, exclusions and polarity are unchanged.`;

const out={preview:{},revisions:[],manifest:[]};
for(const t of TARGETS){
 const starId=tokenOf(t.unitId),r=baseRecords.get(starId)??fail(`${t.unitId} missing`);
 const base=r.contentDigest;
 if(base!==t.base)fail(`${t.unitId}: base digest ${base} is not ${t.base}`);
 if(r.editorialDefinition.revision||r.editorialDefinition.servedUnder)fail(`${t.unitId}: unexpected prior revision or servedUnder`);
 if(r.publicContent.relationNoticeVi.includes(J2_604_NOTICE.required))fail(`${t.unitId} already carries the notice`);
 if(r.definition.lineage.sourceRefs.some(s=>s.id===ref604.id))fail(`${t.unitId} already cites J2-604`);
 const own=r.definition.lineage.sourceRefs.filter(s=>/^J2-\d+$/.test(s.id));
 if(own.some(s=>s.path!==ref604.path||s.fullFileSha256!==ref604.fullFileSha256||JSON.stringify(Object.keys(s))!==JSON.stringify(J2_REF_KEYS)))fail(`${t.unitId}: J2 ref shape differs`);
 const decisions=ledger.entries.find(e=>e.starId===starId)?.aiVerification??[];
 if(!decisions.some(d=>d.reviewedDigest===base&&d.decision==='approved'))fail(`${t.unitId}: no recorded approval of the base digest`);
 if([r.publicContent.starId,...r.publicContent.cohostStarIds].some(s=>LUMINARIES.includes(s)))fail(`${t.unitId}: a luminary arm would apply; the generic form is not enough`);
 // The QA report is optional here: the fresh per-bundle QA reviews are still pending. When a committed report exists it must
 // confirm the defect, name J2:604 and bind the frozen bundle bytes; a recorded finding must bind that report.
 const reportPath=qaFindingReportPath(starId,base),reportText=fs.existsSync(path.join(ROOT,reportPath))?lf(reportPath):null,report=reportText===null?null:JSON.parse(reportText);
 const file=t.unitId.replaceAll(':','_'),qaBundle=`docs/engineering/release-preparation/j2-604-tu-tuc-correction/bundles/qa/${file}.qa-bundle.json`;
 const qaBundleSha256=sha(lf(qaBundle));
 if(report&&(report.verdict!=='defect_confirmed'||report.reviewedDigest!==base||!/J2[:-]604(?![0-9])/u.test(reportText)))fail(`${t.unitId}: QA report does not confirm the J2:604 defect`);
 if(report&&report.bundleSha256!==qaBundleSha256)fail(`${t.unitId}: frozen QA bundle bytes differ from the report's bundleSha256`);
 const finding=RECORDED_V3_QA_FINDINGS[t.findingId];
 if(finding&&(finding.starId!==starId||finding.reviewedDigest!==base||reportText===null||finding.reportSha256!==sha(reportText)))fail(`${t.findingId} is recorded for another record, digest or report`);
 const ed=r.editorialDefinition;
 const editorial={...ed.editorial,relationNoticeVi:`${ed.editorial.relationNoticeVi} ${J2_604_NOTICE.text}`};
 const sentenceMap=ed.sentenceMap.map(m=>({field:m.field,sha256:digestOf(editorial[m.field]),sourceIds:m.field==='relationNoticeVi'?[...m.sourceIds,ref604.id]:[...m.sourceIds]}));
 const motivatedBy={kind:V3_POST_RELEASE_KIND,findingId:t.findingId};
 const rev={starId,baseDigest:base,revision:1,motivatedBy,editorial,sentenceMap,addedSourceRefs:[ref604],rationale:rationale(t,base)};
 // The same construction applyV3Revisions uses.
 const next=recordOf(r.definition,{candidateVersion:`${ed.candidateVersion}+r1`,editorial,sentenceMap,revision:{revision:1,baseDigest:base,motivatedBy,rationale:rev.rationale,addedSourceRefs:[ref604]}});
 const pc=next.publicContent;
 const problems=[!validEditorial(editorial)&&'EDITORIAL_SHAPE',!validPublicContent(pc,t.unitId)&&'PUBLIC_CONTENT',sectionNoticeProblem(pc),j2_604NoticeProblem(next),
  rightsWordingIn(pc)&&'RIGHTS_WORDING',servedTexts(pc).some(s=>HAN.test(s??''))&&'HAN_IN_PUBLIC_TEXT',sentenceMap.length!==EDITORIAL_FIELDS.length&&'SENTENCE_MAP',
  EDITORIAL_FIELDS.filter(k=>k!=='relationNoticeVi').some(k=>JSON.stringify(editorial[k])!==JSON.stringify(ed.editorial[k]))&&'OTHER_FIELD_CHANGED'].filter(Boolean);
 if(problems.length)fail(`${t.unitId}: ${problems.join(', ')}`);
 out.preview[file]=ser({purpose:'Planning preview only. NOT a b3.ai-review-bundle/1. The canonical bundle is generated with: node scripts/release/prepare-ai-review.mjs --library v3 --star '+starId,
  unitId:t.unitId,starId,baseDigest:base,proposedDigest:next.contentDigest,proposedEditorialVersion:next.editorialVersion,changedFields:['relationNoticeVi'],
  addedSourceRefs:[ref604.id],appendedText:J2_604_NOTICE.text,proposedPublicContent:pc});
 out.revisions.push(rev);
 out.manifest.push({unitId:t.unitId,starId,findingId:t.findingId,baseDigest:base,proposedDigest:next.contentDigest,qaReportPath:reportPath,qaReportSha256:reportText===null?null:sha(reportText),qaBundle,qaBundleSha256});
}
const files={'proposed/REVISIONS-NEXT.json':`${JSON.stringify({schema:V3_REVISIONS_SCHEMA,libraryId:V3_LIBRARY.libraryId,policy:RELEASE_POLICY,revisions:out.revisions},null,2)}\n`,
 'manifest.json':ser({schema:'b3.j2-604-correction-manifest/2',status:'REVISION_PREPARED_QA_PENDING',note:'No QA finding, editorial review or approval is recorded here. The fresh per-bundle QA reviews are pending; the revision lands only after their findings are recorded. The new digests are WITHHELD until their own fresh editorial reviews are recorded.',records:out.manifest}),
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
