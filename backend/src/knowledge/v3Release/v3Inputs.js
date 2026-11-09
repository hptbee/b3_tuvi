// Build/tool-only source derivation; never imported by a browser/public asset.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {sha256Hex,canonicalJson} from '../stars/starContent.js';
import {compileP2Placement,quanLocRelationDigest} from '../semantics/interpretationV3/p2Encoding.js';
import {applyQuanLocRelationSuccessors,QUAN_LOC_RELATION_SUCCESSORS_PATH} from '../semantics/interpretationV3/quanLocRelations.js';
import {reviewedDigest} from '../semantics/interpretationV3/reviewedPacket.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,PILOT_UNIT_ID,REF001_UNIT_IDS,REF001_COHORT_UNIT_IDS,WAVE_UNIT_IDS,recordOf,equal,exact,EDITORIAL_FIELDS,digestOf,validEditorial,PREPARED_PALACE_UNIT_IDS,TAI_BACH_BATCH1_UNIT_IDS,TAI_BACH_BATCH2_UNIT_IDS,TAI_BACH_BATCH4_UNIT_IDS,QUAN_LOC_BATCH1_UNIT_IDS,SUPPORTING_CONTEXT_UNIT_IDS,SUPPORTING_KHONG_DAO_UNIT_IDS,SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,SUPPORTING_LUU_PHA_UNIT_IDS} from './v3Content.js';
export const V3_SOURCE_PATHS=Object.freeze({sourceDescriptor:'docs/knowledge/research/contextual-stars-v2/SPECS.json',pilot:'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
 units:'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',relations:'docs/knowledge/research/v3-domain-rulings-p1/relations.json'});
