// M3-DFR-D3/1 L-10 (TUHOA-L10/1, TUHOA-GUARD/1): every Hoa-keyed predicate is evaluated under EVERY registered complete profile;
// determinate only if all five agree. The whole unit tree is evaluated once per profile and the tri-state results are compared
// (never per-leaf mixing, never a chosen profile). The chart's own Hoa stars (RUNTIME_ENGINE casting), tuHoaMap.json and
// chartRef.tuHoaTable are untouched.
import { createHash } from 'node:crypto';
import { types as _utilTypes } from 'node:util';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier, tuHoaConventionIdentity } from '../../tuHoa/tuHoaProfiles.js';
import { listCatalogStars } from '../../../engine/starCatalog.js';
const TU_HOA_STAR_IDS = new Set(listCatalogStars().filter((s) => s.category === 'tu_hoa').map((s) => s.starId));
import { D3_PROFILE_PINS, D3_PROFILE_ORDER } from './contracts.js';

export const D3_CONTRACT = 'MDC-D3/1';

/** null when the registered profile set is exactly the pinned one (ids, versions, content hashes), else a problem string. */
export function profilePinsProblem() {
    if (TU_HOA_PROFILE_IDS.length !== D3_PROFILE_ORDER.length || D3_PROFILE_ORDER.some((id) => !TU_HOA_PROFILE_IDS.includes(id))) return 'TU_HOA_PROFILE_SET_CHANGED';
    for (const id of D3_PROFILE_ORDER) {
        const identity = tuHoaConventionIdentity(id), pin = D3_PROFILE_PINS[id];
        if (!pin || identity.version !== pin.version || identity.contentSha256 !== pin.contentSha256) return 'TU_HOA_PROFILE_HASH_MISMATCH';
    }
    return null;
}

