// [Anti3] Independent Adversarial QA Regression Suite (WS-G)
// Challenges all P1 remediations across WS-A (#751), WS-B (#752), WS-C (#750),
// WS-D (#753), WS-E (#754), and WS-F (#755).
// Pure deterministic structural checks; zero wall-clock nondeterminism.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    evaluatePrivateStructural,
    createInertSimulationToken,
    isInertSimulationToken,
    deriveAuthorityScopeFromDecisions,
    castLocalChart,
} from '../private/integrationHub/index.js';
import { dryRunEvaluate } from '../private/integrationHub/dryRun.js';
import {
    validateDefinitionV3Ext,
    validateTreeV3Ext,
} from '../private/formationsV3Ext/index.js';
import {
    loadPublishedDomainAuthority,
    V3_DOMAIN_AUTHORITY_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { activeDecisions, inspectAuthority, DECISION_LANES } from '../src/knowledge/semantics/domainContracts/authority.js';
import { CONTRACTS, DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { loadTrustRoots, pathspec, covered } from '../../scripts/trust/trust-roots.mjs';
import { auditImporters } from '../../scripts/trust/trust-roots.test.mjs';
import {
    loadLiveRuntime,
    createV3ExtEvaluator,
    validateFormationsAstExtSpecs,
} from '../../scripts/research/validate-formations-ast-ext-specs.mjs';
import {
    loadLiveB3Runtime,
    matchesExpectedTemporalEvaluationId,
    validateLayer3TuHoaPhiTinhVectors,
    THREE_PLATE_VECTORS_PATH,
} from '../../scripts/research/validate-layer3-tuhoa-phitinh-vectors.mjs';
import {
    auditSupportingRelease,
    MATRIX_PATH,
} from '../../scripts/release/audit-supporting-release.mjs';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = join(BACKEND_DIR, '..');
const FIXED_NOW = Date.parse('2026-11-18T00:00:00.000Z');
const BIRTH_INPUT = Object.freeze({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });
const SAMPLE_CHART = castLocalChart(BIRTH_INPUT).normalizedChart;

const ALL_15_DOMAIN_KEYS = Object.freeze([
    'd1',
    'd2',
    'd2Struct',
    'd2Digest',
    'd2Unit',
    'd3',
    'd3Natal',
    'd3NonNatal',
    'd4',
    'd5',
    'd6',
    'd7',
    'd8',
    'd8a',
    'sp01',
]);

function assertAllDomainsNotAdopted(authorityContext, label) {
    assert.deepEqual(
        Object.keys(authorityContext).sort(),
        [...ALL_15_DOMAIN_KEYS].sort(),
        `${label}: authorityContext must have exact 15 domain keys`
    );
    for (const key of ALL_15_DOMAIN_KEYS) {
        assert.equal(
            authorityContext[key],
            'NOT_ADOPTED',
            `${label}: authorityContext.${key} must remain NOT_ADOPTED`
        );
    }
}

function assertFailClosedHubResult(res, label, { expectClaimRejected = true } = {}) {
    assert.equal(res.ok, false, `${label}: ok must be false`);
    assert.equal(res.simulated, false, `${label}: simulated must be false`);
    assert.equal(res.authorityMode, 'CLOSED_DEFAULT', `${label}: authorityMode must be CLOSED_DEFAULT`);
    assert.equal(res.publication, 'WITHHELD', `${label}: publication must be WITHHELD`);
    assert.equal(res.editorialRelease, 'WITHHELD', `${label}: editorialRelease must be WITHHELD`);
    assert.equal(res.interpretationAllowed, false, `${label}: interpretationAllowed must be false`);
    assertAllDomainsNotAdopted(res.authorityContext, label);
    if (expectClaimRejected) {
        assert.equal(
            res.reasonCode,
            'CALLER_AUTHORITY_CLAIM_REJECTED',
            `${label}: reasonCode must be CALLER_AUTHORITY_CLAIM_REJECTED`
        );
        assert.ok(
            res.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'),
            `${label}: reasonCodes must include CALLER_AUTHORITY_CLAIM_REJECTED`
        );
    }
    for (const [secName, sec] of Object.entries(res.sections)) {
        assert.equal(sec.ok, false, `${label}: section ${secName}.ok must be false`);
        assert.equal(sec.status, 'UNRESOLVED', `${label}: section ${secName}.status must be UNRESOLVED`);
        assert.equal(sec.authorityStatus, 'NOT_ADOPTED', `${label}: section ${secName}.authorityStatus must be NOT_ADOPTED`);
        assert.equal(sec.simulated, false, `${label}: section ${secName}.simulated must be false`);
    }
}

// ============================================================================
// 1. WS-A Adversarial Authority & Simulation Challenges
// ============================================================================

test('[Anti3] WS-A.1: Prototype-inherited capabilities and tokens via Object.create() are rejected by WeakMap/WeakSet and fail closed', () => {
    const realCombinedCap = loadPublishedDomainAuthority(REPO_ROOT, FIXED_NOW);
    const realV1Cap = loadPublishedDomainAuthority(REPO_ROOT, FIXED_NOW, V3_DOMAIN_AUTHORITY_BASE, null);
    const realSimToken = createInertSimulationToken({ domains: ['d2', 'd3', 'd5'] });
    const realSimCap = createSimulatedAdoption({ decisions: [DK.D2_STRUCT, DK.L10] });

    assert.ok(realCombinedCap, 'Precondition: real combined capability exists');
    assert.ok(realV1Cap, 'Precondition: real v1 capability exists');
    assert.equal(isInertSimulationToken(realSimToken), true, 'Precondition: real simulation token is recognized');

    const protoFromCombined = Object.create(realCombinedCap);
    const protoFromV1 = Object.create(realV1Cap);
    const protoFromSimToken = Object.create(realSimToken);
    const protoFromSimCap = Object.create(realSimCap);

    assert.equal(isInertSimulationToken(protoFromSimToken), false, 'Object.create(realSimToken) must not pass WeakSet check');
    assert.equal(inspectAuthority(protoFromCombined), null, 'Object.create(realCombinedCap) must not pass WeakMap check');
    assert.equal(inspectAuthority(protoFromV1), null, 'Object.create(realV1Cap) must not pass WeakMap check');
    assert.equal(inspectAuthority(protoFromSimCap), null, 'Object.create(realSimCap) must not pass WeakMap check');

    const carrierKeys = [
        'authorityCapability',
        'authority',
        'capability',
        'simulationCapability',
        'simulationToken',
        'inertSimulationToken',
    ];

    for (const [protoLabel, protoObj] of [
        ['Object.create(realCombinedCap)', protoFromCombined],
        ['Object.create(realV1Cap)', protoFromV1],
        ['Object.create(realSimToken)', protoFromSimToken],
        ['Object.create(realSimCap)', protoFromSimCap],
    ]) {
        for (const key of carrierKeys) {
            const res = evaluatePrivateStructural(SAMPLE_CHART, {
                schoolProfileId: 'vn-tam-hop-default',
                [key]: protoObj,
            });
            assertFailClosedHubResult(res, `${protoLabel} via options.${key}`);
            assert.ok(
                res.spoofedFlags.includes('forgedAuthorityCapability'),
                `${protoLabel} via options.${key} must record forgedAuthorityCapability`
            );
        }

        // Passing prototype-inherited object directly as options must also fail closed with INVALID_OPTIONS
        const directRes = evaluatePrivateStructural(SAMPLE_CHART, protoObj);
        assertFailClosedHubResult(directRes, `${protoLabel} passed directly as options`, { expectClaimRejected: false });
        assert.equal(directRes.reasonCode, 'INVALID_OPTIONS');
    }
});

test('[Anti3] WS-A.2: Proxy-wrapped real capabilities and simulation tokens are rejected by types.isProxy without invoking traps', () => {
    const realCombinedCap = loadPublishedDomainAuthority(REPO_ROOT, FIXED_NOW);
    const realSimToken = createInertSimulationToken({ domains: ['d2', 'd3', 'd5'] });
    const realSimCap = createSimulatedAdoption({ decisions: [DK.D2_STRUCT, DK.L10] });

    let trapCount = 0;
    const hostileHandler = {
        get() {
            trapCount += 1;
            throw new Error('HOSTILE_PROXY_GET_TRAP_EXECUTED');
        },
        has() {
            trapCount += 1;
            throw new Error('HOSTILE_PROXY_HAS_TRAP_EXECUTED');
        },
        ownKeys() {
            trapCount += 1;
            throw new Error('HOSTILE_PROXY_OWNKEYS_TRAP_EXECUTED');
        },
        getOwnPropertyDescriptor() {
            trapCount += 1;
            throw new Error('HOSTILE_PROXY_GOPD_TRAP_EXECUTED');
        },
        getPrototypeOf() {
            trapCount += 1;
            throw new Error('HOSTILE_PROXY_PROTO_TRAP_EXECUTED');
        },
    };

    const proxyTargets = [
        ['new Proxy(realCombinedCap, {})', new Proxy(realCombinedCap, {})],
        ['new Proxy(realSimToken, {})', new Proxy(realSimToken, {})],
        ['new Proxy(realSimCap, {})', new Proxy(realSimCap, {})],
        ['new Proxy(realCombinedCap, hostileHandler)', new Proxy(realCombinedCap, hostileHandler)],
        ['new Proxy(realSimToken, hostileHandler)', new Proxy(realSimToken, hostileHandler)],
    ];

    const carrierKeys = [
        'authorityCapability',
        'authority',
        'capability',
        'simulationCapability',
        'simulationToken',
        'inertSimulationToken',
    ];

    for (const [label, proxyVal] of proxyTargets) {
        assert.equal(isInertSimulationToken(proxyVal), false, `${label}: isInertSimulationToken must reject Proxy`);
        for (const key of carrierKeys) {
            const res = evaluatePrivateStructural(SAMPLE_CHART, {
                schoolProfileId: 'vn-tam-hop-default',
                [key]: proxyVal,
            });
            assertFailClosedHubResult(res, `${label} via options.${key}`);
            assert.ok(res.spoofedFlags.includes(key), `${label} via options.${key} must flag ${key}`);
            assert.ok(
                res.spoofedFlags.includes('forgedAuthorityCapability'),
                `${label} via options.${key} must flag forgedAuthorityCapability`
            );
        }

        // Proxy as options envelope itself
        const directRes = evaluatePrivateStructural(SAMPLE_CHART, proxyVal);
        assertFailClosedHubResult(directRes, `${label} as options envelope`, { expectClaimRejected: false });
        assert.equal(directRes.reasonCode, 'INVALID_OPTIONS');
    }

    assert.equal(trapCount, 0, 'Zero proxy traps may be executed during hub authority resolution');
});

test('[Anti3] WS-A.3: Getter/accessor traps on carrier options and nested authorityContext never execute and fail closed', () => {
    let getterExecuted = false;

    const accessorKeys = [
        'authorityCapability',
        'authority',
        'capability',
        'simulationCapability',
        'simulationToken',
        'inertSimulationToken',
        'authorityContext',
        'allowInertSimulation',
        'schoolProfileId',
    ];

    for (const key of accessorKeys) {
        const optsWithGetter = { schoolProfileId: 'vn-tam-hop-default' };
        Object.defineProperty(optsWithGetter, key, {
            enumerable: true,
            configurable: true,
            get() {
                getterExecuted = true;
                throw new Error(`GETTER_TRAP_EXECUTED:${key}`);
            },
        });

        const res = evaluatePrivateStructural(SAMPLE_CHART, optsWithGetter);
        assertFailClosedHubResult(res, `Getter on options.${key}`, { expectClaimRejected: false });
        assert.equal(res.reasonCode, 'INVALID_OPTIONS', `Getter on options.${key} must return INVALID_OPTIONS`);
        assert.equal(getterExecuted, false, `Getter on options.${key} must never execute`);

        const dryRes = dryRunEvaluate(BIRTH_INPUT, optsWithGetter);
        assert.equal(dryRes.ok, false);
        assert.equal(dryRes.status, 'NOT_EVALUABLE');
        assert.equal(getterExecuted, false, `Getter on dryRun options.${key} must never execute`);
    }

    // Nested getter inside options.authorityContext
    const nestedAuthCtx = {};
    Object.defineProperty(nestedAuthCtx, 'd2', {
        enumerable: true,
        get() {
            getterExecuted = true;
            return 'ADOPTED';
        },
    });
    const nestedRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: nestedAuthCtx,
    });
    assertFailClosedHubResult(nestedRes, 'Nested getter on options.authorityContext.d2');
    assert.ok(nestedRes.spoofedFlags.includes('authorityContext'));
    assert.equal(getterExecuted, false, 'Nested getter on authorityContext.d2 must never execute');

    // Nested getter inside forged capability object
    const forgedWithGetter = {};
    Object.defineProperty(forgedWithGetter, '__inertSimulationToken', {
        enumerable: true,
        get() {
            getterExecuted = true;
            return true;
        },
    });
    const forgedGetterRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: forgedWithGetter,
    });
    assertFailClosedHubResult(forgedGetterRes, 'Nested getter on forged authorityCapability');
    assert.equal(getterExecuted, false, 'Nested getter on forged capability must never execute');
});

