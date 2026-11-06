// Private Tài Bạch (non-Menh) source registration. Applicability, editorial verification and publication remain separate.
// Reuses the existing /3 compiler, preparation boundary, evaluator and integration registry; no second evaluator.
// The packet is registered through tai-bach-registry-pins.v1.json (p2Encoding.taiBachFamily); the frozen P1 relation registry is
// used unchanged, so no existing Menh/Ref001 unit digest is touched.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit} from './p2Preparation.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2IntegrationFromCorpus} from './p2Integration.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=code=>{throw Error(code);};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const pins=freeze(JSON.parse(readFileSync(new URL('./tai-bach-registry-pins.v1.json',import.meta.url),'utf8')));

export function loadTaiBachSources(root){
    const data={};
    for(const [path,digest] of Object.entries(pins.files)){
        const bytes=readFileSync(resolve(root,path));if(bytes.length>8<<20)fail('TAI_BACH_SOURCE_LIMIT');
        const text=bytes.toString('utf8').replaceAll('\r\n','\n');
        if(sha(text)!==digest)fail('TAI_BACH_FILE_HASH_MISMATCH');
        data[path]=text;
    }
    const json=p=>{if(!Object.hasOwn(data,p))fail('TAI_BACH_UNPINNED_INPUT');return JSON.parse(data[p]);};
    const source=json(pins.specsRef).sources.J2;
    const context={source,sourceText:data[source.path],p1Conventions:json(pins.p1Ref),p2Conventions:json(pins.p2Ref)};
    return freeze({packets:pins.families.map(f=>json(f.packetRef)),context});
}
/** Compiles and prepares every pinned Tài Bạch unit beside the complete Ref001/legacy corpus (one registry, all peers intact). */
export function loadP2TaiBach(root){
    const sources=loadTaiBachSources(root),corpus=loadP2ExecutionCorpus(root);
    const relations=corpus.legacy.inputs.documents.relations,known=new Set(corpus.entries.map(e=>e.id)),handles=[],inventory=[];
    for(const packet of sources.packets)for(const raw of packet.units){
        if(known.has(raw.unitId))fail(`TAI_BACH_DUPLICATE_CANONICAL_ID:${raw.unitId}`);known.add(raw.unitId);
        const input={...sources.context,raw},compiled=compileP2Placement(input);
        if(!compiled.valid||compiled.wave!==4)fail(`TAI_BACH_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
        const prepared=prepareV3P2Unit(compiled.unit,input,relations);
        if(!prepared.valid)fail(`TAI_BACH_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
        handles.push(prepared.handle);
        inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,encodeStatus:raw.encodeStatus,source:raw.locator,compiled:true,
            interpretationAllowed:false,blockers:raw.blockers,dependencies:compiled.dependencies.length,witnessCount:raw.witnesses.length,publication:'WITHHELD'});
    }
    return freeze({sources,corpus,handles,inventory,relations,registry:createP2IntegrationFromCorpus(corpus,handles)});
}
