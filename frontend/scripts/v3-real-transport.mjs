// Node HTTP integration, not browser E2E. Real provider -> Vite proxy -> authenticated worker -> strict DTO.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { castLocalChart } from '../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import localChartProvider from '../src/preview/localChartProvider.js';
import localPalaceProvider from '../src/preview/localPalaceProvider.js';
import localProvider, {fetchLocalPreview} from '../src/preview/localProvider.js';
import {adaptTemporalPreview,makeTemporalPeriod} from '../src/preview/temporalPreview.js';
const root=fileURLToPath(new URL('../',import.meta.url));
test('explicit local workflow executes actual provider and proxy; rejects unauthorized origin/header/budget',async()=>{
    const previous=process.env.B3_V3_EVALUATOR;process.env.B3_V3_EVALUATOR='1';
    const server=await createServer({root,mode:'internal-preview',server:{host:'127.0.0.1',port:0},logLevel:'silent'});
    const nativeFetch=globalThis.fetch;
    let seen;
    try {
        await server.listen(); const origin=`http://127.0.0.1:${server.httpServer.address().port}`;
        const input={day:10,month:3,year:1993,hour:12,gender:1}, chart=castLocalChart(input);
        globalThis.fetch=async(path,options)=>{const relative=typeof path==='string'&&path.startsWith('/');const response=await (relative ? nativeFetch(origin+path,{...options,headers:{...options.headers,origin}}) : nativeFetch(path,options));if(relative)seen={status:response.status,type:response.headers.get('content-type')};return response;};
        const selection={chartId:'v3-real-proxy',starId:'thien_phu',palaceId:'menh'};
        const result=await localProvider({selection,committed:{chart,input},signal:new AbortController().signal}).catch(error=>{throw new Error(`${error.message}: ${JSON.stringify(seen)}`);});
        assert.equal(result.units.find(u=>u.id==='CSI-v1-thien_phu-menh-12').status,'APPLIES_UNDER_CONVENTION');
        const palace=await localPalaceProvider({selection:{kind:'palace',chartId:selection.chartId,palaceId:'menh'},committed:{chart,input},signal:new AbortController().signal});
        assert.equal(palace.dossier.unitIds.length,20);assert.equal(palace.method,'NONE');
        const whole=await localChartProvider({selection:{kind:'chart',chartId:selection.chartId},committed:{chart,input},signal:new AbortController().signal});
        assert.equal(Object.keys(whole.units).length,119);assert.equal(whole.method,'NONE');
        const temporalSelection={kind:'temporal',chartId:selection.chartId,requestId:'proxy-period',period:makeTemporalPeriod('P7-C-CLASSICAL','13','')};
        const temporal=await fetchLocalPreview({selection:temporalSelection,committed:{chart,input},signal:new AbortController().signal});
        const model=await adaptTemporalPreview(temporal,temporalSelection,{chart,input});
        assert.equal(model.state,'ready');assert.equal(model.context.physicalBranch.index,7);assert.equal(model.context.interpretation,null);assert.equal(model.context.publicRelease,'WITHHELD');
        for(const headers of [{'content-type':'application/json',origin},{'content-type':'application/json',origin:'https://attacker.example','x-b3-v3-preview':'1'}]) {
            const denied=await nativeFetch(origin+'/__internal/v3-preview',{method:'POST',headers,body:'{}'}); assert.equal(denied.status,403);
        }
        const oversized=await nativeFetch(origin+'/__internal/v3-preview',{method:'POST',headers:{'content-type':'application/json',origin,'x-b3-v3-preview':'1'},body:'x'.repeat(9000)}).catch(()=>null);
        assert.ok(oversized===null||oversized.status===413);
        const source=await nativeFetch(origin+'/src/preview/localProvider.js');assert.equal(source.status,200);
        assert.equal((await source.text()).includes('Bearer '),false);
    } finally {globalThis.fetch=nativeFetch;await server.close();if(previous===undefined)delete process.env.B3_V3_EVALUATOR;else process.env.B3_V3_EVALUATOR=previous;}
});
