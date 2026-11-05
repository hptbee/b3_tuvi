// Private Quan Lộc (non-Menh) source registration. Applicability, editorial verification and publication remain separate.
// Reuses the existing /3 compiler, preparation boundary, evaluator and integration registry; no second evaluator.
// The packet is registered through quan-loc-registry-pins.v1.json (p2Encoding.quanLocFamily); the Ref001 P1 relation registry is
// used unchanged, so no existing Menh/Ref001 unit digest is touched.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit} from './p2Preparation.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2IntegrationFromCorpus} from './p2Integration.js';
import {effectiveQuanLocRelations,QUAN_LOC_RELATION_SUCCESSORS_PATH} from './quanLocRelations.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=code=>{throw Error(code);};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const pins=freeze(JSON.parse(readFileSync(new URL('./quan-loc-registry-pins.v1.json',import.meta.url),'utf8')));

export function loadQuanLocSources(root){
    const data={};
    for(const [path,digest] of Object.entries(pins.files)){
        const bytes=readFileSync(resolve(root,path));if(bytes.length>8<<20)fail('QUAN_LOC_SOURCE_LIMIT');
        const text=bytes.toString('utf8').replaceAll('\r\n','\n');
        if(sha(text)!==digest)fail('QUAN_LOC_FILE_HASH_MISMATCH');
        data[path]=text;
    }
    const json=p=>{if(!Object.hasOwn(data,p))fail('QUAN_LOC_UNPINNED_INPUT');return JSON.parse(data[p]);};
    const source=json(pins.specsRef).sources.J2;
    const context={source,sourceText:data[source.path],p1Conventions:json(pins.p1Ref),p2Conventions:json(pins.p2Ref)};
    return freeze({packets:pins.families.map(f=>json(f.packetRef)),context});
}
/**
 * options.relationSuccessors (default false): add the reviewed SHOWN_TOGETHER relation successor. The default keeps the frozen P1
 * relation registry exactly as the pinned research witness verification observed it; the published executor and the editorial
 * cohort derivation request the successor.
 */
export function loadP2QuanLoc(root,{relationSuccessors=false}={}){
    const sources=loadQuanLocSources(root),corpus=loadP2ExecutionCorpus(root);
    const known=new Set(corpus.entries.map(e=>e.id)),handles=[],inventory=[];
    // Frozen P1 relations plus the reviewed additive Quan Lộc successor (pinned file and effective digest). Ref001/legacy handles keep the frozen registry.
    const successorText=readFileSync(resolve(root,QUAN_LOC_RELATION_SUCCESSORS_PATH),'utf8').replaceAll('\r\n','\n');
    if(sha(successorText)!==pins.relationSuccessors.fileSha256)fail('QUAN_LOC_RELATION_SUCCESSOR_FILE_HASH_MISMATCH');
    const unitIds=new Set(sources.packets.flatMap(pk=>pk.units.map(u=>u.unitId)));
    const relations=relationSuccessors?effectiveQuanLocRelations(corpus.legacy.inputs.documents.relations,JSON.parse(successorText),unitIds,pins.relationSuccessors.relations):corpus.legacy.inputs.documents.relations;
    for(const packet of sources.packets)for(const raw of packet.units){
        if(known.has(raw.unitId))fail(`QUAN_LOC_DUPLICATE_CANONICAL_ID:${raw.unitId}`);known.add(raw.unitId);
        const input={...sources.context,raw},compiled=compileP2Placement(input);
        if(!compiled.valid||compiled.wave!==3)fail(`QUAN_LOC_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
        const prepared=prepareV3P2Unit(compiled.unit,input,relations);
        if(!prepared.valid)fail(`QUAN_LOC_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
        handles.push(prepared.handle);
        inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,encodeStatus:raw.encodeStatus,source:raw.locator,compiled:true,
            interpretationAllowed:false,blockers:raw.blockers,dependencies:compiled.dependencies.length,witnessCount:raw.witnesses.length,publication:'WITHHELD'});
    }
    // One registry: the complete Ref001/legacy corpus plus these handles, so cross-unit and legacy peer effects stay intact.
    return freeze({sources,corpus,handles,inventory,relations,registry:createP2IntegrationFromCorpus(corpus,handles)});
}
