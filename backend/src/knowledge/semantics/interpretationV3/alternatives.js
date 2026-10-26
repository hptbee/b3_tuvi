// Mechanical counterfactuals from the reviewed P1 convention registry, not new domain rules.
// Source: v3-domain-rulings-p1/conventions.json and contract7.2/A2. No publication authority.
const copy = value => structuredClone(value);
const T = () => ({ op: '__v3_constant', value: 'MATCH' });
const F = () => ({ op: '__v3_constant', value: 'NO_MATCH' });
const parent = path => path.replace(/(?:\.items\[\d+\]|\.item)$/, '');
export function atPath(tree, path) {
    let node = tree;
    for (const step of path.match(/\.items\[\d+\]|\.item/g) ?? []) node = step === '.item' ? node?.item : node?.items?.[Number(step.match(/\d+/)[0])];
    return node;
}
function replace(unit, side, path, replacement) {
    const out = { condition: copy(unit.condition), exclusion: copy(unit.exclusion) };
    if (path === '$') out[side] = replacement;
    else {
        const container = atPath(out[side], parent(path)), index = path.match(/\.items\[(\d+)\]$/);
        if (index) container.items[Number(index[1])] = replacement; else container.item = replacement;
    }
    return out;
}
const leaves = (node, out = []) => {
    if (!node) return out;
    if (node.items) node.items.forEach(n => leaves(n, out)); else if (node.item) leaves(node.item, out); else out.push(node);
    return out;
};
const transform = (node, fn) => {
    const changed = fn(node);
    if (changed !== undefined) return changed;
    if (node.items) return { ...node, items: node.items.map(n => transform(n, fn)) };
    if (node.item) return { ...node, item: transform(node.item, fn) };
    return node;
};
const answer = (status, variants = [], reason = null) => ({ status, variants, reason });

