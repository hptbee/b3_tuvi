import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_D_COMPLETION as descriptor,SUPPORTING_INDIVIDUAL_SUCCESSORS,SUPPORTING_SOURCE_CLOSURE_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle,writeBundle,runPrepare} from '../../scripts/release/prepare-ai-review.mjs';
import {verifyObservation} from '../../scripts/research/verify-supporting-d-capture.mjs';
import {createApp} from '../src/app.js';
import {applyRecordRevisions} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-d-canonical-completion/';
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),baseline=JSON.parse(read(dir+'baseline.json'));
const throughD=structuredClone(packet);throughD.records=throughD.records.slice(0,42);for(const id of [...Object.keys(SUPPORTING_INDIVIDUAL_SUCCESSORS.sources),...Object.keys(SUPPORTING_SOURCE_CLOSURE_1.sources)])delete throughD.sourceFiles[id];
const before=()=>{const p=structuredClone(throughD);p.records=p.records.slice(0,39);for(const id of Object.keys(descriptor.sources))delete p.sourceFiles[id];return p;};
test('three additions preserve every previous full record, source, decision and release entry',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,49);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,39))),baseline.recordObjectsSha256);
 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,packet.sourceFiles[k]])))),baseline.sourceFilesSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(inputs.aiLedger).entries.slice(0,39))),baseline.ledgerEntriesSha256);
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 assert.equal(sha256Hex(canonicalJson(artifact.stars.slice(0,39))),baseline.artifactEntriesSha256);
 assert.ok(artifact.stars.every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 assert.equal(appendPreparedSupportingCohort(before(),read,descriptor),JSON.stringify(throughD,null,2)+'\n');
});
test('exact source/content bundle bindings are valid, with no review or source/rights attestation',()=>{
 const intake=JSON.parse(read(dir+'intake.json'));
 for(const row of intake.records){
  const r=packet.records.find(r=>r.starId===row.starId),b=buildBundle('supporting',row.starId,{root});
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(row[k],r[k]);
  assert.equal(sha256Hex(canonicalJson(b)),row.canonicalBundleSha256);
  assert.equal(b.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');
  assert.throws(()=>writeBundle(root,'supporting',row.starId,b),/Full original source context/);
  assert.equal(runPrepare(['--library','supporting','--star',row.starId,'--dry-run'],{root}).reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');
  assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  const e=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===row.starId);assert.deepEqual(e.aiVerification,[]);
  assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});
test('natal source, identities, adverse scope and both explicit OR branches remain unchanged',()=>{
 const old=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-d-followup/drafts.authored.json'));
 for(const r of packet.records.slice(39,42)){
  const prior=old.records.find(p=>p.starId===r.starId);
  for(const field of ['overviewVi','favourableVi','unfavourableVi','conditionsVi','disputesVi'])assert.deepEqual(r.editorial[field],prior.editorial[field]);
  assert.deepEqual(r.conditions.map(({evidence,...c})=>c),prior.conditions);
  assert.equal(r.placement.origin,'NATAL');assert.equal(r.placement.yearDriver,'BIRTH_YEAR_BRANCH');
  assert.equal(r.sourceEvidence.pdfBytesIndependentlyRehashed,false);assert.equal(r.sourceEvidence.imageVerification,'NOT_PERFORMED');
  assert.equal(r.sourceEvidence.sourceAuthentication,'UNRESOLVED');
 }
 assert.equal(packet.records.find(r=>r.starId==='thieu_am').conditions[0].operandBinding,'NOT_EXECUTABLE');
 assert.equal(packet.records.some(r=>r.starId==='quan_phu_1ee7'),false);
 assert.equal(sha256Hex(read(old.originalProposal??'docs/engineering/release-preparation/supporting-cohort-d-followup/drafts.authored.json')),baseline.originalProposalLfSha256);
});
test('forged/missing source, changed claims and duplicate registration fail closed',()=>{
 for(const path of [descriptor.path,...new Set(Object.values(descriptor.sources))])for(const replacement of [null,read(path)+'changed']){
  assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===path?replacement:read(p),descriptor),/REGISTRATION_PIN|SOURCE_PIN/);
 }
 const changed=read(descriptor.path).replace('SOURCE_EXPLICIT_OR','SOURCE_EXPLICIT_AND');
 assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===descriptor.path?changed:read(p),descriptor),/REGISTRATION_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,descriptor),/SOURCE_COLLISION|IDENTITY/);
});
test('parsed-context verifier detects source, offsets and authentication mutations (synthetic mechanics only)',()=>{
 const observation={schema:'b3.parsed-source-observation/1',rawPdfSha256Verified:false,sourceUrl:'fixture-only',records:descriptor.ids.map(id=>({id,section:'fixture',range:[1,1],pdfPage1Based:1,originalLines:[{line:1,text:'synthetic clause'}]}))};
 const registration={records:descriptor.ids.map(starId=>({starId,sourceEvidence:{url:'fixture-only',localSourcePath:starId}})),sources:Object.fromEntries(descriptor.ids.map(id=>[id,{path:id,fileLfSha256:sha256Hex('synthetic clause\n'),rawPdfBytesIndependentlyRehashed:false,imageVerification:'NOT_PERFORMED',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',originalContext:{section:'fixture',pdfPage1Based:1,parserLinesInclusive:[1,1],clauseParserLinesInclusive:[1,1],parsedSectionLfSha256:sha256Hex('synthetic clause'),parsedClauseLfSha256:sha256Hex('synthetic clause'),anchorUtf8Offset:0,anchorUtf8Length:9}}]))};
 assert.equal(verifyObservation(observation,registration,()=> 'synthetic clause\n').rawPdfVerified,false);
 for(const [field,value,reason] of [['parsedSectionLfSha256','0'.repeat(64),'CONTEXT_HASH'],['parsedClauseLfSha256','0'.repeat(64),'CLAUSE_HASH'],['anchorUtf8Offset',100,'ANCHOR_MAPPING']]){
  const bad=structuredClone(registration);bad.sources[descriptor.ids[0]].originalContext[field]=value;assert.throws(()=>verifyObservation(observation,bad,()=> 'synthetic clause\n'),new RegExp(reason));
 }
 const forged=structuredClone(registration);forged.sources[descriptor.ids[0]].sourceAuthentication='AUTHENTICATED';assert.throws(()=>verifyObservation(observation,forged,()=> 'synthetic clause\n'),/EVIDENCE_LIMITS/);
});
test('real public HTTP is metadata-only for all three, digit identity is exact and private evidence stays unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of descriptor.ids)for(const query of ['', '?approved=1&includeDraft=true']){
  const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.publication.state,'withheld');assert.equal(body.starId,id);assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
 }
 for(const path of ['/api/supporting-stars/quan_phu_1ee7','/api/supporting-stars/quan_phu_f8','/api/supporting-stars/1quan_phu','/api/supporting-stars/quan_phu_%669','/'+descriptor.path,...new Set(Object.values(descriptor.sources).map(p=>'/'+p))])assert.equal((await fetch(base+path)).status,404,path);
});

test('digit-bearing Quan Phù revision keeps exact identity and cannot omit a genuine motivating report',()=>{
 const r=packet.records.find(r=>r.starId==='quan_phu_f9');
 const id=r.starId+'.r1';
 const rev={revisionId:id,starId:r.starId,base:Object.fromEntries(['recordId','contentDigest','sourceRevision','editorialVersion'].map(k=>[k,r[k]])),editorialVersion:r.editorialVersion+'+'+id,motivatedBy:{reportPath:aiReportPath(packet.libraryId,r.starId,r.contentDigest),reviewedDigest:r.contentDigest,decision:'rejected'},patch:{overviewVi:'TEST FIXTURE ONLY'},citationsUsed:['D4-PHU-0:1-1'],rationale:[{finding:'TEST FIXTURE',change:'TEST FIXTURE'}],author:{kind:'ai-agent',agent:'fixture',model:'fixture',method:'synthetic identity test'}};
 const apply=v=>applyRecordRevisions(inputs.packet,JSON.stringify({schema:'b3.star-record-revisions/1',libraryId:packet.libraryId,revisions:[v]}),{reports:{}});
 assert.equal(apply(rev).reason,'REVISION_REPORT_MISSING');
 assert.equal(apply({...rev,revisionId:'quan_phu_f.r1'}).reason,'REVISION_MALFORMED');
});
