// End-to-end behaviour of the released Quan Lộc Thất Sát:2 (r2 successor, CO-1 supporting-star arms) / Liêm Trinh:2 pair (SHOWN_TOGETHER)
// through the real public route, with real engine casts and the committed release. Witness casts come from the frozen batch-1 and r2 packets.
// The pair is released atomically on fresh registered reviews of both current digests; nothing is netted or scored.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {readV3Inputs} from '../scripts/buildV3Release.mjs';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {tokenOf,PUBLIC_RIGHTS_WORDING} from '../src/knowledge/v3Release/v3Content.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const THAT_SAT='P2:that_sat:quan_loc:2',LIEM_TRINH='P2:liem_trinh:quan_loc:2';
const packet=JSON.parse(fs.readFileSync(root+'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json','utf8'));
const witness=(unit,role)=>packet.units.find(u=>u.unitId===unit).witnesses.find(w=>w.role===role).cast;
const r2=JSON.parse(fs.readFileSync(root+'docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json','utf8'));
const r2witness=role=>r2.units.find(u=>u.unitId===THAT_SAT).witnesses.find(w=>w.role===role).cast;
const records=JSON.parse(readV3Inputs().packet).records;
const record=unit=>records.find(r=>r.starId===tokenOf(unit));
const sel=starId=>({starId,palaceId:'quan_loc'});
// Private data, internal identifiers and any score/netting vocabulary must not appear.
const forbidden=/PRIVATE_BIRTH_SENTINEL|conditionTree|"op"|reviewedDigest|sourceRevision|reviewer|profileId|aiVerification|P2:|v3u-|docs\/|"year"|"month"|"day"|"hour"|"gender"|"chart"|"score"|"net"|"total"|"weight"/u;
const withheldTexts=()=>{
 const art=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
 const withheld=new Set(art.candidates.filter(c=>c.publication!=='released').map(c=>c.candidateId));
 return records.filter(r=>withheld.has(r.starId)).flatMap(r=>[...r.publicContent.paragraphs,r.publicContent.conditionVi]).filter(s=>typeof s==='string'&&s.length>30);
};
async function host(t){
 const server=createApp({v3Release:defaultV3Release,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 return async(input,selection)=>{
  const res=await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:{...input,name:'PRIVATE_BIRTH_SENTINEL'},selection})});
  assert.equal(res.headers.get('cache-control'),'no-store');
  const text=await res.text();
  assert.doesNotMatch(text,forbidden);assert.ok(!PUBLIC_RIGHTS_WORDING.test(text.normalize('NFC')),'no rights wording is served');
  for(const s of withheldTexts())assert.ok(!text.includes(s),'no text of a withheld unit');
  return {res,dto:JSON.parse(text),text};
 };
}
const quanLocStars=cast=>{
 const palace=normalizedChartOf({...cast,name:''}).palaces.find(p=>p.functionId==='quan_loc');
 return {branchId:palace.branchId,stars:palace.stars.map(s=>s.starId)};
};

test('pair records, Thái Dương:1 (REVISIONS-30 V3-QA-10), Tử Vi:1 (r2), and Thất Sát:1/Thái Âm:1 (r2 Stage 1A) are released on fresh reviews of their current digests; Liêm Trinh:1 stays withheld',()=>{
 const art=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
 const state=id=>art.candidates.find(c=>c.candidateId===tokenOf(id)).publication;
 for(const id of [THAT_SAT,LIEM_TRINH,'P2:thai_duong:quan_loc:1','P2:tu_vi:quan_loc:1','P2:that_sat:quan_loc:1','P2:thai_am:quan_loc:1'])assert.equal(state(id),'released',id);
 assert.equal(state('P2:liem_trinh:quan_loc:1'),'withheld','P2:liem_trinh:quan_loc:1');
 const ledger=JSON.parse(fs.readFileSync(root+'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json','utf8'));
 for(const id of [THAT_SAT,LIEM_TRINH]){
  const entry=ledger.entries.find(e=>e.starId===tokenOf(id));
  const chain=entry.aiVerification.map(v=>[v.decision,v.reviewedDigest]);
  assert.ok(chain.every(([decision])=>decision==='approved'),id);
  assert.deepEqual(chain.at(-1),['approved',record(id).contentDigest],id);
 }
 // The current Thất Sát:2 record is its r2 successor (CO-1 supporting-star exclusion); the held batch-1 digest never received a decision here.
 const sat=record(THAT_SAT).definition;
 assert.ok(sat.exclusion&&sat.exclusion.op==='or',"successor exclusion");assert.equal(sat.lineage.unit.supersedes.unitId,THAT_SAT);
 assert.notEqual(record(THAT_SAT).contentDigest,'fea8e81474b26ca321b2067992d921802caefac748338f004f56e6bbc41027b0');
 assert.equal(record(LIEM_TRINH).contentDigest,'6af9af257e97817b332861b15921d34a507eb8f08587e35b807245f7eac71d4d');
 assert.equal(record(THAT_SAT).publicContent.polarity,'favourable');assert.equal(record(LIEM_TRINH).publicContent.polarity,'neutral');
});

