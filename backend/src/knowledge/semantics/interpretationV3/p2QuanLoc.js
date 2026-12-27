// Private Quan Lộc (non-Menh) source registration. Applicability, editorial verification and publication remain separate.
// Reuses the existing /3 compiler, preparation boundary, evaluator and integration registry; no second evaluator.
// The packet is registered through quan-loc-registry-pins.v1.json (p2Encoding.quanLocFamily); the Ref001 P1 relation registry is
// used unchanged, so no existing Menh/Ref001 unit digest is touched.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {compileP2Placement,loadP2EncodingInputs} from './p2Encoding.js';
import {preparedP2Data,prepareV3P2Unit} from './p2Preparation.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2Integration,createP2IntegrationFromCorpus} from './p2Integration.js';
import {effectiveQuanLocRelations,QUAN_LOC_RELATION_SUCCESSORS_PATH} from './quanLocRelations.js';
import {applyQuanLocUnitSuccessors,quanLocR2Pins,quanLocTdR2Pins,quanLocMajorR2Pins,quanLocMajorBatch2R2Pins,quanLocLiemTrinh1R2Pins,quanLocAllR2Pins,QUAN_LOC_BASE_PINS_PATH} from './quanLocSuccessors.js';
import {loadMigrationInputs} from './migration.js';
import {reviewedDigest} from './reviewedPacket.js';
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
/** The pinned r2 successor packets, each file hash-checked; also re-checks the batch-1 pin file. */
export function loadQuanLocR2Packets(root,{all=false}={}){
    const r2Pins=all?[quanLocR2Pins(),quanLocTdR2Pins(),quanLocMajorR2Pins(),quanLocMajorBatch2R2Pins(),quanLocLiemTrinh1R2Pins()]:[quanLocR2Pins()];
    const read=p=>{const bytes=readFileSync(resolve(root,p));if(bytes.length>8<<20)fail('QUAN_LOC_SOURCE_LIMIT');return bytes.toString('utf8').replaceAll('\r\n','\n');};
    const packets=[];
    for(const r2 of r2Pins){
        if(r2.base.path!==QUAN_LOC_BASE_PINS_PATH||sha(read(r2.base.path))!==r2.base.fileSha256)fail('QUAN_LOC_R2_BASE_PINS_MISMATCH');
        for(const [path,digest] of Object.entries(r2.files))if(sha(read(path))!==digest)fail('QUAN_LOC_R2_FILE_HASH_MISMATCH');
        for(const f of r2.families){if(!Object.hasOwn(r2.files,f.packetRef))fail('QUAN_LOC_R2_UNPINNED_INPUT');packets.push(JSON.parse(read(f.packetRef)));}
    }
    return freeze(packets);
}
/**
 * options.relationSuccessors (default false): add the reviewed SHOWN_TOGETHER relation successor. The default keeps the frozen P1
 * relation registry exactly as the pinned research witness verification observed it; the published executor and the editorial
 * cohort derivation request the successor.
 * options.unitSuccessors (default false): replace each superseded batch-1 unit, in place and under the same id, by its pinned r2
 * successor encoding (quanLocSuccessors.js). The default keeps the batch-1 encodings exactly as the frozen batch-1 witness
 * verification observed them; the published executor and the r2 verification request the successors.
 * options.corpus: an already-loaded execution corpus of the same root (read-only, frozen); loaded here when absent.
 */
export function loadP2QuanLoc(root,{relationSuccessors=false,unitSuccessors=false,corpus:shared}={}){
    // `corpus`: an already-loaded execution corpus of the same root may be shared (read-only, frozen), as loadP2Palaces does.
    const base=loadQuanLocSources(root),corpus=shared??loadP2ExecutionCorpus(root),allR2=unitSuccessors==='all';
    const sources=unitSuccessors?freeze({...base,packets:applyQuanLocUnitSuccessors(base.packets,loadQuanLocR2Packets(root,{all:allR2}),pins,allR2?quanLocAllR2Pins():quanLocR2Pins())}):base;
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
        inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,encodeStatus:raw.encodeStatus,source:raw.locator,compiled:true,...(raw.supersedes?{supersedes:raw.supersedes.unitDigest}:{}),
            interpretationAllowed:false,blockers:raw.blockers,dependencies:compiled.dependencies.length,witnessCount:raw.witnesses.length,publication:'WITHHELD'});
    }
    // One registry: the complete Ref001/legacy corpus plus these handles, so cross-unit and legacy peer effects stay intact.
    return freeze({sources,corpus,handles,inventory,relations,registry:createP2IntegrationFromCorpus(corpus,handles)});
}

