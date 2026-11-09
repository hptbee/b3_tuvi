// Bounded source and geometry validation only; no source registration or applicability authority.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {canonicalJson,sha256Hex} from '../../../../../backend/src/knowledge/stars/starContent.js';
import {buildControls,root,DIR} from './build-controls.mjs';
const lf=text=>text.replaceAll('\r\n','\n');
export const read=file=>lf(fs.readFileSync(root+file,'utf8'));
const digest=value=>sha256Hex(canonicalJson(value));
const PINS={
  "sources.json": "2390056aa52a84a5342904788e7b67a029f43e37ef0a6d3997ce549205d6cbe8",
  "candidates.authored.json": "0544ea53edf879925aedcc9d75189e2e39ab540905c286ceecca89950009609a",
  "engine-controls.json": "792248adc9078bfb259a72ae9d6741c9a4f09faef00da5cab17dfab5a5b9d1b1"
};
export function validate(readText=read,{verifyEngine=true}={}){
 const load=name=>{const value=JSON.parse(readText(DIR+'/'+name));assert.equal(digest(value),PINS[name],'DEFINITION_PIN:'+name);return value;};
 const sources=load('sources.json'),packet=load('candidates.authored.json'),controls=load('engine-controls.json');
 assert.equal(sources.workingPdf.sha256,'941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');
 assert.equal(sources.sourceAuthentication,'UNRESOLVED');assert.equal(sources.rights,'UNRESOLVED');assert.equal(sources.imageVerification,'NOT_PERFORMED');
 for(const s of Object.values(sources.sources)){
  const text=lf(readText(s.path));assert.equal(sha256Hex(text),s.fileLfSha256,'SOURCE_HASH:'+s.path);
  assert.equal(text.endsWith('\n'),false);assert.equal(text.split('\n').length,s.physicalLineCount);
  assert.equal(sha256Hex(text.trimEnd()),s.historicalTrimmedComparison.sha256,'TRIM_CONVENTION');
  const oldCapture=lf(readText(s.historicalTrimmedComparison.path));assert.equal(sha256Hex(oldCapture),s.historicalTrimmedComparison.fileLfSha256,'HISTORICAL_CAPTURE_HASH');assert.equal(oldCapture.trimEnd(),text.trimEnd(),'CAPTURE_CONVENTIONS_DIFFER_ONLY_IN_FINAL_WHITESPACE');
 }
 for(const ref of [sources.decision,sources.placementEvidence,sources.nativeSexContract])assert.equal(sha256Hex(lf(readText(ref.path))),ref.fileLfSha256,'REFERENCE_HASH:'+ref.path);
 const placement=JSON.parse(readText(sources.placementEvidence.path));
 for(const [id,pointer]of Object.entries(sources.placementEvidence.rows)){const row=placement.rows[Number(pointer.split('/').at(-1))];assert.equal(row.starId,id);assert(row.archivedComparisons.some(r=>r.profile==='T1_TANBIEN'&&r.classification==='MATCH'));}
 const span=e=>{const s=sources.sources[e.source];assert(s);const lines=lf(readText(s.path)).split('\n');assert(Number.isInteger(e.startLine)&&Number.isInteger(e.endLine)&&e.startLine>=1&&e.endLine>=e.startLine&&e.endLine<=lines.length,'SOURCE_RANGE');const text=lines.slice(e.startLine-1,e.endLine).join('\n');assert.equal(sha256Hex(text),e.spanLfSha256,'SPAN_HASH');return text;};
 assert.deepEqual(packet.records.map(r=>[r.starId,r.palaceId,r.cohostStarIds]),[['luu_ha','menh',[]],['luu_ha','menh',[]],['pha_toai','menh',['luu_ha']]]);
 const expected=[['luu_ha',{op:'native_sex',sex:'male'}],['luu_ha',{op:'native_sex',sex:'female'}],['pha_toai',{op:'star_present',target:'menh',starId:'luu_ha'}]];
 for(const [i,r]of packet.records.entries()){
  assert.equal(r.sourceClause,span(r.sourceEvidence));r.sourceContextEvidence.forEach(span);
  assert.equal(r.predicateProposal.op,'and');assert.deepEqual(r.predicateProposal.items,[{op:'star_present',target:'menh',starId:expected[i][0]},expected[i][1]]);r.predicateProposal.nodeEvidence.forEach(n=>span(n.evidence));
  assert.equal(r.predicateProposal.onUnknownOperand,'UNKNOWN');assert.equal(r.predicateProposal.onUncertainNatalCalendar,'NOT_EVALUABLE');assert.equal(r.predicateProposal.onMissingOrMismatchedCalculationIdentity,'NOT_EVALUABLE');assert.deepEqual(r.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'});
  assert.equal(r.exclusion,null);assert.equal(r.valenceProposal.value,i===2?'FAVOURABLE':'UNFAVOURABLE');assert.equal(digest(r.editorial),r.editorialDigest,'EDITORIAL_DIGEST');
  assert.deepEqual(r.status,{canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',publication:'WITHHELD',runtimeAuthority:'NONE',actualInterpretationEvaluation:'NOT_IMPLEMENTED'});
 }
 const unresolved=packet.records[2].unresolvedTerms;assert.equal(unresolved[0].term,'toán quân lưỡng phá');assert.equal(unresolved[0].status,'UNRESOLVED');assert.equal(unresolved[0].ownerDecision,'D-2 OPEN');assert.equal(unresolved[0].handling,'RETAIN_LABEL_NOT_EXECUTABLE_NO_FORMATION_ACTIVATION');
 assert.equal(packet.newCanonicalRecords+packet.newEditorialApprovals+packet.newReleased,0);
 for(const [file,hash]of Object.entries(controls.enginePins))assert.equal(sha256Hex(lf(readText(file))),hash,'ENGINE_PIN:'+file);
 assert.equal(controls.observations.length,8);assert(controls.observations.every(r=>r.class==='ENGINE_CAST'&&r.actualInterpretationEvaluation==='NOT_IMPLEMENTED'));
 assert.equal(controls.nonNatalRequirements[1].onMissingLegacyOrUnknown,'NOT_EVALUABLE');
 if(verifyEngine)assert.deepEqual(buildControls(),controls,'ENGINE_REPLAY');
 return {sourceFiles:2,privateProposals:3,preciseCells:2,engineCastControls:verifyEngine?8:0,newCanonicalRegistrations:0,editorialApprovals:0,released:0,formationLabel:'UNRESOLVED_D2_OPEN',requiredTable:'t1-tan-bien-8-31'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validate()));
