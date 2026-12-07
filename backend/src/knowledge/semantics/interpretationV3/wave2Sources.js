// Exact Wave2 source-family registrations. Research bytes stay frozen; no caller manifest can grant authority.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {reviewedDigest} from './reviewedPacket.js';
import {wave1Blocked} from './p2Encoding.js';
import {loadThatSat19IsolatedSuccessor,applyThatSat19IsolatedUnitSuccessor,applyThatSat19IsolatedRelationSuccessor} from './wave2ThatSat19IsolatedSuccessor.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const pins=freeze(JSON.parse(readFileSync(new URL('./wave2-registry-pins.v1.json',import.meta.url),'utf8')));
const fail=code=>{throw Error(code);};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const R='docs/knowledge/research/';
export const WAVE2_REFS=freeze({
    p1Ref:`${R}v3-domain-rulings-p1/conventions.json`,p2Ref:`${R}v3-p2-ref001-star-specs/p2-conventions.json`,
    specsRef:`${R}contextual-stars-v2/SPECS.json`,
    inventoryRef:`${R}v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json`,
    wave1Refs:[`${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`,`${R}v3-m3-menh-wave1b-units/wave1b-units.json`],
    families:[
        {id:'wave2a',packetRef:`${R}v3-m3-menh-wave2a-units/wave2a-units.json`,stars:['thien_co','thien_luong'],
            conventionRefs:[`${R}v3-m3-menh-wave1a-units/m3w1a-conventions.json`,`${R}v3-m3-menh-wave1b-units/conventions.local.json`,`${R}v3-m3-menh-wave2a-units/conventions.local.json`]},
        {id:'wave2b',packetRef:`${R}v3-m3-menh-wave2b-units/wave2b-units.json`,stars:['liem_trinh','that_sat'],
            conventionRefs:[`${R}v3-m3-menh-wave2b-units/conventions.local.json`]},
        {id:'wave2c',packetRef:`${R}v3-m3-menh-wave2c-units/wave2c-units.json`,stars:['thai_duong','thai_am','tham_lang'],
            conventionRefs:[`${R}v3-m3-menh-wave1a-units/m3w1a-conventions.json`,`${R}v3-m3-menh-wave1b-units/conventions.local.json`,`${R}v3-m3-menh-wave2c-units/conventions.local.json`]},
        {id:'wave2d',packetRef:`${R}v3-m3-menh-wave2-existing-reconciliation/gap-units.json`,stars:['tu_vi','thien_phu'],
            conventionRefs:[`${R}v3-m3-menh-wave2-existing-reconciliation/conventions.local.json`]},
        // Thiên Đồng × Mệnh successor encodings (the legacy SPECS candidates stay evaluation context only, unchanged).
        {id:'wave2e',packetRef:`${R}v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json`,stars:['thien_dong'],
            conventionRefs:[`${R}v3-m3-menh-wave1a-units/m3w1a-conventions.json`,`${R}v3-m3-menh-wave1b-units/conventions.local.json`,`${R}v3-m3-menh-wave2a-units/conventions.local.json`,
                `${R}v3-m3-menh-wave2b-units/conventions.local.json`,`${R}v3-m3-menh-wave2c-units/conventions.local.json`,`${R}v3-m3-menh-wave2e-thien-dong-units/conventions.local.json`]},
        // Tử Vi × Mệnh and Thiên Phủ × Mệnh successor encodings of five fully source-stated legacy SPECS candidates (the legacy
        // candidates stay evaluation context only, unchanged). No unit uses a convention; the family reuses the wave 2d local registry.
        {id:'wave2f',packetRef:`${R}v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json`,stars:['tu_vi','thien_phu'],
            conventionRefs:[`${R}v3-m3-menh-wave2-existing-reconciliation/conventions.local.json`]},
    ],
});
/** Combined P2 registry for one family: Ref001 base plus the exact imported/local registries, no duplicate ids. */
export function wave2Conventions(base,locals){
    const conventions=[...base.conventions,...locals.flatMap(l=>l.conventions)];
    if(new Set(conventions.map(c=>c.id)).size!==conventions.length)fail('WAVE2_DUPLICATE_CONVENTION');
    return {...base,conventions};
}
const clauseKey=(line,clause)=>`${line}:${sha(clause)}`;
/**
 * Pinned Rule E registry. External peers keep the packet's literal liveness condition (absence guard) and
 * are never replaced by another unit's evaluation; `resolvesTo` is identity metadata only.
 */
