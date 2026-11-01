// Real engine casts, then the unchanged public gateway. Synthetic injection requests grant no authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {readV3Inputs,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {V3_RECORD_IDS} from '../src/knowledge/v3Release/v3Content.js';
import {V3_COMMITTED_RELEASED,releasedIdsOf} from './fixtures/v3CommittedRelease.mjs';

const wave=loadP2Wave2(fileURLToPath(new URL('../../',import.meta.url)));
test('Wave2 private positive and negative real charts never authorize public release or expose source data',async t=>{
    const source=wave.sources.contexts.flatMap(c=>c.packet.units).find(u=>u.unitId==='M3:menh:liem_trinh:08a');
    const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
    await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
    t.after(()=>new Promise(resolve=>server.close(resolve)));
    const url=`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;
    for(const w of source.witnesses.slice(0,3)){
        const chart=castLocalChart(w.cast).normalizedChart;
        const handle=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(w.cast.hour)}).handle;
        const actual=evaluateV3Batch(wave.handles,handle);
        assert.equal(actual.results.find(r=>r.unitId===source.unitId).result,w.expected);
        const request={input:{...w.cast,name:'WAVE2_PRIVATE_NAME'},selection:{starId:'thien_luong',palaceId:'menh'}};
        const post=body=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
        const res=await post(request),dto=await res.json();
        assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
        // The only committed release is a different star/palace, so a Menh selection has no applicable record.
        assert.equal(dto.availability,'no_applicable');assert.deepEqual(dto.interpretations,[]);
        assert.deepEqual(Object.keys(dto).sort(),['availability','interpretations','schema','selection','undetermined']);
        assert.doesNotMatch(JSON.stringify(dto),/M3:menh:|WAVE2_PRIVATE_NAME|reviewer|condition|sourceRevision|NO_MATCH|WAVE2_/);
        assert.equal((await post({...request,unitId:source.unitId,registry:{kind:'p2-integration-registry'}})).status,400);
    }
    assert.equal((await fetch(url.replace('/released-interpretations/v3','/wave2-source-units'))).status,404);
    const {artifact}=deriveV3Release(readV3Inputs());
    assert.equal(artifact.candidates.length,V3_RECORD_IDS.length);assert.deepEqual(releasedIdsOf(artifact),[...V3_COMMITTED_RELEASED]);
});