/** Fixed published family: all seven batch-1 definitions, the r2 replacement and the required pair.
 * The private loader above retains its full corpus/options contract. This adapter never selects by chart,
 * star or polarity; any foreign peer dependency refuses the bounded registration instead of dropping it.
 */
export function loadPublishedP2QuanLoc(root){
    const base=loadQuanLocSources(root);
    // Keep every existing source input required, without compiling/preparing the unrelated migration corpus.
    const inputs=loadMigrationInputs(root),original=loadP2EncodingInputs(root);
    const sources=freeze({...base,packets:applyQuanLocUnitSuccessors(base.packets,loadQuanLocR2Packets(root,{all:true}),pins,quanLocAllR2Pins())});
    const ids=new Set(sources.packets.flatMap(p=>p.units.map(u=>u.unitId)));
    if(ids.size!==7||original.packet.units.some(u=>ids.has(u.unitId))||inputs.documents.register.rows.some(r=>ids.has(r.unit)))fail('QUAN_LOC_PUBLISHED_ID_CLOSURE');
    const baseRelations=inputs.documents.relations;
    if(reviewedDigest(baseRelations)!==pins.relationSuccessors.baseRelations)fail('QUAN_LOC_BASE_RELATIONS_MISMATCH');
    const successorText=readFileSync(resolve(root,QUAN_LOC_RELATION_SUCCESSORS_PATH),'utf8').replaceAll('\r\n','\n');
    if(sha(successorText)!==pins.relationSuccessors.fileSha256)fail('QUAN_LOC_RELATION_SUCCESSOR_FILE_HASH_MISMATCH');
    const relations=effectiveQuanLocRelations(baseRelations,JSON.parse(successorText),ids,pins.relationSuccessors.relations);
    // Scan both endpoints and nested metadata (including absenceGuards keys and resolvesTo) before preparation.
    const references=value=>{
        const found=new Set(),walk=(x,reference=false)=>{
            if(typeof x==='string'&&(reference||/^(?:P2:|CSI-|B3-DC-)/.test(x)))found.add(x);
            else if(x&&typeof x==='object')for(const [key,child] of Object.entries(x)){
                if(/^(?:P2:|CSI-|B3-DC-)/.test(key))found.add(key);
                if(key==='absenceGuards'&&child&&typeof child==='object')Object.keys(child).forEach(id=>found.add(id));
                walk(child,['unitId','left','right','resolvesTo'].includes(key));
            }
        };walk(value);return [...found];
    };
    for(const row of relations.relations){
        const refs=references(row);
        if(refs.some(id=>ids.has(id))&&refs.some(id=>!ids.has(id)))fail('QUAN_LOC_FOREIGN_PEER_DEPENDENCY');
    }
    const handles=[],inventory=[];
    for(const packet of sources.packets)for(const raw of packet.units){
        if(references(raw).some(id=>!ids.has(id)))fail('QUAN_LOC_FOREIGN_UNIT_DEPENDENCY');
        const input={...sources.context,raw},compiled=compileP2Placement(input);
        if(!compiled.valid||compiled.wave!==3)fail(`QUAN_LOC_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
        if(references(compiled.dependencies).some(id=>!ids.has(id)))fail('QUAN_LOC_FOREIGN_COMPILED_DEPENDENCY');
        const prepared=prepareV3P2Unit(compiled.unit,input,relations);
        if(!prepared.valid)fail(`QUAN_LOC_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
        // Prepared metadata is the evaluator's actual boundary; retain complete touching disputes and relations.
        if(references(preparedP2Data(prepared.handle).relations).some(id=>!ids.has(id)))fail('QUAN_LOC_FOREIGN_PREPARED_DEPENDENCY');
        handles.push(prepared.handle);
        inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,encodeStatus:raw.encodeStatus,source:raw.locator,compiled:true,...(raw.supersedes?{supersedes:raw.supersedes.unitDigest}:{}),
            interpretationAllowed:false,blockers:raw.blockers,dependencies:compiled.dependencies.length,witnessCount:raw.witnesses.length,publication:'WITHHELD'});
    }
    return freeze({sources,handles,inventory,relations,registry:createP2Integration(handles)});
}
