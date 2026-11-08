// End-to-end behaviour of P2:thai_duong:quan_loc:1 through the real public route, with real engine casts and the committed release (no
// synthetic records, no ledger or approval written). Its text was revised after release (the source disclosure no longer states the rights status,
// wording polish), so its digest changed: the approval of the old digest is stale (AI_DIGEST_MISMATCH) and the record is withheld, serving nothing,
// until a fresh review of the new digest is recorded. Witness casts come from the frozen Quan Lộc units packet.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {readV3Inputs} from '../scripts/buildV3Release.mjs';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const UNIT='P2:thai_duong:quan_loc:1',SELECTION=Object.freeze({starId:'thai_duong',palaceId:'quan_loc'});
const packet=JSON.parse(fs.readFileSync(root+'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json','utf8'));
const witness=role=>packet.units.find(u=>u.unitId===UNIT).witnesses.find(w=>w.role===role).cast;
const records=JSON.parse(readV3Inputs().packet).records;
const record=records.find(r=>r.starId===tokenOf(UNIT));
// Private data and internal identifiers must not appear; neither may text of any withheld unit.
const forbidden=/PRIVATE_BIRTH_SENTINEL|conditionTree|"op"|reviewedDigest|sourceRevision|reviewer|profileId|aiVerification|P2:|v3u-|docs\/|"year"|"month"|"day"|"hour"|"gender"|"chart"/u;
// These canonical inputs do not change in this file. Derive the privacy oracle once, before opening sockets;
// rebuilding the entire packet between POSTs stalls the shared client/server event loop.
const withheldTexts=(()=>{
 const art=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
 const withheld=new Set(art.candidates.filter(c=>c.publication!=='released').map(c=>c.candidateId));
 return records.filter(r=>withheld.has(r.starId)).flatMap(r=>[...r.publicContent.paragraphs,r.publicContent.conditionVi]).filter(s=>typeof s==='string'&&s.length>30);
})();
async function host(t){
 const server=createApp({v3Release:defaultV3Release,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 return async(input,selection=SELECTION)=>{
  const res=await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:{...input,name:'PRIVATE_BIRTH_SENTINEL'},selection})});
  assert.equal(res.headers.get('cache-control'),'no-store');
  const text=await res.text();assert.doesNotMatch(text,forbidden);
  for(const s of withheldTexts)assert.ok(!text.includes(s),'no text of a withheld unit');
  return {res,dto:JSON.parse(text)};
 };
}

test('five Quan Lộc batch-1 units are withheld (thai_duong:1 has no decision for its revised digest); the Thất Sát:2 / Liêm Trinh:2 pair is released',()=>{
 const art=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
 const state=id=>art.candidates.find(c=>c.candidateId===tokenOf(id)).publication;
 for(const id of [UNIT,'P2:that_sat:quan_loc:1','P2:liem_trinh:quan_loc:1','P2:thai_am:quan_loc:1','P2:tu_vi:quan_loc:1'])assert.equal(state(id),'withheld',id);
 for(const id of ['P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:2'])assert.equal(state(id),'released',id);
 // The stale approval of the pre-revision digest was removed from this unmerged branch: no decision is on file for the revised digest.
 const ledger=JSON.parse(fs.readFileSync(root+'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json','utf8')),entry=ledger.entries.find(e=>e.starId===tokenOf(UNIT));
 assert.equal(entry.contentDigest,record.contentDigest);
 assert.equal(entry.aiVerification.length,0);
 assert.deepEqual(Object.keys(art.candidates.find(c=>c.candidateId===tokenOf(UNIT))).sort(),['candidateId','publication'],'a withheld candidate carries no public content');
});

test('real POST /api/released-interpretations/v3: Thái Dương + Thái Âm in Quan Lộc serves nothing while the revised text awaits re-review; other charts serve nothing too',async t=>{
 const post=await host(t);
 for(const role of ['positive_a','positive_b']){
  const palace=normalizedChartOf({...witness(role),name:''}).palaces.find(p=>p.functionId==='quan_loc');
  assert.ok([2,8].includes(palace.branchId),`${role}: Quan Lộc is Sửu or Mùi`);
  assert.deepEqual(palace.stars.map(s=>s.starId).filter(s=>['thai_duong','thai_am'].includes(s)).sort(),['thai_am','thai_duong']);
  const {res,dto}=await post(witness(role));
  assert.equal(res.status,200,role);assert.notEqual(dto.availability,'released',role);assert.equal(dto.selection.starId,'thai_duong');
  assert.deepEqual(dto.interpretations,[],role);
 }
 for(const role of ['negative_host_only','negative_cohost_opposite','negative_host_absent']){
  const {res,dto}=await post(witness(role));
  assert.equal(res.status,200,role);assert.deepEqual(dto.interpretations,[],role);assert.notEqual(dto.availability,'released',role);
 }
 // An uncertain birth boundary never serves the natal reading (and no record is released for this cell now).
 const uncertain=await post(witness('uncertain'));
 assert.notEqual(uncertain.dto.availability,'released');assert.deepEqual(uncertain.dto.interpretations,[]);// the cell has no released record now, so it is not even evaluated
 // The co-host's own Quan Lộc selection serves nothing (its Thái Âm record is withheld).
 const cohost=await post(witness('positive_a'),{starId:'thai_am',palaceId:'quan_loc'});
 assert.deepEqual(cohost.dto.interpretations,[]);assert.notEqual(cohost.dto.availability,'released');
 // This chart has no Thất Sát / Liêm Trinh pair in Quan Lộc, so those released readings are not served on it.
 for(const starId of ['that_sat','liem_trinh']){const o=await post(witness('positive_a'),{starId,palaceId:'quan_loc'});assert.deepEqual(o.dto.interpretations,[]);}
});
