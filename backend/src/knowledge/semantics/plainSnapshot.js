// Bounded, descriptor-safe plain-data snapshot shared by the semantic diagnostics modules
// (docs/engineering/semantic-engine/I_HARDENING_V2.md). Pure; imports no project code.
//
// A caller-supplied object is never read property-by-property: it is copied once, under node, depth,
// key and string limits, and everything after that reads only the copy. The copy accepts null,
// booleans, finite numbers, strings, plain objects (Object.prototype or null prototype) and dense
// Array.prototype arrays whose own properties are enumerable data properties. It rejects accessors,
// Proxies, symbols, sparse arrays (holes), cycles, class instances, prototype-pollution keys and
// anything over a limit. It never invokes a caller getter, Proxy trap or toJSON and
// never throws: it returns { ok, value }. The walk recurses only to `depth` (<= a few dozen frames),
// and the limits are checked before a container's keys are enumerated, so input size cannot exhaust
// the stack or the heap.
import { types } from 'node:util';

// `truncate: true` (profiles only): a cycle or a subtree deeper than `depth` is replaced by null and reported as
// `truncated`, instead of failing the whole copy. The brightness lookup uses it to keep its documented behaviour
// for unhashable data (an approval over such a profile is never current) while still never reading it unbounded.
// Accessors, Proxies, holes and every other violation still fail the copy.
export const SNAPSHOT_DEFAULTS = Object.freeze({ nodes: 8192, depth: 32, keys: 4096, string: 1 << 20, allowUndefined: false, truncate: false });
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isPlainRecord(v) {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || types.isProxy(v)) return false;
    const proto = Object.getPrototypeOf(v);
    return proto === Object.prototype || proto === null;
}

export function snapshotData(value, limits = {}) {
    const { nodes, depth, keys: maxKeys, string: maxString, allowUndefined, truncate } = { ...SNAPSHOT_DEFAULTS, ...limits };
    let count = 0;
    let truncated = false;
    const path = new Set();
    const copy = (v, level) => {
        if (++count > nodes) throw new Error('limit');
        if (level > depth) { if (truncate) { truncated = true; return null; } throw new Error('limit'); }
        if (v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return v;
        if (typeof v === 'string') { if (v.length > maxString) throw new Error('limit'); return v; }
        if (v === undefined && allowUndefined) return v;
        if (typeof v !== 'object' || types.isProxy(v)) throw new Error('invalid');
        if (path.has(v)) { if (truncate) { truncated = true; return null; } throw new Error('invalid'); }
        const isArr = Array.isArray(v);
        if (isArr ? Object.getPrototypeOf(v) !== Array.prototype : !isPlainRecord(v)) throw new Error('invalid');
        if (isArr && v.length > maxKeys) throw new Error('limit');
        const own = Reflect.ownKeys(v);
        if (own.length > maxKeys + 1) throw new Error('limit');
        if (own.some((k) => typeof k !== 'string')) throw new Error('symbol');
        path.add(v);
        const descriptors = Object.getOwnPropertyDescriptors(v);
        const names = Object.keys(descriptors).filter((k) => !(isArr && k === 'length'));
        if (isArr && (names.length !== v.length || names.some((k, i) => k !== String(i)))) throw new Error('sparse');
        const out = isArr ? [] : {};
        for (const key of names) {
            const d = descriptors[key];
            if (!d.enumerable || !Object.hasOwn(d, 'value') || FORBIDDEN_KEYS.has(key)) throw new Error('property');
            out[key] = copy(d.value, level + 1);
        }
        path.delete(v);
        return out;
    };
    try { const out = copy(value, 0); return { ok: true, value: out, truncated }; } catch { return { ok: false, value: undefined, truncated: false }; }
}

/**
 * Own data property of `holder` without invoking an accessor or a Proxy trap.
 * Returns { found, data, value }: `found` = an own property exists, `data` = it is a plain data property.
 */
export function ownData(holder, key) {
    if (holder === null || (typeof holder !== 'object' && typeof holder !== 'function') || types.isProxy(holder)) return { found: false, data: false, value: undefined };
    const d = Object.getOwnPropertyDescriptor(holder, key);
    if (!d) return { found: false, data: false, value: undefined };
    return Object.hasOwn(d, 'value') ? { found: true, data: true, value: d.value } : { found: true, data: false, value: undefined };
}
