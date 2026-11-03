// Build/tool-only source derivation; never imported by a browser/public asset.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {sha256Hex} from '../stars/starContent.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,PILOT_UNIT_ID,REF001_UNIT_IDS,REF001_COHORT_UNIT_IDS,WAVE_UNIT_IDS,recordOf,equal,exact,EDITORIAL_FIELDS,digestOf} from './v3Content.js';
export const V3_SOURCE_PATHS=Object.freeze({pilot:'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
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
 cohortOf('docs/knowledge/releases/v3-interpretation-units/cohorts/menh-thien-dong-04a.json','05ca2f5c242c6d9caf6e27e8435f41abe98d87a89ca2685c2cfbf1e7354ed906','backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json','81a75069c4248b7a87040f557e5f64f67cef3d86529356ef50f809a014da6177',WAVE_UNIT_IDS.slice(21,22))]);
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
function cohortRecords(read,pin){
 const cohortText=lfRead(read,pin.cohort),unitsText=lfRead(read,pin.units);
 if(sha256Hex(cohortText)!==pin.cohortSha256||sha256Hex(unitsText)!==pin.unitsSha256)throw Error();
 const cohort=parseStrictJson(cohortText),units=parseStrictJson(unitsText);
 if(!exact(cohort,['schema','cohortId','about','author','unitsRef','sources','candidates'])||cohort.schema!=='b3.v3-wave-editorial-candidates/1'
  ||cohort.unitsRef?.path!==pin.units||cohort.unitsRef?.sha256!==pin.unitsSha256||!Array.isArray(cohort.candidates)||cohort.candidates.length!==pin.unitIds.length
  ||!Array.isArray(cohort.sources)||new Set(cohort.sources.map(s=>s?.id)).size!==cohort.sources.length)throw Error();
 const sources=new Map(cohort.sources.map(s=>[s.id,verifySpan(read,s)]));
 return pin.unitIds.map((id,i)=>{
  const c=cohort.candidates[i],found=units.units.filter(u=>u.unitId===id);if(found.length!==1)throw Error();const u=found[0];
  if(!exact(c,['unitId','scope','anchors','editorialVersion','editorial','sentenceMap'])||c.unitId!==id||c.scope!=='STAR_PLACEMENT'
   ||u.encodeStatus!=='READY'||u.blockers.length||(u.status??REF001_STATUS).sourceAuthentication!=='UNRESOLVED'||(u.status??REF001_STATUS).rights!=='UNRESOLVED'
   ||!exact(c.anchors,['hostStarId','functionPalaceId','cohostStarIds','cohostMode'])||c.anchors.hostStarId!==u.starId||c.anchors.functionPalaceId!==u.palace
   ||!Array.isArray(c.anchors.cohostStarIds)||new Set(c.anchors.cohostStarIds).size!==c.anchors.cohostStarIds.length
   ||c.anchors.cohostStarIds.some(s=>s===u.starId||!namedStars([u.condition,u.exclusion]).has(s))
   ||!Array.isArray(c.sentenceMap)||c.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(c.sentenceMap.map(m=>m?.field)).size!==EDITORIAL_FIELDS.length
   ||!c.sentenceMap.every(m=>exact(m,['field','sha256','sourceIds'])&&EDITORIAL_FIELDS.includes(m.field)&&m.sha256===digestOf(c.editorial?.[m.field])&&Array.isArray(m.sourceIds)&&m.sourceIds.length&&m.sourceIds.every(s=>sources.has(s))))throw Error();
  const refs=[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(s=>sources.get(s));
  // The clause's own line must be cited exactly, and the frozen units file itself.
  if(!refs.some(r=>r.path===u.locator.path&&r.startLine===u.locator.line&&r.endLine===u.locator.line&&r.sha256===u.locator.lfLineSha256&&r.original.includes(u.clause))
   ||!refs.some(r=>r.path===pin.units&&r.sha256===pin.unitsSha256))throw Error();
  const definition={schema:'b3.v3-publication-definition/1',unitId:id,scope:c.scope,clause:u.clause,clauseSha256:sha256Hex(u.clause),anchors:c.anchors,
   condition:u.condition,exclusion:u.exclusion,conventions:u.conventions,alternatives:u.alternatives,
   attributes:{valence:u.valence,domains:u.domains,sourceTiming:u.timing,nature:u.nature??null},sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
   lineage:{unit:semanticUnit(u),sourceRefs:refs,relations:(units.relations??ref001Relations(read)).filter(r=>r.left===id||r.right===id),...successorLineage(read,id)}};
  return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,sentenceMap:c.sentenceMap});
 });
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
  const packet={schema:V3_PACKET_SCHEMA,libraryId:V3_LIBRARY_ID,records:[record,...added,...deriveWaveRecords(read),...deriveRef001CohortRecords(read)]};
  return {packet,packetText:JSON.stringify(packet),problem:null};
 }catch{return {packet:null,packetText:'{}',problem:'V3_SOURCE_OR_DEFINITION_INVALID'};}
}
