// Supporting contextual wave 2: deterministic cell table, source pins, editorial digests and review bundles.
// Research/authoring tool only: no evaluator, registration, review, approval or release. Writes only into this folder.
// Usage: node build.mjs --check | --write
import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {canonicalJson,sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
import {validEditorial,PUBLIC_RIGHTS_WORDING} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {personalPredictionHits} from '../../../../backend/src/knowledge/semantics/personalPrediction.js';

const HERE=dirname(fileURLToPath(import.meta.url)),ROOT=resolve(HERE,'../../../..');
export const DIR='docs/engineering/supporting-campaign/contextual-wave-2';
export const defaultRead=p=>readFileSync(join(ROOT,p),'utf8');
export const serialize=v=>JSON.stringify(v,null,1)+'\n';
const digest=x=>sha256Hex(canonicalJson(x));
const fail=m=>{throw Error(m);};
/** Wave-3 historical V3 snapshot pins preserved unless `--live-v3` is passed so Waves 2–3 never drift when later V3 releases land. */
const WAVE3_SNAPSHOT_WITHHELD_CANDIDATES=new Set(['v3u-UDI6ZGFfbGE6dGF0X2FjaDox','v3u-UDI6aG9hX3Rpbmg6cGh1Y19kdWM6MQ','v3u-UDI6ZGlhX2tpZXA6bWVuaDoy']);
const WAVE3_SNAPSHOT_INPUT_PINS=Object.freeze({
 v3Release:'72b5981e584d967af4d55cd4e4298c3787883459e8d874af038c7b82869b9be5',
 inventory:'1ec85a0079d3b8f40eb5de878dfd476814ef7331b6f547ab75d9b24628a86cfa'
});

/** Pure: builds every generated output from repository text obtained through readText; never writes. */
export function buildOutputs(readText=defaultRead,{liveV3=false}={}){
const read=p=>readText(p).replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));

const CANDIDATES='docs/engineering/supporting-campaign/contextual-wave-2/candidates.authored.json';
const CENSUS='docs/engineering/supporting-campaign/palace-source-index/census.generated.json';
const V3='backend/src/knowledge/v3Release/v3-release.v1.json';
const INVENTORY='docs/engineering/supporting-campaign/inventory.generated.json';
const packet=json(CANDIDATES),census=json(CENSUS),v3=json(V3);

// ---- Source pins and spans ------------------------------------------------------------------
const sourcePins={};
for(const [key,s] of Object.entries(packet.sources)){
 const text=read(s.path);sourcePins[key]={path:s.path,fileLfSha256:sha256Hex(text),physicalLines:text.replace(/\n$/,'').split('\n').length};
}
const span=(ref)=>{
 const s=packet.sources[ref.source]??fail('UNKNOWN_SOURCE:'+ref.source);
 const lines=read(s.path).replace(/\n$/,'').split('\n');
 if(!Number.isInteger(ref.startLine)||!Number.isInteger(ref.endLine)||ref.startLine<1||ref.endLine<ref.startLine||ref.endLine>lines.length)fail('SPAN_RANGE:'+JSON.stringify(ref));
 const text=lines.slice(ref.startLine-1,ref.endLine).join('\n');
 return {...ref,path:s.path,spanLfSha256:sha256Hex(text),text};
};

