// Independent integration hub governance, determinism, authority-gate, and isolation test suite.
// Zero wall-clock timing assertions; pure deterministic structural checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---- Helpers ----
const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = join(BACKEND_DIR, '..');
const HUB_DIR = join(BACKEND_DIR, 'private', 'integrationHub');

const deepFrozen = (v) =>
    v === null || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));

const canonical = (v) =>
    Array.isArray(v)
        ? v.map(canonical)
        : v !== null && typeof v === 'object'
            ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]))
            : v;

const sha256Json = (value) =>
    createHash('sha256').update(JSON.stringify(canonical(value)), 'utf8').digest('hex');

// ---- Test: Hub loads without error ----
test('[Anti3] Integration hub loads without error', async (t) => {
    const hub = await import('../private/integrationHub/index.js');
    assert.ok(hub, 'Hub module loaded');
    assert.equal(typeof hub.evaluatePrivateStructural, 'function', 'evaluatePrivateStructural is a function');
    assert.equal(typeof hub.INTEGRATION_HUB_GOVERNANCE_LOCKS, 'object', 'Governance locks exported');
    assert.equal(typeof hub.INTEGRATION_HUB_VERSION, 'string', 'Version string exported');
});

// ---- Test: Hub evaluates a sample chart with vn-tam-hop-default ----
test('[Anti3] Hub evaluates sample chart with vn-tam-hop-default profile', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');

    // Cast a known chart: male, born 15/01/1990 at hour 3 (Dần)
    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });
    assert.ok(cast.normalizedChart, 'Chart cast succeeded');

    const result = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
    });

    assert.ok(result, 'Result returned');
    assert.equal(result.version, 'b3.private-integration-hub/1', 'Correct version');
    assert.equal(result.publication, 'WITHHELD', 'Publication is WITHHELD');
    assert.equal(result.interpretationAllowed, false, 'interpretationAllowed is false');
    assert.ok(result.sections, 'Sections present');
    assert.ok(result.authorityContext, 'Authority context present');
});

// ---- Test: All governance locks are present and correct ----
test('[Anti3] Governance locks are present and correct', async (t) => {
    const { INTEGRATION_HUB_GOVERNANCE_LOCKS } = await import('../private/integrationHub/index.js');

    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.promotedToCatalog, false);
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.publicExposure, false);
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.httpRoutes, false);
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.sourceAuthentication, 'UNRESOLVED');
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.rights, 'UNRESOLVED');
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.expertVerified, false);
    assert.equal(INTEGRATION_HUB_GOVERNANCE_LOCKS.defaultProfileOverrideAllowed, false);
    assert.ok(Object.isFrozen(INTEGRATION_HUB_GOVERNANCE_LOCKS), 'Governance locks are frozen');
});

// ---- Test: Authority-blocked sections return UNRESOLVED ----
test('[Anti3] Authority-blocked sections return UNRESOLVED', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // All authority gates default to NOT_ADOPTED — all sections should be blocked
    const result = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
    });

    assert.equal(result.ok, false, 'Result is not ok when authority gates are blocked');

    // Each section should be UNRESOLVED with NOT_ADOPTED authority status
    for (const [key, section] of Object.entries(result.sections)) {
        assert.equal(section.status, 'UNRESOLVED', `${key} status is UNRESOLVED`);
        assert.equal(section.authorityStatus, 'NOT_ADOPTED', `${key} authority is NOT_ADOPTED`);
        assert.ok(section.reasonCodes.length > 0, `${key} has reason codes`);
    }

    // Verify authority context is all NOT_ADOPTED
    for (const [key, value] of Object.entries(result.authorityContext)) {
        assert.equal(value, 'NOT_ADOPTED', `${key} authority is NOT_ADOPTED`);
    }
});

