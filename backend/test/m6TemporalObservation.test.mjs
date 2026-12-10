import test from 'node:test';
import assert from 'node:assert/strict';
import { buildM6EvidenceBridge, buildM6EvidenceBridgeSync, verifyM6EnvelopeIsolation } from '../private/integrationHub/m6EvidenceBridge.js';
import { evaluateMultiPlatePhiTinhInteractions, PHI_TINH_MODES } from '../private/phiTinh/index.js';
import { createHash } from 'node:crypto';

const birth = Object.freeze({ day: 28, month: 3, year: 1970, hour: 14, gender: 1 });
const viewDate = Object.freeze({ day: 15, month: 6, year: 2029 });
const options = { multiPlateObservation: { viewDate } };
const canonicalSortedKeys = (v) => {
    const rawKeys = Object.keys(v);
    let idxEnd = 0;
    while (idxEnd < rawKeys.length) {
        const k = rawKeys[idxEnd];
        const n = k >>> 0;
        if (String(n) === k && n !== 0xffffffff) idxEnd += 1;
        else break;
    }
    if (idxEnd === 0) return rawKeys.sort();
    if (idxEnd === rawKeys.length) return rawKeys;
    return [...rawKeys.slice(0, idxEnd), ...rawKeys.slice(idxEnd).sort()];
};

// DAG-memoized streaming canonical SHA-256 avoids unfolding shared synthesis subtrees into ~198 MB JSON.
const digest = (root) => {
    const refCounts = new Map();
    const countRefs = (v) => {
        if (v === null || typeof v !== 'object') return;
        const prev = refCounts.get(v) ?? 0;
        refCounts.set(v, prev + 1);
        if (prev > 0) return;
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) countRefs(v[i]);
        } else {
            const keys = Object.keys(v);
            for (let i = 0; i < keys.length; i += 1) countRefs(v[keys[i]]);
        }
    };
    countRefs(root);

    const sharedChunksCache = new Map();
    const serializeToChunks = (obj) => {
        const parts = [];
        let chunk = '';
        const push = (s) => {
            chunk += s;
            if (chunk.length >= 16384) {
                parts.push(Buffer.from(chunk, 'utf8'));
                chunk = '';
            }
        };
        const emit = (v) => {
            if (v === null) { push('null'); return; }
            const t = typeof v;
            if (t === 'string') { push(JSON.stringify(v)); return; }
            if (t === 'number') { push(Number.isFinite(v) ? String(v) : 'null'); return; }
            if (t === 'boolean') { push(v ? 'true' : 'false'); return; }
            if (t !== 'object') return;
            if (v !== obj && refCounts.get(v) > 1) {
                let cached = sharedChunksCache.get(v);
                if (!cached) {
                    cached = serializeToChunks(v);
                    sharedChunksCache.set(v, cached);
                }
                if (chunk.length > 0) {
                    parts.push(Buffer.from(chunk, 'utf8'));
                    chunk = '';
                }
                parts.push(cached);
                return;
            }
            if (Array.isArray(v)) {
                push('[');
                for (let i = 0; i < v.length; i += 1) {
                    if (i > 0) push(',');
                    const el = v[i];
                    if (el === undefined || typeof el === 'function' || typeof el === 'symbol') push('null');
                    else emit(el);
                }
                push(']');
                return;
            }
            const keys = canonicalSortedKeys(v);
            push('{');
            let first = true;
            for (let i = 0; i < keys.length; i += 1) {
                const k = keys[i];
                const prop = v[k];
                if (prop === undefined || typeof prop === 'function' || typeof prop === 'symbol') continue;
                if (!first) push(',');
                first = false;
                push(`${JSON.stringify(k)}:`);
                emit(prop);
            }
            push('}');
        };
        emit(obj);
        if (chunk.length > 0) parts.push(Buffer.from(chunk, 'utf8'));
        return parts;
    };

    const hash = createHash('sha256');
    const feedChunks = (node) => {
        for (let i = 0; i < node.length; i += 1) {
            const item = node[i];
            if (Buffer.isBuffer(item)) hash.update(item);
            else feedChunks(item);
        }
    };
    let buf = '';
    const flushBuf = () => {
        if (buf.length > 0) {
            hash.update(buf, 'utf8');
            buf = '';
        }
    };
    const flush = (chunk) => {
        buf += chunk;
        if (buf.length >= 16384) {
            hash.update(buf, 'utf8');
            buf = '';
        }
    };
    const write = (v) => {
        if (v === null) { flush('null'); return; }
        const t = typeof v;
        if (t === 'string') { flush(JSON.stringify(v)); return; }
        if (t === 'number') { flush(Number.isFinite(v) ? String(v) : 'null'); return; }
        if (t === 'boolean') { flush(v ? 'true' : 'false'); return; }
        if (t !== 'object') return;
        if (v !== root && refCounts.get(v) > 1) {
            let cached = sharedChunksCache.get(v);
            if (!cached) {
                cached = serializeToChunks(v);
                sharedChunksCache.set(v, cached);
            }
            flushBuf();
            feedChunks(cached);
            return;
        }
        if (Array.isArray(v)) {
            flush('[');
            for (let i = 0; i < v.length; i += 1) {
                if (i > 0) flush(',');
                const el = v[i];
                if (el === undefined || typeof el === 'function' || typeof el === 'symbol') flush('null');
                else write(el);
            }
            flush(']');
            return;
        }
        const keys = canonicalSortedKeys(v);
        flush('{');
        let first = true;
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            const prop = v[k];
            if (prop === undefined || typeof prop === 'function' || typeof prop === 'symbol') continue;
            if (!first) flush(',');
            first = false;
            flush(`${JSON.stringify(k)}:`);
            write(prop);
        }
        flush('}');
    };
    write(root);
    flushBuf();
    return hash.digest('hex');
};