// ---- Public-text self checks (author lint, not an editorial review) -------------------------
const HAN=/\p{Script=Han}/u;
const STATUS=/xác thực|kiểm duyệt|được duyệt|phê duyệt|phát hành|chưa được đối chiếu|bản khắc gốc|bản in gốc|\bAI\b|reviewer|released|withheld/iu;
const CERTAIN=/(?:^|[\s,.;:(])(?:ắt|sẽ|chắc chắn|tất)(?=$|[\s,.;:)])/u;
const HARM=/bệnh|chết|yểu|thọ|sống lâu|đau|tật|hãm hiếp|chửa|cô độc|hình khắc/u;
const KNOWN_OPERANDS=new Set(Object.keys(packet.unresolvedOperands));
function lint(rec){
 const problems=[],e=rec.editorial;
 if(!validEditorial(e))problems.push('EDITORIAL_SHAPE');
 const texts=[...e.paragraphs,...Object.entries(e).filter(([k])=>k!=='paragraphs').map(([,v])=>v)];
 for(const t of texts){
  if(HAN.test(t))problems.push('HAN_IN_PUBLIC_TEXT');
  if(PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC')))problems.push('RIGHTS_WORDING');
  if(STATUS.test(t))problems.push('STATUS_WORDING:'+t.match(STATUS)[0]);
  for(const sentence of t.split(/(?<=[.!?])\s+/u)){
   if(!HARM.test(sentence)||/không phải/u.test(sentence))continue;
   // Own-lint allowance only: a certainty word inside an attributed quotation (“…” with "sách viết/ghi") is the source's word.
   const unquoted=sentence.replace(/“[^”]*”/gu,' ');
   if(CERTAIN.test(unquoted))problems.push('CERTAINTY_NEAR_HARM:'+sentence.slice(0,60));
   else if(CERTAIN.test(sentence)&&!/sách (viết|ghi)/iu.test(t))problems.push('UNATTRIBUTED_QUOTED_CERTAINTY:'+sentence.slice(0,60));
  }
 }
 const walk=n=>{if(n.op==='unresolved'&&!KNOWN_OPERANDS.has(n.operand))problems.push('UNKNOWN_OPERAND:'+n.operand);(n.items??[]).forEach(walk);};
 walk(rec.predicateProposal);
 const anchor=JSON.stringify(rec.predicateProposal).includes(`"target":"${rec.palaceId}","starId":"${rec.starId}"`);
 if(!anchor)problems.push('MISSING_HOST_ANCHOR');
 const sexLeaf=JSON.stringify(rec.predicateProposal).match(/"op":"native_sex","sex":"(male|female)"/)?.[1]??null;
 if(sexLeaf!==rec.nativeSex)problems.push('NATIVE_SEX_MISMATCH');
 return problems;
}

// Read-only call of the shared Rule G detector; its hits are recorded for the reviewer, never suppressed or edited here.
const sharedDetectorHits=rec=>{const e=rec.editorial,out=[];
 for(const [field,t] of [...e.paragraphs.map((p,i)=>[`paragraphs[${i}]`,p]),...Object.entries(e).filter(([k])=>k!=='paragraphs')]){const h=personalPredictionHits(t);if(h.length)out.push({field,hits:h});}
 return out;};
const records=packet.records.map(rec=>{
 const clause=span(rec.clause),context=rec.context.map(span),problems=lint(rec);
 if(problems.length)fail(`LINT:${rec.proposalId}:${problems.join('|')}`);
 const quoted=[...rec.editorial.paragraphs.join(' ').matchAll(/“([^”]*)”/gu)].map(m=>m[1]).filter(q=>CERTAIN.test(q));
 return {rec,clause,context,editorialDigest:digest(rec.editorial),attributedCertaintyQuotations:quoted,sharedDetectorHits:sharedDetectorHits(rec)};
});
const ids=new Set();for(const {rec} of records){if(ids.has(rec.proposalId))fail('DUPLICATE:'+rec.proposalId);ids.add(rec.proposalId);}

// ---- Released canonical supporting units (from the committed V3 artifact, read only) ---------
const catalog=census.catalogIdentities.map(([id])=>id),catalogSet=new Set(catalog),palaces=census.palaceOrder;
const decodeId=c=>Buffer.from(c.replace(/^v3u-/,''),'base64url').toString('utf8');
const parseSup=id=>{const m=/^P2:([^:]+):([^:]+):/.exec(id);return m?{starId:m[1],palaceId:m[2]}:null;};
const released=v3.candidates.map(c=>({unitId:decodeId(c.candidateId),c,p:parseSup(decodeId(c.candidateId))})).filter(({c,p})=>p&&catalogSet.has(c.publicContent?.starId??p.starId)&&palaces.includes(c.publicContent?.palace??p.palaceId))
 .map(({unitId,c,p})=>({unitId,starId:c.publicContent?.starId??p.starId,palaceId:c.publicContent?.palace??p.palaceId,publication:!liveV3&&WAVE3_SNAPSHOT_WITHHELD_CANDIDATES.has(c.candidateId)?'withheld':c.publication}));

// ---- Existing private proposals (not canonical) --------------------------------------------
const EXISTING=[
 {starId:'thien_khoc',palaceId:'tat_ach',file:'docs/engineering/supporting-campaign/contextual-sources/candidates.authored.json',pointer:'/records/0',limit:'T1_TAT_ACH_CH11_CONTEXT_UNRESOLVED'},
 {starId:'thien_hu',palaceId:'tat_ach',file:'docs/engineering/supporting-campaign/contextual-sources/candidates.authored.json',pointer:'/records/1',limit:'T1_TAT_ACH_CH11_CONTEXT_UNRESOLVED'},
 {starId:'phuc_binh',palaceId:'phu_the',file:'docs/engineering/supporting-campaign/phuc-binh-phu-the/candidates.authored.json',pointer:'/records/0',limit:'T1_PHU_THE_CH14_CONTEXT_UNRESOLVED'},
 {starId:'thai_tue',palaceId:'phu_the',file:'docs/engineering/supporting-campaign/thai-tue-phu-the/candidates.authored.json',pointer:'/records/0',limit:'T1_PHU_THE_CH14_CONTEXT_UNRESOLVED'},
 {starId:'thien_khong',palaceId:'menh',file:'docs/engineering/supporting-campaign/thien-khong-menh/candidates.authored.json',pointer:'/records/1',limit:'T1_HONG_LOAN_PLACEMENT_SOURCE_AMBIGUOUS'}
];
for(const x of EXISTING){let ok=false;try{ok=read(x.file).length>0;}catch{}if(!ok)fail('EXISTING_PROPOSAL_MISSING:'+x.file);}

// Captured clauses in repository evidence that are deliberately NOT authored here (identity/domain limits).
const CAPTURED_LIMITED=[
 {starId:'hoa_cai',palaceId:'menh',evidence:'docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.44.txt',line:7,reason:'TAN_TOKEN_IDENTITY_UNRESOLVED',note:'§3.44 "Cung Mệnh có Cái, Tấn tọa thủ đồng cung: người thanh cao." The cohost token "Tấn" has no accepted identity (recorded as unresolved in tue-cai-tuong-menh/README.md).'},
 {starId:'dia_khong',palaceId:'menh',evidence:'docs/knowledge/research/v3-p5-domain-completeness/evidence/t1-body-context.txt',line:31,reason:'OTHER_DOMAIN_P5_MENH_THAN_RELATION',note:'"Mệnh Không, Thân Kiếp" requires Địa Kiếp at the Thân-host palace and adds major-star sub-clauses; owned by the P5 Mệnh–Thân domain packet.'},
 {starId:'dia_kiep',palaceId:'menh',evidence:'docs/knowledge/research/v3-p5-domain-completeness/evidence/t1-body-context.txt',line:39,reason:'OTHER_DOMAIN_P5_MENH_THAN_RELATION',note:'"Mệnh Kiếp, Thân Không" requires Địa Không at the Thân-host palace; owned by the P5 Mệnh–Thân domain packet.'}
];
for(const x of CAPTURED_LIMITED)if(!read(x.evidence).split('\n')[x.line-1])fail('CAPTURED_LIMITED_LINE:'+x.evidence);

// ---- 948-cell table --------------------------------------------------------------------------
const located=new Map(census.locatedCells.map(([s,p,ind,grp])=>[`${s}:${p}`,{individualHeadingIds:ind,groupHeadingIds:grp}]));
const cells=[];
for(const starId of catalog)for(const palaceId of palaces){
 const key=`${starId}:${palaceId}`;
 const rel=released.filter(u=>u.starId===starId&&u.palaceId===palaceId);
 const wave2=records.filter(({rec})=>rec.starId===starId&&rec.palaceId===palaceId).map(({rec})=>rec.proposalId);
 const existing=EXISTING.filter(x=>x.starId===starId&&x.palaceId===palaceId).map(x=>({file:x.file,pointer:x.pointer,limit:x.limit}));
 const limited=CAPTURED_LIMITED.filter(x=>x.starId===starId&&x.palaceId===palaceId).map(x=>({evidence:x.evidence,line:x.line,reason:x.reason}));
 const heading=located.get(key)??null;
 let status,reason;
 if(rel.some(u=>u.publication==='released')){status='RELEASED';reason='CANONICAL_SUPPORTING_V3_UNIT_RELEASED';}
 else if(rel.length){status='CANONICAL_WITHHELD';reason='CANONICAL_SUPPORTING_V3_UNIT_WITHHELD';}
 else if(wave2.length){status='SOURCE_READY';reason='CAPTURED_CLAUSE_AUTHORED_WAVE2_PRIVATE_PROPOSAL';}
 else if(existing.length){status='SOURCE_READY';reason='CAPTURED_CLAUSE_EXISTING_PRIVATE_PROPOSAL';}
 else if(limited.length){status='SOURCE_LIMITED';reason=limited[0].reason;}
 else if(heading?.individualHeadingIds.length){status='SOURCE_LIMITED';reason='INDIVIDUAL_HEADING_LOCATED_BODY_NOT_CAPTURED_IN_REPO';}
 else if(heading?.groupHeadingIds.length){status='SOURCE_LIMITED';reason='GROUP_HEADING_ONLY_BODY_NOT_CAPTURED_IN_REPO';}
 else {status='NO_SOURCE';reason='NO_LOCATOR_IN_REPO_EVIDENCE_OR_T1_CH4_15_HEADING_CENSUS';}
 cells.push({starId,palaceId,status,reason,releasedUnitIds:rel.map(u=>u.unitId),wave2ProposalIds:wave2,existingPrivateProposals:existing,capturedLimited:limited,
  censusHeadings:heading});
}
const count=f=>cells.filter(f).length;
const totals={
 cells:cells.length,
 RELEASED:count(c=>c.status==='RELEASED'),
 CANONICAL_WITHHELD:count(c=>c.status==='CANONICAL_WITHHELD'),
 SOURCE_READY:count(c=>c.status==='SOURCE_READY'),
 SOURCE_READY_WAVE2:count(c=>c.reason==='CAPTURED_CLAUSE_AUTHORED_WAVE2_PRIVATE_PROPOSAL'),
 SOURCE_READY_EXISTING_PROPOSAL:count(c=>c.reason==='CAPTURED_CLAUSE_EXISTING_PRIVATE_PROPOSAL'),
 SOURCE_LIMITED:count(c=>c.status==='SOURCE_LIMITED'),
 SOURCE_LIMITED_INDIVIDUAL_HEADING:count(c=>c.reason==='INDIVIDUAL_HEADING_LOCATED_BODY_NOT_CAPTURED_IN_REPO'),
 SOURCE_LIMITED_GROUP_HEADING:count(c=>c.reason==='GROUP_HEADING_ONLY_BODY_NOT_CAPTURED_IN_REPO'),
 SOURCE_LIMITED_CAPTURED_IDENTITY_OR_DOMAIN:count(c=>c.status==='SOURCE_LIMITED'&&c.capturedLimited.length>0),
 NO_SOURCE:count(c=>c.status==='NO_SOURCE'),
 cellsWithCapturedSourceNoReleasedUnit:count(c=>c.status==='SOURCE_READY'),
 releasedSupportingUnits:released.filter(u=>u.publication==='released').length,
 wave2Proposals:records.length,
 wave2ProposalsCompileReadyT1:records.filter(({rec})=>rec.proposedUnitId).length,
 wave2ProposalsOtherSourceFamily:records.filter(({rec})=>!rec.proposedUnitId).length
};
if(totals.cells!==948)fail('CELL_COUNT');

// Formation-only clauses (no functional palace): P3 leads, not star×palace cells.
const formationLeads=[
 {starIds:['thien_ma'],evidence:'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt',lines:[7,27],relations:['same_palace','opposite','meeting'],note:'Phù Du, Thư Hùng, Chiết Tiễn (Lộc Tồn đồng cung), Lộc Mã giao trì (Lộc Tồn xung chiếu), Chiến Mã, Tuấn Mã, Phù Thi (Hình đồng cung), Chiết Túc (Đà đồng cung/xung chiếu), Cùng Đồ, Tử Mã (Tuần/Triệt). Both polarities. Owner directive: only narrow source-authorized P3.'},
 {starIds:['dao_hoa','hong_loan','thien_hy'],evidence:'docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-36.txt',lines:[6,8],relations:['meeting'],note:'Tam Minh (Đào, Hồng, Hỷ) and brightening of Tử, Phủ, Nhật, Nguyệt: no palace stated.'},
 {starIds:['thien_tai'],evidence:'docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-56.txt',lines:[4,9],relations:['same_palace'],note:'Thiên Tài with Nhật/Nguyệt đồng cung (incl. Sửu/Mùi): branch/cohost formations, no functional palace.'},
 {starIds:['hoa_cai','long_tri','phuong_cac'],evidence:'docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.44.txt',lines:[4,6],relations:['meeting'],note:'Tứ Linh (Hổ, Long, Phượng, Cái) and Mộc/Riêu meeting: no functional palace.'},
 {starIds:['dau_quan'],evidence:'docs/engineering/release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-51.txt',lines:[4,4],relations:['meeting'],note:'"Gặp nhiều Sát tinh hội hợp: gian giả, quỷ quyệt": no palace; disclosed in the Quan Lộc proposal.'}
];
const outOfCatalogLeads=[
 {name:'Hóa Kỵ × Mệnh',evidence:'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-loc-hoa.txt',note:'"Hãm địa thủ Mệnh: nếu cung Mệnh thuộc Dương, năm sinh cũng thuộc Dương..." Hóa Kỵ is not one of the 79 supporting catalog identities; needs a Tứ Hóa contextual family and a Hóa Kỵ hãm-địa ruling (§3.26 lists only đắc địa).'},
 {name:'Tuần/Triệt × Mệnh–Thân',evidence:'docs/knowledge/research/v3-p5-domain-completeness/evidence/t1-body-context.txt',note:'"Mệnh Tuần, Thân Triệt" / "Mệnh Triệt, Thân Tuần": markers outside the catalog (RU.MARKER) and P5 Mệnh–Thân domain.'}
];

// ---- Outputs -----------------------------------------------------------------------------------
const pins={schema:'b3.supporting-contextual-wave2-pins/1',authority:'AUTHOR_PINS_NOT_REGISTRATION',candidatesFileLfSha256:sha256Hex(read(CANDIDATES)),sources:sourcePins,
 records:records.map(({rec,clause,context,editorialDigest,attributedCertaintyQuotations,sharedDetectorHits})=>({proposalId:rec.proposalId,proposedUnitId:rec.proposedUnitId,editorialDigest,attributedCertaintyQuotations,sharedDetectorHits,
  clause:{source:clause.source,startLine:clause.startLine,endLine:clause.endLine,spanLfSha256:clause.spanLfSha256},
  context:context.map(c=>({source:c.source,startLine:c.startLine,endLine:c.endLine,spanLfSha256:c.spanLfSha256}))}))};
const table={schema:'b3.supporting-contextual-cell-table/1',authority:'DISCOVERY_AND_AUTHORING_STATUS_ONLY_NOT_APPLICABILITY_OR_RELEASE',baseline:packet.baseline,
 statusDefinitions:{
  RELEASED:'A canonical supporting V3 unit hosted by this star in this function palace is RELEASED in the committed artifact.',
  CANONICAL_WITHHELD:'A canonical supporting V3 unit exists but is WITHHELD.',
  SOURCE_READY:'An exact source clause naming this star in this function palace is captured as text in repository evidence, and a private (non-canonical) proposal exists. Ready for registration/review work, not applicability.',
  SOURCE_LIMITED:'A locator exists (heading in the bounded T1 ch.4–15 census, or a captured clause) but the body text is not captured in the repository, or an identity/domain blocker prevents authoring.',
  NO_SOURCE:'No locator in repository evidence or in the bounded heading census. Bounded absence only; it does not mean no source exists.'},
 inputPins:{census:sha256Hex(read(CENSUS)),v3Release:liveV3?sha256Hex(read(V3)):WAVE3_SNAPSHOT_INPUT_PINS.v3Release,inventory:liveV3?sha256Hex(read(INVENTORY)):WAVE3_SNAPSHOT_INPUT_PINS.inventory,candidates:pins.candidatesFileLfSha256},
 totals,cells,formationLeads,outOfCatalogLeads,
 limitations:['Catalog completeness (79/79 general records) is not contextual completeness.','Only text already committed in this repository was used; the external working PDF was not fetched in this wave.','Chapter 3 clauses outside the census are covered only where a capture exists in repository evidence.','Statuses never imply that a chart reading applies.']};

// Compile-format raw units (b3.supporting-p2-source-units/1), one packet per T1 source. NOT registered: no pins exist for them.
const packets={};
for(const {rec,clause} of records){
 if(!rec.proposedUnitId)continue;
 const src=packet.sources[rec.clause.source];
 const p=packets[rec.clause.source]??={schema:'b3.supporting-p2-source-units/1',scope:'PROPOSED_NOT_REGISTERED_WITHHELD',method:'NONE',releaseAuthority:'NONE',
  source:{sourceId:src.sourceId,editionId:src.editionId,path:src.path,fileLfSha256:sourcePins[rec.clause.source].fileLfSha256,witnessFamily:'VN_TAN_BIEN_SINGLE_DIGITAL_WITNESS',
   sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',pdfSha256:'941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458',pdfPage1Based:src.pdfPage1Based,section:src.section,
   url:'https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf'},units:[],sourceScopePacket:CANDIDATES};
 const nodes=[],conventions=[];
 const walk=(n,path)=>{
  if(n.op==='unresolved'){const conv=packet.unresolvedOperands[n.operand].convention;nodes.push({side:'condition',path,op:n.op,origin:'PROJECT_CONVENTION',conventions:[conv],unresolvedReason:conv==='RU.UNDEFINED_SET'?'UNDEFINED_SET':'READING_OPEN'});conventions.push({id:conv,side:'condition',path});}
  else nodes.push({side:'condition',path,op:n.op,origin:'SOURCE_STATED',conventions:[]});
  (n.items??[]).forEach((c,i)=>walk(c,`${path}.items[${i}]`));
 };
 const condition=JSON.parse(JSON.stringify(rec.predicateProposal),(k,v)=>v&&v.op==='unresolved'?{op:'unresolved',operand:v.operand.toLowerCase()}:v);
 walk(rec.predicateProposal,'$');
 p.units.push({unitId:rec.proposedUnitId,source:'SUPPORTING_T1_AUTHORED',coverage:'PRIVATE_SOURCE_BOUND',starId:rec.starId,palace:rec.palaceId,supporting:true,
  kind:rec.nativeSex?'SOURCE_STATED_HOST_NATIVE_SEX':'SOURCE_STATED_HOST',
  locator:{source:'T1',path:src.path,line:clause.startLine,endLine:clause.endLine,lfSpanSha256:clause.spanLfSha256},clause:clause.text,
  gloss:rec.valenceRationale,valence:rec.valence,domains:rec.domains,timing:'NATAL',condition,exclusion:null,conventions,alternatives:[],notComputable:[],nodes,
  notes:`Wave-2 private proposal ${rec.proposalId}; editorial digest ${digest(rec.editorial)}. Not registered, not reviewed, not released.`,
  encodeStatus:'READY',blockers:rec.dependencies});
}

// Review bundles: everything an independent reviewer needs; the author performs no review.
const bundles=records.map(({rec,clause,context,editorialDigest,attributedCertaintyQuotations,sharedDetectorHits})=>({schema:'b3.supporting-contextual-review-bundle/1',proposalId:rec.proposalId,proposedUnitId:rec.proposedUnitId,attributedCertaintyQuotations,sharedDetectorHits,
 starId:rec.starId,palaceId:rec.palaceId,nativeSex:rec.nativeSex,editorialDigest,editorial:rec.editorial,valence:rec.valence,valenceRationale:rec.valenceRationale,
 predicateProposal:rec.predicateProposal,unresolvedOperands:Object.fromEntries([...JSON.stringify(rec.predicateProposal).matchAll(/"operand":"([A-Z0-9_]+)"/g)].map(m=>[m[1],packet.unresolvedOperands[m[1]]])),
 source:{clause:{...packet.sources[clause.source],startLine:clause.startLine,endLine:clause.endLine,spanLfSha256:clause.spanLfSha256,text:clause.text},
  context:context.map(c=>({source:c.source,path:c.path,startLine:c.startLine,endLine:c.endLine,spanLfSha256:c.spanLfSha256,text:c.text}))},
 scopedTokens:rec.scopedTokens,dependencies:rec.dependencies,excludedScopes:rec.excludedScopes,
 reviewChecklist:['Fidelity: every public sentence is supported by the clause; nothing added, nothing omitted (both polarities, kin/health/longevity/morality readings).',
  'Conditions: host anchor, native sex and every unresolved operand match the clause; no unstated condition or exclusion.',
  'Attribution: source, section and page are correct; scoped abbreviations are justified by the same section.',
  'Public-text rules: Vietnamese only, no Han characters, no rights/review/authentication status, no certain medical/mortality/fertility prediction.',
  'Scope: Thân, other palaces, tam phương/xung chiếu and temporal readings are not silently included.',
  'Valence: proposed value and rationale.'],
 status:{canonicalRegistration:'NOT_REGISTERED',editorialReview:'REVIEW_NOT_PERFORMED',publication:'WITHHELD',runtimeAuthority:'NONE',actualInterpretationEvaluation:'NOT_IMPLEMENTED'}}));

const out={
 'pins.generated.json':pins,
 'cells.generated.json':table,
 ...Object.fromEntries(Object.entries(packets).map(([k,v])=>[`p2-units.proposed/${k.toLowerCase().replaceAll('.','-')}.json`,v])),
 ...Object.fromEntries(bundles.map(b=>[`review-bundles/${b.proposalId.replace(/^SUP-CTX2:/,'').replaceAll(':','__').replaceAll('.','-')}.json`,b]))
};
return {out,totals};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const mode=process.argv[2],liveV3=process.argv.includes('--live-v3');
 if(!['--check','--write'].includes(mode)||![3,4].includes(process.argv.length)||(process.argv.length===4&&!liveV3))throw Error('Usage: node build.mjs --check|--write [--live-v3]');
 const {out,totals}=buildOutputs(defaultRead,{liveV3});
 let mismatches=0;
 for(const [rel,value] of Object.entries(out)){
  const file=join(HERE,rel);
  if(mode==='--write'){mkdirSync(dirname(file),{recursive:true});writeFileSync(file,serialize(value));}
  else if(!existsSync(file)||readFileSync(file,'utf8').replaceAll('\r\n','\n')!==serialize(value)){mismatches++;console.error('STALE:'+rel);}
 }
 if(mode==='--check'){
  for(const dir of ['review-bundles','p2-units.proposed'])for(const f of existsSync(join(HERE,dir))?readdirSync(join(HERE,dir)):[])if(!Object.hasOwn(out,`${dir}/${f}`)){mismatches++;console.error('UNEXPECTED:'+dir+'/'+f);}
  if(mismatches)process.exit(1);
 }
 console.log(JSON.stringify(totals));
}
