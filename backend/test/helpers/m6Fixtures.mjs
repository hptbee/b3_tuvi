// Canonical engine casts, engineering regression expectations; no natal expert golden claim.
import {createHash} from 'node:crypto';
import {castLocalChart,LOCAL_PROFILE} from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareM6Chart,aggregateM6Evidence,projectM6Evidence} from '../../src/knowledge/semantics/m6Evidence/index.js';
export const REF001=Object.freeze({year:1993,month:3,day:10,hour:12,gender:1});
const canonical=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(canonical):Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const digest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
export function committed(input=REF001){
    const cast=castLocalChart(input),{calendar:_calendar,...chartCore}=cast.normalizedChart;
    return {cast,request:{input,profile:LOCAL_PROFILE,chartDigest:digest({...chartCore,input:{...chartCore.input,name:''}})}};
}
export function fixture(runtime,input=REF001){
    const f=committed(input),prepared=prepareM6Chart(f.request);
    if(!prepared.valid)throw Error(prepared.reasonCodes.join(','));
    const evaluation=aggregateM6Evidence(runtime,prepared.handle);
    return {...f,chartHandle:prepared.handle,evaluation,dto:projectM6Evidence(evaluation)};
}
