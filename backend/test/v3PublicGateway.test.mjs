// Actual public HTTP + existing V3 compiler/Rule E, with SYNTHETIC isolated review inputs only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {createV3ReleaseRuntime,createV3Interpreter,defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {RECORDED_V3_QA_FINDINGS} from '../src/knowledge/v3Release/v3Revisions.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED, V3_COMMITTED_RUNTIME_RELEASED_COUNT} from './fixtures/v3CommittedRelease.mjs';
import {PILOT_TOKEN,PILOT_UNIT_ID,unitIdOf} from '../src/knowledge/v3Release/v3Content.js';
import {isDeepStrictEqual} from 'node:util';
const root=fileURLToPath(new URL('../../',import.meta.url)),input={day:10,month:3,year:1993,hour:12,gender:1},selection={starId:'tham_lang',palaceId:'phuc_duc'};
const real=readV3Inputs(V3_LIBRARY,root),NOW=Date.parse('2026-10-27T00:00:00Z');
const approved=()=>aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[PILOT_TOKEN]});
const runtimeOf=inputs=>createV3ReleaseRuntime(inputs,JSON.stringify(deriveV3Release(inputs,{now:NOW}).artifact),{root,now:NOW});
async function host(t,runtime){const app=createApp({v3Release:runtime,publicRateLimit:{maxRequests:1000}}),server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));const url=`http://127.0.0.1:${server.address().port}`;return {url,post:(body={input,selection},path='/api/released-interpretations/v3')=>fetch(url+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})};}
const privatePattern=/H-MC-|H-HOUR-|NATAL_RELATION|P2:|v3u-|CSI-v|REL-R|docs\/|reviewer|profileId|aiVerification|contentDigest|sourceRevision|editorialVersion|reportPath|rights|QING_IZTRO|勞心不安/u;
test('default public endpoint serves only the committed release under every client/query flag; errors/private paths disclose no source',async t=>{
 const h=await host(t,defaultV3Release);assert.equal(defaultV3Release.releasedCount(),V3_COMMITTED_RUNTIME_RELEASED_COUNT);
 // The released pilot (Tham Lang / Phuc Duc, rev 1) is served the same whatever the client asks for: no flag or query selects another unit.
 for(const query of ['','?preview=1','?released=true&unit=P2%3Atham_lang%3Aphuc_duc%3A2','?internal=1&debug=true']){
  const res=await h.post({input,selection},'/api/released-interpretations/v3'+query);assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');const body=await res.json();assert.equal(body.availability,'released');assert.equal(body.interpretations.length,1);assert.equal(body.interpretations[0].starId,'tham_lang');assert.equal(body.interpretations[0].polarity,'unfavourable');assert.doesNotMatch(JSON.stringify(body),privatePattern);
 }
 // Matching real charts of the released Ref001 candidates: each is served exactly once with its own star and palace.
 const cases=[[{day:10,month:3,year:1993,hour:12,gender:1},{starId:'vu_khuc',palaceId:'thien_di'},'released'],[{day:28,month:2,year:1993,hour:8,gender:1},{starId:'thien_luong',palaceId:'no_boc'},'released'],[{day:2,month:3,year:1993,hour:10,gender:1},{starId:'thien_tuong',palaceId:'quan_loc'},'released']];
 for(const [birth,sel,availability] of cases){const d=await (await h.post({input:birth,selection:sel})).json();assert.equal(d.availability,availability,sel.starId);assert.equal(d.interpretations.length,availability==='released'?1:0);assert.doesNotMatch(JSON.stringify(d),privatePattern);
  if(availability==='released'){const c=d.interpretations[0];assert.equal(c.starId,sel.starId);assert.equal(c.palace,sel.palaceId);assert.equal(c.polarity,sel.starId==='thien_tuong'?'mixed':'unfavourable');assert.equal(c.applicability,'APPLIES');assert.deepEqual(c.provenance,{sourceAuthentication:'unverified',noteVi:c.sourceDisclosureVi});}}
 for(const body of [{input,selection,unitId:'H-MC-03'},{input,selection,sourceProfile:'T1_TANBIEN'},{input,selection,boxes:[]},{input:{...input,boxes:[]},selection},{input,selection:{...selection,unitId:PILOT_UNIT_ID}},{input,selection:{starId:'tu_vi',palaceId:'made_up'}},{input:{...input,year:null},selection}]){const r=await h.post(body);assert.equal(r.status,400);assert.doesNotMatch(await r.text(),privatePattern);}
 for(const p of ['/api/released-interpretations/v3/H-MC-03','/docs/knowledge/research/v3-p5-domain-completeness/units.authored.json','/__internal/v3-preview','/api/v3-preview','/docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json','/api/released-interpretations/v3/unknown']){const r=await fetch(h.url+p);assert.equal(r.status,404);assert.doesNotMatch(await r.text(),privatePattern);}
});
test('default public endpoint serves AUTHORITY_V2-cited released records on their engine-cast APPLIES witnesses and not on their negatives',async t=>{
 // Formerly unserved while V3_DOMAIN_AUTHORITY_V2_BASE was null; served since the reviewed main merge 8bb26890 (#530; later #606 d539bf6e, now #854 048371b3).
 const h=await host(t,defaultV3Release),artifact=JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
 const samples=[['P2:pha_quan:dien_trach:1','v3-p2-dien-trach-units-d2'],['P2:thien_tuong:tai_bach:2','v3-p2-tai-bach-units-d2'],['P2:thai_am:phu_mau:6','v3-p2-batch-h-units'],['P2:thien_co:tu_tuc:7','v3-p2-batch-h-units']];
 for(const [id,packet] of samples){
  const row=artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from(id).toString('base64url'));assert.equal(row?.publication,'released',id);
  const [,starId,palaceId]=id.split(':'),cases=JSON.parse(fs.readFileSync(new URL(`../../docs/knowledge/research/${packet}/witness-inputs.json`,import.meta.url),'utf8')).cases.filter(c=>c.unitId===id&&c.input);
  const positives=cases.filter(c=>c.expected==='APPLIES'&&c.id!=='P2:thien_tuong:tai_bach:2#opposite_only_tail_star'),negatives=cases.filter(c=>c.expected==='DOES_NOT_APPLY'||c.expected==='EXCLUDED');
  assert.ok(positives.length&&negatives.length,id);
  for(const c of [...positives,...negatives]){
   const res=await h.post({input:{...c.input,name:''},selection:{starId,palaceId}});assert.equal(res.status,200);const d=await res.json();assert.doesNotMatch(JSON.stringify(d),privatePattern);
   const mine=d.interpretations.filter(i=>i.paragraphs[0]===row.publicContent.paragraphs[0]);
   if(c.expected==='APPLIES'){assert.equal(d.availability,'released',c.id);assert.equal(mine.length,1,c.id);assert.equal(mine[0].applicability,'APPLIES');assert.equal(mine[0].starId,starId);assert.equal(mine[0].palace,palaceId);}
   else assert.equal(mine.length,0,`${c.id} (${c.expected}) not served`);
  }
 }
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
 assert.equal(defaultV3Release.releasedCount(),V3_COMMITTED_RUNTIME_RELEASED_COUNT);
});

