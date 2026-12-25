// Private /3 execution bindings derived only after p2Encoding's registry/source validation.
// Full replacement experiments are applied once, never replayed at each same-convention node.
import { listCatalogStars } from '../../../engine/starCatalog.js';
const TU_HOA_STAR_IDS = new Set(listCatalogStars().filter((s) => s.category === 'tu_hoa').map((s) => s.starId));
import {wave1Family,wave1R2Family,wave2Family} from './p2Encoding.js';

// Wave2 only. D-1 and D-3 record no adoption, and the runtime cannot drop a relation inside one experiment.
function wave2Uncomputable(id, alternative) {
    if (id === 'SCH.BRIGHTNESS') return 'WAVE2_BRIGHTNESS_PROFILE_NOT_ADOPTED';
    if (id === 'SCH.TU_HOA') return 'WAVE2_TU_HOA_PROFILE_NOT_ADOPTED';
    if (alternative.dropsRelations || alternative.side === 'relation') return 'WAVE2_RELATION_DROP_NOT_EXECUTABLE';
    return null;
}
/** Wave2 Hóa carrier leaf ({op:'tu_hoa'}): no Tứ Hóa profile is adopted for interpretation (OD-D3: NO ADOPTION). */
export function hoaCarrierDependency(node, identity) {
    if (node?.op !== 'tu_hoa') return null;
    return { ...identity, originalOperand: { op: node.op, starId: null, star: node.star ?? null, starIds: [], stars: [], hoa: node.hoa ?? null, target: node.target ?? null },
        identities: [node.hoa], catalogCategory: 'tu_hoa', schoolBindingStatus: 'UNSPECIFIED_IN_PACKET', carrier: null,
        reasonCode: 'TU_HOA_SCHOOL_VARIANT', blocker: 'TU_HOA_BINDING_UNRESOLVED' };
}

