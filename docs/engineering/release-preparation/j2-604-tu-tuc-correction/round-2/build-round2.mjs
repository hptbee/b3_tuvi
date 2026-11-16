// Round-2 DRAFT of the J2:604 post-release correction of the five Tử Tức batch-1 records (after editorial round 1, PR #620).
// Writes ONLY files in this folder; records nothing; never touches the artifact, ledger, revisions dir or the #620 folder files.
//   REVISIONS-NEXT.hc.json   path H-C (current rules): sentence maps cite only the bound sourceRefs; the rationale discloses
//                            that J2-604 is not bound.
//   REVISIONS-NEXT.hd.json   H-D-ready (only valid if the owner adopts OD-REL-HD-01 option A or B and #619-style code lands):
//                            adds addedSourceRefs [J2-604] and cites J2-604 for the notice.
//   manifest.json            base and proposed digests for both variants.
// Round-2 text changes (the same in both variants), on top of round 1's appended J2:604 notice:
//   - relationNoticeVi no longer quotes or counts an unreleased peer clause (none of the four peer pair readings is released)
//     and no longer claims the peer is "presented by the selected star";
//   - cu_mon detailVi discloses J2:617 有吉星同二人, which the definition does not encode.
// The digests hold only with finding ids V3-QA-05..09 (as recorded on #620) and these exact rationales.
//   node docs/engineering/release-preparation/j2-604-tu-tuc-correction/round-2/build-round2.mjs --write | --check
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ROOT=fileURLToPath(new URL('../../../../../',import.meta.url));
const HERE=fileURLToPath(new URL('./',import.meta.url));
const imp=p=>import(pathToFileURL(path.join(ROOT,p)).href);
const {readV3Inputs,V3_LIBRARY}=await imp('backend/scripts/buildV3Release.mjs');
const {tokenOf,recordOf,validEditorial,validPublicContent,digestOf,rightsWordingIn,servedTexts,EDITORIAL_FIELDS}=await imp('backend/src/knowledge/v3Release/v3Content.js');
const {SECTION_SCOPE_NOTICES,sectionNoticeProblem,J2_604_NOTICE,J2_604_DECISION}=await imp('backend/src/knowledge/v3Release/sectionScopeNotices.js');
const {V3_POST_RELEASE_KIND,V3_REVISIONS_SCHEMA,qaFindingReportPath}=await imp('backend/src/knowledge/v3Release/v3Revisions.js');
const {RELEASE_POLICY}=await imp('backend/src/knowledge/stars/aiReleasePolicy.js');

const lf=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const ser=v=>`${JSON.stringify(v,null,1)}\n`;
const HAN=/[⺀-⿟々〇〡-〩㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}]/u;
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const ARTIFACT='backend/src/knowledge/v3Release/v3-release.v1.json';
const L601=SECTION_SCOPE_NOTICES.tu_tuc.text,L604=J2_604_NOTICE.text;
const NEVER_NET='Mỗi câu là lời luận riêng của mục ấy và không được gộp hay cộng trừ với nhau.';