test('declared production image data supports canonical checks and real released-fixture execution; missing input withholds',async t=>{
 const os=await import('node:os'),path=await import('node:path');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-v3-image-inputs-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const records=JSON.parse(real.packet).records,files=[
  'backend/src/knowledge/semantics/domainContracts/adoptionPins.json',
  'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
  'docs/planning/adoption/M3-D8A.adoption.json',
  'docs/planning/M3_DECISION_CONTRACT_D8A.md',
  'docs/planning/M3_DECISION_CONTRACT_D8.md',
  'docs/planning/adoption/M3-D8.adoption.json',
  'docs/knowledge/research/v3-m3-menh-thien-co-d8-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-tham-lang-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-thien-luong-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-that-sat-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-pha-quan-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-vu-khuc-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-cu-mon-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-thien-tuong-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-thai-am-d8a-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-wave2a-units/SOURCE_EVIDENCE.md',
  'docs/engineering/release-preparation/tai-bach-batch1-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json',
  'docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-tai-bach-units-2/tai-bach-units-2.json',
  'docs/engineering/release-preparation/tai-bach-batch4-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-tai-bach-units-4/tai-bach-units-4.json',
  'docs/engineering/release-preparation/tai-bach-batch5-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-tai-bach-units-5/tai-bach-units-5.json',
  'docs/engineering/release-preparation/thien-di-batch1-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-thien-di-units/thien-di-units.json',
  'docs/engineering/release-preparation/no-boc-batch1-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-no-boc-units/no-boc-units.json',
        'docs/engineering/release-preparation/thien-di-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-thien-di-units-2/thien-di-units-2.json',
        'docs/engineering/release-preparation/phuc-duc-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phuc-duc-units/phuc-duc-units.json',
        'docs/engineering/release-preparation/phu-the-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units/phu-the-units.json',
        'docs/engineering/release-preparation/phuc-duc-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phuc-duc-units-2/phuc-duc-units-2.json',
        'docs/engineering/release-preparation/dien-trach-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units/dien-trach-units.json',
        'docs/engineering/release-preparation/tu-tuc-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tu-tuc-units/tu-tuc-units.json',
        'docs/engineering/release-preparation/phu-mau-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-mau-units/phu-mau-units.json',
        'docs/engineering/release-preparation/dien-trach-batch3-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units-3/dien-trach-units.json',
        'docs/engineering/release-preparation/huynh-de-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-huynh-de-units/huynh-de-units.json',
        'docs/engineering/release-preparation/huynh-de-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-huynh-de-units-2/huynh-de-units-2.json',
        'docs/engineering/release-preparation/quan-loc-batch3-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-quan-loc-units-3/quan-loc-units.json',
        'docs/engineering/release-preparation/tat-ach-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tat-ach-units/tat-ach-units.json',
        'docs/engineering/release-preparation/dien-trach-batch4-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units-4/dien-trach-units.json',
        'docs/engineering/release-preparation/dien-trach-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units-d2/dien-trach-units.json',
        'docs/engineering/release-preparation/huynh-de-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-huynh-de-units-d2/huynh-de-units-d2.json',
        'docs/engineering/release-preparation/phu-the-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units-d2/phu-the-units-d2.json',
        'docs/engineering/release-preparation/phuc-duc-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phuc-duc-units-d2/phuc-duc-units-d2.json',
        'docs/engineering/release-preparation/tai-bach-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tai-bach-units-d2/tai-bach-units-d2.json',
        'docs/engineering/release-preparation/tat-ach-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tat-ach-units-d2/tat-ach-units.json',
        'docs/engineering/release-preparation/tu-tuc-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tu-tuc-units-d2/tu-tuc-units.json',
        'docs/engineering/release-preparation/tu-tuc-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/tu-tuc-units-e.json',
        'docs/engineering/release-preparation/no-boc-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/no-boc-units-e.json',
        'docs/engineering/release-preparation/dien-trach-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/dien-trach-units-e.json',
        'docs/engineering/release-preparation/huynh-de-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/huynh-de-units-e.json',
        // Same-ID palace source successors (palace-successor-pins.v1.json): r2 cohorts and units packets.
        'docs/engineering/release-preparation/phu-the-d2-r2-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/no-boc-e-r2-vk1-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/no-boc-e-r2-td2-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/no-boc-e-r2-td3-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/dien-trach-e-r2-vk3-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/huynh-de-e-r2-lt3-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units-d2-r2/phu-the-units-d2-r2.json',
        'docs/knowledge/research/v3-p2-batch-e-units-r2/no-boc-units-e-r2.json',
        'docs/knowledge/research/v3-p2-batch-e-units-r2/dien-trach-units-e-r2.json',
        'docs/knowledge/research/v3-p2-batch-e-units-r2/huynh-de-units-e-r2.json',
        'docs/engineering/release-preparation/phu-mau-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/phu-mau-units-f.json',
        'docs/engineering/release-preparation/phuc-duc-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/phuc-duc-units-f.json',
        'docs/engineering/release-preparation/tai-bach-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/tai-bach-units-f.json',
        'docs/engineering/release-preparation/phu-the-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/phu-the-units-f.json',
        'docs/engineering/release-preparation/tu-tuc-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/tu-tuc-units-f.json',
        'docs/engineering/release-preparation/quan-loc-g-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-g-units/quan-loc-units-g.json',
        'docs/engineering/release-preparation/tu-tuc-g-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-g-units/tu-tuc-units-g.json',
        'docs/engineering/release-preparation/phu-mau-h-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-h-units/phu-mau-units-h.json',
        'docs/engineering/release-preparation/tu-tuc-h-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-h-units/tu-tuc-units-h.json',
        'docs/planning/adoption/M3-D3.ai-delegated.json',
        'docs/planning/adoption/P2-SETS.ai-delegated.json',
        // AUTHORITY_V2 records cited by the D-2 servedUnder source refs (source refs only: the Git-less image never opens the v2 lane).
        'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json',
        'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',
        'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',
        'docs/engineering/release-preparation/phu-mau-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-mau-units-2/phu-mau-units-2.json',
        'docs/engineering/release-preparation/phu-the-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units-2/phu-the-units-2.json',
  'docs/engineering/release-preparation/no-boc-batch2-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-no-boc-units-2/no-boc-units-2.json',

  'backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json',
  'backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json',
  'backend/src/knowledge/semantics/interpretationV3/quan-loc-relation-successors.v1.json',
  'backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json',
  'backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json',
  'backend/src/knowledge/semantics/interpretationV3/wave2-witness-successors.v1.json',
  'docs/knowledge/research/v3-m3-menh-liem-trinh-09-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-ref001-cohost-editorial-1/candidates.authored.json',
  'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
  ...['candidates','sources','identity-proposals','statement-map'].map(n=>`docs/knowledge/research/v3-p6-editorial-cohort/${n}.authored.json`),
  'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
  'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
  'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
  'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
  'docs/knowledge/research/contextual-stars-v2/SPECS.json',
  // Pha Quan x Menh wave records: editorial candidates plus the Wave1 sources/conventions the executor loads.
  'docs/knowledge/research/v3-m3-menh-cu-mon-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-pha-quan-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-thien-tuong-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-vu-khuc-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-wave1a-units/SOURCE_EVIDENCE.md',
  'docs/knowledge/research/v3-m3-menh-wave1a-units/m3w1a-conventions.json',
  'docs/knowledge/research/v3-m3-menh-wave1a-units/menh-wave1a-units.json',
  'docs/knowledge/research/v3-m3-menh-wave1b-units/SOURCE_EVIDENCE.md',
  'docs/knowledge/research/v3-m3-menh-wave1b-units/conventions.local.json',
  'docs/knowledge/research/v3-m3-menh-wave1b-units/wave1b-units.json',
  'docs/knowledge/research/v3-m3-menh-liem-trinh-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-thai-am-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-tu-vi-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-thien-phu-editorial/candidates.authored.json',
  'docs/knowledge/research/v3-m3-menh-wave2a-units/wave2a-units.json',
  'docs/knowledge/research/v3-m3-menh-wave2a-units/conventions.local.json',
  'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json',
  'docs/knowledge/research/v3-m3-menh-wave2b-units/conventions.local.json',
  'docs/knowledge/research/v3-m3-menh-wave2b-units/SOURCE_EVIDENCE.md',
  'docs/knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json',
  'docs/knowledge/research/v3-m3-menh-wave2c-units/conventions.local.json',
  'docs/knowledge/research/v3-m3-menh-wave2c-units/SOURCE_EVIDENCE.md',
  'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json',
  'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/gap-units.json',
  'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/conventions.local.json',
  'docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json',
  'docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/conventions.local.json',
  'docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json',
  'docs/knowledge/releases/v3-interpretation-units/cohorts/menh-thien-dong-04a.json',
  'docs/engineering/release-preparation/p2-palaces-cohort-2/candidates.authored.json',
  'docs/engineering/release-preparation/quan-loc-batch1-cohort/candidates.authored.json',
  'docs/engineering/release-preparation/b19d19-layer/image-observation.json',
  'docs/planning/adoption/DR-B19D19-LAYER.final-disposition.md',
  'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',
  'docs/engineering/release-preparation/quan-loc-batch2-cohort/candidates.authored.json',
  'docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json',
  'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json',
  // Supporting-star contextual units: each registration receipt's sourceInputs (derivation) plus every file the supporting
  // context pin descriptors make the public executor load (hash-checked, fail closed).
  ...['giai','khong-dao','tue-cai-tuong','luu-pha'].flatMap(n=>JSON.parse(fs.readFileSync(path.join(root,`docs/engineering/release-preparation/supporting-${n}-context-1/handoff.json`),'utf8')).sourceInputs),
  ...JSON.parse(fs.readFileSync(path.join(root,'docs/engineering/release-preparation/supporting-pha-toai-context-2/handoff.json'),'utf8')).sourceInputs,
  ...['supporting-context','supporting-thien-khong-context','supporting-tue-cai-tuong-context','supporting-luu-ha-pha-toai-context','supporting-pha-toai-r2-context']
   .flatMap(n=>Object.keys(JSON.parse(fs.readFileSync(path.join(root,`backend/src/knowledge/semantics/interpretationV3/${n}-registry-pins.v1.json`),'utf8')).files)),
  ...records.flatMap(r=>r.definition.lineage.sourceRefs.map(s=>s.path).filter(p=>typeof p==='string')),...Object.values(V3_LIBRARY.paths).filter(p=>p.startsWith('docs/'))];
 const docker=fs.readFileSync(new URL('../../deploy/backend.Dockerfile',import.meta.url),'utf8');
 const copies=docker.split('\n').filter(l=>l.startsWith('COPY ')&&!l.includes('--from')).flatMap(l=>l.split(/\s+/u).slice(1,-1));
 for(const file of new Set(files)){
  assert.ok(copies.some(src=>src===file||file.startsWith(src+'/')),`image must explicitly include ${file}`);
  const destination=path.join(dir,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(path.join(root,file),destination);
 }
 // The committed revisions and review reports ship in the image (Dockerfile copies the V3 release directory), so the
 // image derives the same effective packet and serves the committed release.
 // The post-release QA finding reports (RECORDED_V3_QA_FINDINGS) are read by the same derivation and ship exactly.
 const qaFindings=['docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhpZW5fdHVvbmc6ZGllbl90cmFjaDox-31e58f5bd0e4-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ-ffd4ac612b20-qa1.json',
  // V3-QA-03 / V3-QA-04: the governed post-release correction of the released Lưu Hà × Mệnh :1/:2 (REVISIONS-19).
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6bHV1X2hhOm1lbmg6MQ-7347ad93e6bd-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6bHV1X2hhOm1lbmg6Mg-a17f4f219f6d-qa1.json',
  // V3-QA-05..07, V3-QA-09 (Tử Tức J2:604 notice) and V3-QA-10 (Thái Dương × Quan Lộc :1 REGRESSION_RAW_ID).
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dnVfa2h1Yzp0dV90dWM6MQ-272899f654a6-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6bGllbV90cmluaDp0dV90dWM6MQ-b197e47257ab-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhpZW5fcGh1OnR1X3R1Yzox-a760081b9a28-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhpZW5fbHVvbmc6dHVfdHVjOjE-1fd1fc71bd42-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox-62559d2d693c-qa1.json',
  // V3-QA-11..26: the 16 governed post-release trine/zone disclosure corrections (REVISIONS-32..33).
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox-79e3efd2eea0-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ-f791aada9a00-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6cGhhX3F1YW46aHV5bmhfZGU6MQ-26c5bc61d5bb-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dnVfa2h1YzpodXluaF9kZTox-029b6cca9a10-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhpZW5fZG9uZzpodXluaF9kZTox-363d63d3c120-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dnVfa2h1YzpxdWFuX2xvYzox-8d0fe371de53-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhhaV9hbTp0dV90dWM6MQ-a05b1838d62b-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhhaV9hbTpkaWVuX3RyYWNoOjE-d99c56b7daa3-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhhaV9hbTpodXluaF9kZTox-8b7681569c28-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dnVfa2h1YzpwaHVfdGhlOjE-6505cefb8f77-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhpZW5fbHVvbmc6cGh1X21hdTox-ec83b1ee8f74-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6bGllbV90cmluaDp0YXRfYWNoOjE-64cdbdbc432f-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhhaV9kdW9uZzpwaHVfdGhlOjE-d4f1083cfe3f-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhhaV9kdW9uZzpkaWVuX3RyYWNoOjE-be228e7633fa-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6aHV1X2JhdDp0dV90dWM6MQ-cf994f1d8cb6-qa1.json',
  'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dmFuX2todWM6dGhpZW5fZGk6MQ-f01556f16900-qa1.json'];
 assert.deepEqual(Object.values(RECORDED_V3_QA_FINDINGS).map(e=>e.reportPath).sort(),[...qaFindings].sort());
 const shipped=[...Object.keys(real.revisions),...Object.keys(real.reports),...qaFindings];assert.ok(shipped.length>=2);
 for(const file of shipped){assert.ok(copies.some(src=>file.startsWith(src+'/')),`image must include ${file}`);const destination=path.join(dir,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(path.join(root,file),destination);}
 fs.mkdirSync(path.join(dir,'backend/src/knowledge/v3Release'),{recursive:true});fs.copyFileSync(path.join(root,V3_LIBRARY.paths.artifact),path.join(dir,V3_LIBRARY.paths.artifact));
 const imageInputs=readV3Inputs(V3_LIBRARY,dir);assert.equal(imageInputs.revisionProblem,null);assert.equal(imageInputs.packet,real.packet);
 const image=createV3ReleaseRuntime(imageInputs,fs.readFileSync(path.join(dir,V3_LIBRARY.paths.artifact),'utf8'),{root:dir});const declaredReleased=records.filter(r=>r.editorialDefinition.servedUnder&&V3_COMMITTED_RELEASED.includes(r.starId));
 // Pin identities, not a count copied from the runtime: the rejected That Sat :19 stays out.
 assert.deepEqual(declaredReleased.map(r=>unitIdOf(r.starId)).sort(),[
  'M3:menh:cu_mon:08d','M3:menh:thai_am:02','M3:menh:tham_lang:05a',
  'M3:menh:thien_co:03a',
  'M3:menh:thien_luong:02','M3:menh:thien_luong:07a','M3:menh:thien_tuong:02',
  'P2M3:pha_quan:menh:02','P2M3:pha_quan:menh:03','P2M3:pha_quan:menh:24a','P2M3:vu_khuc:menh:02',
  // Decisions-2 palace units released on main under AUTHORITY_V2 citations (served on a Git runtime at V3_DOMAIN_AUTHORITY_V2_BASE, never by the Git-less image).
  'P2:cu_mon:tat_ach:1','P2:pha_quan:dien_trach:1','P2:thai_duong:phuc_duc:1','P2:thien_dong:dien_trach:1','P2:thien_phu:phuc_duc:1',
  'P2:thien_tuong:huynh_de:1','P2:thien_tuong:tai_bach:2','P2:thien_tuong:tai_bach:3','P2:thien_tuong:tu_tuc:1',
  // Later D-2 / batch E-F-G palace units released under the same AUTHORITY_V2 citations (including the same-ID source successor P2:thien_dong:phu_the:1).
  'P2:liem_trinh:huynh_de:1','P2:liem_trinh:huynh_de:2','P2:liem_trinh:huynh_de:3','P2:pha_quan:tu_tuc:1','P2:pha_quan:tu_tuc:2','P2:that_sat:tu_tuc:1','P2:that_sat:tu_tuc:2',
  'P2:thien_dong:no_boc:1','P2:thien_dong:no_boc:3','P2:thien_dong:phu_mau:1','P2:thien_dong:phu_mau:2','P2:thien_dong:phu_the:1',
  'P2:thai_am:phu_mau:6','P2:thien_co:tu_tuc:7', // batch H (Tử Tức :7 on its REVISIONS-24 text successor)
  'P2:thien_phu:quan_loc:1','P2:tu_vi:tu_tuc:1', // REVISIONS-23 batch-G text successors
  'P2:vu_khuc:dien_trach:1','P2:vu_khuc:dien_trach:2','P2:vu_khuc:dien_trach:3','P2:vu_khuc:no_boc:3','P2:vu_khuc:phuc_duc:1','P2:vu_khuc:phuc_duc:2','P2:vu_khuc:tai_bach:1','P2:vu_khuc:tai_bach:2'
 ].sort());
 assert.equal(image.releasedCount(),V3_COMMITTED_RELEASED.length-declaredReleased.length); // Git-less image cannot acquire accepted domain authority (v1 or AUTHORITY_V2)
 assert.equal(fs.existsSync(path.join(dir,'.git')),false);
 assert.equal(image.interpret({day:10,month:3,year:1993,hour:12,gender:1},{starId:'vu_khuc',palaceId:'thien_di'}).availability,'released');
 // A released supporting contextual unit executes from the image-admitted pinned sources alone.
 const giaiPositive=JSON.parse(fs.readFileSync(path.join(root,'docs/knowledge/research/v3-p2-supporting-giai-than/engine-controls.json'),'utf8')).cases.find(c=>c.id==='positive_dien').input;
 assert.equal(image.interpret(giaiPositive,{starId:'giai_than',palaceId:'dien_trach'}).availability,'released');
 // A post-release-corrected unit (V3-QA-03, REVISIONS-19) serves its corrected effective content from the image, never the base.
 assert.ok(Object.hasOwn(real.revisions,'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-19.json'));
 const luuMale=records.find(r=>r.starId==='v3u-UDI6bHV1X2hhOm1lbmg6MQ'),luuServed=JSON.parse(fs.readFileSync(path.join(root,'docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json'),'utf8'))
  .observations.map(o=>image.interpret(o.input,{starId:'luu_ha',palaceId:'menh'})).filter(v=>v.availability==='released').flatMap(v=>v.interpretations);
 assert.ok(luuServed.some(i=>i.relationNoticeVi===luuMale.publicContent.relationNoticeVi&&i.sourceDisclosureVi===luuMale.publicContent.sourceDisclosureVi),'corrected Lưu Hà :1 served from the image');
 assert.equal(luuMale.editorialDefinition.revision.motivatedBy.findingId,'V3-QA-03');
 const data=readV3Inputs(V3_LIBRARY,dir);assert.equal(data.revisionProblem,null);
 const x=aiFixtureTexts(V3_LIBRARY,data.packet,{approve:[PILOT_TOKEN]}),a=deriveV3Release(x,{now:NOW}).artifact;
 const r=createV3ReleaseRuntime(x,JSON.stringify(a),{root:dir,now:NOW});assert.equal(r.interpret(input,selection).availability,'released');
 fs.unlinkSync(path.join(dir,'docs/knowledge/research/v3-domain-rulings-p1/relations.json'));
 const absent=readV3Inputs(V3_LIBRARY,dir);assert.ok(absent.revisionProblem);
 assert.equal(createV3ReleaseRuntime(absent,JSON.stringify(a),{root:dir}).releasedCount(),0);
});
test('three synthetic approvals serve only exact source-derived positive matches through HTTP',async t=>{
 const {V3_RECORD_IDS,V3_UNIT_IDS}=await import('../src/knowledge/v3Release/v3Content.js');
 const x=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:V3_RECORD_IDS.slice(1,4)}),runtime=runtimeOf(x),h=await host(t,runtime);
 const cases=[
  [{day:10,month:3,year:1993,hour:12,gender:1},{starId:'vu_khuc',palaceId:'thien_di'}],
  [{day:28,month:2,year:1993,hour:8,gender:1},{starId:'thien_luong',palaceId:'no_boc'}],
  [{day:2,month:3,year:1993,hour:10,gender:1},{starId:'thien_tuong',palaceId:'quan_loc'}]
 ];
 assert.equal(runtime.releasedCount(),3);
 for(const [i,[birth,sel]] of cases.entries()){
  const d=await (await h.post({input:birth,selection:sel})).json();assert.equal(d.availability,'released',V3_UNIT_IDS[i+1]);assert.equal(d.interpretations.length,1);assert.equal(d.interpretations[0].starId,sel.starId);assert.doesNotMatch(JSON.stringify(d),privatePattern);
  const wrong=await (await h.post({input:birth,selection:{...sel,palaceId:'menh'}})).json();assert.equal(wrong.availability,'no_applicable');assert.deepEqual(wrong.interpretations,[]);
 }
 const ex=createPublishedP2Executor(root);for(const [i,birth] of [[1,{...input,hour:2}],[2,input],[3,input]])assert.equal(ex(normalizedChartOf(birth),V3_UNIT_IDS[i]).result,'DOES_NOT_APPLY');
});
test('Vũ Khúc cohost alternatives preserve OR with missing and misplaced cohost controls',()=>{
 const ex=createPublishedP2Executor(root),id='P2:vu_khuc:thien_di:2';
 const chart=normalizedChartOf(input);assert.equal(ex(chart,id).result,'APPLIES');
 const moved=structuredClone(chart),host=moved.palaces.find(p=>p.functionId==='thien_di'),other=moved.palaces.find(p=>p.functionId==='menh');
 other.stars.push(...host.stars.filter(s=>s.starId==='that_sat'||s.starId==='pha_quan'));host.stars=host.stars.filter(s=>s.starId!=='that_sat'&&s.starId!=='pha_quan');assert.equal(ex(moved,id).result,'DOES_NOT_APPLY');
 // Previously observed engine comparison, not a newly independent natal witness.
 const inherited=normalizedChartOf({day:25,month:3,year:1960,hour:8,gender:1});assert.equal(ex(inherited,id).result,'APPLIES');
});

