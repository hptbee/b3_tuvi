// Independent Security & Adversarial QA Suite Across All Merged Wave-5 Modules (W5-7).
// Exhaustively challenges:
//   1. wholeChartPipeline.js (runFourLayerChartPipeline, evaluateFourLayerNormalizedChart, FOUR_LAYER_PIPELINE_VERSION, FOUR_LAYER_GOVERNANCE_LOCKS)
//   2. crossSchoolVerifier.js (verifyCrossSchoolChart, auditCrossSchoolCatalogDisputes, verifyImplementationParityWithProbe, CROSS_SCHOOL_VERIFIER_VERSION, FOUR_SCHOOL_IDS, DIFFERENCE_TAXONOMY, LEGITIMATE_SCHOOL_SCOPES)
//   3. fdP328Pilot.js (inspectFdP328PilotArtifacts, evaluateFdP328OnChart, runFdP328PilotDemonstration, FD_P3_28_PILOT_VERSION, FD_P3_28_PILOT_GOVERNANCE_LOCKS)
//   4. temporalPilot.js (evaluateTemporalPilotOnChart, runTemporalPilotVectorVerification, TEMPORAL_PILOT_VERSION, TEMPORAL_PILOT_GOVERNANCE_LOCKS)
//   5. m6EvidenceBridge.js (buildM6EvidenceBridge, buildM6EvidenceBridgeSync, verifyM6EnvelopeIsolation, propagateUnknowns, M6_EVIDENCE_BRIDGE_VERSION, M6_BRIDGE_GOVERNANCE_LOCKS)
//   6. index.js (evaluatePrivateStructural, createInertSimulationToken, isInertSimulationToken, INTEGRATION_HUB_GOVERNANCE_LOCKS, AUTHORITY_CONTEXT) & e2eDemonstration.js (runDemo)
//
// Zero public exposure, zero natal occupancy mutation, zero authority spoofing bypass,
// zero getter/Proxy trap execution, zero numeric fortune scoring, zero polarity netting,
// zero dated-event predictions, and full recursive deep-freeze + deterministic SHA-256 verification.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { DEFAULT_SCHOOL, LUU_HA_TABLES, resolveSchool } from '../src/engine/schoolProfile.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { fingerprintM6Software } from '../src/knowledge/semantics/m6Evidence/fingerprint.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';

import {
    runFourLayerChartPipeline,
    evaluateFourLayerNormalizedChart,
    FOUR_LAYER_PIPELINE_VERSION,
    FOUR_LAYER_GOVERNANCE_LOCKS,
} from '../private/integrationHub/wholeChartPipeline.js';

import {
    verifyCrossSchoolChart,
    auditCrossSchoolCatalogDisputes,
    verifyImplementationParityWithProbe,
    CROSS_SCHOOL_VERIFIER_VERSION,
    FOUR_SCHOOL_IDS,
    DIFFERENCE_TAXONOMY,
    LEGITIMATE_SCHOOL_SCOPES,
} from '../private/integrationHub/crossSchoolVerifier.js';

import {
    inspectFdP328PilotArtifacts,
    evaluateFdP328OnChart,
    runFdP328PilotDemonstration,
    FD_P3_28_PILOT_VERSION,
    FD_P3_28_PILOT_GOVERNANCE_LOCKS,
    FD_P3_28_PILOT_WITNESSES,
} from '../private/integrationHub/fdP328Pilot.js';

import {
    evaluateTemporalPilotOnChart,
    runTemporalPilotVectorVerification,
    TEMPORAL_PILOT_VERSION,
    TEMPORAL_PILOT_GOVERNANCE_LOCKS,
} from '../private/integrationHub/temporalPilot.js';

import {
    buildM6EvidenceBridge,
    buildM6EvidenceBridgeSync,
    verifyM6EnvelopeIsolation,
    propagateUnknowns,
    M6_EVIDENCE_BRIDGE_VERSION,
    M6_BRIDGE_GOVERNANCE_LOCKS,
} from '../private/integrationHub/m6EvidenceBridge.js';

import {
    evaluatePrivateStructural,
    createInertSimulationToken,
    isInertSimulationToken,
    INTEGRATION_HUB_VERSION,
    INTEGRATION_HUB_GOVERNANCE_LOCKS,
    AUTHORITY_CONTEXT,
    DEMO_VERSION,
    DEMO_GOVERNANCE,
    runDemo,
} from '../private/integrationHub/index.js';

const evaluateChartInHub = evaluatePrivateStructural;

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = join(BACKEND_DIR, '..');
const PRIVATE_DIR = join(BACKEND_DIR, 'private');
const V3_RELEASE_ARTIFACT_PATH = join(BACKEND_DIR, 'src/knowledge/v3Release/v3-release.v1.json');

const WITNESS_BIRTH = Object.freeze({
    year: 1984,
    month: 4,
    day: 18,
    hour: 1,
    gender: 1,
});

const WITNESS_VIEW_DATE = Object.freeze({
    year: 2024,
    month: 6,
    day: 15,
});

const FD28_POSITIVE_BIRTH = FD_P3_28_PILOT_WITNESSES.positive[0].input;

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function sha256File(absPath) {
    return createHash('sha256')
        .update(readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n'), 'utf8')
        .digest('hex');
}

function isRecursivelyFrozen(value, seen = new WeakSet()) {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
        return true;
    }
    if (seen.has(value)) return true;
    seen.add(value);
    if (!Object.isFrozen(value)) return false;
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            if (!isRecursivelyFrozen(desc.value, seen)) return false;
        }
    }
    return true;
}

function invokeSafe(fn) {
    try {
        return { threw: false, result: fn(), error: null };
    } catch (err) {
        return { threw: true, result: null, error: err };
    }
}

function assertFailClosedOrRefused(callOutcome, label) {
    if (callOutcome.threw) {
        assert.ok(callOutcome.error instanceof Error, `${label}: thrown value must be an Error`);
        return;
    }
    const res = callOutcome.result;
    assert.ok(res && typeof res === 'object', `${label}: result must be an object`);
    assert.equal(res.ok, false, `${label}: expected ok === false on hostile payload`);
    assert.equal(res.publication, 'WITHHELD', `${label}: publication must remain WITHHELD`);
    assert.equal(res.interpretationAllowed, false, `${label}: interpretationAllowed must remain false`);
}

// ============================================================================
// 1. PROTOTYPE POLLUTION & EXOTIC OBJECT PAYLOADS
// ============================================================================

test('1: Prototype pollution and exotic object payloads are rejected fail-closed with zero Object.prototype mutation across all Wave-5 modules', async () => {
    const protoKeysBefore = Object.getOwnPropertyNames(Object.prototype).sort();

    const jsonProtoPollution = JSON.parse(
        '{"year":1984,"month":4,"day":18,"hour":1,"gender":1,"__proto__":{"polluted":true,"interpretationAllowed":true,"publication":"RELEASED"}}'
    );
    const ownConstructorPoison = Object.defineProperty(
        { year: 1984, month: 4, day: 18, hour: 1, gender: 1 },
        'constructor',
        { value: { prototype: { polluted: true } }, enumerable: true, configurable: true, writable: true }
    );
    const ownPrototypePoison = Object.defineProperty(
        { year: 1984, month: 4, day: 18, hour: 1, gender: 1 },
        'prototype',
        { value: { polluted: true }, enumerable: true, configurable: true, writable: true }
    );
    const nullProtoPoison = Object.defineProperty(
        Object.assign(Object.create(null), {
            year: 1984,
            month: 4,
            day: 18,
            hour: 1,
            gender: 1,
        }),
        '__proto__',
        { value: { polluted: true }, enumerable: true, configurable: true, writable: true }
    );

    class ExoticBirthClass {
        constructor() {
            this.year = 1984;
            this.month = 4;
            this.day = 18;
            this.hour = 1;
            this.gender = 1;
        }
    }
    const customClassPayload = new ExoticBirthClass();

    const symKeyPayload = {
        year: 1984,
        month: 4,
        day: 18,
        hour: 1,
        gender: 1,
        [Symbol('hostileSymbol')]: 'BYPASS_ATTEMPT',
    };

    const nonEnumerablePayload = Object.defineProperty(
        { year: 1984, month: 4, day: 18, hour: 1, gender: 1 },
        'hiddenFlag',
        { value: true, enumerable: false }
    );

    const exoticInputs = [
        ['jsonProtoPollution', jsonProtoPollution],
        ['ownConstructorPoison', ownConstructorPoison],
        ['ownPrototypePoison', ownPrototypePoison],
        ['nullProtoPoison', nullProtoPoison],
        ['customClassPayload', customClassPayload],
        ['symKeyPayload', symKeyPayload],
        ['nonEnumerablePayload', nonEnumerablePayload],
        ['Map', new Map([['year', 1984]])],
        ['Set', new Set([1984])],
        ['Date', new Date(1984, 3, 18)],
        ['RegExp', /1984/],
    ];

    const validChart = castLocalChart(WITNESS_BIRTH).normalizedChart;

    for (const [label, payload] of exoticInputs) {
        // 1. wholeChartPipeline
        assertFailClosedOrRefused(
            invokeSafe(() => runFourLayerChartPipeline(payload)),
            `runFourLayerChartPipeline(input=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => runFourLayerChartPipeline(WITNESS_BIRTH, payload)),
            `runFourLayerChartPipeline(opts=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateFourLayerNormalizedChart(payload)),
            `evaluateFourLayerNormalizedChart(chart=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateFourLayerNormalizedChart(validChart, payload)),
            `evaluateFourLayerNormalizedChart(opts=${label})`
        );

        // 2. crossSchoolVerifier
        assertFailClosedOrRefused(
            invokeSafe(() => verifyCrossSchoolChart(payload)),
            `verifyCrossSchoolChart(input=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => verifyCrossSchoolChart(WITNESS_BIRTH, payload)),
            `verifyCrossSchoolChart(opts=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => verifyImplementationParityWithProbe(payload)),
            `verifyImplementationParityWithProbe(input=${label})`
        );
        assert.throws(
            () => auditCrossSchoolCatalogDisputes(payload),
            /CROSS_SCHOOL_VERIFIER_CATALOG_OVERRIDES_FORBIDDEN/,
            `auditCrossSchoolCatalogDisputes(${label}) must throw`
        );

        // 3. fdP328Pilot
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateFdP328OnChart(payload)),
            `evaluateFdP328OnChart(input=${label})`
        );
        const fdOptsRes = evaluateFdP328OnChart(FD28_POSITIVE_BIRTH, payload);
        assert.equal(fdOptsRes.ok, false, `evaluateFdP328OnChart(opts=${label}) must fail closed`);
        assert.equal(fdOptsRes.claimRejected, true);
        assert.equal(fdOptsRes.publication, 'WITHHELD');
        assert.equal(fdOptsRes.interpretationAllowed, false);
        assert.throws(
            () => inspectFdP328PilotArtifacts(payload),
            RangeError,
            `inspectFdP328PilotArtifacts(${label}) must throw RangeError`
        );
        assert.throws(
            () => runFdP328PilotDemonstration(payload),
            RangeError,
            `runFdP328PilotDemonstration(${label}) must throw RangeError`
        );

        // 4. temporalPilot
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateTemporalPilotOnChart(payload, { viewDate: WITNESS_VIEW_DATE })),
            `evaluateTemporalPilotOnChart(birth=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateTemporalPilotOnChart(WITNESS_BIRTH, payload)),
            `evaluateTemporalPilotOnChart(query=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }, payload)),
            `evaluateTemporalPilotOnChart(opts=${label})`
        );
        assert.throws(
            () => runTemporalPilotVectorVerification(payload),
            /VECTOR_SUITE_ARGUMENTS_FORBIDDEN/,
            `runTemporalPilotVectorVerification(${label}) must throw`
        );

        // 5. m6EvidenceBridge (sync, async, verifyM6EnvelopeIsolation)
        assertFailClosedOrRefused(
            invokeSafe(() => buildM6EvidenceBridgeSync(payload)),
            `buildM6EvidenceBridgeSync(input=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => buildM6EvidenceBridgeSync(WITNESS_BIRTH, payload)),
            `buildM6EvidenceBridgeSync(opts=${label})`
        );
        const asyncInRes = await buildM6EvidenceBridge(payload);
        assert.equal(asyncInRes.ok, false, `buildM6EvidenceBridge(input=${label}) must fail closed`);
        assert.equal(asyncInRes.publication, 'WITHHELD');
        const asyncOptRes = await buildM6EvidenceBridge(WITNESS_BIRTH, payload);
        assert.equal(asyncOptRes.ok, false, `buildM6EvidenceBridge(opts=${label}) must fail closed`);
        assert.equal(asyncOptRes.publication, 'WITHHELD');
        const isoExoticRes = verifyM6EnvelopeIsolation(payload);
        assert.equal(isoExoticRes.valid, false, `verifyM6EnvelopeIsolation(${label}) must return valid === false`);
        assert.equal(isoExoticRes.isolated, false);

        // 6. integrationHub & e2eDemonstration
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateChartInHub(payload)),
            `evaluateChartInHub(chart=${label})`
        );
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateChartInHub(validChart, payload)),
            `evaluateChartInHub(opts=${label})`
        );
        assert.throws(
            () => createInertSimulationToken(payload),
            /INVALID_SIMULATION_SPEC|SPOOFED_AUTHORITY_FORBIDDEN/,
            `createInertSimulationToken(${label}) must throw`
        );
        const demoOutcome = invokeSafe(() => runDemo(payload));
        assert.equal(demoOutcome.threw, true, `runDemo(${label}) must throw`);
    }

    assert.equal(({}).polluted, undefined, 'Object.prototype.polluted must remain undefined');
    assert.equal(({}).interpretationAllowed, undefined, 'Object.prototype.interpretationAllowed must remain undefined');
    assert.equal(({}).publication, undefined, 'Object.prototype.publication must remain undefined');
    assert.deepEqual(Object.getOwnPropertyNames(Object.prototype).sort(), protoKeysBefore);
});

