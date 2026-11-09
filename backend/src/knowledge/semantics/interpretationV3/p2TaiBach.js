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
import {createP2Integration,createP2IntegrationFromCorpus} from './p2Integration.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=code=>{throw Error(code);};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const pins=freeze(JSON.parse(readFileSync(new URL('./tai-bach-registry-pins.v1.json',import.meta.url),'utf8')));

function loadPinnedSources(root){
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
    return freeze({sources:{packets:pins.families.map(f=>json(f.packetRef)),context},relations:json(pins.relationsRef)});
}
export function loadTaiBachSources(root){return loadPinnedSources(root).sources;}

// Compilation/preparation is identical for the full private corpus and bounded published family.
function prepareSources(sources,relations,known){
    const handles=[],inventory=[];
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
    return {handles,inventory};
}
/** Compiles and prepares every pinned Tài Bạch unit beside the complete Ref001/legacy corpus (unchanged private API). */
export function loadP2TaiBach(root){
    const sources=loadTaiBachSources(root),corpus=loadP2ExecutionCorpus(root);
    const relations=corpus.legacy.inputs.documents.relations,{handles,inventory}=prepareSources(sources,relations,new Set(corpus.entries.map(e=>e.id)));
    return freeze({sources,corpus,handles,inventory,relations,registry:createP2IntegrationFromCorpus(corpus,handles)});
}

/** Pure closure check, not a source-registration capability. Any new peer dependency requires a reviewed closure adapter. */
export function verifyTaiBachPublishedClosure(relations,rawUnits){
    const ids=new Set(rawUnits.map(u=>u.unitId)),cells=new Set(rawUnits.map(u=>`${u.starId}:${u.palace}`));
    const expected=new Set(pins.families.flatMap(f=>Object.keys(f.units)));
    if(ids.size!==rawUnits.length||ids.size!==expected.size||[...ids].some(id=>!expected.has(id)))fail('TAI_BACH_PUBLISHED_UNIT_SCOPE');
    // Batch applicability can look up other units only through prepared relations.
    // Check every key/value, including absenceGuards and externalIdentity.resolvesTo,
    // so an incoming or unfamiliar reference cannot hide outside left/right.
    const referencesUnit=value=>typeof value==='string'?ids.has(value):!!value&&typeof value==='object'&&Object.entries(value).some(([key,child])=>ids.has(key)||referencesUnit(child));
    if(relations.relations.some(referencesUnit))fail('TAI_BACH_PUBLISHED_PEER_CLOSURE_REQUIRED');
    // These existing dispute forms are copied whole into every prepared result.
    // evaluateBatch does not resolve their other cells through batch members:
    // they are disclosure metadata, never a peer or an intrinsic operand.
    const keys=new Set(['id','kind','severity','cells','summary','locators','proposedHandling']);
    const locatorKeys=new Set(['source','startLine','endLine','lfSha256']);
    const disputes=relations.cellDisputes.filter(d=>d.cells.some(cell=>cells.has(cell)));
    for(const dispute of disputes){
        if(!['reciprocal_divergence','structural_parse_note'].includes(dispute.kind)
            ||Object.keys(dispute).some(key=>!keys.has(key))||referencesUnit(dispute)
            ||['id','severity','summary','proposedHandling'].some(key=>typeof dispute[key]!=='string')
            ||dispute.cells.some(cell=>typeof cell!=='string'||!/^\w+:\w+$/.test(cell))
            ||!Array.isArray(dispute.locators)||dispute.locators.some(locator=>!locator||typeof locator!=='object'
                ||Object.keys(locator).some(key=>!locatorKeys.has(key))||typeof locator.source!=='string'
                ||typeof locator.lfSha256!=='string'||!Number.isInteger(locator.startLine)||!Number.isInteger(locator.endLine)))fail('TAI_BACH_PUBLISHED_DISPUTE_CLOSURE_REQUIRED');
    }
    return freeze({unitIds:[...ids],relationCount:0,cellDisputeIds:disputes.map(d=>d.id)});
}
/** Published family only: all eight source inputs and the full P1 registry remain pinned and checked.
 * The frozen P1 snapshot gives these ten units no Rule E peer edges. Compile every
 * family member with the unchanged compiler/preparation; retain complete dispute
 * metadata and alternative plans, without migrating unrelated legacy units.
 */
export function loadPublishedP2TaiBach(root){
    const {sources,relations}=loadPinnedSources(root),raw=sources.packets.flatMap(p=>p.units);
    const closure=verifyTaiBachPublishedClosure(relations,raw),{handles,inventory}=prepareSources(sources,relations,new Set());
    return freeze({sources,handles,inventory,relations,closure,registry:createP2Integration(handles)});
}