test('opt-in M6 observation stays experimental, hash-bound and equivalent across sync and async', async () => {
    let baseline = buildM6EvidenceBridgeSync(birth);
    {
        const baselineExplicit = buildM6EvidenceBridgeSync(birth, {});
        assert.deepEqual(baseline, baselineExplicit);
    }
    assert.equal(Object.hasOwn(baseline.experimentalStructuralEnvelope.phiTinh, 'multiPlateObservation'), false);
    let getterInvocations = 0;
    const hostileInput = { get ok() { getterInvocations += 1; throw new Error('must not execute'); } };
    for (const input of [hostileInput, new Proxy({ ok: true }, { get() { throw new Error('must not execute'); } })]) {
        for (const blocked of [buildM6EvidenceBridgeSync(birth, { releasedSynthesis: input }), await buildM6EvidenceBridge(birth, { releasedSynthesis: input })]) {
            assert.equal(blocked.ok, false);
            assert.equal(blocked.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
        }
    }
    for (const input of [hostileInput, new Proxy({ ok: true }, { get() { throw new Error('must not execute'); } })]) {
        const invalidBirth = { ...birth, day: 99 };
        for (const blocked of [buildM6EvidenceBridgeSync(invalidBirth, { releasedSynthesis: input }), await buildM6EvidenceBridge(invalidBirth, { releasedSynthesis: input })]) {
            assert.equal(blocked.ok, false);
            assert.equal(blocked.reasonCode, 'INVALID_CHART_INPUT');
        }
    }
    assert.equal(getterInvocations, 0);
    {
        const poisoned = structuredClone(baseline.releasedEditorialEnvelope.releasedSynthesis);
        poisoned.palaces[0].multiPlateObservation = { marker: 'untrusted-marker' };
        for (const blocked of [buildM6EvidenceBridgeSync(birth, { releasedSynthesis: poisoned }), await buildM6EvidenceBridge(birth, { releasedSynthesis: poisoned })]) {
            assert.equal(blocked.ok, false);
            assert.equal(blocked.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
            assert.equal(JSON.stringify(blocked).includes('untrusted-marker'), false);
        }
    }
    const sync = buildM6EvidenceBridgeSync(birth, options);
    {
        const asyncResult = await buildM6EvidenceBridge(birth, options);
        assert.deepEqual(asyncResult, sync);
    }
    assert.deepEqual(sync.releasedEditorialEnvelope, baseline.releasedEditorialEnvelope);
    assert.deepEqual(sync.linkageDimensions, baseline.linkageDimensions);
    baseline = null;
    assert.equal(sync.d7Adopted, false);
    assert.equal(sync.envelopeIsolation.valid, true);
    const observation = sync.experimentalStructuralEnvelope.phiTinh.multiPlateObservation;
    const { numericScore: _score, ...direct } = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate });
    assert.deepEqual(observation.diagnostic, direct);
    assert.equal(observation.publication, 'WITHHELD');
    assert.equal(observation.interpretationAllowed, false);
    assert.equal(observation.publicExposure, false);
    assert.equal(observation.diagnostic.winner, null);
    assert.equal(observation.diagnostic.netting, false);
    assert.equal(Object.hasOwn(observation.diagnostic, 'numericScore'), false);
    for (const id of ['NAM_PHAI', 'TRUNG_CHAU']) assert.equal(direct.crossSchoolComparison.bySchool[id].graphMode, PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX);
    for (const id of ['BAC_PHAI', 'KHAM_THIEN']) assert.equal(direct.crossSchoolComparison.bySchool[id].graphMode, PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET);
    const { envelopeDigest, ...envelopeCore } = sync.experimentalStructuralEnvelope;
    assert.equal(envelopeDigest, digest(envelopeCore));
    const { bridgeDigest, ...bridgeCore } = sync;
    assert.equal(bridgeDigest, digest(bridgeCore));
    {
        const tampered = structuredClone(sync);
        tampered.experimentalStructuralEnvelope.phiTinh.multiPlateObservation.diagnostic.publicExposure = true;
        assert.equal(verifyM6EnvelopeIsolation(tampered).valid, false);
    }
    for (const [key, value] of [['score', 10], ['proseAllowed', true], ['sourceAuthentication', 'AUTHENTICATED'], ['rights', 'CLEARED'], ['winner', 'NAM_PHAI']]) {
        const bad = structuredClone(sync);
        bad.experimentalStructuralEnvelope.phiTinh.multiPlateObservation.diagnostic.plates.natal[key] = value;
        assert.equal(verifyM6EnvelopeIsolation(bad).valid, false, key);
    }
    {
        const leaked = structuredClone(sync);
        leaked.releasedEditorialEnvelope.releasedSynthesis.palaces[0].multiPlateObservation = { leaked: true };
        assert.ok(verifyM6EnvelopeIsolation(leaked).violations.includes('MULTI_PLATE_OBSERVATION_LEAKED_INTO_RELEASED_SYNTHESIS'));
    }
    {
        const deep = structuredClone(sync);
        let cursor = deep.releasedEditorialEnvelope.releasedSynthesis.palaces[0];
        for (let i = 0; i < 80; i += 1) { cursor.nested = {}; cursor = cursor.nested; }
        assert.equal(verifyM6EnvelopeIsolation(deep).valid, false);
    }
    {
        const hostile = structuredClone(sync);
        hostile.releasedEditorialEnvelope.releasedSynthesis.palaces[0].nested = new Proxy({}, {});
        assert.equal(verifyM6EnvelopeIsolation(hostile).valid, false);
    }
});

