// Formation V3 leaf grammar. Every leaf is a structural predicate over prepared chart facts, answered MATCH / NO_MATCH /
// UNRESOLVED. evaluateRule returns null both for "no match" and for "invalid input", so operand knowledge is checked first
// and star operands are always passed as canonical names (resolveStar('tu_vi') is unknown and would silently return null).
import { evaluateRule, zoneIds } from '../../../engine/ruleEngine.js';
import { getStarById, listCatalogStars } from '../../../engine/starCatalog.js';
import { getPalaceByFunction } from '../../../engine/chartQuery.js';
import { normalizeChi, wrapIndex } from '../../../engine/starNames.js';
import { M, N, U, kleeneAnd, kleeneOr, kleeneNot } from './status.js';

export const ZONES = Object.freeze(['target', 'tam_hop', 'tam_hop_partners', 'tam_phuong_tu_chinh', 'opposite', 'menh_or_opposite', 'aspect', 'nhi_hop']);
export const LEAF_OPS = Object.freeze(['branch', 'stars_in_zone', 'no_major', 'flank_split', 'flank_any', 'cluster', 'star_on_branch', 'brightness', 'marker', 'tu_hoa', 'undefined_set', 'unresolved']);
export const TU_HOA_STAR_IDS = Object.freeze(listCatalogStars().filter(star => star.category === 'tu_hoa').map(star => star.starId));
const TU_HOA_STAR_SET = new Set(TU_HOA_STAR_IDS);
const tuHoaBypassBlocked = (ids, target, path) => {
    const blockedIds = (Array.isArray(ids) ? ids : []).filter(id => TU_HOA_STAR_SET.has(id));
    if (!blockedIds.length) return null;
    return leafResult(U, target, {
        blocked: [{ leafPath: path, operand: blockedIds.join('+'), reasonCode: 'BLOCKED_OPERAND:tu_hoa' }],
        reasonCode: 'BLOCKED_OPERAND:tu_hoa'
    });
};
/** Marker scope that names no palace: the leaf stays blocked (Q-19.5 "xa lánh Tuần, Triệt" does not say where). */
export const MARKER_SCOPE_UNSPECIFIED = 'UNSPECIFIED';
/**
 * No Tuần/Triệt scope contract exists (which palace a marker must sit on, whether chiếu counts, how a Tuần/Triệt span over
 * two branches is read). Every marker leaf therefore stays UNRESOLVED (BLOCKED_OPERAND:marker), scoped or not. The scoped
 * fact reader below is inert: evaluateLeaf calls it only when this frozen gate is active, which needs a versioned change
 * citing an adopted contract. scopedMarkerFacts is exported for fixture tests of the geometry only.
 */
export const MARKER_LEAF_CONTRACT = Object.freeze({ contractId: null, state: 'NO_CONTRACT', active: false, reasonCode: 'BLOCKED_OPERAND:marker' });
/**
 * Brightness operands are bound to the palace-brightness contract. MDC-P2BR/1 is active for P2 palace units only; no adopted decision covers formation
 * definitions, which are not registered with it, so every formation brightness leaf stays UNRESOLVED (BLOCKED_OPERAND:brightness). Activating it
 * for formations needs an adopted contract plus a versioned change here; nothing in this module reads an adoption record.
 */
export const BRIGHTNESS_LEAF_CONTRACT = Object.freeze({ contractId: 'MDC-P2BR/1', state: 'NOT_ADOPTED_FOR_FORMATIONS', reasonCode: 'BLOCKED_OPERAND:brightness' });
export const TREE_LIMITS = Object.freeze({ depth: 8, nodes: 64 });

const mainStarIds = listCatalogStars().filter(star => star.category === 'chinh_tinh').map(star => star.starId);
const names = ids => ids.map(id => getStarById(id)?.displayName ?? null);

const leafResult = (status, target, extra = {}) => ({ status, target: target ?? null, matched: [], missing: [], blocked: [], ...extra });

function resolveZone(at, assignment) {
    if (typeof at === 'string') return at;
    if (at && typeof at === 'object' && typeof at.convention === 'string') return assignment?.[at.convention] ?? null;
    return null;
}

