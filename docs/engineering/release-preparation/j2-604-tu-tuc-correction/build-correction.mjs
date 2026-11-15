// Author-side preparation of the J2:604 post-release correction (path H-C) of the five pre-adoption Tử Tức batch-1 records
// (MDC-P2SETS/1 S8, P2-J2-604). It writes ONLY files in this folder:
//   proposed/REVISIONS-NEXT.json               the b3.v3-editorial-revisions/1 file, landed byte-for-byte as the next
//                                              revisions/REVISIONS-<n>.json
//   bundles/editorial-preview/<unit>.json      the new publicContent and digest, for planning the fresh editorial review
//   manifest.json                              old and new digests, QA bundle and report sha256s, finding ids
// bundles/qa/*.qa-bundle.json are FROZEN evidence: the committed fresh QA reports bind their bytes (bundleSha256). This builder
// never rewrites them; it verifies them against the reports. It records no QA finding, review or approval, and never touches
// the release artifact, ledger or revisions dir. findingId and rationale are part of editorialVersion, so of the content
// digest. The base records are read from the pre-revision packet, so the build is stable before and after landing.
// H-C: the sentence maps cite only the records' bound sourceRefs (J2-604 is not among them); the rationale discloses this.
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
const {RECORDED_V3_QA_FINDINGS,V3_POST_RELEASE_KIND,V3_REVISIONS_SCHEMA,qaFindingReportPath}=await imp('backend/src/knowledge/v3Release/v3Revisions.js');
const {RELEASE_POLICY}=await imp('backend/src/knowledge/stars/aiReleasePolicy.js');
const {L604}=await imp('docs/engineering/release-preparation/batch-e-cohorts/build-candidates.mjs');

const lf=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const ser=v=>`${JSON.stringify(v,null,1)}\n`;
const HAN=/[⺀-⿟々〇〡-〩㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}]/u;
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const ARTIFACT='backend/src/knowledge/v3Release/v3-release.v1.json';

export const TARGETS=Object.freeze([
 {unitId:'P2:vu_khuc:tu_tuc:1',findingId:'V3-QA-05',pair:'Vu Khuc + Tham Lang',base:'272899f654a6cc93a137b576d6754fb7de8a92653234b362d4f064a51b0c433d'},
 {unitId:'P2:liem_trinh:tu_tuc:1',findingId:'V3-QA-06',pair:'Liem Trinh + Thien Phu',base:'b197e47257aba73bf5944b77a8e7b9484e7cfe5d2779316b40c0af4fbd4cca7c'},
 {unitId:'P2:thien_phu:tu_tuc:1',findingId:'V3-QA-07',pair:'Thien Phu + Vu Khuc',base:'a760081b9a2811321fc7d6bf7c506b26355e6ea27aa1abf299906df69414932a'},
 {unitId:'P2:cu_mon:tu_tuc:1',findingId:'V3-QA-08',pair:'Cu Mon + Thien Co',base:'bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289'},
 {unitId:'P2:thien_luong:tu_tuc:1',findingId:'V3-QA-09',pair:'Thien Luong + Thien Co',base:'1fd1fc71bd42089adfe48656e14b9879101144159e1feaf5dc4697b68f2d6bc9'}]);
// The released Tử Tức readings that carry the generic notice (named in the rationale, so verified here).
const GENERIC_PEERS=['P2:thien_tuong:tu_tuc:1','P2:that_sat:tu_tuc:1','P2:that_sat:tu_tuc:2','P2:pha_quan:tu_tuc:1','P2:pha_quan:tu_tuc:2','P2:tu_vi:tu_tuc:1'];
const LUMINARIES=['thai_am','thai_duong'];
const fail=m=>{throw Error(m);};
if(J2_604_NOTICE.text!==L604)fail('J2_604_NOTICE.text differs from the released batch E L604 text');
if(HAN.test(J2_604_NOTICE.text))fail('J2:604 notice carries Han characters');

const inputs=readV3Inputs(V3_LIBRARY,ROOT);
if(inputs.revisionProblem)fail(inputs.revisionProblem);
const baseRecords=new Map(inputs.derivation.packet.records.map(r=>[r.starId,r]));
const served=new Map(JSON.parse(lf(ARTIFACT)).candidates.map(c=>[c.candidateId,c]));
for(const u of GENERIC_PEERS){const c=served.get(tokenOf(u));if(c?.publication!=='released'||!c.publicContent.relationNoticeVi.includes(J2_604_NOTICE.text))fail(`${u} is not a released carrier of the generic notice`);}
const ledger=JSON.parse(lf(V3_LIBRARY.paths.aiLedger));
const j2Lines=lf(J2).split('\n'),line604=j2Lines[603],sha604=sha(line604);
if(sha604!=='fc3af239638eb0a3fd0b7d0ca7734b432325b2cf95fc7c0e88f425e31c81b12d')fail('J2:604 line bytes changed');

