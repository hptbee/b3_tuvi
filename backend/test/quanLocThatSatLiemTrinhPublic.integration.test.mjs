// End-to-end behaviour of the HELD Quan Lộc Thất Sát:2 / Liêm Trinh:2 pair (SHOWN_TOGETHER) through the real public route, with real
// engine casts and the committed release (no synthetic records, no ledger or approval written). Witness casts come from the frozen
// Quan Lộc units packet. The pair was released (commit 146cc699) and is held again on this unmerged branch: the Thất Sát:2 encoding has
// exclusion null, so it omits the CO-1 supporting-star arms of J2:755-763 (its own positive_b has Kình Dương + Hỏa Tinh in Quan Lộc, which the
// chosen CO-1 excludes). Liêm Trinh:2 is pair-atomic with it. Nothing of the pair may be served on any chart until a fresh review.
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

test('both pair records are withheld (held), with no decision on file, and everything else in the Quan Lộc batch stays withheld',()=>{
 const art=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
 const state=id=>art.candidates.find(c=>c.candidateId===tokenOf(id)).publication;
 for(const id of [THAT_SAT,LIEM_TRINH,'P2:thai_duong:quan_loc:1','P2:that_sat:quan_loc:1','P2:liem_trinh:quan_loc:1','P2:thai_am:quan_loc:1','P2:tu_vi:quan_loc:1'])assert.equal(state(id),'withheld',id);
 const ledger=JSON.parse(fs.readFileSync(root+'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json','utf8'));
 for(const id of [THAT_SAT,LIEM_TRINH]){
  const entry=ledger.entries.find(e=>e.starId===tokenOf(id));
  assert.equal(entry.contentDigest,record(id).contentDigest,id);assert.deepEqual(entry.aiVerification,[],id);
  assert.deepEqual(Object.keys(art.candidates.find(c=>c.candidateId===tokenOf(id))).sort(),['candidateId','publication'],'a withheld candidate carries no public content');
 }
 // The current Thất Sát:2 record is its r2 successor (CO-1 supporting-star exclusion, a new digest); no decision on the held digest transfers.
 const sat=record(THAT_SAT).definition;
 assert.ok(sat.exclusion&&sat.exclusion.op==='or',"successor exclusion");assert.equal(sat.lineage.unit.supersedes.unitId,THAT_SAT);
 assert.notEqual(record(THAT_SAT).contentDigest,'fea8e81474b26ca321b2067992d921802caefac748338f004f56e6bbc41027b0');
 assert.equal(record(LIEM_TRINH).contentDigest,'6af9af257e97817b332861b15921d34a507eb8f08587e35b807245f7eac71d4d');
 for(const name of fs.readdirSync(root+'docs/knowledge/releases/v3-interpretation-units/ai-reviews'))
  for(const id of [THAT_SAT,LIEM_TRINH])assert.ok(!name.startsWith(tokenOf(id)+'-'),'no approval report is on file for a held unit');
});

test('real POST: a Thất Sát + Liêm Trinh chart in Quan Lộc at Sửu/Mùi serves NEITHER held reading (including positive_b with Kình Dương + Hỏa Tinh)',async t=>{
 const post=await host(t);
 for(const role of ['positive_a','positive_b']){
  const cast=witness(THAT_SAT,role);
  const {branchId,stars}=quanLocStars(cast);
  assert.ok([2,8].includes(branchId),`${role}: Quan Lộc is Sửu or Mùi`);
  assert.ok(stars.includes('that_sat')&&stars.includes('liem_trinh'),role);
  if(role==='positive_b')assert.ok(stars.includes('kinh_duong')&&stars.includes('hoa_tinh'),'positive_b carries the CO-1 arms the old encoding ignored');
  for(const starId of ['that_sat','liem_trinh']){
   const {res,dto}=await post(cast,sel(starId));
   assert.equal(res.status,200,`${role} ${starId}`);assert.deepEqual(dto.interpretations,[],`${role} ${starId}`);assert.notEqual(dto.availability,'released',`${role} ${starId}`);
  }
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