export function wave2Relations(packets,{wave1Packets,specs}){
    const all=new Map(packets.flatMap(p=>p.units).map(u=>[u.unitId,u]));
    const byClause=new Map();
    for(const u of [...wave1Packets.flatMap(p=>p.units),...packets.flatMap(p=>p.units)]){
        const k=clauseKey(u.locator.line,u.clause);byClause.set(k,[...(byClause.get(k)??[]),u.unitId]);
    }
    const seen=new Set(),relations=[];
    packets.forEach((p,pi)=>p.relations.forEach((r,i)=>{
        if(!r.left||!all.has(r.left))fail('WAVE2_RELATION_UNKNOWN_LEFT');
        if(r.right&&!all.has(r.right))fail('WAVE2_RELATION_UNKNOWN_RIGHT');
        if(!r.right&&!r.external)fail('WAVE2_RELATION_UNBOUND');
        const ext=r.external??null;
        if(ext&&!r.right){
            if(!ext.clauseSha256&&!ext.candidateId)fail('WAVE2_EXTERNAL_IDENTITY_MISSING');
            if(ext.clause&&ext.clauseSha256&&sha(ext.clause)!==ext.clauseSha256)fail('WAVE2_EXTERNAL_CLAUSE_HASH');
            if(ext.candidateId){
                const index=/^\/candidates\/(\d+)$/.exec(ext.specsPointer??'')?.[1],candidate=index===undefined?null:specs.candidates[Number(index)];
                if(!candidate||candidate.id!==ext.candidateId)fail('WAVE2_EXTERNAL_CANDIDATE_POINTER');
                if(ext.condition&&!isDeepStrictEqual(ext.condition,candidate.condition))fail('WAVE2_EXTERNAL_CANDIDATE_CONDITION');
            }
        }
        const right=r.right??`W2-EXTERNAL-${ext.clauseSha256??ext.candidateId}`;
        const pair=[r.left,right].sort().join('|');
        if(seen.has(pair))fail('WAVE2_DUPLICATE_RELATION');seen.add(pair);
        const absenceGuards={};
        for(const id of[r.left,right]){const peer=all.get(id);if(peer&&wave1Blocked(peer))absenceGuards[id]={condition:peer.condition,source:peer.locator,hoaCarrierGuard:true};}
        if(ext?.condition&&!r.right)absenceGuards[right]={condition:ext.condition,source:ext,hoaCarrierGuard:true};
        const resolvesTo=ext&&!r.right?(ext.candidateId?[ext.candidateId]:(byClause.get(`${ext.line}:${ext.clauseSha256}`)??[])):[];
        relations.push({...r,type:r.type??null,id:`W2-${pi+1}-${String(i+1).padStart(3,'0')}`,right,
            status:r.status??r.relationStatus,anchors:{functionPalace:'menh'},
            ...(Object.keys(absenceGuards).length?{absenceGuards}:{}),
            ...(ext&&!r.right?{externalIdentity:{resolvesTo,evaluation:'LITERAL_ABSENCE_GUARD_ONLY'}}:{}),
            contextOnly:true});
    }));
    return {schema:'b3.wave2-peer-context/1',cellDisputes:[],relations};
}
const SUCCESSOR_PATH=new URL('./wave2-relation-successors.v1.json',import.meta.url);
// Additive private diagnostics; do not rewrite historical digest-bound publication lineage.
export const WAVE2_REMAINING_RELATIONS_PATH='backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json';
const pairKey=(a,b)=>[a,b].sort().join('|');
/**
 * Reviewed relation successors. The frozen registry above keeps its own digest; a successor may only replace or
 * append one unordered pair between two known Wave 2 units, as an unresolved LIVE_PEER, never as an exclusion.
 */
