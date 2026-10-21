// Shadow relation and brightness-dependency reports (docs/engineering/semantic-engine/H_SHADOW_RELATIONS.md).
//
// Internal only. Nothing under backend/src imports this module; it changes no eligibility, claim, decision
// record, RECORD_GRANTS, pipeline, publicAnalysis or route. It never declares or activates a relation and never
// approves a brightness profile. Every function is pure: no file or network access, no module state, inputs are
// not mutated, and outputs carry claim ids, palaces, profile ids and star x branch cells only (no birth input).
import tuviRing from '../../data/tuviRing.json' with { type: 'json' };
import phuRing from '../../data/phuRing.json' with { type: 'json' };
import { resolveStar } from '../../engine/starCatalog.js';
import { MAX_FIRINGS, diagnoseCoFiring } from './contradictionDiagnostics.js';
import { describeBrightnessCell, lookupBrightness } from './brightnessProfiles.js';

export const RELATION_SHADOW_VERSION = 'relation-shadow/v1';
export const BRIGHTNESS_DEPENDENCY_VERSION = 'brightness-dependencies/v1';
export const SHADOW_STATUSES = Object.freeze(['UNRESOLVED', 'RESOLVABLE']);
export { MAX_FIRINGS };

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedUnique = (items) => [...new Set(items)].sort(compare);

// ------------------------------------------------------------------ relation shadow

/**
 * Shadow relation records for the claims firing on one chart.
 *   firingClaimIds: claim ids (palace = claim.relatedPalaces[0]) or { claimId, palace } entries; at most MAX_FIRINGS.
 *   claims: claim records { claimId, relatedPalaces, sourceProfile } (required; they define the known ids).
 *   declarations: relation declarations (validated by diagnoseCoFiring; invalid input throws).
 *   profiles: optional list of source-profile ids that count as known; a claim of any other profile is unverified.
 * One record per co-firing pair, sorted by pair:
 *   { pair, sharedPalaces, sourceProfiles, structuralState, declarationId, declaredState, declaredActivation,
 *     activeEffect, reasons }
 * structuralState is the structure-plus-profile reading and never declares anything: a cross-palace pair is
 * DISTINCT_CONTEXT (contract §7 C19); a same-palace pair whose two profiles are known and differ is
 * SOURCE_PROFILE_DISAGREEMENT (contract §0, §4.4: resolved first, by profile selection); any other same-palace pair
 * is UNRESOLVED. COMPLEMENTARY and APPROVED_CONTRADICTION come only from a declaration (declaredState).
 * activeEffect is diagnoseCoFiring's: NONE unless an approved APPROVED_CONTRADICTION binds in-profile.
 */
export function relationShadowForChart(firingClaimIds, { claims, declarations = [], profiles } = {}) {
    if (!Array.isArray(firingClaimIds)) throw new TypeError('firingClaimIds must be an array');
    if (firingClaimIds.length > MAX_FIRINGS) throw new RangeError(`too many firings: ${firingClaimIds.length} > ${MAX_FIRINGS}`);
    if (!Array.isArray(claims)) throw new TypeError('claims must be an array of claim records');
    if (profiles !== undefined && !(Array.isArray(profiles) && profiles.every(isStr))) throw new TypeError('profiles must be an array of profile ids');
    const known = claims.filter((c) => isObj(c) && isStr(c.claimId)).map((c) => c.claimId);
    const profileSet = profiles === undefined ? null : new Set(profiles);
    const profileOf = new Map();
    for (const c of claims) {
        if (isObj(c) && isStr(c.claimId) && isStr(c.sourceProfile) && (!profileSet || profileSet.has(c.sourceProfile))) profileOf.set(c.claimId, c.sourceProfile);
    }
    const activationOf = new Map();
    if (Array.isArray(declarations)) for (const d of declarations) if (isObj(d) && typeof d.id === 'string') activationOf.set(d.id, d.activation);
    const records = diagnoseCoFiring(firingClaimIds, declarations, { knownClaimIds: known, claims, knownProfiles: profiles });
    return records.map((r) => {
        const sourceProfiles = r.pair.map((id) => profileOf.get(id) ?? null);
        const crossProfile = sourceProfiles.every(Boolean) && sourceProfiles[0] !== sourceProfiles[1];
        let structuralState = 'UNRESOLVED';
        const reasons = [...r.reasons];
        if (r.sharedPalaces.length === 0) structuralState = 'DISTINCT_CONTEXT';
        else if (crossProfile) {
            structuralState = 'SOURCE_PROFILE_DISAGREEMENT';
            reasons.push('cross_profile_same_palace_resolved_by_profile_selection');
        } else if (!sourceProfiles.every(Boolean)) reasons.push('source_profile_unknown_structure_only');
        return {
            pair: [...r.pair],
            sharedPalaces: [...r.sharedPalaces],
            sourceProfiles,
            structuralState,
            declarationId: r.declarationId,
            declaredState: r.declaredState,
            declaredActivation: r.declarationId === null ? null : activationOf.get(r.declarationId),
            activeEffect: r.activeEffect,
            reasons
        };
    });
}

