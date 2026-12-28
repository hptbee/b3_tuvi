import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {createApp} from '../src/app.js';
import {defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';

// Literal research witness birth inputs; no client-provided placement or approval fixtures.
const cases=[
    ['thien_co',{year:2021,month:12,day:4,hour:8,gender:-1}],
    ['thai_duong',{year:2007,month:12,day:13,hour:2,gender:1}],
    ['tham_lang',{year:2011,month:9,day:18,hour:22,gender:-1}],
    ['thien_luong',{year:2012,month:10,day:24,hour:14,gender:-1}],
    ['that_sat',{year:1970,month:4,day:25,hour:23,gender:1}],
];
// Tham Lang, Thiên Lương and Thất Sát × Mệnh have records released under the owner-adopted D-8a decision
// (release-preparation/menh-d8a-cohort-1). Thiên Cơ and Thái Dương serve nothing on their witnesses and must stay empty.
// Thiên Cơ 03a is authorized under D-8 since the domain-authority base advanced to the #430 merge (7f4827df); on this witness it
// evaluates UNRESOLVED, so the cell is not_evaluable and still serves nothing. Thái Dương :02a is released,
// but this witness remains not_evaluable; release and matching runtime serving are separate gates.
const STILL_BLOCKED=new Map([['thien_co','not_evaluable'],['thai_duong','not_evaluable']]);
const released=JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8')).candidates.filter(c=>c.publication==='released');
test('blocked Mệnh cells stay empty; the D-8a cells serve only their released records, through the real public HTTP gateway',async t=>{
    const server=createApp({publicRateLimit:{maxRequests:100}}).listen(0,'127.0.0.1');
    await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
    t.after(()=>new Promise(resolve=>server.close(resolve)));
    const url=`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;
    for(const [starId,input] of cases){
        const selection={starId,palaceId:'menh'};
        const post=body=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
        const res=await post({input:{...input,name:'PRIVATE_BIRTH_SENTINEL'},selection});
        assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
        const dto=await res.json();
        assert.deepEqual(Object.keys(dto).sort(),['availability','interpretations','schema','selection','undetermined']);
        if(STILL_BLOCKED.has(starId)){assert.equal(dto.availability,STILL_BLOCKED.get(starId));assert.deepEqual(dto.interpretations,[]);assert.equal(dto.undetermined,false);}
        if(starId==='thai_duong') {
            const unitId='M3:menh:thai_duong:02a',digest='f8596560f1a0aa8d3ad596ecacb6fa7d5fc25a3795a3054aedb029e30866a0b5';
            const artifact= released.find(c=>c.candidateId===tokenOf(unitId));
            assert.ok(artifact,'the identity must be in the released artifact');
            assert.equal(artifact.contentDigest,digest);
            const trace=defaultV3Release.interpretIdentified({...input,name:''},selection);
            assert.equal(trace.traceStatus,'COMPLETE');
            assert.equal(trace.response.availability,'not_evaluable');
            assert.deepEqual(trace.served,[]);
            assert.deepEqual(trace.undetermined,[
                {unitId,candidateId:tokenOf(unitId),contentDigest:digest,servedUnder:['MDC-D1-D6/1#D1','MDC-D8A/1#D8A-SOLO']},
                {unitId:'M3:menh:thai_duong:06a',candidateId:tokenOf('M3:menh:thai_duong:06a'),contentDigest:'a8a469bf24396adcaf504f66851d20d0486c5604076d9d0250c7701acb4f9b8a',servedUnder:['MDC-BR-COMPLETE/1#BR-MV-PAIR','MDC-D1-D6/1#D1','MDC-D1-D6/1#DN-COMBINED','MDC-D8A/1#D8A-SOLO']}
            ]);
            const decisions=defaultV3Release.activeDecisionIds();
            for(const id of ['MDC-D1-D6/1#D1','MDC-D8A/1#D8A-SOLO'])assert.ok(decisions?.includes(id),id);
        }
        else for(const item of dto.interpretations){
            const {applicability,provenance,...content}=item;assert.equal(applicability,'APPLIES');
            assert.ok(released.some(c=>isDeepStrictEqual(c.publicContent,content)&&c.publicContent.starId===starId&&c.publicContent.palace==='menh'),`${starId}: only a released record`);
        }
        assert.deepEqual(dto.selection,selection);
        assert.doesNotMatch(JSON.stringify(dto),/PRIVATE_BIRTH_SENTINEL|M3:|J2:|reviewer|clause|sourceRevision|LIVE_PEER|docs\//);
        assert.equal((await post({input,selection,interpretationAllowed:true})).status,400);
    }
});
