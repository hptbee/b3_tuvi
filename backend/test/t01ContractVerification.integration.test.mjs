import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { buildT01Probe } from './fixtures/t01ContractProbe.mjs';

test('test-only T01 contract evidence cannot enter public responses or authorize temporal publication',async t=>{
    const {scenarios}=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-m7-t01-contract-readiness/scenarios.json',import.meta.url)));
    const s=scenarios.find(s=>s.id==='S-P01'), input=s.natal;
    const committed={input,chartDigest:chartDigest(castLocalChart(input).normalizedChart),profile:LOCAL_PROFILE};
    const probe=buildT01Probe(committed,s.request);
    const server=createApp({publicRateLimit:{maxRequests:100}}).listen(0,'127.0.0.1');
    await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
    t.after(()=>new Promise(resolve=>server.close(resolve)));
    const base=`http://127.0.0.1:${server.address().port}/api`;
    const post=body=>fetch(`${base}/released-interpretations/v3`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
    const request={input:{...input,name:'CONSTRUCTED_T01_PRIVACY_SENTINEL'},selection:{starId:'vu_khuc',palaceId:'thien_di'}};
    const response=await post(request),dto=await response.json();
    assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
    assert.equal(dto.schema,'b3.v3-public-interpretations/2');assert.equal(dto.availability,'no_applicable');assert.deepEqual(dto.interpretations,[]); // the committed V3 release does not apply to this chart
    assert.deepEqual(Object.keys(dto).sort(),['availability','interpretations','schema','selection','undetermined']);
    assert.doesNotMatch(JSON.stringify(dto),/P7-T01|sourceSpans|bindingDigest|operands|reviewer|CONSTRUCTED_T01|禍福|PROPOSED_CONTRACT/);
    for(const injection of [{binding:probe},{contractProbe:probe},{executionAuthorization:'APPROVED'},
        {sourceFamilyId:'QUANSHU_MING_QING'},{period:s.request}])assert.equal((await post({...request,...injection})).status,400);
    assert.equal((await fetch(`${base}/temporal-contract-probe`)).status,404);
    assert.equal(probe.executionAuthorization,'NONE');assert.equal(probe.interpretation,null);assert.equal(probe.method,'NONE');assert.equal(probe.publication,'WITHHELD');
});
