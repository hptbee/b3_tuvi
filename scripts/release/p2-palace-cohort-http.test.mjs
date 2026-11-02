// Canonical HTTP is always WITHHELD for this cohort. Positive transport is explicitly synthetic permission/dispatch.
import test from 'node:test';
import assert from 'node:assert/strict';
import {startCohortHosts} from '../../frontend/src/test/p2PalaceCohortHost.mjs';
const host=await startCohortHosts();test.after(()=>host.close());
const post=(base,body,query='')=>fetch(base+'/api/released-interpretations/v3'+query,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const selection=r=>({starId:r.publicContent.starId,palaceId:r.publicContent.palace});
const privateText=/P2:|CSI-D-|v3u-|docs\/|reviewer|sourceRevision|cellDisputes|太陽同|天同同|破軍同/u;

test('actual canonical endpoints expose none of the unregistered drafts even on source-positive real charts',async()=>{
 assert.equal(host.canonicalReleasedCount,host.canonicalReleased.length);
 for(const r of host.records){const f=host.cases.find(f=>f.starId===r.publicContent.starId&&f.kind==='positive');const response=await post(host.canonicalUrl,{input:f.input,selection:selection(r)}),body=await response.json();
  assert.equal(response.status,200);assert.match(response.headers.get('cache-control'),/no-store/);assert.equal(body.schema,'b3.v3-public-interpretations/2');const allowed=host.canonicalReleased.filter(c=>c.publicContent.starId===r.publicContent.starId&&c.publicContent.palace===r.publicContent.palace);if(!allowed.length){assert.equal(body.availability,'no_applicable');assert.deepEqual(body.interpretations,[]);}else {assert.equal(body.availability,'released');assert.ok(body.interpretations.length>0);for(const item of body.interpretations)assert.ok(allowed.some(c=>JSON.stringify(Object.fromEntries(Object.keys(c.publicContent).map(k=>[k,item[k]])))===JSON.stringify(c.publicContent)));}assert.doesNotMatch(JSON.stringify(body),privateText);
 }
});
test('test-only permissions render actual applicable source text, with adverse/mixed polarity and complete fields',async()=>{
 for(const r of host.records){const f=host.cases.find(f=>f.starId===r.publicContent.starId&&f.kind==='positive');const response=await post(host.syntheticUrl,{input:f.input,selection:selection(r)}),body=await response.json();
  assert.equal(body.availability,'released');assert.equal(body.interpretations.length,1);assert.equal(body.interpretations[0].polarity,r.publicContent.polarity);
  for(const field of ['paragraphs','conditionVi','exclusionVi','cautionVi','sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi'])assert.deepEqual(body.interpretations[0][field],r.publicContent[field]);
  assert.equal(body.undetermined,false);assert.doesNotMatch(JSON.stringify(body),privateText);
 }
});
test('negative, unresolved-alternative and exclusion/convention real casts do not become published matches in the synthetic transport',async()=>{
 for(const f of host.cases.filter(f=>f.kind!=='positive')){const r=host.records.find(r=>r.publicContent.starId===f.starId),body=await (await post(host.syntheticUrl,{input:f.input,selection:selection(r)})).json();
  assert.equal(body.availability,f.kind==='negative'?'no_applicable':'not_evaluable');assert.deepEqual(body.interpretations,[]);assert.doesNotMatch(JSON.stringify(body),privateText);
 }
});
test('uncertain dates and client-side authorization/placement parameters cannot bypass real permission',async()=>{
 const r=host.records[0],f=host.cases.find(f=>f.kind==='positive'&&f.starId===r.publicContent.starId),body={input:f.input,selection:selection(r)};
 for(const injected of [{...body,released:true},{...body,sourceUnitId:r.definition.unitId},{...body,input:{...body.input,chart:{}}},{...body,selection:{...body.selection,candidateId:r.starId}}])assert.equal((await post(host.canonicalUrl,injected)).status,400);
 const query=await (await post(host.canonicalUrl,body,'?released=true&research=1')).json(),normal=await(await post(host.canonicalUrl,body)).json();assert.deepEqual(query,normal);
 const uncertain=await (await post(host.syntheticUrl,{input:{day:20,month:7,year:1967,hour:0,gender:1},selection:selection(r)})).json();assert.equal(uncertain.availability,'not_evaluable');assert.deepEqual(uncertain.interpretations,[]);
});