// ---- Test: Cross-school comparison rejects caller authorityContext spoof and runs under explicit simulation ----
test('[Anti3] Cross-school comparison rejects spoofed authorityContext and produces deterministic results under simulation', async (t) => {
    const {
        evaluatePrivateStructural,
        createInertSimulationToken,
        castLocalChart,
    } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // 1. Caller-supplied `{ authorityContext: { d2: true } }` MUST be rejected as a spoof attempt
    const spoofed = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: { d2: true },
    });
    assert.equal(spoofed.ok, false, 'Spoofed authorityContext rejected');
    assert.equal(spoofed.simulated, false, 'Spoofed evaluation is not simulated');
    assert.equal(spoofed.authorityMode, 'CLOSED_DEFAULT', 'authorityMode stays CLOSED_DEFAULT');
    assert.equal(spoofed.authorityContext.d2, 'NOT_ADOPTED', 'd2 stays NOT_ADOPTED');
    assert.equal(spoofed.authorityContext.d2Struct, 'NOT_ADOPTED', 'd2Struct stays NOT_ADOPTED');
    assert.ok(spoofed.spoofedFlags.includes('authorityContext.d2'), 'spoofedFlags records authorityContext.d2');
    assert.ok(spoofed.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'), 'reasonCodes includes CALLER_AUTHORITY_CLAIM_REJECTED');
    assert.equal(spoofed.sections.formationsV3Ext.status, 'UNRESOLVED', 'formationsV3Ext stays UNRESOLVED');
    assert.equal(spoofed.sections.formationParity.status, 'UNRESOLVED', 'formationParity stays UNRESOLVED');

    // 2. Explicit WeakSet-minted inert simulation token unlocks structural comparison in SIMULATED_INERT mode
    const simToken = createInertSimulationToken({ domains: ['d2'] });
    const result1 = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: simToken,
    });

    const result2 = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: simToken,
    });

    // Results should be byte-identical (deterministic)
    const digest1 = sha256Json(result1);
    const digest2 = sha256Json(result2);
    assert.equal(digest1, digest2, 'Two evaluations produce identical digests');

    assert.equal(result1.simulated, true, 'simulated is true');
    assert.equal(result1.authorityMode, 'SIMULATED_PRIVATE_INERT', 'authorityMode is SIMULATED_PRIVATE_INERT');
    assert.equal(result1.authorityContext.d2, 'SIMULATED_INERT', 'd2 is SIMULATED_INERT (never ADOPTED)');
    assert.equal(result1.authorityContext.d2Struct, 'SIMULATED_INERT', 'd2Struct is SIMULATED_INERT');
    assert.notEqual(result1.authorityContext.d2, 'ADOPTED', 'Simulated d2 is never ADOPTED');

    // The parity and formation sections should have run under SIMULATED_INERT
    assert.ok(result1.sections.formationParity, 'formationParity section present');
    assert.notEqual(result1.sections.formationParity.status, 'UNRESOLVED',
        'formationParity is not UNRESOLVED when D-2 is simulated');
    assert.equal(result1.sections.formationParity.authorityStatus, 'SIMULATED_INERT');
    assert.equal(result1.sections.formationParity.simulated, true);
    assert.equal(result1.sections.formationsV3Ext.status, 'EVALUATED');
    assert.equal(result1.sections.formationsV3Ext.authorityStatus, 'SIMULATED_INERT');
    assert.equal(result1.sections.formationsV3Ext.simulated, true);
});

// ---- Test: Invalid inputs are rejected ----
test('[Anti3] Invalid inputs are rejected', async (t) => {
    const { evaluatePrivateStructural } = await import('../private/integrationHub/index.js');

    // null chart
    const nullResult = evaluatePrivateStructural(null, {});
    assert.equal(nullResult.ok, false, 'null chart rejected');
    assert.equal(nullResult.status, 'NOT_EVALUABLE');

    // undefined chart
    const undefResult = evaluatePrivateStructural(undefined, {});
    assert.equal(undefResult.ok, false, 'undefined chart rejected');

    // non-object chart
    const strResult = evaluatePrivateStructural('not-a-chart', {});
    assert.equal(strResult.ok, false, 'string chart rejected');

    // null options
    const nullOptResult = evaluatePrivateStructural({}, null);
    assert.ok(nullOptResult, 'null options handled gracefully');

    // Invalid school profile
    const badProfileResult = evaluatePrivateStructural({}, {
        schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
    });
    assert.equal(badProfileResult.ok, false, 'Quarantined profile rejected');
    assert.ok(
        badProfileResult.reasonCodes.includes('SCHOOL_PROFILE_DO_NOT_ADOPT'),
        'Correct reason code for quarantined profile'
    );

    // Unknown profile
    const unknownResult = evaluatePrivateStructural({}, {
        schoolProfileId: 'FAKE_SCHOOL_123',
    });
    assert.equal(unknownResult.ok, false, 'Unknown profile rejected');
});

