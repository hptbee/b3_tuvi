// Offline source/identity and geometry integrity only; no new interpreter or publication.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {canonicalJson,sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
import {buildControls,root,DIR} from './build-controls.mjs';
const lf=s=>s.replaceAll('\r\n','\n'),read=file=>lf(fs.readFileSync(root+file,'utf8'));
const digest=value=>sha256Hex(canonicalJson(value));
const PINS=Object.freeze({
  "sources.json": "ae6ea5cffac52ab20e48888ac518ea8f55bdc2053c64392881cbea88d0015c5e",
  "candidates.authored.json": "f2c6f8263748a4bdd5d8f8ecfce01eeed57f324752abad9fce406081e46770d0",
  "engine-controls.json": "27f042dfd43522431e8bbb3769c829282251aa4c2b7e429351970a991bf6b787"
});
export function validate(readText=read,{verifyEngine=true}={}){
 const load=file=>{const value=JSON.parse(readText(DIR+'/'+file));assert.equal(digest(value),PINS[file],'DEFINITION_PIN:'+file);return value;};
 const sources=load('sources.json'),packet=load('candidates.authored.json'),controls=load('engine-controls.json');
 assert.equal(sources.workingPdf.sha256,'941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');
 assert.equal(sources.sourceAuthentication,'UNRESOLVED');assert.equal(sources.rights,'UNRESOLVED');assert.equal(sources.imageVerification,'NOT_PERFORMED');
 for(const source of Object.values(sources.sources)){
  const text=lf(readText(source.path));assert.equal(sha256Hex(text),source.fileLfSha256,'SOURCE_HASH:'+source.path);
  assert.equal(text.endsWith('\n'),false,'SOURCE_TERMINAL_LF');assert.equal(text.split('\n').length,source.physicalLineCount,'SOURCE_LINES');
 }
 const reference=sources.placementEvidence,placementText=lf(readText(reference.path));assert.equal(sha256Hex(placementText),reference.fileLfSha256,'PLACEMENT_REFERENCE_HASH');
 const placement=JSON.parse(placementText);
 for(const [id,pointer]of Object.entries(reference.rows)){
  const row=placement.rows[Number(pointer.split('/').at(-1))];assert.equal(row.starId,id,'PLACEMENT_IDENTITY');assert(row.archivedComparisons.some(r=>r.profile==='T1_TANBIEN'&&r.classification==='MATCH'),'FINITE_T1_SCOPE');
 }
 const contract=sources.nativeSexContract;assert.equal(sha256Hex(lf(readText(contract.path))),contract.fileLfSha256,'EXISTING_NATIVE_SEX_CONTRACT');
 assert.deepEqual(contract.inputEncoding,{'1':'male','-1':'female'});assert.equal(contract.missingOrInconsistent,'UNRESOLVED');
 const span=e=>{
  const source=sources.sources[e.source];assert(source,'SOURCE_ID');const lines=lf(readText(source.path)).split('\n');
  assert(Number.isInteger(e.startLine)&&Number.isInteger(e.endLine)&&e.startLine>=1&&e.endLine>=e.startLine&&e.endLine<=lines.length,'SOURCE_RANGE');
  const selected=lines.slice(e.startLine-1,e.endLine).join('\n');assert.equal(sha256Hex(selected),e.spanLfSha256,'SOURCE_SPAN_HASH');return selected;
 };
 assert.deepEqual(packet.records.map(r=>[r.starId,r.palaceId,r.cohostStarIds]),[['thai_tue','menh',['hoa_cai']],['tuong_quan','menh',[]]]);
 const expected=[[{op:'star_present',target:'menh',starId:'thai_tue'},{op:'star_present',target:'menh',starId:'hoa_cai'}],[{op:'star_present',target:'menh',starId:'tuong_quan'},{op:'native_sex',sex:'female'}]];
 for(const [i,record]of packet.records.entries()){
  assert.equal(record.sourceClause,span(record.sourceEvidence));record.sourceContextEvidence.forEach(span);
  assert.equal(record.predicateProposal.op,'and');assert.deepEqual(record.predicateProposal.items,expected[i]);
  record.predicateProposal.nodeEvidence.forEach(n=>span(n.evidence));assert.equal(record.exclusion,null);
  assert.equal(record.predicateProposal.onUnknownOperand,'UNKNOWN');assert.equal(record.predicateProposal.onUncertainNatalCalendar,'NOT_EVALUABLE');
  assert.equal(record.valenceProposal.value,'UNFAVOURABLE');assert.equal(digest(record.editorial),record.editorialDigest,'EDITORIAL_DIGEST');
  assert.deepEqual(record.status,{canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',publication:'WITHHELD',runtimeAuthority:'NONE',actualInterpretationEvaluation:'NOT_IMPLEMENTED'});
 }
 assert.equal(packet.newCanonicalRecords+packet.newEditorialApprovals+packet.newReleased,0);
 assert.equal(controls.syntheticMissingSex.class,'SYNTHETIC_MISSING_OPERAND_REQUIREMENT');assert.equal(controls.syntheticMissingSex.actualInterpretationEvaluation,'NOT_IMPLEMENTED');
 for(const [file,hash]of Object.entries(controls.enginePins))assert.equal(sha256Hex(lf(readText(file))),hash,'ENGINE_PIN:'+file);
 if(verifyEngine)assert.deepEqual(buildControls(),controls,'ENGINE_REPLAY');
 return {sourceFiles:3,privateProposals:2,preciseCells:2,engineCastControls:verifyEngine?8:0,newCanonicalRegistrations:0,editorialApprovals:0,released:0,nativeSexMissing:'UNRESOLVED_NOT_FALSE'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validate()));
