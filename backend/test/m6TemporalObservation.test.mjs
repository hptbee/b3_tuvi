import test from 'node:test';
import assert from 'node:assert/strict';
import { buildM6EvidenceBridge, buildM6EvidenceBridgeSync, verifyM6EnvelopeIsolation } from '../private/integrationHub/m6EvidenceBridge.js';
import { evaluateMultiPlatePhiTinhInteractions, PHI_TINH_MODES } from '../private/phiTinh/index.js';
import { createHash } from 'node:crypto';

const birth = Object.freeze({ day: 28, month: 3, year: 1970, hour: 14, gender: 1 });
const viewDate = Object.freeze({ day: 15, month: 6, year: 2029 });
const options = { multiPlateObservation: { viewDate } };
const canonical = (x) => x && typeof x === 'object' ? Array.isArray(x) ? x.map(canonical) : Object.fromEntries(Object.keys(x).sort().map((k) => [k, canonical(x[k])])) : x;
const digest = (x) => createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');

test('opt-in M6 observation stays experimental, hash-bound and equivalent across sync and async', async () => {
    const baseline = buildM6EvidenceBridgeSync(birth);
    const baselineExplicit = buildM6EvidenceBridgeSync(birth, {});
    assert.deepEqual(baseline, baselineExplicit);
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
    const poisoned = structuredClone(baseline.releasedEditorialEnvelope.releasedSynthesis);
    poisoned.palaces[0].multiPlateObservation = { marker: 'untrusted-marker' };
    for (const blocked of [buildM6EvidenceBridgeSync(birth, { releasedSynthesis: poisoned }), await buildM6EvidenceBridge(birth, { releasedSynthesis: poisoned })]) {
        assert.equal(blocked.ok, false);
        assert.equal(blocked.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
        assert.equal(JSON.stringify(blocked).includes('untrusted-marker'), false);
    }
    const sync = buildM6EvidenceBridgeSync(birth, options);
    const asyncResult = await buildM6EvidenceBridge(birth, options);
    assert.deepEqual(asyncResult, sync);
    assert.deepEqual(sync.releasedEditorialEnvelope, baseline.releasedEditorialEnvelope);
    assert.deepEqual(sync.linkageDimensions, baseline.linkageDimensions);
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
    const tampered = structuredClone(sync);
    tampered.experimentalStructuralEnvelope.phiTinh.multiPlateObservation.diagnostic.publicExposure = true;
    assert.equal(verifyM6EnvelopeIsolation(tampered).valid, false);
    for (const [key, value] of [['score', 10], ['proseAllowed', true], ['sourceAuthentication', 'AUTHENTICATED'], ['rights', 'CLEARED'], ['winner', 'NAM_PHAI']]) {
        const bad = structuredClone(sync);
        bad.experimentalStructuralEnvelope.phiTinh.multiPlateObservation.diagnostic.plates.natal[key] = value;
        assert.equal(verifyM6EnvelopeIsolation(bad).valid, false, key);
    }
    const leaked = structuredClone(sync);
    leaked.releasedEditorialEnvelope.releasedSynthesis.palaces[0].multiPlateObservation = { leaked: true };
    assert.ok(verifyM6EnvelopeIsolation(leaked).violations.includes('MULTI_PLATE_OBSERVATION_LEAKED_INTO_RELEASED_SYNTHESIS'));
    const deep = structuredClone(sync);
    let cursor = deep.releasedEditorialEnvelope.releasedSynthesis.palaces[0];
    for (let i = 0; i < 80; i += 1) { cursor.nested = {}; cursor = cursor.nested; }
    assert.equal(verifyM6EnvelopeIsolation(deep).valid, false);
    const hostile = structuredClone(sync);
    hostile.releasedEditorialEnvelope.releasedSynthesis.palaces[0].nested = new Proxy({}, {});
    assert.equal(verifyM6EnvelopeIsolation(hostile).valid, false);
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