const rationale=(t,base,reportPath)=>`Post-release correction (AI-QA-POST-RELEASE-01), finding ${t.findingId}: a fresh independent QA review of the approved base digest ${base.slice(0,12)} (report ${reportPath}) confirmed that no served field renders J2:604. DECISION-RECORD:P2-SETS statement S8 (${J2_604_DECISION}, H5-A modified; AI-delegated decision record P2-SETS.ai-delegated.v2, listed in the AUTHORITY_V2 genesis) requires the attributed J2:604 notice on every Tu Tuc reading, conditions UNRESOLVED, never excluding or dropped. This record was released in the Tu Tuc batch-1 cohort with only the J2:601 notice. Fix: relationNoticeVi only. The generic J2:604 notice (sectionScopeNotices.js J2_604_NOTICE.text) is appended after the J2:601 notice. It is byte-identical to the notice in the released Thien Tuong :1, That Sat :1 and :2, Pha Quan :1 and :2 and Tu Vi :1 Tu Tuc texts, attributes the statement to Tu Vi Dau So Toan Thu, quyen 2, Tu Tuc section, has no Han characters and keeps the 必然 / 恐 contrast. Its luminary sentence reports the book's words only and is not attached as an applicable arm: S8 attaches the arms only to tu_tuc:thai_am and tu_tuc:thai_duong, and neither luminary is host or co-host of ${t.pair}. Source: J2:604 (${J2}, line 604), LF line sha256 ${sha604}. Disclosed weaker lineage: J2-604 is not in this record's bound source map (definition.lineage.sourceRefs), and a text revision may cite only bound refs, so the relationNoticeVi sentence map keeps its existing sourceIds; the J2:604 sentence is traced only through its public attribution and this rationale. The QA report also recommends adding J2-604 to the lineage; no current rule permits that for a released record, and this revision does not do it. Paragraphs, conditionVi, exclusionVi, cautionVi, detailVi, attributionVi and sourceDisclosureVi are unchanged. Encoded conditions, exclusions and polarity are unchanged.`;

