// Tân Biên source-comparative checks. No production placement table is an expected-value oracle.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {normalizeChart} from '../src/engine/normalizeChart.js';
import sourcePins from './fixtures/supportingPlacementSourcePins.json' with {type:'json'};

const wrap=n=>((n-1)%12+12)%12+1;
const chart=(stem=0,month=1,day=1,hour=1,gender=1,leap=false)=>calculateTuVi(stem,stem%2+1,day,month,hour,gender,leap);
const positions=(c,name)=>findStarOnChart(c.boxes,name).map(h=>h.index);
// Literal transcription of Tân Biên §8.32, Giáp..Quý, Tý=1. Includes the source's Quý=Tuất row.
const TRU_T1=[6,7,1,6,7,9,3,7,10,11];
const monthRules=[['Thiên Hình',10],['Thiên Diêu',2],['Thiên Y',2]];

test('the two source excerpts remain bound to the existing frozen independent captures',()=>{
    for(const id of ['p12','stem']){
        const p=sourcePins.pins.find(p=>p.id===id);assert.ok(p);
        const text=fs.readFileSync(new URL('../../'+p.path,import.meta.url),'utf8').replaceAll('\r\n','\n');
        const span=text.split('\n').slice(p.lines[0]-1,p.lines[1]).join('\n');
        assert.equal(createHash('sha256').update(span).digest('hex'),p.lfSha256,id);
    }
});
test('Thiên Trù follows every independently transcribed birth-stem row, not month/hour/sex',()=>{
    for(let stem=0;stem<10;stem++)for(const gender of [1,-1])for(const [month,day,hour]of[[1,1,1],[6,15,7],[12,30,12]]){
        assert.deepEqual(positions(chart(stem,month,day,hour,gender),'Thiên Trù'),[TRU_T1[stem]],`stem ${stem}, ${month}/${day}, hour ${hour}, sex ${gender}`);
    }
    // F01 records a modern Quý=Hợi alternative. It is not an authorized default-table correction.
    assert.deepEqual(positions(chart(9),'Thiên Trù'),[11]);
    assert.notDeepEqual(positions(chart(9),'Thiên Trù'),[12]);
});
test('Hình, Riêu/Diêu and Y follow the source anchors over every month and both hour ends',()=>{
    for(let month=1;month<=12;month++)for(const hour of [1,12])for(const gender of [1,-1]){
        const c=chart(0,month,8,hour,gender);
        for(const [name,anchor]of monthRules)assert.deepEqual(positions(c,name),[wrap(anchor+month-1)],`${name}, month ${month}, hour ${hour}, sex ${gender}`);
    }
});
test('the B3 day-15 leap convention is explicit and separate from the source month rule',()=>{
    for(const [month,day,effective]of[[2,14,2],[2,15,3],[2,16,3],[12,14,12],[12,15,1],[12,16,1]]){
        const c=chart(1,month,day,12,-1,true);
        for(const [name,anchor]of monthRules)assert.deepEqual(positions(c,name),[wrap(anchor+effective-1)],`${name}, leap ${month}/${day}`);
    }
});
test('colocated Thiên Y and Riêu preserve two identities through normalization, not an alias merge',()=>{
    // F01 rules.authored.json binds source Thiên Riêu to thien_dieu as label correspondence only.
    for(let month=1;month<=12;month++){
        const c=chart(0,month),n=normalizeChart({tuviInfo:c,lunarInfo:{canIndex:0,chiIndex:1}});
        for(const id of ['thien_dieu','thien_y']){
            const hits=n.palaces.flatMap(p=>p.stars.filter(s=>s.starId===id).map(s=>({branch:p.branchId,category:s.category})));
            assert.deepEqual(hits,[{branch:wrap(2+month-1),category:'phu_tinh'}],`${id}, month ${month}`);
        }
    }
});
