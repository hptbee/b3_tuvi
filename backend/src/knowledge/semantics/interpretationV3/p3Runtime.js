// Private source-scoped evidence adapter, never a publication consumer or a second applicability engine.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { atPath } from './alternatives.js';
import { snapshotP2Data } from './p2Encoding.js';
import { evaluateUnboundV3Condition, inspectV3Chart, classifyApplicability } from './applicability.js';
import { evaluateP2Corpus } from './p2Corpus.js';
import { evaluateNormalizedFormulas } from '../../../engine/combinationMatch.js';
const pins = JSON.parse(readFileSync(new URL('./p3-runtime-pins.v1.json', import.meta.url)));
const directory = 'docs/knowledge/research/v3-p3-ref001-interactions/';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
// Pins are SHA-256 of the LF form (the repo-wide lfDigest convention): CRLF is normalized before hashing so a Windows autocrlf
// checkout verifies the same committed text. Every other byte still has to match the pin exactly.
const lfBytes = bytes => Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const prepared = new WeakMap();
export function validateP3Documents(input) {
    try {
        const data = snapshotP2Data(input);
        if (Object.keys(data).sort().join() !== 'formations,interactions') throw Error('P3_DOCUMENT_SHAPE');
        // Raw-file pins are checked at load; semantic comparison also rejects caller field/blocker changes.
        for (const key of ['interactions','formations']) if (hash(JSON.stringify(data[key], null, 2)+'\n') !== pins[`${key}.authored.json`]) throw Error('P3_DOCUMENT_PIN_MISMATCH');
        return { valid:true, errors:[] };
    } catch(e) { return { valid:false, errors:[e.message] }; }
}
export function loadP3Runtime(root, corpus) {
    const read = (path, expected) => {
        if (!/^(docs|backend)\/[A-Za-z0-9_./-]+$/.test(path) || path.split('/').includes('..')) throw Error('P3_INVALID_INPUT_PATH');
        const raw = readFileSync(resolve(root,path));
        if (raw.length > 4*1024*1024) throw Error('P3_INPUT_PIN_MISMATCH');
        const bytes = lfBytes(raw);
        if (hash(bytes) !== expected) throw Error('P3_INPUT_PIN_MISMATCH');
        return bytes;
    };
    const index = JSON.parse(read(directory+'research-index.json',pins['research-index.json']));
    const documents = new Map(index.inputs.map(pin=>[pin.path,read(pin.path,pin.sha256)]));
    const interactions = JSON.parse(documents.get(directory+'interactions.authored.json'));
    const formations = JSON.parse(documents.get(directory+'formations.authored.json'));
    if (!validateP3Documents({interactions,formations}).valid) throw Error('P3_DOCUMENT_PIN_MISMATCH');
    const registered = new Map(corpus.packet.units.map(r=>[r.unitId,r]));
    for (const projection of interactions.rules) {
        const source=registered.get(projection.sourceUnitId);
        if (!source || source.starId !== projection.anchors.hostStarId || source.palace !== projection.anchors.functionPalaceId
            || !isDeepStrictEqual(projection.condition,source.condition) || !isDeepStrictEqual(projection.exclusion,source.exclusion)) throw Error('P3_PROJECTION_BINDING_MISMATCH');
    }
    const handle=Object.freeze({kind:'p3-source-context'});
    prepared.set(handle,freeze({interactions,formations,corpus,catalog:JSON.parse(documents.get('backend/src/data/combinations.json'))}));
    return handle;
}
const unknown = (reason) => ({op:'unresolved',operand:{operand:'formation',reasonCode:reason,blocker:reason,additionalReasons:[]}});
function formationTrees(rule, chart) {
    const body=chart.palaces.find(p=>p.id===chart.thanPalaceId)?.functionId;
    const bindings=[];
    const convert=(node,side,path,geometry=false)=>{
        if (!node) return null;
        const origin=rule.nodeOrigins.find(n=>n.nodePath===`$.${side}${path.slice(1)}`);
        if (!origin || origin.op!==node.op || !origin.sourceIndexes.length) throw Error('P3_NODE_BINDING_MISMATCH');
        const attach=(out,engineeringPath='$')=>out && (out.originRef ? out : {...out,
            ...(out.items ? {items:out.items.map((n,i)=>attach(n,`${engineeringPath}.items[${i}]`))} : {}),
            ...(out.item ? {item:attach(out.item,`${engineeringPath}.item`)} : {}),
            origin:({SOURCE_STATED:'SOURCE_STATED',RESEARCH_PLACEHOLDER:'RESEARCH_UNRESOLVED',SCHOOL_RULE_PENDING_D1:'SCHOOL_RULE'})[origin.origin],
            originRef:{unit:rule.id,side,path,engineeringPath},ruleCode:`P3-ADAPTER:${side}:${path}:${engineeringPath}`,
            evidence:origin.sourceIndexes.map(i=>rule.sources[i])});
        bindings.push({side,path,geometry,originalOperator:node.op,origin:origin.origin,sourceIndexes:origin.sourceIndexes});
        const present=(starId,target)=>({op:'star_present',starId,target});
        let out;
        switch(node.op) {
            case 'all': case 'any': {
                const children=node.items.map((n,i)=>convert(n,side,`${path}.items[${i}]`,geometry)).filter(Boolean);
                out=children.length ? {op:node.op==='all'?'and':'or',items:children} : null;break;
            }
            case 'star_present': out=present(node.starId,node.palace);break;
            case 'stars_distributed':
                if(node.stars.length!==2||node.palaces.length!==2)throw Error('P3_UNSUPPORTED_DISTRIBUTION');
                out={op:'or',items:[node.stars,[...node.stars].reverse()].map(stars=>({op:'and',items:stars.map((s,i)=>present(s,node.palaces[i]))}))};break;
            case 'source_relation':
                if(node.relation!=='tam_hop')throw Error('P3_UNSUPPORTED_RELATION');
                out={op:'tam_hop',target:node.target,starIds:rule.anchors.stars};break;
            case 'flank_split': out={op:'flank_split',target:node.target,starIds:node.stars};break;
            case 'host_opposite_pair': {
                const targets=node.targets.map(t=>t==='than_marker'?body:t);
                out={op:'or',items:targets.map(target=>!target?unknown('REQUIRED_BODY_MARKER_MISSING'):{op:'or',items:[node.stars,[...node.stars].reverse()].map(stars=>({op:'and',items:[present(stars[0],target),{op:'opposite',target,starIds:[stars[1]]}]}))})};break;
            }
            case 'source_relation_open': out=unknown(`SOURCE_RELATION_OPEN:${node.relation}`);break;
            case 'brightness_unapproved': out=geometry?null:unknown('BRIGHTNESS_UNAPPROVED:D-1');break;
            case 'UNRESOLVED': out=geometry?null:unknown(node.reason);break;
            default: throw Error('P3_UNSUPPORTED_OPERAND');
        }
        return attach(out);
    };
    return {condition:convert(rule.condition,'condition','$'),exclusion:convert(rule.exclusion,'exclusion','$'),
        geometry:convert(rule.condition,'condition','$',true),bindings,
        requiredBodyMissing:!body && rule.anchors.bodyPalaceMarker===true};
}
export function evaluateP3Runtime(handle,chartHandle) {
    const data=prepared.get(handle), context=inspectV3Chart(chartHandle);
    if (!data || !context) throw Error('P3_UNPREPARED_CONTEXT');
    const batch=evaluateP2Corpus(data.corpus,chartHandle);
    if (!batch.valid) throw Error('P3_P2_BATCH_FAILED');
    const results=new Map(batch.results.map(r=>[r.unitId,r]));
    const interactions=data.interactions.rules.map(spec=>({projectionId:spec.id,sourceUnitId:spec.sourceUnitId,specification:spec,
        applicability:results.get(spec.sourceUnitId) ?? {unitId:spec.sourceUnitId,result:'NOT_EVALUABLE',errors:data.corpus.authored.find(r=>r.id===spec.sourceUnitId)?.errors??[{code:'MISSING_ENCODING'}]},
        execution:'REFERENCE_ONLY',publication:'WITHHELD'}));
    const formations=data.formations.rules.map(spec=>{
        const trees=formationTrees(spec,context.chart);
        const run=tree=>{
            if(!tree)return {status:'UNRESOLVED',trace:[],invalid:false};
            const value=evaluateUnboundV3Condition(tree,chartHandle);
            return {...value,trace:value.trace.map(row=>({...row,sourceBinding:atPath(tree,row.path).originRef,origin:atPath(tree,row.path).origin}))};
        };
        const condition=run(trees.condition),exclusion=spec.exclusion===null?{status:null,trace:[],invalid:false}:run(trees.exclusion),geometry=run(trees.geometry);
        if(condition.invalid||exclusion.invalid||geometry.invalid)throw Error('P3_INVALID_COMPILED_TREE');
        const intrinsic=classifyApplicability(condition.status,exclusion.status,context.requiredInputMissing||trees.requiredBodyMissing);
        // All eight pinned records have explicit unresolved source/owner holds. A false condition remains false.
        const result=['APPLIES','APPLIES_UNDER_CONVENTION'].includes(intrinsic)?'UNRESOLVED':intrinsic;
        const incomplete=spec.nodeOrigins.some(n=>['UNRESOLVED','brightness_unapproved','source_relation_open'].includes(n.op));
        const inventory=data.formations.inventory.find(r=>r.formationId===spec.formationId);
        let legacyRecognition=null;
        if(inventory){
            const profile=inventory.runtimeSnapshot.profile??spec.structuralRef001?.profile;
            const catalog=data.catalog.filter(c=>c.name===inventory.name);
            legacyRecognition={profile,result:evaluateNormalizedFormulas(context.chart,catalog,{profile,includeNonPublic:true}).length?'MATCH':'NO_MATCH',basis:'LEGACY_IDENTITY_ONLY_NOT_SOURCE_APPROVAL'};
        }
        return {id:spec.id,formationId:spec.formationId??null,geometry:{...geometry,scope:'SOURCE_DEFINED_GEOMETRY_ONLY'},legacyRecognition,
            applicability:{result,condition,exclusion,chartRef:context.chartRef},definition:{completeness:incomplete?'INCOMPLETE_OPERANDS':'ENCODED_PREDICATES_DEFINED',blockers:spec.blockers},
            readiness:{research:'SOURCE_SCOPED_PROPOSAL',owner:'UNRESOLVED'},publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
            execution:spec.id.endsWith('REGISTRY')?'AGGREGATE_GUARD_ONLY':'GUARDED_SOURCE_VARIANT',specification:spec,bindings:trees.bindings};
    });
    return freeze({schemaVersion:'b3.p3-evidence/1',chartRef:context.chartRef,interactions,formations,p2Batch:batch,inventoryCount:data.formations.inventory.length});
}