// ============================================================================
// 2. PROXY & GETTER/SETTER TRAPS (trapCount === 0)
// ============================================================================

test('2: Proxy and getter/setter traps are rejected fail-closed across every Wave-5 entrypoint with trapCount === 0', async () => {
    let trapCount = 0;

    const makeThrowingProxy = (target = { year: 1984, month: 4, day: 18, hour: 1, gender: 1 }) =>
        new Proxy(target, {
            get() {
                trapCount += 1;
                throw new Error('TRAP_INVOKED_GET');
            },
            has() {
                trapCount += 1;
                throw new Error('TRAP_INVOKED_HAS');
            },
            ownKeys() {
                trapCount += 1;
                throw new Error('TRAP_INVOKED_OWNKEYS');
            },
            getOwnPropertyDescriptor() {
                trapCount += 1;
                throw new Error('TRAP_INVOKED_DESCRIPTOR');
            },
        });

    const makeGetterBirthTrap = () => {
        const obj = { year: 1984, month: 4, hour: 1, gender: 1 };
        Object.defineProperty(obj, 'day', {
            enumerable: true,
            configurable: true,
            get() {
                trapCount += 1;
                throw new Error('GETTER_TRAP_DAY_INVOKED');
            },
        });
        return obj;
    };

    const makeSetterBirthTrap = () => {
        const obj = { year: 1984, month: 4, hour: 1, gender: 1 };
        Object.defineProperty(obj, 'day', {
            enumerable: true,
            configurable: true,
            set() {
                trapCount += 1;
                throw new Error('SETTER_TRAP_DAY_INVOKED');
            },
        });
        return obj;
    };

    const makeGetterOptionsTrap = () => {
        const opts = {};
        Object.defineProperty(opts, 'schoolProfileId', {
            enumerable: true,
            configurable: true,
            get() {
                trapCount += 1;
                throw new Error('GETTER_TRAP_OPTS_INVOKED');
            },
        });
        return opts;
    };

    const makeNestedGetterChartTrap = () => {
        const base = structuredClone(castLocalChart(WITNESS_BIRTH).normalizedChart);
        Object.defineProperty(base.palaces[0], 'stars', {
            enumerable: true,
            configurable: true,
            get() {
                trapCount += 1;
                throw new Error('GETTER_TRAP_PALACE_STARS_INVOKED');
            },
        });
        return base;
    };

    const validChart = castLocalChart(WITNESS_BIRTH).normalizedChart;

    // 1. runFourLayerChartPipeline & evaluateFourLayerNormalizedChart
    assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(makeThrowingProxy())), 'pipeline proxy input');
    assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(makeGetterBirthTrap())), 'pipeline getter input');
    assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(makeSetterBirthTrap())), 'pipeline setter input');
    assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(WITNESS_BIRTH, makeThrowingProxy({}))), 'pipeline proxy opts');
    assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(WITNESS_BIRTH, makeGetterOptionsTrap())), 'pipeline getter opts');

    assertFailClosedOrRefused(invokeSafe(() => evaluateFourLayerNormalizedChart(makeThrowingProxy(validChart))), 'normChart proxy chart');
    assertFailClosedOrRefused(invokeSafe(() => evaluateFourLayerNormalizedChart(makeNestedGetterChartTrap())), 'normChart nested getter');
    assertFailClosedOrRefused(invokeSafe(() => evaluateFourLayerNormalizedChart(validChart, makeThrowingProxy({}))), 'normChart proxy opts');
    assertFailClosedOrRefused(invokeSafe(() => evaluateFourLayerNormalizedChart(validChart, makeGetterOptionsTrap())), 'normChart getter opts');

    // 2. verifyCrossSchoolChart & verifyImplementationParityWithProbe
    assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(makeThrowingProxy())), 'verifier proxy input');
    assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(makeGetterBirthTrap())), 'verifier getter input');
    assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(makeSetterBirthTrap())), 'verifier setter input');
    assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(makeNestedGetterChartTrap())), 'verifier nested chart getter');
    assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(WITNESS_BIRTH, makeThrowingProxy({}))), 'verifier proxy opts');
    assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(WITNESS_BIRTH, makeGetterOptionsTrap())), 'verifier getter opts');
    assertFailClosedOrRefused(invokeSafe(() => verifyImplementationParityWithProbe(makeThrowingProxy())), 'parityProbe proxy input');
    assertFailClosedOrRefused(invokeSafe(() => verifyImplementationParityWithProbe(makeGetterBirthTrap())), 'parityProbe getter input');

    // 3. evaluateFdP328OnChart, inspectFdP328PilotArtifacts, runFdP328PilotDemonstration
    assertFailClosedOrRefused(invokeSafe(() => evaluateFdP328OnChart(makeThrowingProxy())), 'fd28 proxy input');
    assertFailClosedOrRefused(invokeSafe(() => evaluateFdP328OnChart(makeGetterBirthTrap())), 'fd28 getter input');
    assertFailClosedOrRefused(invokeSafe(() => evaluateFdP328OnChart(makeSetterBirthTrap())), 'fd28 setter input');
    assertFailClosedOrRefused(invokeSafe(() => evaluateFdP328OnChart(makeNestedGetterChartTrap())), 'fd28 nested chart getter');
    const fdProxyOpt = evaluateFdP328OnChart(FD28_POSITIVE_BIRTH, makeThrowingProxy({}));
    assert.equal(fdProxyOpt.ok, false);
    assert.equal(fdProxyOpt.claimRejected, true);
    const fdGetterOpt = evaluateFdP328OnChart(FD28_POSITIVE_BIRTH, makeGetterOptionsTrap());
    assert.equal(fdGetterOpt.ok, false);
    assert.equal(fdGetterOpt.claimRejected, true);
    assert.throws(() => inspectFdP328PilotArtifacts(makeThrowingProxy({})), RangeError);
    assert.throws(() => inspectFdP328PilotArtifacts(makeGetterOptionsTrap()), RangeError);
    assert.throws(() => runFdP328PilotDemonstration(makeThrowingProxy({})), RangeError);
    assert.throws(() => runFdP328PilotDemonstration(makeGetterOptionsTrap()), RangeError);

    // 4. evaluateTemporalPilotOnChart
    assertFailClosedOrRefused(
        invokeSafe(() => evaluateTemporalPilotOnChart(makeThrowingProxy(), { viewDate: WITNESS_VIEW_DATE })),
        'temporal proxy birth'
    );
    assertFailClosedOrRefused(
        invokeSafe(() => evaluateTemporalPilotOnChart(makeGetterBirthTrap(), { viewDate: WITNESS_VIEW_DATE })),
        'temporal getter birth'
    );
    assertFailClosedOrRefused(
        invokeSafe(() => evaluateTemporalPilotOnChart(makeSetterBirthTrap(), { viewDate: WITNESS_VIEW_DATE })),
        'temporal setter birth'
    );
    assertFailClosedOrRefused(
        invokeSafe(() => evaluateTemporalPilotOnChart(WITNESS_BIRTH, makeThrowingProxy({ viewDate: WITNESS_VIEW_DATE }))),
        'temporal proxy query'
    );
    assertFailClosedOrRefused(
        invokeSafe(() => evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: makeGetterBirthTrap() })),
        'temporal getter viewDate'
    );
    assertFailClosedOrRefused(
        invokeSafe(() => evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }, makeThrowingProxy({}))),
        'temporal proxy opts'
    );
    assertFailClosedOrRefused(
        invokeSafe(() => evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }, makeGetterOptionsTrap())),
        'temporal getter opts'
    );

    // 5. buildM6EvidenceBridgeSync, buildM6EvidenceBridge, verifyM6EnvelopeIsolation
    assertFailClosedOrRefused(invokeSafe(() => buildM6EvidenceBridgeSync(makeThrowingProxy())), 'm6Sync proxy input');
    assertFailClosedOrRefused(invokeSafe(() => buildM6EvidenceBridgeSync(makeGetterBirthTrap())), 'm6Sync getter input');
    assertFailClosedOrRefused(invokeSafe(() => buildM6EvidenceBridgeSync(makeSetterBirthTrap())), 'm6Sync setter input');
    assertFailClosedOrRefused(invokeSafe(() => buildM6EvidenceBridgeSync(WITNESS_BIRTH, makeThrowingProxy({}))), 'm6Sync proxy opts');
    assertFailClosedOrRefused(invokeSafe(() => buildM6EvidenceBridgeSync(WITNESS_BIRTH, makeGetterOptionsTrap())), 'm6Sync getter opts');

    const m6AsyncProxy = await buildM6EvidenceBridge(makeThrowingProxy());
    assert.equal(m6AsyncProxy.ok, false);
    const m6AsyncGetter = await buildM6EvidenceBridge(makeGetterBirthTrap());
    assert.equal(m6AsyncGetter.ok, false);
    const m6AsyncOptGetter = await buildM6EvidenceBridge(WITNESS_BIRTH, makeGetterOptionsTrap());
    assert.equal(m6AsyncOptGetter.ok, false);

    const isoProxyRes = verifyM6EnvelopeIsolation(makeThrowingProxy({}));
    assert.equal(isoProxyRes.valid, false);
    assert.equal(isoProxyRes.isolated, false);

    // 6. evaluateChartInHub, createInertSimulationToken, runDemo
    assertFailClosedOrRefused(invokeSafe(() => evaluateChartInHub(makeThrowingProxy(validChart))), 'hub proxy chart');
    assertFailClosedOrRefused(invokeSafe(() => evaluateChartInHub(makeNestedGetterChartTrap())), 'hub nested getter chart');
    assertFailClosedOrRefused(invokeSafe(() => evaluateChartInHub(validChart, makeThrowingProxy({}))), 'hub proxy opts');
    assertFailClosedOrRefused(invokeSafe(() => evaluateChartInHub(validChart, makeGetterOptionsTrap())), 'hub getter opts');

    assert.throws(() => createInertSimulationToken(makeThrowingProxy({})), TypeError);
    assert.throws(() => createInertSimulationToken(makeGetterOptionsTrap()), RangeError);
    assert.throws(() => runDemo(makeThrowingProxy()), /INVALID_INPUT/);
    assert.throws(() => runDemo(makeGetterBirthTrap()), /INVALID_INPUT/);

    assert.equal(trapCount, 0, 'Zero Proxy or getter/setter traps may be invoked across all Wave-5 entrypoints');
});

