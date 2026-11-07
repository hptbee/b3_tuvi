// Static validator for the Quan Lộc batch-2 editorial cohort (quan-loc-batch2-cohort): the r2 successor of P2:that_sat:quan_loc:2.
// Pure over parsed inputs so tests can mutate them. Mirrors validate-quan-loc-cohort.mjs (scope, pins, source spans, attribution,
// polarity, no certain prediction, no cross-palace inference, no copied sentences, sentence map) and adds the successor checks:
// the unit is the pinned r2 successor of the batch-1 unit, and the public text discloses every CO-1 arm that withholds it.
// It never writes, registers, reviews or approves anything.
//   node scripts/release/validate-quan-loc-batch2-cohort.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {digestOf,EDITORIAL_FIELDS,PUBLIC_RIGHTS_WORDING,QUAN_LOC_REQUIRED_RELATION_PAIRS,unitIdOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {QUAN_LOC_RELATION_SUCCESSORS_PATH,hasShownTogether} from '../../backend/src/knowledge/semantics/interpretationV3/quanLocRelations.js';
import {sha256Hex,PROVENANCE_NOTE_VI} from '../../backend/src/knowledge/stars/starContent.js';

export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
export const COHORT_ID='quan-loc-batch2-cohort';
export const COHORT_PATH='docs/engineering/release-preparation/quan-loc-batch2-cohort/candidates.authored.json';
export const ARTIFACT_PATH='backend/src/knowledge/v3Release/v3-release.v1.json';
export const PACKET_PATH='docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json';
export const BASE_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json';
export const UNIT_IDS=Object.freeze(['P2:that_sat:quan_loc:2']);
// Authored but blocked in the r2 packet: never a cohort candidate, never in the release artifact.
export const BLOCKED_UNIT_IDS=Object.freeze(['P2:pha_quan:quan_loc:3']);
// Other authored editorial text this cohort must not copy sentences from (including the superseded batch-1 text).
export const OTHER_COHORTS=Object.freeze(['docs/engineering/release-preparation/quan-loc-batch1-cohort/candidates.authored.json',
 'docs/engineering/release-preparation/p2-palaces-cohort-1/candidates.authored.json','docs/engineering/release-preparation/p2-palaces-cohort-2/candidates.authored.json',
 'docs/knowledge/research/v3-ref001-cohost-editorial-1/candidates.authored.json']);
const NAMES=Object.freeze({that_sat:'Thất Sát',liem_trinh:'Liêm Trinh'});
// Every star of a CO-1 arm must be named in exclusionVi (the public text discloses what withholds the reading).
const ARM_STARS=Object.freeze(['Hỏa Tinh','Văn Khúc','Tả Phù','Hữu Bật','Kình Dương','Đà La','Linh Tinh','Địa Không','Địa Kiếp']);
const BOOK='Tử Vi Đẩu Số Toàn Thư';
const CERTAIN=/(chắc chắn (sẽ|bạn|người)|nhất định (sẽ|phải)|bạn sẽ|người xem sẽ|đảm bảo (rằng )?(bạn|người xem)|chắc chắn thành|ắt (sẽ )?(được|có))/iu;
const OTHER_PALACES=/(Mệnh|Thiên Di|Tài Bạch|Phu Thê|Phúc Đức|Điền Trạch|Tật Ách|Tử Tức|Huynh Đệ|Nô Bộc|Phụ Mẫu|Điền Sản)/u;
// Released units of this cohort: none. A successor is released only on a registered AI review of its own digest.
const RELEASED_UNIT_IDS=["P2:that_sat:quan_loc:2"];
const FAVOUR=/(quyền|quý|hiển|đạt|hợp|rạng rỡ|trọn vẹn)/iu;
const PRIVATE=/(P[1-7]:|P2M3:|M3:|v3u-|REL-R-|CSI-D?-?v?\d*-?|\bfile:|[\\/]|\.b3|CO-1|R-GRADE|B3-ADJ|EX-[0-9])/u;
const sentences=t=>String(t).split(/(?<=[.;])\s+/u).map(s=>s.trim()).filter(s=>s.length>=40);
const strings=v=>typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(strings):v&&typeof v==='object'?Object.values(v).flatMap(strings):[];

