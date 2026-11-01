// Synthetic client injection controls; real default public release gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';

test('private P2 integration cannot be enabled by a public request or research URL',async t=>{
    const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
    await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
    t.after(()=>new Promise(resolve=>server.close(resolve)));
    const base=`http://127.0.0.1:${server.address().port}`;
    const input={year:1993,month:3,day:10,hour:12,gender:1,name:'P2_PRIVATE_NAME_SENTINEL'};
    const selection={starId:'vu_khuc',palaceId:'thien_di'};
    const post=extra=>fetch(`${base}/api/released-interpretations/v3`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input,selection,...extra})});
    const valid=await post({}),dto=await valid.json();
    // The real default gate serves only the committed, AI-approved Vũ Khúc/Thiên Di record for this matching chart:
    // exactly the public contract fields, never the private P2 condition AST or source text.
    assert.equal(valid.status,200);assert.equal(dto.availability,'released');assert.equal(dto.interpretations.length,1);
    assert.deepEqual(Object.keys(dto.interpretations[0]).sort(),['applicability','attributionVi','cautionVi','cohostStarIds','conditionVi','exclusionVi','palace','paragraphs','polarity','provenance','relationNoticeVi','sourceDisclosureVi','sourceExplanationVi','starId']);
    assert.equal(valid.headers.get('cache-control'),'no-store');
    assert.doesNotMatch(JSON.stringify(dto),/P2:|CSI-v|"condition"|"op"|reviewer|七殺|P2_PRIVATE_NAME_SENTINEL|registryId|sourceRevision/);
    for(const extra of [{registry:{kind:'p2-integration-registry'}},{unit:{condition:{op:'true'}}},{includeResearch:true},{schemaVersion:'b3.p2-palace-evidence/1'}]){
        const res=await post(extra);assert.equal(res.status,400);assert.doesNotMatch(await res.text(),/七殺|CSI-v|P2_PRIVATE_NAME_SENTINEL/);
    }
    for(const url of ['/api/p2-integration','/api/internal/p2-palace-evidence'])assert.equal((await fetch(base+url)).status,404);
});