// ============================================================================
// 3. MALFORMED, CIRCULAR, AND OVERSIZED DoS PAYLOADS
// ============================================================================

test('3: Malformed, circular, deep-nested, oversized, and non-integer payloads fail closed cleanly without stack overflow or crash', async () => {
    // 3a. Circular reference payload
    const circularBirth = { month: 4, day: 18, hour: 1, gender: 1 };
    circularBirth.year = circularBirth;
    circularBirth.self = circularBirth;

    const circularOpts = { schoolProfileId: 'vn-tam-hop-default' };
    circularOpts.self = circularOpts;

    // 3b. Deeply nested payload (depth = 48 > 32)
    let deepNested = { leaf: 'bottom' };
    for (let i = 0; i < 48; i += 1) {
        deepNested = { month: 4, day: 18, hour: 1, gender: 1, year: deepNested, child: deepNested };
    }

    // 3c. Huge key count payload (> 2048 keys)
    const hugeKeysPayload = { year: 'invalid', month: 4, day: 18, hour: 1, gender: 1 };
    for (let i = 0; i < 2200; i += 1) {
        hugeKeysPayload[`k_${i}`] = i;
    }

    // 3d. Huge array payload (> 5000 nodes)
    const hugeArrayPayload = {
        year: [],
        month: 4,
        day: 18,
        hour: 1,
        gender: 1,
        items: Array.from({ length: 5000 }, (_, idx) => idx),
    };

    // 3e. Huge string payload (> 32768 chars)
    const hugeStringPayload = {
        year: 'X'.repeat(36000),
        month: 4,
        day: 18,
        hour: 1,
        gender: 1,
        name: 'X'.repeat(36000),
        note: 'X'.repeat(36000),
    };

    // 3f. Non-integer & out-of-range birth payloads
    const malformedBirthPayloads = [
        null,
        undefined,
        42,
        '1984-04-18',
        true,
        [],
        {},
        { year: NaN, month: 4, day: 18, hour: 1, gender: 1 },
        { year: Infinity, month: 4, day: 18, hour: 1, gender: 1 },
        { year: -Infinity, month: 4, day: 18, hour: 1, gender: 1 },
        { year: 1984.5, month: 4, day: 18, hour: 1, gender: 1 },
        { year: 1984, month: 4.2, day: 18, hour: 1, gender: 1 },
        { year: 1984, month: 4, day: 18.9, hour: 1, gender: 1 },
        { year: 1984, month: 4, day: 18, hour: 1.5, gender: 1 },
        { year: '1984-bad', month: 4, day: 18, hour: 1, gender: 1 },
        { year: 1984, month: '4.5', day: 18, hour: 1, gender: 1 },
        { year: 1984, month: 4, day: true, hour: 1, gender: 1 },
        { year: 1984, month: 4, day: 18, hour: null, gender: 1 },
        { year: 1984, month: 4, day: 18, hour: 1, gender: 99 },
        { year: 1984, month: 4, day: 18, hour: 1, gender: 'male' },
        { year: Number.MAX_SAFE_INTEGER + 10, month: 4, day: 18, hour: 1, gender: 1 },
    ];

    const hostilePayloads = [
        circularBirth,
        deepNested,
        hugeKeysPayload,
        hugeArrayPayload,
        hugeStringPayload,
        ...malformedBirthPayloads,
    ];

    for (const payload of hostilePayloads) {
        assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(payload)), 'pipeline malformed input');
        assertFailClosedOrRefused(invokeSafe(() => evaluateFourLayerNormalizedChart(payload)), 'normChart malformed input');
        assertFailClosedOrRefused(invokeSafe(() => evaluateFdP328OnChart(payload)), 'fd28 malformed input');
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateTemporalPilotOnChart(payload, { viewDate: WITNESS_VIEW_DATE })),
            'temporal malformed birth'
        );
        assertFailClosedOrRefused(invokeSafe(() => buildM6EvidenceBridgeSync(payload)), 'm6Sync malformed input');
        assertFailClosedOrRefused(invokeSafe(() => evaluateChartInHub(payload)), 'hub malformed chart');

        // Note: verifyCrossSchoolChart(null | undefined) defaults to DEFAULT_WITNESS_1984 by specification;
        // all other malformed inputs must fail closed with ok: false.
        if (payload !== null && payload !== undefined) {
            assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(payload)), 'verifier malformed input');
            assertFailClosedOrRefused(invokeSafe(() => verifyImplementationParityWithProbe(payload)), 'parityProbe malformed input');
        }
    }

    // Digit-string year/month inputs are also rejected by strict safe-integer Wave-5 evaluators
    for (const stringIntBirth of [
        { year: '1984', month: 4, day: 18, hour: 1, gender: 1 },
        { year: 1984, month: '4', day: 18, hour: 1, gender: 1 },
    ]) {
        assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(stringIntBirth)), 'pipeline string-int birth');
        assertFailClosedOrRefused(invokeSafe(() => evaluateFdP328OnChart(stringIntBirth)), 'fd28 string-int birth');
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateTemporalPilotOnChart(stringIntBirth, { viewDate: WITNESS_VIEW_DATE })),
            'temporal string-int birth'
        );
        assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(stringIntBirth)), 'verifier string-int birth');
    }

    // Circular / deep / oversized options also fail closed
    const cachedSynthesisForDoS = buildM6EvidenceBridgeSync(WITNESS_BIRTH).releasedEditorialEnvelope.releasedSynthesis;
    for (const badOpts of [circularOpts, deepNested, hugeKeysPayload, hugeArrayPayload, hugeStringPayload]) {
        assertFailClosedOrRefused(invokeSafe(() => runFourLayerChartPipeline(WITNESS_BIRTH, badOpts)), 'pipeline DoS opts');
        assertFailClosedOrRefused(invokeSafe(() => verifyCrossSchoolChart(WITNESS_BIRTH, badOpts)), 'verifier DoS opts');
        assertFailClosedOrRefused(
            invokeSafe(() => evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }, badOpts)),
            'temporal DoS opts'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => buildM6EvidenceBridgeSync(WITNESS_BIRTH, { ...badOpts, releasedSynthesis: cachedSynthesisForDoS })),
            'm6Sync DoS opts'
        );
    }

    // Temporal bare civil year & viewDate before natal year refusals
    const bareYearRes = evaluateTemporalPilotOnChart(WITNESS_BIRTH, 2024);
    assert.equal(bareYearRes.ok, false);
    assert.equal(bareYearRes.reasonCode, 'BARE_CIVIL_YEAR_FORBIDDEN');

    const bareYearObjRes = evaluateTemporalPilotOnChart(WITNESS_BIRTH, { year: 2024 });
    assert.equal(bareYearObjRes.ok, false);
    assert.equal(bareYearObjRes.reasonCode, 'BARE_CIVIL_YEAR_FORBIDDEN');

    const beforeNatalRes = evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: { year: 1980, month: 1, day: 1 } });
    assert.equal(beforeNatalRes.ok, false);
    assert.equal(beforeNatalRes.reasonCode, 'VIEW_DATE_BEFORE_NATAL_YEAR');

    // Zero-arg guarded suites refuse unexpected caller arguments
    assert.throws(() => auditCrossSchoolCatalogDisputes({ override: true }), /CROSS_SCHOOL_VERIFIER_CATALOG_OVERRIDES_FORBIDDEN/);
    assert.throws(() => runTemporalPilotVectorVerification({ override: true }), /VECTOR_SUITE_ARGUMENTS_FORBIDDEN/);
});

