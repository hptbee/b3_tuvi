// Quan Lộc batch-1 relation successor. The frozen P1 relation registry (relations.json) is never edited: an additive, separately
// pinned file appends reviewed SHOWN_TOGETHER pairs between two Quan Lộc units in the in-memory registry used by the Quan Lộc family.
// It can only append a pair that the frozen registry does not hold, only between known Quan Lộc units, and never as a live peer,
// an exclusion or a replacement, so it cannot change how any Ref001/Menh unit is evaluated.
import {reviewedDigest} from './reviewedPacket.js';
const fail=code=>{throw Error(code);};
export const QUAN_LOC_RELATION_SUCCESSORS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-relation-successors.v1.json';
const pairKey=(a,b)=>[a,b].sort().join('|');
const KEYS=['id','op','left','right','type','status','peerEffect','anchors','scope','evidence','rationale','verdict','ownerDecision','rulingRef'];
export function applyQuanLocRelationSuccessors(base,successors,unitIds){
    if(!successors||successors.schema!=='b3.quan-loc-relation-successors/1'||!Array.isArray(successors.successors))fail('QUAN_LOC_RELATION_SCHEMA');
    const relations=base.relations.map(r=>({...r})),seen=new Set(),pairs=new Set(relations.map(r=>pairKey(r.left,r.right)));
    for(const s of successors.successors){
        if(Object.keys(s).length!==KEYS.length||KEYS.some(k=>!Object.hasOwn(s,k)))fail('QUAN_LOC_RELATION_SHAPE');
        if(!/^QL1-REL-\d{3}$/.test(s.id)||seen.has(s.id)||relations.some(r=>r.id===s.id))fail('QUAN_LOC_RELATION_ID');seen.add(s.id);
        if(s.op!=='add')fail('QUAN_LOC_RELATION_OP');
        if(!unitIds.has(s.left)||!unitIds.has(s.right)||s.left===s.right||!/^P2:[a-z_]+:quan_loc:\d+$/.test(s.left)||!/^P2:[a-z_]+:quan_loc:\d+$/.test(s.right))fail('QUAN_LOC_RELATION_UNKNOWN_UNIT');
        if(s.type!==null||s.status!=='COMPATIBLE_NO_RELATION'||s.peerEffect!=='SHOWN_TOGETHER')fail('QUAN_LOC_RELATION_NOT_SHOWN_TOGETHER');
        if(s.anchors?.functionPalace!=='quan_loc'||!Array.isArray(s.evidence)||!s.evidence.length||typeof s.rationale!=='string'||!s.rationale||typeof s.verdict!=='string'||!s.verdict)fail('QUAN_LOC_RELATION_BASIS');
        if(s.ownerDecision!==null)fail('QUAN_LOC_RELATION_OWNER_DECISION');
        const key=pairKey(s.left,s.right);if(pairs.has(key))fail('QUAN_LOC_RELATION_PAIR_EXISTS');pairs.add(key);
        const {op:_op,...row}=s;relations.push({...row,source:s.id,supersedesDerived:null});
    }
    return {...base,relations};
}
/** True when `relations` holds a SHOWN_TOGETHER compatible row for exactly this unordered pair. */
export function hasShownTogether(relations,a,b){
    return relations.some(r=>pairKey(r.left,r.right)===pairKey(a,b)&&r.peerEffect==='SHOWN_TOGETHER'&&r.status==='COMPATIBLE_NO_RELATION'&&r.type===null&&r.anchors?.functionPalace==='quan_loc');
}
/** Effective Quan Lộc relation registry from already-read inputs; verifies the pinned effective digest. */
export function effectiveQuanLocRelations(baseRelations,successors,unitIds,expectedDigest){
    const effective=applyQuanLocRelationSuccessors(baseRelations,successors,unitIds);
    if(reviewedDigest(effective)!==expectedDigest)fail('QUAN_LOC_RELATION_SUCCESSOR_BINDING_MISMATCH');
    return effective;
}