// old: the released relationNoticeVi text before the J2:601 notice (asserted); next: the round-2 replacement.
const TARGETS=Object.freeze([
 {unitId:'P2:vu_khuc:tu_tuc:1',findingId:'V3-QA-05',pair:'Vu Khuc + Tham Lang',peer:'P2:tham_lang:tu_tuc (with vu_khuc)',base:'272899f654a6cc93a137b576d6754fb7de8a92653234b362d4f064a51b0c433d',
  old:'Mục Tham Lang trong phần Tử Tức luận cùng cặp sao này là “Vũ Khúc đồng tam nhân, tiên nan hậu dị” (ba con, trước khó sau dễ), khác với câu trên; hai câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau. Mục Tham Lang cũng mở đầu bằng câu “miếu vượng nhị nhân, tảo hữu hình khắc” (sớm có hình khắc), gắn với độ sáng của sao.',
  next:`Mục Tham Lang trong phần Tử Tức cũng có câu riêng về cặp sao này, với cách nói khác. Mục Tham Lang còn có những lời luận riêng của mục ấy, kể cả lời luận bất lợi; thẻ này không trình bày các lời luận ấy. ${NEVER_NET}`,
  peerNote:'For Vu Khuc it also states outright that the Tham Lang entry carries its own readings, adverse ones included, which this card does not present (no content or count is shown).'},
 {unitId:'P2:liem_trinh:tu_tuc:1',findingId:'V3-QA-06',pair:'Liem Trinh + Thien Phu',peer:'P2:thien_phu:tu_tuc (with liem_trinh)',base:'b197e47257aba73bf5944b77a8e7b9484e7cfe5d2779316b40c0af4fbd4cca7c',
  old:'Mục Thiên Phủ trong phần Tử Tức luận cùng cặp sao này là “Liêm Trinh đồng tam nhân”, cùng số con; mỗi câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau.',
  next:`Mục Thiên Phủ trong phần Tử Tức cũng có câu riêng về cặp sao này. ${NEVER_NET}`},
 {unitId:'P2:thien_phu:tu_tuc:1',findingId:'V3-QA-07',pair:'Thien Phu + Vu Khuc',peer:null,base:'a760081b9a2811321fc7d6bf7c506b26355e6ea27aa1abf299906df69414932a',
  old:'Mục Vũ Khúc trong phần Tử Tức không có câu riêng về Thiên Phủ.',next:'Mục Vũ Khúc trong phần Tử Tức không có câu riêng về Thiên Phủ.'},
 {unitId:'P2:cu_mon:tu_tuc:1',findingId:'V3-QA-08',pair:'Cu Mon + Thien Co',peer:'P2:thien_co:tu_tuc (with cu_mon)',base:'bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289',
  old:'Mục Thiên Cơ trong phần Tử Tức luận cùng cặp sao này là “Cự Môn nhất nhân”, cùng số con; mỗi câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau.',
  next:`Mục Thiên Cơ trong phần Tử Tức cũng có câu riêng về cặp sao này. ${NEVER_NET}`,
  detail:{old:'Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.',
   next:'Ngay sau câu ấy, mục Cự Môn ghi “hữu cát tinh đồng nhị nhân” (có cát tinh cùng cung thì hai con). Sách không nói rõ vế này chỉ nói về cặp Cự Môn, Thiên Cơ hay nói chung cho Cự Môn, và lời luận này chưa xét vế ấy; theo cách đọc gắn vế ấy với cặp sao này, khi có cát tinh ở cung Tử Tức thì con số theo sách là hai. Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.'}},
 {unitId:'P2:thien_luong:tu_tuc:1',findingId:'V3-QA-09',pair:'Thien Luong + Thien Co',peer:'P2:thien_co:tu_tuc (with thien_luong)',base:'1fd1fc71bd42089adfe48656e14b9879101144159e1feaf5dc4697b68f2d6bc9',
  old:'Mục Thiên Cơ trong phần Tử Tức có câu “Thiên Lương đồng tại Dần cung… tại Thân cung…”, nhưng Thiên Cơ và Thiên Lương chỉ đồng cung ở Thìn hoặc Tuất, nên câu ấy không đối ứng được với cặp sao này; điểm này được nêu để minh bạch, không được hòa giải.',
  next:'Mục Thiên Cơ trong phần Tử Tức có câu riêng về Thiên Lương đồng cung ở Dần và ở Thân, nhưng Thiên Cơ và Thiên Lương chỉ đồng cung ở Thìn hoặc Tuất, nên câu ấy không đối ứng được với cặp sao này; điểm này được nêu để minh bạch, không được hòa giải.'}]);