// One synthetic approval at a time proves that no other identity inherits it.
test('each cohort approval is isolated and exact positive/negative inputs use HTTP',async t=>{
 const {V3_RECORD_IDS}=await import('../src/knowledge/v3Release/v3Content.js');
 const cases=[
  [{day:10,month:3,year:1993,hour:12,gender:1},{day:10,month:3,year:1993,hour:2,gender:1},{starId:'vu_khuc',palaceId:'thien_di'}],
  [{day:28,month:2,year:1993,hour:8,gender:1},input,{starId:'thien_luong',palaceId:'no_boc'}],
  [{day:2,month:3,year:1993,hour:10,gender:1},input,{starId:'thien_tuong',palaceId:'quan_loc'}]
 ];
 for(const [i,[birth,negative,selection]] of cases.entries()){
  const h=await host(t,runtimeOf(aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[V3_RECORD_IDS[i+1]]})));
  assert.equal((await (await h.post({input:birth,selection})).json()).availability,'released');
  assert.equal((await (await h.post({input:negative,selection})).json()).availability,'no_applicable');
  for(const [j,[otherBirth,,otherSel]] of cases.entries())if(i!==j){const d=await (await h.post({input:otherBirth,selection:otherSel})).json();assert.equal(d.availability,'no_applicable');assert.deepEqual(d.interpretations,[]);}
 }
 const h=await host(t,runtimeOf(aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[V3_RECORD_IDS[1]]})));
 const d=await (await h.post({input:{day:25,month:3,year:1960,hour:8,gender:1},selection:cases[0][2]})).json();assert.equal(d.availability,'released');
});