/** D3-AM1: profileSet = sorted [(profileId, contentSha256)] and its sha256 (RUNTIME_ENGINE and iztro share one content; unanimity, never a vote). */
let CACHED_PROFILE_SET_IDENTITY = null;
export function profileSetIdentity() {
    if (CACHED_PROFILE_SET_IDENTITY) return CACHED_PROFILE_SET_IDENTITY;
    const set = D3_PROFILE_ORDER.map((id) => [id, D3_PROFILE_PINS[id].contentSha256]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    CACHED_PROFILE_SET_IDENTITY = Object.freeze({
        profileSet: Object.freeze(set.map(([profileId, contentSha256]) => Object.freeze({ profileId, contentSha256 }))),
        profileSetSha256: createHash('sha256').update(JSON.stringify(set), 'utf8').digest('hex'),
        distinctContents: new Set(set.map((x) => x[1])).size,
    });
    return CACHED_PROFILE_SET_IDENTITY;
}

/**
 * Cross-profile consistency (D3-AM1): the chart's own Hoa casting (natal.carriers, RUNTIME_ENGINE) must be exactly the RUNTIME_ENGINE
 * member of the evaluated profile set for the natal stem: one carrier per slot, carried by the profile's star. Otherwise the profile
 * product does not contain the chart actually cast, and nothing evaluated under L-10 can be determinate. Pure.
 * Returns null (consistent) or 'TU_HOA_RUNTIME_CASTING_INCONSISTENT' / 'TU_HOA_RUNTIME_CASTING_UNKNOWN'.
 */
export function runtimeCastingProblem(natal) {
    const stem = natal?.canIndex;
    if (!validStem(stem) || !Array.isArray(natal?.carriers)) return 'TU_HOA_RUNTIME_CASTING_UNKNOWN';
    for (const slot of TU_HOA_SLOTS) {
        const rows = natal.carriers.filter((c) => c?.starId === slot);
        if (rows.length !== 1 || typeof rows[0].sourceStarId !== 'string' || rows[0].status === 'unresolved') return 'TU_HOA_RUNTIME_CASTING_UNKNOWN';
        let expected;
        try { expected = tuHoaCarrier('RUNTIME_ENGINE', stem, slot); } catch { return 'TU_HOA_RUNTIME_CASTING_UNKNOWN'; }
        if (rows[0].sourceStarId !== expected) return 'TU_HOA_RUNTIME_CASTING_INCONSISTENT';
    }
    return natal.carriers.every((c) => TU_HOA_SLOTS.includes(c?.starId)) ? null : 'TU_HOA_RUNTIME_CASTING_UNKNOWN';
}

const FIELDS = ['starId', 'star'];
const LISTS = ['starIds', 'stars'];
const EMPTY_IDS = Object.freeze([]);
const HOA_MARKERS_CACHE = new WeakMap();
function isCacheableHoaNode(node) {
    if (node === null || typeof node !== 'object' || _utilTypes.isProxy(node) || !Object.isFrozen(node)) return false;
    const proto = Object.getPrototypeOf(node);
    if (proto !== Object.prototype && proto !== null) return false;
    for (let i = 0; i < FIELDS.length; i += 1) {
        const k = FIELDS[i];
        const d = Object.getOwnPropertyDescriptor(node, k);
        if (d !== undefined) {
            if (!Object.hasOwn(d, 'value')) return false;
        } else if (k in node) {
            return false;
        }
    }
    for (let i = 0; i < LISTS.length; i += 1) {
        const k = LISTS[i];
        const d = Object.getOwnPropertyDescriptor(node, k);
        if (d !== undefined) {
            if (!Object.hasOwn(d, 'value')) return false;
            const v = d.value;
            if (Array.isArray(v)) {
                if (_utilTypes.isProxy(v) || !Object.isFrozen(v) || Object.getPrototypeOf(v) !== Array.prototype) return false;
                for (let j = 0; j < v.length; j += 1) {
                    const ed = Object.getOwnPropertyDescriptor(v, j);
                    if (ed === undefined || !Object.hasOwn(ed, 'value')) return false;
                }
            }
        } else if (k in node) {
            return false;
        }
    }
    return true;
}
/** Hoa marker ids (catalog category tu_hoa) named by a leaf operand. */
export function hoaMarkerIds(node) {
    if (node !== null && typeof node === 'object') {
        const hit = HOA_MARKERS_CACHE.get(node);
        if (hit !== undefined) return hit;
    }
    let out = null;
    if (typeof node.starId === 'string' && TU_HOA_STAR_IDS.has(node.starId)) {
        out = [node.starId];
    }
    if (typeof node.star === 'string' && TU_HOA_STAR_IDS.has(node.star)) {
        if (out) out.push(node.star);
        else out = [node.star];
    }
    const sIds = node.starIds;
    if (Array.isArray(sIds)) {
        for (let i = 0; i < sIds.length; i++) {
            const id = sIds[i];
            if (typeof id === 'string' && TU_HOA_STAR_IDS.has(id)) {
                if (out) out.push(id);
                else out = [id];
            }
        }
    }
    const stars = node.stars;
    if (Array.isArray(stars)) {
        for (let i = 0; i < stars.length; i++) {
            const id = stars[i];
            if (typeof id === 'string' && TU_HOA_STAR_IDS.has(id)) {
                if (out) out.push(id);
                else out = [id];
            }
        }
    }
    const res = out ? Object.freeze(out) : EMPTY_IDS;
    if (isCacheableHoaNode(node)) {
        HOA_MARKERS_CACHE.set(node, res);
    }
    return res;
}
/** Slots (hoa_loc...) a unit tree depends on, via carrier leaves and marker operands. */
export function hoaSlotsUsed(...trees) {
    const slots = new Set();
    const visit = (n) => {
        if (!n || typeof n !== 'object') return;
        if (n.op === 'tu_hoa' && n.hoa) slots.add(n.hoa);
        else if (!n.items && !n.item) for (const id of hoaMarkerIds(n)) slots.add(id);
        n.items?.forEach(visit);
        if (n.item) visit(n.item);
    };
    trees.forEach(visit);
    return [...slots].sort();
}
const validStem = (s) => Number.isInteger(s) && s >= 0 && s <= 9;

/** Carriers of (stemIndex, slot) under every registered profile: { profileId: starId }. */
export function carriersByProfile(stemIndex, slot) {
    return Object.fromEntries(D3_PROFILE_ORDER.map((p) => [p, tuHoaCarrier(p, stemIndex, slot)]));
}
/** The disputed-cell report named in TU_HOA_PROFILE_DEPENDENT: [{ stemIndex, stem, slot, byProfile, disputed }]. */
export function profileCells(stemIndex, slots) {
    if (!validStem(stemIndex)) return [];
    return slots.map((slot) => { const byProfile = carriersByProfile(stemIndex, slot); return { stemIndex, stem: TU_HOA_STEMS[stemIndex], slot, byProfile, disputed: new Set(Object.values(byProfile)).size > 1 }; });
}

/**
 * Unassigned-cell guard (TUHOA-GUARD/1, pure). A (stem, slot) cell that some registered profile does not assign at all is
 * UNRESOLVED (TU_HOA_UNASSIGNED_CELL), never a unanimous NO_MATCH. (An assigned cell that names another star is an ordinary NO_MATCH:
 * every stem x slot cell of the five registered profiles is assigned, so on registered data this fires only for an invalid stem or slot.)
 */
export function unassignedCellGuard({ stemIndex, slot }) {
    if (!validStem(stemIndex) || !TU_HOA_SLOTS.includes(slot)) return { assigned: false, byProfile: {}, result: 'UNRESOLVED', reason: 'TU_HOA_UNASSIGNED_CELL' };
    let byProfile;
    try { byProfile = carriersByProfile(stemIndex, slot); } catch { return { assigned: false, byProfile: {}, result: 'UNRESOLVED', reason: 'TU_HOA_UNASSIGNED_CELL' }; }
    const assigned = Object.values(byProfile).every((c) => typeof c === 'string' && c !== '');
    return { assigned, byProfile, result: assigned ? null : 'UNRESOLVED', reason: assigned ? null : 'TU_HOA_UNASSIGNED_CELL' };
}

// ---- D3-AM2 / D3-AM3 guards, defined on data ---------------------------------------------------------------------
/** Which lexical guards the unit's own clause text triggers (regex 化吉 | 化[^，。]{0,3}祿). */
const SLOT_OF_CHAR = Object.freeze({ 祿: 'hoa_loc', 科: 'hoa_khoa', 權: 'hoa_quyen', 忌: 'hoa_ky' });
export function lexicalGuardKinds(clause) {
    const text = String(clause ?? '');
    const slots = new Set();
    let temporal = false;
    for (const m of text.matchAll(/化[^，。]{0,3}祿/g)) {
        temporal = true;
        // The 化-list the phrase belongs to (化祿科權, 化科權祿, 化吉科權祿): its Hoa names are "derived from the phrase".
        const list = /化[祿科權忌吉]+/y;
        list.lastIndex = m.index;
        for (const ch of `${m[0]}${list.exec(text)?.[0] ?? ''}`) if (SLOT_OF_CHAR[ch]) slots.add(SLOT_OF_CHAR[ch]);
    }
    return { generic: /化吉/.test(text), temporal, temporalSlots: [...slots].sort() };
}

const isHoaLeaf = (n) => !n.items && !n.item && (n.op === 'tu_hoa' || hoaMarkerIds(n).length > 0);
const leafSlots = (n) => (n.op === 'tu_hoa' ? [n.hoa] : hoaMarkerIds(n));
/** Paths ('$.items[1]...') of the Hoa leaves of a tree satisfying `pick`. */
function hoaLeafPaths(tree, pick, path = '$', out = []) {
    if (!tree || typeof tree !== 'object') return out;
    if (tree.item) hoaLeafPaths(tree.item, pick, `${path}.item`, out);
    tree.items?.forEach((n, i) => hoaLeafPaths(n, pick, `${path}.items[${i}]`, out));
    if (isHoaLeaf(tree) && pick(tree)) out.push(path);
    return out;
}
/** Smallest subtree containing every path = their longest common ancestor path. */
export function commonAncestorPath(paths) {
    if (!paths.length) return null;
    const segs = paths.map((p) => p.match(/\.items\[\d+\]|\.item(?![A-Za-z])/g) ?? []);
    let k = 0;
    while (segs.every((s) => s.length > k && s[k] === segs[0][k])) k += 1;
    return `$${segs[0].slice(0, k).join('')}`;
}

/**
 * The paths a unit's Hoa guards force to UNRESOLVED, per side: [{ side, path, reason }].
 *   huaX      D3-AM3: MARKER_IN_HOST / HOST_CARRIER recorded -> the smallest subtree of ALL Hoa leaves, TU_HOA_LEXICAL_HUA_X_OPEN
 *   generic   D3-AM2 化吉 -> the smallest subtree of ALL Hoa leaves, TU_HOA_LEXICAL_GENERIC_OPEN
 *   temporal  D3-AM2 化…祿 -> the smallest subtree of the hoa_loc leaves, TU_HOA_TEMPORAL_READING_OPEN
 */
export function hoaGuardPaths(tree, side, { huaX = false, generic = false, temporal = false, temporalSlots = ['hoa_loc'] } = {}) {
    const out = [];
    const all = () => hoaLeafPaths(tree, () => true);
    if (huaX) { const p = commonAncestorPath(all()); if (p) out.push({ side, path: p, reason: 'TU_HOA_LEXICAL_HUA_X_OPEN' }); }
    if (generic) { const p = commonAncestorPath(all()); if (p) out.push({ side, path: p, reason: 'TU_HOA_LEXICAL_GENERIC_OPEN' }); }
    if (temporal) {
        const named = new Set(['hoa_loc', ...temporalSlots]);
        // The guarded subtree holds every leaf of the phrase's list. Fail-closed extension (Lead C): when the clause carries a 化…祿
        // phrase but the tree has no hoa_loc leaf (spec D3-AM2 nevertheless lists e.g. thai_duong:21b), every Hóa leaf is guarded.
        const leaves = hoaLeafPaths(tree, (n) => leafSlots(n).some((s) => named.has(s)));
        const guarded = hoaLeafPaths(tree, (n) => leafSlots(n).includes('hoa_loc')).length ? leaves : all();
        const p = commonAncestorPath(guarded); if (p) out.push({ side, path: p, reason: 'TU_HOA_TEMPORAL_READING_OPEN' });
    }
    return out;
}

/** Reasons of the guards that fire on a unit's own trees (condition + exclusion), sorted. */
export function hoaGuardReasons(unit, guards) {
    return [...new Set(['condition', 'exclusion'].flatMap((side) => hoaGuardPaths(unit?.[side] ?? null, side, guards).map((g) => g.reason)))].sort();
}

/**
 * Leaf hook for ONE profile. Handles the carrier leaf {op:'tu_hoa'} and any leaf with a Hoa marker operand; everything else returns
 * undefined. layer: the unit's calculation layer / timing; only 'NATAL' is in scope (decadal Hoa leaves stay UNRESOLVED,
 * TU_HOA_DECADAL_OUT_OF_SCOPE). guards: { huaX, generic, temporal } -> composite/leaf subtree override (beginTree/forceNode), data-defined
 * per evaluated tree so that alternative rewrites are guarded too.
 */
export function createD3Hook(profileId, { layer = 'NATAL', guards = {} } = {}) {
    let forced = new Map();
    const hook = (node, side, path, env) => {
        const carrier = node.op === 'tu_hoa';
        const markers = carrier ? [] : (node.items || node.item ? [] : hoaMarkerIds(node));
        if (!carrier && !markers.length) return undefined;
        const base = { contract: D3_CONTRACT, decision: 'L-10', op: node.op, profileId };
        const unresolved = (reason, extra = {}) => ({ status: 'UNRESOLVED', detail: { ...base, state: 'UNRESOLVED', reasons: [reason], ...extra } });
        if (layer !== 'NATAL') return unresolved('TU_HOA_DECADAL_OUT_OF_SCOPE');
        const stem = env.natal?.canIndex;
        if (!validStem(stem)) return unresolved('BIRTH_STEM_UNKNOWN');
        try {
            if (carrier) {
                const cell = unassignedCellGuard({ stemIndex: stem, slot: node.hoa });
                if (!cell.assigned) return unresolved(cell.reason, { stemIndex: stem, hoa: node.hoa });
                const assigned = tuHoaCarrier(profileId, stem, node.hoa);
                if (assigned !== node.star) return { status: 'NO_MATCH', detail: { ...base, state: 'NO_MATCH', reasons: [], stemIndex: stem, hoa: node.hoa, carrier: assigned } };
                const present = env.evalLeaf({ op: 'star_present', target: node.target, starId: node.star });
                return { status: present.status, detail: { ...base, state: present.status, reasons: present.status === 'UNRESOLVED' ? [present.reasonCode ?? 'INSUFFICIENT_FACTS'] : [], stemIndex: stem, hoa: node.hoa, carrier: assigned } };
            }
            const swap = (id) => (markers.includes(id) ? tuHoaCarrier(profileId, stem, id) : id);
            const rewritten = { ...node };
            for (const k of FIELDS) if (typeof node[k] === 'string') rewritten[k] = swap(node[k]);
            for (const k of LISTS) if (Array.isArray(node[k])) rewritten[k] = node[k].map(swap);
            const answer = env.evalLeaf(rewritten);
            const carriers = Object.fromEntries(markers.map((m) => [m, swap(m)]));
            return { status: answer.status, detail: { ...base, state: answer.status, reasons: answer.status === 'UNRESOLVED' ? [answer.reasonCode ?? 'LEAF_UNKNOWN'] : [], stemIndex: stem, carriers } };
        } catch (e) {
            return unresolved('UNSUPPORTED_HOA_MARKER', { error: e?.name ?? 'Error' });
        }
    };
    if (guards.huaX || guards.generic || guards.temporal) {
        hook.beginTree = (tree, side) => { forced.set(side, new Map(hoaGuardPaths(tree, side, guards).map((g) => [g.path, g]).reverse())); };
        hook.forceNode = (side, path) => {
            const g = forced.get(side)?.get(path);
            return g ? { detail: { contract: D3_CONTRACT, decision: 'L-10', guard: 'TUHOA-GUARD/1', state: 'UNRESOLVED', reasons: [g.reason], profileId } } : null;
        };
    }
    return hook;
}
