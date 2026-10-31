// MDC-D8A/1 D8a-0 with solo agreement: SCOPE-1 is non-decisive on a solo-host chart, UNRESOLVED (CONVENTION_OPEN) on a co-hosted one.
// Only the exact encoding or(host_stars{menh, [host], exact}, unresolved) is covered; any other shape (e.g. SOLO-DEF NO_OTHER_STAR) is not.
// The analytic DIRECTIONAL exception applies to SCOPE-1 ONLY: no other convention with a NOT_COMPUTABLE_YET alternative gets it.

import { listCatalogStars } from '../../../engine/starCatalog.js';

const MAIN_STAR_IDS = Object.freeze(listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId));

/**
 * HOST-STARS-EXACT/2 (D8A-AM2), enforced in THIS layer (condition.js is shared and stays untouched): all 14 main stars are placed
 * exactly once across the 12 palaces. prepareV3Chart already refuses a chart with a missing main star; this re-checks duplicates and
 * missing stars on the prepared chart so a partial inventory can never yield a solo MATCH. (A calendar-certainty field is not carried
 * by the chart facts today: a generic condition.js follow-up, reported.)
 */
export function mainStarInventory(normalized) {
    const palaces = Array.isArray(normalized?.palaces) ? normalized.palaces : [];
    const count = new Map();
    // A star that claims the main-star category under an id the catalog does not list as chinh_tinh, or a catalog main star listed
    // under another category, makes the inventory unknowable (hostStars() in condition.js reads the category, not the catalog).
    const inconsistent = [];
    for (const p of palaces) for (const s of p.stars ?? []) {
        const main = MAIN_STAR_IDS.includes(s?.starId);
        if (main !== (s?.category === 'chinh_tinh')) inconsistent.push(String(s?.starId ?? null));
        if (main) count.set(s.starId, (count.get(s.starId) ?? 0) + 1);
    }
    const missing = MAIN_STAR_IDS.filter((id) => !count.has(id));
    const duplicated = MAIN_STAR_IDS.filter((id) => (count.get(id) ?? 0) > 1);
    const functions = palaces.map((p) => p?.functionId);
    const palacesOk = palaces.length === 12 && new Set(functions).size === 12 && functions.every((f) => typeof f === 'string');
    return { complete: palacesOk && MAIN_STAR_IDS.length === 14 && !missing.length && !duplicated.length && !inconsistent.length, missing, duplicated, inconsistent: [...new Set(inconsistent)].sort() };
}

/** Node at a '$'-rooted path ('$', '$.items[1]', '$.items[0].item'), or null. */
export function nodeAt(tree, path) {
    if (!tree || typeof path !== 'string' || !path.startsWith('$')) return null;
    let node = tree;
    const re = /\.items\[(\d+)\]|\.item(?![A-Za-z])/y;
    re.lastIndex = 1;
    while (re.lastIndex < path.length) {
        const at = re.lastIndex, m = re.exec(path);
        if (!m || m.index !== at) return null;
        node = m[1] !== undefined ? node?.items?.[Number(m[1])] : node?.item;
        if (!node) return null;
    }
    return node;
}

const sameStars = (a, b) => Array.isArray(a) && a.length === b.length && a.every((s, i) => s === b[i]);

/** True iff the node is exactly or(host_stars{target:'menh', stars:[host], mode:'exact'}, unresolved). */
export function soloGateShape(node, host) {
    if (!node || node.op !== 'or' || !Array.isArray(node.items) || node.items.length !== 2 || Object.hasOwn(node, 'item')) return false;
    const [solo, open] = node.items;
    return !!solo && solo.op === 'host_stars' && solo.target === 'menh' && solo.mode === 'exact' && sameStars(solo.stars, [host])
        && !!open && open.op === 'unresolved';
}

/**
 * Evaluate SCOPE-1 for one unit on one chart.
 *   view: m3Units view (conventions entries {id, side, path}); unit: the compiled unit (trees with condition/exclusion);
 *   host: host star id; evalLeaf(leaf) -> 'MATCH' | 'NO_MATCH' | 'UNRESOLVED' on the chart (existing leaf evaluator).
 * Returns { covered, scope1, reasons, entries }.
 *   covered:false  -> reason SCOPE1_ENCODING_UNEXPECTED (not covered by D8a-0)
 *   scope1 'SOLO_HOST_NON_DECISIVE' -> every SCOPE-1 node's host_stars child is MATCH on this chart
 *   otherwise      -> UNRESOLVED, decisive SCOPE-1, reason CONVENTION_OPEN (co-hosted, listed or unlisted co-host alike)
 */
export function evaluateScope1({ view, unit, host, evalLeaf, normalized = null }) {
    const entries = view.conventions.filter((c) => c.id === 'SCOPE-1');
    if (!entries.length) return { covered: false, scope1: null, reasons: ['SCOPE1_ENCODING_UNEXPECTED'], entries: [] };
    // D8A-AM1 (1)-(2): the waiver is for id SCOPE-1 on the exact condition-side node shape only.
    const rows = [];
    for (const e of entries) {
        const node = e.side === 'condition' ? nodeAt(unit?.[e.side], e.path) : null;
        if (!soloGateShape(node, host)) return { covered: false, scope1: null, reasons: ['SCOPE1_ENCODING_UNEXPECTED'], entries: [...rows, { ...e, shape: false }] };
        rows.push({ ...e, shape: true, hostStars: evalLeaf(node.items[0]) });
    }
    // D8A-AM2 / HOST-STARS-EXACT/2: host_stars exact is only a solo MATCH on a complete main-star inventory.
    // No chart facts => no proof of completeness (previously this defaulted to complete: fail-open, fixed).
    const inventory = mainStarInventory(normalized);
    if (!inventory.complete) return { covered: true, scope1: 'DECISIVE', reasons: ['INSUFFICIENT_FACTS'], entries: rows, inventory };
    if (rows.every((r) => r.hostStars === 'MATCH')) return { covered: true, scope1: 'SOLO_HOST_NON_DECISIVE', reasons: [], entries: rows };
    return { covered: true, scope1: 'DECISIVE', reasons: ['CONVENTION_OPEN'], entries: rows };
}
