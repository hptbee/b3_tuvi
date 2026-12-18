// Exact source-family registrations. Research bytes stay frozen; no caller manifest can grant authority.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from './reviewedPacket.js';
import {wave1Blocked} from './p2Encoding.js';
export {wave1Family,wave1Blocked,wave1RelationDigest} from './p2Encoding.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const pins=freeze(JSON.parse(readFileSync(new URL('./wave1-registry-pins.v1.json',import.meta.url),'utf8')));
const r2Pins=freeze(JSON.parse(readFileSync(new URL('./wave1-r2-registry-pins.v1.json',import.meta.url),'utf8')));
const fail=code=>{throw Error(code);};
export function wave1Relations(packets){
    const all=new Map(packets.flatMap(p=>p.units).map(u=>[u.unitId,u]));
    return {schema:'b3.wave1-peer-context/1',cellDisputes:[],relations:packets.flatMap((p,pi)=>p.relations.map((r,i)=>{
        const right=r.right??`W1-EXTERNAL-${r.external.clauseSha256}`;
        const absenceGuards={};
        for(const id of[r.left,right]){const peer=all.get(id);if(peer&&wave1Blocked(peer))absenceGuards[id]={condition:peer.condition,source:peer.locator};}
        if(r.external?.condition)absenceGuards[right]={condition:r.external.condition,source:r.external};
        return {...r,id:`W1-${pi+1}-${String(i+1).padStart(3,'0')}`,right,
            status:r.status??r.relationStatus,anchors:{functionPalace:'menh'},
            ...(Object.keys(absenceGuards).length?{absenceGuards}:{}),
            contextOnly:true};
    }))};
}
function loadWave1FromPins(root,sourcePins){
    const data={};
    for(const [path,digest]of Object.entries(sourcePins.files)){
        const bytes=readFileSync(resolve(root,path));if(bytes.length>8<<20)fail('WAVE1_SOURCE_LIMIT');
        const text=bytes.toString('utf8').replaceAll('\r\n','\n');
        if(createHash('sha256').update(text).digest('hex')!==digest)fail('WAVE1_FILE_HASH_MISMATCH');
        data[path]=text;
    }
    const packets=sourcePins.families.map(f=>JSON.parse(data[f.packetRef]));
    const p1Conventions=JSON.parse(data[sourcePins.p1Ref]);
    const source=JSON.parse(data[sourcePins.specsRef]).sources.J2;
    const relations=wave1Relations(packets);
    if(reviewedDigest(relations)!==sourcePins.relations)fail('WAVE1_RELATION_BINDING_MISMATCH');
    const contexts=packets.map((packet,index)=>{
        const family=sourcePins.families[index],base=JSON.parse(data[sourcePins.p2Ref]);
        const local=JSON.parse(data[family.conventionsRef]);
        const p2Conventions={...base,conventions:[...base.conventions,...local.conventions]};
        if(new Set([...p1Conventions.conventions,...p2Conventions.conventions].map(c=>c.id)).size!==p1Conventions.conventions.length+p2Conventions.conventions.length)fail('WAVE1_DUPLICATE_CONVENTION');
        return {packet,context:{source,sourceText:data[source.path],p1Conventions,p2Conventions}};
    });
    return freeze({contexts,relations});
}
export function loadWave1Sources(root,{r2Successors=false}={}){return loadWave1FromPins(root,r2Successors?r2Pins:pins);}
export function loadWave1R2Sources(root){return loadWave1FromPins(root,r2Pins);}