// A duplicate record with a noncanonical identity cannot be evaluated and must fail closed over HTTP (contract /2).
test('a noncanonical duplicate authorized record for one selection fails closed as not_evaluable over HTTP; one still releases',async t=>{
 const pilot=deriveV3Release(approved(),{now:NOW}).artifact.candidates.find(c=>c.publication==='released'&&c.publicContent.starId==='tham_lang');assert.ok(pilot);
 const dup={...structuredClone(pilot),candidateId:pilot.candidateId+'-dup'};dup.publicContent.paragraphs=['SYNTHETIC DUPLICATE'];
 const single=await host(t,createV3Interpreter([pilot],{root}));
 const one=await single.post();assert.equal(one.status,200);assert.equal((await one.json()).availability,'released');
 const h=await host(t,createV3Interpreter([pilot,dup],{root}));
 const res=await h.post();assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
 const text=await res.text(),body=JSON.parse(text);
 assert.deepEqual(body,{schema:'b3.v3-public-interpretations/2',availability:'not_evaluable',selection,interpretations:[],undetermined:false});
 assert.doesNotMatch(text,privatePattern);for(const leak of ['SYNTHETIC DUPLICATE',pilot.candidateId,pilot.publicContent.paragraphs[0]])assert.ok(!text.includes(leak));
 const other=await (await h.post({input,selection:{starId:'vu_khuc',palaceId:'thien_di'}})).json();assert.equal(other.availability,'no_applicable');
});

