// M6-only data boundary; callers never supply source content or evaluation results.
import {snapshotData} from '../plainSnapshot.js';
export const M6_LIMITS=Object.freeze({nodes:262144,depth:48,keys:2048,string:24000,bytes:8*1024*1024});
export const M6_INPUT_LIMITS=Object.freeze({nodes:128,depth:6,keys:16,string:256,bytes:4096});
export const fail=code=>{throw Error(code);};
export function checkBytes(value,limits=M6_LIMITS){
    let bytes=0;
    const add=n=>{bytes+=n;if(bytes>limits.bytes)fail('M6_DATA_LIMIT');};
    const scalar=x=>{
        if(typeof x==='string'&&x.length>limits.string)fail('M6_DATA_LIMIT');
        add(Buffer.byteLength(JSON.stringify(x),'utf8'));
    };
    const visit=x=>{
        if(x===null||typeof x!=='object'){scalar(x);return;}
        add(2);const array=Array.isArray(x),keys=Object.keys(x);
        for(let i=0;i<keys.length;i++){
            if(i)add(1);
            if(!array){scalar(keys[i]);add(1);}
            visit(x[keys[i]]);
        }
    };
    visit(value);return bytes;
}
export function snapshot(value,limits=M6_LIMITS){
    const copy=snapshotData(value,limits);if(!copy.ok)fail('M6_INVALID_DATA');
    checkBytes(copy.value,limits);return copy.value;
}
export const freeze=value=>{
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}
    return value;
};
