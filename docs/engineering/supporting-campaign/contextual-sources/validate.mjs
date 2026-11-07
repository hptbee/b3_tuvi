// Private source-bound research checks. Never evaluates or registers interpretations.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {canonicalJson,sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
import {castLocalChart} from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
export const DIR='docs/engineering/supporting-campaign/contextual-sources';
export const root=fileURLToPath(new URL('../../../../',import.meta.url));
const lf=text=>text.replace(/\r\n/g,'\n');
const read=path=>lf(fs.readFileSync(root+path,'utf8'));
const digest=value=>sha256Hex(canonicalJson(value));
const PINS=Object.freeze({
 'candidates.authored.json':'ee9b01658bd3ecebc402331847ebaad7bd69c7d422f301d2c60e393abf1a18af',
 'sources.json':'d154401d86c3e5018429e7c8feaedfd1f05cf7e8dc02598c18078ed9c3910d74',
 'unregistered-audit.json':'ea692acfd294096e63bfd36b0d4ebd1a3e77f71b815bea2b057b239a2d6196cc',
 'engine-controls.json':'0ad29d4824a3f926389f20bfc7161b2f3da7abf9add568b145629002dd6c1ca7'
});
export function validateContextualSources(reader=read,{verifyEngine=true}={}){
 const load=name=>{const value=JSON.parse(reader(DIR+'/'+name));assert.equal(digest(value),PINS[name],'DEFINITION_PIN:'+name);return value;};
 const manifest=load('sources.json'),packet=load('candidates.authored.json'),audit=load('unregistered-audit.json'),controls=load('engine-controls.json');
 for(const [name,source]of Object.entries(manifest.sources)){
  assert.equal(source.path,DIR+'/evidence/'+name,'SOURCE_PATH');
  const text=reader(source.path);assert.equal(sha256Hex(text),source.fileLfSha256,'SOURCE_HASH:'+name);
  assert.equal(text.trimEnd().split('\n').length,source.lineCount,'SOURCE_LINES');
 }
 const span=e=>{
  const source=manifest.sources[e.source];assert.ok(source,'SOURCE_ID');
  assert.ok(Number.isInteger(e.startLine)&&e.startLine>=1&&e.endLine>=e.startLine&&e.endLine<=source.lineCount,'SPAN_RANGE');
  const text=reader(source.path).split('\n').slice(e.startLine-1,e.endLine).join('\n');
  assert.equal(sha256Hex(text),e.spanLfSha256,'SPAN_HASH');
 };
 const visit=value=>{
  if(!value||typeof value!=='object')return;
  if(Object.hasOwn(value,'spanLfSha256'))span(value);
  Object.values(value).forEach(visit);
 };
 assert.deepEqual(packet.records.map(r=>[r.starId,r.palaceId]),[['thien_khoc','tat_ach'],['thien_hu','tat_ach']]);
 for(const record of packet.records){
  visit(record);
  assert.equal(digest(record.editorial),record.editorialDigest,'EDITORIAL_DIGEST');
  assert.equal(record.predicateProposal.children[1].kind,'SOURCE_CONTEXT_UNRESOLVED');
  assert.equal(record.predicateProposal.children[1].onUnknown,'UNKNOWN');
  assert.equal(record.status.publication,'WITHHELD');
  assert.equal(record.status.canonicalRegistration,'NOT_REGISTERED');
  assert.equal(record.status.editorialReview,'NOT_PERFORMED');
  assert.equal(record.status.runtimeAuthority,'NONE');
 }
 assert.equal(packet.newCanonicalRecords+packet.newEditorialApprovals+packet.newReleased,0);
 assert.equal(sha256Hex(reader(audit.sourceSnapshot.path)),audit.sourceSnapshot.fileLfSha256,'AUDIT_SOURCE_SNAPSHOT');
 // Audit the fixed main snapshot, not a moving tracking ref or new parallel registrations.
 const baseArtifact=JSON.parse(execFileSync('git',['show',audit.baselineCommit+':backend/src/knowledge/stars/supporting-star-release.v1.json'],{cwd:root,encoding:'utf8'}));
 const canonical=new Set(baseArtifact.stars.map(r=>r.starId));
 const old=JSON.parse(reader(audit.sourceSnapshot.path));
 assert.deepEqual(audit.rows.map(r=>r.starId),old.rows.filter(r=>!canonical.has(r.starId)).map(r=>r.starId),'UNREGISTERED_IDENTITY_SET');
 assert.equal(canonical.size,51);assert.equal(audit.rows.length,28);
 for(const row of audit.rows){
  const index=Number(row.priorEvidence.pointer.split('/').at(-1));assert.equal(old.rows[index].starId,row.starId,'AUDIT_IDENTITY_POINTER');
 }
 if(verifyEngine)for(const witness of controls.observations){
  const chart=castLocalChart(witness.input);
  assert.equal(chart.calendar.certainty,witness.calendarCertainty,'ENGINE_CALENDAR');
  assert.equal(witness.class,'ENGINE_CAST');assert.equal(witness.actualInterpretationEvaluation,'NOT_IMPLEMENTED');
  if(witness.structuralMatch!==null){
   const starId=witness.id.startsWith('thien_khoc')?'thien_khoc':'thien_hu';
   const palace=chart.normalizedChart.palaces.find(p=>p.functionId==='tat_ach');
   assert.equal(palace.id,witness.palaceId,'ENGINE_PALACE');assert.equal(palace.branchId,witness.branchId,'ENGINE_BRANCH');
   assert.equal(palace.stars.some(s=>s.starId===starId),witness.structuralMatch,'ENGINE_HOST');
   // This is a source specification truth-table expectation, not an evaluator result.
   assert.equal(witness.formalConjunctionWithUnresolvedContext,witness.structuralMatch?'UNKNOWN':'FALSE');
  }else{
   assert.equal(chart.calendar.certainty,'BOUNDARY_UNCERTAIN');
   assert.equal(witness.formalConjunctionWithUnresolvedContext,'NOT_EVALUABLE');
  }
 }
 return {sourceCaptures:3,privateContextualProposals:2,baselineUnregisteredAudited:28,engineCastControls:verifyEngine?5:0,newCanonical:0,newApprovals:0,newReleased:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validateContextualSources()));
