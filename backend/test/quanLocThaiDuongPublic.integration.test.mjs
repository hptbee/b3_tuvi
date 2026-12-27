// End-to-end behaviour of P2:thai_duong:quan_loc:1 (released under r2 + REVISIONS-30 V3-QA-10) through the real public route, with
// real engine casts and the committed release. Witness casts come from the frozen Quan Lộc r2/batch-1 packets.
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
const packet=JSON.parse(fs.readFileSync(root+'docs/engineering/release-preparation/quan-loc-thai-duong-r2-units/quan-loc-thai-duong-units-r2.json','utf8'));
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

test('Liêm Trinh:1 remains withheld; Thái Dương:1 (REVISIONS-30 V3-QA-10), Tử Vi:1 (r2), Thất Sát:1/Thái Âm:1 (r2 Stage 1A), and the Thất Sát:2 / Liêm Trinh:2 pair are released',()=>{
 const art=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
 const state=id=>art.candidates.find(c=>c.candidateId===tokenOf(id)).publication;
 assert.equal(state('P2:liem_trinh:quan_loc:1'),'withheld','P2:liem_trinh:quan_loc:1');
 for(const id of [UNIT,'P2:that_sat:quan_loc:1','P2:thai_am:quan_loc:1','P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:2','P2:tu_vi:quan_loc:1'])assert.equal(state(id),'released',id);
 const ledger=JSON.parse(fs.readFileSync(root+'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json','utf8')),entry=ledger.entries.find(e=>e.starId===tokenOf(UNIT));
 assert.equal(entry.contentDigest,record.contentDigest);
 assert.equal(entry.aiVerification.at(-1).decision,'approved');
 assert.equal(entry.aiVerification.at(-1).reviewedDigest,record.contentDigest);
 const cand=art.candidates.find(c=>c.candidateId===tokenOf(UNIT));
 assert.equal(cand.contentDigest,record.contentDigest);
 assert.equal(cand.publicContent.relationNoticeVi,record.publicContent.relationNoticeVi);
});

test('real POST /api/released-interpretations/v3: Thái Dương + Thái Âm in Quan Lộc serves the released V3-QA-10 reading; negative/uncertain charts serve nothing',async t=>{
 const post=await host(t);
 for(const role of ['positive_a','positive_b']){
  const palace=normalizedChartOf({...witness(role),name:''}).palaces.find(p=>p.functionId==='quan_loc');
  assert.ok([2,8].includes(palace.branchId),`${role}: Quan Lộc is Sửu or Mùi`);
  assert.deepEqual(palace.stars.map(s=>s.starId).filter(s=>['thai_duong','thai_am'].includes(s)).sort(),['thai_am','thai_duong']);
  const {res,dto}=await post(witness(role));
  assert.equal(res.status,200,role);assert.equal(dto.availability,'released',role);assert.equal(dto.selection.starId,'thai_duong');
  assert.equal(dto.interpretations.length,1,role);
  const [item]=dto.interpretations;
  assert.equal(item.starId,'thai_duong');assert.equal(item.palace,'quan_loc');assert.equal(item.applicability,'APPLIES');
  assert.deepEqual(item.paragraphs,record.publicContent.paragraphs);
 }
 for(const role of ['negative_host_only','negative_cohost_opposite','negative_host_absent']){
  const {res,dto}=await post(witness(role));
  assert.equal(res.status,200,role);assert.deepEqual(dto.interpretations,[],role);
 }
 // An uncertain birth boundary never serves the natal reading.
 const uncertain=await post(witness('uncertain'));
 assert.deepEqual(uncertain.dto.interpretations,[]);
 // The co-host's own Quan Lộc selection serves nothing (its Thái Âm record is withheld).
 const cohost=await post(witness('positive_a'),{starId:'thai_am',palaceId:'quan_loc'});
 assert.deepEqual(cohost.dto.interpretations,[]);
 // This chart has no Thất Sát / Liêm Trinh pair in Quan Lộc, so those released readings are not served on it.
 for(const starId of ['that_sat','liem_trinh']){const o=await post(witness('positive_a'),{starId,palaceId:'quan_loc'});assert.deepEqual(o.dto.interpretations,[]);}
});
