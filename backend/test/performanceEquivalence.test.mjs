// Performance work (docs/engineering/quality/PERFORMANCE_OPTIMIZATION_2026-11.md): byte-equivalence of optimised primitives.
// REFERENCE_SNAPSHOT below is the pre-optimisation snapshotData implementation, copied verbatim. The optimised helper must
// return an identical { ok, value, truncated } for every accepted, rejected, truncated and adversarial input. Synthetic data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual, types } from 'node:util';
import { snapshotData, SNAPSHOT_DEFAULTS } from '../src/knowledge/semantics/plainSnapshot.js';
import { reviewedDigest } from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function isPlainRecord(v) {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || types.isProxy(v)) return false;
    const proto = Object.getPrototypeOf(v);
    return proto === Object.prototype || proto === null;
}
function REFERENCE_SNAPSHOT(value, limits = {}) {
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

// Same result in every observable respect: ok, truncated, deep-strict structure, and serialised key order.
const same = (input, limits, label) => {
    const a = REFERENCE_SNAPSHOT(input, limits), b = snapshotData(input, limits);
    assert.equal(b.ok, a.ok, `${label}: ok`);
    assert.equal(b.truncated, a.truncated, `${label}: truncated`);
    assert.ok(isDeepStrictEqual(b.value, a.value), `${label}: value`);
    assert.equal(JSON.stringify(b.value), JSON.stringify(a.value), `${label}: key order`);
    return b;
};

// Deterministic generator (no Math.random) so a failure is reproducible.
let seed = 0x9e3779b9;
const rnd = (n) => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed % n; };
const KEYS = ['a', 'b', 'c', 'op', '0', '1', '10', '2', 'z', 'x y', '', 'key-1', 'Ünï', 'length'];
function gen(depth) {
    const t = rnd(depth <= 0 ? 6 : 11);
    switch (t) {
        case 0: return null;
        case 1: return rnd(2) === 0;
        case 2: return rnd(1000) - 500;
        case 3: return ['', 'x', 'tu_vi', 'long'.repeat(rnd(5))][rnd(4)];
        case 4: return rnd(2) ? 1.5 : -0;
        case 5: return [undefined, NaN, Infinity, 10n, () => 1, Symbol('s')][rnd(6)];
        case 6: case 7: case 8: { const o = {}; for (let i = rnd(6); i > 0; i--) o[KEYS[rnd(KEYS.length)]] = gen(depth - 1); return o; }
        case 9: return Array.from({ length: rnd(6) }, () => gen(depth - 1));
        default: { const o = Object.create(null); for (let i = rnd(4); i > 0; i--) o[KEYS[rnd(KEYS.length)]] = gen(depth - 1); return o; }
    }
}
const LIMIT_SETS = [{}, { nodes: 40, depth: 4 }, { nodes: 12, depth: 2, keys: 3 }, { allowUndefined: true }, { truncate: true, depth: 3 }, { string: 3 },
    { nodes: 262144, depth: 64, keys: 8192, string: 24000 }, { truncate: true, allowUndefined: true, depth: 2, keys: 4 }];

test('snapshotData equals the pre-optimisation reference on 6000 generated inputs under 8 limit sets', () => {
    for (let i = 0; i < 6000; i++) {
        const input = gen(1 + rnd(5));
        for (const [j, limits] of LIMIT_SETS.entries()) same(input, limits, `fuzz#${i}/limits#${j}`);
    }
});