// ------------------------------------------------------------------ brightness dependencies

const fixBranch = (x) => { const r = x % 12; return r <= 0 ? r + 12 : r; };

function ringStarId(name) {
    const hit = resolveStar(name);
    if (hit.status !== 'known' || !hit.starId) throw new Error(`major-star ring entry ${name} is not in the star catalog`);
    return hit.starId;
}

/**
 * The 12 major-star layouts, one per Tử Vi branch, from the same ring seeds and offsets calculateTuVi uses
 * (Tử Vi ring backwards from Tử Vi, Thiên Phủ ring forwards from 18 - Tử Vi). Branch ids 1..12 (1 = Tí).
 * Chart independent: no birth input is involved. The test checks every cohort chart against one of these rows.
 */
export const MAJOR_STAR_LAYOUTS = Object.freeze(Array.from({ length: 12 }, (_, k) => {
    const tuVi = k + 1;
    const thienPhu = fixBranch(18 - tuVi);
    const layout = {};
    for (let i = 0; i < 12; i++) {
        if (tuviRing[i]) layout[ringStarId(tuviRing[i])] = fixBranch(tuVi - i);
        if (phuRing[i]) layout[ringStarId(phuRing[i])] = fixBranch(thienPhu + i);
    }
    return Object.freeze(layout);
}));
const RING_STARS = new Set(Object.keys(MAJOR_STAR_LAYOUTS[0]));

/** Branches at which every major star of `starIds` can sit together. Non-ring stars do not narrow the set. */
export function coHostBranches(starIds) {
    const ring = sortedUnique(starIds).filter((id) => RING_STARS.has(id));
    if (ring.length === 0) return Array.from({ length: 12 }, (_, i) => i + 1);
    const out = new Set();
    for (const layout of MAJOR_STAR_LAYOUTS) {
        const b = layout[ring[0]];
        if (ring.every((id) => layout[id] === b)) out.add(b);
    }
    return [...out].sort((a, b) => a - b);
}

// Stars a tree requires in `target` when it holds: the node itself if it is a positive host leaf, or the direct
// positive host leaves of a top-level `and`. Nothing below `or` or `not` is used.
function positiveHostStars(node, target) {
    if (!isObj(node)) return [];
    if (node.op === 'star_present' && node.target === target && isStr(node.starId)) return [node.starId];
    if (node.op === 'host_stars' && node.target === target && Array.isArray(node.stars) && ['includes', 'exact'].includes(node.mode)) return node.stars.filter(isStr);
    if (node.op === 'and' && Array.isArray(node.items)) return node.items.flatMap((item) => (isObj(item) && item.op !== 'and' ? positiveHostStars(item, target) : []));
    return [];
}

// Every brightness_in leaf of a tree, with the positive host stars its enclosing `and` siblings require.
function brightnessLeaves(node, pointer = '', siblings = [], out = []) {
    if (!isObj(node)) return out;
    if (node.op === 'brightness_in') {
        out.push({ pointer, leaf: node, siblings });
        return out;
    }
    if ((node.op === 'and' || node.op === 'or') && Array.isArray(node.items)) {
        node.items.forEach((item, i) => {
            const extra = node.op === 'and'
                ? node.items.filter((_, j) => j !== i).flatMap((other) => (isObj(other) && other.op !== 'and' ? [other] : []))
                : [];
            brightnessLeaves(item, `${pointer}/items/${i}`, [...siblings, ...extra], out);
        });
    } else if (node.op === 'not') brightnessLeaves(node.item, `${pointer}/item`, siblings, out);
    return out;
}

function profileMeta(profile, edition) {
    if (!isObj(profile) || !isObj(profile.source) || !isObj(profile.approval)) return null;
    const a = profile.approval;
    return {
        version: profile.version,
        kind: profile.kind,
        registered: profile.source.registered,
        editionMatches: profile.source.sourceId === edition.sourceId && profile.source.editionId === edition.editionId,
        approval: { status: a.status, decisionRef: a.decisionRef ?? null, covers: Array.isArray(a.covers) ? [...a.covers].sort(compare) : [] }
    };
}

function readProfile(profiles, profileId) {
    if (!profiles || typeof profileId !== 'string') return null;
    if (profiles instanceof Map) return profiles.get(profileId) ?? null;
    if (Array.isArray(profiles)) return profiles.find((p) => p?.profileId === profileId) ?? null;
    return Object.hasOwn(profiles, profileId) ? profiles[profileId] : null;
}

