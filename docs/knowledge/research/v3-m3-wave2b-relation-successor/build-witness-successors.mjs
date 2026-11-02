#!/usr/bin/env node
// Derives the witness successors for the J2:219 relation successors with the packet's own research evaluator
// (eval-lib.mjs: evaluateContextualEntry + contract 7.1 + packet relations), NOT the production V3 evaluator.
// Usage: node build-witness-successors.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=dirname(fileURLToPath(import.meta.url)),ROOT=resolve(HERE,'..','..','..','..');
const imp=p=>import(pathToFileURL(resolve(ROOT,p)).href);
const {castChart,chartFacts,evaluateAll,factProblems}=await imp('docs/knowledge/research/v3-m3-menh-wave2b-units/tools/eval-lib.mjs');
const {applyWave2RelationSuccessors}=await imp('backend/src/knowledge/semantics/interpretationV3/wave2Sources.js');
const OUT=resolve(ROOT,'backend/src/knowledge/semantics/interpretationV3/wave2-witness-successors.v1.json');
const read=p=>JSON.parse(readFileSync(resolve(ROOT,p),'utf8').replaceAll('\r\n','\n'));
const doc=read('docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json');
const succ=read('backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json');
const merged={...doc,relations:applyWave2RelationSuccessors({relations:doc.relations},succ,new Set(doc.units.map(u=>u.unitId))).relations};
const AFFECTED=['M3:menh:liem_trinh:05','M3:menh:liem_trinh:09','M3:menh:liem_trinh:15b'];
const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
const out=[];
const cache=new Map();
const evalCast=cast=>{const k=JSON.stringify(cast);if(!cache.has(k)){const {chart,certainty}=castChart(cast);cache.set(k,{chart,certainty,base:evaluateAll(doc,chart),next:evaluateAll(merged,chart)});}return cache.get(k);};
for(const id of AFFECTED){
    const unit=doc.units.find(u=>u.unitId===id);
    for(const w of unit.witnesses.filter(w=>w.kind==='ENGINE_CAST')){
        const {certainty,base,next}=evalCast(w.cast),b=base.get(id),n=next.get(id);
        if(certainty!=='COMPUTED')throw Error('calendar');
        if(b.result!==w.expected||!same(b.livePeers,w.livePeers??[]))throw Error(`research evaluator disagrees with the frozen witness ${id}|${w.id}`);
        if(n.result!==w.expected||!same(n.livePeers,w.livePeers??[]))
            out.push({op:'supersede',unitId:id,witnessId:w.id,sourceExpected:w.expected,expected:n.result,livePeers:n.livePeers,
                why:`J2:219 relation successors (wave2-relation-successors.v1.json): live peers now ${JSON.stringify(n.livePeers)}; derived by the packet research evaluator (eval-lib.mjs), not by the V3 evaluator.`});
    }
}
// New positive witness for 09 at Mão/Dậu (no Thiên Tướng, so 15b cannot hold): male, birth stem Bính.
const target=doc.units.find(u=>u.unitId==='M3:menh:liem_trinh:09');
let found=null;
search:for(const year of [1936,1946,1956,1966,1976,1986,1996,2006])for(const month of [3,5,7,9,11])for(const day of [8,18,26])for(const hour of [1,5,9,13,17,21]){
    const cast={year,month,day,hour,gender:1};let r;try{r=evalCast(cast);}catch{continue;}
    const f=chartFacts(r.chart);
    if(f.birthStem!=='Bính'||!['Mão','Dậu'].includes(f.menhBranch)||f.menhMain.join()!=='liem_trinh,pha_quan'||r.certainty!=='COMPUTED')continue;
    const n=r.next.get(target.unitId);
    if(n.result==='APPLIES'&&!n.livePeers.length){found={cast,f,n};break search;}
}
if(!found)throw Error('no Mão/Dậu Bính positive witness found');
const requiredFacts={palaces:[{palace:'menh',branch:found.f.menhBranch,main:['liem_trinh','pha_quan'],has:[],lacks:[]}],birthStem:'Bính',sex:'male'};
if(factProblems(evalCast(found.cast).chart,requiredFacts).length)throw Error('premise');
out.push({op:'add',unitId:target.unitId,witness:{kind:'ENGINE_CAST',id:'positive_mao_dau_successor',role:'POSITIVE',cast:found.cast,requiredFacts,observed:found.f,
    expected:'APPLIES',decisive:[],alternativeResults:{},livePeers:[],
    why:`Mão/Dậu with Phá Quân: 天相 cannot share the palace, so the J2:219 mitigation 15b does not hold; Bính and the seat hold. Derived by the packet research evaluator after the J2:219 relation successors.`}});
const doc2={schema:'b3.wave2-witness-successors/1',about:'Reviewed witness successors for the frozen Wave 2B packet after the J2:219 relation successors. Frozen packets are never edited; verification and the coverage audit read the effective witnesses. Expectations come from the packet research evaluator, never the V3 evaluator.',
    reviewState:'PROPOSED_NOT_REVIEWED',successors:out};
const text=JSON.stringify(doc2,null,2)+'\n';
if(process.argv[2]==='--write')writeFileSync(OUT,text);
else if(process.argv[2]==='--check'){if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text)throw Error('WITNESS_SUCCESSOR_DRIFT');}
else throw Error('Use --write or --check');
console.log(`witness successors: ${out.length} (${out.filter(o=>o.op==='supersede').length} supersede, ${out.filter(o=>o.op==='add').length} add)`);
