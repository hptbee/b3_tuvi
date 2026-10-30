// Formation V3 leaf grammar. Every leaf is a structural predicate over prepared chart facts, answered MATCH / NO_MATCH /
// UNRESOLVED. evaluateRule returns null both for "no match" and for "invalid input", so operand knowledge is checked first
// and star operands are always passed as canonical names (resolveStar('tu_vi') is unknown and would silently return null).
import { evaluateRule } from '../../../engine/ruleEngine.js';
import { getStarById, listCatalogStars } from '../../../engine/starCatalog.js';
import { getPalaceByFunction } from '../../../engine/chartQuery.js';
import { normalizeChi } from '../../../engine/starNames.js';
import { M, N, U, kleeneAnd, kleeneOr, kleeneNot } from './status.js';

export const ZONES = Object.freeze(['target', 'tam_hop', 'tam_hop_partners', 'tam_phuong_tu_chinh', 'opposite', 'menh_or_opposite', 'aspect', 'nhi_hop']);
export const LEAF_OPS = Object.freeze(['branch', 'stars_in_zone', 'no_major', 'flank_split', 'brightness', 'marker', 'tu_hoa', 'undefined_set', 'unresolved']);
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

const blockedLeaf = (code, operandOf) => (node, path) => leafResult(U, node.target, {
    blocked: [{ leafPath: path, operand: operandOf(node), reasonCode: code }], reasonCode: code
});
const blockedLeaves = {
    brightness: blockedLeaf('BLOCKED_OPERAND:brightness', node => node.starId),
    marker: blockedLeaf('BLOCKED_OPERAND:marker', node => (node.markers ?? []).join('+') || 'marker'),
    tu_hoa: blockedLeaf('BLOCKED_OPERAND:tu_hoa', node => (node.starIds ?? []).join('+') || 'tu_hoa'),
    undefined_set: blockedLeaf('UNDEFINED_SOURCE_SET', node => node.label),
    unresolved: (node, path) => leafResult(U, node.target, { blocked: [{ leafPath: path, operand: 'unresolved', reasonCode: node.reasonCode }], reasonCode: node.reasonCode })
};

function evaluateLeaf(node, chartData, assignment, path) {
    switch (node.op) {
        case 'branch': return branchLeaf(node, chartData, path);
        case 'stars_in_zone': return starsInZoneLeaf(node, chartData, assignment, path);
        case 'no_major': return noMajorLeaf(node, chartData, path);
        case 'flank_split': return flankSplitLeaf(node, chartData, path);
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
                matched: kids.flatMap(kid => kid.matched),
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
                status, matched: kid.matched,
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
