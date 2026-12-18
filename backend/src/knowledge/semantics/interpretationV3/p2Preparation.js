// Internal capability boundary: staging data alone is never an execution handle.
import { readFileSync } from 'node:fs';
import { validateAndCompileP2Placement, snapshotP2Data, verifiedFrozenP2Meta, cachedFrozenReviewedDigest, validateP2SourceRecord, wave1Blocked, wave1RelationDigest, wave1R2RelationDigest, wave2RelationDigest, wave2IsolatedRelationDigest, quanLocRelationDigest } from './p2Encoding.js';
import { reviewedDigest } from './reviewedPacket.js';
import { p2AlternativePlan } from './p2ExecutionPlan.js';
const pins = JSON.parse(readFileSync(new URL('./reviewed-registry-pins.v1.json', import.meta.url), 'utf8'));
const prepared = new WeakMap();
const archives = new WeakMap();
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
export function preparedP2Data(handle) { return prepared.get(handle); }
export function preparedP2Archive(handle){return archives.get(handle)??null;}
const archive=raw=>Object.fromEntries(Object.entries(raw).filter(([key])=>!['expected','witnesses','coverage'].includes(key)));
export function prepareP2Archive(context){
    const checked=validateP2SourceRecord(context);
    if(!checked.valid||!checked.wave1||!wave1Blocked(checked.raw))throw Error('P2_ARCHIVE_NOT_AUTHORIZED');
    const raw=checked.raw,handle=Object.freeze({kind:'p2-source-archive'});
    archives.set(handle,freeze({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,definition:null,
        archive:archive(raw),executionBlockers:[raw.encodeStatus,...raw.blockers],kind:'SOURCE_BLOCKED'}));
    return handle;
}
export function prepareV3P2Unit(input, context, relationRegistry) {
    const invalid = errors => freeze({ valid: false, errors, handle: null });
    const checked = validateAndCompileP2Placement(input, context);
    if (!checked.valid) return invalid(checked.errors);
    const compiled = checked.compiled, contextSnapshot = checked.contextSnapshot;
    let relationsSnapshot, relationDigest;
    try {
        if (verifiedFrozenP2Meta(relationRegistry)) {
            relationsSnapshot = relationRegistry;
            relationDigest = cachedFrozenReviewedDigest(relationRegistry);
        } else {
            relationsSnapshot = snapshotP2Data(relationRegistry);
            relationDigest = reviewedDigest(relationsSnapshot);
        }
    } catch (e) { return invalid([{ path: '/relations', code: e.message }]); }
    // Quan Lộc (wave 3) accepts the frozen P1 registry or the P1 registry plus its reviewed additive successor; both digests are pinned.
    const allowedRelationDigests = compiled.wave===2?[contextSnapshot.isolatedThatSat19===true?wave2IsolatedRelationDigest():wave2RelationDigest()]:compiled.wave===3?[pins.relations,quanLocRelationDigest()]:compiled.wave1?[wave1RelationDigest(),wave1R2RelationDigest()]:[pins.relations];
    if (!allowedRelationDigests.includes(relationDigest)) return invalid([{ path: '/relations', code: 'RELATION_REGISTRY_MISMATCH' }]);
    let plan;
    try { plan = p2AlternativePlan(compiled.unit, compiled.sourceArchive, contextSnapshot); }
    catch (e) { return invalid([{ path: '/alternatives', code: e.message }]); }
    const unit = compiled.unit, palace = unit.anchors.palace.functionPalaceId, cell = `${unit.anchors.stars[0].starId}:${palace}`;
    const relations = relationsSnapshot.relations.flatMap((r, index) => [r.left, r.right].includes(unit.unitId)
        ? [{ ...r, id: r.id ?? `REL-${String(index + 1).padStart(4, '0')}` }] : []);
    const handle = Object.freeze({ unitId: unit.unitId });
    prepared.set(handle, freeze({ unit, plan, relations, disputes: relationsSnapshot.cellDisputes.filter(d => d.cells.includes(cell)),
        executionBlockers: [], schoolGuard: true, sourceArchive: compiled.sourceArchive, dependencies: compiled.dependencies,
        ...(compiled.wave1?{interpretationAllowed:compiled.interpretationAllowed,archive:archive(compiled.sourceArchive)}:{}),
        ...(compiled.wave===2?{wave:2,hoaCarrierGuard:true}:{}),
        // Palace-family unit waiting on decision keys (p2Encoding.palacePendingDecisions); absent for every READY unit.
        ...(compiled.pendingDecisions?{pendingDecisions:[...compiled.pendingDecisions],
            hoaLexicalAlternative:/MARKER_IN_HOST|HOST_CARRIER/.test(JSON.stringify(compiled.sourceArchive))}:{}) }));
    return freeze({ valid: true, errors: [], handle });
}
