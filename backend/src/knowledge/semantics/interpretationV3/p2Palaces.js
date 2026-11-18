// Private P2 palace-family (non-Menh: Phúc Đức, Điền Trạch, ...) source registration. Applicability, editorial verification and
// publication remain separate. Reuses the existing /3 compiler, preparation boundary, evaluator and integration registry; no second
// evaluator. Packets are registered through palace-registry-pins.v1.json (p2Encoding.palaceFamily, wave 5); the frozen P1 relation
// registry is used unchanged, so no existing Menh/Ref001/Tài Bạch/Quan Lộc unit digest is touched.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit} from './p2Preparation.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2Integration,createP2IntegrationFromCorpus} from './p2Integration.js';
import {applyPalaceUnitSuccessors,loadPalaceSuccessorPackets} from './palaceSuccessors.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=code=>{throw Error(code);};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const pins=freeze(JSON.parse(readFileSync(new URL('./palace-registry-pins.v1.json',import.meta.url),'utf8')));

function loadPinnedSources(root){
    const data={};
    for(const [path,digest] of Object.entries(pins.files)){
        const bytes=readFileSync(resolve(root,path));if(bytes.length>8<<20)fail('PALACE_SOURCE_LIMIT');
        const text=bytes.toString('utf8').replaceAll('\r\n','\n');
        if(sha(text)!==digest)fail('PALACE_FILE_HASH_MISMATCH');
        data[path]=text;
    }
    const json=p=>{if(!Object.hasOwn(data,p))fail('PALACE_UNPINNED_INPUT');return JSON.parse(data[p]);};
    const source=json(pins.specsRef).sources.J2;
    const context={source,sourceText:data[source.path],p1Conventions:json(pins.p1Ref),p2Conventions:json(pins.p2Ref)};
    return freeze({sources:{packets:pins.families.map(f=>json(f.packetRef)),context},relations:json(pins.relationsRef)});
}
export function loadPalaceSources(root){return loadPinnedSources(root).sources;}

// Both loaders use exactly the same compiler, preparation and inventory projection.
function prepareSources(sources,relations,known){
    const handles=[],inventory=[];
    for(const packet of sources.packets)for(const raw of packet.units){
        if(known.has(raw.unitId))fail(`PALACE_DUPLICATE_CANONICAL_ID:${raw.unitId}`);known.add(raw.unitId);
        const input={...sources.context,raw},compiled=compileP2Placement(input);
        if(!compiled.valid||compiled.wave!==5)fail(`PALACE_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
        const prepared=prepareV3P2Unit(compiled.unit,input,relations);
        if(!prepared.valid)fail(`PALACE_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
        handles.push(prepared.handle);
        inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,encodeStatus:raw.encodeStatus,source:raw.locator,compiled:true,...(raw.supersedes?{supersedes:raw.supersedes.unitDigest}:{}),
            interpretationAllowed:false,blockers:raw.blockers,dependencies:compiled.dependencies.length,witnessCount:raw.witnesses.length,publication:'WITHHELD'});
    }
    return {handles,inventory};
}

/** Complete private corpus API, including its optional shared corpus, remains unchanged. */
// options.unitSuccessors (default false): replace each superseded unit, in place and under the same id, by its pinned same-ID source
// successor (palace-successor-pins.v1.json, palaceSuccessors.js). The default keeps the frozen encodings exactly as the frozen research
// witness verifications observed them; the published executor requests the successors (v3Inputs.js V3_PALACE_SOURCE_SUCCESSORS).
function withUnitSuccessors(root,base,on){return on?freeze({...base,packets:applyPalaceUnitSuccessors(base.packets,loadPalaceSuccessorPackets(root,pins),pins)}):base;}
export function loadP2Palaces(root,{corpus:shared,unitSuccessors=false}={}){
    const sources=withUnitSuccessors(root,loadPalaceSources(root),unitSuccessors),corpus=shared??loadP2ExecutionCorpus(root);
    const relations=corpus.legacy.inputs.documents.relations;
    const {handles,inventory}=prepareSources(sources,relations,new Set(corpus.entries.map(e=>e.id)));
    return freeze({sources,corpus,handles,inventory,relations,registry:createP2IntegrationFromCorpus(corpus,handles)});
}

