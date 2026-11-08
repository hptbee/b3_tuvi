// SOURCE_COMPARATIVE: exact working-edition spans; ENGINE_CAST witness reused from the existing independent profile suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {SUPPORTING_LUU_HA as d} from '../src/knowledge/stars/supportingRegistrations.js';
import {buildSupportingPublicContent,supportingReleaseContentProblems} from '../src/knowledge/stars/supportingStarContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),record=packet.records.find(r=>r.starId==='luu_ha');
const BASE='c52fb6cddd13001a6154a490a71c4c6a2421f6ce',historical=p=>JSON.parse(execFileSync('git',['show',`${BASE}:${p}`],{cwd:root,encoding:'utf8'}));
const before=()=>{const p=structuredClone(packet);p.records=p.records.filter(r=>r.starId!=='luu_ha');for(const id of Object.keys(d.sources))delete p.sourceFiles[id];return p;};
test('append only Luu Ha, preserving every previous artifact row and ledger decision/status byte-equivalently',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,52);assert.equal(record.recordId,'supporting-stars-v1.luu_ha');
 const prior=historical('backend/src/knowledge/stars/supporting-star-release.v1.json'),actual=deriveSupportingStarRelease(inputs).artifact;
 assert.deepEqual(actual.stars.slice(0,51),prior.stars);assert.deepEqual(actual.stars[51],{starId:'luu_ha',publication:'withheld'});
 const ledger=JSON.parse(inputs.aiLedger),old=historical('docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json');

 // The separately reviewed REVISIONS-7 wording successor intentionally updates
 // two held identities; historical decisions, source/rights and released peers remain immutable.
 for(const priorEntry of old.entries){
  const current=ledger.entries.find(e=>e.starId===priorEntry.starId);assert.ok(current);
  if(['thien_tai','giai_than'].includes(priorEntry.starId)){
   const r7=JSON.parse(read('docs/knowledge/releases/supporting-stars-v1/revisions/REVISIONS-7.json'));
   const revision=r7.revisions.find(r=>r.starId===priorEntry.starId);
   assert.ok(revision,priorEntry.starId);assert.equal(current.contentDigest,packet.records.find(r=>r.starId===priorEntry.starId).contentDigest);
   assert.equal(current.editorialVersion,revision.editorialVersion);assert.equal(priorEntry.contentDigest,revision.base.contentDigest);
   assert.deepEqual(current.aiVerification,priorEntry.aiVerification);assert.deepEqual(current.rights,priorEntry.rights);
   assert.deepEqual(current.sourceAuthentication,priorEntry.sourceAuthentication);
   assert.equal(current.recordId,priorEntry.recordId);assert.equal(current.sourceRevision,packet.records.find(r=>r.starId===priorEntry.starId).sourceRevision);
  }else assert.deepEqual(current,priorEntry);
 }
 assert.equal(ledger.entries.length,52);
 const last=ledger.entries.at(-1);assert.equal(last.starId,'luu_ha');assert.deepEqual(last.aiVerification,[]);assert.deepEqual(last.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(last.rights,{status:'UNRESOLVED'});
 assert.equal(appendPreparedSupportingCohort(before(),read,d),JSON.stringify(packet,null,2)+'\n');
});
test('complete source and precise adverse/favourable conditions survive without Han aliases or executable promotion',()=>{
 assert.equal(record.nameHan,null);assert.deepEqual(record.aliases,[]);assert.deepEqual(record.attributes.element.values,['Thủy']);
 assert.deepEqual(record.themes.map(t=>[t.key,t.polarity,t.conditional]),[['harmful_character','unfavourable',false],['violence_calamity','unfavourable',false],['kiep_sat_same_palace','unfavourable',true],['menh_sex_condition','unfavourable',true],['pha_toai_menh_exception','favourable',true]]);
 assert.deepEqual(record.conditions.map(c=>[c.key,c.palaceId??null,c.cohostStarId??null]),[['kiep_sat_same_palace',null,'kiep_sat'],['menh_sex_condition','menh',null],['pha_toai_menh_exception','menh','pha_toai']]);
 assert.ok(record.conditions.every(c=>c.operandBinding==='SOURCE_PROSE_ONLY_NOT_EXECUTABLE'));
 assert.equal(record.placement.profile,'t1-tan-bien-8-31');assert.equal(record.placement.anchor,'BIRTH_YEAR_STEM');
 assert.deepEqual(supportingReleaseContentProblems(buildSupportingPublicContent(record)),[]);
 assert.match(record.editorial.favourableVi,/Lưu Hà tọa Mệnh và Phá Toái đồng cung/);assert.match(record.editorial.unfavourableVi[1],/nam chết ở đường xá, nữ chết khi lâm bồn/);
 const bundle=buildBundle('supporting','luu_ha',{root});assert.equal(bundle.contentDigest,record.contentDigest);assert.equal(bundle.currentEvaluation.checks.integrity,true);assert.equal(bundle.currentEvaluation.checks.regression,true);assert.deepEqual(bundle.currentEvaluation.reasons,['AI_NO_DECISION']);
 assert.ok(bundle.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.match(bundle.citations.find(c=>c.source==='LH1-T1-MEANING').lines.map(x=>x.text).join('\n'),/Thâm trầm, gian hiểm/);
});
test('missing/changed sources, registration, subject or condition widening and duplicate addition fail closed',()=>{
 for(const p of [d.path,...Object.values(d.sources)])for(const v of [null,read(p)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===p?v:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 for(const [from,to]of [['luu_ha','dia_khong'],['SOURCE_PROSE_ONLY_NOT_EXECUTABLE','APPLIES'],['SAME_PALACE','ANYWHERE'],['menh','tai_bach']])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?read(f).replace(from,to):read(f),d),/REGISTRATION_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,d),/SOURCE_COLLISION|IDENTITY/);
});
test('real HTTP serves metadata only and rejects private evidence routes regardless of client flags',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((ok,no)=>{server.once('listening',ok);server.once('error',no);});t.after(()=>new Promise(ok=>server.close(ok)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const query of ['','?includeDraft=true&approved=1']){const response=await fetch(base+'/api/supporting-stars/luu_ha'+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.equal(body.starId,'luu_ha');assert.equal(body.publication.state,'withheld');}
 for(const p of [d.path,...Object.values(d.sources),'.b3/ai-review/supporting/luu_ha.json'])assert.equal((await fetch(base+'/'+p)).status,404);
});

test('real reachable Luu/Pha and Kiep cohosts, nonhosts, both sexes and uncertainty remain structural engine controls only',async()=>{
 const {castLocalChart}=await import('../src/knowledge/semantics/interpretationV3/natalCast.js');
 const data=JSON.parse(read('docs/engineering/supporting-campaign/luu-ha-structural-controls.json'));
 assert.equal(data.records.length,6);assert.equal(data.placementProfile,'t1-tan-bien-8-31');
 for(const row of data.records){
  assert.equal(row.class,'ENGINE_CAST');assert.equal(row.actualInterpretationEvaluation,'NOT_IMPLEMENTED');
  const c=castLocalChart(row.input),p=c.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId==='luu_ha')),ids=p.stars.map(s=>s.starId);
  assert.equal(c.calendar.certainty,row.calendarCertainty,row.id);assert.equal(c.tuviInfo.luuHaTable,data.placementProfile,row.id);
  assert.deepEqual([p.functionId,p.branchId,ids.includes('kiep_sat'),ids.includes('pha_toai')],[row.luuHaFunctionId,row.luuHaBranchId,row.hasKiepSat,row.hasPhaToai],row.id);
 }
 const positive=data.records.find(r=>r.id==='menh_pha'),negative=data.records.find(r=>r.id==='menh');
 assert.equal(positive.luuHaFunctionId,'menh');assert.equal(positive.hasPhaToai,true);assert.equal(negative.luuHaFunctionId,'menh');assert.equal(negative.hasPhaToai,false);
 assert.equal(data.records.find(r=>r.id==='same_kiep').hasKiepSat,true);assert.equal(data.records.find(r=>r.id==='non_menh').hasKiepSat,false);
 assert.deepEqual(['menh','menh_female'].map(id=>data.records.find(r=>r.id===id).input.gender),[1,-1]);
 assert.equal(data.records.find(r=>r.id==='uncertain').calendarCertainty,'BOUNDARY_UNCERTAIN');
});
