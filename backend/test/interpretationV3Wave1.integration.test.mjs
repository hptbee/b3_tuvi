// Real engine casts, then the unchanged public gateway. Synthetic injection requests grant no authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {createApp} from '../src/app.js';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {readV3Inputs,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {V3_COMMITTED_RELEASED,releasedIdsOf} from './fixtures/v3CommittedRelease.mjs';
import {tokenOf,V3_RECORD_IDS} from '../src/knowledge/v3Release/v3Content.js';

const wave=loadP2Wave1(fileURLToPath(new URL('../../',import.meta.url)));
test('Wave1 private positive and negative real charts never authorize public release or expose source data',async t=>{
    // 10a: a Wave1 unit still released (05 is withheld by its OD-PP-1 commissioned rejection).
    const source=wave.sources.contexts[0].packet.units.find(u=>u.unitId==='P2M3:pha_quan:menh:10a');
    const {artifact}=deriveV3Release(readV3Inputs());
    const released=artifact.candidates.filter(c=>c.publication==='released');
    const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
    await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
    t.after(()=>new Promise(resolve=>server.close(resolve)));
    const url=`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;
    for(const w of source.witnesses.slice(0,3)){
        const chart=castLocalChart(w.cast).normalizedChart;
        const handle=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(w.cast.hour)}).handle;
        const actual=evaluateV3Batch([...wave.corpus.entries.map(e=>e.handle),...wave.handles],handle);
        assert.equal(actual.results.find(r=>r.unitId===source.unitId).result,w.expected);
        const request={input:{...w.cast,name:'WAVE1_PRIVATE_NAME'},selection:{starId:'pha_quan',palaceId:'menh'}};
        const post=body=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
        const res=await post(request),dto=await res.json();
        assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
        // Pha Quan / Menh now has committed released records (contract /2). The private witness never widens them:
        // only committed records whose own unit applies are served, each exactly as the artifact publishes it.
        const served=dto.interpretations.map(item=>released.find(c=>isDeepStrictEqual({...c.publicContent,applicability:'APPLIES',provenance:c.provenance},item))?.candidateId);
        assert.ok(served.every(Boolean),'every served item is a committed released record, unchanged');
        // Nothing served is never 'released'; it is a settled negative or, when a convention or contest leaves the chart open, undetermined.
        if(served.length)assert.equal(dto.availability,'released');else assert.ok(['no_applicable','not_evaluable'].includes(dto.availability),dto.availability);
        assert.equal(served.includes(tokenOf(source.unitId)),w.expected==='APPLIES','the Wave1 unit is served exactly when its own predicate applies');
        assert.deepEqual(Object.keys(dto).sort(),['availability','interpretations','schema','selection','undetermined']);
        assert.equal(dto.schema,'b3.v3-public-interpretations/2');
        const privateBody=JSON.stringify({...dto,interpretations:[]});
        assert.doesNotMatch(JSON.stringify(dto),/P2M3:|M3:menh:|WAVE1_PRIVATE_NAME|reviewer|sourceRevision|NO_MATCH|v3u-|contentDigest/);
        assert.doesNotMatch(privateBody,/condition|斗|軍/);
        assert.equal((await post({...request,unitId:source.unitId,registry:{kind:'p2-integration-registry'}})).status,400);
    }
    assert.equal((await fetch(url.replace('/released-interpretations/v3','/wave1-source-units'))).status,404);
    assert.equal(artifact.candidates.length,V3_RECORD_IDS.length);assert.deepEqual(releasedIdsOf(artifact),[...V3_COMMITTED_RELEASED]);
});