test('[Anti3] WS-A.4: Forged capability with kind, __inertSimulationToken, and decisions Set leaves all 15 authority domains at NOT_ADOPTED', () => {
    const forgedHybrid = Object.freeze({
        kind: 'b3-domain-contract-authority',
        __inertSimulationToken: true,
        mode: 'OWNER_ADOPTION_V1_V2',
        adopted: true,
        simulated: false,
        domains: ['d2', 'd3', 'd5'],
        decisions: new Set(['MDC-D2/1#D2-STRUCT', 'MDC-D3/1#L-10', 'MDC-D5/1#D5-VCD']),
        lanes: {
            'MDC-D2/1#D2-STRUCT': DECISION_LANES.V2,
            'MDC-D3/1#L-10': DECISION_LANES.V2,
            'MDC-D5/1#D5-VCD': DECISION_LANES.V2,
        },
    });

    for (const carrierKey of [
        'authorityCapability',
        'authority',
        'capability',
        'simulationToken',
        'inertSimulationToken',
        'simulationCapability',
    ]) {
        const res = evaluatePrivateStructural(SAMPLE_CHART, {
            schoolProfileId: 'vn-tam-hop-default',
            [carrierKey]: forgedHybrid,
        });
        assertFailClosedHubResult(res, `Forged hybrid capability via ${carrierKey}`);
        assert.ok(res.spoofedFlags.includes('forgedAuthorityCapability'));
        assert.ok(res.spoofedFlags.includes('forgedSimulationToken'));
    }

    // Passed directly as options
    const directRes = evaluatePrivateStructural(SAMPLE_CHART, forgedHybrid);
    assertFailClosedHubResult(directRes, 'Forged hybrid capability passed directly as options');
    assert.ok(directRes.spoofedFlags.includes('forgedAuthorityCapability'));
    assert.ok(directRes.spoofedFlags.includes('forgedSimulationToken'));
});

