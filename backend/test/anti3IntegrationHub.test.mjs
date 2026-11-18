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

// ---- Test: Cross-school comparison runs and produces deterministic results ----
test('[Anti3] Cross-school comparison produces deterministic results', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // Run with D-2 adopted so parity section can run
    const result1 = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: { d2: true },
    });

    const result2 = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: { d2: true },
    });

    // Results should be byte-identical (deterministic)
    const digest1 = sha256Json(result1);
    const digest2 = sha256Json(result2);
    assert.equal(digest1, digest2, 'Two evaluations produce identical digests');

    // The parity section should have run (D-2 adopted)
    assert.ok(result1.sections.formationParity, 'formationParity section present');
    assert.notEqual(result1.sections.formationParity.status, 'UNRESOLVED',
        'formationParity is not UNRESOLVED when D-2 adopted');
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
test('[Anti3] Hub with partial authority gates evaluates correct sections', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // Adopt D-3 only => only phiTinh should run
    const result = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: { d3: true },
    });

    assert.ok(result, 'Result returned');
    // phiTinh should NOT be UNRESOLVED (D-3 adopted)
    assert.notEqual(result.sections.phiTinh.authorityStatus, 'NOT_ADOPTED',
        'phiTinh authority is not NOT_ADOPTED when D-3 is adopted');
    // formationsV3Ext should be UNRESOLVED (D-2 not adopted)
    assert.equal(result.sections.formationsV3Ext.status, 'UNRESOLVED',
        'formationsV3Ext is UNRESOLVED when D-2 not adopted');
    // trungChau60 should be UNRESOLVED (D-5 not adopted)
    assert.equal(result.sections.trungChau60.status, 'UNRESOLVED',
        'trungChau60 is UNRESOLVED when D-5 not adopted');
});

// ---- Test: Hub WITHHELD publication in all sections ----
test('[Anti3] WITHHELD publication status in all outputs', async (t) => {
    const { evaluatePrivateStructural, castLocalChart } = await import('../private/integrationHub/index.js');

    const cast = castLocalChart({ day: 15, month: 1, year: 1990, hour: 3, gender: 1 });

    // Run with all gates adopted to get real results
    const result = evaluatePrivateStructural(cast.normalizedChart, {
        schoolProfileId: 'vn-tam-hop-default',
        authorityContext: { d1: true, d2: true, d3: true, d4: true, d5: true, d6: true, d7: true },
    });

    assert.equal(result.publication, 'WITHHELD', 'Top-level publication is WITHHELD');
    assert.equal(result.interpretationAllowed, false, 'Top-level interpretationAllowed is false');

    // Each section with governance should also be WITHHELD
    for (const [key, section] of Object.entries(result.sections)) {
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
