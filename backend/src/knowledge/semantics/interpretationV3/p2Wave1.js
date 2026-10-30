// Private source registration, applicability and publication remain separate.
import {loadWave1Sources,wave1Blocked} from './wave1Sources.js';
import {compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit,prepareP2Archive} from './p2Preparation.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2IntegrationFromCorpus} from './p2Integration.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
export function loadP2Wave1(root){
    const sources=loadWave1Sources(root),corpus=loadP2ExecutionCorpus(root),handles=[],archives=[],inventory=[];
    const ids=new Set(corpus.entries.map(e=>e.id));
    for(const {packet,context} of sources.contexts)for(const raw of packet.units){
        if(ids.has(raw.unitId))throw Error('WAVE1_DUPLICATE_CANONICAL_ID');ids.add(raw.unitId);
        const input={...context,raw},blocked=wave1Blocked(raw);let unit=null;
        if(blocked)archives.push(prepareP2Archive(input));
        else{
            const compiled=compileP2Placement(input);
            if(!compiled.valid)throw Error(`WAVE1_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
            const prepared=prepareV3P2Unit(compiled.unit,input,sources.relations);
            if(!prepared.valid)throw Error(`WAVE1_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
            handles.push(prepared.handle);unit=compiled.unit;
        }
        inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,encodeStatus:raw.encodeStatus,
            source:raw.locator,compiled:!!unit,interpretationAllowed:raw.encodeStatus==='READY',
            migration:raw.existingEncoding??null,blockers:raw.blockers,predicateNeeds:raw.nodes.filter(n=>n.predicateNeed).map(n=>n.predicateNeed),
            witnessCount:raw.witnesses.length,publication:'WITHHELD'});
    }
    return freeze({sources,corpus,handles,archives,inventory,registry:createP2IntegrationFromCorpus(corpus,handles,archives)});
}