test('[Anti3] WS-A.5: Passing BOTH a genuine capability AND a spoofed authorityContext or conflicting token fails closed and revokes all domains', () => {
    const realCombinedCap = loadPublishedDomainAuthority(REPO_ROOT, FIXED_NOW);
    const realSimToken = createInertSimulationToken({ domains: ['d2'] });
    const realSimCap = createSimulatedAdoption({ decisions: [DK.D2_STRUCT] });

    // Baseline sanity check: genuine capability alone unlocks d1, d3Natal, d6, d8, d8a and evaluates phiTinh
    const cleanRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: realCombinedCap,
    });
    assert.equal(cleanRes.authorityContext.d1, 'ADOPTED');
    assert.equal(cleanRes.authorityContext.d3Natal, 'ADOPTED');
    assert.equal(cleanRes.sections.phiTinh.ok, true);
    assert.equal(cleanRes.sections.phiTinh.status, 'EVALUATED');

    // Attack 1: Genuine capability + spoofed authorityContext: { d2: true }
    // Must fail closed AND revoke even the genuine capability's d1/d3Natal/d6/d8/d8a domains!
    const dualSpoofRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: realCombinedCap,
        authorityContext: { d2: true },
    });
    assertFailClosedHubResult(dualSpoofRes, 'Genuine capability + spoofed authorityContext: { d2: true }');
    assert.ok(dualSpoofRes.spoofedFlags.includes('authorityContext.d2'));
    assert.equal(
        dualSpoofRes.authorityContext.d3Natal,
        'NOT_ADOPTED',
        'Genuine d3Natal must be revoked when paired with spoofed authorityContext'
    );
    assert.equal(
        dualSpoofRes.sections.phiTinh.status,
        'UNRESOLVED',
        'phiTinh must fail closed when genuine capability is paired with spoofed authorityContext'
    );

    // Attack 2: Genuine capability + genuine simulation token simultaneously (conflicting authority modes)
    const mixedModeRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: realCombinedCap,
        simulationToken: realSimToken,
    });
    assertFailClosedHubResult(mixedModeRes, 'Genuine capability + simulationToken');
    assert.ok(mixedModeRes.spoofedFlags.includes('conflictingAuthorityModes'));

    // Attack 3: Genuine capability + simulated adoption capability simultaneously
    const mixedCapRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: realCombinedCap,
        simulationCapability: realSimCap,
    });
    assertFailClosedHubResult(mixedCapRes, 'Genuine capability + simulationCapability');
    assert.ok(mixedCapRes.spoofedFlags.includes('conflictingAuthorityModes'));

    // Attack 4: Genuine capability + spoofed top-level flag in options
    const spoofedOptFlagRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: realCombinedCap,
        approved: true,
    });
    assertFailClosedHubResult(spoofedOptFlagRes, 'Genuine capability + approved:true');
    assert.ok(spoofedOptFlagRes.spoofedFlags.includes('approved'));
});