// ---- Test: No public module exposure ----
test('[Anti3] No public module exposure in integration hub', async (t) => {
    const BANNED_PATTERNS = [
        ['express', /\bexpress\b/],
        ['fetch(', /\bfetch\s*\(/],
        ['process.env', /process\.env/],
        ['console.', /console\./],
        ['route-handler', /\b(?:app|router)\.(?:get|post|put|delete|patch|use|all)\s*\(/],
        ['network-import', /(?:from|import)\s*['"](?:node:)?(?:http|https|net|child_process)(?:\/[^'"]*)?['"]/],
        ['require(', /\brequire\s*\(/],
    ];

    const files = readdirSync(HUB_DIR)
        .filter((f) => f.endsWith('.js'))
        .map((f) => join(HUB_DIR, f));

    for (const filePath of files) {
        const content = readFileSync(filePath, 'utf8');
        const name = relative(BACKEND_DIR, filePath);
        for (const [label, regex] of BANNED_PATTERNS) {
            assert.ok(!regex.test(content), `${name} must not contain ${label}`);
        }
    }
});

// ---- Test: Dry run produces reproducible output ----
test('[Anti3] Dry run produces reproducible output', async (t) => {
    const { dryRunEvaluate } = await import('../private/integrationHub/dryRun.js');

    const birthInput = { day: 15, month: 1, year: 1990, hour: 3, gender: 1 };

    const result1 = dryRunEvaluate(birthInput);
    const result2 = dryRunEvaluate(birthInput);

    assert.ok(result1, 'First dry run succeeded');
    assert.ok(result2, 'Second dry run succeeded');

    const digest1 = sha256Json(result1);
    const digest2 = sha256Json(result2);
    assert.equal(digest1, digest2, 'Two dry runs produce identical digests');

    // Verify summary structure
    assert.ok(result1.summary, 'Summary present');
    assert.equal(typeof result1.summary.totalSections, 'number', 'totalSections is a number');
    assert.equal(typeof result1.summary.evaluatedCount, 'number', 'evaluatedCount is a number');
    assert.equal(typeof result1.summary.blockedCount, 'number', 'blockedCount is a number');
    assert.ok(Array.isArray(result1.summary.blockedSections), 'blockedSections is array');
    assert.ok(Array.isArray(result1.summary.evaluatedSections), 'evaluatedSections is array');
});

// ---- Test: Dry run rejects invalid birth input ----
test('[Anti3] Dry run rejects invalid birth input', async (t) => {
    const { dryRunEvaluate } = await import('../private/integrationHub/dryRun.js');

    // Missing fields
    const r1 = dryRunEvaluate({});
    assert.equal(r1.ok, false, 'Empty object rejected');
    assert.equal(r1.status, 'NOT_EVALUABLE');

    // null input
    const r2 = dryRunEvaluate(null);
    assert.equal(r2.ok, false, 'null rejected');

    // non-object
    const r3 = dryRunEvaluate(42);
    assert.equal(r3.ok, false, 'non-object rejected');
});

// ---- Test: Output is frozen ----
test('[Anti3] Output is deeply frozen', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });
    const result = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
    });

    assert.ok(Object.isFrozen(result), 'Top-level result is frozen');
    assert.ok(Object.isFrozen(result.sections), 'Sections object is frozen');
    assert.ok(Object.isFrozen(result.authorityContext), 'Authority context is frozen');
    assert.ok(Object.isFrozen(result.spoofedFlags), 'Spoofed flags are frozen');
    assert.ok(Object.isFrozen(result.reasonCodes), 'Reason codes are frozen');
    assert.ok(deepFrozen(result), 'Entire output tree is deeply frozen');

    // Try to mutate — should throw in strict mode
    assert.throws(() => { result.publication = 'RELEASED'; }, 'Cannot mutate frozen result');
    assert.throws(() => { result.sections.newSection = {}; }, 'Cannot add to sections');
});

// ---- Test: Dry run output is frozen ----
test('[Anti3] Dry run output is deeply frozen', async (t) => {
    const { dryRunEvaluate } = await import('../private/integrationHub/dryRun.js');

    const result = dryRunEvaluate({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    assert.ok(Object.isFrozen(result), 'Top-level result is frozen');
    assert.ok(Object.isFrozen(result.summary), 'Summary is frozen');
    assert.ok(Object.isFrozen(result.birthInput), 'Birth input is frozen');

    assert.throws(() => { result.publication = 'RELEASED'; }, 'Cannot mutate frozen result');
});

// ---- Test: Proto pollution attacks are rejected ----
test('[Anti3] Proto pollution attacks are rejected', async (t) => {
    const { evaluatePrivateStructural } = await import('../private/integrationHub/index.js');

    // __proto__ in chart
    const protoChart = JSON.parse('{"__proto__": {"polluted": true}, "palaces": []}');
    const r1 = evaluatePrivateStructural(protoChart, {
        schoolProfileId: 'vn-tam-hop-default',
    });
    assert.ok(r1, 'Proto-polluted chart handled');
    // Verify the pollution did not leak
    assert.equal(({}).polluted, undefined, 'Object.prototype not polluted');

    // __proto__ in options
    const protoOpts = JSON.parse('{"__proto__": {"polluted": true}, "schoolProfileId": "vn-tam-hop-default"}');
    const r2 = evaluatePrivateStructural({}, protoOpts);
    assert.ok(r2, 'Proto-polluted options handled');
    assert.equal(({}).polluted, undefined, 'Object.prototype not polluted via options');

    // constructor in options
    const constructorOpts = { constructor: { prototype: { x: 1 } }, schoolProfileId: 'vn-tam-hop-default' };
    const r3 = evaluatePrivateStructural({}, constructorOpts);
    assert.ok(r3, 'Constructor-polluted options handled');

    // Proxy-based attack on options
    try {
        const proxyOpts = new Proxy({}, {
            get() { return 'vn-tam-hop-default'; },
        });
        const r4 = evaluatePrivateStructural({}, proxyOpts);
        // Should handle gracefully (snapshot rejects proxies)
        assert.ok(r4, 'Proxy options handled');
    } catch {
        // Some environments may throw before we even get to our handler — that's also acceptable
    }
});

// ---- Test: Hub with partial authority gates ----
test('[Anti3] Hub with partial authority gates rejects raw booleans and evaluates simulated sections in SIMULATED_INERT mode', async (t) => {
    const {
        evaluatePrivateStructural,
        createInertSimulationToken,
        castLocalChart,
    } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // 1. Raw boolean `{ authorityContext: { d3: true } }` is rejected as a spoof attempt
    const spoofed = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: { d3: true },
    });
    assert.equal(spoofed.ok, false);
    assert.equal(spoofed.authorityContext.d3, 'NOT_ADOPTED');
    assert.equal(spoofed.authorityContext.d3Natal, 'NOT_ADOPTED');
    assert.equal(spoofed.sections.phiTinh.status, 'UNRESOLVED');
    assert.equal(spoofed.sections.phiTinh.authorityStatus, 'NOT_ADOPTED');
    assert.ok(spoofed.spoofedFlags.includes('authorityContext.d3'));

    // 2. Simulate D-3 natal only via createInertSimulationToken => only phiTinh runs in SIMULATED_INERT mode
    const simD3 = createInertSimulationToken({ domains: ['d3'] });
    const result = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: simD3,
    });

    assert.ok(result, 'Result returned');
    assert.equal(result.simulated, true);
    assert.equal(result.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(result.authorityContext.d3, 'SIMULATED_INERT');
    assert.equal(result.authorityContext.d3Natal, 'SIMULATED_INERT');
    assert.equal(result.authorityContext.d3NonNatal, 'NOT_ADOPTED', 'd3 simulation never activates d3NonNatal');
    // phiTinh should evaluate with SIMULATED_INERT (never ADOPTED)
    assert.equal(result.sections.phiTinh.authorityStatus, 'SIMULATED_INERT',
        'phiTinh authority is SIMULATED_INERT when D-3 is simulated');
    assert.equal(result.sections.phiTinh.simulated, true);
    assert.equal(result.sections.phiTinh.data.d3NatalStatus, 'SIMULATED_INERT');
    assert.equal(result.sections.phiTinh.data.d3NonNatalStatus, 'NOT_ADOPTED');
    assert.equal(result.sections.phiTinh.data.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
    // formationsV3Ext should be UNRESOLVED (D-2 not simulated)
    assert.equal(result.sections.formationsV3Ext.status, 'UNRESOLVED',
        'formationsV3Ext is UNRESOLVED when D-2 not adopted');
    // trungChau60 should be UNRESOLVED (D-5 not simulated)
    assert.equal(result.sections.trungChau60.status, 'UNRESOLVED',
        'trungChau60 is UNRESOLVED when D-5 not adopted');
});