export function transformedDependency(node, identity) {
    let transformed = null;
    if (node.starId && TU_HOA_STAR_IDS.has(node.starId)) {
        transformed = [node.starId];
    }
    if (node.star && TU_HOA_STAR_IDS.has(node.star)) {
        if (transformed) transformed.push(node.star);
        else transformed = [node.star];
    }
    const sIds = node.starIds;
    if (Array.isArray(sIds)) {
        for (let i = 0; i < sIds.length; i++) {
            const id = sIds[i];
            if (id && TU_HOA_STAR_IDS.has(id)) {
                if (transformed) transformed.push(id);
                else transformed = [id];
            }
        }
    }
    const stars = node.stars;
    if (Array.isArray(stars)) {
        for (let i = 0; i < stars.length; i++) {
            const id = stars[i];
            if (id && TU_HOA_STAR_IDS.has(id)) {
                if (transformed) transformed.push(id);
                else transformed = [id];
            }
        }
    }
    if (!transformed) return null;
    return { ...identity, originalOperand: { op: node.op, starId: node.starId ?? null, star: node.star ?? null,
        starIds: node.starIds ?? [], stars: node.stars ?? [] }, identities: transformed, catalogCategory: 'tu_hoa',
        schoolBindingStatus: 'UNSPECIFIED_IN_PACKET', carrier: null, reasonCode: 'TU_HOA_SCHOOL_VARIANT', blocker: 'TU_HOA_BINDING_UNRESOLVED' };
}
const pairLevelSuccessors = new Set(['P2:liem_trinh:phuc_duc:1', 'P2:liem_trinh:phuc_duc:3', 'P2:liem_trinh:phuc_duc:4']);
export function p2AlternativePlan(unit, raw, context) {
    const registry = [...context.p1Conventions.conventions, ...context.p2Conventions.conventions];
    const plan = raw.alternatives.map((alternative, ordinal) => {
        const convention = registry.find(c => c.id === alternative.convention);
        if (!convention) throw Error('UNKNOWN_CONVENTION');
        const sides = ['condition', 'exclusion'].filter(side => Object.hasOwn(alternative, side));
        const roots = raw.conventions.filter(c => c.id === alternative.convention && sides.includes(c.side)
            && (alternative.path === undefined || alternative.path === c.path));
        let scopes;
        if (sides.length === 2 && sides.every(side => roots.filter(c => c.side === side).length === 1)) scopes = roots;
        else if (sides.length === 1 && roots.length === 1) scopes = roots;
        // J2:797 successor explicitly supplies entry-level exclusion experiments for the other
        // three clauses. There is no original exclusion node to attach them to (P1 ATT-04 is stale).
        else if (pairLevelSuccessors.has(raw.unitId) && raw.locator.line === 797 && alternative.convention === 'EX-1'
            && sides.join() === 'exclusion' && raw.exclusion === null) scopes = [{ id: 'EX-1', side: 'exclusion', path: '$', binding: 'J2_797_SUCCESSOR_PAIR_LEVEL' }];
        const annotation = (node, side, path = '$') => {
            if (node === null) return null;
            const out = { ...node, evidence: unit.binding.sources.map(s => s.locator), origin: convention.origin,
                originRef: { unit: raw.unitId, side, path, alternativeOrdinal: ordinal }, conventions: [convention.id] };
            if (node.items) out.items = node.items.map((n, i) => annotation(n, side, `${path}.items[${i}]`));
            if (node.item) out.item = annotation(node.item, side, `${path}.item`);
            return out;
        };
        const trees = Object.fromEntries(['condition', 'exclusion'].map(side => [side,
            Object.hasOwn(alternative, side) ? annotation(alternative[side], side) : unit[side]]));
        return { id: convention.id, origin: convention.origin, alternative: alternative.alternative, alternativeOrdinal: ordinal,
            scopes: scopes ?? [], side: sides.length === 2 ? 'joint' : sides[0] ?? null, path: scopes?.length === 1 ? scopes[0].path : null,
            alternativeMissing: false, generated: (wave1Family(unit.unitId)||wave1R2Family(unit.unitId))&&convention.id==='SCH.BRIGHTNESS'
                ? {status:'UNCOMPUTABLE',variants:[],reason:'WAVE1_BRIGHTNESS_PROFILE_NOT_ADOPTED'}
                : wave2Family(unit.unitId)&&wave2Uncomputable(convention.id,alternative)
                ? {status:'UNCOMPUTABLE',variants:[],reason:wave2Uncomputable(convention.id,alternative)}
                : scopes ? { status: 'ADMISSIBLE', variants: [trees], reason: null }
                : { status: 'UNCOMPUTABLE', variants: [], reason: 'AMBIGUOUS_P2_ALTERNATIVE_BINDING' } };
    });
    // Missing experiments are disclosures, not executable alternatives or a decisive-set oracle.
    for (const description of new Set(raw.notComputable)) {
        const id = description.split(/[ /]/)[0], convention = registry.find(c => c.id === id);
        // Wave2 gap units also disclose predicate/attachment gaps that are not conventions. They stay
        // uncomputable disclosures and can never become an alternative or a decisive convention.
        if (!convention && wave2Family(unit.unitId)) {
            plan.push({ id, origin: 'UNREGISTERED_DISCLOSURE', alternative: description, alternativeOrdinal: null, scopes: [], side: null, path: null,
                alternativeMissing: true, generated: { status: 'UNCOMPUTABLE', variants: [], reason: 'WAVE2_NON_CONVENTION_DISCLOSURE' } });
            continue;
        }
        if (!convention) throw Error('UNKNOWN_CONVENTION');
        plan.push({ id, origin: convention.origin, alternative: description, alternativeOrdinal: null,
            scopes: raw.conventions.filter(c => c.id === id), side: null, path: null, alternativeMissing: true,
            generated: { status: 'UNCOMPUTABLE', variants: [], reason: 'P2_ALTERNATIVE_NOT_COMPUTABLE' } });
    }
    return plan;
}
