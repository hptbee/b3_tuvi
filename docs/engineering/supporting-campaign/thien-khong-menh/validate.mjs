// Engineering/source-integrity checks; no evaluator, canonical registration or approval.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {canonicalJson,sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
import {buildControls,DIR,root} from './build-controls.mjs';
const lf=s=>s.replaceAll('\r\n','\n');
const read=file=>lf(fs.readFileSync(root+file,'utf8'));
const digest=x=>sha256Hex(canonicalJson(x));
const PINS=Object.freeze({
 "sources.json": "336a0b711cc9b39cb4c94fbcb43dc2b7bfa654f44ce7716280a5159188810ee2",
 "candidates.authored.json": "6f0691d74297eb61f1ae6726dd2e95db8ef71ed0671836d409c21dacc1900895",
 "engine-controls.json": "1905dc379575beba4095eb416f27f9d129cfd17ac5de12daa8d2520d98532450"
});
export function validate(readText=read,{verifyEngine=true}={}){
 const load=name=>{const value=JSON.parse(readText(DIR+'/'+name));assert.equal(digest(value),PINS[name],'DEFINITION_PIN:'+name);return value;};
 const sources=load('sources.json'),packet=load('candidates.authored.json'),controls=load('engine-controls.json');
 assert.equal(sources.workingPdf.sha256,'941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');
 assert.equal(sources.sourceAuthentication,'UNRESOLVED');assert.equal(sources.rights,'UNRESOLVED');
 for(const source of Object.values(sources.sources)){
  const text=lf(readText(source.path));assert.equal(sha256Hex(text),source.fileLfSha256,'SOURCE_HASH:'+source.path);
  assert.equal(text.split('\n').length,source.physicalLines,'SOURCE_LINES');assert.equal(text.endsWith('\n'),source.terminalLF,'SOURCE_TERMINAL_LF');
 }
 const placement=sources.placementProfileEvidence,text=lf(readText(placement.path));
 assert.equal(sha256Hex(text),placement.fileLfSha256,'PLACEMENT_REFERENCE_HASH');
 const profile=JSON.parse(text),index=Number(placement.pointer.split('/').at(-1)),row=profile.rows[index];
 assert.equal(row.starId,'hong_loan');assert(row.archivedComparisons.some(c=>c.profile==='T1_TANBIEN'&&c.classification==='SOURCE_AMBIGUOUS'),'T1_HONG_AMBIGUITY');
 const span=e=>{
  const source=sources.sources[e.source];assert(source,'SOURCE_ID');const lines=lf(readText(source.path)).split('\n');
  assert(Number.isInteger(e.startLine)&&Number.isInteger(e.endLine)&&e.startLine>=1&&e.endLine>=e.startLine&&e.endLine<=lines.length,'SOURCE_RANGE');
  const selected=lines.slice(e.startLine-1,e.endLine).join('\n');assert.equal(sha256Hex(selected),e.spanLfSha256,'SOURCE_SPAN_HASH');return selected;
 };
 assert.deepEqual(packet.records.map(r=>[r.starId,r.palaceId,r.cohostStarIds]),[['thien_khong','menh',['dao_hoa']],['thien_khong','menh',['hong_loan']]]);
 for(const record of packet.records){
  assert.equal(record.sourceClause,span(record.sourceEvidence));record.sourceContextEvidence.forEach(span);
  assert.deepEqual(record.predicateProposal.items.map(n=>[n.op,n.target,n.starId]),[['star_present','menh','thien_khong'],['star_present','menh',record.cohostStarIds[0]]]);
  record.predicateProposal.nodeEvidence.forEach(n=>span(n.evidence));assert.equal(record.exclusion,null);
  assert.equal(record.predicateProposal.onUnknownOperand,'UNKNOWN');assert.equal(record.predicateProposal.onUncertainNatalCalendar,'NOT_EVALUABLE');
  assert.equal(digest(record.editorial),record.editorialDigest,'EDITORIAL_DIGEST');
  assert.deepEqual(record.status,{canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',publication:'WITHHELD',runtimeAuthority:'NONE',actualInterpretationEvaluation:'NOT_IMPLEMENTED'});
 }
 assert.equal(packet.newCanonicalRecords+packet.newEditorialApprovals+packet.newReleased,0);
 assert(packet.records[1].dependencies.includes('T1_HONG_LOAN_PLACEMENT_SOURCE_AMBIGUITY_OR_EXPLICIT_PROFILE_LIMIT'));
 for(const [file,hash]of Object.entries(controls.enginePins))assert.equal(sha256Hex(lf(readText(file))),hash,'ENGINE_PIN:'+file);
 if(verifyEngine)assert.deepEqual(buildControls(),controls,'ENGINE_REPLAY');
 return {sourceFiles:5,privateProposals:2,preciseCells:1,engineCastControls:verifyEngine?6:0,t1HongPlacement:'SOURCE_AMBIGUOUS',canonicalRegistrations:0,editorialApprovals:0,released:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validate()));