// ---- Test: Hub WITHHELD publication in all sections ----
test('[Anti3] WITHHELD publication status in all outputs', async (t) => {
    const {
        evaluatePrivateStructural,
        createInertSimulationToken,
        castLocalChart,
    } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // 1. Spoofed boolean authorityContext is rejected and stays WITHHELD
    const spoofed = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: { d1: true, d2: true, d3: true, d4: true, d5: true, d6: true, d7: true },
    });
    assert.equal(spoofed.ok, false);
    assert.equal(spoofed.publication, 'WITHHELD');
    assert.equal(spoofed.interpretationAllowed, false);
    for (const v of Object.values(spoofed.authorityContext)) {
        assert.equal(v, 'NOT_ADOPTED');
    }

    // 2. Run with all gates simulated via createInertSimulationToken to exercise all section evaluators
    const simAll = createInertSimulationToken({
        domains: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'],
    });
    const result = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: simAll,
    });

    assert.equal(result.publication, 'WITHHELD', 'Top-level publication is WITHHELD');
    assert.equal(result.interpretationAllowed, false, 'Top-level interpretationAllowed is false');
    assert.equal(result.simulated, true, 'Top-level simulated is true');
    assert.equal(result.authorityMode, 'SIMULATED_PRIVATE_INERT');

    // Each section with governance must be WITHHELD, interpretationAllowed: false, and SIMULATED_INERT
    for (const [key, section] of Object.entries(result.sections)) {
        assert.equal(section.authorityStatus, 'SIMULATED_INERT', `${key} authorityStatus is SIMULATED_INERT`);
        assert.equal(section.simulated, true, `${key} simulated is true`);
        if (section.governance) {
            assert.equal(section.governance.publication, 'WITHHELD',
                `${key} governance publication is WITHHELD`);
            assert.equal(section.governance.interpretationAllowed, false,
                `${key} governance interpretationAllowed is false`);
        }
    }
});

// ---- Test: Deterministic across school profiles ----
test('[Anti3] Same chart, same profile => same result', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 20, month: 6, year: 1985, hour: 7, gender: -1 });

    for (const profile of ['vn-tam-hop-default', 'TRUNG_CHAU']) {
        const r1 = evaluatePrivateStructural(cast.normalizedChart, {
            schoolProfileId: profile,
        });
        const r2 = evaluatePrivateStructural(cast.normalizedChart, {
            schoolProfileId: profile,
        });
        assert.equal(sha256Json(r1), sha256Json(r2),
            `Deterministic for profile ${profile}`);
    }
});