// Round 4 (after editorial round 3 on #638): exact substring replacements, each must match once.
const HOA_LINH={old:'Văn Khúc, Kình Dương, Đà La, Hỏa Tinh và Linh Tinh trong cùng phần Tử Tức',next:'Văn Khúc, Kình Dương và Đà La trong cùng phần Tử Tức'};
const R4={
 'P2:liem_trinh:tu_tuc:1':[['exclusionVi',' Mục Thiên Phủ cũng ghi gặp các sao này thì “chỉ tam nhân”.','']],
 'P2:thien_phu:tu_tuc:1':[['exclusionVi','“gia Dương Đà Hỏa Linh Không Kiếp chỉ tam nhân”;','“gia Dương Đà Hỏa Linh Không Kiếp chỉ tam nhân” (chỉ còn ba con);']],
 'P2:cu_mon:tu_tuc:1':[['detailVi','“nhập miếu nhị nhập, tiên nan hậu dị”','“nhập miếu nhị nhập, tiên nan hậu dị” (bản chép ghi “nhị nhập”, nhiều khả năng là “nhị nhân”, tức hai con; trước khó sau dễ)']]};
const R4_NOTE={
 'P2:liem_trinh:tu_tuc:1':'exclusionVi no longer quotes the unreleased Thien Phu peer clause (J2:613 止三人).',
 'P2:thien_phu:tu_tuc:1':'exclusionVi glosses this entry\'s own J2:613 止三人 ("chi con ba con").',
 'P2:cu_mon:tu_tuc:1':'detailVi glosses 二入 in J2:617 as a likely copy slip for 二人 (two children).'};
// Deferred after editorial round 4 (#638): cu_mon was rejected (MEDIUM: J2:617 有吉星同二人 makes the count conditional on an
// undefined 吉星 set with no UNRESOLVED arm, a definition gap a text revision cannot fix). It is left out of the revision file;
// its released base stays on main with its J2_604_PENDING_CORRECTION exemption, and its QA report stays committed, unlisted.
const DEFERRED=new Set(['P2:cu_mon:tu_tuc:1']);
const GENERIC_PEERS=['P2:thien_tuong:tu_tuc:1','P2:that_sat:tu_tuc:1','P2:that_sat:tu_tuc:2','P2:pha_quan:tu_tuc:1','P2:pha_quan:tu_tuc:2','P2:tu_vi:tu_tuc:1'];
const fail=m=>{throw Error(m);};

const inputs=readV3Inputs(V3_LIBRARY,ROOT);
if(inputs.revisionProblem)fail(inputs.revisionProblem);
const base=new Map(inputs.derivation.packet.records.map(r=>[r.starId,r]));
const current=JSON.parse(inputs.packet).records;
const served=new Map(JSON.parse(lf(ARTIFACT)).candidates.map(c=>[c.candidateId,c]));
for(const u of GENERIC_PEERS){const c=served.get(tokenOf(u));if(c?.publication!=='released'||!c.publicContent.relationNoticeVi.includes(L604))fail(`${u} is not a released carrier of the generic notice`);}
// "No peer pair reading is released": the only released Tử Tức units are the twelve on main; none is a listed peer.
const releasedTuTuc=current.filter(r=>r.publicContent.palace==='tu_tuc'&&served.get(r.starId)?.publication==='released')
 .map(r=>`${r.publicContent.starId}+${r.publicContent.cohostStarIds.join('+')}`);