function branchLeaf(node, chartData, path) {
    const palace = getPalaceByFunction(chartData.chart, node.target);
    if (!palace) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
    const hit = node.branches.map(normalizeChi).includes(normalizeChi(palace.branchName));
    return leafResult(hit ? M : N, node.target, hit ? { matched: [{ leafPath: path, palaceId: palace.id, branchId: palace.branchId }] } : {});
}

function starsInZoneLeaf(node, chartData, assignment, path) {
    const tuHoaGuard = tuHoaBypassBlocked(node.starIds, node.target, path);
    if (tuHoaGuard) return tuHoaGuard;
    const { chart, known } = chartData;
    const palace = getPalaceByFunction(chart, node.target);
    if (!palace) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
    const zone = resolveZone(node.at, assignment);
    if (!ZONES.includes(zone)) return leafResult(U, node.target, { blocked: [{ leafPath: path, operand: node.at?.convention ?? String(node.at), reasonCode: 'CONVENTION_UNASSIGNED' }], reasonCode: 'CONVENTION_UNASSIGNED' });
    const rows = node.starIds.map(starId => {
        const name = names([starId])[0];
        if (!name) return { starId, hit: false, known: false };
        const hit = Boolean(evaluateRule(chart, { id: 'fv3-leaf', target: node.target, clauses: [{ stars: [name], at: zone }] }));
        return { starId, hit, known: known(starId) };
    });
    const matched = rows.filter(row => row.hit).map(row => ({ leafPath: path, starId: row.starId, palaceId: chart.byStarId[row.starId][0].palaceId, branchId: Number(chart.byStarId[row.starId][0].palaceId) }));
    const unknownRows = rows.filter(row => !row.hit && !row.known);
    const missing = unknownRows.map(row => ({ leafPath: path, operand: row.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }));
    let status;
    if (node.quantifier === 'any') status = rows.some(row => row.hit) ? M : unknownRows.length ? U : N;
    else status = rows.some(row => !row.hit && row.known) ? N : unknownRows.length ? U : M;
    return leafResult(status, node.target, { matched, missing: status === U ? missing : [], reasonCode: status === U ? 'STAR_PLACEMENT_MISSING' : undefined });
}