export function applyWave2RelationSuccessors(base,successors,unitIds){
    if(successors.schema!=='b3.wave2-relation-successors/1')fail('WAVE2_SUCCESSOR_SCHEMA');
    const relations=base.relations.map(r=>({...r})),seen=new Set();
    for(const s of successors.successors){
        if(seen.has(s.id))fail('WAVE2_SUCCESSOR_DUPLICATE_ID');seen.add(s.id);
        if(!unitIds.has(s.left)||!unitIds.has(s.right)||s.left===s.right)fail('WAVE2_SUCCESSOR_UNKNOWN_UNIT');
        if(s.peerEffect!=='LIVE_PEER'||s.relationStatus!=='UNRESOLVED'||s.type!=='qualifies')fail('WAVE2_SUCCESSOR_NOT_UNRESOLVED_PEER');
        if(typeof s.basis!=='string'||!s.basis)fail('WAVE2_SUCCESSOR_BASIS');
        const key=pairKey(s.left,s.right),at=relations.findIndex(r=>pairKey(r.left,r.right)===key);
        const record={...(at>=0?relations[at]:{}),left:s.left,right:s.right,type:s.type,relationStatus:s.relationStatus,status:s.relationStatus,
            peerEffect:s.peerEffect,basis:s.basis,id:s.id,anchors:{functionPalace:'menh'},contextOnly:true};
        if(s.op==='replace'){if(at<0||s.supersedes!==key)fail('WAVE2_SUCCESSOR_REPLACE_TARGET');if(relations[at].externalIdentity||relations[at].absenceGuards)fail('WAVE2_SUCCESSOR_EXTERNAL');relations[at]=record;}
        else if(s.op==='add'){if(at>=0)fail('WAVE2_SUCCESSOR_PAIR_EXISTS');relations.push(record);}
        else fail('WAVE2_SUCCESSOR_OP');
    }
    return {...base,relations};
}
const WITNESS_SUCCESSOR_PATH=new URL('./wave2-witness-successors.v1.json',import.meta.url);
/**
 * Effective ENGINE_CAST witnesses after the reviewed witness successors. The frozen packet is never edited: a successor
 * overrides the expectation of one existing witness, or appends one new witness, for a unit that gained a relation.
 */
export function applyWave2WitnessSuccessors(packets,successors){
    if(successors.schema!=='b3.wave2-witness-successors/1')fail('WAVE2_WITNESS_SUCCESSOR_SCHEMA');
    const effective=new Map(packets.flatMap(p=>p.units).map(u=>[u.unitId,u.witnesses.map(w=>({...w}))]));
    for(const s of successors.successors){
        const list=effective.get(s.unitId);if(!list)fail('WAVE2_WITNESS_SUCCESSOR_UNKNOWN_UNIT');
        if(s.op==='supersede'){
            const at=list.findIndex(w=>w.id===s.witnessId&&w.kind==='ENGINE_CAST');
            if(at<0||list[at].expected!==s.sourceExpected)fail('WAVE2_WITNESS_SUCCESSOR_TARGET');
            list[at]={...list[at],expected:s.expected,livePeers:[...s.livePeers],successorOf:s.witnessId};
        }else if(s.op==='add'){
            if(list.some(w=>w.id===s.witness.id)||s.witness.kind!=='ENGINE_CAST')fail('WAVE2_WITNESS_SUCCESSOR_ADD');
            list.push({...s.witness});
        }else fail('WAVE2_WITNESS_SUCCESSOR_OP');
    }
    return effective;
}
function readPinned(root){
    const data={};
    for(const [path,digest] of Object.entries(pins.files)){
        const bytes=readFileSync(resolve(root,path));if(bytes.length>8<<20)fail('WAVE2_SOURCE_LIMIT');
        const text=bytes.toString('utf8').replaceAll('\r\n','\n');
        if(sha(text)!==digest)fail('WAVE2_FILE_HASH_MISMATCH');
        data[path]=text;
    }
    return data;
}
export function loadWave2Sources(root,{isolatedThatSat19=false}={}){
    const data=readPinned(root),json=p=>{if(!Object.hasOwn(data,p))fail('WAVE2_UNPINNED_INPUT');return JSON.parse(data[p]);};
    const packets=pins.families.map(f=>json(f.packetRef));
    const p1Conventions=json(pins.p1Ref),specs=json(pins.specsRef),source=specs.sources.J2;
    const wave1Packets=pins.wave1Refs.map(json),inventory=json(pins.inventoryRef);
    const frozenRelations=wave2Relations(packets,{wave1Packets,specs});
    if(reviewedDigest(frozenRelations)!==pins.relations)fail('WAVE2_RELATION_BINDING_MISMATCH');
    const successorText=readFileSync(SUCCESSOR_PATH,"utf8").replaceAll('\r\n','\n');
    if(sha(successorText)!==pins.relationSuccessors.fileSha256)fail('WAVE2_SUCCESSOR_FILE_HASH_MISMATCH');
    const unitIds=new Set(packets.flatMap(p=>p.units.map(u=>u.unitId)));
    const historical=applyWave2RelationSuccessors(frozenRelations,JSON.parse(successorText),unitIds);
    const baseRelations=applyWave2RelationSuccessors(historical,json(WAVE2_REMAINING_RELATIONS_PATH),unitIds);
    if(reviewedDigest(baseRelations)!==pins.relationSuccessors.relations)fail('WAVE2_RELATION_SUCCESSOR_BINDING_MISMATCH');
    const successor=json(pins.unitSuccessors.path);
    for(const [path,digest] of Object.entries(successor.evidencePins)){if(!Object.hasOwn(data,path)||sha(data[path])!==digest)fail('WAVE2_UNIT_SUCCESSOR_EVIDENCE');}
    const baseEffectivePackets=applyWave2UnitSuccessors(packets,successor);
    const ts19Bundle=isolatedThatSat19?loadThatSat19IsolatedSuccessor(root):null;
    const effectivePackets=ts19Bundle?baseEffectivePackets.map((p,idx)=>pins.families[idx].id==='wave2b'?applyThatSat19IsolatedUnitSuccessor(p,ts19Bundle):p):baseEffectivePackets;
    const relations=ts19Bundle?applyThatSat19IsolatedRelationSuccessor(baseRelations,unitIds,ts19Bundle):baseRelations;
    const contexts=effectivePackets.map((packet,index)=>{
        const family=pins.families[index];
        const p2Conventions=wave2Conventions(json(pins.p2Ref),family.conventionRefs.map(json));
        if(new Set([...p1Conventions.conventions,...p2Conventions.conventions].map(c=>c.id)).size!==p1Conventions.conventions.length+p2Conventions.conventions.length)fail('WAVE2_DUPLICATE_CONVENTION');
        if(packet.units.some(u=>u.palace!=='menh'||!family.stars.includes(u.starId)))fail('WAVE2_INVALID_ANCHOR');
        return {family:family.id,packet,context:{source,sourceText:data[source.path],p1Conventions,p2Conventions,...(ts19Bundle?{isolatedThatSat19:true}:{})}};
    });
    const witnessText=readFileSync(WITNESS_SUCCESSOR_PATH,'utf8').replaceAll('\r\n','\n');
    if(sha(witnessText)!==pins.witnessSuccessors.fileSha256)fail('WAVE2_WITNESS_SUCCESSOR_FILE_HASH_MISMATCH');
    const effectiveWitnesses=applyWave2WitnessSuccessors(effectivePackets,JSON.parse(witnessText));
    return freeze({contexts,relations,specs,inventory,wave1Packets,effectiveWitnesses});
}
export function wave2Pins(){return pins;}