/** @returns string[] problem codes (empty when valid). */
export function validateQuanLocBatch2Cohort({cohort,packet,packetSha256,basePins,sourceLines,others=[],artifact,relationSuccessors}){
 const problems=[],bad=(code,detail='')=>problems.push(detail?`${code}:${detail}`:code);
 if(cohort?.schema!=='b3.v3-wave-editorial-candidates/1'||cohort.cohortId!==COHORT_ID)bad('COHORT_IDENTITY');
 if(cohort?.author?.registeredEditorialReview!==false||cohort.author?.kind!=='ai-agent')bad('AUTHOR_CLAIM');
 for(const k of ['approval','approved','decision','reviewer','release','attestation'])if(Object.hasOwn(cohort??{},k)||(cohort?.candidates??[]).some(c=>Object.hasOwn(c,k)))bad('FORBIDDEN_RECORD_KEY',k);
 if(cohort?.unitsRef?.path!==PACKET_PATH||cohort.unitsRef.sha256!==packetSha256)bad('PACKET_PIN');
 const ids=(cohort?.candidates??[]).map(c=>c.unitId);
 if(JSON.stringify(ids)!==JSON.stringify(UNIT_IDS))bad('UNIT_SCOPE');
 if(ids.some(id=>BLOCKED_UNIT_IDS.includes(id)))bad('BLOCKED_UNIT_IN_COHORT');
 const sources=new Map((cohort?.sources??[]).map(s=>[s.id,s]));
 if(sources.size!==(cohort?.sources??[]).length)bad('DUPLICATE_SOURCE');
 for(const s of sources.values()){
  if(s.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){
   if(s.startLine!==s.endLine||sourceLines[s.startLine-1]!==s.original||sha256Hex(s.original)!==s.sha256||s.sourceAuthentication!=='UNRESOLVED'||s.rights!=='UNRESOLVED')bad('SOURCE_SPAN',s.id);
  }else if(s.hashMethod!=='FULL_FILE_BYTES'||!/^[0-9a-f]{64}$/u.test(s.sha256))bad('SOURCE_METHOD',s.id);
 }
 if(artifact!==undefined){
  const decoded=new Map();
  for(const c of artifact?.candidates??[]){try{decoded.set(unitIdOf(c.candidateId),c);}catch{bad('ARTIFACT_TOKEN',String(c?.candidateId));}}
  for(const id of UNIT_IDS){
   const c=decoded.get(id);
   if(!c)bad('ARTIFACT_UNIT_MISSING',id);
   else if(c.publication!=='withheld'&&!(RELEASED_UNIT_IDS.includes(id)&&c.publication==='released'))bad('UNIT_IN_RELEASE_ARTIFACT',id);
  }
  for(const id of BLOCKED_UNIT_IDS)if(decoded.has(id))bad('BLOCKED_UNIT_IN_ARTIFACT',id);
 }
 if(relationSuccessors!==undefined){
  for(const [a,b] of QUAN_LOC_REQUIRED_RELATION_PAIRS)if(UNIT_IDS.includes(a)||UNIT_IDS.includes(b)){
   if(!hasShownTogether(relationSuccessors?.successors??[],a,b))bad('PAIR_RELATION_MISSING',a+'|'+b);
   for(const id of [a,b].filter(x=>UNIT_IDS.includes(x))){
    const m=(cohort?.candidates??[]).find(c=>c.unitId===id)?.sentenceMap?.find(x=>x.field==='relationNoticeVi');
    if(!m?.sourceIds?.includes('QUAN-LOC-RELATIONS')||!sources.has('QUAN-LOC-RELATIONS'))bad('PAIR_RELATION_NOT_CITED',id);
   }
  }
 }
 const baseDigests=Object.assign({},...(basePins?.families??[]).map(f=>f.units));
 const known=new Set(others.flatMap(strings).flatMap(sentences));
 for(const c of cohort?.candidates??[]){
  const u=packet.units.find(x=>x.unitId===c.unitId),e=c.editorial;
  if(!u){bad('UNIT_MISSING',c.unitId);continue;}
  // The unit is the pinned r2 successor of the batch-1 unit of the same id, with a non-empty CO-1 exclusion.
  if(u.encodeStatus!=='READY'||u.blockers.length||u.palace!=='quan_loc'||!u.exclusion||!u.supersedes||u.supersedes.unitId!==c.unitId||baseDigests[c.unitId]!==u.supersedes.unitDigest
   ||!u.nodes.some(n=>n.side==='exclusion'&&n.path==='$'&&n.conventions.includes('CO-1')))bad('SOURCE_UNIT_NOT_SUCCESSOR',c.unitId);
  if(c.scope!=='STAR_PLACEMENT'||c.anchors?.hostStarId!==u.starId||c.anchors.functionPalaceId!=='quan_loc'||c.anchors.cohostMode!=='ALL_OF'
   ||JSON.stringify(c.anchors.cohostStarIds)!==JSON.stringify([u.cohostStarId]))bad('ANCHORS',c.unitId);
  const span=sources.get('J2-'+u.locator.line);
  if(!span||!span.original.includes(u.clause)||sha256Hex(span.original)!==u.locator.lfLineSha256)bad('CLAUSE_NOT_IN_SPAN',c.unitId);
  // Every supporting-star line an exclusion arm comes from is a cited span.
  for(const r of u.exclusionSourceLines??[])if(!sources.has('J2-'+r.line)||sources.get('J2-'+r.line).sha256!==r.lfLineSha256)bad('EXCLUSION_LINE_NOT_CITED',`${c.unitId}:${r.line}`);
  if(!e||JSON.stringify(Object.keys(e).sort())!==JSON.stringify([...EDITORIAL_FIELDS].sort())||e.paragraphs.length!==1){bad('EDITORIAL_SHAPE',c.unitId);continue;}
  const texts=[...e.paragraphs,...EDITORIAL_FIELDS.filter(f=>f!=='paragraphs').map(f=>e[f])];
  if(texts.some(t=>typeof t!=='string'||!t.trim()))bad('EDITORIAL_EMPTY',c.unitId);
  const all=texts.join('\n');
  if(PRIVATE.test(all))bad('PRIVATE_TEXT',c.unitId);
  if(CERTAIN.test(all))bad('CERTAIN_PREDICTION',c.unitId);
  if(OTHER_PALACES.test(all))bad('CROSS_PALACE',c.unitId);
  if(!e.paragraphs[0].includes(BOOK)||!e.attributionVi.includes(BOOK))bad('ATTRIBUTION',c.unitId);
  if(!e.paragraphs[0].includes('Quan Lộc')||!e.conditionVi.includes('Quan Lộc'))bad('PALACE_CONDITION',c.unitId);
  for(const star of [u.starId,u.cohostStarId])if(!e.paragraphs[0].includes(NAMES[star])||!e.conditionVi.includes(NAMES[star]))bad('STAR_CONDITION',`${c.unitId}:${star}`);
  if(!e.cautionVi.includes('không phải'))bad('CAUTION_NEGATION',c.unitId);
  // Honest disclosure of the successor exclusion: every arm star is named, the withholding is stated, and so is its unadopted basis.
  for(const star of ARM_STARS)if(!e.exclusionVi.includes(star))bad('EXCLUSION_DISCLOSURE',`${c.unitId}:${star}`);
  if(!/không được hiển thị/u.test(e.exclusionVi)||!/chưa được thông qua/u.test(e.exclusionVi)||!/hãm địa/u.test(e.exclusionVi)||!/cung đối diện/u.test(e.exclusionVi))bad('EXCLUSION_BASIS',c.unitId);
  if(e.sourceDisclosureVi!==PROVENANCE_NOTE_VI)bad('DISCLOSURE',c.unitId);
  if(PUBLIC_RIGHTS_WORDING.test(all.normalize('NFC')))bad('RIGHTS_WORDING',c.unitId);
  if(u.valence!=='FAVOURABLE')bad('UNEXPECTED_VALENCE',c.unitId);
  if(!FAVOUR.test(e.paragraphs[0])||/(hung|bất lợi)/iu.test(e.paragraphs[0]))bad('POLARITY',c.unitId);
  for(const t of texts)if(t!==PROVENANCE_NOTE_VI)for(const s of sentences(t))if(known.has(s))bad('COPIED_SENTENCE',`${c.unitId}:${s.slice(0,30)}`);
  const map=c.sentenceMap??[];
  if(map.length!==EDITORIAL_FIELDS.length||new Set(map.map(m=>m.field)).size!==EDITORIAL_FIELDS.length)bad('SENTENCE_MAP',c.unitId);
  for(const m of map){
   if(!EDITORIAL_FIELDS.includes(m.field)||m.sha256!==digestOf(e[m.field]))bad('SENTENCE_MAP_DIGEST',`${c.unitId}:${m.field}`);
   if(!m.sourceIds.length||m.sourceIds.some(id=>!sources.has(id))||!m.sourceIds.includes('J2-'+u.locator.line)||!m.sourceIds.includes('P2-PACKET'))bad('SENTENCE_MAP_SOURCES',`${c.unitId}:${m.field}`);
  }
  const ex=map.find(m=>m.field==='exclusionVi');
  for(const r of u.exclusionSourceLines??[])if(!ex?.sourceIds.includes('J2-'+r.line))bad('EXCLUSION_MAP_SOURCES',`${c.unitId}:${r.line}`);
 }
 if(packet&&!(packet.blocked??[]).every(b=>BLOCKED_UNIT_IDS.includes(b.unitId)&&b.registered===false&&b.releaseCandidate===false))bad('BLOCKED_SCOPE');
 return problems;
}

export function loadInputs(root=ROOT){
 const lf=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
 const cohort=JSON.parse(lf(COHORT_PATH)),packetText=lf(PACKET_PATH),source=cohort.sources.find(s=>s.id.startsWith('J2-'));
 return {cohort,relationSuccessors:JSON.parse(lf(QUAN_LOC_RELATION_SUCCESSORS_PATH)),artifact:JSON.parse(lf(ARTIFACT_PATH)),packet:JSON.parse(packetText),packetSha256:sha256Hex(packetText),
  basePins:JSON.parse(lf(BASE_PINS_PATH)),sourceLines:lf(source.path).split('\n'),others:OTHER_COHORTS.map(p=>JSON.parse(lf(p)))};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const problems=validateQuanLocBatch2Cohort(loadInputs());
 console.log(`quan-loc batch-2 cohort: ${UNIT_IDS.length} unit(s), problems ${problems.length}`);
 for(const p of problems)console.log('  FAIL',p);
 process.exit(problems.length?1:0);
}