function noMajorLeaf(node, chartData, path) {
    const { chart, known } = chartData;
    const palace = getPalaceByFunction(chart, node.target);
    if (!palace) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
    if (palace.stars.some(star => star.list === 'major')) return leafResult(N, node.target);
    const complete = mainStarIds.every(known);
    const hit = Boolean(evaluateRule(chart, { id: 'fv3-leaf', target: node.target, noMajor: true }));
    if (hit && complete) return leafResult(M, node.target, { matched: [{ leafPath: path, palaceId: palace.id, branchId: palace.branchId }] });
    return leafResult(U, node.target, { missing: [{ leafPath: path, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }], reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' });
}

function flankSplitLeaf(node, chartData, path) {
    const tuHoaGuard = tuHoaBypassBlocked(node.starIds, node.target, path);
    if (tuHoaGuard) return tuHoaGuard;
    const { chart, known } = chartData;
    const palace = getPalaceByFunction(chart, node.target);
    if (!palace) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
    const list = names(node.starIds);
    if (list.includes(null)) return leafResult(U, node.target, { blocked: [{ leafPath: path, operand: 'flank_split', reasonCode: 'INVALID_LEAF' }], reasonCode: 'INVALID_LEAF' });
    const hit = Boolean(evaluateRule(chart, { id: 'fv3-leaf', target: node.target, giap: { mode: 'split_flanks', stars: list } }));
    if (hit) return leafResult(M, node.target, { matched: node.starIds.map(starId => ({ leafPath: path, starId, palaceId: chart.byStarId[starId][0].palaceId })) });
    const unknownIds = node.starIds.filter(id => !known(id));
    if (!unknownIds.length) return leafResult(N, node.target);
    return leafResult(U, node.target, { missing: unknownIds.map(id => ({ leafPath: path, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })), reasonCode: 'STAR_PLACEMENT_MISSING' });
}

const placedAt = (chart, starId) => (chart.byStarId[starId] ?? []).map(hit => Number(hit.palaceId));

/** Giáp over a star set: each flank of the target holds at least one star of the set (the target itself does not count). */
function flankAnyLeaf(node, chartData, path) {
    const tuHoaGuard = tuHoaBypassBlocked(node.starIds, node.target, path);
    if (tuHoaGuard) return tuHoaGuard;
    const { chart, known } = chartData;
    const palace = getPalaceByFunction(chart, node.target);
    if (!palace) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
    const sides = [wrapIndex(Number(palace.branchId) - 1), wrapIndex(Number(palace.branchId) + 1)];
    const unknownIds = node.starIds.filter(id => !known(id));
    const side = branchId => {
        const hits = node.starIds.filter(id => placedAt(chart, id).includes(branchId));
        return { status: hits.length ? M : unknownIds.length ? U : N, hits };
    };
    const rows = sides.map(side);
    const status = kleeneAnd(rows.map(row => row.status));
    const matched = status === M ? rows.flatMap((row, i) => row.hits.map(starId => ({ leafPath: path, starId, palaceId: String(sides[i]) }))) : [];
    return leafResult(status, node.target, status === U
        ? { missing: unknownIds.map(id => ({ leafPath: path, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })), reasonCode: 'STAR_PLACEMENT_MISSING' }
        : { matched });
}

/**
 * Cát/sát cluster: at least `min` distinct stars of an explicit, source-bound set in the zone. The set is always a literal list;
 * a set the source names but does not enumerate ("Sát tinh", "nhiều sao xấu") is an undefined_set leaf, never a cluster.
 */
function clusterLeaf(node, chartData, assignment, path) {
    const tuHoaGuard = tuHoaBypassBlocked(node.starIds, node.target, path);
    if (tuHoaGuard) return tuHoaGuard;
    const { chart, known } = chartData;
    const palace = getPalaceByFunction(chart, node.target);
    if (!palace) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
    const zone = resolveZone(node.at, assignment);
    if (!ZONES.includes(zone)) return leafResult(U, node.target, { blocked: [{ leafPath: path, operand: node.at?.convention ?? String(node.at), reasonCode: 'CONVENTION_UNASSIGNED' }], reasonCode: 'CONVENTION_UNASSIGNED' });
    const branches = zoneIds(palace, zone);
    const hits = node.starIds.filter(id => placedAt(chart, id).some(b => branches.includes(b)));
    const unknownIds = node.starIds.filter(id => !hits.includes(id) && !known(id));
    const status = hits.length >= node.min ? M : hits.length + unknownIds.length < node.min ? N : U;
    return leafResult(status, node.target, {
        matched: hits.map(starId => ({ leafPath: path, starId, palaceId: String(placedAt(chart, starId)[0]) })),
        missing: status === U ? unknownIds.map(id => ({ leafPath: path, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })) : [],
        count: hits.length, reasonCode: status === U ? 'STAR_PLACEMENT_MISSING' : undefined
    });
}

/** Tuần/Triệt on the zone of a target. Blocked unless MARKER_LEAF_CONTRACT is active and the scope names a zone. */
function markerLeaf(node, chartData, path) {
    if (!MARKER_LEAF_CONTRACT.active || node.scope === MARKER_SCOPE_UNSPECIFIED || !node.target) return blockedLeaves.marker(node, path);
    return scopedMarkerFacts(node, chartData, path);
}

/** Inert geometry reader for a scoped marker (see MARKER_LEAF_CONTRACT). Never reached from evaluateLeaf while the gate is off. */
export function scopedMarkerFacts(node, chartData, path = '$') {
    if (node.scope === MARKER_SCOPE_UNSPECIFIED || !node.target) return blockedLeaves.marker(node, path);
    const { chart, markersKnown } = chartData;
    const palace = getPalaceByFunction(chart, node.target);
    if (!palace) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
    if (!markersKnown) return leafResult(U, node.target, { missing: [{ leafPath: path, operand: node.markers.join('+'), reasonCode: 'MARKER_PLACEMENT_MISSING' }], reasonCode: 'MARKER_PLACEMENT_MISSING' });
    const branches = zoneIds(palace, node.scope);
    const hits = chart.palaces.filter(p => branches.includes(Number(p.branchId)))
        .flatMap(p => node.markers.filter(m => (m === 'tuan' ? p.isTuan : p.isTriet) === true).map(marker => ({ leafPath: path, marker, palaceId: p.id })));
    return leafResult(hits.length ? M : N, node.target, { matched: hits });
}

/** Absolute placement: every listed star sits on one of the listed branches (source text that seats a star "tại Tý"). */
function starOnBranchLeaf(node, chartData, path) {
    const tuHoaGuard = tuHoaBypassBlocked(node.starIds, null, path);
    if (tuHoaGuard) return tuHoaGuard;
    const { chart, known } = chartData;
    const wanted = node.branches.map(normalizeChi);
    const rows = node.starIds.map(starId => {
        const hits = (chart.byStarId[starId] ?? []).map(hit => chart.palaces.find(p => p.id === String(hit.palaceId))).filter(Boolean);
        const hit = hits.find(p => wanted.includes(normalizeChi(p.branchName)));
        return { starId, hit, status: hit ? M : known(starId) ? N : U };
    });
    const status = kleeneAnd(rows.map(row => row.status));
    return leafResult(status, null, {
        matched: rows.filter(row => row.hit).map(row => ({ leafPath: path, starId: row.starId, palaceId: row.hit.id, branchId: row.hit.branchId })),
        missing: status === U ? rows.filter(row => row.status === U).map(row => ({ leafPath: path, operand: row.starId, reasonCode: 'STAR_PLACEMENT_MISSING' })) : [],
        reasonCode: status === U ? 'STAR_PLACEMENT_MISSING' : undefined
    });
}

const blockedLeaf = (code, operandOf) => (node, path) => leafResult(U, node.target, {
    blocked: [{ leafPath: path, operand: operandOf(node), reasonCode: code }], reasonCode: code
});
const blockedLeaves = {
    brightness: blockedLeaf('BLOCKED_OPERAND:brightness', node => node.starId),
    marker: blockedLeaf('BLOCKED_OPERAND:marker', node => (node.markers ?? []).join('+') || 'marker'),
    tu_hoa: blockedLeaf('BLOCKED_OPERAND:tu_hoa', node => (node.starIds ?? []).join('+') || 'tu_hoa'),
    birth_stem: blockedLeaf('BLOCKED_OPERAND:birth_stem', () => 'birth_stem'),
    relative_offset_branch: blockedLeaf('BLOCKED_OPERAND:relative_offset_branch', node => `relative_offset_branch:${String(node.offset)}`),
    tu_hoa_on_star: blockedLeaf('BLOCKED_OPERAND:tu_hoa_on_star', node => node.huaId || 'tu_hoa_on_star'),
    undefined_set: blockedLeaf('UNDEFINED_SOURCE_SET', node => node.label),
    unresolved: (node, path) => leafResult(U, node.target, { blocked: [{ leafPath: path, operand: 'unresolved', reasonCode: node.reasonCode }], reasonCode: node.reasonCode })
};

function evaluateLeaf(node, chartData, assignment, path) {
    switch (node.op) {
        case 'branch': return branchLeaf(node, chartData, path);
        case 'stars_in_zone': return starsInZoneLeaf(node, chartData, assignment, path);
        case 'no_major': return noMajorLeaf(node, chartData, path);
        case 'flank_split': return flankSplitLeaf(node, chartData, path);
        case 'flank_any': return flankAnyLeaf(node, chartData, path);
        case 'cluster': return clusterLeaf(node, chartData, assignment, path);
        case 'star_on_branch': return starOnBranchLeaf(node, chartData, path);
        case 'marker': return markerLeaf(node, chartData, path);
        default:
            if (blockedLeaves[node.op]) return blockedLeaves[node.op](node, path);
            return leafResult(U, null, { blocked: [{ leafPath: path, operand: String(node.op), reasonCode: 'INVALID_LEAF' }], reasonCode: 'INVALID_LEAF' });
    }
}

const union = lists => [...new Set(lists.flat())].sort();
const empty = () => ({ matched: [], unresolved: [], targets: [], anyUnresolved: [] });

/**
 * Bounded Kleene evaluation. missing / blocked lists only carry operands in decisive positions: an N child silences the
 * unresolved siblings of an `and`, an M child silences the unresolved siblings of an `or`.
 * chartData = { chart, known } from chartFacts. Returns { status, trace, matched, missing, blocked, anchors }.
 */
export function evaluateFormationTree(tree, chartData, conventionAssignment = {}, path = '$') {
    const trace = [];
    let count = 0;
    const visit = (node, at, depth) => {
        if (++count > TREE_LIMITS.nodes || depth > TREE_LIMITS.depth || !node || typeof node !== 'object' || Array.isArray(node)) {
            trace.push({ path: at, op: node?.op ?? null, status: U, reasonCode: 'TREE_LIMIT_OR_SHAPE' });
            return { status: U, matched: [], missing: [], blocked: [{ leafPath: at, operand: 'tree', reasonCode: 'TREE_LIMIT_OR_SHAPE' }], anchors: empty() };
        }
        const row = { path: at, op: node.op, status: U };
        trace.push(row);
        if (node.op === 'and' || node.op === 'or') {
            const kids = (node.items ?? []).map((item, i) => visit(item, `${at}.items[${i}]`, depth + 1));
            const statuses = kids.map(kid => kid.status);
            const status = node.op === 'and' ? kleeneAnd(statuses) : kleeneOr(statuses);
            const keepUnresolved = status === U;
            row.status = status;
            return {
                status,
                matched: status === N ? [] : kids.filter(kid => kid.status === M).flatMap(kid => kid.matched),
                missing: keepUnresolved ? kids.filter(kid => kid.status === U).flatMap(kid => kid.missing) : [],
                blocked: keepUnresolved ? kids.filter(kid => kid.status === U).flatMap(kid => kid.blocked) : [],
                anchors: {
                    matched: status === M ? union(kids.filter(kid => kid.status === M).map(kid => kid.anchors.matched)) : [],
                    unresolved: status === U ? union(kids.filter(kid => kid.status === U).map(kid => kid.anchors.unresolved)) : [],
                    targets: union(kids.map(kid => kid.anchors.targets)),
                    anyUnresolved: union(kids.map(kid => kid.anchors.anyUnresolved))
                }
            };
        }
        if (node.op === 'not') {
            const kid = visit(node.item, `${at}.item`, depth + 1);
            const status = kleeneNot(kid.status);
            row.status = status;
            return {
                status, matched: [],
                missing: status === U ? kid.missing : [], blocked: status === U ? kid.blocked : [],
                anchors: { matched: status === M ? kid.anchors.targets : [], unresolved: status === U ? kid.anchors.unresolved : [], targets: kid.anchors.targets, anyUnresolved: kid.anchors.anyUnresolved }
            };
        }
        const leaf = evaluateLeaf(node, chartData, conventionAssignment, at);
        row.status = leaf.status;
        if (leaf.reasonCode) row.reasonCode = leaf.reasonCode;
        const target = leaf.target;
        return {
            status: leaf.status, matched: leaf.matched, missing: leaf.missing, blocked: leaf.blocked,
            anchors: { matched: leaf.status === M && target ? [target] : [], unresolved: leaf.status === U && target ? [target] : [], targets: target ? [target] : [],
                // every unresolved leaf, whatever its parent decided; a targetless one is recorded as '*' (any anchor)
                anyUnresolved: leaf.status === U ? [target ?? '*'] : [] }
        };
    };
    const out = visit(tree, path, 1);
    return { status: out.status, trace, matched: out.matched, missing: out.missing, blocked: out.blocked, anchors: out.anchors };
}