export const WAVE2_UNIT_SUCCESSOR_PATH='backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json';
// Exact effective-source substitution, not a domain adoption service. Only B19D19's
// resolved blocker changes; the original source, AST, witnesses and peers stay pinned.
export function applyWave2UnitSuccessors(packets,successor){
    const id='M3:menh:thien_dong:04a';
    const fields=['schema','originalUnitDigest','evidencePins','units','relations'];
    const evidence=['docs/planning/adoption/DR-B19D19-LAYER.final-disposition.md','docs/engineering/release-preparation/b19d19-layer/image-observation.json','docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json'];
    if(!successor||Object.keys(successor).length!==fields.length||fields.some(k=>!Object.hasOwn(successor,k))||successor.schema!=='b3.wave2-unit-successors/1'||!Array.isArray(successor.units)||successor.units.length!==1||successor.units[0]?.unitId!==id)fail('WAVE2_UNIT_SUCCESSOR_SHAPE');
    if(!successor.evidencePins||Object.keys(successor.evidencePins).length!==evidence.length||evidence.some(p=>!/^[a-f0-9]{64}$/.test(successor.evidencePins[p]??'')))fail('WAVE2_UNIT_SUCCESSOR_EVIDENCE');
    const originals=packets.flatMap(p=>p.units).filter(u=>u.unitId===id);
    if(originals.length!==1||reviewedDigest(originals[0])!==successor.originalUnitDigest)fail('WAVE2_UNIT_SUCCESSOR_BASE');
    const original=originals[0],unit=successor.units[0];
    const expected={...original,encodeStatus:'READY',blockers:[],disputes:original.disputes.filter(d=>d!=='B19D19'),notes:unit.notes};
    if(typeof unit.notes!=='string'||!unit.notes.trim()||!isDeepStrictEqual(unit,expected))fail('WAVE2_UNIT_SUCCESSOR_SCOPE');
    const relations=packets.flatMap(p=>p.relations).filter(r=>r.left===id||r.right===id);
    if(!isDeepStrictEqual(successor.relations,relations))fail('WAVE2_UNIT_SUCCESSOR_RELATIONS');
    return packets.map(p=>({...p,units:p.units.map(u=>u.unitId===id?unit:u)}));
}