/** Receives only already bounded/validated trees and a pinned registry alternative. */
export function conventionAlternatives(unit, side, path, alternative, registry) {
    const tree = unit[side], node = atPath(tree, path), p = path === '$' ? null : atPath(tree, parent(path));
    if (!node) return answer('UNCOMPUTABLE', [], 'MISSING_NODE');
    const variants = replacement => answer('ADMISSIBLE', [replace(unit, side, path, replacement)]);
    const no = () => answer('INADMISSIBLE');
    switch (alternative.rewrite) {
        case 'NEUTRALIZE':
            if (p?.op === 'not') return conventionAlternatives(unit, side, parent(path), alternative, registry);
            return variants(side === 'exclusion' || p?.op === 'or' ? F() : T());
        case 'EXCLUSION_FRAGMENT_REMOVE': return side === 'exclusion' ? variants(F()) : no();
        case 'RESOLVE_PLACEHOLDER_BOTH':
            return leaves(node).some(n => n.op === 'unresolved')
                ? answer('ADMISSIBLE', ['MATCH', 'NO_MATCH'].map(value => replace(unit, side, path, transform(copy(node), n => n.op === 'unresolved' ? { op: '__v3_constant', value } : undefined)))) : no();
        case 'QUORUM_ALL_MEMBERS': case 'QUORUM_HOST_ANY': {
            let found = false;
            const out = transform(copy(node), candidate => {
                if (candidate.op !== 'or') return undefined;
                const operands = leaves(candidate), zones = operands.filter(n => ['tam_hop', 'tam_phuong_tu_chinh'].includes(n.op));
                const logical = n => ['and', 'or'].includes(n.op) ? n.items.every(logical) : !n.item;
                // A tagged root may also carry a sex/branch guard. Only its quorum subtree changes.
                if (!zones.length || !logical(candidate) || operands.some(n => !['tam_hop', 'tam_phuong_tu_chinh', 'unresolved'].includes(n.op))
                    || zones.some(n => n.op !== zones[0].op || n.target !== zones[0].target)) return undefined;
                found = true;
                const stars = [...new Set(zones.flatMap(n => n.starIds))];
                return alternative.rewrite === 'QUORUM_ALL_MEMBERS' ? { op: zones[0].op, target: zones[0].target, starIds: stars }
                    : { op: 'or', items: stars.map(starId => ({ op: 'star_present', target: zones[0].target, starId })) };
            });
            return found ? variants(out) : no();
        }
        case 'ZONE_TO_HOST': case 'ZONE_TO_TAM_HOP': {
            // Direct 三方 nodes are source-stated. DSP-64 alternatives concern the unstated 四正 zone.
            if (!leaves(node).some(n => n.op === 'tam_phuong_tu_chinh')) return no();
            return variants(transform(copy(node), n => n.op !== 'tam_phuong_tu_chinh' ? undefined : alternative.rewrite === 'ZONE_TO_TAM_HOP'
                ? { ...n, op: 'tam_hop' } : n.starIds.length === 1 ? { op: 'star_present', target: n.target, starId: n.starIds[0] }
                    : { op: 'same_palace', target: n.target, starIds: n.starIds }));
        }
        case 'SEX_GATE_REMOVE': case 'BRANCH_REMOVE': {
            const op = alternative.rewrite === 'SEX_GATE_REMOVE' ? 'native_sex' : 'branch';
            if (node.op === op) return variants(T());
            if (node.op === 'and' && node.items.some(n => n.op === op)) return variants({ ...node, items: node.items.map(n => n.op === op ? T() : n) });
            return no();
        }
        case 'HOST_PLUS_OPPOSITE_UNRESOLVED': {
            let found = false;
            const out = transform(copy(node), n => {
                // A single leaf is eligible only when it is the tagged target itself, not a co-host guard inside it.
                if (node.op === 'star_present' && n.op === 'star_present') {
                    found = true;
                    return { op: 'or', items: [n, { op: 'and', items: [{ op: 'opposite', target: n.target, starIds: [n.starId] }, { op: 'unresolved', operand: 'formation' }] }] };
                }
                if (n.op !== 'or' || !n.items?.length || !n.items.every(x => x.op === 'star_present')) return undefined;
                found = true;
                return { op: 'or', items: [n, { op: 'and', items: [{ op: 'or', items: n.items.map(x => ({ op: 'opposite', target: x.target, starIds: [x.starId] })) }, { op: 'unresolved', operand: 'formation' }] }] };
            });
            return found ? variants(out) : no();
        }
        case 'PAIR_CONJUNCTIVE': {
            if (side !== 'condition') return no();
            let found = false;
            const out = transform(copy(node), n => {
                if (n.op !== 'or') return undefined;
                const ids = n.items.filter(x => x.op === 'star_present').map(x => x.starId);
                const pair = [['ta_phu', 'huu_bat'], ['dia_khong', 'dia_kiep']].find(pair => pair.every(s => ids.includes(s)));
                if (!pair) return undefined;
                found = true; const target = n.items.find(x => x.op === 'star_present').target;
                return { op: 'or', items: [...n.items.filter(x => !(x.op === 'star_present' && pair.includes(x.starId))), { op: 'and', items: pair.map(starId => ({ op: 'star_present', target, starId })) }] };
            });
            return found ? variants(out) : no();
        }
        case 'ANY_TO_ALL': return node.op === 'or' ? variants({ ...node, op: 'and' }) : no();
        case 'QUYEN_LOC_DISJUNCTIVE': {
            // DSP-65's chosen representation has both, exactly one unresolved, neither false.
            // Its disjunctive alternative counts either carrier without the placeholder arm.
            const own = leaves(node).filter(n => n.op === 'tu_hoa' || n.op === 'star_present' && n.starId === 'loc_ton');
            return own.some(n => n.hoa === 'hoa_quyen') && own.some(n => n.hoa === 'hoa_loc' || n.starId === 'loc_ton')
                ? variants({ op: 'or', items: own }) : no();
        }
        case 'SOLO_GATE_REMOVE': {
            if (node.op !== 'host_stars' || node.mode !== 'exact' || node.stars.length !== 1) return no();
            const out = replace(unit, side, path, { op: 'star_present', target: node.target, starId: node.stars[0] });
            if (p?.op === 'and') atPath(out[side], parent(path)).items = atPath(out[side], parent(path)).items.map(n => n.op === 'branch' ? T() : n);
            return answer('ADMISSIBLE', [out]);
        }
        case 'ATTACH_PAIR_LEVEL': {
            const attachment = registry.attachments?.find(a => a.unit === unit.unitId && a.side === side && a.path === path);
            // Unit-level attachments alone do not identify a subtree; P2 successor readings need their own adapter.
            if (!attachment?.attachStar) return answer('UNCOMPUTABLE', [], 'ALTERNATIVE_DATA_MISSING');
            return variants({ op: 'and', items: [copy(node), { op: 'star_present', target: unit.anchors.palace.functionPalaceId, starId: attachment.attachStar }] });
        }
        case 'SCHOOL_TABLE': case 'UNCOARSEN': case 'NOT_COMPUTABLE_YET':
            return answer('UNCOMPUTABLE', [], 'ALTERNATIVE_DATA_MISSING');
        default: return answer('UNCOMPUTABLE', [], 'UNKNOWN_REWRITE');
    }
}
