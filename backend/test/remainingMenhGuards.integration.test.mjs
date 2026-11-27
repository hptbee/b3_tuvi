import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {createApp} from '../src/app.js';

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
// evaluates UNRESOLVED, so the cell is not_evaluable and still serves nothing. Thái Dương has no released Mệnh record.
const STILL_BLOCKED=new Map([['thien_co','not_evaluable'],['thai_duong','no_applicable']]);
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
        else for(const item of dto.interpretations){
            const {applicability,provenance,...content}=item;assert.equal(applicability,'APPLIES');
            assert.ok(released.some(c=>isDeepStrictEqual(c.publicContent,content)&&c.publicContent.starId===starId&&c.publicContent.palace==='menh'),`${starId}: only a released record`);
        }
        assert.deepEqual(dto.selection,selection);
        assert.doesNotMatch(JSON.stringify(dto),/PRIVATE_BIRTH_SENTINEL|M3:|J2:|reviewer|clause|sourceRevision|LIVE_PEER|docs\//);
        assert.equal((await post({input,selection,interpretationAllowed:true})).status,400);
    }
});
