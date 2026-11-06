import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_Y_KIEP,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),ids=['thien_y','kiep_sat'];
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,34);for(const id of Object.keys(SUPPORTING_Y_KIEP.sources))delete p.sourceFiles[id];return p;};
test('two complete individual entries append after unchanged34 records; no Han/alias or medical claim is invented',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,37);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,34))),'137cf629d94874232cb56a0187bd7711376b3a743e5e9bdb590604f962ca8243');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_Y_KIEP)).records,packet.records.slice(0,36));
 for(const id of ids){const r=packet.records.find(r=>r.starId===id);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.deepEqual(r.conditions,[]);}
 const k=packet.records.find(r=>r.starId==='kiep_sat');assert.ok(k.themes.every(t=>t.polarity==='unfavourable'));assert.match(k.editorial.unfavourableVi,/sát phạt giết chóc.*đâm chém, mổ cắt, châm chích/);assert.match(k.editorial.conditionsVi,/Mệnh hoặc Tật Ách.*so sánh có điều kiện, không phải bí danh/);
 assert.equal(packet.records.find(r=>r.starId==='thien_y').placement.leapMonthConvention,'UNRESOLVED_SOURCE_SILENT');
 for(const p of [SUPPORTING_Y_KIEP.path,...Object.values(SUPPORTING_Y_KIEP.sources)])assert.ok(SUPPORTING_ADDITION_FILES.includes(p));
});
test('missing/changed cohort or source bytes and duplicate identities fail closed',()=>{
 for(const bad of [null,read(SUPPORTING_Y_KIEP.path)+' ',read(SUPPORTING_Y_KIEP.path).replace('kiep_sat','dia_kiep')])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===SUPPORTING_Y_KIEP.path?bad:read(p),SUPPORTING_Y_KIEP),/REGISTRATION_PIN/);
 for(const source of Object.values(SUPPORTING_Y_KIEP.sources))for(const bad of [null,read(source)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===source?bad:read(p),SUPPORTING_Y_KIEP),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_Y_KIEP),/SOURCE_COLLISION|IDENTITY/);
});
test('Kiếp Sát engine positions match four literal independent natal triads over all twelve birth branches',()=>{
 // Tân Biên source, Tý0. Never use a production constant or calculated position as an oracle.
 const groups=[[[5,9,1],2],[[2,6,10],11],[[11,3,7],8],[[8,0,4],5]];
 for(const [branches,expected]of groups)for(const branch of branches)for(const gender of[1,-1]){
  const c=calculateTuVi(branch%2,branch+1,15,1,1,gender,false);
  assert.deepEqual(findStarOnChart(c.boxes,'Kiếp Sát').map(s=>s.index),[expected+1],`${branch}:${gender}`);
 }
 // Thiên Y's all-month/end-hour and silent-leap limitations reuse supportingPlacementAxes + F01 checks.
});
test('exact current review bundles verify source spans but no independent registered review or release exists',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-y-kiep-1/intake.json'));
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  for(const key of['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(row[key],r[key]);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  const e=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===id);assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.rights,{status:'UNRESOLVED'});assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});
 }
 assert.ok(deriveSupportingStarRelease(inputs).artifact.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
});
test('real HTTP discloses only WITHHELD metadata; source/private files and invented aliases remain unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(body),/sát phạt|cứu giải|reviewer|sourceRevision|contentDigest/);}
 for(const target of['/api/supporting-stars/dia_kiep_thu_hai','/'+SUPPORTING_Y_KIEP.path,'/'+SUPPORTING_Y_KIEP.sources['YK1-T1-KIEP'],'/.b3/ai-review/supporting/thien_y.json'])assert.equal((await fetch(base+target)).status,404);
});
