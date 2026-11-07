// Actual canonical derivation, preserved history, bounded captures and privacy.
// No real review or approval is created by these tests.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import{fileURLToPath}from'node:url';
import{readSupportingInputs,deriveSupportingStarRelease}from'../../backend/scripts/buildStarRelease.mjs';
import{composeSupportingPacket}from'../../backend/src/knowledge/stars/supportingAdditions.js';
import{SUPPORTING_COHORT_A_PATH,SUPPORTING_COHORT_A_SOURCES}from'../../backend/src/knowledge/stars/supportingRegistrations.js';
import{buildSupportingPublicContent}from'../../backend/src/knowledge/stars/supportingStarContent.js';
import{canonicalJson,sha256Hex}from'../../backend/src/knowledge/stars/starContent.js';
import{defaultSupportingStarRelease}from'../../backend/src/knowledge/stars/supportingStarRelease.js';
import{buildBundle,writeBundle}from'./prepare-ai-review.mjs';
import{createApp}from'../../backend/src/app.js';
import {prepareCohortA} from './prepare-cohort-a-review.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),dir='docs/engineering/release-preparation/cohort-a-tai-giai-canonical/';
const raw=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n'),json=p=>JSON.parse(raw(p));
const texts=readSupportingInputs(root),packet=JSON.parse(texts.packet),baseline=json(dir+'baseline.json'),handoff=json(dir+'handoff.json');

test('proof: all 37 prior records, source definitions, ledger and artifact entries are unchanged',()=>{
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,37))),baseline.recordObjectsSha256);
 const oldSources=Object.fromEntries(baseline.sourceKeys.map(key=>[key,packet.sourceFiles[key]]));
 assert.equal(sha256Hex(canonicalJson(oldSources)),baseline.sourceDefinitionsSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(texts.aiLedger).entries.slice(0,37))),baseline.ledgerEntriesSha256);
 const artifact=deriveSupportingStarRelease(texts).artifact;
 assert.equal(sha256Hex(canonicalJson(artifact.stars.slice(0,37))),baseline.artifactEntriesSha256);
 assert.equal(packet.records.length,45);assert.ok(artifact.stars.every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 const original=json('docs/engineering/release-preparation/supporting-ten-star-scope/thien-tai.authored.json').records[0];
 assert.deepEqual(packet.records.find(r=>r.starId==='thien_tai').publicContent,buildSupportingPublicContent(original));
 assert.equal(packet.records.find(r=>r.starId==='thien_tai').contentDigest,'ae121c5baee2205b091b5994f594dc65fec112b2ae7ab2f4819fb18b608d72a8');
});
test('evidence: complete conditions and group scope stay distinct without executable rules',()=>{
 const tai=packet.records.find(r=>r.starId==='thien_tai'),giai=packet.records.find(r=>r.starId==='giai_than');
 assert.equal(tai.conditions.length,5);assert.ok(tai.conditions.every(c=>c.kind==='SOURCE_PROSE_ONLY'));
 assert.equal(giai.classification.value,'unclassified');assert.deepEqual(giai.attributes.element.values,['Mộc']);
 assert.deepEqual(giai.themes.map(t=>t.polarity),['unfavourable']);assert.equal(giai.conditions.filter(c=>c.kind==='SOURCE_PROSE_ONLY').length,1);
 const group=giai.conditions.filter(c=>c.kind==='SOURCE_GROUP_CONTEXT_UNRESOLVED_INDIVIDUAL_ATTRIBUTION');
 assert.equal(group.length,2);assert.ok(group.every(c=>c.individualApplicability==='UNRESOLVED_NOT_EXCLUDED'));
 assert.equal(giai.conditions.filter(c=>c.kind==='SOURCE_PROFILE_SCOPE_ONLY').length,1);assert.equal(giai.nameHan,null);assert.deepEqual(giai.aliases,[]);
 for(const r of [tai,giai])assert.deepEqual(r.sourceFamilies,['VN_TAN_BIEN']);
});
test('bundles: every original anchor/context is available, never an editorial approval',()=>{
 const expected={thien_tai:['T1_TAI_HEADER','T1_TAI_C1','T1_TAI_C2','T1_TAI_C3','T1_TAI_C4','T1_TAI_C5'],giai_than:['T1_GIAI_HEADER','T1_GIAI_C1','T1_GIAI_C2','T1_GIAI_C3','T1_GIAI_PLACEMENT']};
 for(const row of handoff.records){
  const b=buildBundle('supporting',row.starId,{root});assert.equal(b.contentDigest,row.contentDigest);assert.equal(b.sourceRevision,row.sourceRevision);
  assert.equal(sha256Hex(canonicalJson(b)),row.bundleSha256);assert.deepEqual(b.citations.map(c=>c.source).sort(),expected[row.starId].sort());
  assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  for(const c of b.citations.filter(c=>c.sourceDefinition.witnessKind==='bounded_original_pdf_anchor_capture')){
   assert.equal(c.sourceDefinition.captureScope,'VERBATIM_MINIMAL_ANCHOR_NOT_COMPLETE_SOURCE_CLAUSE');
   assert.match(c.sourceDefinition.originalContext.requirement,/FULL_ORIGINAL_PDF_SECTION_REQUIRED/);
  }
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});assert.match(b.reportTemplate.decision,/^</);
  const e=JSON.parse(texts.aiLedger).entries.find(e=>e.starId===row.starId);assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});
