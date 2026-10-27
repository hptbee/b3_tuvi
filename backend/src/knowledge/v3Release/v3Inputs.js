// Build/tool-only source derivation; never imported by a browser/public asset.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {sha256Hex} from '../stars/starContent.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,PILOT_UNIT_ID,recordOf,equal} from './v3Content.js';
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
  const packet={schema:V3_PACKET_SCHEMA,libraryId:V3_LIBRARY_ID,records:[record]};
  return {packet,packetText:JSON.stringify(packet),problem:null};
 }catch{return {packet:null,packetText:'{}',problem:'V3_SOURCE_OR_DEFINITION_INVALID'};}
}
