// Internal capability boundary: staging data alone is never an execution handle.
import { readFileSync } from 'node:fs';
import { compileP2Placement, validateP2EncodedUnit, snapshotP2Data } from './p2Encoding.js';
import { reviewedDigest } from './reviewedPacket.js';
import { p2AlternativePlan } from './p2ExecutionPlan.js';
const pins = JSON.parse(readFileSync(new URL('./reviewed-registry-pins.v1.json', import.meta.url), 'utf8'));
const prepared = new WeakMap();
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
export function preparedP2Data(handle) { return prepared.get(handle); }
export function prepareV3P2Unit(input, context, relationRegistry) {
    const invalid = errors => freeze({ valid: false, errors, handle: null });
    const validation = validateP2EncodedUnit(input, context);
    if (!validation.valid) return invalid(validation.errors);
    const compiled = compileP2Placement(context); // Independent recomputation retains guarded dependencies, not caller metadata.
    let relationsSnapshot, contextSnapshot;
    try { relationsSnapshot = snapshotP2Data(relationRegistry); contextSnapshot = snapshotP2Data(context); }
    catch (e) { return invalid([{ path: '/relations', code: e.message }]); }
    if (reviewedDigest(relationsSnapshot) !== pins.relations) return invalid([{ path: '/relations', code: 'RELATION_REGISTRY_MISMATCH' }]);
    let plan;
    try { plan = p2AlternativePlan(compiled.unit, compiled.sourceArchive, contextSnapshot); }
    catch (e) { return invalid([{ path: '/alternatives', code: e.message }]); }
    const unit = compiled.unit, palace = unit.anchors.palace.functionPalaceId, cell = `${unit.anchors.stars[0].starId}:${palace}`;
    const relations = relationsSnapshot.relations.flatMap((r, index) => [r.left, r.right].includes(unit.unitId)
        ? [{ ...r, id: r.id ?? `REL-${String(index + 1).padStart(4, '0')}` }] : []);
    const handle = Object.freeze({ unitId: unit.unitId });
    prepared.set(handle, freeze({ unit, plan, relations, disputes: relationsSnapshot.cellDisputes.filter(d => d.cells.includes(cell)),
        executionBlockers: [], schoolGuard: true, sourceArchive: compiled.sourceArchive, dependencies: compiled.dependencies }));
    return freeze({ valid: true, errors: [], handle });
}
