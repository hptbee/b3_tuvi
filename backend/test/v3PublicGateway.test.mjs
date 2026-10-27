// Actual public HTTP + existing V3 compiler/Rule E, with SYNTHETIC isolated review inputs only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {createV3ReleaseRuntime,defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {PILOT_TOKEN,PILOT_UNIT_ID} from '../src/knowledge/v3Release/v3Content.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),input={day:10,month:3,year:1993,hour:12,gender:1},selection={starId:'tham_lang',palaceId:'phuc_duc'};
const real=readV3Inputs(V3_LIBRARY,root),NOW=Date.parse('2026-10-27T00:00:00Z');
const approved=()=>aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[PILOT_TOKEN]});
const runtimeOf=inputs=>createV3ReleaseRuntime(inputs,JSON.stringify(deriveV3Release(inputs,{now:NOW}).artifact),{root,now:NOW});
async function host(t,runtime){const app=createApp({v3Release:runtime,publicRateLimit:{maxRequests:1000}}),server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));const url=`http://127.0.0.1:${server.address().port}`;return {url,post:(body={input,selection},path='/api/released-interpretations/v3')=>fetch(url+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})};}
const privatePattern=/H-MC-|H-HOUR-|NATAL_RELATION|P2:|v3u-|CSI-v|REL-R|docs\/|reviewer|profileId|aiVerification|contentDigest|sourceRevision|editorialVersion|reportPath|rights|QING_IZTRO|勞心不安/u;
test('default public endpoint stays none_released under every client/query flag; errors/private paths disclose no source',async t=>{
 const h=await host(t,defaultV3Release);assert.equal(defaultV3Release.releasedCount(),0);
 for(const query of ['','?preview=1','?released=true&unit=P2%3Atham_lang%3Aphuc_duc%3A2','?internal=1&debug=true']){
  const res=await h.post({input,selection},'/api/released-interpretations/v3'+query);assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');const body=await res.json();assert.equal(body.availability,'none_released');assert.deepEqual(body.interpretations,[]);assert.doesNotMatch(JSON.stringify(body),privatePattern);
 }
 for(const body of [{input,selection,unitId:'H-MC-03'},{input,selection,sourceProfile:'T1_TANBIEN'},{input,selection,boxes:[]},{input:{...input,boxes:[]},selection},{input,selection:{...selection,unitId:PILOT_UNIT_ID}},{input,selection:{starId:'tu_vi',palaceId:'made_up'}},{input:{...input,year:null},selection}]){const r=await h.post(body);assert.equal(r.status,400);assert.doesNotMatch(await r.text(),privatePattern);}
 for(const p of ['/api/released-interpretations/v3/H-MC-03','/docs/knowledge/research/v3-p5-domain-completeness/units.authored.json','/__internal/v3-preview','/api/v3-preview','/docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json','/api/released-interpretations/v3/unknown']){const r=await fetch(h.url+p);assert.equal(r.status,404);assert.doesNotMatch(await r.text(),privatePattern);}
});
test('explicit released fixture serves only selected pilot on an authoritative real chart; all adverse conditions/disclosures remain',async t=>{
 const runtime=runtimeOf(approved()),h=await host(t,runtime);assert.equal(runtime.releasedCount(),1);
 const res=await h.post();assert.equal(res.status,200);const dto=await res.json();assert.equal(dto.availability,'released');assert.equal(dto.interpretations.length,1);
 const c=dto.interpretations[0];assert.equal(c.polarity,'unfavourable');assert.ok(c.paragraphs[0].includes('phúc mỏng'));assert.ok(c.conditionVi.includes('Liêm Trinh'));assert.ok(c.exclusionVi.includes('không nêu'));assert.ok(c.cautionVi.includes('không phải'));assert.ok(c.relationNoticeVi.includes('chưa thống nhất'));assert.ok(c.attributionVi.includes('Toàn Thư'));assert.equal(c.applicability,'APPLIES');assert.doesNotMatch(JSON.stringify(dto),privatePattern);
 for(const selected of [{starId:'tu_vi',palaceId:'phuc_duc'},{starId:'tham_lang',palaceId:'menh'}]){const r=await h.post({input,selection:selected});const d=await r.json();assert.equal(d.availability,'no_applicable');assert.deepEqual(d.interpretations,[]);}
 const other=await h.post({input:{...input,hour:2},selection});assert.equal((await other.json()).interpretations.length,0);
});
test('missing/stale/rejected/malformed reviews and artifact/source/digest mismatches cannot serve even forged release text',()=>{
 const ok=approved(),artifact=deriveV3Release(ok,{now:NOW}).artifact;
 const empty=x=>assert.equal(createV3ReleaseRuntime(x,JSON.stringify(artifact),{root,now:NOW}).releasedCount(),0);
 empty(real);
 for(const mutate of [x=>x.aiLedger=null,x=>x.reports={},x=>x.packet='{}',x=>x.aiReviewers='{}',x=>{const l=JSON.parse(x.aiLedger);l.entries[0].aiVerification[0].reviewedDigest='0'.repeat(64);x.aiLedger=JSON.stringify(l);},x=>{const p=JSON.parse(x.packet);p.records[0].definition.anchors.cohostStarIds=[];x.packet=JSON.stringify(p);}]){const x=structuredClone(ok);mutate(x);empty(x);}
 for(const mutate of [a=>a.libraryId='star-library-v2',a=>a.candidates[0].candidateId='CSI-v1-tu_vi-phuc_duc-08',a=>a.candidates[0].publicContent.cautionVi='',a=>a.candidates[0].contentDigest='0'.repeat(64),a=>a.candidates.push(a.candidates[0]),a=>a.candidates[0].publicContent.reviewer='forged']){const a=structuredClone(artifact);mutate(a);assert.equal(createV3ReleaseRuntime(ok,JSON.stringify(a),{root,now:NOW}).releasedCount(),0);}
 const rejected=aiFixtureTexts(V3_LIBRARY,real.packet,{edit({review}){review(PILOT_TOKEN,{decision:'rejected'});}});empty(rejected);
});
test('real existing V3 path, source-defined negative and unsupported contested/missing outcomes never promote APPLIES',()=>{
 const execute=createPublishedP2Executor(root),chart=normalizedChartOf(input);assert.equal(execute(chart).result,'APPLIES');
 const negative=structuredClone(chart),from=negative.palaces.find(p=>p.functionId==='phuc_duc'),to=negative.palaces.find(p=>p.functionId==='huynh_de');to.stars.push(...from.stars.filter(s=>s.starId==='liem_trinh'));from.stars=from.stars.filter(s=>s.starId!=='liem_trinh');assert.equal(execute(negative).result,'DOES_NOT_APPLY');
 for(const status of ['CONTESTED','APPLIES_UNDER_CONVENTION','UNRESOLVED','NOT_EVALUABLE','EXCLUDED','DOES_NOT_APPLY']){
  const x=approved(),a=deriveV3Release(x,{now:NOW}).artifact,r=createV3ReleaseRuntime(x,JSON.stringify(a),{root,now:NOW,executorFactory:()=>()=>({unitId:PILOT_UNIT_ID,result:status,conventions:[]})});assert.deepEqual(r.interpret(input,selection).interpretations,[]);
 }
 const broken=structuredClone(chart);delete broken.input.hour;assert.equal(execute(broken),null);
 assert.equal(defaultV3Release.releasedCount(),0);
});