for(const p of ['thien_phu+liem_trinh','thien_co+cu_mon','tham_lang+vu_khuc','thien_co+thien_luong'])if(releasedTuTuc.includes(p))fail(`peer ${p} is released: the round-2 rewording is unnecessary`);
const j2=lf(J2),lines=j2.split('\n'),line604=lines[603],sha604=sha(line604);
if(sha604!=='fc3af239638eb0a3fd0b7d0ca7734b432325b2cf95fc7c0e88f425e31c81b12d')fail('J2:604 line bytes changed');
if(!lines[622].startsWith('左輔')||!lines[626].startsWith('祿存')||!lines[620].startsWith('七殺')||!lines[624].startsWith('文昌'))fail('J2:621/623/625/627 starts changed');
if(!lines[616].includes('有吉星同二人'))fail('J2:617 changed');
const ref604={id:'J2-604',path:J2,startLine:604,endLine:604,sha256:sha604,fullFileSha256:sha(j2),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:line604,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'};

const rationale=(t,b,hd)=>[
 `Post-release correction (AI-QA-POST-RELEASE-01), finding ${t.findingId}: a fresh independent QA review of the approved base digest ${b.slice(0,12)} (report ${qaFindingReportPath(tokenOf(t.unitId),b)}, committed with this correction; first proposed on PR #620) confirmed that no served field renders J2:604.`,
 `DECISION-RECORD:P2-SETS statement S8 (${J2_604_DECISION}, H5-A modified; AI-delegated decision record P2-SETS.ai-delegated.v2, listed in the AUTHORITY_V2 genesis) requires the attributed J2:604 notice on every Tu Tuc reading, conditions UNRESOLVED, never excluding or dropped.`,
 `(1) relationNoticeVi: the generic J2:604 notice (sectionScopeNotices.js J2_604_NOTICE.text, byte-identical to the released Thien Tuong :1, That Sat :1 and :2, Pha Quan :1 and :2 and Tu Vi :1 Tu Tuc texts, no Han characters, the 必然 / 恐 contrast kept) is appended after the J2:601 notice. Its luminary sentence reports the book's words only; S8 attaches the arms only to tu_tuc:thai_am and tu_tuc:thai_duong, and neither luminary is host or co-host of ${t.pair}.`,
 t.peer?`(2) Editorial round 1 (PR #620, branch release/j2-604-correction-hc @ b2863036, evidence only): the peer pair reading ${t.peer} is not released, so relationNoticeVi no longer quotes, glosses or counts the peer clause and no longer says it is presented by the selected star (policy section 7); it states only that the peer entry has its own clause and that the two are never netted.${t.peerNote?' '+t.peerNote:''}`:'(2) relationNoticeVi otherwise unchanged.',
 t.detail?'(3) detailVi now discloses J2:617 有吉星同二人, which follows the Thien Co pair clause in the Cu Mon entry and is not encoded by the definition: its scope (the pair or the entry) is not stated by the book and it is not evaluated; under the pair reading the book gives two children when auspicious stars are present. A text revision cannot encode it.':'',
 hd?`Source: J2:604 is added as a revision-level source (addedSourceRefs, H-D, under OD-REL-HD-01) and cited for relationNoticeVi; LF line sha256 ${sha604}.`
   :`Source: J2:604 (${J2}, line 604), LF line sha256 ${sha604}. Disclosed weaker lineage: J2-604 is not in this record's bound source map (definition.lineage.sourceRefs) and a text revision may cite only bound refs, so the sentence maps keep their existing sourceIds; the J2:604 sentence is traced only through its public attribution and this rationale.`,
 `(4) Editorial round 3 (PR #638): exclusionVi no longer says that the adverse sentences of Hoa Tinh and Linh Tinh in the Tu Tuc section fall under the six-malefic case; their entries (J2:629 火星, J2:630 鈴星) are not among this record's bound or added sources.${R4_NOTE[t.unitId]?' '+R4_NOTE[t.unitId]:''}`,
 'Known, not fixable here: the frozen definition labels the Ta Phu arm J2:621 and the Loc Ton arm J2:625 in its internal rule text; the correct lines are J2:623 and J2:627. No governed path changes the definition of a released record, and the public text names those entries by star, not by line.',
 'Paragraphs, conditionVi, cautionVi, attributionVi and sourceDisclosureVi are unchanged'+(t.detail?'':', and so is detailVi')+'. Encoded conditions, exclusions and polarity are unchanged.'].filter(Boolean).join(' ');

const variants={hc:[],hd:[]},manifest=[];
for(const t of TARGETS){
 const starId=tokenOf(t.unitId),r=base.get(starId)??fail(`${t.unitId} missing`);
 if(r.contentDigest!==t.base)fail(`${t.unitId}: base digest changed`);
 const cur=current.find(x=>x.starId===starId);if(cur.contentDigest!==t.base&&cur.editorialDefinition.revision?.motivatedBy?.findingId!==t.findingId)fail(`${t.unitId}: revised by something other than this correction`);
 if(r.definition.lineage.sourceRefs.some(s=>s.id==='J2-604'))fail(`${t.unitId} cites J2-604`);
 const ed=r.editorialDefinition;
 if(ed.editorial.relationNoticeVi!==`${t.old} ${L601}`)fail(`${t.unitId}: released relationNoticeVi is not "<old> <J2:601 notice>"`);
 const editorial={...ed.editorial,relationNoticeVi:`${t.next} ${L601} ${L604}`};
 if(t.detail){if(!ed.editorial.detailVi.endsWith(t.detail.old))fail(`${t.unitId}: detailVi tail changed`);editorial.detailVi=ed.editorial.detailVi.slice(0,-t.detail.old.length)+t.detail.next;}
 const once=(f,a,b)=>{if(editorial[f].split(a).length!==2)fail(`${t.unitId}: ${f} does not contain the round-4 text exactly once`);editorial[f]=editorial[f].replace(a,b);};
 once('exclusionVi',HOA_LINH.old,HOA_LINH.next);
 for(const [f,a,b] of R4[t.unitId]??[])once(f,a,b);
 const row={unitId:t.unitId,starId,findingId:t.findingId,baseDigest:t.base};
 for(const hd of [false,true]){
  const sentenceMap=ed.sentenceMap.map(m=>({field:m.field,sha256:digestOf(editorial[m.field]),sourceIds:hd&&m.field==='relationNoticeVi'?[...m.sourceIds,'J2-604']:[...m.sourceIds]}));
  const motivatedBy={kind:V3_POST_RELEASE_KIND,findingId:t.findingId},why=rationale(t,t.base,hd);
  const rev={starId,baseDigest:t.base,revision:1,motivatedBy,editorial,sentenceMap,...(hd?{addedSourceRefs:[ref604]}:{}),rationale:why};
  const next=recordOf(r.definition,{candidateVersion:`${ed.candidateVersion}+r1`,editorial,sentenceMap,revision:{revision:1,baseDigest:t.base,motivatedBy,rationale:why,...(hd?{addedSourceRefs:[ref604]}:{})}});
  const pc=next.publicContent;
  const problems=[!validEditorial(editorial)&&'EDITORIAL_SHAPE',!validPublicContent(pc,t.unitId)&&'PUBLIC_CONTENT',sectionNoticeProblem(pc),!pc.relationNoticeVi.includes(J2_604_NOTICE.required)&&'J2_604',
   rightsWordingIn(pc)&&'RIGHTS_WORDING',servedTexts(pc).some(s=>HAN.test(s??''))&&'HAN_IN_PUBLIC_TEXT',
   !sentenceMap.every(m=>m.sourceIds.every(id=>r.definition.lineage.sourceRefs.some(s=>s.id===id)||(hd&&id==='J2-604')))&&'SENTENCE_MAP_REFS'].filter(Boolean);
  if(problems.length)fail(`${t.unitId}: ${problems.join(', ')}`);
  if(!DEFERRED.has(t.unitId))variants[hd?'hd':'hc'].push(rev);row[hd?'proposedDigestHD':'proposedDigestHC']=next.contentDigest;
 }
 manifest.push(DEFERRED.has(t.unitId)?{...row,deferred:'rejected in editorial round 4: definition gap (J2:617 吉星 UNRESOLVED arm); not in the revision file'}:row);
}
const file=revs=>`${JSON.stringify({schema:V3_REVISIONS_SCHEMA,libraryId:V3_LIBRARY.libraryId,policy:RELEASE_POLICY,revisions:revs},null,2)}\n`;
const files={'REVISIONS-NEXT.hc.json':file(variants.hc),'REVISIONS-NEXT.hd.json':file(variants.hd),
 'manifest.json':ser({schema:'b3.j2-604-correction-round2-manifest/1',status:'DRAFT_NOT_RECORDED',note:'Nothing is recorded. The five records stay released at their base digests on main. The H-D variant is valid only after an owner decision on OD-REL-HD-01 (option A or B) and its code change.',j2_604:{path:J2,line:604,lfLineSha256:sha604},records:manifest})};
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 const stale=[];
 for(const [rel,text] of Object.entries(files)){const p=path.join(HERE,rel);
  if(mode==='--write')fs.writeFileSync(p,text);else if(!fs.existsSync(p)||fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')!==text)stale.push(rel);}
 if(stale.length){console.error('STALE: '+stale.join(', '));process.exit(1);}
 console.log(JSON.stringify(manifest,null,1));
}