// Synthetic engineering regression: project separately approved identities onto one selection after
// canonical derivation, in an isolated module, to exercise the contract /2 multi-item state
// (every authorized match evaluated, each unconditional APPLIES served in order) without granting permission.
test('multiple authorized matches are all evaluated and served in order over HTTP; undetermined only with a served item (checked after chart and occupancy)',async t=>{
 const runtimeUrl=new URL('../src/knowledge/v3Release/v3Runtime.js',import.meta.url);
 const builderUrl=new URL('../scripts/buildV3Release.mjs',import.meta.url).href;
 const contentUrl=new URL('../src/knowledge/v3Release/v3Content.js',import.meta.url).href;
 const {V3_RECORD_IDS}=await import(contentUrl),source=fs.readFileSync(runtimeUrl,'utf8');
 assert.equal(source.match(/from '\.\.\/\.\.\/\.\.\/scripts\/buildV3Release\.mjs'/gu)?.length,1);
 assert.equal(source.match(/from '\.\/v3Content\.js'/gu)?.length,1);
 for(const count of [2,3])for(const reverse of [false,true]){
  const ids=V3_RECORD_IDS.slice(0,count),x=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:ids});
  const facade=`export * from ${JSON.stringify(builderUrl)};
   import {deriveV3Release as original} from ${JSON.stringify(builderUrl)};
   export function deriveV3Release(inputs, options) {
    const result=original(inputs, options);
    for (const item of result.artifact.candidates) if (item.publicContent && ${JSON.stringify(ids)}.includes(item.candidateId)) {
     item.publicContent.starId=${JSON.stringify(selection.starId)}; item.publicContent.palace=${JSON.stringify(selection.palaceId)};
    }
    return result;
   }`;
  const facadeUrl='data:text/javascript;base64,'+Buffer.from(facade).toString('base64');
  const contentFacade=`export * from ${JSON.stringify(contentUrl)}; import {V3_RECORD_IDS as ids} from ${JSON.stringify(contentUrl)}; export const V3_RECORD_IDS=${reverse?'[...ids].reverse()':'ids'};`;
  const contentFacadeUrl='data:text/javascript;base64,'+Buffer.from(contentFacade).toString('base64');
  const isolated=source.replace(/from '([^']+)'/gu,(match,specifier)=>{
   if(specifier==='../../../scripts/buildV3Release.mjs')return `from '${facadeUrl}'`;
   if(specifier==='./v3Content.js')return `from '${contentFacadeUrl}'`;
   return `from '${new URL(specifier,runtimeUrl).href}'`;
  });
  const {createV3ReleaseRuntime:makeRuntime}=await import('data:text/javascript;base64,'+Buffer.from(isolated).toString('base64'));
  const {deriveV3Release:derive}=await import(facadeUrl),artifact=derive(x,{now:NOW}).artifact;
  let calls=0,executed=[];let results=Object.fromEntries(ids.map(id=>[unitIdOf(id),{result:'APPLIES',conventions:[]}]));
  const runtime=makeRuntime(x,JSON.stringify(artifact),{root,now:NOW,executorFactory:()=>{calls++;return (chart,unitId)=>{executed.push(unitId);return {unitId,...results[unitId]};};}});
  assert.equal(runtime.releasedCount(),count);
  // Invalid birth input is decided before any record is evaluated; the executor is never prepared.
  const notEvaluable={schema:'b3.v3-public-interpretations/2',availability:'not_evaluable',selection,interpretations:[],undetermined:false};
  assert.deepEqual(runtime.interpret({...input,year:null},selection),notEvaluable);assert.equal(calls,0);
  // Every authorized record is evaluated and every unconditional APPLIES is served, in release order (here the facade's iteration order).
  const order=reverse?[...ids].reverse():ids;
  const servedOf=out=>out.interpretations.map(item=>order.find(id=>isDeepStrictEqual({...artifact.candidates.find(c=>c.candidateId===id).publicContent,applicability:'APPLIES',provenance:artifact.candidates.find(c=>c.candidateId===id).provenance},item)));
  const expected=runtime.interpret(input,selection);
  assert.equal(expected.availability,'released');assert.equal(expected.undetermined,false);assert.deepEqual(servedOf(expected),order);
  assert.equal(calls,1);assert.deepEqual(executed.splice(0),order.map(unitIdOf));
  const h=await host(t,runtime),res=await h.post();assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
  const dto=await res.json();assert.deepEqual(dto,expected);assert.doesNotMatch(JSON.stringify(dto),privatePattern);
  // One record that cannot be determined: the others are still served and `undetermined` is set.
  results={...results,[unitIdOf(order[0])]:{result:'CONTESTED',conventions:[]}};
  const partial=await (await h.post()).json();
  assert.equal(partial.availability,'released');assert.equal(partial.undetermined,true);assert.deepEqual(servedOf(partial),order.slice(1));
  // Nothing served and one undetermined: not_evaluable, never `undetermined: true`.
  results=Object.fromEntries(order.map((id,i)=>[unitIdOf(id),{result:i?'DOES_NOT_APPLY':'CONTESTED',conventions:[]}]));
  assert.deepEqual(await (await h.post()).json(),{...notEvaluable});
  results=Object.fromEntries(order.map(id=>[unitIdOf(id),{result:'DOES_NOT_APPLY',conventions:[]}]));
  assert.deepEqual(await (await h.post()).json(),{...notEvaluable,availability:'no_applicable'});
  const single=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[ids[0]]});
  const singleRuntime=makeRuntime(single,JSON.stringify(derive(single,{now:NOW}).artifact),{root,now:NOW});
  assert.equal(singleRuntime.releasedCount(),1);assert.equal(singleRuntime.interpret(input,selection).availability,'released');
 }
});
