// Shared read-only gate for the eight Phase 13 draft research packets.
// Uses the canonical source/content builders, never writes or authorizes records.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {cohortRecords,P13F_J1_DRAFT_REGISTRATIONS} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
import {MAJOR_COMPLETION_COHORTS} from '../../backend/src/knowledge/v3Release/majorCompletionCohorts.js';
import {v3Base} from '../../backend/src/knowledge/v3Release/v3Policy.js';

const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const ROOT_PATH='docs/knowledge/research/';
const PACKETS=Object.freeze({
 'v3-p2-major-p13c1-co1-nonnet': [25,'J2',['units.json']],
 'v3-p2-major-p13c2-co1-nonnet': [20,'J2',['units.json']],
 'v3-p2-major-p13c3-co1-nonnet': [24,'J2',['units.json']],
 'v3-p2-major-p13e1-menh': [48,'J2',['units.json']],
 'v3-p2-major-p13e2-4pal': [48,'J2',['units.json']],
 'v3-p2-major-p13e3-7pal-j2': [48,'J2',['units.json']],
 'v3-p2-major-p13f-p2br-dn-ext': [4,'J2',['units.json']],
 'v3-p2-supporting-p13f-j1-sup': [7,'J1',['qa-assistants-units.json','juan1-fawei-units.json']],
});
export const readRepo=relative=>fs.readFileSync(path.join(ROOT,relative),'utf8');
const json=(read,relative)=>parseStrictJson(read(relative).replaceAll('\r\n','\n'));
export function validatePhase13Packet(packet,read=readRepo){
 assert.ok(Object.hasOwn(PACKETS,packet),'PHASE13_RESEARCH_PACKET_SCOPE');
 const [expectedCount,source,filenames]=PACKETS[packet];
 const expectedPaths=filenames.map(name=>ROOT_PATH+packet+'/'+name);
 const pins=[...MAJOR_COMPLETION_COHORTS,...P13F_J1_DRAFT_REGISTRATIONS].filter(p=>expectedPaths.includes(p.units));
 assert.deepEqual(pins.map(p=>p.units),expectedPaths,'exact registered packet files');
 const seen=new Set();
 const records=[];
 for(const pin of pins){
  const raw=json(read,pin.units);
  assert.equal(raw.schema,source==='J1'?'b3.supporting-p2-source-units/1':'b3.major-completion-p2-source-units/1');
  // The source document remains a proposal even though registration is now
  // canonical WITHHELD. Its original wording and bytes are not rewritten.
  assert.equal(raw.scope,'PROPOSED_NOT_REGISTERED_WITHHELD');
  assert.equal(raw.releaseAuthority,'NONE');
  assert.deepEqual(raw.units.map(u=>u.unitId),pin.unitIds);
  for(const u of raw.units){
   assert.ok(!seen.has(u.unitId),'duplicate unit');seen.add(u.unitId);
   assert.equal(u.locator.source,source);
   assert.equal(u.status.sourceAuthentication,'UNRESOLVED');
   assert.equal(u.status.rights,'UNRESOLVED');
   if(Object.hasOwn(u.status,'expertVerified'))assert.equal(u.status.expertVerified,false);
  }
  const derived=cohortRecords(read,pin); // exact cohort, units, source/span, condition and editorial checks
  assert.deepEqual(derived.map(r=>r.definition.unitId),pin.unitIds);
  for(const r of derived){
   assert.equal(v3Base.recordProblem(r),null,'canonical definition/content identity');
   if(pin.definitions)assert.equal(r.sourceRevision,pin.definitions[r.definition.unitId]);
   if(pin.contentDigests)assert.equal(r.contentDigest,pin.contentDigests[r.definition.unitId]);
   assert.equal(r.definition.sourceAuthentication,'UNRESOLVED');
   assert.equal(r.definition.rights,'UNRESOLVED');
   records.push(r);
  }
 }
 assert.equal(records.length,expectedCount);
 const roster=json(read,'backend/private/integrationHub/phase13-withheld-registration-roster.v1.json');
 const artifact=json(read,'backend/src/knowledge/v3Release/v3-release.v1.json');
 const ledger=json(read,'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
 const current=new Set(roster.newRegistration.unitIds);
 for(const r of records){
  assert.ok(current.has(r.definition.unitId),'exact WITHHELD roster');
  const publicRows=artifact.candidates.filter(c=>c.candidateId===r.starId);
  assert.deepEqual(publicRows,[{candidateId:r.starId,publication:'withheld'}]);
  const rows=ledger.entries.filter(e=>e.starId===r.starId);
  assert.equal(rows.length,1);
  const e=rows[0];
  for(const k of ['starId','recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(e[k],r[k],k);
  assert.deepEqual(e.aiVerification,[]);
  assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});
  assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
 return Object.freeze({packet,units:records.length,source,publication:'WITHHELD',releasePermission:'NONE'});
}