test('real POST: clean Thất Sát + Liêm Trinh charts serve BOTH readings with their relation notices; CO-1 arm charts never serve Thất Sát:2',async t=>{
 const post=await host(t);
 for(const role of ['positive_a','positive_b']){
  const cast=r2witness(role);
  const {branchId,stars}=quanLocStars(cast);
  assert.ok([2,8].includes(branchId),`${role}: Quan Lộc is Sửu or Mùi`);
  assert.ok(stars.includes('that_sat')&&stars.includes('liem_trinh'),role);
  const served=[];
  for(const [starId,polarity,peer,unit] of [['that_sat','favourable','liem_trinh',THAT_SAT],['liem_trinh','neutral','that_sat',LIEM_TRINH]]){
   const {res,dto}=await post(cast,sel(starId));
   assert.equal(res.status,200,`${role} ${starId}`);assert.equal(dto.availability,'released',`${role} ${starId}`);
   assert.equal(dto.interpretations.length,1,`${role} ${starId}`);
   const [item]=dto.interpretations;
   assert.equal(item.starId,starId);assert.equal(item.palace,'quan_loc');assert.equal(item.polarity,polarity);assert.equal(item.applicability,'APPLIES');
   assert.deepEqual(item.cohostStarIds,[peer]);
   assert.equal(item.relationNoticeVi,record(unit).publicContent.relationNoticeVi);
   served.push(item);
  }
  assert.equal(new Set(served.map(i=>i.paragraphs.join('|'))).size,2);
  for(const i of served)assert.deepEqual(Object.keys(i).filter(k=>/score|net|total|weight/iu.test(k)),[]);
 }
 for(const role of ['excluded_hoa_tinh','excluded_minor_malefic','former_positive_b','unresolved_kinh_duong','unresolved_linh_tinh','unresolved_da_la','unresolved_huu_bat','under_convention_opposite']){
  const {res,dto}=await post(r2witness(role),sel('that_sat'));
  assert.equal(res.status,200,role);
  assert.ok(dto.interpretations.every(i=>i.relationNoticeVi!==record(THAT_SAT).publicContent.relationNoticeVi),role);
 }
});

test('real POST: a chart with only one of the two stars in Quan Lộc serves nothing for the pair either',async t=>{
 const post=await host(t);
 // Thất Sát alone (Liêm Trinh absent from Quan Lộc) and Liêm Trinh alone (Thất Sát absent).
 const cases=[
  ['that_sat only',witness(THAT_SAT,'negative_host_only'),'that_sat','liem_trinh'],
  ['liem_trinh only',witness(LIEM_TRINH,'negative_host_only'),'liem_trinh','that_sat'],
 ];
 for(const [label,cast,present,absent] of cases){
  const {stars}=quanLocStars(cast);
  assert.ok(stars.includes(present)&&!stars.includes(absent),label);
  for(const starId of ['that_sat','liem_trinh']){
   const {res,dto}=await post(cast,sel(starId));
   assert.equal(res.status,200,label);assert.deepEqual(dto.interpretations,[],`${label} ${starId}`);assert.notEqual(dto.availability,'released',`${label} ${starId}`);
  }
 }
 // Neither star in Quan Lộc, and the co-host in the opposite palace, serve nothing either.
 for(const [unit,role] of [[THAT_SAT,'negative_host_absent'],[THAT_SAT,'negative_cohost_opposite'],[LIEM_TRINH,'negative_cohost_opposite'],[LIEM_TRINH,'negative_host_absent']]){
  const cast=witness(unit,role);
  for(const starId of ['that_sat','liem_trinh']){
   const {res,dto}=await post(cast,sel(starId));
   assert.equal(res.status,200,`${unit} ${role}`);assert.deepEqual(dto.interpretations,[],`${unit} ${role} ${starId}`);assert.notEqual(dto.availability,'released',`${unit} ${role} ${starId}`);
  }
 }
});

test('real POST: an uncertain birth boundary is not_evaluable and serves nothing; unrelated selections do not leak the pair',async t=>{
 const post=await host(t);
 for(const unit of [THAT_SAT,LIEM_TRINH])for(const starId of ['that_sat','liem_trinh']){
  const {dto}=await post(witness(unit,'uncertain'),sel(starId));
  assert.notEqual(dto.availability,'released',`${unit} ${starId}`);assert.deepEqual(dto.interpretations,[]);
 }
 // The pair's chart serves nothing for the withheld batch-1 stars in the same palace.
 const cast=witness(THAT_SAT,'positive_a');
 for(const starId of ['thai_duong','thai_am','tu_vi']){
  const {dto}=await post(cast,sel(starId));assert.deepEqual(dto.interpretations,[],starId);assert.notEqual(dto.availability,'released',starId);
 }
 // The pair's text is never served on another palace.
 for(const palaceId of ['menh','thien_di','tai_bach']){
  const {dto}=await post(cast,{starId:'that_sat',palaceId});
  assert.ok(dto.interpretations.every(i=>i.palace===palaceId),palaceId);
  assert.ok(dto.interpretations.every(i=>!i.paragraphs.join(' ').includes('Liêm Trinh đồng, công danh hiển đạt')),palaceId);
 }
});
