import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {SUPPORTING_SOURCE_CLOSURE_2 as d} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {effectiveLibraryText,applyRecordRevisions} from '../src/knowledge/stars/recordRevisions.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-source-closure-2/';
const t=readSupportingInputs(root),p=JSON.parse(t.packet),baseline=JSON.parse(read(dir+'baseline.json'));
const before=()=>{const b=structuredClone(p);b.records=b.records.slice(0,49);for(const k of Object.keys(d.sources))delete b.sourceFiles[k];return b;};
test('two source-scoped successors preserve all49 earlier full records, source definitions, decisions and releases',()=>{
 assert.equal(t.revisionProblem,null);assert.deepEqual(p.records.map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // Keep the historical checksum intact. Remove only the separately registered R7
 // successor in memory, prove the old49-record baseline, then replay that exact
 // rejection-motivated successor to account for the current wording identities.
 const r7Path='docs/knowledge/releases/supporting-stars-v1/revisions/REVISIONS-7.json';
 const r7=JSON.parse(t.revisions[r7Path]);assert.deepEqual(r7.revisions.map(r=>r.starId),['thien_tai','giai_than']);
 const earlier=Object.entries(t.revisions).filter(([path])=>path!==r7Path).sort(([a],[b])=>a.localeCompare(b)).map(([,text])=>text);
 const priorText=effectiveLibraryText(composeSupportingPacket(t.rawPacket,read),earlier,{reports:t.reports});
 const prior=JSON.parse(priorText);
 assert.equal(sha256Hex(canonicalJson(prior.records.slice(0,49))),baseline.recordsSha256);
 const replay=applyRecordRevisions(priorText,t.revisions[r7Path],{reports:t.reports});
 assert.equal(replay.reason,undefined,replay.detail);assert.deepEqual(JSON.parse(replay.text),p);
 const oldLedger=structuredClone(JSON.parse(t.aiLedger).entries.slice(0,49));
 for(const revision of r7.revisions){
  const old=prior.records.find(r=>r.starId===revision.starId),current=p.records.find(r=>r.starId===revision.starId);
  const report=JSON.parse(t.reports[revision.motivatedBy.reportPath]);
  assert.equal(report.starId,old.starId);assert.equal(report.reviewedDigest,old.contentDigest);assert.equal(report.decision,'rejected');
  for(const key of Object.keys(old).filter(k=>!['editorial','editorialVersion','sourceRevision','publicContent','contentDigest'].includes(k)))assert.deepEqual(current[key],old[key],old.starId+':'+key);
  const entry=oldLedger.find(e=>e.starId===old.starId);
  assert.ok(entry.aiVerification.some(d=>d.reportPath===revision.motivatedBy.reportPath&&d.reviewedDigest===old.contentDigest&&d.decision==='rejected'));
  assert.ok(entry.aiVerification.every(d=>d.reviewedDigest!==current.contentDigest),'no invented review of revised digest');
  for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(entry[key],current[key],old.starId+':'+key);
  // Restore only the three identity fields R7 changes. Every historical decision,
  // source/rights status and unrelated ledger entry remains under the old pin.
  for(const key of ['contentDigest','sourceRevision','editorialVersion'])entry[key]=revision.base[key];
 }

 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,p.sourceFiles[k]])))),baseline.sourceFilesSha256);
 assert.equal(sha256Hex(canonicalJson(oldLedger)),baseline.ledgerEntriesSha256);
 const a=deriveSupportingStarRelease(t).artifact;assert.equal(sha256Hex(canonicalJson(a.stars.slice(0,49))),baseline.artifactEntriesSha256);assert.equal(a.stars.filter(r=>r.publication==='released').length,baseline.released);assert.ok(a.stars.slice(49).every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,d)),{...p,records:p.records.slice(0,51)});
});
test('exact-current private bundles retain complete source sections and require genuine review',()=>{
 for(const row of JSON.parse(read(dir+'handoff.json')).records){const r=p.records.find(r=>r.starId===row.starId),b=buildBundle('supporting',row.starId,{root});
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(row[k],r[k]);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
  assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.ok(b.citations.some(c=>c.startLine===1&&c.endLine===(row.starId==='thien_khong'?4:3)));
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  const e=JSON.parse(t.aiLedger).entries.find(e=>e.starId===row.starId);assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});
test('Thiên Không natal-year identity never aliases hour-based Địa Không or executes compound/cohost prose',()=>{
 const r=p.records.find(r=>r.starId==='thien_khong'),earth=p.records.find(r=>r.starId==='dia_khong');assert.equal(r.nameHan,'天空');assert.equal(earth.nameHan,'地空');assert.deepEqual(r.aliases,[]);assert.deepEqual(r.attributes,{});assert.equal(r.placement.driver,'BIRTH_YEAR_BRANCH');assert.equal(r.placement.formulaChanged,false);
 assert.deepEqual(r.conditions.map(c=>c.samePalaceCohostSourceName),['Đào','Hồng']);assert.ok(r.conditions.every(c=>c.functionalPalaceVi==='Mệnh'&&c.operandBinding==='NOT_EXECUTABLE'));
 assert.match(r.editorial.unfavourableVi,/nhưng chẳng làm nên việc gì/);assert.match(r.editorial.unfavourableVi,/xảo trá cùng đa mưu, túc trí/);assert.match(r.editorial.favourableVi,/ẩn dật, tu hành/);
 assert.ok(r.excludedScopes.some(e=>e.kind==='QUANJI_ERZHU_LUC_TON_COMPOUND_NOT_INTERPRETED'));assert.match(read(d.sources['SC2-T1-KHONG']),/tọa chủ/);
});
test('Đào Hoa individually attributed predicates retain exact birth-year alternatives, physical branches and terse scope',()=>{
 const r=p.records.find(r=>r.starId==='dao_hoa');assert.equal(r.nameHan,'桃花殺');assert.deepEqual(r.aliases,[]);assert.equal(r.conditions.length,2);
 assert.deepEqual(r.conditions.map(c=>[c.birthYearBranchTokens,c.physicalBranchToken]),[[['申','子','辰'],'酉'],[['亥','卯','未'],'子']]);
 for(const [i,clause]of ['申子辰雞亂人倫','亥卯未鼠當頭忌'].entries()){const th=r.themes[i],span=th.subjectUtf8Span,line=read(d.sources['SC2-Q-DAO']).split('\n')[1];assert.equal(Buffer.from(line).subarray(span.startByte,span.startByte+span.lengthBytes).toString(),clause);assert.equal(th.conditional,true);assert.equal(th.polarity,'unfavourable');const c=r.conditions[i];assert.equal(c.notDayBranch,true);assert.equal(c.notViewingYear,true);assert.equal(c.notFunctionalPalace,true);assert.equal(c.operandBinding,'NOT_EXECUTABLE');}
 assert.ok(r.excludedScopes.some(e=>e.kind==='OTHER_SIX_YEAR_BRANCHES_PLACEMENT_ONLY_NO_MEANING_HERE'));assert.match(r.editorial.unfavourableVi,/chỉ dùng lời kỵ, không nói rõ sự việc/);
});
test('missing or changed source, wrong identity, widening conditional clauses and duplicate registration fail closed',()=>{
 for(const path of [d.path,...new Set(Object.values(d.sources))])for(const value of [null,read(path)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===path?value:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 for(const [from,to]of [['BIRTH_YEAR_BRANCH','BIRTH_HOUR_BRANCH'],['NOT_EXECUTABLE','APPLIES'],['亂人倫','吉利'],['dao_hoa','hong_loan']]){const bad=read(d.path).replace(from,to);assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?bad:read(f),d),/REGISTRATION_PIN/);}
 assert.throws(()=>appendPreparedSupportingCohort(p,read,d),/SOURCE_COLLISION|IDENTITY/);
});
test('real canonical HTTP and query flags expose metadata only; private sources and annual aliases stay inaccessible',async task=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});task.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of d.ids)for(const q of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+q),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,id);assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);}
 for(const path of [d.path,...new Set(Object.values(d.sources))])assert.equal((await fetch(base+'/'+path)).status,404);
 for(const path of ['/api/supporting-stars/annual_thien_khong','/api/supporting-stars/annual_dao_hoa','/.b3/ai-review/supporting/dao_hoa.json'])assert.equal((await fetch(base+path)).status,404);
});