test('snapshotData equals the reference on structural adversaries', () => {
    const cases = {};
    const accessor = {}; Object.defineProperty(accessor, 'a', { get() { throw new Error('getter must not run'); }, enumerable: true });
    const hidden = {}; Object.defineProperty(hidden, 'a', { value: 1, enumerable: false });
    const symbolKey = { a: 1, [Symbol('s')]: 2 };
    const sparse = [1, , 3]; // eslint-disable-line no-sparse-arrays
    const extraProp = [1, 2]; extraProp.extra = 1;
    const sparseCompensated = [1, , 3]; sparseCompensated.x = 1;
    const subclass = new (class extends Array {})(); subclass.push(1);
    const protoArr = [1]; Object.setPrototypeOf(protoArr, null);
    const cyc = { a: {} }; cyc.a.back = cyc;
    const cycArr = []; cycArr.push(cycArr);
    const shared = { v: 1 };
    const dag = { l: shared, r: [shared, shared] };
    const frozen = Object.freeze({ a: Object.freeze([1, 2, Object.freeze({ b: 3 })]) });
    const accessorArr = [1]; Object.defineProperty(accessorArr, 1, { get() { return 2; }, enumerable: true });
    const nonEnumArr = [1, 2]; Object.defineProperty(nonEnumArr, 0, { value: 1, enumerable: false });
    const holeyLength = new Array(3);
    Object.assign(cases, {
        accessor, hidden, symbolKey, sparse, extraProp, sparseCompensated, subclass, protoArr, cyc, cycArr, dag, frozen, accessorArr, nonEnumArr, holeyLength,
        proxy: new Proxy({ a: 1 }, {}), proxyArr: new Proxy([1], {}), proxyNested: { a: new Proxy({}, {}) },
        date: new Date(0), map: new Map(), set: new Set(), fn: () => 1, regexp: /x/, classInst: new (class X { constructor() { this.a = 1; } })(),
        inherited: Object.create({ inherited: 1 }), nullProto: Object.assign(Object.create(null), { a: [1, { b: null }] }),
        protoKey: JSON.parse('{"__proto__":{"x":1}}'), ctorKey: JSON.parse('{"constructor":1}'), protoNested: JSON.parse('{"a":[{"prototype":1}]}'),
        emptyObj: {}, emptyArr: [], nested: { a: [[], {}, [[]]] }, intKeys: { 2: 'b', 1: 'a', x: 'c', 0: 'z' }, bigArr: new Array(5000).fill(1), hugeLen: new Array(1e9),
        undefElem: [undefined], undefProp: { a: undefined }, nan: [NaN], inf: { a: Infinity }, negZero: [-0], str: 'x'.repeat(100), longStr: 'x'.repeat(2e6),
    });
    for (const [name, input] of Object.entries(cases)) for (const [j, limits] of LIMIT_SETS.entries()) same(input, limits, `${name}/limits#${j}`);
    for (const v of [null, true, 0, 'x', undefined, NaN, 10n, Symbol('s'), () => 1]) for (const limits of LIMIT_SETS) same(v, limits, `primitive ${String(typeof v)}`);
});

test('snapshotData equals the reference at the node, key, depth and string limits (both sides of each boundary)', () => {
    const nest = (n) => { let v = null; for (let i = 0; i < n; i++) v = { v }; return v; };
    const nestArr = (n) => { let v = null; for (let i = 0; i < n; i++) v = [v]; return v; };
    for (const n of [1, 2, 31, 32, 33, 34, 70, 100000]) for (const truncate of [false, true]) { same(nest(n), { truncate }, `nest${n}`); same(nestArr(n), { truncate }, `nestArr${n}`); }
    for (const n of [4094, 4095, 4096, 4097]) { same(Object.fromEntries(Array.from({ length: n }, (_, i) => [`k${i}`, 1])), {}, `keys${n}`); same(new Array(n).fill(0), {}, `arr${n}`); }
    for (const n of [8191, 8192, 8193]) same(Array.from({ length: n }, () => 0), { nodes: 8192, keys: 9000 }, `nodes${n}`);
    for (const n of [(1 << 20) - 1, 1 << 20, (1 << 20) + 1]) same('y'.repeat(n), {}, `str${n}`);
});

test('snapshotData equals the reference on real repository data (copy identity, no shared references with the input)', () => {
    const files = ['reviewed-registry-pins.v1.json', 'p2-registry-pins.v1.json', 'wave1-registry-pins.v1.json', 'wave2-registry-pins.v1.json'];
    for (const name of files) {
        const input = JSON.parse(readFileSync(new URL(`../src/knowledge/semantics/interpretationV3/${name}`, import.meta.url), 'utf8'));
        const limits = { nodes: 262144, depth: 64, keys: 8192, string: 24000 };
        const result = same(input, limits, name);
        assert.equal(result.ok, true, name);
        assert.notEqual(result.value, input, `${name}: must be a copy`);
        const walk = (a, b) => { if (a && typeof a === 'object') { assert.notEqual(a, b); for (const k of Object.keys(a)) walk(a[k], b[k]); } };
        walk(result.value, input);
        assert.equal(createHash('sha256').update(JSON.stringify(result.value)).digest('hex'), createHash('sha256').update(JSON.stringify(input)).digest('hex'), name);
    }
});

test('snapshotData never invokes a caller getter, toJSON or Proxy trap', () => {
    let calls = 0;
    const trap = new Proxy({}, { get() { calls++; return 1; }, getPrototypeOf() { calls++; return Object.prototype; }, ownKeys() { calls++; return []; } });
    const getter = {}; Object.defineProperty(getter, 'a', { get() { calls++; return 1; }, enumerable: true });
    const toJSON = { toJSON() { calls++; return 1; } };
    for (const input of [trap, getter, { nested: getter }, [getter], { nested: trap }]) assert.equal(snapshotData(input).ok, false);
    assert.equal(snapshotData(toJSON).ok, false);
    assert.equal(calls, 0);
});