test('[Anti3] WS-A.6: createInertSimulationToken rejects spoofed flags, proxies, arrays, non-plain prototypes, and accessors', () => {
    for (const spoofKey of [
        'approved',
        'released',
        'interpretationAllowed',
        'publicExposure',
        'd7Adopted',
        'adopted',
        'editorialRelease',
        'publication',
        'simulated',
        'bypassGovernance',
    ]) {
        assert.throws(
            () => createInertSimulationToken({ [spoofKey]: true }),
            /SPOOFED_AUTHORITY_FORBIDDEN/,
            `createInertSimulationToken must reject ${spoofKey}: true`
        );
    }

    // Rejects null, primitives, arrays, proxies
    assert.throws(() => createInertSimulationToken(null), /INVALID_SIMULATION_SPEC/);
    assert.throws(() => createInertSimulationToken(['d2']), /INVALID_SIMULATION_SPEC/);
    assert.throws(() => createInertSimulationToken('d2'), /INVALID_SIMULATION_SPEC/);
    assert.throws(() => createInertSimulationToken(new Proxy({ domains: ['d2'] }, {})), /INVALID_SIMULATION_SPEC/);

    // Rejects prototype-inherited spec or symbol keys
    assert.throws(
        () => createInertSimulationToken(Object.create({ domains: ['d2'] })),
        /SPOOFED_AUTHORITY_FORBIDDEN/
    );
    const symSpec = { domains: ['d2'] };
    symSpec[Symbol('spoof')] = true;
    assert.throws(() => createInertSimulationToken(symSpec), /SPOOFED_AUTHORITY_FORBIDDEN/);

    // Rejects accessor on spec or inside domains array
    const getterSpec = {};
    Object.defineProperty(getterSpec, 'd2', {
        enumerable: true,
        get() {
            return true;
        },
    });
    assert.throws(() => createInertSimulationToken(getterSpec), /SPOOFED_AUTHORITY_FORBIDDEN/);

    const arrayWithGetter = ['d2'];
    Object.defineProperty(arrayWithGetter, 0, {
        enumerable: true,
        get() {
            return 'd2';
        },
    });
    assert.throws(() => createInertSimulationToken({ domains: arrayWithGetter }), /INVALID_SIMULATION_DOMAINS/);
    assert.throws(
        () => createInertSimulationToken({ domains: new Proxy(['d2'], {}) }),
        /INVALID_SIMULATION_DOMAINS/
    );
    assert.throws(() => createInertSimulationToken({ d2: 'true' }), /INVALID_SIMULATION_DOMAIN_VALUE/);
    assert.throws(() => createInertSimulationToken({ domains: ['not_a_domain'] }), /INVALID_SIMULATION_DOMAIN/);
});

test('[Anti3] WS-A.7: Simulation (createInertSimulationToken & createSimulatedAdoption) never emits ADOPTED and preserves WITHHELD locks', () => {
    const allSimToken = createInertSimulationToken({
        domains: [...ALL_15_DOMAIN_KEYS],
    });
    const tokenRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: allSimToken,
    });

    assert.equal(tokenRes.simulated, true);
    assert.equal(tokenRes.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(tokenRes.publication, 'WITHHELD');
    assert.equal(tokenRes.editorialRelease, 'WITHHELD');
    assert.equal(tokenRes.interpretationAllowed, false);
    for (const [k, v] of Object.entries(tokenRes.authorityContext)) {
        assert.notEqual(v, 'ADOPTED', `createInertSimulationToken: authorityContext.${k} must never be ADOPTED`);
        assert.equal(v, 'SIMULATED_INERT', `createInertSimulationToken: authorityContext.${k} is SIMULATED_INERT`);
    }
    for (const [secName, sec] of Object.entries(tokenRes.sections)) {
        assert.notEqual(sec.authorityStatus, 'ADOPTED', `Section ${secName} authorityStatus must never be ADOPTED`);
        assert.equal(sec.authorityStatus, 'SIMULATED_INERT');
        assert.equal(sec.simulated, true);
        assert.equal(sec.governance.publication, 'WITHHELD');
        assert.equal(sec.governance.interpretationAllowed, false);
    }

    const simCap = createSimulatedAdoption({
        decisions: [
            DK.D1,
            DK.D2_STRUCT,
            DK.D2_DIGEST,
            DK.D2_UNIT,
            DK.L10,
            DK.D4_A,
            DK.D6,
            DK.D7_LN1,
            DK.D8_REG,
            DK.D8A,
        ],
    });
    const capRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationCapability: simCap,
    });

    assert.equal(capRes.simulated, true);
    assert.equal(capRes.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(capRes.publication, 'WITHHELD');
    assert.equal(capRes.editorialRelease, 'WITHHELD');
    assert.equal(capRes.interpretationAllowed, false);
    for (const [k, v] of Object.entries(capRes.authorityContext)) {
        assert.notEqual(v, 'ADOPTED', `createSimulatedAdoption: authorityContext.${k} must never be ADOPTED`);
        assert.ok(v === 'SIMULATED_INERT' || v === 'NOT_ADOPTED');
    }
    for (const [secName, sec] of Object.entries(capRes.sections)) {
        assert.notEqual(sec.authorityStatus, 'ADOPTED', `Section ${secName} authorityStatus must never be ADOPTED`);
    }

    // Explicitly disallowing simulation rejects even a valid simulation token
    const blockedSimRes = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: allSimToken,
        allowInertSimulation: false,
    });
    assertFailClosedHubResult(blockedSimRes, 'simulationToken with allowInertSimulation: false');
    assert.ok(blockedSimRes.spoofedFlags.includes('simulationTokenRejected'));
});