// ---- Test: Genuine loaded B3 authority preserves exact adopted scopes ----
test('[Anti3] Genuine loaded B3 domain-contract authority preserves exact adopted scopes', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');
    const { dryRunEvaluate } = await import('../private/integrationHub/dryRun.js');
    const { loadDomainContractAuthority } = await import('../src/knowledge/semantics/domainContracts/loadAuthority.js');
    const { loadDomainContractAuthorityV2 } = await import('../src/knowledge/semantics/domainContracts/loadAuthorityV2.js');
    const { combineDomainAuthority } = await import('../src/knowledge/semantics/domainContracts/authorityCombined.js');
    const {
        V3_DOMAIN_AUTHORITY_BASE,
        V3_DOMAIN_AUTHORITY_V2_BASE,
    } = await import('../src/knowledge/v3Release/v3Runtime.js');
    const { makeTrustedBase } = await import('../../scripts/trust/oa1-adapter.mjs');
    const { makeTrustedBaseV2 } = await import('../../scripts/trust/authority-v2-adapter.mjs');

    const fixedNow = Date.parse('2026-11-18T00:00:00.000Z');
    const v1Loaded = loadDomainContractAuthority(REPO_ROOT, fixedNow, {
        trustedBase: makeTrustedBase({ repoRoot: REPO_ROOT, revision: V3_DOMAIN_AUTHORITY_BASE }),
    });
    const v2Loaded = loadDomainContractAuthorityV2(REPO_ROOT, fixedNow, {
        trustedBase: makeTrustedBaseV2({ repoRoot: REPO_ROOT, revision: V3_DOMAIN_AUTHORITY_V2_BASE }),
        v1Capability: v1Loaded.capability,
    });
    const combinedCap = combineDomainAuthority(v1Loaded.capability, v2Loaded.capability, {
        expectedRevisionV2: V3_DOMAIN_AUTHORITY_V2_BASE,
    });
    assert.ok(combinedCap, 'Genuine combined B3 domain authority loaded');

    const birthInput = { day: 15, month: 1, year: 1990, hour: 3, gender: 1 };
    const cast = castLocalChart(birthInput);

    // 1. Evaluate with V1-only capability (D-8 S1/S2 and D-8a adopted)
    const v1Res = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: v1Loaded.capability,
    });
    assert.equal(v1Res.simulated, false);
    assert.equal(v1Res.authorityMode, 'OWNER_ADOPTION');
    assert.deepEqual(v1Res.spoofedFlags, []);
    assert.equal(v1Res.authorityContext.d8, 'ADOPTED');
    assert.equal(v1Res.authorityContext.d8a, 'ADOPTED');
    assert.equal(v1Res.authorityContext.d1, 'NOT_ADOPTED');
    assert.equal(v1Res.authorityContext.d2, 'NOT_ADOPTED');
    assert.equal(v1Res.authorityContext.d3Natal, 'NOT_ADOPTED');
    assert.equal(v1Res.authorityContext.d3NonNatal, 'NOT_ADOPTED');
    assert.equal(v1Res.authorityContext.d4, 'NOT_ADOPTED');
    assert.equal(v1Res.authorityContext.d5, 'NOT_ADOPTED');
    assert.equal(v1Res.authorityContext.d7, 'NOT_ADOPTED');

    // 2. Evaluate with combined V1+V2 capability (preserving exact main adopted scopes)
    const res = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityCapability: combinedCap,
    });

    assert.equal(res.simulated, false, 'Genuine authority is not simulated');
    assert.equal(res.authorityMode, 'OWNER_ADOPTION_V1_V2');
    assert.deepEqual(res.spoofedFlags, []);
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);

    // Exact adopted vs unadopted scopes on main:
    assert.equal(res.authorityContext.d1, 'ADOPTED', 'd1 is ADOPTED');
    assert.equal(res.authorityContext.d3, 'ADOPTED', 'd3 (natal) is ADOPTED');
    assert.equal(res.authorityContext.d3Natal, 'ADOPTED', 'd3Natal is ADOPTED');
    assert.equal(res.authorityContext.d3NonNatal, 'NOT_ADOPTED', 'd3NonNatal is strictly NOT_ADOPTED');
    assert.equal(res.authorityContext.d6, 'ADOPTED', 'd6 is ADOPTED');
    assert.equal(res.authorityContext.d8, 'ADOPTED', 'd8 is ADOPTED');
    assert.equal(res.authorityContext.d8a, 'ADOPTED', 'd8a is ADOPTED');
    assert.equal(res.authorityContext.d2, 'NOT_ADOPTED', 'd2 is NOT_ADOPTED');
    assert.equal(res.authorityContext.d2Struct, 'NOT_ADOPTED', 'd2Struct is NOT_ADOPTED');
    assert.equal(res.authorityContext.d2Digest, 'NOT_ADOPTED', 'd2Digest is NOT_ADOPTED');
    assert.equal(res.authorityContext.d2Unit, 'NOT_ADOPTED', 'd2Unit is NOT_ADOPTED');
    assert.equal(res.authorityContext.d4, 'NOT_ADOPTED', 'd4 is NOT_ADOPTED');
    assert.equal(res.authorityContext.d5, 'NOT_ADOPTED', 'd5 is NOT_ADOPTED');
    assert.equal(res.authorityContext.d7, 'NOT_ADOPTED', 'd7 is NOT_ADOPTED');
    assert.equal(res.authorityContext.sp01, 'NOT_ADOPTED', 'sp01 is NOT_ADOPTED');

    // Section-level verification under genuine combined authority:
    // phiTinh is unlocked for natal D-3 only; non-natal Tứ Hóa remains blocked
    assert.equal(res.sections.phiTinh.ok, true);
    assert.equal(res.sections.phiTinh.status, 'EVALUATED');
    assert.equal(res.sections.phiTinh.authorityStatus, 'ADOPTED');
    assert.equal(res.sections.phiTinh.simulated, false);
    assert.equal(res.sections.phiTinh.data.d3NatalStatus, 'ADOPTED');
    assert.equal(res.sections.phiTinh.data.d3NonNatalStatus, 'NOT_ADOPTED');
    assert.equal(res.sections.phiTinh.data.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
    assert.ok(res.sections.phiTinh.data.palaceStems.ok);
    assert.ok(res.sections.phiTinh.data.laiNhan.ok);
    assert.ok(res.sections.phiTinh.data.natalGuard.ok);

    // D-2 and D-5 sections remain UNRESOLVED under genuine main authority
    assert.equal(res.sections.formationsV3Ext.status, 'UNRESOLVED');
    assert.equal(res.sections.formationParity.status, 'UNRESOLVED');
    assert.equal(res.sections.trungChau60.status, 'UNRESOLVED');

    // dryRunEvaluate also preserves WeakMap identity of combinedCap
    const dryRes = dryRunEvaluate(birthInput, { authorityCapability: combinedCap });
    assert.equal(dryRes.simulated, false);
    assert.equal(dryRes.authorityMode, 'OWNER_ADOPTION_V1_V2');
    assert.equal(dryRes.summary.authorityContext.d1, 'ADOPTED');
    assert.equal(dryRes.summary.authorityContext.d3Natal, 'ADOPTED');
    assert.equal(dryRes.summary.authorityContext.d3NonNatal, 'NOT_ADOPTED');
    assert.equal(dryRes.summary.authorityContext.d2, 'NOT_ADOPTED');
    assert.ok(dryRes.summary.evaluatedSections.includes('phiTinh'));
});