test('invalid and unresolved dates do not create a settled multi-plate observation', () => {
    const bad = [null, {}, { viewDate: { day: 1, month: 1 } }, { viewDate: { day: 1, month: 1, year: 2029 }, authority: true }];
    for (const value of bad) assert.equal(buildM6EvidenceBridgeSync(birth, { multiPlateObservation: value }).reasonCode, 'INVALID_OPTIONS');
    const getter = { get viewDate() { throw new Error('must not run'); } };
    assert.equal(buildM6EvidenceBridgeSync(birth, { multiPlateObservation: getter }).reasonCode, 'INVALID_OPTIONS');
    assert.equal(buildM6EvidenceBridgeSync(birth, { multiPlateObservation: new Proxy({ viewDate }, {}) }).reasonCode, 'INVALID_OPTIONS');
    for (const date of [{ day: 15, month: 6, year: 1969 }, { day: 1, month: 2, year: 2117 }]) {
        const r = buildM6EvidenceBridgeSync(birth, { multiPlateObservation: { viewDate: date } });
        const d = r.experimentalStructuralEnvelope.phiTinh.multiPlateObservation.diagnostic;
        assert.equal(d.ok, false);
        assert.equal(r.status, 'PARTIAL_GATED');
        assert.equal(r.reasonCode, d.reasonCode);
        assert.equal(r.envelopeIsolation.valid, true);
        assert.equal(r.d7Adopted, false);
    }
});