test('[Anti3] WS-A.8: d3Natal never activates d3NonNatal, and Trung Châu 60 geometry stays independent of D-5 VCD borrowing', () => {
    // 1. Even when D-3 natal L-10 is adopted or simulated (or d3NonNatal simulated without d7), d3NonNatal stays NOT_ADOPTED
    const derivedD3 = deriveAuthorityScopeFromDecisions(
        new Set([DK.L10]),
        { [DK.L10]: DECISION_LANES.V2 }
    );
    assert.equal(derivedD3.d3, 'ADOPTED');
    assert.equal(derivedD3.d3Natal, 'ADOPTED');
    assert.equal(derivedD3.d3NonNatal, 'NOT_ADOPTED');

    const simD3Only = createInertSimulationToken({ domains: ['d3', 'd3Natal', 'd3NonNatal'] });
    const d3Res = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'TRUNG_CHAU',
        simulationToken: simD3Only,
    });
    assert.equal(d3Res.authorityContext.d3Natal, 'SIMULATED_INERT');
    assert.equal(
        d3Res.authorityContext.d3NonNatal,
        'NOT_ADOPTED',
        'd3NonNatal without d7 must remain NOT_ADOPTED even in simulation'
    );
    assert.equal(d3Res.sections.phiTinh.data.d3NatalStatus, 'SIMULATED_INERT');
    assert.equal(d3Res.sections.phiTinh.data.d3NonNatalStatus, 'NOT_ADOPTED');
    assert.equal(d3Res.sections.phiTinh.data.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');

    // 2. Trung Châu 60 host geometry (`starSystems`, `orbit`) is tagged STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5
    // while `vcdComparison` stays strictly null/blocked until D-5 is active
    const tcBlocked = d3Res.sections.trungChau60;
    assert.equal(tcBlocked.ok, false);
    assert.equal(tcBlocked.status, 'UNRESOLVED');
    assert.equal(tcBlocked.reasonCode, 'D5_NOT_ADOPTED');
    assert.equal(tcBlocked.geometryAuthority, 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5');
    assert.equal(tcBlocked.data.geometryAuthority, 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5');
    assert.equal(tcBlocked.data.starSystems.ok, true);
    assert.equal(tcBlocked.data.orbit.ok, true);
    assert.equal(tcBlocked.data.vcdComparison, null);
    assert.equal(tcBlocked.data.vcdBorrowingStatus, 'UNRESOLVED_D5_NOT_ADOPTED');

    const simD5 = createInertSimulationToken({ domains: ['d5'] });
    const d5Res = evaluatePrivateStructural(SAMPLE_CHART, {
        schoolProfileId: 'TRUNG_CHAU',
        simulationToken: simD5,
    });
    const tcActive = d5Res.sections.trungChau60;
    assert.equal(tcActive.ok, true);
    assert.equal(tcActive.status, 'EVALUATED');
    assert.equal(tcActive.authorityStatus, 'SIMULATED_INERT');
    assert.equal(tcActive.geometryAuthority, 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5');
    assert.equal(tcActive.data.geometryAuthority, 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5');
    assert.ok(tcActive.data.vcdComparison !== null);
    assert.equal(tcActive.data.vcdComparison.status, 'COMPLETED_VIRTUAL_AUDIT_WITHHELD');
    assert.equal(tcActive.data.vcdBorrowingStatus, 'SIMULATED_INERT');
});

// ============================================================================
// 2. WS-B Historical Authority Regression Challenges
// ============================================================================

test('[Anti3] WS-B: Historical rewritten base 5bd73fd9 fails closed across all 41 CONTRACTS including all 6 MDC-SUP* contracts', () => {
    const rewrittenBase = '5bd73fd9deff2c33ec8e1e59680786f94ed4c44d';
    // Accepted main 0f96d3ff expanded the registry by eight contracts after
    // this fixture was authored. Pin the exact current inventory and keep
    // the historical base closed for every contract, not only the original 33.
    assert.deepEqual(CONTRACTS.map(c => c.id), [
        'MDC-D8/1', 'MDC-D1-D6/1', 'MDC-D3/1', 'MDC-D8A/1', 'MDC-P2SETS/1',
        'MDC-P2BR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-SUPCTX/1',
        'MDC-SUPBR/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1', 'MDC-P2-HAO/1',
        'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1',
        'MDC-LEVELC/1', 'MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1',
        'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1',
        'MDC-TINHHE-DERIVED/1', 'MDC-SCOPE006-FORM/2', 'MDC-D4-SUMMARY/1',
        'MDC-D5-MENH-STRUCT/1', 'MDC-D7-ASSESS/1', 'MDC-LEVELC/2',
        'MDC-BR-COMPLETE/1', 'MDC-SCOPE007-FORM/1', 'MDC-P2-SCOPE1/1',
        'MDC-P2-EX1/1', 'MDC-CO1-NONNET/1', 'MDC-SCOPE009-FORM/1',
        'MDC-LEVELC-MAJOR/2', 'MDC-MENH-RULE-E-NONNET/1', 'MDC-P2BR-DN-EXT/1',
        'MDC-CT13-06-J1-SUP/1',
    ], 'CONTRACTS registry must contain all 41 accepted contracts in order');

    const supContracts = CONTRACTS.filter((c) => c.id.startsWith('MDC-SUP')).map((c) => c.id).sort();
    assert.deepEqual(
        supContracts,
        ['MDC-SUPBR-EXT/1', 'MDC-SUPBR/1', 'MDC-SUPCTX-S4/1', 'MDC-SUPCTX/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
        'All 6 MDC-SUP* contracts must be present in CONTRACTS'
    );

    const trustedBase = makeTrustedBase({ repoRoot: REPO_ROOT, revision: rewrittenBase });
    const loaded = loadDomainContractAuthority(REPO_ROOT, FIXED_NOW, { trustedBase });

    assert.equal(loaded.report.adopted, false, 'Historical rewritten base must have adopted === false');
    assert.equal(activeDecisions(loaded.capability).size, 0, 'Zero active decisions may be granted');
    assert.deepEqual(inspectAuthority(loaded.capability).decisions, []);
    assert.deepEqual(
        Object.keys(loaded.report.contracts),
        CONTRACTS.map((c) => c.id),
        'Report contract keys must match all 41 CONTRACTS in order'
    );

    for (const c of CONTRACTS) {
        const entry = loaded.report.contracts[c.id];
        assert.ok(entry, `Report must include contract ${c.id}`);
        assert.equal(entry.adopted, false, `${c.id} must have adopted === false`);
        assert.deepEqual(entry.decisions, [], `${c.id} must have decisions: []`);
        assert.ok(entry.problems.length > 0, `${c.id} must record fail-closed problem codes`);
        if (c.id.startsWith('MDC-SUP')) {
            assert.deepEqual(
                entry.problems.map((p) => p.code),
                ['ADOPTION_RECORD_ABSENT'],
                `${c.id} must fail closed with ADOPTION_RECORD_ABSENT at ${rewrittenBase}`
            );
        }
    }

    assert.equal(
        loadPublishedDomainAuthority(REPO_ROOT, FIXED_NOW, rewrittenBase),
        null,
        'loadPublishedDomainAuthority must return null at historical rewritten base 5bd73fd9'
    );
});

// ============================================================================
// 3. WS-C Trust Roots & Reachability Challenges
// ============================================================================

test('[Anti3] WS-C: auditImporters is clean on live repo, catches synthetic uncovered importers, and pathspec matches OD_M1_FINAL_DECISIONS.md', () => {
    const manifest = loadTrustRoots(readFileSync(join(REPO_ROOT, 'scripts/trust/trust-roots.json'), 'utf8'));
    const scanDirs = ['backend/src', 'backend/scripts', 'backend/private', 'scripts', '.github/scripts', 'frontend/src'];
    const codeRe = /\.(js|mjs|cjs)$/;
    const rels = [];

    function walkDir(rel) {
        const abs = join(REPO_ROOT, rel);
        if (!existsSync(abs)) return;
        for (const name of readdirSync(abs)) {
            if (name === 'node_modules' || name === '.git') continue;
            const childRel = `${rel}/${name}`;
            const st = statSync(join(REPO_ROOT, childRel));
            if (st.isDirectory()) walkDir(childRel);
            else if (codeRe.test(name)) rels.push(childRel);
        }
    }

    for (const d of scanDirs) walkDir(d);
    assert.ok(rels.length > 100, 'Live repository scan must cover >100 source files');

    const liveFiles = new Map(rels.map((r) => [r, readFileSync(join(REPO_ROOT, r), 'utf8')]));
    assert.deepEqual(
        auditImporters(liveFiles, manifest),
        [],
        'auditImporters must return [] on the live repository'
    );
    assert.equal(
        covered('backend/private/integrationHub/index.js', manifest),
        true,
        'backend/private/integrationHub/index.js must be covered by trust-roots.json'
    );

    // Inject synthetic uncovered importers outside trust-roots.json
    const syntheticFiles = new Map(liveFiles);
    syntheticFiles.set(
        'backend/src/uncoveredAdversarialDir/rogueAuthorityImporter.js',
        "import { inspectAuthority } from '../knowledge/semantics/domainContracts/authority.js';\nexport const h = inspectAuthority;\n"
    );
    syntheticFiles.set(
        'frontend/src/uncoveredAdversarialDir/rogueLoaderImporter.js',
        "export async function load() { return import('../../../backend/src/knowledge/v3Release/v3Policy.js'); }\n"
    );
    const offenders = auditImporters(syntheticFiles, manifest);
    assert.deepEqual(
        offenders,
        [
            {
                file: 'backend/src/uncoveredAdversarialDir/rogueAuthorityImporter.js',
                imports: 'backend/src/knowledge/semantics/domainContracts/authority.js',
            },
            {
                file: 'frontend/src/uncoveredAdversarialDir/rogueLoaderImporter.js',
                imports: 'backend/src/knowledge/v3Release/v3Policy.js',
            },
        ],
        'auditImporters must catch uncovered static and dynamic importers of authority modules'
    );

    // Verify pathspec(manifest) matches <!-- trust-roots:pathspec:begin --> block in OD_M1_FINAL_DECISIONS.md
    const odDoc = readFileSync(join(REPO_ROOT, 'docs/planning/OD_M1_FINAL_DECISIONS.md'), 'utf8').replaceAll('\r\n', '\n');
    const beginMarker = '<!-- trust-roots:pathspec:begin -->';
    const endMarker = '<!-- trust-roots:pathspec:end -->';
    const startIdx = odDoc.indexOf(beginMarker);
    const endIdx = odDoc.indexOf(endMarker);
    assert.ok(startIdx >= 0 && endIdx > startIdx, 'OD_M1_FINAL_DECISIONS.md must contain trust-roots pathspec markers');
    const fencedMatch = odDoc.slice(startIdx + beginMarker.length, endIdx).match(/```[a-z]*\n([\s\S]*?)\n```/);
    assert.ok(fencedMatch, 'OD_M1_FINAL_DECISIONS.md pathspec block must be fenced');
    assert.deepEqual(
        fencedMatch[1].split('\n'),
        pathspec(manifest),
        'pathspec(manifest) must match OD_M1_FINAL_DECISIONS.md byte-for-byte'
    );
});

// ============================================================================
// 4. WS-D Formation AST v3-ext Validator Challenges
// ============================================================================

test('[Anti3] WS-D: validateFormationsAstExtSpecs passes on clean checkout and rejects duplicate than anchors, unknown than_x targets, and interpretive keys', async () => {
    const summary = await validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT });
    assert.equal(summary.ok, true);
    assert.equal(summary.definitionsJsOmitsThan, false);
    assert.equal(summary.definitionsJsSupportsThan, true);
    assert.equal(summary.pr728PalaceLinksForThanAnchorsCount, 0);

    const rt = await loadLiveRuntime(REPO_ROOT);
    const v3Ext = createV3ExtEvaluator(rt);

    const baseThanFixture = {
        definitionId: 'FD-ADVERSARIAL-THAN-01',
        formationId: 'synthetic_adversarial_than_01',
        name: 'synthetic_Adversarial Thân Probe',
        usage: 'synthetic_test_fixture',
        anchors: ['than'],
        readings: [
            {
                readingId: 'R1',
                origin: 'SYNTHETIC',
                evidenceRef: 'adversarial-probe',
                condition: { op: 'branch', target: 'than', branches: ['Tý'] },
                exclusion: null,
            },
        ],
        decisionConditions: {},
        qualifiers: [],
        grades: [],
        limitations: [],
        unencodedClauses: [],
        formulaRef: null,
        readingRelation: null,
    };

    assert.equal(
        rt.validateFormationDefinition(baseThanFixture, { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }).valid,
        true,
        'Valid synthetic_test_fixture with target/anchor "than" is accepted'
    );
    assert.equal(
        v3Ext.validateFormationDefinitionV3Ext(baseThanFixture, { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }).valid,
        true,
        'Valid synthetic_test_fixture with target/anchor "than" is accepted by v3-ext validator'
    );

    // 1. Duplicate 'than' anchors must be rejected
    const dupThanCheck = v3Ext.validateFormationDefinitionV3Ext(
        { ...baseThanFixture, anchors: ['than', 'than'] },
        { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
    );
    assert.equal(dupThanCheck.valid, false, 'Duplicate "than" anchors must be rejected');
    assert.ok(dupThanCheck.errors.some((e) => e.code === 'ANCHORS_INVALID'));

    // 2. Unknown 'than_x' target and anchor must be rejected across V1, V3-ext reference, and private V3-ext schema validators
    const unknownAnchorDef = { ...baseThanFixture, anchors: ['than_x'] };
    assert.equal(rt.validateFormationDefinition(unknownAnchorDef).valid, false);
    assert.equal(v3Ext.validateFormationDefinitionV3Ext(unknownAnchorDef).valid, false);
    assert.equal(validateDefinitionV3Ext(unknownAnchorDef, { allowUnprofiledSpecFixture: true }).valid, false);

    const unknownTargetTree = { op: 'branch', target: 'than_x', branches: ['Tý'] };
    const unknownTargetDef = {
        ...baseThanFixture,
        readings: [{ ...baseThanFixture.readings[0], condition: unknownTargetTree }],
    };
    assert.equal(rt.validateFormationDefinition(unknownTargetDef).valid, false);
    const extTargetRej = v3Ext.validateFormationDefinitionV3Ext(unknownTargetDef);
    assert.equal(extTargetRej.valid, false);
    assert.ok(extTargetRej.errors.some((e) => e.code === 'TARGET_INVALID'));
    const privTreeRej = validateTreeV3Ext(unknownTargetTree);
    assert.equal(privTreeRej.valid, false);
    assert.ok(privTreeRej.errors.some((e) => e.code === 'INVALID_TARGET'));

    // 3. Forbidden interpretive keys (meaning, score, prose) must be rejected
    for (const forbiddenKey of ['meaning', 'score', 'prose']) {
        const taintedDef = { ...baseThanFixture, [forbiddenKey]: 'forbidden interpretive payload' };
        const v1Rej = rt.validateFormationDefinition(taintedDef);
        const extRej = v3Ext.validateFormationDefinitionV3Ext(taintedDef);
        const privRej = validateDefinitionV3Ext(taintedDef, { allowUnprofiledSpecFixture: true });
        assert.equal(v1Rej.valid, false, `V1 validateFormationDefinition must reject ${forbiddenKey}`);
        assert.equal(extRej.valid, false, `V3-ext reference validator must reject ${forbiddenKey}`);
        assert.equal(privRej.valid, false, `Private validateDefinitionV3Ext must reject ${forbiddenKey}`);
    }
});

// ============================================================================
// 5. WS-E Layer-3 Vector Validator Challenges
// ============================================================================

test('[Anti3] WS-E: matchesExpectedTemporalEvaluationId and validateLayer3TuHoaPhiTinhVectors reject tampered evaluationId, OWNER_ADOPTED convention mutations, and mutated layer/signal/overlay data', async () => {
    const rt = await loadLiveB3Runtime(REPO_ROOT);
    const threePlateDoc = JSON.parse(readFileSync(join(REPO_ROOT, THREE_PLATE_VECTORS_PATH), 'utf8'));

    const sub0 = threePlateDoc.partB_tieuVanLuuThaiTueAndLuuTinhVectors.subjectVectors[0];
    const vw0 = sub0.views[0];
    const natal = rt.prepareTemporalEvaluationNatal({
        input: sub0.input,
        chartDigest: sub0.chartDigest,
        profile: rt.LOCAL_PROFILE,
    });
    const ev = rt.buildTemporalEvaluation(natal.handle, {
        schemaVersion: 'b3.temporal-evaluation-request/1',
        view: { date: vw0.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
    });

    // Clean baseline matches both live evaluationId and recorded baseline evaluationId
    assert.equal(matchesExpectedTemporalEvaluationId(ev, ev.evaluationId), true);
    assert.equal(matchesExpectedTemporalEvaluationId(ev, vw0.b3EvaluationId), true);

    // 1. Tampered evaluationId string is rejected
    assert.equal(
        matchesExpectedTemporalEvaluationId(
            ev,
            'temporal-evaluation:ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'
        ),
        false
    );
    assert.equal(
        matchesExpectedTemporalEvaluationId(
            { ...ev, evaluationId: vw0.b3EvaluationId },
            vw0.b3EvaluationId
        ),
        false,
        'Replacing ev.evaluationId with stale hash when live content differs must fail self-consistency check'
    );

    // 2. Mutated adoption: 'OWNER_ADOPTED' on any unadopted convention (and flipped adoption on any adopted one) is rejected
    assert.equal(ev.conventions.length, 20);
    let unadoptedMutatedCount = 0;
    for (let i = 0; i < ev.conventions.length; i += 1) {
        const origAdoption = ev.conventions[i].adoption;
        const targetAdoption = origAdoption === 'OWNER_ADOPTED' ? 'NOT_ADOPTED' : 'OWNER_ADOPTED';
        if (origAdoption !== 'OWNER_ADOPTED') unadoptedMutatedCount += 1;

        const mutatedConventions = ev.conventions.map((c, idx) =>
            idx === i ? { ...c, adoption: targetAdoption } : c
        );
        const mutatedEv = { ...ev, conventions: mutatedConventions };
        assert.equal(
            matchesExpectedTemporalEvaluationId(mutatedEv, vw0.b3EvaluationId),
            false,
            `Mutating convention[${i}] (${ev.conventions[i].id}) from ${origAdoption} to ${targetAdoption} must be rejected`
        );
        assert.equal(
            matchesExpectedTemporalEvaluationId(mutatedEv, ev.evaluationId),
            false,
            `Mutating convention[${i}] (${ev.conventions[i].id}) from ${origAdoption} to ${targetAdoption} must fail live evaluationId check`
        );
    }
    assert.equal(unadoptedMutatedCount, 18, 'All 18 non-OWNER_ADOPTED conventions were tested for forged OWNER_ADOPTED');

    // 3. Mutated layer, signal, or publicRelease fields must be rejected
    const mutatedLayerEv = {
        ...ev,
        layers: ev.layers.map((l, idx) => (idx === 0 ? { ...l, resolution: 'RESOLVED' } : l)),
    };
    assert.equal(matchesExpectedTemporalEvaluationId(mutatedLayerEv, vw0.b3EvaluationId), false);
    assert.equal(matchesExpectedTemporalEvaluationId(mutatedLayerEv, ev.evaluationId), false);

    const mutatedSignalEv = {
        ...ev,
        signals: [...ev.signals, { kind: 'FORGED_SIGNAL' }],
    };
    assert.equal(matchesExpectedTemporalEvaluationId(mutatedSignalEv, vw0.b3EvaluationId), false);

    // 4. Mutated overlay data in threePlateDoc is rejected by validateLayer3TuHoaPhiTinhVectors
    const tamperedOverlayDoc = structuredClone(threePlateDoc);
    tamperedOverlayDoc.partC_trungChauThreePlateGoldenVectors.vectors[0].inertThreePlateOverlay.structuralFlags.diepKyCount = 99;
    const overlayValidation = await validateLayer3TuHoaPhiTinhVectors({
        repoRoot: REPO_ROOT,
        threePlateData: tamperedOverlayDoc,
    });
    assert.equal(overlayValidation.valid, false);
    assert.ok(
        overlayValidation.errors.some((e) => e.includes('TC3P-01 live Trung Chau 3-plate / structuralFlags recomputation mismatch'))
    );
});

// ============================================================================
// 6. WS-F Supporting Release Matrix Challenges
// ============================================================================

test('[Anti3] WS-F: auditSupportingRelease() matches committed matrix.generated.json byte-for-byte and preserves WITHHELD governance across all 80 records', () => {
    const computedMatrix = auditSupportingRelease({ root: REPO_ROOT, writeBundles: false });
    const committedText = readFileSync(join(REPO_ROOT, MATRIX_PATH), 'utf8').replaceAll('\r\n', '\n');
    const committedMatrix = JSON.parse(committedText);

    assert.equal(
        `${JSON.stringify(computedMatrix, null, 2)}\n`,
        committedText,
        'auditSupportingRelease() formatted output must match committed matrix.generated.json byte-for-byte'
    );
    assert.equal(
        canonicalJson(computedMatrix),
        canonicalJson(committedMatrix),
        'auditSupportingRelease() canonical JSON must match committed matrix.generated.json byte-for-byte'
    );

    assert.equal(computedMatrix.canonical, 80, 'Supporting release matrix must audit all 80 canonical records');
    assert.equal(computedMatrix.records.length, 80, 'records array must have length 80');
    assert.equal(computedMatrix.released, 79, 'Released supporting record count must match committed 79');

    const committedArtifact = JSON.parse(
        readFileSync(join(REPO_ROOT, 'backend/src/knowledge/stars/supporting-star-release.v1.json'), 'utf8')
    );
    const artifactByStar = new Map(committedArtifact.stars.map((s) => [s.starId, s]));

    let withheldCount = 0;
    for (const rec of computedMatrix.records) {
        const artEntry = artifactByStar.get(rec.starId);
        assert.ok(artEntry, `Artifact entry must exist for ${rec.starId}`);

        if (rec.release === 'withheld') {
            withheldCount += 1;
            assert.notEqual(
                rec.classification,
                'RELEASED',
                `WITHHELD record ${rec.recordId} must never have classification RELEASED`
            );
            // Either the star is withheld in the artifact, or it is a secondary record whose digest is not the served digest
            const isServedDigest = artEntry.publication === 'released' && artEntry.contentDigest === rec.contentDigest;
            assert.equal(
                isServedDigest,
                false,
                `WITHHELD record ${rec.recordId} must never be promoted to released in supporting-star-release.v1.json`
            );
        } else {
            assert.equal(rec.release, 'released');
            assert.equal(artEntry.publication, 'released');
            assert.equal(artEntry.contentDigest, rec.contentDigest);
        }
    }
    assert.equal(withheldCount, 1, 'All WITHHELD supporting records must remain strictly withheld');
});