test('snapshotData still rejects accessors and non-enumerables when Object.prototype is polluted with value/get/enumerable', () => {
    const accessor = {}; Object.defineProperty(accessor, 'a', { get() { return 1; }, enumerable: true });
    const accessorArr = [0]; Object.defineProperty(accessorArr, 0, { get() { return 1; }, enumerable: true });
    const hidden = {}; Object.defineProperty(hidden, 'a', { value: 1, enumerable: false });
    try {
        Object.prototype.value = 'POLLUTED'; Object.prototype.enumerable = true;
        for (const input of [accessor, accessorArr, hidden, { n: accessor }]) {
            const r = REFERENCE_SNAPSHOT(input); assert.deepEqual(snapshotData(input), r); assert.equal(r.ok, false);
        }
    } finally { delete Object.prototype.value; delete Object.prototype.enumerable; }
});

test('snapshotData equals the reference on a wide cyclic object without truncate (fails, bounded by nodes)', () => {
    const o = Object.fromEntries(Array.from({ length: 4000 }, (_, i) => [`k${i}`, 1])); o.z = o;
    const limits = { nodes: 262144, depth: 64, keys: 8192, string: 24000 };
    same(o, limits, 'wide cycle'); same(o, { ...limits, truncate: true }, 'wide cycle truncate');
});

test('reviewedDigest keeps array species/subclass and inherited-key semantics', () => {
    class Foo extends Array { toJSON() { return 'x'; } }
    const species = [1, 2]; species.constructor = { [Symbol.species]: function () { return { toJSON() { return 'S'; } }; } };
    for (const v of [Foo.from([1, 2]), species, { constructor: 1, toString: 2, a: 1 }, { valueOf: { constructor: 3 } }]) assert.equal(reviewedDigest(v), REFERENCE_DIGEST(v));
    // Linear in depth even when every level carries a key that exists on Object.prototype (no restart/re-visit of children).
    let deep = 1; for (let i = 0; i < 200; i++) deep = { a: deep, toString: 1 };
    const started = performance.now();
    assert.equal(reviewedDigest(deep), REFERENCE_DIGEST(deep));
    assert.ok(performance.now() - started < 2000);
    let reads = 0; const getterObj = { constructor: 1 }; Object.defineProperty(getterObj, 'a', { get() { reads++; return 1; }, enumerable: true });
    reviewedDigest(getterObj); assert.equal(reads, 1);
    try {
        Object.prototype.polluted = 1;
        const v = { polluted: 2, b: 1 }; assert.equal(reviewedDigest(v), REFERENCE_DIGEST(v));
    } finally { delete Object.prototype.polluted; }
});

// ---- reviewedDigest: the canonical-order rewrite must hash identically to the former Object.fromEntries construction.
const REFERENCE_DIGEST = (value) => {
    const ordered = x => Array.isArray(x) ? x.map(ordered) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, ordered(x[k])])) : x;
    return createHash('sha256').update(JSON.stringify(ordered(value))).digest('hex');
};
test('reviewedDigest equals the pre-optimisation digest on generated and adversarial values and on repository JSON', () => {
    seed = 0x1234567;
    const outcome = (f, v) => { try { return f(v); } catch (e) { return `THROWS:${e.constructor.name}`; } };
    for (let i = 0; i < 4000; i++) {
        const v = gen(1 + rnd(5));
        assert.equal(outcome(reviewedDigest, v), outcome(REFERENCE_DIGEST, v), `fuzz#${i}`);
    }
    const sparse = [1, , 3]; // eslint-disable-line no-sparse-arrays
    const extra = [1, 2]; extra.k = 1;
    const withToJSON = { b: 1, a: { toJSON() { return 'x'; } }, c: [undefined, () => 1, Symbol('s')] };
    for (const v of [JSON.parse('{"__proto__":{"x":1},"a":2}'), JSON.parse('{"b":{"__proto__":[1]},"a":1}'), sparse, extra, withToJSON, undefined, null, 'x', 5, [], {},
        { 10: 1, 2: 2, a: 3, '': 4 }, Object.assign(Object.create(null), { z: 1, a: 2 }), new Date(0), [new Map(), new Set()]]) {
        assert.equal(outcome(reviewedDigest, v), outcome(REFERENCE_DIGEST, v));
    }
    for (const name of ['reviewed-registry-pins.v1.json', 'p2-registry-pins.v1.json', 'wave1-registry-pins.v1.json', 'wave2-registry-pins.v1.json']) {
        const input = JSON.parse(readFileSync(new URL(`../src/knowledge/semantics/interpretationV3/${name}`, import.meta.url), 'utf8'));
        assert.equal(reviewedDigest(input), REFERENCE_DIGEST(input), name);
    }
});