// ---- Test: Forged capability objects, raw booleans, strings, numbers are rejected ----
test('[Anti3] Forged capability objects, raw booleans, strings, and numbers are rejected fail-closed', async (t) => {
    const {
        evaluatePrivateStructural,
        createInertSimulationToken,
        castLocalChart,
    } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });
    const realSimToken = createInertSimulationToken({ domains: ['d2'] });

    const spoofPayloads = [
        {
            label: 'forged capability with Set',
            options: {
                authorityCapability: {
                    kind: 'b3-domain-contract-authority',
                    decisions: new Set(['MDC-D2/1#D2-STRUCT']),
                },
            },
            expectedFlag: 'forgedAuthorityCapability',
        },
        {
            label: 'forged capability passed as authority',
            options: {
                authority: {
                    kind: 'b3-domain-contract-authority',
                    decisions: ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT'],
                    mode: 'OWNER_ADOPTION_V1_V2',
                },
            },
            expectedFlag: 'forgedAuthorityCapability',
        },
        {
            label: 'forged capability passed directly as options',
            options: {
                kind: 'b3-domain-contract-authority',
                decisions: new Set(['MDC-D2/1#D2-STRUCT']),
            },
            expectedFlag: 'forgedAuthorityCapability',
        },
        {
            label: 'cloned unminted simulation token',
            options: {
                simulationToken: { ...realSimToken },
            },
            expectedFlag: 'forgedSimulationToken',
        },
        {
            label: 'raw boolean in authorityContext',
            options: {
                authorityContext: { d2: true },
            },
            expectedFlag: 'authorityContext.d2',
        },
        {
            label: 'string in authorityContext',
            options: {
                authorityContext: { d2: 'ADOPTED' },
            },
            expectedFlag: 'authorityContext.d2',
        },
        {
            label: 'number in authorityContext',
            options: {
                authorityContext: { d3: 1 },
            },
            expectedFlag: 'authorityContext.d3',
        },
        {
            label: 'raw boolean as authorityCapability',
            options: {
                authorityCapability: true,
            },
            expectedFlag: 'forgedAuthorityCapability',
        },
        {
            label: 'string as authorityCapability',
            options: {
                authorityCapability: 'OWNER_ADOPTION',
            },
            expectedFlag: 'forgedAuthorityCapability',
        },
        {
            label: 'number as authorityCapability',
            options: {
                authorityCapability: 1,
            },
            expectedFlag: 'forgedAuthorityCapability',
        },
    ];

    for (const { label, options, expectedFlag } of spoofPayloads) {
        const res = evaluatePrivateStructural(cast.normalizedChart, options);
        assert.equal(res.ok, false, `${label}: ok must be false`);
        assert.equal(res.simulated, false, `${label}: simulated must be false`);
        assert.equal(res.authorityMode, 'CLOSED_DEFAULT', `${label}: authorityMode must be CLOSED_DEFAULT`);
        assert.ok(
            res.spoofedFlags.includes(expectedFlag),
            `${label}: spoofedFlags (${JSON.stringify(res.spoofedFlags)}) must include ${expectedFlag}`
        );
        assert.ok(
            res.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'),
            `${label}: reasonCodes must include CALLER_AUTHORITY_CLAIM_REJECTED`
        );
        for (const [dom, val] of Object.entries(res.authorityContext)) {
            assert.equal(val, 'NOT_ADOPTED', `${label}: ${dom} must remain NOT_ADOPTED`);
        }
        for (const [secName, sec] of Object.entries(res.sections)) {
            assert.equal(sec.status, 'UNRESOLVED', `${label}: ${secName} must remain UNRESOLVED`);
            assert.equal(sec.authorityStatus, 'NOT_ADOPTED', `${label}: ${secName} authorityStatus must remain NOT_ADOPTED`);
        }
    }
});