const out={preview:{},revisions:[],manifest:[]};
for(const t of TARGETS){
 const starId=tokenOf(t.unitId),r=baseRecords.get(starId)??fail(`${t.unitId} missing`);
 const base=r.contentDigest;
 if(base!==t.base)fail(`${t.unitId}: base digest ${base} is not ${t.base}`);
 if(r.editorialDefinition.revision||r.editorialDefinition.servedUnder)fail(`${t.unitId}: unexpected prior revision or servedUnder`);
 if(r.publicContent.relationNoticeVi.includes(J2_604_NOTICE.required))fail(`${t.unitId} already carries the notice`);
 if(r.definition.lineage.sourceRefs.some(s=>s.id==='J2-604'))fail(`${t.unitId} cites J2-604: the rationale would be false`);
 const decisions=ledger.entries.find(e=>e.starId===starId)?.aiVerification??[];
 if(!decisions.some(d=>d.reviewedDigest===base&&d.decision==='approved'))fail(`${t.unitId}: no recorded approval of the base digest`);
 if([r.publicContent.starId,...r.publicContent.cohostStarIds].some(s=>LUMINARIES.includes(s)))fail(`${t.unitId}: a luminary arm would apply; the generic form is not enough`);
 const reportPath=qaFindingReportPath(starId,base),reportText=lf(reportPath),report=JSON.parse(reportText);
 if(report.verdict!=='defect_confirmed'||report.reviewedDigest!==base||report.starId!==starId||!/J2[:-]604(?![0-9])/u.test(reportText))fail(`${t.unitId}: QA report does not confirm the J2:604 defect`);
 const finding=RECORDED_V3_QA_FINDINGS[t.findingId];
 if(finding&&(finding.starId!==starId||finding.reviewedDigest!==base||finding.reportSha256!==sha(reportText)))fail(`${t.findingId} is recorded for another record, digest or report`);
 const file=t.unitId.replaceAll(':','_'),qaBundle=`docs/engineering/release-preparation/j2-604-tu-tuc-correction/bundles/qa/${file}.qa-bundle.json`;
 const qaBundleSha256=sha(lf(qaBundle));
 if(report.bundleSha256!==qaBundleSha256)fail(`${t.unitId}: frozen QA bundle bytes differ from the report's bundleSha256`);
 const ed=r.editorialDefinition;
 const editorial={...ed.editorial,relationNoticeVi:`${ed.editorial.relationNoticeVi} ${J2_604_NOTICE.text}`};
 const sentenceMap=ed.sentenceMap.map(m=>({field:m.field,sha256:digestOf(editorial[m.field]),sourceIds:[...m.sourceIds]}));
 const motivatedBy={kind:V3_POST_RELEASE_KIND,findingId:t.findingId};
 const rev={starId,baseDigest:base,revision:1,motivatedBy,editorial,sentenceMap,rationale:rationale(t,base,reportPath)};
 // The same construction applyV3Revisions uses.
 const next=recordOf(r.definition,{candidateVersion:`${ed.candidateVersion}+r1`,editorial,sentenceMap,revision:{revision:1,baseDigest:base,motivatedBy,rationale:rev.rationale}});
 const pc=next.publicContent;
 const problems=[!validEditorial(editorial)&&'EDITORIAL_SHAPE',!validPublicContent(pc,t.unitId)&&'PUBLIC_CONTENT',sectionNoticeProblem(pc),j2_604NoticeProblem(next),
  rightsWordingIn(pc)&&'RIGHTS_WORDING',servedTexts(pc).some(s=>HAN.test(s??''))&&'HAN_IN_PUBLIC_TEXT',sentenceMap.length!==EDITORIAL_FIELDS.length&&'SENTENCE_MAP',
  !sentenceMap.every(m=>m.sourceIds.every(id=>r.definition.lineage.sourceRefs.some(s=>s.id===id)))&&'SENTENCE_MAP_REFS',
  EDITORIAL_FIELDS.filter(k=>k!=='relationNoticeVi').some(k=>JSON.stringify(editorial[k])!==JSON.stringify(ed.editorial[k]))&&'OTHER_FIELD_CHANGED'].filter(Boolean);
 if(problems.length)fail(`${t.unitId}: ${problems.join(', ')}`);
 out.preview[file]=ser({purpose:'Planning preview only. NOT a b3.ai-review-bundle/1. The canonical bundle is generated with: node scripts/release/prepare-ai-review.mjs --library v3 --star '+starId,
  unitId:t.unitId,starId,baseDigest:base,proposedDigest:next.contentDigest,proposedEditorialVersion:next.editorialVersion,changedFields:['relationNoticeVi'],
  lineageNote:'J2-604 is not in the bound source map (H-C, disclosed in the rationale).',j2_604:{line:line604,lfLineSha256:sha604},appendedText:J2_604_NOTICE.text,proposedPublicContent:pc});
 out.revisions.push(rev);
 out.manifest.push({unitId:t.unitId,starId,findingId:t.findingId,baseDigest:base,proposedDigest:next.contentDigest,qaReportPath:reportPath,qaReportSha256:sha(reportText),qaBundle,qaBundleSha256});
}
const files={'proposed/REVISIONS-NEXT.json':`${JSON.stringify({schema:V3_REVISIONS_SCHEMA,libraryId:V3_LIBRARY.libraryId,policy:RELEASE_POLICY,revisions:out.revisions},null,2)}\n`,
 'manifest.json':ser({schema:'b3.j2-604-correction-manifest/3',path:'H-C',note:'No editorial review or approval is recorded here. The corrected digests are WITHHELD until their own fresh editorial reviews are recorded.',j2_604:{locator:'J2:604',path:J2,lfLineSha256:sha604},records:out.manifest}),
 ...Object.fromEntries(Object.entries(out.preview).map(([f,t])=>[`bundles/editorial-preview/${f}.json`,t]))};
const mode=process.argv[2];
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
 if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 const stale=[];
 for(const [rel,text] of Object.entries(files)){const p=path.join(HERE,rel);
  if(mode==='--write'){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,text);}
  else if(!fs.existsSync(p)||fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')!==text)stale.push(rel);}
 if(stale.length){console.error('STALE: '+stale.join(', '));process.exit(1);}
 console.log(JSON.stringify(out.manifest.map(m=>({unitId:m.unitId,findingId:m.findingId,base:m.baseDigest,proposed:m.proposedDigest,reportSha256:m.qaReportSha256})),null,1));
}