function docsOf(input) {
    if (Array.isArray(input)) return input;
    if (isObj(input)) return Object.keys(input).sort(compare).map((k) => input[k]);
    throw new TypeError('scenario documents must be an array or an object keyed by claimId');
}

/**
 * For every representable reading whose condition or qualifiers use `brightness_in`, the brightness cells it
 * depends on in its one named profile. Arguments: the scenario documents (loadScenarios output, or an array)
 * and { profiles } (loadBrightnessProfiles output; never loaded here). Only the reading's own profile is read,
 * bound to the claim's edition, so no other profile (WQC, the engine convention) is ever consulted.
 *
 * A cell is touched when it can decide the reading on some chart: the leaf's star at each branch where every
 * major star the reading requires in the leaf's target palace can sit together (the leaf star, the positive host
 * leaves of the enclosing `and`s, and those of the reading condition, since a base NO_MATCH is NOT_APPLICABLE
 * whatever the qualifiers say). Returns { version, readings: [...] } sorted by claimId, then reading order.
 * shadowStatus is RESOLVABLE only when every touched cell would be served (approved, current, registered profile of
 * the claim's edition; folds and inferences covered); otherwise UNRESOLVED. Nothing here makes it servable.
 */
export function brightnessDependencies(scenarioDocs, { profiles } = {}) {
    const docs = docsOf(scenarioDocs);
    if (docs.length > MAX_FIRINGS) throw new RangeError(`too many scenario documents: ${docs.length} > ${MAX_FIRINGS}`);
    const readings = [];
    const ordered = docs.filter(isObj).sort((a, b) => compare(String(a.claimId), String(b.claimId)));
    for (const doc of ordered) {
        if (!Array.isArray(doc.readings) || !isObj(doc.sourceEdition)) continue;
        const edition = { sourceId: doc.sourceEdition.sourceId, editionId: doc.sourceEdition.editionId };
        for (const reading of doc.readings) {
            if (!isObj(reading) || reading.representable !== true) continue;
            const scopes = [['condition', reading.condition], ...(Array.isArray(reading.qualifiers) ? reading.qualifiers.map((q) => [q?.id, q?.condition]) : [])];
            const leaves = [];
            for (const [scope, tree] of scopes) {
                for (const found of brightnessLeaves(tree)) {
                    const { leaf } = found;
                    const target = isStr(leaf.target) ? leaf.target : null;
                    const required = target === null ? [leaf.star] : sortedUnique([
                        leaf.star,
                        ...found.siblings.flatMap((s) => positiveHostStars(s, target)),
                        ...(scope === 'condition' ? [] : positiveHostStars(reading.condition, target))
                    ]);
                    leaves.push({ scope, pointer: found.pointer, starId: leaf.star, target, grades: Array.isArray(leaf.grades) ? [...leaf.grades].sort(compare) : [], requiredHostStars: required, branches: coHostBranches(required) });
                }
            }
            if (leaves.length === 0) continue;
            const profileId = reading.brightnessProfile ?? null;
            const profile = readProfile(profiles, profileId);
            const meta = profile ? profileMeta(profile, edition) : null;
            const reasons = [];
            if (!profile) reasons.push('PROFILE_NOT_FOUND');
            const cellKeys = new Map();
            for (const l of leaves) for (const b of l.branches) cellKeys.set(`${l.starId}\u0000${String(b).padStart(2, '0')}`, [l.starId, b]);
            const cells = [...cellKeys.keys()].sort(compare).map((key) => {
                const [starId, branch] = cellKeys.get(key);
                const described = profile ? describeBrightnessCell({ profileId, starId, branch }, { profiles }) : null;
                const lookup = lookupBrightness({ profileId, starId, branch, expected: edition }, { profiles });
                let served = lookup.status !== 'UNRESOLVED';
                const lookupReasons = [...lookup.reasons];
                if (served && lookup.status === 'INFERRED') {
                    const covered = new Set(profile.approval.covers);
                    if (!(described?.inferenceIds ?? []).every((id) => covered.has(id))) { served = false; lookupReasons.push('INFERENCE_NOT_APPROVED'); }
                }
                reasons.push(...lookupReasons);
                return {
                    starId,
                    branch,
                    status: described ? described.status : null,
                    folded: described ? described.folded : null,
                    inferenceIds: described ? described.inferenceIds : [],
                    gapReason: described ? described.gapReason : null,
                    served,
                    lookupReasons
                };
            });
            const shadowStatus = profile && cells.length > 0 && cells.every((c) => c.served) ? 'RESOLVABLE' : 'UNRESOLVED';
            readings.push({
                claimId: doc.claimId,
                readingId: reading.id,
                sourceProfile: doc.sourceProfile,
                profileId,
                edition,
                profile: meta,
                leaves,
                cells,
                shadowStatus,
                reasons: sortedUnique(reasons)
            });
        }
    }
    return { version: BRIGHTNESS_DEPENDENCY_VERSION, readings };
}
