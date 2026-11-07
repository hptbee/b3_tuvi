import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {SUPPORTING_SOURCE_CLOSURE_1 as d} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-source-closure-1/';
const t=readSupportingInputs(root),p=JSON.parse(t.packet),baseline=JSON.parse(read(dir+'baseline.json'));
const canonicalText=composeSupportingPacket(t.rawPacket,read),canonical=JSON.parse(canonicalText);
const preReviewInputs={...t,packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(LIBRARIES.supportingStarsV1,canonicalText,null)),reports:{}};
const before=()=>{const b=structuredClone(canonical);b.records=b.records.slice(0,45);for(const k of Object.keys(b.sourceFiles))if(Object.hasOwn(d.sources,k)||k.startsWith('SC2-'))delete b.sourceFiles[k];return b;};
test('four scoped source successors preserve all45 earlier full records, sources, decisions and releases',()=>{
 assert.equal(t.revisionProblem,null);assert.deepEqual(p.records.map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assert.deepEqual(canonical.records.map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // Registration baseline: pre-revision records, sources and a decision-free ledger/artifact, byte-exact.
 assert.equal(sha256Hex(canonicalJson(canonical.records.slice(0,45))),baseline.recordsSha256);
 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,canonical.sourceFiles[k]])))),baseline.sourceFilesSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(preReviewInputs.aiLedger).entries.slice(0,45))),baseline.ledgerEntriesSha256);
 const a=deriveSupportingStarRelease(preReviewInputs).artifact;assert.equal(sha256Hex(canonicalJson(a.stars.slice(0,45))),baseline.artifactEntriesSha256);assert.ok(a.stars.every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,d)),{...canonical,records:canonical.records.slice(0,49),sourceFiles:Object.fromEntries(Object.entries(canonical.sourceFiles).filter(([k])=>!k.startsWith('SC2-')))});
});
test('each exact-current private input includes heading, full verse and natal prose, never an approval',()=>{
 for(const row of JSON.parse(read(dir+'handoff.json')).records){const r=p.records.find(r=>r.starId===row.starId),b=buildBundle('supporting',row.starId,{root});
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(row[k],r[k]);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
  assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.ok(b.citations.some(c=>c.startLine===1&&c.endLine===3&&c.lines.length===3));
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  const e=JSON.parse(t.aiLedger).entries.find(e=>e.starId===row.starId);assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});
test('individual named UTF8 clauses stay distinct and Tân/Quý condition never becomes universal or executable',()=>{
 const [quan,phuong,long,phuc]=d.ids.map(id=>p.records.find(r=>r.starId===id));
 const expected={thien_quan:'其人貴顯可先知。',phuong_cac:'鳳閣戌上逆數子，遇至生年是吉神。',long_tri:'龍池起子順行辰，生年便是福元真，',thien_phuc:'辛癸逢蛇爵祿優。'};
 for(const r of [quan,phuong,long,phuc]){const th=r.themes[0],e=th.evidence[0],line=read(p.sourceFiles[e.source].path).split('\n')[1],span=th.subjectUtf8Span;assert.equal(Buffer.from(line).subarray(span.startByte,span.startByte+span.lengthBytes).toString(),expected[r.starId]);assert.deepEqual(r.aliases,[]);assert.deepEqual(r.attributes,{});assert.equal(r.classification.value,'unclassified');assert.equal(r.sourceEvidence.printEditionIdentification,'UNVERIFIED');assert.ok(r.excludedScopes.some(e=>e.kind==='T1_SHARED_GROUP_MEANINGS_NOT_DISTRIBUTED'));}
 assert.equal(phuc.themes[0].conditional,true);assert.deepEqual(phuc.conditions[0].birthYearStemTokens,['辛','癸']);assert.deepEqual(phuc.conditions[0].birthYearStemsVi,['Tân','Quý']);assert.equal(phuc.conditions[0].physicalBranchToken,'巳');assert.equal(phuc.conditions[0].notViewingYear,true);assert.equal(phuc.conditions[0].operandBinding,'NOT_EXECUTABLE');
 assert.ok(phuc.excludedScopes.some(e=>e.kind==='OTHER_EIGHT_STEMS_HAVE_PLACEMENT_BUT_NO_MEANING_CLAUSE_HERE'));assert.match(phuc.editorial.conditionsVi,/Tân hoặc Quý/u);
});
test('missing, forged, changed source, widened condition or duplicate registration fails closed',()=>{
 for(const path of [d.path,...new Set(Object.values(d.sources))])for(const value of [null,read(path)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===path?value:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 const bad=read(d.path).replace('ENUMERATED_SOURCE_ALTERNATIVES','UNCONDITIONAL');assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?bad:read(f),d),/REGISTRATION_PIN/);assert.throws(()=>appendPreparedSupportingCohort(p,read,d),/SOURCE_COLLISION|IDENTITY/);
});
test('real HTTP is metadata-only; no private source, main-star alias or draft flags authorize content',async task=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});task.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of d.ids)for(const q of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+q),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,id);assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);}
 for(const path of [d.path,...new Set(Object.values(d.sources))])assert.equal((await fetch(base+'/'+path)).status,404);
 for(const path of ['/api/supporting-stars/thien_phu','/api/stars/thien_phuc','/.b3/ai-review/supporting/thien_quan.json','/api/supporting-stars/annual_thien_quan'])assert.equal((await fetch(base+path)).status,404);
});
