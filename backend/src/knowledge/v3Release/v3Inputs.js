// Build/tool-only source derivation; never imported by a browser/public asset.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {sha256Hex} from '../stars/starContent.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,PILOT_UNIT_ID,V3_UNIT_IDS,recordOf,equal} from './v3Content.js';
export const V3_SOURCE_PATHS=Object.freeze({pilot:'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
 units:'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',relations:'docs/knowledge/research/v3-domain-rulings-p1/relations.json'});
const semanticUnit=u=>Object.fromEntries(Object.entries(u).filter(([k])=>!['expected','witnesses','coverage'].includes(k)));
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
  const added=V3_UNIT_IDS.slice(1).map((id,i)=>{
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
  const packet={schema:V3_PACKET_SCHEMA,libraryId:V3_LIBRARY_ID,records:[record,...added]};
  return {packet,packetText:JSON.stringify(packet),problem:null};
 }catch{return {packet:null,packetText:'{}',problem:'V3_SOURCE_OR_DEFINITION_INVALID'};}
}
