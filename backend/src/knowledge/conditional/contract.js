import { getStarById } from '../../engine/starCatalog.js';
import { getPalaceById } from '../../engine/palaceCatalog.js';
import { DIA_CHI } from '../../engine/constants.js';

export const CONDITION_VERSION = 'b3.internal-condition/1';
export const LIMITS = Object.freeze({ depth: 8, nodes: 64, children: 8, evidenceRefs: 8 });
const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
export const isId = v => typeof v === 'string' && ID.test(v);
const plain = v => v !== null && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v));

// Copy bounded JSON data without invoking getters, toJSON or inherited properties. Cycles fail closed.
export function copyData(value, { nodes = 4096, depth = 16 } = {}) {
    let count = 0;
    const seen = new Set();
    const copy = (v, level) => {
        if (++count > nodes || level > depth) throw new Error('data_limit');
        if (v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return v;
        if (typeof v === 'string' && v.length <= 4096) return v;
        if ((!plain(v) && !Array.isArray(v)) || seen.has(v)) throw new Error('invalid_data');
        seen.add(v);
        const out = Array.isArray(v) ? [] : {};
        const descriptors = Object.getOwnPropertyDescriptors(v);
        if (Reflect.ownKeys(v).some(k => typeof k !== 'string')) throw new Error('invalid_key');
        const keys = Object.keys(descriptors).filter(k => !(Array.isArray(v) && k === 'length'));
        if (Array.isArray(v) && (keys.length !== v.length || keys.some((k, i) => k !== String(i)))) throw new Error('invalid_array');
        for (const key of keys) {
            const d = descriptors[key];
            if (!d.enumerable || !Object.hasOwn(d, 'value') || ['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('invalid_property');
            out[key] = copy(d.value, level + 1);
        }
        seen.delete(v);
        return out;
    };
    return copy(value, 0);
}

export function exactKeys(value, expected) {
    return plain(value) && Object.keys(value).length === expected.length && expected.every(k => Object.hasOwn(value, k));
}
export function validProfile(p) {
    return exactKeys(p, ['sourceId', 'editionId', 'schoolId']) && isId(p.sourceId) && isId(p.editionId) && (p.schoolId === null || isId(p.schoolId));
}
export const sameProfile = (a, b) => validProfile(a) && validProfile(b) && ['sourceId', 'editionId', 'schoolId'].every(k => a[k] === b[k]);

/** Validate the entire tree before evaluation; never infer grammar or executable semantics from prose. */
export function validateInternalCondition(input) {
    try {
        const condition = copyData(input, { nodes: 1024, depth: 24 });
        if (!exactKeys(condition, ['schemaVersion', 'conditionId', 'profile', 'evidenceRefs', 'expression']) || condition.schemaVersion !== CONDITION_VERSION ||
            !isId(condition.conditionId) || !validProfile(condition.profile) || !Array.isArray(condition.evidenceRefs) || condition.evidenceRefs.length > LIMITS.evidenceRefs ||
            !condition.evidenceRefs.every(isId) || new Set(condition.evidenceRefs).size !== condition.evidenceRefs.length) throw new Error('shape');
        let nodes = 0;
        const unsupported = new Set();
        const visit = (e, depth) => {
            if (++nodes > LIMITS.nodes || depth > LIMITS.depth || !plain(e) || typeof e.op !== 'string') throw new Error('tree');
            if (['and', 'or'].includes(e.op)) {
                if (!exactKeys(e, ['op', 'items']) || !Array.isArray(e.items) || e.items.length < 1 || e.items.length > LIMITS.children) throw new Error('children');
                return { op: e.op, items: e.items.map(item => visit(item, depth + 1)) };
            }
            if (e.op === 'not') {
                if (!exactKeys(e, ['op', 'item'])) throw new Error('not');
                return { op: 'not', item: visit(e.item, depth + 1) };
            }
            if (e.op === 'unresolved') {
                if (!exactKeys(e, ['op', 'operand']) || !['brightness', 'tu_hoa', 'formation', 'r10', 'xian_gong'].includes(e.operand)) throw new Error('unresolved');
                unsupported.add(`UNRESOLVED_${e.operand.toUpperCase()}`);
                return null;
            }
            if (!['star_present', 'star_absent', 'same_palace', 'opposite', 'branch'].includes(e.op)) {
                if (!exactKeys(e, ['op']) || !isId(e.op)) throw new Error('operator');
                unsupported.add('UNKNOWN_OPERATOR'); return null;
            }
            const fields = ['op', 'target', e.op === 'branch' ? 'branchIds' : ['same_palace', 'opposite'].includes(e.op) ? 'starIds' : 'starId'];
            if (!exactKeys(e, fields) || getPalaceById(e.target)?.kind !== 'function') throw new Error('palace');
            if (e.op === 'branch') {
                if (!Array.isArray(e.branchIds) || !e.branchIds.length || e.branchIds.length > 12 || new Set(e.branchIds).size !== e.branchIds.length ||
                    !e.branchIds.every(id => Number.isInteger(id) && id >= 1 && id <= 12)) throw new Error('branch');
                return { op: 'branch', target: e.target, branches: e.branchIds.map(id => DIA_CHI[id]) };
            }
            const stars = ['same_palace', 'opposite'].includes(e.op) ? e.starIds : [e.starId];
            if (!Array.isArray(stars) || !stars.length || stars.length > 8 || new Set(stars).size !== stars.length || !stars.every(id => {
                const star = isId(id) ? getStarById(id) : null;
                // Tuần/Triệt use chart flags; ordinary-star predicates cannot represent them.
                return star !== null && star.category !== 'marker';
            })) throw new Error('star');
            const names = stars.map(id => getStarById(id).displayName);
            return ['same_palace', 'opposite'].includes(e.op) ? { op: e.op, target: e.target, stars: names } : { op: e.op, target: e.target, star: names[0] };
        };
        const expression = visit(condition.expression, 1);
        return { ok: true, condition, expression, unsupported: [...unsupported].sort() };
    } catch { return { ok: false, reasons: ['INVALID_CONDITION'] }; }
}
