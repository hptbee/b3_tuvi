// Data boundary for the private unified evidence V2 pipeline. Pure; imports only shared snapshot/hash helpers.
// Lives outside backend/src on purpose: nothing under backend/src or frontend/src may reference this module.
import {snapshotData} from '../../src/knowledge/semantics/plainSnapshot.js';
import {canonicalJson, sha256Hex} from '../../src/knowledge/stars/starContent.js';

export const UNIFIED_V2_LIMITS = Object.freeze({nodes: 524288, depth: 32, keys: 4096, string: 24000, bytes: 6 * 1024 * 1024});

export const fail = code => {throw Error(code);};
export const hash = value => sha256Hex(canonicalJson(value));
export const freeze = value => {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {Object.values(value).forEach(freeze); Object.freeze(value);}
    return value;
};
export const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
export const sortedUnique = rows => [...new Set(rows)].sort(compare);
export const exact = (x, keys) => !!x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join() === keys.slice().sort().join();

/**
 * Incremental UTF-8 byte accounting. A container is never stringified to learn it is too big:
 * every scalar and delimiter is added to a running total that fails as soon as the budget is crossed.
 */
export function withinBytes(value, limits = UNIFIED_V2_LIMITS, code = 'UNIFIED_V2_OUTPUT_LIMIT') {
    let bytes = 0;
    const add = n => {bytes += n; if (bytes > limits.bytes) fail(code);};
    const scalar = x => {
        if (typeof x === 'string' && x.length > limits.string) fail(code);
        add(Buffer.byteLength(JSON.stringify(x), 'utf8'));
    };
    const walk = (x, depth) => {
        if (x === null || typeof x !== 'object') {scalar(x); return;}
        if (depth > limits.depth) fail(code);
        add(2);
        const array = Array.isArray(x), keys = Object.keys(x);
        if (keys.length > limits.keys) fail(code);
        for (let i = 0; i < keys.length; i++) {
            if (i) add(1);
            if (!array) {scalar(keys[i]); add(1);}
            walk(x[keys[i]], depth + 1);
        }
    };
    walk(value, 0);
    return bytes;
}

/** Untrusted data: bounded descriptor-safe copy first, byte budget second; no caller getter is ever invoked. */
export function snapshot(raw, limits = UNIFIED_V2_LIMITS) {
    const copy = snapshotData(raw, limits);
    if (!copy.ok) fail('UNIFIED_V2_INVALID_DATA');
    withinBytes(copy.value, limits, 'UNIFIED_V2_INVALID_DATA');
    return copy.value;
}