// ---- Test: Partial approvals (D2-STRUCT only, D-3 natal L-10 vs non-natal, D-7 LN-1) ----
test('[Anti3] Partial approvals distinguish D2-STRUCT vs D2-UNIT, D-3 natal vs non-natal, and D-7 LN-1', async (t) => {
    const {
        deriveAuthorityScopeFromDecisions,
        evaluatePrivateStructural,
        createInertSimulationToken,
        castLocalChart,
    } = await import('../private/integrationHub/index.js');
    const { DECISION_LANES } = await import('../src/knowledge/semantics/domainContracts/authority.js');
    const { DK } = await import('../src/knowledge/semantics/domainContracts/contracts.js');

    // 1. D2-STRUCT only -> d2: 'PARTIALLY_ADOPTED', d2Struct: 'ADOPTED', d2Digest: 'NOT_ADOPTED', d2Unit: 'NOT_ADOPTED'
    const partialD2Scope = deriveAuthorityScopeFromDecisions(
        new Set([DK.D2_STRUCT]),
        { [DK.D2_STRUCT]: DECISION_LANES.V2 }
    );
    assert.equal(partialD2Scope.d2, 'PARTIALLY_ADOPTED');
    assert.equal(partialD2Scope.d2Struct, 'ADOPTED');
    assert.equal(partialD2Scope.d2Digest, 'NOT_ADOPTED');
    assert.equal(partialD2Scope.d2Unit, 'NOT_ADOPTED');

    // Full D-2 (D2-STRUCT + D2-DIGEST + D2-UNIT) -> d2: 'ADOPTED'
    const fullD2Scope = deriveAuthorityScopeFromDecisions(
        new Set([DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT]),
        {
            [DK.D2_STRUCT]: DECISION_LANES.V2,
            [DK.D2_DIGEST]: DECISION_LANES.V2,
            [DK.D2_UNIT]: DECISION_LANES.V2,
        }
    );
    assert.equal(fullD2Scope.d2, 'ADOPTED');
    assert.equal(fullD2Scope.d2Struct, 'ADOPTED');
    assert.equal(fullD2Scope.d2Digest, 'ADOPTED');
    assert.equal(fullD2Scope.d2Unit, 'ADOPTED');

    // 2. D-3 natal L-10 -> d3Natal: 'ADOPTED', d3: 'ADOPTED', d3NonNatal: 'NOT_ADOPTED'
    const d3Scope = deriveAuthorityScopeFromDecisions(
        new Set([DK.L10]),
        { [DK.L10]: DECISION_LANES.V2 }
    );
    assert.equal(d3Scope.d3Natal, 'ADOPTED');
    assert.equal(d3Scope.d3, 'ADOPTED');
    assert.equal(d3Scope.d3NonNatal, 'NOT_ADOPTED');

    // 3. D-7 LN-1 -> d7: 'PARTIALLY_ADOPTED'
    const d7Scope = deriveAuthorityScopeFromDecisions(
        new Set([DK.D7_LN1]),
        { [DK.D7_LN1]: DECISION_LANES.V2 }
    );
    assert.equal(d7Scope.d7, 'PARTIALLY_ADOPTED');

    // 4. Simulated D2-STRUCT only unlocks structural formation evaluation while keeping d2Digest and d2Unit NOT_ADOPTED
    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });
    const simD2Struct = createInertSimulationToken({ domains: ['d2Struct'] });
    const res = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: simD2Struct,
    });
    assert.equal(res.simulated, true);
    assert.equal(res.authorityContext.d2Struct, 'SIMULATED_INERT');
    assert.equal(res.authorityContext.d2Digest, 'NOT_ADOPTED');
    assert.equal(res.authorityContext.d2Unit, 'NOT_ADOPTED');
    assert.equal(res.sections.formationsV3Ext.status, 'EVALUATED');
    assert.equal(res.sections.formationsV3Ext.authorityStatus, 'SIMULATED_INERT');
    assert.equal(res.sections.formationsV3Ext.unitReleaseAuthorized, false);
});

// ---- Test: D-5 separation from Trung Châu 60 star-system geometry ----
test('[Anti3] Trung Châu 60 star-system geometry is independent of D-5 VCD borrowing authority', async (t) => {
    const {
        evaluatePrivateStructural,
        createInertSimulationToken,
        castLocalChart,
    } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // 1. When d5 is NOT_ADOPTED (default), starSystems and orbit are still computed unconditionally as pure geometry,
    // while vcdComparison is null and section status remains UNRESOLVED with D5_NOT_ADOPTED.
    const closedRes = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'TRUNG_CHAU',
    });
    const tcClosed = closedRes.sections.trungChau60;
    assert.equal(tcClosed.status, 'UNRESOLVED');
    assert.equal(tcClosed.authorityStatus, 'NOT_ADOPTED');
    assert.ok(tcClosed.reasonCodes.includes('D5_NOT_ADOPTED'));
    assert.ok(tcClosed.data, 'trungChau60.data present even when D-5 is NOT_ADOPTED');
    assert.equal(tcClosed.data.geometryAuthority, 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5');
    assert.equal(tcClosed.data. starSystems.ok, true, '60-star-system geometry computed when D-5 is NOT_ADOPTED');
    assert.equal(tcClosed.data.orbit.ok, true, 'Chart orbit computed when D-5 is NOT_ADOPTED');
    assert.equal(tcClosed.data.vcdComparison, null, 'vcdComparison is null when D-5 is NOT_ADOPTED');
    assert.equal(tcClosed.data.vcdBorrowingStatus, 'UNRESOLVED_D5_NOT_ADOPTED');

    // 2. When d5 is simulated via createInertSimulationToken, vcdComparison is computed alongside starSystems and orbit.
    const simD5 = createInertSimulationToken({ domains: ['d5'] });
    const simRes = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'TRUNG_CHAU',
        simulationToken: simD5,
    });
    const tcSim = simRes.sections.trungChau60;
    assert.equal(tcSim.ok, true);
    assert.equal(tcSim.status, 'EVALUATED');
    assert.equal(tcSim.authorityStatus, 'SIMULATED_INERT');
    assert.equal(tcSim.simulated, true);
    assert.equal(tcSim.data.geometryAuthority, 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5');
    assert.equal(tcSim.data.vcdBorrowingAuthority, 'SIMULATED_INERT');
    assert.ok(tcSim.data.vcdComparison, 'vcdComparison is computed when D-5 is active');
    assert.equal(tcSim.data.starSystems.ok, true);
    assert.equal(tcSim.data.orbit.ok, true);
});