const publishedDisputeIds=Object.freeze([
    'CSI-D-022','CSI-D-023','CSI-D-024','CSI-D-025','CSI-D-027','CSI-D-028','CSI-D-029','CSI-D-030','CSI-D-031','CSI-D-032','CSI-D-033','CSI-D-034','CSI-D-035','CSI-D-036','CSI-D-037',
    'CSI-D-038','CSI-D-039','CSI-D-040','CSI-D-041','CSI-D-043','CSI-D-045','CSI-D-047','CSI-D-048','CSI-D-049','CSI-D-050','CSI-D-051','CSI-D-052','CSI-D-053','CSI-D-054','CSI-D-055','CSI-D-056','CSI-D-057','CSI-D-058',
    'CSI-D-059','CSI-D-060','CSI-D-061','CSI-D-063','CSI-D-064','CSI-D-065','CSI-D-066','CSI-D-067','CSI-D-068',
    'CSI-D-069','CSI-D-070','CSI-D-071','CSI-D-072'
]);
const upcomingDisputeCells=Object.freeze({
    'CSI-D-023':['vu_khuc:huynh_de','pha_quan:huynh_de'],
    'CSI-D-050':['tham_lang:no_boc'],
    'CSI-D-051':['cu_mon:no_boc'],
    'CSI-D-055':['thien_dong:quan_loc'],
    'CSI-D-056':['thai_duong:quan_loc'],
    'CSI-D-071':['thai_duong:phu_mau','thien_luong:phu_mau']
});
/** Pure closure proof, never a source-registration capability. New dependencies require review. */
export function verifyPalacesPublishedClosure(relations,rawUnits){
    const ids=new Set(rawUnits.map(u=>u.unitId)),expected=new Set(pins.families.flatMap(f=>Object.keys(f.units)));
    if(ids.size!==rawUnits.length||ids.size!==expected.size||rawUnits.some(u=>!expected.has(u.unitId)
        ||u.unitId.split(':')[1]!==u.starId||u.unitId.split(':')[2]!==u.palace))fail('PALACE_PUBLISHED_UNIT_SCOPE');
    const cells=new Set(rawUnits.map(u=>`${u.starId}:${u.palace}`));
    const referencesUnit=value=>typeof value==='string'?ids.has(value):!!value&&typeof value==='object'
        &&Object.entries(value).some(([key,child])=>ids.has(key)||referencesUnit(child));
    // prepareV3P2Unit selects left/right edges; batch evaluation may resolve peers and
    // absenceGuards. Reject incoming/outgoing/nested references, including resolvesTo,
    // rather than silently dropping an unfamiliar dependency on a family member.
    if(Object.keys(relations).some(key=>!['schema','about','counts','relations','cellDisputes'].includes(key))
        ||!Array.isArray(relations.relations)||relations.relations.some(referencesUnit))fail('PALACE_PUBLISHED_PEER_CLOSURE_REQUIRED');
    const keys=new Set(['id','kind','severity','cells','summary','locators','proposedHandling']);
    const locatorKeys=new Set(['source','startLine','endLine','lfSha256']);
    const kinds=new Set(['reciprocal_contradiction','reciprocal_divergence','textual_corruption',
        'cross_juan_divergence','parse_dependent_contradiction','structural_impossible_cohost','suspected_modern_gloss','structural_parse_note',
        'structural_impossible_branch','witness_wording_variant']);
    const disputes=relations.cellDisputes.filter(d=>d.cells.some(cell=>cells.has(cell)));
    const expectedIds=publishedDisputeIds.filter(id=>!upcomingDisputeCells[id]||upcomingDisputeCells[id].some(cell=>cells.has(cell)));
    if(disputes.length!==expectedIds.length||disputes.some((d,i)=>d.id!==expectedIds[i]))
        fail('PALACE_PUBLISHED_DISPUTE_CLOSURE_REQUIRED');
    // evaluateV3Batch copies these whole objects as disclosure only. Their other cells
    // are never batch lookups or Rule E operands; retain every locator and other cell.
    for(const dispute of disputes){
        if(!kinds.has(dispute.kind)||Object.keys(dispute).some(key=>!keys.has(key))||referencesUnit(dispute)
            ||['id','severity','summary','proposedHandling'].some(key=>typeof dispute[key]!=='string')
            ||dispute.cells.some(cell=>typeof cell!=='string'||!/^\w+:\w+$/.test(cell))
            ||!Array.isArray(dispute.locators)||dispute.locators.some(locator=>!locator||typeof locator!=='object'
                ||Object.keys(locator).some(key=>!locatorKeys.has(key))||typeof locator.source!=='string'
                ||typeof locator.lfSha256!=='string'||!Number.isInteger(locator.startLine)||!Number.isInteger(locator.endLine)))
            fail('PALACE_PUBLISHED_DISPUTE_CLOSURE_REQUIRED');
    }
    return freeze({unitIds:[...ids],relationCount:0,cellDisputeIds:disputes.map(d=>d.id)});
}
/** Fixed pinned family only; all pinned units, pending decisions, and the whole P1 snapshot
 * remain intact. No legacy preparation, alternative evaluator, or caller manifest. */
export function loadPublishedP2Palaces(root,{unitSuccessors=false}={}){
    const pinned=loadPinnedSources(root),sources=withUnitSuccessors(root,pinned.sources,unitSuccessors),relations=pinned.relations,raw=sources.packets.flatMap(p=>p.units);
    const closure=verifyPalacesPublishedClosure(relations,raw),{handles,inventory}=prepareSources(sources,relations,new Set());
    return freeze({sources,handles,inventory,relations,closure,registry:createP2Integration(handles)});
}
