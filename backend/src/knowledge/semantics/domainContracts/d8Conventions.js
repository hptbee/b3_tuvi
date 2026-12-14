// M3-DFR-D8/1: D8-REG (11 registry entries, PVE not adopted), D8-L-AGREE/2 (packet-local rulings, unregistered alternatives under
// registry ids and RU.READING_OPEN alternatives never decide) and CONVENTION-NOT-ADOPTED/1. Pure helpers.
import { D8_REG_IDS, D8_WITHHELD, D8_INSTANTIATIONS, HUA_X_LEXICAL_ALTERNATIVES, HUA_AGREEMENT_ALTERNATIVES, DK } from './contracts.js';
import { isTrustedM3View, isTrustedM3Registry } from './m3Units.js';

export const PRODUCT_LIMIT = 64;
const STR = Object.freeze({ UNCOMPUTABLE: 'UNCOMPUTABLE', NOT_EVALUABLE: 'NOT_EVALUABLE' });
const READING_OPEN = 'RU.READING_OPEN';
const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
export const resultClass = (r) => (POSITIVE.has(r) ? 'POSITIVE' : r);
const EXCLUSION_SIDES = new Set(['exclusion', 'relation']);

/** Parse one unit.notComputable entry: '<ID>/<ALT> (reason...)' | '<ID> (reason...)' | free text. */
export function parseNotComputable(entry) {
    const text = String(entry ?? '');
    const m = /^([A-Za-z0-9][A-Za-z0-9._-]*)(?:\/([A-Za-z0-9_]+))?(?=$|\s|\()/.exec(text.trim());
    // An entry that says it WAS computed (e.g. 'written as two computed alternatives here') raises no flag.
    const claimsComputed = /\bcomputed\b/i.test(text) && !/NOT_COMPUTABLE|not (?:generated|computed)|no attachments entry|undefined/i.test(text);
    return { id: m ? m[1] : null, alt: m?.[2] ?? null, text, notComputable: !claimsComputed };
}

/** The set of registry D8-REG ids that are active under `active` (all 11, or none). */
export function activeRegistryIds(active) { return active.has(DK.D8_REG) ? new Set(D8_REG_IDS) : new Set(); }

/** Normalised alternative name: 'NO_TAIL (generated NEUTRALIZE)' -> 'NO_TAIL'; 'WHICH_ENTRY_TU_VI (D-8: ...)' -> 'WHICH_ENTRY_TU_VI'. */
export const altName = (alt) => String(alt ?? '').split(/[\s(]/)[0];

/** D8-AM2: is `id/alt` a registry alternative (listed in conventions.json, or a listed instantiation of one)? Derived from the registry data. */
export function isRegistryAlternative(registry, id, alt) {
    const entry = registry.conventions.get(id);
    const name = altName(alt);
    if (!entry) return false;
    if (entry.alternatives.includes(name)) return true;
    const inst = D8_INSTANTIATIONS[`${id}/${name}`];
    // A listed instantiation maps to a registered alternative (DSP-11/RULED_ZONE_*), or to itself (DSP-65/LOC_AS_LOC_TON: a decisiveness check only).
    return inst !== undefined && (inst === `${id}/${name}` || entry.alternatives.includes(inst.split('/')[1]));
}

/**
 * ALTERNATIVE_NOT_COMPUTABLE flags (D8REG-DECIDE/1), derived from the unit's own notComputable list only (never from a fixed id list).
 * Only REGISTRY alternatives of an adopted id raise a flag (an unregistered one is a D8-L-AGREE/2 input). A flag is raised when the
 * id is decisive, or unconditionally when the unit has no node for the id.
 */
export function notComputableFlags(view, { decisiveIds = new Set(), registryIds = new Set(D8_REG_IDS), registry = null } = {}) {
    const flags = new Set();
    const tree = new Set(view.treeIds);
    for (const entry of view.notComputable) {
        const p = parseNotComputable(entry);
        if (!p.id || !p.notComputable || !registryIds.has(p.id)) continue;
        if (registry && p.alt && !isRegistryAlternative(registry, p.id, p.alt)) continue;
        if (!tree.has(p.id) || decisiveIds.has(p.id)) flags.add(`ALTERNATIVE_NOT_COMPUTABLE:${p.id}${p.alt ? `/${p.alt}` : ''}`);
    }
    return [...flags].sort();
}

/**
 * Classify what a unit records, per D8-AM1..AM3. Returns:
 *   inputs     D8-L-AGREE/2 inputs [{ convention, alternative, name, side, path, kind, source, idx }]
 *   notAdopted ids used by a node that no active decision adopts
 *   localIds   packet-local ids used by a node
 *   huaX       the unit records MARKER_IN_HOST / HOST_CARRIER (Hoa subtree stays UNRESOLVED, D3-AM3)
 *   huaAgree   the unit records HUA_AUSPICIOUS_ONLY / HOST_KY_NOT_COUNTED (needs D3-HUA-AGREE)
 *   disclosures notComputable entries no contract here can judge
 */
const CLASSIFY_CACHE = new WeakMap(); // trusted view -> WeakMap(trusted registry -> Array(16) by active DK bitmask)
function activeMask(active) {
    return (active.has(DK.D8_REG) ? 1 : 0)
        | (active.has(DK.D8A) ? 2 : 0)
        | (active.has(DK.D1) ? 4 : 0)
        | (active.has(DK.L10) ? 8 : 0);
}
const freezeDeep = (v) => {
    if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
        if (Array.isArray(v)) { for (let i = 0; i < v.length; i += 1) freezeDeep(v[i]); }
        else { for (const k in v) if (Object.hasOwn(v, k)) freezeDeep(v[k]); }
        Object.freeze(v);
    }
    return v;
};
export function classifyUnitConventions(view, registry, active) {
    if (isTrustedM3View(view) && isTrustedM3Registry(registry) && active && typeof active.has === 'function') {
        let byRegistry = CLASSIFY_CACHE.get(view);
        if (!byRegistry) CLASSIFY_CACHE.set(view, (byRegistry = new WeakMap()));
        let slots = byRegistry.get(registry);
        if (!slots) byRegistry.set(registry, (slots = new Array(16)));
        const mask = activeMask(active);
        let cached = slots[mask];
        if (!cached) {
            const res = classifyUnitConventionsUncached(view, registry, active);
            cached = Object.freeze({
                inputs: freezeDeep(res.inputs),
                notAdopted: Object.freeze(res.notAdopted),
                localIds: Object.freeze(res.localIds),
                huaX: res.huaX,
                huaAgree: res.huaAgree,
                disclosures: freezeDeep(res.disclosures),
                uncomputable: freezeDeep(res.uncomputable),
                regIdsList: Object.freeze([...res.regIds]),
            });
            slots[mask] = cached;
        }
        return Object.freeze({
            inputs: cached.inputs,
            notAdopted: cached.notAdopted,
            localIds: cached.localIds,
            huaX: cached.huaX,
            huaAgree: cached.huaAgree,
            disclosures: cached.disclosures,
            uncomputable: cached.uncomputable,
            regIds: new Set(cached.regIdsList),
        });
    }
    return classifyUnitConventionsUncached(view, registry, active);
}
function classifyUnitConventionsUncached(view, registry, active) {
    const regIds = activeRegistryIds(active);
    const inputs = [], notAdopted = new Set(), localIds = new Set(), disclosures = [];
    let huaX = false, huaAgree = false;
    const addInput = (i) => inputs.push(i);
    for (const id of view.usedIds) {
        const entry = registry.conventions.get(id);
        if (id === 'SCOPE-1') { if (!active.has(DK.D8A)) notAdopted.add(id); continue; }
        if (id === 'SCH.BRIGHTNESS') { if (!active.has(DK.D1)) notAdopted.add(id); continue; }
        if (id === 'SCH.TU_HOA') { if (!active.has(DK.L10)) notAdopted.add(id); continue; }
        if (id.startsWith('SCH.')) continue;
        if (entry) {
            if (entry.origin !== 'PROJECT_CONVENTION') continue; // RU.* research placeholders, EDITORIAL_SPLIT: not conventions of this decision
            if (!regIds.has(id)) notAdopted.add(id);
        } else localIds.add(id);
    }
    view.alternatives.forEach((a, idx) => {
        const name = altName(a.alternative);
        const base = { convention: a.convention, alternative: a.alternative, name, side: a.side, path: a.path, idx, source: 'ALTERNATIVE', tree: a.tree, dropsRelations: a.dropsRelations };
        const entry = registry.conventions.get(a.convention);
        if (a.convention.startsWith('SCH.') || a.convention === 'SCOPE-1') return; // D-1/D-3 projections and D-8a: never agreement inputs (D8-AM2)
        if (a.convention === READING_OPEN) {
            if (HUA_X_LEXICAL_ALTERNATIVES.includes(name)) { huaX = true; return; }
            if (HUA_AGREEMENT_ALTERNATIVES.includes(name)) huaAgree = true;
            addInput({ ...base, kind: 'READING_OPEN' });
        } else if (entry) {
            if (entry.origin !== 'PROJECT_CONVENTION' || !regIds.has(a.convention)) return; // not adopted: its node already carries CONVENTION_NOT_ADOPTED
            if (!isRegistryAlternative(registry, a.convention, a.alternative)) addInput({ ...base, kind: 'UNREGISTERED_ALTERNATIVE' });
        } else addInput({ ...base, kind: 'PACKET_LOCAL' });
    });
    // GAP units record RU.READING_OPEN readings that the engine plan does not execute: inputs that cannot be computed.
    view.readingAlternatives.forEach((a, k) => {
        if (a.convention !== READING_OPEN) return;
        const name = altName(a.alternative);
        if (HUA_X_LEXICAL_ALTERNATIVES.includes(name)) { huaX = true; return; }
        if (HUA_AGREEMENT_ALTERNATIVES.includes(name)) huaAgree = true;
        addInput({ convention: a.convention, alternative: a.alternative, name, side: a.side, path: a.path, idx: -1 - k, source: 'READING', kind: 'READING_OPEN', tree: a.tree, dropsRelations: a.dropsRelations });
    });
    // notComputable entries: those naming an input alternative / a packet-local id make that input uncomputable.
    const uncomputable = [];
    for (const entry of view.notComputable) {
        const p = parseNotComputable(entry);
        if (!p.id || !p.notComputable) continue;
        if (p.id.startsWith('SCH.') || p.id === 'SCOPE-1') continue;
        const regEntry = registry.conventions.get(p.id);
        const exclusionSide = /EX-DOMAIN|EX-QUATRAIN/.test(p.id);
        if (regEntry && regEntry.origin === 'PROJECT_CONVENTION' && regIds.has(p.id)) {
            if (p.alt && !isRegistryAlternative(registry, p.id, p.alt)) uncomputable.push({ id: p.id, alt: p.alt, side: null, text: p.text });
            continue; // registry alternative: flag only (notComputableFlags)
        }
        if (p.id === READING_OPEN) {
            if (HUA_X_LEXICAL_ALTERNATIVES.includes(p.alt)) { huaX = true; continue; }
            if (p.alt) { uncomputable.push({ id: p.id, alt: p.alt, side: null, text: p.text }); continue; }
        }
        if (!regEntry && /NOT_COMPUTABLE|not generated|not in the evaluator|needs /i.test(p.text)) {
            if (view.usedIds.includes(p.id) || exclusionSide || view.alternatives.some((a) => a.convention === p.id)) {
                localIds.add(p.id);
                uncomputable.push({ id: p.id, alt: p.alt, side: exclusionSide ? 'exclusion' : null, text: p.text });
            } else disclosures.push(p);
        }
    }
    // Data fact pinned by a unit test: every packet-local id has >=1 recorded alternative. If one does not, nothing proves the agreement
    // of its readings, so it is an uncomputable input (fail closed), never silently agreed.
    for (const id of [...localIds].sort()) {
        const recorded = view.alternatives.some((a) => a.convention === id) || view.readingAlternatives.some((a) => a.convention === id);
        if (!recorded && !uncomputable.some((u) => u.id === id)) uncomputable.push({ id, alt: null, side: null, text: 'NO_RECORDED_ALTERNATIVE' });
    }
    return { inputs, notAdopted: [...notAdopted].sort(), localIds: [...localIds].sort(), huaX, huaAgree, disclosures, uncomputable, regIds };
}

/**
 * D8-L-AGREE/2 joint evaluation primitive (pure, for tests). conventions: [{ id, options:[chosen, ...alternatives] }].
 * evaluate(combination) -> result string | 'NOT_COMPUTABLE'. Full Cartesian product, never one convention at a time.
 */
export function jointAgreement({ conventions, evaluate }) {
    const size = conventions.reduce((n, c) => n * Math.max(1, c.options.length), 1);
    if (size > PRODUCT_LIMIT) return { status: 'UNRESOLVED', reason: 'CONVENTION_PRODUCT_LIMIT', product: size };
    let combos = [{}];
    for (const c of conventions) combos = combos.flatMap((base) => c.options.map((option) => ({ ...base, [c.id]: option })));
    const results = [];
    for (const combination of combos) {
        const r = evaluate(combination);
        if (r === 'NOT_COMPUTABLE' || r === STR.UNCOMPUTABLE || r === STR.NOT_EVALUABLE) return { status: 'UNRESOLVED', reason: 'CONVENTION_ALTERNATIVE_UNCOMPUTABLE', combination, product: size };
        results.push({ combination, result: r });
    }
    const first = results[0];
    const disagree = results.find((x) => x.result !== first.result);
    if (disagree) return { status: 'UNRESOLVED', reason: 'CONVENTION_ALTERNATIVES_DISAGREE', combination: disagree.combination, product: size, results };
    return { status: 'AGREE', result: first.result, product: size, results };
}

/**
 * D8-L-AGREE/2 over a unit's recorded inputs, from the engine's own per-alternative experiments (core.alternativeChecks).
 * Every input alternative is evaluated by the engine with the chosen form of every other node (a one-at-a-time element of the
 * product). A one-at-a-time disagreement proves the product disagrees. Alternatives on DIFFERENT nodes whose one-at-a-time results
 * all agree cannot be composed here (whole-tree rewrites): that is CONVENTION_JOINT_NOT_COMPUTABLE (fail closed).
 * Alternatives on the SAME node are mutually exclusive options of that node: the product over them is exactly the single results.
 * negative: the chosen result is DOES_NOT_APPLY (D8-AM5 row 2): an uncomputable alternative on the exclusion side or a relation does
 * not matter, a condition-side one still forces UNRESOLVED. The joint refusal (computed inputs on more than one node) applies to
 * negatives too: the one-at-a-time results cannot prove the product (fail closed).
 * expected: 'EXCLUDED' evaluates a determinate exclusion like a positive claim (every uncomputable input blocks).
 */
export function agreementOverInputs({ inputs, uncomputable = [], core, negative = false, expected = null }) {
    const checks = core.alternativeChecks ?? [];
    const chosen = expected ?? (negative ? 'DOES_NOT_APPLY' : 'POSITIVE'); // expected: 'EXCLUDED' (a determinate exclusion is treated like a positive claim)
    const rows = [], bad = [], disagree = [], computedKeys = new Set();
    for (const inp of inputs) {
        let check = null;
        if (inp.source === 'ALTERNATIVE') {
            const at = checks[inp.idx];
            check = at && at.convention === inp.convention && at.alternative === inp.alternative ? at : checks.find((c) => c.convention === inp.convention && c.alternative === inp.alternative) ?? null;
        }
        const side = inp.side ?? check?.side ?? null;
        const row = { convention: inp.convention, alternative: inp.alternative, kind: inp.kind, side, path: inp.path ?? check?.path ?? null, status: check?.status ?? 'NOT_GENERATED', results: check?.results ?? [], reason: check?.reason ?? null };
        rows.push(row);
        if (check?.status === 'INADMISSIBLE') { row.vacuous = true; continue; }
        if (check?.status === 'ADMISSIBLE' && check.results.length) {
            computedKeys.add(`${row.side}|${row.path}`);
            if (check.results.some((r) => resultClass(r) !== chosen)) disagree.push(row);
            continue;
        }
        // The engine plan could not bind this recorded reading (e.g. AMBIGUOUS_P2_ALTERNATIVE_BINDING for RU.READING_OPEN): its own
        // full replacement tree was evaluated directly (core.extraVariantResults). A relation drop is never computed this way.
        const direct = (core.extraVariantResults ?? []).find((v) => v.key === String(inp.idx));
        if (direct && inp.tree && !inp.dropsRelations && inp.side !== 'relation') {
            row.status = 'DIRECT'; row.results = [direct.result];
            computedKeys.add(`${row.side}|${row.path}`);
            if (resultClass(direct.result) !== chosen) disagree.push(row);
            continue;
        }
        bad.push(row);
    }
    for (const u of uncomputable) bad.push({ convention: u.id, alternative: u.alt, kind: 'NOT_COMPUTABLE_DISCLOSURE', side: u.side, path: null, status: 'NOT_COMPUTABLE', results: [] });
    const live = rows.filter((r) => !r.vacuous);
    const groups = new Map();
    for (const r of live) groups.set(`${r.side}|${r.path}`, (groups.get(`${r.side}|${r.path}`) ?? 0) + 1);
    for (const u of uncomputable) groups.set(`${u.side}|disclosure:${u.id}/${u.alt}`, 1);
    const product = [...groups.values()].reduce((n, c) => n * (1 + c), 1);
    const details = { inputs: rows, uncomputable: uncomputable.map((u) => `${u.id}${u.alt ? `/${u.alt}` : ''}`), groups: groups.size, product };
    if (product > PRODUCT_LIMIT) return { reason: 'CONVENTION_PRODUCT_LIMIT', details };
    if (disagree.length) return { reason: 'CONVENTION_ALTERNATIVES_DISAGREE', details: { ...details, combination: { [`${disagree[0].convention}`]: disagree[0].alternative }, results: disagree[0].results } };
    const blocking = negative ? bad.filter((b) => !EXCLUSION_SIDES.has(b.side)) : bad;
    if (negative && blocking.length && computedKeys.size > 1 && blocking.every((b) => b.side === 'condition' && typeof b.path === 'string')) return { reason: 'CONVENTION_JOINT_NOT_COMPUTABLE', details };
    // A computed input on node A plus an uncomputable condition-side input on a DIFFERENT node B: forcing B UNRESOLVED under the
    // chosen tree proves nothing under A's alternative (e.g. OR(AND(A,B), AND(NOT A,D))). Fail closed; only a blocking node that is
    // itself the (single) computed node is covered by the forced-UNRESOLVED re-evaluation.
    if (negative && blocking.length && computedKeys.size >= 1 && blocking.some((b) => !computedKeys.has(`${b.side}|${b.path}`))) return { reason: 'CONVENTION_JOINT_NOT_COMPUTABLE', details };
    if (negative && blocking.length && blocking.every((b) => b.side === 'condition' && typeof b.path === 'string')) {
        // D8-AM5 row 2: a condition-side node an uncomputable alternative rewrites cannot change a NO_MATCH that does not DEPEND on it.
        // The caller re-evaluates with these nodes UNRESOLVED; if the unit stays DOES_NOT_APPLY the negative is kept.
        return { reason: null, details: { ...details, blocking: blocking.map((b) => `${b.convention}/${b.alternative}`) }, softNodes: blocking.map((b) => ({ side: b.side, path: b.path, id: `${b.convention}/${b.alternative}` })) };
    }
    if (blocking.length) return { reason: 'CONVENTION_ALTERNATIVE_UNCOMPUTABLE', details: { ...details, blocking: blocking.map((b) => `${b.convention}/${b.alternative}`) } };
    if (computedKeys.size > 1) return { reason: 'CONVENTION_JOINT_NOT_COMPUTABLE', details };
    return { reason: null, details };
}

/**
 * Convention policy for ONE pending unit on ONE chart, given the unit's intrinsic evaluation `core` (positive result).
 * Returns { reasons:[codes], flags:[...], details, huaX, huaAgree }. Empty reasons = every convention condition passes.
 * registry: { ok, conventions: Map } from m3Units.loadM3Units().
 */
export function evaluateConventionPolicy({ view, core, active, registry }) {
    const reasons = [], details = { registryOk: registry.ok, localIds: [], agreement: null, notAdopted: [] };
    const c = classifyUnitConventions(view, registry, active);
    const regIds = c.regIds;
    // Registry integrity: a changed registry makes every convention-dependent result UNRESOLVED.
    if ((view.usedIds.length || view.alternatives.length) && !registry.ok) reasons.push('REGISTRY_HASH_MISMATCH');
    // CONVENTION-NOT-ADOPTED/1: a node whose conventions include an id outside the active adopted set.
    for (const id of c.notAdopted) reasons.push(`CONVENTION_NOT_ADOPTED:${id}`);
    details.notAdopted = c.notAdopted;
    details.localIds = c.localIds;
    for (const id of c.localIds.filter((x) => D8_WITHHELD.includes(x))) reasons.push(`CONVENTION_WITHHELD:${id}`);
    // A not-computable disclosure that no contract here can judge (e.g. a missing predicate) is refused, not ignored.
    for (const p of c.disclosures) reasons.push(`UNCOVERED_NOT_COMPUTABLE_DISCLOSURE:${p.id}`);
    const needsAgree = c.inputs.length > 0 || c.localIds.length > 0 || c.uncomputable.length > 0;
    if (needsAgree) {
        if (!active.has(DK.D8_L_AGREE)) {
            for (const id of c.localIds) reasons.push(`CONVENTION_NOT_ADOPTED:${id}`);
            for (const i of c.inputs) reasons.push(`CONVENTION_NOT_ADOPTED:${i.convention}/${i.name}`);
            for (const u of c.uncomputable) reasons.push(`CONVENTION_NOT_ADOPTED:${u.id}${u.alt ? `/${u.alt}` : ''}`);
        } else {
            if (c.huaAgree && !active.has(DK.D3_HUA_AGREE)) reasons.push('TU_HOA_HUA_AGREE_NOT_ADOPTED');
            const agree = agreementOverInputs({ inputs: c.inputs, uncomputable: c.uncomputable, core, negative: false });
            if (agree.reason) reasons.push(agree.reason);
            details.agreement = agree.details;
        }
    }
    const flags = active.has(DK.D8_REG) ? notComputableFlags(view, { decisiveIds: new Set(core.conventions ?? []), registryIds: regIds, registry }) : [];
    return { reasons: [...new Set(reasons)], flags, details, huaX: c.huaX, huaAgree: c.huaAgree };
}

/** The node at a trace path ('$', '$.items[2].item', ...) of a compiled/raw tree, or undefined when the path does not exist. */
export function nodeAt(tree, path) {
    if (typeof path !== 'string' || !/^\$(?:\.items\[\d+\]|\.item)*$/.test(path)) return undefined;
    let node = tree;
    for (const m of path.slice(1).matchAll(/\.items\[(\d+)\]|\.item/g)) {
        if (!node || typeof node !== 'object') return undefined;
        node = m[1] !== undefined ? (Array.isArray(node.items) ? node.items[Number(m[1])] : undefined) : node.item;
    }
    return node && typeof node === 'object' ? node : undefined;
}

/**
 * A determinate EXCLUDED result (condition not NO_MATCH, exclusion MATCH) is a claim like a positive (D8-AM5 / CONVENTION-NOT-ADOPTED/1):
 *   - forceNodes: exclusion-side nodes tagged with a not-adopted id; the CALLER keeps the EXCLUDED only if forcing them UNRESOLVED
 *     does not change it (the exclusion does not DEPEND on them);
 *   - D8-L-AGREE/2 inputs (packet-local, unregistered alternative under a registry id, RU.READING_OPEN, either side) must all give
 *     EXCLUDED (CONVENTION_ALTERNATIVES_DISAGREE), be computable (CONVENTION_ALTERNATIVE_UNCOMPUTABLE) and sit on one node (joint).
 * Returns { reasons, forceNodes }.
 */
export function exclusionConventionPolicy({ view, core, active, registry }) {
    const reasons = [];
    const c = classifyUnitConventions(view, registry, active);
    const nodeIds = new Set([...c.notAdopted, ...(active.has(DK.D8_L_AGREE) ? [] : c.localIds)]);
    const forceNodes = view.conventions.filter((e) => nodeIds.has(e.id) && e.side === 'exclusion').map((e) => ({ side: e.side, path: e.path, id: e.id }));
    if (c.inputs.length || c.uncomputable.length) {
        if (!active.has(DK.D8_L_AGREE)) {
            for (const i of c.inputs) reasons.push(`CONVENTION_NOT_ADOPTED:${i.convention}/${i.name}`);
            for (const u of c.uncomputable) reasons.push(`CONVENTION_NOT_ADOPTED:${u.id}${u.alt ? `/${u.alt}` : ''}`);
        } else {
            const agree = agreementOverInputs({ inputs: c.inputs, uncomputable: c.uncomputable, core, negative: false, expected: 'EXCLUDED' });
            if (agree.reason) reasons.push(agree.reason);
        }
    }
    if ((view.usedIds.length || view.alternatives.length) && !registry.ok && (reasons.length || forceNodes.length)) reasons.push('REGISTRY_HASH_MISMATCH');
    return { reasons: [...new Set(reasons)], forceNodes };
}

/**
 * A DOES_NOT_APPLY result (condition-side NO_MATCH) under D8-L-AGREE/2 and CONVENTION-NOT-ADOPTED/1.
 *   - D8-AM5: stays DOES_NOT_APPLY when every uncomputable input acts on the exclusion side or a relation; a condition-side
 *     uncomputable input, or an alternative that gives another result, makes it UNRESOLVED.
 *   - a not-adopted id forces UNRESOLVED only when its tagged node is among the determining nodes and AM5 does not protect it.
 * Returns { reasons } (empty = stays DOES_NOT_APPLY).
 */
export function negativeConventionPolicy({ view, core, active, registry }) {
    const reasons = [];
    const c = classifyUnitConventions(view, registry, active);
    const protectedByAm5 = (id) => { const alts = view.alternatives.filter((a) => a.convention === id); return alts.length > 0 && alts.every((a) => EXCLUSION_SIDES.has(a.side)); };
    const nodeIds = new Set([...c.notAdopted, ...(active.has(DK.D8_L_AGREE) ? [] : c.localIds)]);
    // Condition-side nodes tagged with a not-adopted id. The CALLER decides whether the negative DEPENDS on them (it re-evaluates the
    // unit with these nodes forced UNRESOLVED: a node that is not among the determining nodes cannot change a NO_MATCH).
    const forceNodes = view.conventions.filter((e) => nodeIds.has(e.id) && e.side === 'condition' && !protectedByAm5(e.id)).map((e) => ({ side: e.side, path: e.path, id: e.id }));
    let softNodes = [];
    if (active.has(DK.D8_L_AGREE) && (c.inputs.length || c.uncomputable.length)) {
        const agree = agreementOverInputs({ inputs: c.inputs, uncomputable: c.uncomputable, core, negative: true });
        if (agree.reason) reasons.push(agree.reason);
        softNodes = agree.softNodes ?? [];
    }
    if ((view.usedIds.length || view.alternatives.length) && !registry.ok && (reasons.length || forceNodes.length)) reasons.push('REGISTRY_HASH_MISMATCH');
    return { reasons: [...new Set(reasons)], forceNodes, softNodes };
}