const R='docs/knowledge/research/',W1A=`${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`,W1B=`${R}v3-m3-menh-wave1b-units/wave1b-units.json`;
// One frozen editorial cohort per star, in WAVE_UNIT_IDS order. Exact LF bytes. Each units file hash is the same pin the
// private wave registry verifies (wave1-registry-pins.v1.json), so the published definition and the executed unit are read
// from one byte-identical source. A cohort file is never edited: later wording is a revisions/REVISIONS-<n>.json successor.
const cohortOf=(cohort,cohortSha256,units,unitsSha256,unitIds)=>Object.freeze({cohort,cohortSha256,units,unitsSha256,unitIds:Object.freeze(unitIds)});
export const V3_WAVE_COHORTS=Object.freeze([
 cohortOf(`${R}v3-m3-menh-pha-quan-editorial/candidates.authored.json`,'700c6b5a34ef19025e1da147e9964bcfee927eb2e81b1c4a64731cd3456c5f79',
  W1A,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(0,6)),
 cohortOf(`${R}v3-m3-menh-vu-khuc-editorial/candidates.authored.json`,'1debf6097a3ec8af62e3e6bdf5e88d708a844a60827dc324d22a556575ec082c',
  W1A,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(6,8)),
 cohortOf(`${R}v3-m3-menh-cu-mon-editorial/candidates.authored.json`,'986f80f457c68da929df4cb671b64de843ba0de79f3c2ef194277a80a38f3bb7',
  W1B,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(8,11)),
 cohortOf(`${R}v3-m3-menh-thien-tuong-editorial/candidates.authored.json`,'131563a3a3dccbeac119b59a61e6cee2397d18cb7c1e277b2c2efee9b25fa364',
  W1B,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(11,12)),
 cohortOf(`${R}v3-m3-menh-liem-trinh-editorial/candidates.authored.json`,'223e7018fd7cc07b932886fb77f14d7a0f4acd70143f291ce41b12010bfc6193',
  `${R}v3-m3-menh-wave2b-units/wave2b-units.json`,'93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',WAVE_UNIT_IDS.slice(12,13)),
 cohortOf(`${R}v3-m3-menh-liem-trinh-09-editorial/candidates.authored.json`,'172a4cf1528d1353ba3b8f1f38111c505262bc04180b28fb182b573493a86275',
  `${R}v3-m3-menh-wave2b-units/wave2b-units.json`,'93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',WAVE_UNIT_IDS.slice(13,14)),
 cohortOf(`${R}v3-m3-menh-thai-am-editorial/candidates.authored.json`,'8f5c07c2df4d329614c2029e1ec13be987e4da702def156faec3a80b72f37233',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(14,16)),
 cohortOf(`${R}v3-m3-menh-tu-vi-editorial/candidates.authored.json`,'3fe49e8b266f74d487c030725aa918886bc5fc1f9cc725e5bd7b34c2891f9d13',
  `${R}v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json`,'f8b504ff38d08c7946a1697113b2cb2b6510d048c032abcbfc55f0f74257b40d',WAVE_UNIT_IDS.slice(16,18)),
 cohortOf(`${R}v3-m3-menh-thien-phu-editorial/candidates.authored.json`,'4ea9aaefdd0c0bab360752933ba54e92dc60a3a03e6096033abe2c74996bd47d',
  `${R}v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json`,'f8b504ff38d08c7946a1697113b2cb2b6510d048c032abcbfc55f0f74257b40d',WAVE_UNIT_IDS.slice(18,21)),
 cohortOf('docs/knowledge/releases/v3-interpretation-units/cohorts/menh-thien-dong-04a.json','05ca2f5c242c6d9caf6e27e8435f41abe98d87a89ca2685c2cfbf1e7354ed906','backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json','81a75069c4248b7a87040f557e5f64f67cef3d86529356ef50f809a014da6177',WAVE_UNIT_IDS.slice(21,22)),
 cohortOf(`${R}v3-m3-menh-tham-lang-d8a-editorial/candidates.authored.json`,'57f59a64d5730ac807deed8b1b43208258c05413b7543919210a986efcde5cd9',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(22,23)),
 cohortOf(`${R}v3-m3-menh-thien-luong-d8a-editorial/candidates.authored.json`,'3a47a1b1bd147bbae7a161ea298b5658efe15e8808d0a8aa86d79e8e05dc0712',
  `${R}v3-m3-menh-wave2a-units/wave2a-units.json`,'ef645dc1a73e4492fe2a630589c66220ea118a3449a8a84c6612e28f59f91dee',WAVE_UNIT_IDS.slice(23,25)),
 cohortOf(`${R}v3-m3-menh-that-sat-d8a-editorial/candidates.authored.json`,'5f9d525206fbaca3c7784c2aa37b87ade3358bcaaec5d628a3dcc442ad42845f',
  `${R}v3-m3-menh-wave2b-units/wave2b-units.json`,'93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',WAVE_UNIT_IDS.slice(25,26)),
 cohortOf(`${R}v3-m3-menh-pha-quan-d8a-editorial/candidates.authored.json`,'80f61d8d6f52267d514874a2fd01f243787bd08074bbd407df6fc7c479ea7b9e',
  `${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(26,29)),
 cohortOf(`${R}v3-m3-menh-vu-khuc-d8a-editorial/candidates.authored.json`,'5bebf7b67b69537e315b7967853889db8029dce9ef776b0abce80f64b7d783d6',
  `${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(29,30)),
 cohortOf(`${R}v3-m3-menh-cu-mon-d8a-editorial/candidates.authored.json`,'1be4ec14a11a981f8c2caad6dd587ef97807123269792a8ae3b2d89791dbc210',
  `${R}v3-m3-menh-wave1b-units/wave1b-units.json`,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(30,31)),
 cohortOf(`${R}v3-m3-menh-thien-tuong-d8a-editorial/candidates.authored.json`,'89e8986a5bb607b8141759a5ec173638aa638ffc627df54af6f3f4dedb9bbfcf',
  `${R}v3-m3-menh-wave1b-units/wave1b-units.json`,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(31,32)),
 cohortOf(`${R}v3-m3-menh-thai-am-d8a-editorial/candidates.authored.json`,'c942ddca59f6f8d77f7494c0d16d51975b32465d8762ead3349915ffd4030167',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(32,33)),
 cohortOf(`${R}v3-m3-menh-thien-co-d8-editorial/candidates.authored.json`,'d9ba63d72fdf3e193d8a9b9b854ad7ba6070b30020bac1536c1eae8db2a1bbb8',
  `${R}v3-m3-menh-wave2a-units/wave2a-units.json`,'ef645dc1a73e4492fe2a630589c66220ea118a3449a8a84c6612e28f59f91dee',WAVE_UNIT_IDS.slice(33,34))]);
// Reviewed relation successors (wave2-relation-successors.v1.json) that touch a unit are part of its digest-bound lineage.
const SUCCESSOR_FILE='backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json';
const successorLineage=(read,id)=>{const t=lfRead(read,SUCCESSOR_FILE);if(t===null)throw Error();const s=parseStrictJson(t).successors.filter(r=>r.left===id||r.right===id);return s.length?{relationSuccessors:s,relationSuccessorsFileSha256:sha256Hex(t)}:{};};
// Ref001 co-host cohort: the same wave-style cohort file, read against the frozen Ref001 star-specs units (not a wave packet).
export const V3_REF001_COHORTS=Object.freeze([
 cohortOf(`${R}v3-ref001-cohost-editorial-1/candidates.authored.json`,'d214ba9b15c30c0c4b566925fdeea46b629b29c253d804d64b2c326223aebd7e',
  `${R}v3-p2-ref001-star-specs/star-specs.json`,'8fdd5ee15684c4bf6843f7f2f203a994aa5fd34a6aa5e8519604bc2fdebf99bb',REF001_COHORT_UNIT_IDS)]);
const semanticUnit=u=>Object.fromEntries(Object.entries(u).filter(([k])=>!['expected','witnesses','coverage'].includes(k)));
const lfRead=(read,p)=>{const t=read(p);return typeof t==='string'?t.replaceAll('\r\n','\n'):null;};
function verifySpan(read,ref){
 const raw=read(ref.path);if(typeof raw!=='string')throw Error();
 if(ref.hashMethod==='FULL_FILE_BYTES'){if(!exact(ref,['id','path','sha256','hashMethod','role'])||sha256Hex(raw)!==ref.sha256)throw Error();}
 else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){const t=raw.replaceAll('\r\n','\n'),lines=t.split('\n');if(!Number.isInteger(ref.startLine)||!Number.isInteger(ref.endLine)||ref.startLine<1||ref.endLine<ref.startLine||ref.endLine>lines.length||sha256Hex(t)!==ref.fullFileSha256||lines.slice(ref.startLine-1,ref.endLine).join('\n')!==ref.original||sha256Hex(ref.original)!==ref.sha256||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED')throw Error();}
 else throw Error();return ref;
}
const namedStars=(n,out=new Set())=>{if(Array.isArray(n))n.forEach(x=>namedStars(x,out));else if(n&&typeof n==='object'){if(typeof n.starId==='string')out.add(n.starId);if(Array.isArray(n.starIds))n.starIds.forEach(s=>out.add(s));Object.values(n).forEach(v=>{if(v&&typeof v==='object')namedStars(v,out);});}return out;};
/** Records for released-candidate M3 Mệnh wave units: frozen encoding + separately pinned authored editorial. Any mismatch throws. */
export function deriveWaveRecords(read){
 if(V3_WAVE_COHORTS.flatMap(c=>c.unitIds).join('\n')!==WAVE_UNIT_IDS.join('\n'))throw Error();
 return V3_WAVE_COHORTS.flatMap(pin=>cohortRecords(read,pin));
}
// Frozen Ref001 star-specs units carry no status block or relation list: authentication and rights are UNRESOLVED, relations come from the P1 rulings.
const REF001_STATUS=Object.freeze({sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const ref001Relations=read=>{const t=lfRead(read,V3_SOURCE_PATHS.relations);if(t===null)throw Error();return parseStrictJson(t).relations;};
export function deriveRef001CohortRecords(read){
 if(V3_REF001_COHORTS.flatMap(c=>c.unitIds).join('|')!==REF001_COHORT_UNIT_IDS.join('|'))throw Error();
 return V3_REF001_COHORTS.flatMap(pin=>cohortRecords(read,pin));
}
// Cohort schema /2 (INTERPRETATION_F_PUBLIC_GATEWAY.md, "Served under an owner-adopted decision"): a candidate whose source unit is
// READY_PENDING_DECISION carries `servedUnder`, the reviewed, digest-bound declaration of the exact owner decision(s) it may be served
// under. Each source blocker maps to exactly one decision key; the declaration must name exactly those decisions and cite the pinned
// owner adoption record. A declaration grants nothing by itself: the runtime still needs the decision to be
// active from the accepted base, the evaluated result lifted by exactly those decisions and no decisive convention left.
const COHORT_SCHEMAS=Object.freeze(['b3.v3-wave-editorial-candidates/1','b3.v3-wave-editorial-candidates/2']);
// Wave 1a writes the same SCOPE-1 blocker without its parenthetical ('D-8a'); both spellings name exactly D-8a.
const D8A_SOLO=Object.freeze({decision:'MDC-D8A/1#D8A-SOLO',adoptionRecord:'docs/planning/adoption/M3-D8A.adoption.json'});
// D-8 (M3-DFR-D8/1, statements S1, S2) adopts D8-REG for its named p1 registry entries (contracts.js D8_REG_IDS); a unit blocker that is
// exactly one of those ids is classified D8_REG (blockerGroups.js). Only the ids a declared unit carries are listed here.
const D8_REG=Object.freeze({decision:'MDC-D8/1#D8-REG',adoptionRecord:'docs/planning/adoption/M3-D8.adoption.json'});
export const V3_DECISION_FOR_BLOCKER=Object.freeze({'D-8a (SCOPE-1)':D8A_SOLO,'D-8a':D8A_SOLO,'DSP-11':D8_REG,'DSP-64':D8_REG});
const ADOPTION_PINS='backend/src/knowledge/semantics/domainContracts/adoptionPins.json';
export function servedUnderOf(read,c,u,sources){
 if(!exact(c.servedUnder,['decisions','adoptionRecordSha256']))throw Error();
 const d=c.servedUnder,map=u.blockers.map(b=>V3_DECISION_FOR_BLOCKER[b]);
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||map.some(m=>!m)||new Set(map.map(m=>m.adoptionRecord)).size!==1)throw Error();
 const keys=[...new Set(map.map(m=>m.decision))].sort();
 if(!Array.isArray(d.decisions)||d.decisions.length!==keys.length||d.decisions.some((x,i)=>x!==keys[i]))throw Error();
 const pins=lfRead(read,ADOPTION_PINS);if(pins===null||!parseStrictJson(pins).includes(d.adoptionRecordSha256))throw Error();
 if(![...sources.values()].some(r=>r.path===map[0].adoptionRecord&&r.hashMethod==='FULL_FILE_BYTES'&&r.sha256===d.adoptionRecordSha256))throw Error();
 return Object.freeze({decisions:Object.freeze([...d.decisions]),adoptionRecordSha256:d.adoptionRecordSha256});
}
function cohortRecords(read,pin){
 const cohortText=lfRead(read,pin.cohort),unitsText=lfRead(read,pin.units);
 if(sha256Hex(cohortText)!==pin.cohortSha256||sha256Hex(unitsText)!==pin.unitsSha256)throw Error();
 const cohort=parseStrictJson(cohortText),units=parseStrictJson(unitsText),v2=cohort.schema===COHORT_SCHEMAS[1];
 if(!exact(cohort,['schema','cohortId','about','author','unitsRef','sources','candidates'])||!COHORT_SCHEMAS.includes(cohort.schema)
  ||cohort.unitsRef?.path!==pin.units||cohort.unitsRef?.sha256!==pin.unitsSha256||!Array.isArray(cohort.candidates)||cohort.candidates.length!==pin.unitIds.length
  ||!Array.isArray(cohort.sources)||new Set(cohort.sources.map(s=>s?.id)).size!==cohort.sources.length)throw Error();
 const sources=new Map(cohort.sources.map(s=>[s.id,verifySpan(read,s)]));
 return pin.unitIds.map((id,i)=>{
  const c=cohort.candidates[i],found=units.units.filter(u=>u.unitId===id);if(found.length!==1)throw Error();const u=found[0];
  if(!exact(c,v2?['unitId','scope','anchors','editorialVersion','editorial','sentenceMap','servedUnder']:['unitId','scope','anchors','editorialVersion','editorial','sentenceMap'])||c.unitId!==id||c.scope!=='STAR_PLACEMENT'
   ||(!v2&&(u.encodeStatus!=='READY'||u.blockers.length))||(u.status??REF001_STATUS).sourceAuthentication!=='UNRESOLVED'||(u.status??REF001_STATUS).rights!=='UNRESOLVED'
   ||!exact(c.anchors,['hostStarId','functionPalaceId','cohostStarIds','cohostMode'])||c.anchors.hostStarId!==u.starId||c.anchors.functionPalaceId!==u.palace
   ||!Array.isArray(c.anchors.cohostStarIds)||new Set(c.anchors.cohostStarIds).size!==c.anchors.cohostStarIds.length
   ||c.anchors.cohostStarIds.some(s=>s===u.starId||!namedStars([u.condition,u.exclusion]).has(s))
   ||!Array.isArray(c.sentenceMap)||c.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(c.sentenceMap.map(m=>m?.field)).size!==EDITORIAL_FIELDS.length
   ||!c.sentenceMap.every(m=>exact(m,['field','sha256','sourceIds'])&&EDITORIAL_FIELDS.includes(m.field)&&m.sha256===digestOf(c.editorial?.[m.field])&&Array.isArray(m.sourceIds)&&m.sourceIds.length&&m.sourceIds.every(s=>sources.has(s))))throw Error();
  const refs=[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(s=>sources.get(s));
  // Cite the exact source line (or the explicitly registered T1 span) and the frozen units file.
  const luuPha=pin.sourceFamily==='T1_SUPPORTING_LUU_PHA',khongDao=pin.sourceFamily==='T1_SUPPORTING_KHONG_DAO',tueTuong=pin.sourceFamily==='T1_SUPPORTING_TUE_CAI_TUONG',supporting=luuPha||khongDao||tueTuong||pin.sourceFamily==='T1_SUPPORTING_GIAI_THAN';
  if(supporting&&(u.supporting!==true||u.locator.source!=='T1'||(luuPha?(!SUPPORTING_LUU_PHA_UNIT_IDS.includes(u.unitId)||u.palace!=='menh'||!equal(c.anchors.cohostStarIds,u.starId==='pha_toai'?['luu_ha']:[])||!equal(u.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'})):(tueTuong?(!SUPPORTING_TUE_CAI_TUONG_UNIT_IDS.includes(u.unitId)||u.palace!=='menh'||!equal(c.anchors.cohostStarIds,u.starId==='thai_tue'?['hoa_cai']:[])):(khongDao?(u.starId!=='thien_khong'||u.palace!=='menh'||!equal(c.anchors.cohostStarIds,['dao_hoa'])):(u.starId!=='giai_than'||!['dien_trach','tai_bach'].includes(u.palace)))))))throw Error();
  if(khongDao&&!['T1-KHONG-CLAUSE','T1-KHONG-CONTEXT','T1-DAO-HONG-CONTEXT','T1-KHONG-MAPPING','T1-KHONG-SOURCE-DESCRIPTOR','T1-KHONG-UNITS'].every(id=>refs.some(r=>r.id===id)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');
  if(tueTuong){const required=u.starId==='thai_tue'?['T1-TUE-CAI-CLAUSE','T1-THAI-TUE-CONTEXT','T1-HOA-CAI-CONTEXT','T1-TUE-CAI-MAPPING','T1-TUE-CAI-SOURCE-DESCRIPTOR','T1-TUE-CAI-UNITS']:['T1-TUONG-CLAUSE','T1-TUONG-QUAN-CONTEXT','T1-TUONG-MAPPING','T1-TUONG-SOURCE-DESCRIPTOR','T1-TUONG-UNITS'];if(!required.every(id=>refs.some(r=>r.id===id)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');}
  if(luuPha){const code=u.starId==='luu_ha'?'LUU-HA':'PHA-TOAI';if(![`T1-${code}-CLAUSE`,'T1-LUU-HA-CONTEXT','T1-PHA-TOAI-CONTEXT','T1-LUU-PHA-MAPPING','T1-LUU-PHA-SOURCE-DESCRIPTOR',`T1-${code}-UNITS`,'OD-CALC-LH-01'].every(id=>refs.some(r=>r.id===id)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');}
  const endLine=supporting?u.locator.endLine:u.locator.line,spanHash=supporting?u.locator.lfSpanSha256:u.locator.lfLineSha256;
  if(supporting&&(!Number.isInteger(endLine)||endLine<u.locator.line||endLine-u.locator.line>=16))throw Error();
  if(!refs.some(r=>r.path===u.locator.path&&r.startLine===u.locator.line&&r.endLine===endLine&&r.sha256===spanHash&&(supporting?r.original===u.clause:r.original.includes(u.clause)))
   ||!refs.some(r=>r.path===pin.units&&r.sha256===pin.unitsSha256))throw Error();
  const definition={schema:'b3.v3-publication-definition/1',unitId:id,scope:c.scope,clause:u.clause,clauseSha256:sha256Hex(u.clause),anchors:c.anchors,
   condition:u.condition,exclusion:u.exclusion,conventions:u.conventions,alternatives:u.alternatives,...(luuPha?{requiredCalculationIdentity:u.requiredCalculationIdentity}:{}),
   attributes:{valence:u.valence,domains:u.domains,sourceTiming:u.timing,nature:u.nature??null},sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
   lineage:{unit:semanticUnit(u),sourceRefs:refs,relations:(units.relations??ref001Relations(read)).filter(r=>r.left===id||r.right===id),...successorLineage(read,id)}};
  const servedUnder=v2?servedUnderOf(read,c,u,sources):null;
  return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,sentenceMap:c.sentenceMap,...(servedUnder?{servedUnder}:{})});
 });
}

// Existing prepared cohorts, shared with the offline preparation tool. Not a public registration allowlist.
const PREPARED_PALACE_SOURCES=Object.freeze({
 'p2-palaces-cohort-1':{ids:['P2:thai_am:phu_mau:5','P2:cu_mon:dien_trach:3'],lines:[828,776,768]},
 'p2-palaces-cohort-2':{ids:['P2:that_sat:thien_di:2','P2:that_sat:thien_di:5'],lines:[700,691,688]},
 // Tài Bạch batch 1: its own frozen units packet (not the Ref001 star-specs).
 'tai-bach-batch1-cohort':{ids:TAI_BACH_BATCH1_UNIT_IDS,lines:[635,643],
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json',sha256:'85a253d898488952a185ee9628a66fe12bb9633ec72d42ee385bf1c0d839c755'}},
 // Quan Lộc batch 1: its own frozen units packet (not the Ref001 star-specs) and the cell-dispute signals attached as disclosure.
 'quan-loc-batch1-cohort':{ids:QUAN_LOC_BATCH1_UNIT_IDS,lines:[753,744,746,740,738,742,743,745,747],
  units:{path:'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',sha256:'8629036f6a2950da972de0fcb8c4b8cc9ba3cebfdc1b1617ec493f68ecd679b9'},
  disputes:{'P2:thai_am:quan_loc:1':['CSI-D-052'],'P2:thai_duong:quan_loc:1':['CSI-D-056'],'P2:tu_vi:quan_loc:1':['CSI-D-053']},
  // Additive reviewed relation successor (SHOWN_TOGETHER pair Thất Sát + Liêm Trinh read from two entries); the frozen P1 registry is not edited.
  relationSuccessors:{path:QUAN_LOC_RELATION_SUCCESSORS_PATH,sha256:'5e2567528c43b0d7d8c809789ed39bba9f113fd4cf9fab1ddc65f7864a31389f'}},
 // Quan Lộc batch 2: the r2 successor encoding of P2:that_sat:quan_loc:2 (CO-1 supporting-star exclusion), from its own frozen packet. The
 // relation successor is resolved against the batch-1 unit ids (the pair partner P2:liem_trinh:quan_loc:2 lives in the batch-1 packet).
 'quan-loc-batch2-cohort':{ids:['P2:that_sat:quan_loc:2'],lines:[753,744,756,757,758,760,761,762,763],
  units:{path:'docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json',sha256:'974863d4d9f1340095d9d3596d28c1b6c04a09a519b277f41d3704db17ca7ef6'},
  relationUnits:{path:'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',sha256:'8629036f6a2950da972de0fcb8c4b8cc9ba3cebfdc1b1617ec493f68ecd679b9'},
  relationSuccessors:{path:QUAN_LOC_RELATION_SUCCESSORS_PATH,sha256:'5e2567528c43b0d7d8c809789ed39bba9f113fd4cf9fab1ddc65f7864a31389f'}},
 // Tài Bạch batch 2: solo entry openings (no co-host; anchors NAMED_IN_CONDITION), own frozen packet. Lines: clauses, tails, CO-1 arms.
 'tai-bach-batch2-cohort':{ids:TAI_BACH_BATCH2_UNIT_IDS,lines:[634,636,640,646,647,653,654,655,656],soloIds:TAI_BACH_BATCH2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units-2/tai-bach-units-2.json',sha256:'fb45f55a561ad3f5c8a0548208562b86663a780823331e7ecd1251cdaa00aac5'}},
 // Tài Bạch batch 4: own frozen packet; all pair units (soloIds empty).
 'tai-bach-batch4-cohort':{ids:TAI_BACH_BATCH4_UNIT_IDS,lines:[636,640,647,653,654,655,656],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units-4/tai-bach-units-4.json',sha256:'a5f5551dc64b7faf3a7f2f4752bb7cee8339929179f7cb2212762936afc979cf'}}
});
// One independently registerable record. The complete proposal file is pinned; neither its sibling nor arbitrary ids activate.
export const V3_PREPARED_PALACE_REGISTRATION=Object.freeze({
 cohortId:'p2-palaces-cohort-2',
 cohort:'docs/engineering/release-preparation/p2-palaces-cohort-2/candidates.authored.json',
 cohortSha256:'de5413821717399c0ca68573592b4d5d844318db62db255ade2ce9b30ce95086',
 unitId:'P2:that_sat:thien_di:5',
 contentDigest:'0e0ee7bbf792b2a03c7a81b823ec72954d5b44a1ed9a94d87a78c3198b69f67b'
});
export function deriveRegisteredPalaceRecords(read){
 const pin=V3_PREPARED_PALACE_REGISTRATION;
 if(!equal(PREPARED_PALACE_UNIT_IDS,[pin.unitId]))throw Error('V3_PREPARED_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_PREPARED_COHORT_PIN');
 const found=derivePreparedPalaceCohort(read,pin.cohortId).records.filter(r=>r.definition.unitId===pin.unitId);
 if(found.length!==1||found[0].contentDigest!==pin.contentDigest)throw Error('V3_PREPARED_RECORD_IDENTITY');
 return found;
}


// Bounded supporting-star cohort. It is independent of main-star coverage and grants no review or release.
export const V3_SUPPORTING_CONTEXT_REGISTRATION=Object.freeze({
  "cohortId": "supporting-giai-context-1",
  "cohort": "docs/engineering/release-preparation/supporting-giai-context-1/candidates.authored.json",
  "cohortSha256": "7b6cd39ce8de5fa6ba86e53c6a468846b039886e28e183443a3b7f834a427967",
  "units": "docs/knowledge/research/v3-p2-supporting-giai-than/units.json",
  "unitsSha256": "2b00ba12c4bdc16eab7f97e959e1999f1b4fd88af7525d4f20095c49a25117d4",
  "unitIds": SUPPORTING_CONTEXT_UNIT_IDS,
  "sourceFamily": "T1_SUPPORTING_GIAI_THAN",
  "contentDigests": Object.freeze({
    "P2:giai_than:dien_trach:1": "e3d4a74a804170e6cb9ec0e5af2bef6f529b8a31809d1c946e2b4ccb82ad9f32",
    "P2:giai_than:tai_bach:1": "037cfebc56cc5af196b8d2eda69742545231802318b1c4f03e63ef016c1bb51f"
  })
});
export function deriveSupportingContextRecords(read){
 const pin=V3_SUPPORTING_CONTEXT_REGISTRATION;
 if(!equal(SUPPORTING_CONTEXT_UNIT_IDS,pin.unitIds)||!equal(SUPPORTING_CONTEXT_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=cohortRecords(read,pin);
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_CONTEXT_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Bounded Không–Đào successor; the existing two-unit Giải Thần registration stays unchanged.
export const V3_SUPPORTING_KHONG_DAO_REGISTRATION=Object.freeze({
 cohortId:'supporting-khong-dao-context-1',cohort:'docs/engineering/release-preparation/supporting-khong-dao-context-1/candidates.authored.json',
 cohortSha256:'91368230ffd681cf0c557ff16e62cfe1351c3ea606e6e76db3d9443e9552c8b1',
 units:'docs/knowledge/research/v3-p2-supporting-thien-khong-dao/units.json',unitsSha256:'2cd0475af2d6157094f69dfee5240a45b110f0d2d05ab3cfbb96e6c75a021187',
 unitIds:SUPPORTING_KHONG_DAO_UNIT_IDS,sourceFamily:'T1_SUPPORTING_KHONG_DAO',
 contentDigests:Object.freeze({'P2:thien_khong:menh:1':'b049547913e0aa91a8916c3f8761215122c8c2152b248a32f7bad06b0c607560'})
});
export function deriveSupportingKhongDaoRecords(read){
 const pin=V3_SUPPORTING_KHONG_DAO_REGISTRATION;
 if(!equal(SUPPORTING_KHONG_DAO_UNIT_IDS,pin.unitIds)||!equal(SUPPORTING_KHONG_DAO_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=cohortRecords(read,pin);
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_KHONG_DAO_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Two independent source-bound Mệnh clauses. Registration only; the prior three supporting records stay unchanged.
export const V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS=Object.freeze([
 Object.freeze({cohort:'docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/thai-tue.authored.json',cohortSha256:'11c5746968f3b68fa19f62c7cd670e9928e68ac5a27ee38839c7010fb4ec1a43',units:'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/thai-tue-units.json',unitsSha256:'5ad55aae81c3d507c1ce9814d82e054922ba3f43a922ca23b9667300b84088b9',unitIds:Object.freeze([SUPPORTING_TUE_CAI_TUONG_UNIT_IDS[0]]),sourceFamily:'T1_SUPPORTING_TUE_CAI_TUONG'}),
 Object.freeze({cohort:'docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/tuong-quan.authored.json',cohortSha256:'13bb10bfc327ceb1a83b1372ecee07bfd76623907c926c2da7ea9d2cae4dc963',units:'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/tuong-quan-units.json',unitsSha256:'8fbf429cd45780c1bc54126b6db4f8830aa94172493f75caf07f701974c49466',unitIds:Object.freeze([SUPPORTING_TUE_CAI_TUONG_UNIT_IDS[1]]),sourceFamily:'T1_SUPPORTING_TUE_CAI_TUONG'})
]);
export const SUPPORTING_TUE_CAI_TUONG_CONTENT_DIGESTS=Object.freeze({'P2:thai_tue:menh:1':'1c2098be3c9773037a419a9a38a18deba83f779aa0b50935d8090acf8a54e47e','P2:tuong_quan:menh:1':'e28031baaf3fa229661407e06ba11c7ad28ada06c266ba72a73f26ea38849fa4'});
export function deriveSupportingTueCaiTuongRecords(read){
 if(!equal(V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TUE_CAI_TUONG_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TUE_CAI_TUONG_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TUE_CAI_TUONG_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Three source-bound table-dependent Mệnh clauses, registered WITHHELD only.
export const V3_SUPPORTING_LUU_PHA_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-luu-pha-context-1/luu-ha.authored.json","cohortSha256":"2fcb56e3bcb2a9012fc9d8e55d6fd48f124d95a3d481bad2dfc2ba355baf8e9d","units":"docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/luu-ha-units.json","unitsSha256":"f8a7631c88483ea4473529e22c5c9317b53dc4ff42c8f566d845054a8e139a0a","sourceFamily":"T1_SUPPORTING_LUU_PHA",unitIds:Object.freeze(["P2:luu_ha:menh:1","P2:luu_ha:menh:2"])}),
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-luu-pha-context-1/pha-toai.authored.json","cohortSha256":"b3a3a0f711091e1b9dfac2ea574a331c134196ddaf5481d061f1ea2d04447b51","units":"docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json","unitsSha256":"864023e946e9cfa29225930e45b18de298be948318b38b9062c0cbbb0de3df30","sourceFamily":"T1_SUPPORTING_LUU_PHA",unitIds:Object.freeze(["P2:pha_toai:menh:1"])})
]);
export const SUPPORTING_LUU_PHA_CONTENT_DIGESTS=Object.freeze({"P2:luu_ha:menh:1":"7347ad93e6bde088611d8dcf1ffe16cb80611e4e7ee73cc5553f06c8efef9b00","P2:luu_ha:menh:2":"a17f4f219f6dccfad0826ecb1aaba3b9466a6a3112c9abfd861c303135014322","P2:pha_toai:menh:1":"1ae38750dc0cd3658cd327defa6c4c5a3fe656e7caff7dd2868ceb86d8c53ae7"});
export function deriveSupportingLuuPhaRecords(read){
 if(!equal(V3_SUPPORTING_LUU_PHA_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_LUU_PHA_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_LUU_PHA_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_LUU_PHA_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_LUU_PHA_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Tài Bạch batch 1: two co-host units registered together WITHHELD. The complete cohort file and every digest are pinned; sibling
// or changed text fails closed. Registration grants nothing: each record still needs its own registered AI editorial review.
export const V3_TAI_BACH_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-batch1-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-batch1-cohort/candidates.authored.json',
 cohortSha256:'fa7579cf64678bd8ec4c7eaf059b0c46640f951a718b7ca79e9b2499bfd02741',
 contentDigests:Object.freeze({'P2:tu_vi:tai_bach:1':'56b3b4bd4effbb717caa7b915bcc18e966b61f275a04d65eb5dfeb2cd1a8164b','P2:thien_phu:tai_bach:1':'c96b5559fedbe486a0531d02b69c9962ca35b3cf0ea55d130ea11dbf36d91b74'})
});
export function deriveTaiBachBatch1Records(read){
 const pin=V3_TAI_BACH_BATCH1_REGISTRATION;
 if(!equal(TAI_BACH_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAI_BACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAI_BACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAI_BACH_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAI_BACH_RECORD_IDENTITY');
 return records;
}
// Quan Lộc batch 1: seven co-host units registered together WITHHELD. The complete cohort file and every digest are pinned; sibling
// or changed text fails closed. Registration grants nothing: each record still needs its own registered AI editorial review.
export const V3_QUAN_LOC_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'quan-loc-batch1-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-batch1-cohort/candidates.authored.json',
 cohortSha256:'93c10fc79e438d4218fc1791af68562ff85ea77943c12f46593645551926b341',
 contentDigests:Object.freeze({'P2:that_sat:quan_loc:1':'4a3caea1364c9c8b9cd7fc5a239731699a4207fbbea5e162de7bca0557276b6b','P2:that_sat:quan_loc:2':'fea8e81474b26ca321b2067992d921802caefac748338f004f56e6bbc41027b0','P2:liem_trinh:quan_loc:1':'4442dcc34a0e71119f8edfe8dd76ab85097bc7a61a1f3f2d609069b23a31cb5d','P2:liem_trinh:quan_loc:2':'6af9af257e97817b332861b15921d34a507eb8f08587e35b807245f7eac71d4d','P2:thai_am:quan_loc:1':'a3ae38b3f116f3067b9edcab2eed7187f43900f3e5ef7513d25e527f51c06928','P2:thai_duong:quan_loc:1':'925e1bd9c2761e3699ccb785c70a2fd0012f891debfcf7be75c272af4ded633c','P2:tu_vi:quan_loc:1':'a85f37ecb6bc9070a24a8ba9cf4f9dddc2897283134911f05f8a0247ef2f07d6'})
});
// Successor registration (quan-loc-batch2-cohort): the record of one batch-1 unit is replaced, in place and under the same id, by the record
// of its r2 successor encoding. The batch-1 cohort file and digest pins above are unchanged and still verified; the base digest must match.
// The successor is registered WITHHELD: no review, approval or release exists for it, and no decision on the base digest transfers.
export const V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS=Object.freeze([Object.freeze({
 cohortId:'quan-loc-batch2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-batch2-cohort/candidates.authored.json',
 cohortSha256:'b6cf7365e37d87834d33ebace5565840a9406acde590d3968f180f559e3a94e0',
 unitId:'P2:that_sat:quan_loc:2',
 baseDigest:'fea8e81474b26ca321b2067992d921802caefac748338f004f56e6bbc41027b0',
 contentDigest:'6349d6858c27bd2050a39c4e622fce75f751467ce029af604f8f1f719fcdc59d'
})]);
// Tài Bạch batch 2: four solo openings registered together WITHHELD, pinned the same way as batch 1.
export const V3_TAI_BACH_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-batch2-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json',
 cohortSha256:'0c2cf2ae12c39f2dfe183f7d2636dd14aa7c72178d8fda9751d34efbb1052efb',
 contentDigests:Object.freeze({'P2:tu_vi:tai_bach:2':'f346e985b8ce847e2bb801cc8f831638637007ee6e8493f73ba441af304e0d6e','P2:thien_co:tai_bach:1':'487c4b3b13c6c22e4ad6200bb70696d3a424b46ee754c204fbba06f682a66b96','P2:thien_dong:tai_bach:1':'c0d7c43edca7bf49afe6d1979a240fa081396ba958c87165e28e265cfc5f7713','P2:cu_mon:tai_bach:1':'3bebc3dd7f31f00027f27a8eb6cff41011801caa2b6db060a8ab275a8cfe6ba3'})
});
export function deriveTaiBachBatch2Records(read){
 const pin=V3_TAI_BACH_BATCH2_REGISTRATION;
 if(!equal(TAI_BACH_BATCH2_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAI_BACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAI_BACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAI_BACH_BATCH2_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAI_BACH_RECORD_IDENTITY');
 return records;
}

/** The batch-1 records exactly as first registered (before any successor). */
// Tài Bạch batch 4, registered together and pinned the same way.
export const V3_TAI_BACH_BATCH4_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-batch4-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-batch4-cohort/candidates.authored.json',
 cohortSha256:'cbdfc85aa0237e3fb79775c27dfc666f078bfe0e8bde3dc89fbc07b019f64b97',
 contentDigests:Object.freeze({'P2:thien_co:tai_bach:2':'bd339bc44dcfc85506776b2b797cb5bf9afa38fb66d9d9ebcc259a31219229ab','P2:cu_mon:tai_bach:2':'87e1e5eb10e2d83192b5b64a6ef950149ffe0a901deb4a1d919c315e784847ec','P2:thien_dong:tai_bach:2':'a698f0b3eabf82e376e205785a62e11b8bf19203ce91354024a8ba893ed1a69a','P2:cu_mon:tai_bach:3':'05ad1db22bbb5f7e9ee8799ec67d0b148aa2f20fe93391f2bd64438c91ff2c60'})
});
export function deriveTaiBachBatch4Records(read){
 const pin=V3_TAI_BACH_BATCH4_REGISTRATION;
 if(!equal(TAI_BACH_BATCH4_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAI_BACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAI_BACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAI_BACH_BATCH4_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAI_BACH_RECORD_IDENTITY');
 return records;
}

export function deriveQuanLocBatch1BaseRecords(read){
 const pin=V3_QUAN_LOC_BATCH1_REGISTRATION;
 if(!equal(QUAN_LOC_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_QUAN_LOC_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_QUAN_LOC_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),QUAN_LOC_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_QUAN_LOC_RECORD_IDENTITY');
 return records;
}
/** The current Quan Lộc records: the batch-1 records with each registered successor substituted in place. */
export function deriveQuanLocBatch1Records(read){
 const records=[...deriveQuanLocBatch1BaseRecords(read)];
 for(const pin of V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS){
  if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_QUAN_LOC_SUCCESSOR_COHORT_PIN');
  const i=records.findIndex(r=>r.definition.unitId===pin.unitId),found=derivePreparedPalaceCohort(read,pin.cohortId).records;
  if(i<0||records[i].contentDigest!==pin.baseDigest||found.length!==1||found[0].definition.unitId!==pin.unitId||found[0].contentDigest!==pin.contentDigest
   ||found[0].definition.lineage.unit.supersedes?.unitId!==pin.unitId)throw Error('V3_QUAN_LOC_SUCCESSOR_IDENTITY');
  records[i]=found[0];
 }
 return records;
}

export function derivePreparedPalaceCohort(readRaw,cohort){
 const read=p=>{const text=readRaw(p);if(typeof text!=='string')throw Error('P2_COHORT_MISSING_SOURCE');return text.replaceAll('\r\n','\n');};

 const config=id=>{if(!Object.hasOwn(PREPARED_PALACE_SOURCES,id))throw Error('P2_COHORT_UNKNOWN_COHORT');return {...PREPARED_PALACE_SOURCES[id],dir:'docs/engineering/release-preparation/'+id};};
 const sourcePath='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',relationPath=V3_SOURCE_PATHS.relations;
 const fail=message=>{throw Error('P2_COHORT_'+message);};
 const semantic=semanticUnit;
 const selected=config(cohort);
 const c=parseStrictJson(read(selected.dir+'/candidates.authored.json'));
 const unitsPin=selected.units??{path:V3_SOURCE_PATHS.units,sha256:V3_REF001_COHORTS[0].unitsSha256};
 const packet=parseStrictJson(read(unitsPin.path));
 const source=parseStrictJson(read(V3_SOURCE_PATHS.sourceDescriptor)).sources.J2;
 if(source.path!==sourcePath)fail('SOURCE_SCOPE');
 const context={source,sourceText:read(source.path),p1Conventions:parseStrictJson(read('docs/knowledge/research/v3-domain-rulings-p1/conventions.json')),p2Conventions:parseStrictJson(read('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json'))};
 if(c.schema!=='b3.v3-wave-editorial-candidates/1'||c.cohortId!==cohort||canonicalJson(c.candidates.map(x=>x.unitId))!==canonicalJson(selected.ids))fail('IDENTITY');
 if(c.unitsRef.sha256!==unitsPin.sha256||c.unitsRef.path!==unitsPin.path||sha256Hex(read(c.unitsRef.path))!==c.unitsRef.sha256)fail('PACKET_PIN');
 if(new Set(c.sources.map(s=>s.id)).size!==c.sources.length)fail('DUPLICATE_SOURCE');
 const allowedSources={'P2-PACKET':c.unitsRef.path,'P1-RELATIONS':relationPath,
  'P1-CONVENTIONS':'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
  'P2-CONVENTIONS':'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
  'EDITORIAL-POLICY':'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
  'P6-PRESENTATION':'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json',
  ...(selected.relationSuccessors?{'QUAN-LOC-RELATIONS':selected.relationSuccessors.path}:{}),
  ...Object.fromEntries(selected.lines.map(n=>['J2-'+n,sourcePath]))};
 if(c.sources.length!==Object.keys(allowedSources).length)fail('SOURCE_SCOPE');
 for(const ref of c.sources){
  if(!Object.hasOwn(allowedSources,ref.id)||allowedSources[ref.id]!==ref.path)fail('SOURCE_SCOPE');
  const raw=readRaw(ref.path);
  if(ref.hashMethod==='FULL_FILE_BYTES'){if(sha256Hex(raw)!==ref.sha256)fail('SOURCE_PIN');}
  else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){
   const lf=raw.replaceAll('\r\n','\n'),lines=lf.split('\n');
   if(ref.path!==sourcePath||ref.startLine!==Number(ref.id.slice(3))||!Number.isInteger(ref.startLine)||ref.startLine<1||ref.endLine!==ref.startLine||sha256Hex(lf)!==ref.fullFileSha256||lines[ref.startLine-1]!==ref.original||sha256Hex(ref.original)!==ref.sha256||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED')fail('SOURCE_SPAN');
  }else fail('SOURCE_METHOD');
 }
 const relationRef=c.sources.find(s=>s.id==='P1-RELATIONS');if(relationRef?.path!==relationPath)fail('RELATION_PIN');
 const relations=parseStrictJson(read(relationPath));
 let effectiveRelations=relations.relations;
 if(selected.relationSuccessors){
  const text=read(selected.relationSuccessors.path);
  if(sha256Hex(text)!==selected.relationSuccessors.sha256)fail('RELATION_SUCCESSOR_PIN');
  // A successor cohort resolves the relation rows against the batch-1 unit ids it shares (pinned), never against arbitrary ids.
  const relationUnits=selected.relationUnits?(()=>{const t=read(selected.relationUnits.path);if(sha256Hex(t)!==selected.relationUnits.sha256)fail('RELATION_UNITS_PIN');return parseStrictJson(t).units;})():packet.units;
  const effective=applyQuanLocRelationSuccessors(relations,parseStrictJson(text),new Set([...relationUnits,...packet.units].map(x=>x.unitId)));
  if(reviewedDigest(effective)!==quanLocRelationDigest())fail('RELATION_SUCCESSOR_BINDING');
  effectiveRelations=effective.relations;
 }
 const records=c.candidates.map(candidate=>{
  const found=packet.units.filter(x=>x.unitId===candidate.unitId);if(found.length!==1)fail('SOURCE_IDENTITY');const u=found[0];
  const compiled=compileP2Placement({...context,raw:u});if(!compiled.valid||u.encodeStatus!=='READY'||u.blockers.length)fail('NOT_PREPARED');
  const pair=u.condition?.items?.find(n=>n.op==='same_palace');
  // A solo-cohort unit names no co-host (cohostStarId null) and is anchored NAMED_IN_CONDITION with no cohost; pair units are unchanged.
  // A cohort names its solo units explicitly (soloIds); every other unit is an ordinary pair unit. A unit whose co-host presence
  // disagrees with that declaration fails closed, so a packet regression can never switch paths silently.
  const solo=Array.isArray(selected.soloIds)&&selected.soloIds.includes(u.unitId);
  if(Array.isArray(selected.soloIds)&&(u.cohostStarId===null)!==solo)fail('EDITORIAL_OR_ANCHOR');
  // The solo gate itself must be the condition root, or the first arm of a root or: host_stars exact on the host alone.
  const gateOf=n=>n?.op==='host_stars'&&n.target===u.palace&&n.mode==='exact'&&canonicalJson(n.stars)===canonicalJson([u.starId]);
  if(solo&&!(gateOf(u.condition)||u.condition?.op==='or'&&gateOf(u.condition.items?.[0])))fail('EDITORIAL_OR_ANCHOR');
  if(solo&&(u.cohostStarId!==null||candidate.scope!=='STAR_PLACEMENT'||!exact(candidate.anchors,['hostStarId','functionPalaceId','cohostStarIds','cohostMode'])||candidate.anchors.hostStarId!==u.starId||candidate.anchors.functionPalaceId!==u.palace
   ||candidate.anchors.cohostMode!=='NAMED_IN_CONDITION'||!Array.isArray(candidate.anchors.cohostStarIds)||candidate.anchors.cohostStarIds.length!==0||!validEditorial(candidate.editorial)))fail('EDITORIAL_OR_ANCHOR');
  if(!solo&&(candidate.scope!=='STAR_PLACEMENT'||candidate.anchors.hostStarId!==u.starId||candidate.anchors.functionPalaceId!==u.palace||candidate.anchors.cohostMode!=='ALL_OF'||candidate.anchors.cohostStarIds.length!==1||!pair||pair.target!==u.palace||canonicalJson(pair.starIds)!==canonicalJson([u.starId,candidate.anchors.cohostStarIds[0]])||!validEditorial(candidate.editorial)))fail('EDITORIAL_OR_ANCHOR');
  if(!Array.isArray(candidate.sentenceMap)||candidate.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(candidate.sentenceMap.map(s=>s.field)).size!==EDITORIAL_FIELDS.length)fail('SENTENCE_MAP');
  for(const map of candidate.sentenceMap)if(!EDITORIAL_FIELDS.includes(map.field)||map.sha256!==digestOf(candidate.editorial[map.field])||!map.sourceIds.length||map.sourceIds.some(id=>!c.sources.some(s=>s.id===id)))fail('SENTENCE_MAP');
  const ids=new Set(candidate.sentenceMap.flatMap(m=>m.sourceIds));
  const refs=c.sources.filter(s=>ids.has(s.id));
  if(!refs.some(s=>s.path===sourcePath&&s.startLine===u.locator.line&&s.sha256===u.locator.lfLineSha256&&s.original.includes(u.clause))||!refs.some(s=>s.id==='P2-PACKET'&&s.path===c.unitsRef.path&&s.sha256===c.unitsRef.sha256))fail('SOURCE_CLAUSE');
  // The only selected reciprocal signal is Cự/Dương; Liêm/Phủ belongs to another, deferred clause.
  const cellDisputes=u.unitId==='P2:cu_mon:dien_trach:3'?relations.cellDisputes.filter(d=>d.id==='CSI-D-061'):[];
  if(u.unitId==='P2:cu_mon:dien_trach:3'&&(cellDisputes.length!==1||cellDisputes[0].kind!=='reciprocal_divergence'||cellDisputes[0].severity!=='soft'))fail('DISPUTE_SIGNAL');
  const wanted=selected.disputes?.[u.unitId]??[],signals=relations.cellDisputes.filter(d=>wanted.includes(d.id));
  if(signals.length!==wanted.length||signals.some(d=>d.severity!=='soft'||!d.cells.includes(`${u.starId}:${u.palace}`)))fail('DISPUTE_SIGNAL');
  const definition={schema:'b3.v3-publication-definition/1',unitId:u.unitId,scope:'STAR_PLACEMENT',clause:u.clause,clauseSha256:sha256Hex(u.clause),
   anchors:solo?{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[candidate.anchors.cohostStarIds[0]],cohostMode:'ALL_OF'},
   condition:u.condition,exclusion:u.exclusion,conventions:u.conventions,alternatives:u.alternatives,
   attributes:{valence:u.valence,domains:u.domains,sourceTiming:u.timing,compiledTiming:compiled.unit.statement.timing,nature:compiled.unit.statement.nature},
   sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',lineage:{unit:semantic(u),sourceDescriptor:context.source,sourceRefs:refs,
    relations:effectiveRelations.filter(r=>r.left===u.unitId||r.right===u.unitId),cellDisputes:cellDisputes.length?cellDisputes:signals}};
  const sentenceMap=candidate.sentenceMap;
  return recordOf(definition,{candidateVersion:candidate.editorialVersion,editorial:candidate.editorial,sentenceMap});
 });
 return {records,sourcePacketSha256:c.unitsRef.sha256,relationsSha256:relationRef.sha256};
}


const ownPointer=(v,p)=>{if(typeof p!=='string'||!p.startsWith('/'))throw Error();for(const raw of p.slice(1).split('/')){const k=raw.replaceAll('~1','/').replaceAll('~0','~');if(/~(?![01])/u.test(raw)||['__proto__','constructor','prototype'].includes(k)||!v||!Object.hasOwn(v,k))throw Error();v=v[k];}return v;};
/** All readers, including append-only CI, derive exactly the same current packet. Missing/tampered input fails closed. */
export function deriveV3Packet(read){
 try{
  const pilotText=read(V3_SOURCE_PATHS.pilot)?.replaceAll('\r\n','\n');if(sha256Hex(pilotText)!=='45346973dd5bb14dc1c3b85ba9f04511fcbe6e23f8589b2895fa5c6677dc42f6')throw Error();
  const pilot=parseStrictJson(pilotText),p2=parseStrictJson(read(V3_SOURCE_PATHS.units)),relations=parseStrictJson(read(V3_SOURCE_PATHS.relations));
  if(pilot.schema!=='b3.p6-release-candidate-pilot/1'||pilot.candidate.unitId!==PILOT_UNIT_ID)throw Error();
  for(const path of [V3_SOURCE_PATHS.units,V3_SOURCE_PATHS.relations]){const pin=pilot.inputs.find(p=>p.path===path);if(!pin||sha256Hex(read(path).replaceAll('\r\n','\n'))!==pin.sha256)throw Error();}
  const raw=p2.units.filter(u=>u.unitId===PILOT_UNIT_ID);if(raw.length!==1)throw Error();const u=raw[0],d=pilot.definition,c=pilot.candidate;
  if(d.unitId!==u.unitId||d.clause!==u.clause||d.clauseSha256!==sha256Hex(u.clause)||c.clause!==u.clause
   ||!equal(d.anchors,c.anchors)||d.anchors.hostStarId!==u.starId||d.anchors.functionPalaceId!==u.palace||!equal(d.anchors.cohostStarIds,['liem_trinh'])
   ||!['condition','exclusion','alternatives','conventions'].every(k=>equal(d[k],u[k])&&equal(d[k],c[k]))
   ||d.attributes.valence!==u.valence||!equal(d.attributes.domains,u.domains)||d.attributes.sourceTiming!==u.timing
   ||!equal(pilot.editorialDefinition.editorial,c.editorial)||pilot.editorialDefinition.candidateVersion!==c.candidateVersion)throw Error();
  const sourceRefs=pilot.sourceRefs.map(s=>{
   if(s.path!==u.locator.path||!Number.isInteger(s.startLine)||!Number.isInteger(s.endLine)||s.startLine<1||s.endLine<s.startLine)throw Error();
   const lines=read(s.path)?.replaceAll('\r\n','\n').split('\n');if(!lines||s.endLine>lines.length)throw Error();
   const original=lines.slice(s.startLine-1,s.endLine).join('\n');if(original!==s.original||sha256Hex(original)!==s.sha256||s.hashMethod!=='LF_SPAN_NO_TERMINAL_LF')throw Error();return s;
  });
  if(sourceRefs.length!==3||!sourceRefs.some(s=>s.startLine===u.locator.line&&s.endLine===u.locator.line&&s.sha256===u.locator.lfLineSha256))throw Error();
  const sourceRelations=d.relationRefs.map(ref=>{if(ref.path!==V3_SOURCE_PATHS.relations)throw Error();const r=ownPointer(relations,ref.pointer);
   if(sha256Hex(JSON.stringify(r,null,2)+'\n')!==ref.sha256||![r.left,r.right].includes(PILOT_UNIT_ID))throw Error();return r;});
  const expected=relations.relations.filter(r=>[r.left,r.right].includes(PILOT_UNIT_ID));if(!equal(sourceRelations,expected))throw Error();
  const definition={...d,schema:'b3.v3-publication-definition/1',lineage:{unit:semanticUnit(u),sourceRefs,relations:sourceRelations}};
  const record=recordOf(definition,pilot.editorialDefinition);
  const cohortRoot='docs/knowledge/research/v3-p6-editorial-cohort/';
  const pins={'candidates.authored.json':'6184e6721ba43bbcaf22ddbff1356110c9bd73f74ae96b8b5c31dd2156f4e47b','sources.authored.json':'ad2627c0603a540576532409aa3cd49a8d184afe912e0c680d93dbcbbee94d73','identity-proposals.authored.json':'d6f8ee722524e9fc47ce42573c5507bebc3ce9f8f70dfc43a99e0bced8e6e2e1','statement-map.authored.json':'0d79a6e231a363308a4993aa779ac11fb84be7d7117ffeb9f41b31d0f5687be4'};
  const files={};for(const [name,hash] of Object.entries(pins)){const t=read(cohortRoot+name)?.replaceAll('\r\n','\n');if(sha256Hex(t)!==hash)throw Error();files[name]=parseStrictJson(t);}
  const candidates=files['candidates.authored.json'].candidates, proposals=files['identity-proposals.authored.json'].records, spans=files['sources.authored.json'], maps=files['statement-map.authored.json'].candidates;
  // Verify every source named in the complete field and sentence mappings, including
  // policy and ruling files. The authored map and source catalog are separately pinned.
  const verifyRef=id=>{const found=spans.filter(s=>s.id===id);if(found.length!==1)throw Error();const ref=found[0],raw=read(ref.path);if(typeof raw!=='string')throw Error();
   if(ref.hashMethod==='FULL_FILE_BYTES'){if(sha256Hex(raw)!==ref.sha256)throw Error();}
   else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){const t=raw.replaceAll('\r\n','\n'),lines=t.split('\n');if(!Number.isInteger(ref.startLine)||!Number.isInteger(ref.endLine)||ref.startLine<1||ref.endLine<ref.startLine||ref.endLine>lines.length||sha256Hex(t)!==ref.fullFileSha256||lines.slice(ref.startLine-1,ref.endLine).join('\n')!==ref.original||sha256Hex(ref.original)!==ref.sha256)throw Error();}
   else throw Error();return ref;};
  const added=REF001_UNIT_IDS.slice(1).map((id,i)=>{
   const c=candidates[i],proposal=proposals[i],map=maps[i],u=ownPointer(p2,proposal.sourceUnitRef.pointer);
   if(c.unitId!==id||proposal.unitId!==id||map.unitId!==id||u.unitId!==id||sha256Hex(JSON.stringify(u))!==proposal.sourceUnitRef.sha256||c.clause!==u.clause||c.clauseSha256!==sha256Hex(u.clause)||!equal(c.condition,u.condition)||!equal(c.exclusion,u.exclusion)||!equal(c.conventions,u.conventions)||!equal(c.alternatives,u.alternatives)||c.attributes.valence!==u.valence||!equal(c.attributes.domains,u.domains)||c.attributes.sourceTiming!==u.timing||c.anchors.hostStarId!==u.starId||c.anchors.functionPalaceId!==u.palace)throw Error();
   const ids=new Set([...map.fields.flatMap(f=>[...f.sourceIds,...f.sentences.flatMap(s=>s.sourceIds)]),...map.schoolLimitationsSourceIds]);
   const refs=[...ids].map(verifyRef);
   const rulingRef=refs.find(r=>r.id==='P1-RELATION-RULINGS');if(!rulingRef)throw Error();
   const rulings=parseStrictJson(read(rulingRef.path)).rulings;
   // REL-R-07 documents the opening/tail context, not a peer of this candidate.
   const rulingIds=[['REL-R-02'],[],['REL-R-07']][i];
   const relevantRulings=rulingIds.map(rid=>{const matches=rulings.filter(r=>r.id===rid);if(matches.length!==1)throw Error();return matches[0];});
   const definition={schema:'b3.v3-publication-definition/1',unitId:id,scope:c.scope,clause:c.clause,clauseSha256:c.clauseSha256,anchors:c.anchors,condition:c.condition,exclusion:c.exclusion,conventions:c.conventions,alternatives:c.alternatives,attributes:c.attributes,sourceAuthentication:c.sourceAuthentication,rights:c.rights,lineage:{unit:semanticUnit(u),sourceRefs:refs,relations:relations.relations.filter(r=>[r.left,r.right].includes(id)),rulings:relevantRulings,relationships:c.relationships}};
   return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,statementMap:c.statementMap,sentenceMap:map,schoolLimitations:c.schoolLimitations});
  });
  const packet={schema:V3_PACKET_SCHEMA,libraryId:V3_LIBRARY_ID,records:[record,...added,...deriveWaveRecords(read),...deriveRef001CohortRecords(read),...deriveRegisteredPalaceRecords(read),...deriveTaiBachBatch1Records(read),...deriveQuanLocBatch1Records(read),...deriveTaiBachBatch2Records(read),...deriveTaiBachBatch4Records(read),...deriveSupportingContextRecords(read),...deriveSupportingKhongDaoRecords(read),...deriveSupportingTueCaiTuongRecords(read),...deriveSupportingLuuPhaRecords(read)]};
  return {packet,packetText:JSON.stringify(packet),problem:null};
 }catch{return {packet:null,packetText:'{}',problem:'V3_SOURCE_OR_DEFINITION_INVALID'};}
}
