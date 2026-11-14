import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { startLocalPreview } from '../src/knowledge/semantics/interpretationV3/preview/transport.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { adaptV3Preview } from '../../frontend/src/tuvi/v3Preview.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const input={day:10,month:3,year:1993,hour:12,gender:1};
const chart=castLocalChart(input).normalizedChart;
test('real authenticated loopback evaluator: all requested Ref001 selections survive strict presentation mapper', async()=>{
    const service=await startLocalPreview(root);
    const post=(request,headers={},url=service.url)=>fetch(url,{method:'POST',headers:{authorization:`Bearer ${service.token}`,'content-type':'application/json',...headers},body:JSON.stringify(request)});
    try {
        const request={selection:{chartId:'v3-ref001',starId:'thien_phu',palaceId:'menh'},input,profile:LOCAL_PROFILE,chartDigest:chartDigest(chart)};
        for(const [starId,palaceId] of [['thien_phu','menh'],['tu_vi','phu_the'],['pha_quan','phu_the'],['vu_khuc','thien_di'],['that_sat','thien_di'],['thien_dong','no_boc'],['thien_luong','no_boc'],['liem_trinh','phuc_duc'],['tham_lang','phuc_duc']]){
            const selected={...request,selection:{...request.selection,starId,palaceId}},response=await post(selected);
            assert.equal(response.status,200,starId); assert.equal(response.headers.get('cache-control'),'no-store');
            const dto=await response.json(); assert.equal(adaptV3Preview(dto,selected.selection).state,'ready',starId);
            assert.ok(dto.units.length);
            for(const unit of dto.units) {
                assert.ok(unit.text.length);
                if(!unit.sources.length) {
                    assert.equal(unit.status,'NOT_EVALUABLE');assert.ok(unit.reasons.includes('MISSING_ENCODING_OR_BATCH_MEMBER'));
                    assert.deepEqual(unit.conditions,[]);assert.deepEqual(unit.exclusions,[]);
                }
            }
            if(starId==='tu_vi') assert.equal(dto.units.find(u=>u.id==='CSI-v1-tu_vi-phu_the-05').status,'CONTESTED');
            if(starId==='liem_trinh')assert.equal(dto.units.find(u=>u.id==='P2:liem_trinh:phuc_duc:2').status,'DOES_NOT_APPLY');
        }
        // Engine-derived observation, not a new golden chart: locate Tử Vi/Tài Bạch to inspect its known missing peer.
        const candidate=Array.from({length:24},(_,hour)=>{const birth={day:1,month:1,year:1960,hour,gender:1};return {birth,chart:castLocalChart(birth).normalizedChart};})
            .find(c=>c.chart.palaces.find(p=>p.functionId==='tai_bach').stars.some(s=>s.starId==='tu_vi'));
        assert.ok(candidate);
        const missingSelection={chartId:'v3-missing-encoding',starId:'tu_vi',palaceId:'tai_bach'};
        const missingResponse=await post({...request,input:candidate.birth,chartDigest:chartDigest(candidate.chart),selection:missingSelection});
        assert.equal(missingResponse.status,200);
        const missingDto=await missingResponse.json();assert.equal(adaptV3Preview(missingDto,missingSelection).state,'ready');
        const absent=missingDto.units.find(u=>u.id==='CSI-v1-tu_vi-tai_bach-10');
        assert.equal(absent.status,'NOT_EVALUABLE');assert.ok(absent.reasons.includes('MISSING_ENCODING_OR_BATCH_MEMBER'));
        assert.ok(absent.relatedUnitIds.includes('CSI-v1-tu_vi-tai_bach-01'));
        for(const change of [r=>{r.chartDigest='0'.repeat(64);},r=>{r.input.hour=13;},r=>{r.profile.schoolId='invented';},r=>{r.profile.luuHaTable='t1-tan-bien-8-31';},r=>{r.profile.luuHaTable='b3-legacy-initial';},
            r=>{r.selection.palaceId='phu_the';},r=>{r.boxes={};},r=>{r.input.name='PRIVATE_NAME';}]){
            const bad=structuredClone(request);change(bad);assert.equal((await post(bad)).status,400);
        }
        for(const headers of [{authorization:''},{authorization:'x'.repeat(71)+'é'},{origin:'http://127.0.0.1'}]) assert.equal((await post(request,headers)).status,403);
        assert.equal((await post(request,{},service.url+'?release=1')).status,400);
        assert.equal((await fetch(service.url,{headers:{authorization:`Bearer ${service.token}`}})).status,400);
        const newRequest={...request,selection:{...request.selection,chartId:'v3-next-revision'}};
        assert.equal((await (await post(newRequest)).json()).selection.chartId,'v3-next-revision');
    } finally {await service.close();}
});