test('tampering: changed registration, source path and cross-record substitution are refused',()=>{
 const frozen=raw('docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json');
 for(const change of [()=>null,s=>s+' ',s=>s.replace('thien_tai','loc_ton'),s=>s.replace('t1-tai-anchors.txt','../../secret')]){
  const requests=[];assert.throws(()=>composeSupportingPacket(frozen,p=>{requests.push(p);return p===SUPPORTING_COHORT_A_PATH?change(raw(p)):raw(p);}),/REGISTRATION_PIN/);
  assert.equal(requests.at(-1),SUPPORTING_COHORT_A_PATH);
 }
 for(const source of new Set(Object.values(SUPPORTING_COHORT_A_SOURCES)))assert.throws(()=>composeSupportingPacket(frozen,p=>p===source?'altered':raw(p)),/SOURCE_PIN/);
 assert.equal(composeSupportingPacket(frozen,p=>raw(p).replace(/\n/g,'\r\n')),texts.packet);
});
test('runtime: public envelopes expose no draft, source or review data',()=>{
 for(const {starId}of handoff.records){const r=defaultSupportingStarRelease.entry(starId);assert.equal(r.publication.state,'withheld');assert.deepEqual(Object.keys(r).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(r),/sourceRevision|reviewer|sourceDefinition|reportTemplate|[㐀-鿿]/u);}
});
test('existing intake: three unchanged canonical records have reproducible current review bundles',()=>{
 prepareCohortA();
 const intake=json(dir+'existing-intake.json');
 assert.deepEqual(intake.records.map(r=>r.starId),['quoc_an','thien_tru','thien_tho']);
 for(const row of intake.records){
  const b=buildBundle('supporting',row.starId,{root});
  assert.equal(b.contentDigest,row.contentDigest);assert.equal(b.sourceRevision,row.sourceRevision);
  assert.equal(b.editorialVersion,row.editorialVersion);assert.equal(sha256Hex(canonicalJson(b)),row.bundleSha256);
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  assert.equal(row.reviewState,'REVIEW_NOT_PERFORMED');
 }
});
test('HTTP: real private bundle creation does not release content or expose files',async t=>{
 for(const {starId}of handoff.records)writeBundle(root,'supporting',starId,buildBundle('supporting',starId,{root}));
 const s=createApp({publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{s.once('listening',resolve);s.once('error',reject);});t.after(()=>new Promise(resolve=>s.close(resolve)));
 const base=`http://127.0.0.1:${s.address().port}`;
 for(const row of handoff.records){for(const q of ['', '?approved=true&includeDraft=1']){const r=await fetch(base+'/api/supporting-stars/'+row.starId+q),b=await r.json();assert.equal(r.status,200);assert.equal(b.publication.state,'withheld');assert.deepEqual(Object.keys(b).sort(),['displayName','publication','schema','scope','starId']);}assert.equal((await fetch(base+'/'+row.localBundle)).status,404);}
});