// ---- Test: Simulation isolation (createInertSimulationToken & createSimulatedAdoption) ----
test('[Anti3] Simulation isolation: createInertSimulationToken and createSimulatedAdoption never emit ADOPTED', async (t) => {
    const {
        evaluatePrivateStructural,
        createInertSimulationToken,
        isInertSimulationToken,
        castLocalChart,
    } = await import('../private/integrationHub/index.js');
    const { createSimulatedAdoption } = await import('../src/knowledge/semantics/domainContracts/simulation.js');
    const { DK } = await import('../src/knowledge/semantics/domainContracts/contracts.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // 1. createInertSimulationToken rejects spoofed flags, accessors, and invalid domain names
    assert.throws(() => createInertSimulationToken({ approved: true }), /SPOOFED_AUTHORITY_FORBIDDEN/);
    assert.throws(() => createInertSimulationToken({ released: true }), /SPOOFED_AUTHORITY_FORBIDDEN/);
    assert.throws(() => createInertSimulationToken({ interpretationAllowed: true }), /SPOOFED_AUTHORITY_FORBIDDEN/);
    assert.throws(() => createInertSimulationToken({ publicExposure: true }), /SPOOFED_AUTHORITY_FORBIDDEN/);
    assert.throws(() => createInertSimulationToken({ domains: ['unknownDomain'] }), /INVALID_SIMULATION_DOMAIN/);

    const getterSpec = {};
    Object.defineProperty(getterSpec, 'domains', {
        enumerable: true,
        get() { return ['d2']; },
    });
    assert.throws(() => createInertSimulationToken(getterSpec), /SPOOFED_AUTHORITY_FORBIDDEN/);

    // 2. Minted simulation token is recognized by WeakSet and never emits ADOPTED
    const token = createInertSimulationToken({ domains: ['d2', 'd3', 'd5'] });
    assert.equal(isInertSimulationToken(token), true);
    assert.equal(isInertSimulationToken({ ...token }), false);

    const tokenRes = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationToken: token,
    });
    assert.equal(tokenRes.simulated, true);
    assert.equal(tokenRes.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(tokenRes.publication, 'WITHHELD');
    assert.equal(tokenRes.interpretationAllowed, false);
    for (const [k, v] of Object.entries(tokenRes.authorityContext)) {
        assert.notEqual(v, 'ADOPTED', `Domain ${k} must never be ADOPTED under createInertSimulationToken`);
        assert.ok(v === 'SIMULATED_INERT' || v === 'NOT_ADOPTED');
    }
    for (const [k, s] of Object.entries(tokenRes.sections)) {
        assert.notEqual(s.authorityStatus, 'ADOPTED', `Section ${k} must never have authorityStatus ADOPTED`);
    }

    // 3. B3 createSimulatedAdoption capability is recognized as simulation and never emits ADOPTED
    const simCap = createSimulatedAdoption({
        decisions: [DK.D1, DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT, DK.L10, DK.D4_A, DK.D6, DK.D7_LN1, DK.D8_REG, DK.D8A],
    });
    const simCapRes = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        simulationCapability: simCap,
    });
    assert.equal(simCapRes.simulated, true);
    assert.equal(simCapRes.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(simCapRes.publication, 'WITHHELD');
    assert.equal(simCapRes.interpretationAllowed, false);
    assert.equal(simCapRes.authorityContext.d2, 'SIMULATED_INERT');
    assert.equal(simCapRes.authorityContext.d3Natal, 'SIMULATED_INERT');
    assert.equal(simCapRes.authorityContext.d3NonNatal, 'NOT_ADOPTED');
    assert.equal(simCapRes.authorityContext.d5, 'NOT_ADOPTED');
    for (const [k, v] of Object.entries(simCapRes.authorityContext)) {
        assert.notEqual(v, 'ADOPTED', `Domain ${k} must never be ADOPTED under createSimulatedAdoption`);
    }
    for (const [k, s] of Object.entries(simCapRes.sections)) {
        assert.notEqual(s.authorityStatus, 'ADOPTED', `Section ${k} must never have authorityStatus ADOPTED`);
    }
});

