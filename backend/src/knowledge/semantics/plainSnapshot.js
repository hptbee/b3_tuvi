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
    if (v === null || typeof v !== 'object' || types.isProxy(v) || Array.isArray(v)) return false;
    try {
        const proto = Object.getPrototypeOf(v);
        return proto === Object.prototype || proto === null;
    } catch {
        return false;
    }
}

export function snapshotData(value, limits = {}) {
    let count = 0;
    let truncated = false;
    let nodes;
    let depth;
    let maxKeys;
    let maxString;
    let allowUndefined;
    let truncate;
    let path = null;
    const copy = (v, level) => {
        if (++count > nodes) throw new Error('limit');
        if (level > depth) { if (truncate) { truncated = true; return null; } throw new Error('limit'); }
        if (v === null) return v;
        const type = typeof v;
        if (type === 'boolean' || (type === 'number' && Number.isFinite(v))) return v;
        if (type === 'string') { if (v.length > maxString) throw new Error('limit'); return v; }
        if (v === undefined && allowUndefined) return v;
        if (type !== 'object' || types.isProxy(v)) throw new Error('invalid');
        if (path !== null && path.has(v)) { truncated = true; return null; }
        const isArr = Array.isArray(v);
        // Non-null object and non-Proxy are already established above.
        const proto = Object.getPrototypeOf(v);
        if (isArr ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) throw new Error('invalid');
        if (isArr && v.length > maxKeys) throw new Error('limit');
        const own = Reflect.ownKeys(v);
        const n = own.length;
        if (n > maxKeys + 1) throw new Error('limit');
        for (let i = 0; i < n; i++) if (typeof own[i] !== 'string') throw new Error('symbol');
        if (path !== null) path.add(v);
        let out;
        if (isArr) {
            // A dense array's own keys are exactly '0'..'len-1' followed by 'length'; anything else (holes, extra properties) is sparse.
            const len = v.length;
            if (n !== len + 1 || own[len] !== 'length') throw new Error('sparse');
            out = [];
            for (let i = 0; i < len; i++) {
                const d = Object.getOwnPropertyDescriptor(v, own[i]);
                if (!d.enumerable || !Object.hasOwn(d, 'value')) throw new Error('property');
                out[i] = copy(d.value, level + 1);
            }
        } else {
            out = {};
            for (let i = 0; i < n; i++) {
                const key = own[i];
                const d = Object.getOwnPropertyDescriptor(v, key);
                if (!d.enumerable || !Object.hasOwn(d, 'value') || FORBIDDEN_KEYS.has(key)) throw new Error('property');
                out[key] = copy(d.value, level + 1);
            }
        }
        if (path !== null) path.delete(v);
        return out;
    };
    try {
        if (limits !== undefined && limits !== null && (typeof limits !== 'object' || types.isProxy(limits))) throw new Error('invalid');
        ({ nodes, depth, keys: maxKeys, string: maxString, allowUndefined, truncate } = { ...SNAPSHOT_DEFAULTS, ...(limits ?? {}) });
        // Cycle tracking is only needed to report a cycle as `truncated`. Without `truncate` a cycle can never succeed anyway: it is
        // walked until `depth` (or `nodes`) is exceeded, which fails the copy exactly as the cycle check did.
        path = truncate ? new Set() : null;
        const out = copy(value, 0);
        return { ok: true, value: out, truncated };
    } catch {
        return { ok: false, value: undefined, truncated: false };
    }
}

/**
 * Own data property of `holder` without invoking an accessor or a Proxy trap.
 * Returns { found, data, value }: `found` = an own property exists, `data` = it is a plain data property.
 */
export function ownData(holder, key) {
    if (holder === null || (typeof holder !== 'object' && typeof holder !== 'function') || types.isProxy(holder)) return { found: false, data: false, value: undefined };
    try {
        const d = Object.getOwnPropertyDescriptor(holder, key);
        if (!d) return { found: false, data: false, value: undefined };
        return Object.hasOwn(d, 'value') ? { found: true, data: true, value: d.value } : { found: true, data: false, value: undefined };
    } catch {
        return { found: false, data: false, value: undefined };
    }
}
