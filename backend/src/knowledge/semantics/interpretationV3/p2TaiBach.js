// Private Tài Bạch (non-Menh) source registration. Applicability, editorial verification and publication remain separate.
// Reuses the existing /3 compiler, preparation boundary, evaluator and integration registry; no second evaluator.
// The packet is registered through tai-bach-registry-pins.v1.json (p2Encoding.taiBachFamily); the frozen P1 relation registry is
// used unchanged, so no existing Menh/Ref001 unit digest is touched.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit} from './p2Preparation.js';
import {reviewedDigest} from './reviewedPacket.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2Integration,createP2IntegrationFromCorpus} from './p2Integration.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=code=>{throw Error(code);};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const pins=freeze(JSON.parse(readFileSync(new URL('./tai-bach-registry-pins.v1.json',import.meta.url),'utf8')));

// Reviewed whole disclosure records for the eight pinned families. Updating this
// closure requires reviewing every cell and kind, including cells outside the batch.
const publishedDisputes=freeze({
    'CSI-D-033':'d0aeea93cd8a1282f390b38271adf0876895359327dbf8dc75b5ac1d43a0da1a', // reciprocal_divergence
    'CSI-D-034':'9a9e749ef6c00c9aa429036165252c8089271aa5c396f1897eadbd5260e44b98', // reciprocal_divergence
    'CSI-D-035':'f72670062f369d007ab201368773a714fbadb15555e9fe3da3b5fd701546d0e6', // reciprocal_divergence
    'CSI-D-037':'33872c438c5f7f6edc24d392d73dc05b46a7cdb2966567cd13d8d174040d8990', // structural_parse_note
    'CSI-D-043':'abc4ef4206b36022fcd638d5e9c8a715d7be70c9f494867cdaa5461c5bcf565b', // reciprocal_divergence
    'CSI-D-044':'61c15583b6045710bbe98d5a21a0ac76d933dded8597750a794d90700975c873', // reciprocal_divergence
    'CSI-D-046':'2c64a222f4381a2f1b334bb561bf0def5bcc7d73d51ac85fc45ae7b2688bdbf0', // witness_wording_variant
    'CSI-D-048':'9b26ba69aa2edc104ab7a1ce72365c3804270ee0c70806e1e3b9eabbacd8ca88', // reciprocal_contradiction
});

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
    const expected=new Map(pins.families.flatMap(f=>Object.keys(f.units).map(id=>[id,f])));
    if(ids.size!==rawUnits.length||ids.size!==expected.size||rawUnits.some(u=>{
        const family=expected.get(u.unitId);
        return !family||u.palace!==(family.palace??'tai_bach')||!family.stars.includes(u.starId)
            ||u.unitId.split(':')[1]!==u.starId||u.unitId.split(':')[2]!==u.palace;
    }))fail('TAI_BACH_PUBLISHED_UNIT_SCOPE');
    // Batch applicability can look up other units only through prepared relations.
    // Check every key/value, including absenceGuards and externalIdentity.resolvesTo,
    // so an incoming or unfamiliar reference cannot hide outside left/right.
    const referencesUnit=value=>typeof value==='string'?ids.has(value):!!value&&typeof value==='object'&&Object.entries(value).some(([key,child])=>ids.has(key)||referencesUnit(child));
    if(relations.relations.some(referencesUnit))fail('TAI_BACH_PUBLISHED_PEER_CLOSURE_REQUIRED');
    // The complete fixed records are disclosure metadata, including hard
    // reciprocal contradictions; evaluateBatch never resolves their cells as peers.
    // Hash every field so missing/extra records, kinds, cells or future operands
    // cannot silently broaden the bounded adapter's reviewed closure.
    const disputes=relations.cellDisputes.filter(d=>Array.isArray(d.cells)&&d.cells.some(cell=>cells.has(cell)));
    if(disputes.length!==Object.keys(publishedDisputes).length
        ||new Set(disputes.map(d=>d.id)).size!==disputes.length
        ||disputes.some(d=>!Object.hasOwn(publishedDisputes,d.id)||referencesUnit(d)
            ||reviewedDigest(d)!==publishedDisputes[d.id]))fail('TAI_BACH_PUBLISHED_DISPUTE_CLOSURE_REQUIRED');
    return freeze({unitIds:[...ids],relationCount:0,cellDisputeIds:disputes.map(d=>d.id)});
}
/** Published registration only: all thirteen source inputs and the full P1 registry remain pinned and checked.
 * The eight families span Tài Bạch, Thiên Di and Nô Bộc. The frozen P1 snapshot
 * gives these twenty-four units no Rule E peer edges. Compile every
 * family member with the unchanged compiler/preparation; retain complete dispute
 * metadata and alternative plans, without migrating unrelated legacy units.
 */
export function loadPublishedP2TaiBach(root){
    const {sources,relations}=loadPinnedSources(root),raw=sources.packets.flatMap(p=>p.units);
    const closure=verifyTaiBachPublishedClosure(relations,raw),{handles,inventory}=prepareSources(sources,relations,new Set());
    return freeze({sources,handles,inventory,relations,closure,registry:createP2Integration(handles)});
}