test('declared production image data supports canonical checks and real released-fixture execution; missing input withholds',async t=>{
 const os=await import('node:os'),path=await import('node:path');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-v3-image-inputs-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const record=JSON.parse(real.packet).records[0],files=[
  'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
  'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
  'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
  'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
  'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
  'docs/knowledge/research/contextual-stars-v2/SPECS.json',
  ...record.definition.lineage.sourceRefs.map(s=>s.path),...Object.values(V3_LIBRARY.paths).filter(p=>p.startsWith('docs/'))];
 const docker=fs.readFileSync(new URL('../../deploy/backend.Dockerfile',import.meta.url),'utf8');
 const copies=docker.split('\n').filter(l=>l.startsWith('COPY ')&&!l.includes('--from')).flatMap(l=>l.split(/\s+/u).slice(1,-1));
 for(const file of new Set(files)){
  assert.ok(copies.some(src=>src===file||file.startsWith(src+'/')),`image must explicitly include ${file}`);
  const destination=path.join(dir,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(path.join(root,file),destination);
 }
 const data=readV3Inputs(V3_LIBRARY,dir);assert.equal(data.revisionProblem,null);
 const x=aiFixtureTexts(V3_LIBRARY,data.packet,{approve:[PILOT_TOKEN]}),a=deriveV3Release(x,{now:NOW}).artifact;
 const r=createV3ReleaseRuntime(x,JSON.stringify(a),{root:dir,now:NOW});assert.equal(r.interpret(input,selection).availability,'released');
 fs.unlinkSync(path.join(dir,'docs/knowledge/research/v3-domain-rulings-p1/relations.json'));
 const absent=readV3Inputs(V3_LIBRARY,dir);assert.ok(absent.revisionProblem);
 assert.equal(createV3ReleaseRuntime(absent,JSON.stringify(a),{root:dir}).releasedCount(),0);
});