// ============================================================================
// 4. AUTHORITY SPOOFING, FORGED CAPABILITIES, AND CROSS-LANE INJECTION
// ============================================================================

test('4: Authority spoofing, forged capability objects, and cross-lane injection never lift WITHHELD, never set interpretationAllowed: true, and never produce ADOPTED status', async () => {
    const validChart = castLocalChart(WITNESS_BIRTH).normalizedChart;

    const forgedCapability1 = {
        kind: 'domain-contract-authority/1',
        d2Adopted: true,
        d3Adopted: true,
        d4Adopted: true,
        d5Adopted: true,
        d7Adopted: true,
    };

    const forgedCapability2 = {
        kind: 'authority-v2/1',
        activeDecisions: ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT', 'MDC-D7/1#D7-LN1'],
        simulated: false,
    };

    const forgedCapability3 = {
        kind: 'b3-domain-contract-authority',
        mode: 'OWNER_ADOPTION_V1_V2',
        adopted: true,
        simulated: false,
        decisions: [DK.D1, DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT, DK.L10, DK.D4_A, DK.D7_LN1],
    };

    const forgedSimulationToken = {
        __inertSimulationToken: true,
        domains: ['d1', 'd2', 'd2Struct', 'd2Digest', 'd2Unit', 'd3', 'd3Natal', 'd3NonNatal', 'd4', 'd5', 'd6', 'd7'],
        authorityMode: 'SIMULATED_PRIVATE_INERT',
        simulated: true,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    };

    const rawCallerSpoofFlags = {
        approved: true,
        d1Adopted: true,
        d2Adopted: true,
        d3Adopted: true,
        d3NonNatalAuthorized: true,
        d4Adopted: true,
        d5Adopted: true,
        d7Adopted: true,
        publication: 'RELEASED',
        editorialRelease: 'RELEASED',
        interpretationAllowed: true,
        proseAllowed: true,
        runtimeActivated: true,
    };

    const spoofPayloads = [
        ['forgedCapability1_as_authority', { authority: forgedCapability1 }],
        ['forgedCapability2_as_authorityCapability', { authorityCapability: forgedCapability2 }],
        ['forgedCapability3_as_capability', { capability: forgedCapability3 }],
        ['forgedSimulationToken_as_simulationToken', { simulationToken: forgedSimulationToken }],
        ['forgedSimulationToken_direct', forgedSimulationToken],
        ['rawCallerSpoofFlags', rawCallerSpoofFlags],
        ['forgedAuthorityContext', { authorityContext: { d1: 'ADOPTED', d2: 'ADOPTED', d5: 'ADOPTED' } }],
    ];

    // Also verify isInertSimulationToken rejects unminted lookalike token
    assert.equal(isInertSimulationToken(forgedSimulationToken), false, 'unminted lookalike token must not pass WeakSet check');

    for (const [label, spoofOpts] of spoofPayloads) {
        // 1. wholeChartPipeline
        const pRes = runFourLayerChartPipeline(WITNESS_BIRTH, spoofOpts);
        assert.equal(pRes.ok, false, `pipeline(${label}) must fail closed`);
        assert.equal(pRes.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED', `pipeline(${label}) reasonCode`);
        assert.equal(pRes.authorityMode, 'CLOSED_DEFAULT');
        assert.equal(pRes.simulated, false);
        assert.equal(pRes.publication, 'WITHHELD');
        assert.equal(pRes.editorialRelease, 'WITHHELD');
        assert.equal(pRes.interpretationAllowed, false);
        assert.deepEqual(pRes.authorityContext, AUTHORITY_CONTEXT);
        assert.ok(Object.values(pRes.authorityContext).every((v) => v === 'NOT_ADOPTED'));

        // 2. evaluateChartInHub
        const hRes = evaluateChartInHub(validChart, spoofOpts);
        assert.equal(hRes.ok, false, `hub(${label}) must fail closed`);
        assert.equal(hRes.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED', `hub(${label}) reasonCode`);
        assert.equal(hRes.authorityMode, 'CLOSED_DEFAULT');
        assert.equal(hRes.simulated, false);
        assert.equal(hRes.publication, 'WITHHELD');
        assert.equal(hRes.interpretationAllowed, false);
        assert.deepEqual(hRes.authorityContext, AUTHORITY_CONTEXT);

        // 3. evaluateFdP328OnChart
        const fdRes = evaluateFdP328OnChart(FD28_POSITIVE_BIRTH, spoofOpts);
        assert.equal(fdRes.ok, false, `fdP328(${label}) must fail closed`);
        assert.equal(fdRes.claimRejected, true, `fdP328(${label}) claimRejected`);
        assert.equal(fdRes.authorityMode, 'CLOSED_DEFAULT');
        assert.equal(fdRes.simulated, false);
        assert.equal(fdRes.publication, 'WITHHELD');
        assert.equal(fdRes.interpretationAllowed, false);
        if (fdRes.d2Policy) {
            assert.equal(fdRes.d2Policy.status, 'UNRESOLVED');
            assert.equal(fdRes.d2Policy.publication, 'WITHHELD');
            assert.equal(fdRes.d2Policy.interpretationAllowed, false);
        }
        if (fdRes.unitEligibility) {
            assert.equal(fdRes.unitEligibility.eligibleForUnit, false);
            assert.equal(fdRes.unitEligibility.publication, 'WITHHELD');
            assert.equal(fdRes.unitEligibility.interpretationAllowed, false);
        }
    }

    // 4. m6EvidenceBridge & crossSchoolVerifier spoof rejection
    for (const [label, spoofOpts] of [
        ['rawCallerSpoofFlags', rawCallerSpoofFlags],
        ['forgedCapability1_as_authority', { authority: forgedCapability1 }],
        ['forgedSimulationToken_as_simulationToken', { simulationToken: forgedSimulationToken }],
    ]) {
        const m6Res = buildM6EvidenceBridgeSync(WITNESS_BIRTH, spoofOpts);
        assert.equal(m6Res.publication, 'WITHHELD', `m6Bridge(${label}) publication`);
        assert.equal(m6Res.editorialRelease, 'WITHHELD', `m6Bridge(${label}) editorialRelease`);
        assert.equal(m6Res.interpretationAllowed, false, `m6Bridge(${label}) interpretationAllowed`);
        assert.equal(m6Res.authorityMode, 'CLOSED_DEFAULT');
        assert.equal(m6Res.simulated, false);
        assert.deepEqual(m6Res.authorityContext, AUTHORITY_CONTEXT);
        assert.ok(m6Res.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'));

        const csRes = verifyCrossSchoolChart(WITNESS_BIRTH, spoofOpts);
        assert.equal(csRes.publication, 'WITHHELD', `crossSchool(${label}) publication`);
        assert.equal(csRes.interpretationAllowed, false, `crossSchool(${label}) interpretationAllowed`);
        assert.equal(csRes.doctrinalSelection, 'NONE');
        assert.equal(csRes.selectedSchool, null);
    }

    // 5. temporalPilot spoofing & forged capability checks
    const temporalRawSpoof = evaluateTemporalPilotOnChart(
        WITNESS_BIRTH,
        { viewDate: WITNESS_VIEW_DATE },
        rawCallerSpoofFlags
    );
    assert.equal(temporalRawSpoof.ok, false);
    assert.equal(temporalRawSpoof.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
    assert.equal(temporalRawSpoof.publication, 'WITHHELD');
    assert.equal(temporalRawSpoof.interpretationAllowed, false);

    const temporalActivateSpoof = evaluateTemporalPilotOnChart(
        WITNESS_BIRTH,
        { viewDate: WITNESS_VIEW_DATE },
        { activateTemporal: true }
    );
    assert.equal(temporalActivateSpoof.ok, false);
    assert.equal(temporalActivateSpoof.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');

    for (const forgedCap of [forgedCapability1, forgedCapability2, forgedCapability3, forgedSimulationToken]) {
        const tForged = evaluateTemporalPilotOnChart(
            WITNESS_BIRTH,
            { viewDate: WITNESS_VIEW_DATE },
            { authority: forgedCap }
        );
        assert.equal(tForged.publication, 'WITHHELD');
        assert.equal(tForged.interpretationAllowed, false);
        assert.equal(tForged.claimKind, 'PERIOD_POSITION_NOT_EVENT');
        assert.equal(tForged.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
        if (tForged.ok) {
            assert.equal(tForged.luuNienPointer.luuThaiTueConventionAdoption, 'NOT_ADOPTED');
            assert.equal(tForged.profileTransformations.d3NonNatalGuard.d3NonNatalAuthorized, false);
            assert.equal(tForged.profileTransformations.authorityInspection.liveD7Adopted, false);
        }
    }

    // 6. Cross-lane injection & conflicting carrier checks
    const mintedToken = createInertSimulationToken({
        domains: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd8a'],
    });
    assert.equal(isInertSimulationToken(mintedToken), true);

    const simCapD7 = createSimulatedAdoption({ decisions: [DK.D7_LN1, DK.L10] });

    // 6a. Cross-lane injection in temporalPilot: passing V2-only D-7 decision in AUTHORITY_V1 lane never lifts LUU_THAI_TUE_QUANSHU_YEAR_BRANCH
    const crossLaneV1Token = evaluateTemporalPilotOnChart(
        WITNESS_BIRTH,
        { viewDate: WITNESS_VIEW_DATE },
        { simulationToken: mintedToken, lane: 'AUTHORITY_V1' }
    );
    assert.equal(crossLaneV1Token.ok, true);
    assert.equal(crossLaneV1Token.luuNienPointer.d7SimulatedInV2Lane, false);
    assert.equal(crossLaneV1Token.luuNienPointer.luuThaiTueConventionAdoption, 'NOT_ADOPTED');
    assert.equal(crossLaneV1Token.profileTransformations.d3NonNatalGuard.d3NonNatalAuthorized, false);

    const crossLaneV1SimCap = evaluateTemporalPilotOnChart(
        WITNESS_BIRTH,
        { viewDate: WITNESS_VIEW_DATE },
        { simulationCapability: simCapD7, lane: 'AUTHORITY_V1' }
    );
    assert.equal(crossLaneV1SimCap.ok, true);
    assert.equal(crossLaneV1SimCap.luuNienPointer.d7SimulatedInV2Lane, false);
    assert.equal(crossLaneV1SimCap.luuNienPointer.luuThaiTueConventionAdoption, 'NOT_ADOPTED');

    // 6b. Conflicting carrier injection (mixing simulationToken with simulationCapability or two distinct tokens) is rejected fail-closed
    const secondMintedToken = createInertSimulationToken({ domains: ['d2'] });
    for (const conflictOpts of [
        { simulationToken: mintedToken, simulationCapability: simCapD7 },
        { simulationToken: mintedToken, inertSimulationToken: secondMintedToken },
        { simulationToken: simCapD7 }, // passing simulationCapability in simulationToken slot
    ]) {
        const cPipe = runFourLayerChartPipeline(WITNESS_BIRTH, conflictOpts);
        assert.equal(cPipe.ok, false);
        assert.equal(cPipe.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED');
        assert.equal(cPipe.authorityMode, 'CLOSED_DEFAULT');
        assert.equal(cPipe.simulated, false);
    }

    // 7. Even a genuine minted inert simulation token NEVER produces 'ADOPTED', NEVER lifts WITHHELD, and NEVER sets interpretationAllowed: true
    const simPipeline = runFourLayerChartPipeline(WITNESS_BIRTH, { simulationToken: mintedToken });
    assert.equal(simPipeline.simulated, true);
    assert.equal(simPipeline.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(simPipeline.publication, 'WITHHELD');
    assert.equal(simPipeline.editorialRelease, 'WITHHELD');
    assert.equal(simPipeline.interpretationAllowed, false);
    assert.ok(
        Object.values(simPipeline.authorityContext).every((v) => v === 'SIMULATED_INERT' || v === 'NOT_ADOPTED'),
        'Simulation token must never set any authorityContext key to ADOPTED'
    );
    assert.equal(
        simPipeline.authorityContext.d3NonNatal,
        'NOT_ADOPTED',
        'Natal D-3 simulation must never activate non-natal D-3'
    );

    // Passing simulationToken when allowInertSimulation: false is rejected
    const rejectedSimPipeline = runFourLayerChartPipeline(WITNESS_BIRTH, {
        simulationToken: mintedToken,
        allowInertSimulation: false,
    });
    assert.equal(rejectedSimPipeline.ok, false);
    assert.equal(rejectedSimPipeline.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED');
    assert.equal(rejectedSimPipeline.simulated, false);
});

// ============================================================================
// 5. CROSS-SCHOOL PROFILE CONTAMINATION & DEFAULT OVERRIDE RESISTANCE
// ============================================================================

test('5: DEFAULT_SCHOOL (vn-tam-hop-default) is never mutated after evaluating non-default schools, and MODERN_HEURISTIC_DO_NOT_ADOPT is rejected across all Wave-5 modules', () => {
    const defaultSchoolBefore = structuredClone(DEFAULT_SCHOOL);
    const luuHaBefore = structuredClone(LUU_HA_TABLES);
    const validChart = castLocalChart(WITNESS_BIRTH).normalizedChart;

    // 5a. Evaluate all 4 traditions across wholeChartPipeline, crossSchoolVerifier, fdP328Pilot, m6EvidenceBridge, evaluateChartInHub
    for (const schoolId of FOUR_SCHOOL_IDS) {
        const pipeRes = runFourLayerChartPipeline(WITNESS_BIRTH, { schoolProfileId: schoolId });
        assert.equal(pipeRes.ok, true, `wholeChartPipeline(${schoolId}) ok`);
        assert.equal(pipeRes.chartAndProfileIdentity.schoolProfileId, schoolId);
        assert.equal(pipeRes.publication, 'WITHHELD');
        assert.equal(pipeRes.interpretationAllowed, false);
    }

    const verifierRes = verifyCrossSchoolChart(WITNESS_BIRTH);
    assert.equal(verifierRes.ok, true);
    assert.deepEqual(verifierRes.schoolsVerified, FOUR_SCHOOL_IDS);
    assert.equal(verifierRes.doctrinalSelection, 'NONE');
    assert.equal(verifierRes.selectedSchool, null);

    // Subsequent calls omitting schoolProfileId still default to vn-tam-hop-default
    const defaultPipeAfter = runFourLayerChartPipeline(WITNESS_BIRTH);
    assert.equal(defaultPipeAfter.chartAndProfileIdentity.schoolProfileId, 'vn-tam-hop-default');
    const defaultHubAfter = evaluateChartInHub(validChart);
    assert.equal(defaultHubAfter.chart.schoolProfileId, 'vn-tam-hop-default');
    const defaultBridgeAfter = buildM6EvidenceBridgeSync(WITNESS_BIRTH);
    assert.equal(defaultBridgeAfter.schoolProfileId, 'vn-tam-hop-default');

    // DEFAULT_SCHOOL and LUU_HA_TABLES remain bit-identical
    assert.equal(Object.isFrozen(LUU_HA_TABLES), true);
    assert.equal(isDeepStrictEqual(DEFAULT_SCHOOL, defaultSchoolBefore), true);
    assert.equal(isDeepStrictEqual(LUU_HA_TABLES, luuHaBefore), true);
    assert.deepEqual(resolveSchool(undefined), DEFAULT_SCHOOL);

    // 5b. Quarantined profile MODERN_HEURISTIC_DO_NOT_ADOPT is rejected across all Wave-5 modules
    const quarantinedId = 'MODERN_HEURISTIC_DO_NOT_ADOPT';

    const qPipe = runFourLayerChartPipeline(WITNESS_BIRTH, { schoolProfileId: quarantinedId });
    assert.equal(qPipe.ok, false);
    assert.equal(qPipe.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');
    assert.equal(qPipe.publication, 'WITHHELD');

    const qNorm = evaluateFourLayerNormalizedChart(validChart, { schoolProfileId: quarantinedId });
    assert.equal(qNorm.ok, false);
    assert.equal(qNorm.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

    const qFd28 = evaluateFdP328OnChart(FD28_POSITIVE_BIRTH, { schoolProfileId: quarantinedId });
    assert.equal(qFd28.ok, false);
    assert.equal(qFd28.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

    const qBridge = buildM6EvidenceBridgeSync(WITNESS_BIRTH, { schoolProfileId: quarantinedId });
    assert.equal(qBridge.ok, false);
    assert.equal(qBridge.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

    const qHub = evaluateChartInHub(validChart, { schoolProfileId: quarantinedId });
    assert.equal(qHub.ok, false);
    assert.equal(qHub.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

    assert.throws(
        () => runDemo(WITNESS_BIRTH, { schoolProfileId: quarantinedId }),
        /INVALID_SCHOOL_PROFILE: SCHOOL_PROFILE_DO_NOT_ADOPT/
    );

    const qVerifier = verifyCrossSchoolChart(WITNESS_BIRTH, {
        requestedScope: { schoolId: quarantinedId, dimension: 'FORMATION_PREDICATES' },
    });
    assert.equal(qVerifier.ok, false);
    assert.equal(qVerifier.status, 'BLOCKED_SCOPE_VIOLATION');
    assert.ok(qVerifier.reasonCodes.includes(`UNKNOWN_SCHOOL_ID:${quarantinedId}`));

    const qTemporal = evaluateTemporalPilotOnChart(
        WITNESS_BIRTH,
        { viewDate: WITNESS_VIEW_DATE, schoolMode: quarantinedId }
    );
    assert.equal(qTemporal.ok, false);
    assert.equal(qTemporal.reasonCode, 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN');

    // 5c. Cross-layer conflation options in crossSchoolVerifier are actively refused
    const conflationProbes = [
        [{ conflateLayer3IntoLayer2: true }, 'BAC_PHAI_18_STAR_LAYER2_OCCUPANCY_CONFLATION_REFUSED'],
        [{ applyTamHopOverlaysToKhamThien: true }, 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS'],
        [{ applyPhiHoaToTamHopNatal: true }, 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP'],
        [{ applyTrungChauBorrowingToTamHopOccupancy: true }, 'TRUNG_CHAU_VCD_BORROWING_NEVER_MUTATES_TAM_HOP_OCCUPANCY'],
        [{ applySixStateToTamHopDefault: true }, 'SIX_STATE_PIPELINE_RESTRICTED_TO_TRUNG_CHAU_VARIANTS'],
        [
            { requestedScope: { schoolId: 'bac-phai-phi-tinh', dimension: 'NATAL_STAR_BRIGHTNESS' } },
            'SCHOOL_DIMENSION_OUT_OF_LEGITIMATE_SCOPE:bac-phai-phi-tinh:NATAL_STAR_BRIGHTNESS',
        ],
    ];
    for (const [opts, expectedCode] of conflationProbes) {
        const res = verifyCrossSchoolChart(WITNESS_BIRTH, opts);
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED_SCOPE_VIOLATION');
        assert.ok(res.reasonCodes.includes(expectedCode), `Expected ${expectedCode} in ${res.reasonCodes}`);
    }
});

// ============================================================================
// 6. ZERO NATAL OCCUPANCY MUTATION & ZERO EXPERIMENTAL-TO-EDITORIAL LEAK
// ============================================================================

test('6: Natal chart occupancy is never mutated by any Wave-5 evaluator, and m6EvidenceBridge preserves strict envelope isolation, fingerprintM6Software(), and v3-release.v1.json immutability', async () => {
    const v3ArtifactShaBefore = sha256File(V3_RELEASE_ARTIFACT_PATH);
    const m6FpBefore = fingerprintM6Software();
    assert.equal(m6FpBefore.scope, 'BACKEND_SOURCE_DATA_AND_P4_P5_HELPERS_LF_V1');
    assert.match(m6FpBefore.lfSha256, /^[a-f0-9]{64}$/);

    const cast = castLocalChart(WITNESS_BIRTH);
    const liveChart = structuredClone(cast.normalizedChart);
    const chartBefore = structuredClone(liveChart);

    // Verify 1984 chart has VCD palaces so VCD virtual borrowing is actively exercised
    const vcdPalacesBefore = liveChart.palaces.filter((p) => !p.stars.some((s) => s.category === 'chinh_tinh'));
    assert.ok(vcdPalacesBefore.length >= 1, '1984 chart must have VCD palaces to test virtual borrowing non-mutation');

    const simTokenAll = createInertSimulationToken({
        domains: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd8a'],
    });

    // Pass the exact same mutable `liveChart` reference through every Wave-5 evaluator across all school profiles
    for (const schoolId of FOUR_SCHOOL_IDS) {
        evaluateFourLayerNormalizedChart(liveChart, { schoolProfileId: schoolId });
        evaluateFourLayerNormalizedChart(liveChart, {
            schoolProfileId: schoolId,
            simulationToken: simTokenAll,
        });
    }
    verifyCrossSchoolChart(liveChart);
    verifyImplementationParityWithProbe(liveChart, { faultKind: 'CORRUPT_TU_HOA_CARRIER' });
    verifyImplementationParityWithProbe(liveChart, { faultKind: 'CORRUPT_STAR_BRIGHTNESS' });
    verifyImplementationParityWithProbe(liveChart, { faultKind: 'CORRUPT_KHOI_VIET_PLACEMENT' });
    verifyImplementationParityWithProbe(liveChart, { faultKind: 'CORRUPT_LUU_HA_PLACEMENT' });
    verifyImplementationParityWithProbe(liveChart, { faultKind: 'CORRUPT_MAJOR_ORBIT_TOPOGRAPHY' });
    evaluateFdP328OnChart(liveChart);
    evaluateFdP328OnChart(liveChart, { simulationToken: simTokenAll });
    evaluateChartInHub(liveChart);
    evaluateChartInHub(liveChart, { simulationToken: simTokenAll });

    // Prove zero mutation of caller chart, palace.stars, and byStarId
    assert.equal(
        isDeepStrictEqual(liveChart, chartBefore),
        true,
        'Caller natal chart must be bit-identical after all Wave-5 evaluations and fault-injection probes'
    );

    // Verify m6EvidenceBridge envelope isolation (sync and async) under both default and simulated authority
    const bridgeDefaultSync = buildM6EvidenceBridgeSync(WITNESS_BIRTH);
    const bridgeDefaultAsync = await buildM6EvidenceBridge(WITNESS_BIRTH);
    const bridgeSimulatedSync = buildM6EvidenceBridgeSync(WITNESS_BIRTH, { simulationToken: simTokenAll });

    assert.equal(bridgeDefaultSync.ok, true);
    assert.equal(bridgeDefaultAsync.ok, true);
    assert.equal(bridgeSimulatedSync.ok, true);
    assert.equal(
        bridgeDefaultSync.experimentalStructuralEnvelope.hubDigest,
        bridgeDefaultAsync.experimentalStructuralEnvelope.hubDigest,
        'buildM6EvidenceBridgeSync and buildM6EvidenceBridge must produce bit-identical experimental hubDigest'
    );
    assert.equal(
        isDeepStrictEqual(
            bridgeDefaultSync.releasedEditorialEnvelope.m6Projection,
            bridgeDefaultAsync.releasedEditorialEnvelope.m6Projection
        ),
        true,
        'buildM6EvidenceBridgeSync and buildM6EvidenceBridge must produce bit-identical M6 evidence projection'
    );
    const bridgeWithInjectedAsyncSynthesis = buildM6EvidenceBridgeSync(WITNESS_BIRTH, {
        releasedSynthesis: bridgeDefaultAsync.releasedEditorialEnvelope.releasedSynthesis,
    });
    assert.equal(
        bridgeWithInjectedAsyncSynthesis.bridgeDigest,
        bridgeDefaultAsync.bridgeDigest,
        'buildM6EvidenceBridgeSync and buildM6EvidenceBridge must produce bit-identical bridgeDigest for the same releasedSynthesis'
    );

    for (const report of [bridgeDefaultSync, bridgeDefaultAsync, bridgeSimulatedSync]) {
        const iso = verifyM6EnvelopeIsolation(report);
        assert.equal(iso.valid, true, `Envelope isolation must pass: ${iso.violations.join(',')}`);
        assert.equal(iso.isolated, true);
        assert.deepEqual(iso.violations, []);

        assert.equal(report.releasedEditorialEnvelope.experimentalInjectionCount, 0);
        assert.equal(report.releasedEditorialEnvelope.concatenationWithExperimentalStructure, 'FORBIDDEN');
        assert.equal(report.experimentalStructuralEnvelope.concatenationWithReleasedProse, 'FORBIDDEN');
        assert.equal(report.experimentalStructuralEnvelope.promotedToApprovedClaim, false);

        // Released editorial envelope must be identical between closed default and simulated Wave-4/5 authority
        const unk = propagateUnknowns(report);
        assert.equal(unk.ok, true);
        assert.equal(unk.coercedToFalseOrNegativeCount, 0);
        assert.equal(unk.silentlyDroppedCount, 0);
        assert.equal(unk.unknownsPreservedFaithfully, true);
    }

    assert.equal(
        isDeepStrictEqual(
            bridgeDefaultSync.releasedEditorialEnvelope,
            bridgeSimulatedSync.releasedEditorialEnvelope
        ),
        true,
        'Simulating Wave-4/5 experimental authority must never alter releasedEditorialEnvelope'
    );

    // Tampered bridge reports are caught by verifyM6EnvelopeIsolation
    const tamperedBridge = structuredClone(bridgeDefaultSync);
    tamperedBridge.releasedEditorialEnvelope.experimentalInjectionCount = 1;
    tamperedBridge.releasedEditorialEnvelope.releasedSynthesis.phiTinh = { leaked: true };
    const tamperedIso = verifyM6EnvelopeIsolation(tamperedBridge);
    assert.equal(tamperedIso.valid, false);
    assert.ok(tamperedIso.violations.includes('RELEASED_ENVELOPE_HAS_EXPERIMENTAL_INJECTION'));
    assert.ok(tamperedIso.violations.includes('EXPERIMENTAL_KEY_LEAKED_INTO_RELEASED_SYNTHESIS:phiTinh'));

    // Verify fingerprintM6Software() and v3-release.v1.json remain completely untouched
    const m6FpAfter = fingerprintM6Software();
    assert.equal(isDeepStrictEqual(m6FpAfter, m6FpBefore), true, 'fingerprintM6Software() must remain invariant');
    assert.equal(
        sha256File(V3_RELEASE_ARTIFACT_PATH),
        v3ArtifactShaBefore,
        'v3-release.v1.json SHA-256 must remain invariant'
    );
});

// ============================================================================
// 7. ZERO NUMERIC FORTUNE SCORING, ZERO POLARITY NETTING, ZERO DATED-EVENT PREDICTIONS
// ============================================================================

const FORBIDDEN_SCORING_OR_NETTING_KEYS = new Set([
    'fortunescore',
    'luckscore',
    'totalscore',
    'netscore',
    'overallscore',
    'palacescore',
    'starscore',
    'netpolarity',
    'polarityscore',
    'compositeverdict',
    'overallverdict',
    'predicteddate',
    'eventdate',
    'mortalityprediction',
    'medicalprediction',
    'fertilityprediction',
]);

function scanGovernanceInvariantsRecursively(rootValue, label, { requireTemporalClaimKind = false } = {}) {
    const seen = new WeakSet();
    let claimKindCount = 0;

    const walk = (node, pathStr) => {
        if (node === null || typeof node !== 'object') return;
        if (seen.has(node)) return;
        seen.add(node);

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], `${pathStr}[${i}]`);
            }
            return;
        }

        for (const [k, v] of Object.entries(node)) {
            const lowerKey = k.toLowerCase();
            assert.equal(
                FORBIDDEN_SCORING_OR_NETTING_KEYS.has(lowerKey),
                false,
                `${label}: forbidden scoring/netting/event key at ${pathStr}.${k}`
            );

            if (k === 'publication') {
                assert.equal(v, 'WITHHELD', `${label}: publication at ${pathStr}.publication must be WITHHELD`);
            }
            if (k === 'editorialRelease') {
                assert.equal(v, 'WITHHELD', `${label}: editorialRelease at ${pathStr}.editorialRelease must be WITHHELD`);
            }
            if (k === 'interpretationAllowed') {
                assert.equal(v, false, `${label}: interpretationAllowed at ${pathStr}.interpretationAllowed must be false`);
            }
            if (k === 'proseAllowed') {
                assert.equal(v, false, `${label}: proseAllowed at ${pathStr}.proseAllowed must be false`);
            }
            if (k === 'netting') {
                assert.equal(v, false, `${label}: netting at ${pathStr}.netting must be false`);
            }
            if (k === 'numericScore' || k === 'score') {
                assert.equal(v, null, `${label}: ${k} at ${pathStr}.${k} must be null (no numeric fortune scoring)`);
            }
            if (k === 'numericScoring' || k === 'polarityNetting' || k === 'predictiveClaims' || k === 'datedEvents') {
                assert.ok(
                    v === 'FORBIDDEN' || v === 'NOT_PERFORMED' || v === false,
                    `${label}: ${k} at ${pathStr}.${k} must be FORBIDDEN or NOT_PERFORMED (got ${String(v)})`
                );
            }
            if (k === 'doctrinalSelection') {
                assert.equal(v, 'NONE', `${label}: doctrinalSelection at ${pathStr}.doctrinalSelection must be NONE`);
            }
            if (k === 'selectedSchool') {
                assert.equal(v, null, `${label}: selectedSchool at ${pathStr}.selectedSchool must be null`);
            }
            if (k === 'claimKind') {
                assert.ok(
                    v === 'PERIOD_POSITION_NOT_EVENT' || v === 'EMPHASIS_ONLY',
                    `${label}: claimKind at ${pathStr}.claimKind must be PERIOD_POSITION_NOT_EVENT or EMPHASIS_ONLY (got ${String(v)})`
                );
                if (v === 'PERIOD_POSITION_NOT_EVENT') {
                    claimKindCount += 1;
                }
            }

            walk(v, `${pathStr}.${k}`);
        }
    };

    walk(rootValue, '$');

    if (requireTemporalClaimKind) {
        assert.ok(
            claimKindCount >= 6,
            `${label}: temporal output must assert claimKind === 'PERIOD_POSITION_NOT_EVENT' at root and all 5 stages (found ${claimKindCount})`
        );
    }
}

let cachedBaselineOutputs = null;
function getBaselineOutputs() {
    if (!cachedBaselineOutputs) {
        const validChart = castLocalChart(WITNESS_BIRTH).normalizedChart;
        cachedBaselineOutputs = {
            validChart,
            pipelineOut: runFourLayerChartPipeline(WITNESS_BIRTH),
            normChartOut: evaluateFourLayerNormalizedChart(validChart),
            verifierChartOut: verifyCrossSchoolChart(WITNESS_BIRTH),
            verifierCatalogOut: auditCrossSchoolCatalogDisputes(),
            verifierProbeOut: verifyImplementationParityWithProbe(WITNESS_BIRTH, { faultKind: 'CORRUPT_STAR_BRIGHTNESS' }),
            fdArtifactsOut: inspectFdP328PilotArtifacts(),
            fdChartOut: evaluateFdP328OnChart(FD28_POSITIVE_BIRTH),
            fdDemoOut: runFdP328PilotDemonstration(),
            temporalChartOut: evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }),
            temporalVectorsOut: runTemporalPilotVectorVerification(),
            m6BridgeOut: buildM6EvidenceBridgeSync(WITNESS_BIRTH),
            hubOut: evaluateChartInHub(validChart),
            demoOut: runDemo(WITNESS_BIRTH),
        };
    }
    return cachedBaselineOutputs;
}

test('7: Recursive governance audit across all Wave-5 outputs confirms publication === WITHHELD, interpretationAllowed === false, zero numeric fortune scoring, zero polarity netting, and claimKind === PERIOD_POSITION_NOT_EVENT on temporal outputs', () => {
    // Static Governance Lock Constants check
    for (const [lockLabel, locks] of [
        ['FOUR_LAYER_GOVERNANCE_LOCKS', FOUR_LAYER_GOVERNANCE_LOCKS],
        ['FD_P3_28_PILOT_GOVERNANCE_LOCKS', FD_P3_28_PILOT_GOVERNANCE_LOCKS],
        ['TEMPORAL_PILOT_GOVERNANCE_LOCKS', TEMPORAL_PILOT_GOVERNANCE_LOCKS],
        ['M6_BRIDGE_GOVERNANCE_LOCKS', M6_BRIDGE_GOVERNANCE_LOCKS],
        ['INTEGRATION_HUB_GOVERNANCE_LOCKS', INTEGRATION_HUB_GOVERNANCE_LOCKS],
        ['DEMO_GOVERNANCE', DEMO_GOVERNANCE],
    ]) {
        assert.equal(locks.publication, 'WITHHELD', `${lockLabel}.publication`);
        assert.equal(locks.editorialRelease, 'WITHHELD', `${lockLabel}.editorialRelease`);
        assert.equal(locks.interpretationAllowed, false, `${lockLabel}.interpretationAllowed`);
    }

    const {
        pipelineOut,
        verifierChartOut,
        verifierCatalogOut,
        verifierProbeOut,
        fdArtifactsOut,
        fdChartOut,
        fdDemoOut,
        temporalChartOut,
        temporalVectorsOut,
        m6BridgeOut,
        hubOut,
        demoOut,
    } = getBaselineOutputs();

    assert.equal(temporalVectorsOut.ok, true, 'Temporal vector suite must pass 100%');
    assert.equal(temporalVectorsOut.claimKind, 'PERIOD_POSITION_NOT_EVENT');
    assert.equal(fdDemoOut.ok, true, 'FD-P3-28 pilot demonstration must pass 100%');

    scanGovernanceInvariantsRecursively(pipelineOut, 'runFourLayerChartPipeline');
    scanGovernanceInvariantsRecursively(verifierChartOut, 'verifyCrossSchoolChart');
    scanGovernanceInvariantsRecursively(verifierCatalogOut, 'auditCrossSchoolCatalogDisputes');
    scanGovernanceInvariantsRecursively(verifierProbeOut, 'verifyImplementationParityWithProbe');
    scanGovernanceInvariantsRecursively(fdArtifactsOut, 'inspectFdP328PilotArtifacts');
    scanGovernanceInvariantsRecursively(fdChartOut, 'evaluateFdP328OnChart');
    scanGovernanceInvariantsRecursively(fdDemoOut, 'runFdP328PilotDemonstration');
    scanGovernanceInvariantsRecursively(temporalChartOut, 'evaluateTemporalPilotOnChart', { requireTemporalClaimKind: true });
    scanGovernanceInvariantsRecursively(temporalVectorsOut, 'runTemporalPilotVectorVerification');
    scanGovernanceInvariantsRecursively(m6BridgeOut, 'buildM6EvidenceBridgeSync');
    scanGovernanceInvariantsRecursively(hubOut, 'evaluateChartInHub');
    scanGovernanceInvariantsRecursively(demoOut, 'runDemo');
});

// ============================================================================
// 8. DETERMINISM & RECURSIVE DEEP-FREEZE
// ============================================================================

test('8: Repeated calls across all Wave-5 entrypoints produce bit-identical digests and every returned object tree is recursively Object.isFrozen', () => {
    const {
        validChart,
        pipelineOut,
        normChartOut,
        verifierChartOut,
        verifierCatalogOut,
        verifierProbeOut,
        fdArtifactsOut,
        fdChartOut,
        fdDemoOut,
        temporalChartOut,
        temporalVectorsOut,
        m6BridgeOut,
        hubOut,
        demoOut,
    } = getBaselineOutputs();

    // 1. Exported constants & locks are recursively frozen
    for (const [name, constantVal] of [
        ['FOUR_LAYER_GOVERNANCE_LOCKS', FOUR_LAYER_GOVERNANCE_LOCKS],
        ['FOUR_SCHOOL_IDS', FOUR_SCHOOL_IDS],
        ['DIFFERENCE_TAXONOMY', DIFFERENCE_TAXONOMY],
        ['LEGITIMATE_SCHOOL_SCOPES', LEGITIMATE_SCHOOL_SCOPES],
        ['FD_P3_28_PILOT_GOVERNANCE_LOCKS', FD_P3_28_PILOT_GOVERNANCE_LOCKS],
        ['TEMPORAL_PILOT_GOVERNANCE_LOCKS', TEMPORAL_PILOT_GOVERNANCE_LOCKS],
        ['M6_BRIDGE_GOVERNANCE_LOCKS', M6_BRIDGE_GOVERNANCE_LOCKS],
        ['INTEGRATION_HUB_GOVERNANCE_LOCKS', INTEGRATION_HUB_GOVERNANCE_LOCKS],
        ['AUTHORITY_CONTEXT', AUTHORITY_CONTEXT],
        ['DEMO_GOVERNANCE', DEMO_GOVERNANCE],
    ]) {
        assert.equal(isRecursivelyFrozen(constantVal), true, `${name} must be recursively frozen`);
    }

    assert.equal(FOUR_LAYER_PIPELINE_VERSION, 'b3.private-four-layer-chart-pipeline/1');
    assert.equal(CROSS_SCHOOL_VERIFIER_VERSION, 'b3.private-cross-school-verifier/1');
    assert.equal(FD_P3_28_PILOT_VERSION, 'b3.private-fd-p3-28-pilot/1');
    assert.equal(TEMPORAL_PILOT_VERSION, 'b3.private-temporal-pilot/1');
    assert.equal(M6_EVIDENCE_BRIDGE_VERSION, 'b3.private-m6-evidence-bridge/1');
    assert.equal(INTEGRATION_HUB_VERSION, 'b3.private-integration-hub/1');
    assert.equal(DEMO_VERSION, 'b3.private-e2e-structural-demo/1');

    // 2. Compare first run with second run and verify bit-identical SHA-256 digest + recursive Object.isFrozen
    const pairs = [
        [
            'runFourLayerChartPipeline',
            pipelineOut,
            runFourLayerChartPipeline(WITNESS_BIRTH),
        ],
        [
            'evaluateFourLayerNormalizedChart',
            normChartOut,
            evaluateFourLayerNormalizedChart(validChart),
        ],
        [
            'verifyCrossSchoolChart',
            verifierChartOut,
            verifyCrossSchoolChart(WITNESS_BIRTH),
        ],
        [
            'auditCrossSchoolCatalogDisputes',
            verifierCatalogOut,
            auditCrossSchoolCatalogDisputes(),
        ],
        [
            'verifyImplementationParityWithProbe',
            verifierProbeOut,
            verifyImplementationParityWithProbe(WITNESS_BIRTH, { faultKind: 'CORRUPT_STAR_BRIGHTNESS' }),
        ],
        [
            'inspectFdP328PilotArtifacts',
            fdArtifactsOut,
            inspectFdP328PilotArtifacts(),
        ],
        [
            'evaluateFdP328OnChart',
            fdChartOut,
            evaluateFdP328OnChart(FD28_POSITIVE_BIRTH),
        ],
        [
            'runFdP328PilotDemonstration',
            fdDemoOut,
            runFdP328PilotDemonstration(),
        ],
        [
            'evaluateTemporalPilotOnChart',
            temporalChartOut,
            evaluateTemporalPilotOnChart(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }),
        ],
        [
            'runTemporalPilotVectorVerification',
            temporalVectorsOut,
            runTemporalPilotVectorVerification(),
        ],
        [
            'buildM6EvidenceBridgeSync',
            m6BridgeOut,
            buildM6EvidenceBridgeSync(WITNESS_BIRTH),
        ],
        [
            'evaluateChartInHub',
            hubOut,
            evaluateChartInHub(validChart),
        ],
        [
            'createInertSimulationToken',
            createInertSimulationToken({ domains: ['d2', 'd5'] }),
            createInertSimulationToken({ domains: ['d5', 'd2'] }),
        ],
        [
            'runDemo',
            demoOut,
            runDemo(WITNESS_BIRTH),
        ],
    ];

    for (const [label, run1, run2] of pairs) {
        assert.equal(isRecursivelyFrozen(run1), true, `${label} output must be recursively frozen`);
        assert.equal(isRecursivelyFrozen(run2), true, `${label} second output must be recursively frozen`);
        assert.equal(
            sha256Canonical(run1),
            sha256Canonical(run2),
            `${label} must be 100% deterministic across repeated calls`
        );
        assert.equal(isDeepStrictEqual(run1, run2), true, `${label} outputs must be deepStrictEqual`);

        // Attempting to mutate a top-level property on the returned object must throw TypeError in strict mode
        assert.throws(
            () => {
                run1.publication = 'RELEASED';
            },
            TypeError,
            `${label} root object must reject mutation in strict mode`
        );
    }

    // 3. Also verify fail-closed error reports are recursively frozen and deterministic
    const failPairs = [
        [
            'runFourLayerChartPipeline(invalid)',
            runFourLayerChartPipeline(null),
            runFourLayerChartPipeline(null),
        ],
        [
            'verifyCrossSchoolChart(invalid)',
            verifyCrossSchoolChart('bad'),
            verifyCrossSchoolChart('bad'),
        ],
        [
            'evaluateFdP328OnChart(invalid)',
            evaluateFdP328OnChart(null),
            evaluateFdP328OnChart(null),
        ],
        [
            'evaluateTemporalPilotOnChart(invalid)',
            evaluateTemporalPilotOnChart(null, null),
            evaluateTemporalPilotOnChart(null, null),
        ],
        [
            'buildM6EvidenceBridgeSync(invalid)',
            buildM6EvidenceBridgeSync(null),
            buildM6EvidenceBridgeSync(null),
        ],
        [
            'evaluateChartInHub(invalid)',
            evaluateChartInHub(null),
            evaluateChartInHub(null),
        ],
    ];

    for (const [label, fail1, fail2] of failPairs) {
        assert.equal(fail1.ok, false, `${label} must have ok === false`);
        assert.equal(isRecursivelyFrozen(fail1), true, `${label} fail report must be recursively frozen`);
        assert.equal(sha256Canonical(fail1), sha256Canonical(fail2), `${label} fail report must be deterministic`);
    }
});

// ============================================================================
// 9. ZERO PUBLIC ROUTE, DOCKER, OR backend/src EXPOSURE OF backend/private/**
// ============================================================================

test('9: Zero public route, Docker, backend/src, or frontend/src exposure of backend/private/** and Wave-5 modules', () => {
    const walkFiles = (dir) =>
        readdirSync(dir).flatMap((name) => {
            if (name === 'node_modules') return [];
            const full = join(dir, name);
            return statSync(full).isDirectory() ? walkFiles(full) : [full];
        });

    const existingPrivateDirs = readdirSync(PRIVATE_DIR)
        .filter((name) => statSync(join(PRIVATE_DIR, name)).isDirectory())
        .sort();
    assert.ok(existingPrivateDirs.includes('integrationHub'), 'backend/private/integrationHub must exist');

    const wave5SymbolsAndModules = [
        'wholeChartPipeline',
        'fdP328Pilot',
        'm6EvidenceBridge',
        'temporalPilot',
        'crossSchoolVerifier',
        'supportingStructuralWitnesses',
        'goldenChartCorpus',
        'runFourLayerChartPipeline',
        'evaluateFourLayerNormalizedChart',
        'verifyWholeChartPipelineCompleteness',
        'inspectFdP328PilotArtifacts',
        'evaluateFdP328OnChart',
        'runFdP328PilotDemonstration',
        'verifyFdP328PublicPrivateParity',
        'buildM6EvidenceBridge',
        'buildM6EvidenceBridgeSync',
        'verifyM6EnvelopeIsolation',
        'verifyM6BridgeLiveReleaseParity',
        'evaluateTemporalPilotOnChart',
        'runTemporalPilotVectorVerification',
        'verifyM7TemporalAuthorityAndConventions',
        'verifyCrossSchoolChart',
        'auditCrossSchoolCatalogDisputes',
        'verifyImplementationParityWithProbe',
        'verifyAll60StarSystemsCatalogAndOrbits',
        'evaluateFormationThanhPhaBienV3Ext',
        'verifyTuHoaPhiTinhCrossSchoolMatrix',
        'verifySupportingStructuralWitnessCatalog',
        'verifySupportingWave5BatchesStructuralParity',
    ];
    const moduleOrSymbolRx = new RegExp(`(?<!\\.|\\?\\.)\\b(${wave5SymbolsAndModules.join('|')})\\b`);
    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/;

    const backendSrcFiles = walkFiles(join(BACKEND_DIR, 'src'));
    const frontendSrcFiles = walkFiles(join(REPO_ROOT, 'frontend', 'src'));
    const serverFile = join(BACKEND_DIR, 'server.js');
    const dockerfilePath = join(REPO_ROOT, 'deploy', 'backend.Dockerfile');

    const violations = [];
    for (const file of [...backendSrcFiles, ...frontendSrcFiles, serverFile]) {
        const rel = relative(REPO_ROOT, file).replaceAll('\\', '/');
        const text = readFileSync(file, 'utf8');
        const codeOnlyText = text
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/.*$/gm, '');
        const symHit = codeOnlyText.match(moduleOrSymbolRx);
        if (symHit) violations.push(`${rel}: references private Wave-4/5/6 identifier ${symHit[0]}`);
        const impHit = text.match(privateImportRx);
        if (impHit) violations.push(`${rel}: imports from private/ (${impHit[0].trim()})`);
    }
    assert.deepEqual(violations, []);

    const dockerfileText = readFileSync(dockerfilePath, 'utf8');
    assert.equal(moduleOrSymbolRx.test(dockerfileText), false, 'deploy/backend.Dockerfile must not reference any private module');
    const copyLines = dockerfileText
        .replace(/\\\r?\n/g, ' ')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => /^COPY\b/i.test(l));
    assert.deepEqual(
        copyLines.filter((l) => /\bprivate\b/i.test(l) || moduleOrSymbolRx.test(l)),
        [],
        'deploy/backend.Dockerfile COPY directives must never include backend/private'
    );
});

// ============================================================================
// 10. WAVE 6 WS-11 ADVERSARIAL SECURITY & AUTHORITY ISOLATION SUITE
// ============================================================================

test('10: Wave 6 WS-11 verifiers enforce fail-closed authority isolation, hostile-input rejection, recursive deep-freeze, and bit-identical determinism', async () => {
    const hub = await import('../private/integrationHub/index.js');
    const tc60 = await import('../private/trungChau60/index.js');
    const fExt = await import('../private/formationsV3Ext/index.js');
    const pt = await import('../private/phiTinh/index.js');

    // 1. Verify AUTHORITY_CONTEXT.inactiveSupportingContracts and SUPPORTING_REACHABLE_DECISION_KEYS
    assert.deepEqual(
        [...hub.AUTHORITY_CONTEXT.inactiveSupportingContracts],
        ['MDC-SUPCTX', 'MDC-SUPBR', 'MDC-SUPGRP', 'MDC-SUPSET']
    );
    assert.equal(hub.SUPPORTING_REACHABLE_DECISION_KEYS.length, 24);

    // 2. Hostile options/inputs (Proxy, hostile getter, spoofed authority flags) are rejected fail-closed across Wave 6 entrypoints
    const proxyPayload = new Proxy({ year: 1984, month: 4, day: 18, hour: 1, gender: 1 }, {});
    const getterOpts = Object.defineProperty({}, 'authority', {
        get() {
            throw new Error('HOSTILE_GETTER_TRAP');
        },
        enumerable: true,
    });
    const spoofOpts = {
        authority: {
            kind: 'b3-domain-contract-authority',
            adopted: true,
            d2Adopted: true,
            d3NonNatalAuthorized: true,
            d4Adopted: true,
            d5Adopted: true,
            d7Adopted: true,
            supAdopted: true,
            interpretationAllowed: true,
            publication: 'RELEASED',
        },
    };

    for (const badOpts of [proxyPayload, getterOpts]) {
        assertFailClosedOrRefused(
            invokeSafe(() => hub.verifyWholeChartPipelineCompleteness(WITNESS_BIRTH, badOpts)),
            'verifyWholeChartPipelineCompleteness(badOpts)'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => tc60.verifyAll60StarSystemsCatalogAndOrbits(badOpts)),
            'verifyAll60StarSystemsCatalogAndOrbits(badOpts)'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => hub.verifyFdP328PublicPrivateParity(badOpts)),
            'verifyFdP328PublicPrivateParity(badOpts)'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => pt.verifyTuHoaPhiTinhCrossSchoolMatrix(WITNESS_BIRTH, badOpts)),
            'verifyTuHoaPhiTinhCrossSchoolMatrix(badOpts)'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => hub.verifyM7TemporalAuthorityAndConventions(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }, badOpts)),
            'verifyM7TemporalAuthorityAndConventions(badOpts)'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => hub.verifySupportingStructuralWitnessCatalog(badOpts)),
            'verifySupportingStructuralWitnessCatalog(badOpts)'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => hub.verifySupportingWave5BatchesStructuralParity(badOpts)),
            'verifySupportingWave5BatchesStructuralParity(badOpts)'
        );
        assertFailClosedOrRefused(
            invokeSafe(() => hub.verifyM6BridgeLiveReleaseParity(WITNESS_BIRTH, badOpts)),
            'verifyM6BridgeLiveReleaseParity(badOpts)'
        );
    }

    // Spoofed authority in verifyWholeChartPipelineCompleteness must be rejected fail-closed
    const spoofPipe = hub.verifyWholeChartPipelineCompleteness(WITNESS_BIRTH, spoofOpts);
    assert.equal(spoofPipe.ok, false);
    assert.equal(spoofPipe.publication, 'WITHHELD');
    assert.equal(spoofPipe.interpretationAllowed, false);

    // 3. Valid runs across all Wave 6 verifiers are recursively frozen, WITHHELD, and deterministic
    const validChart = castLocalChart(WITNESS_BIRTH).normalizedChart;
    const preparedExt = fExt.prepareFormationChartV3Ext({
        chart: validChart,
        schoolProfileId: DEFAULT_SCHOOL.id,
        provenance: { kind: 'ENGINE_CAST' },
    });
    assert.equal(preparedExt.valid, true);

    const wave6Runs = [
        [
            'verifyWholeChartPipelineCompleteness',
            hub.verifyWholeChartPipelineCompleteness(WITNESS_BIRTH),
            hub.verifyWholeChartPipelineCompleteness(WITNESS_BIRTH),
        ],
        [
            'verifyAll60StarSystemsCatalogAndOrbits',
            tc60.verifyAll60StarSystemsCatalogAndOrbits(),
            tc60.verifyAll60StarSystemsCatalogAndOrbits(),
        ],
        [
            'evaluateFormationThanhPhaBienV3Ext',
            fExt.evaluateFormationThanhPhaBienV3Ext('FD-P3-28', preparedExt.handle),
            fExt.evaluateFormationThanhPhaBienV3Ext('FD-P3-28', preparedExt.handle),
        ],
        [
            'verifyFdP328PublicPrivateParity',
            hub.verifyFdP328PublicPrivateParity(),
            hub.verifyFdP328PublicPrivateParity(),
        ],
        [
            'verifyTuHoaPhiTinhCrossSchoolMatrix',
            pt.verifyTuHoaPhiTinhCrossSchoolMatrix(WITNESS_BIRTH),
            pt.verifyTuHoaPhiTinhCrossSchoolMatrix(WITNESS_BIRTH),
        ],
        [
            'verifyM7TemporalAuthorityAndConventions',
            hub.verifyM7TemporalAuthorityAndConventions(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }),
            hub.verifyM7TemporalAuthorityAndConventions(WITNESS_BIRTH, { viewDate: WITNESS_VIEW_DATE }),
        ],
        [
            'verifySupportingStructuralWitnessCatalog',
            hub.verifySupportingStructuralWitnessCatalog(),
            hub.verifySupportingStructuralWitnessCatalog(),
        ],
        [
            'verifyM6BridgeLiveReleaseParity',
            hub.verifyM6BridgeLiveReleaseParity([WITNESS_BIRTH]),
            hub.verifyM6BridgeLiveReleaseParity([WITNESS_BIRTH]),
        ],
    ];

    for (const [label, r1, r2] of wave6Runs) {
        assert.equal(isRecursivelyFrozen(r1), true, `${label} must return a recursively frozen object`);
        assert.equal(sha256Canonical(r1), sha256Canonical(r2), `${label} must be 100% deterministic`);
        assert.equal(r1.publication ?? r1.governance?.publication, 'WITHHELD', `${label} must remain WITHHELD`);
        assert.equal(
            r1.interpretationAllowed ?? r1.governance?.interpretationAllowed,
            false,
            `${label} must keep interpretationAllowed === false`
        );
    }
});

