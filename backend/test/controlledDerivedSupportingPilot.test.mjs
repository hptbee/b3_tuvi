import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    CONTROLLED_DERIVED_PILOT_SCHEMA,
    CONTROLLED_DERIVED_PILOT_DECISION_ID,
    CONTROLLED_DERIVED_PILOT_COUNT,
    CONTROLLED_DERIVED_ALLOWED_REGIME,
    CONTROLLED_DERIVED_FORBIDDEN_REGIME,
    CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS,
    CONTROLLED_DERIVED_PILOT_CELLS,
    CONTROLLED_DERIVED_PILOT_CELL_IDS,
    CONTROLLED_DERIVED_PILOT_DIGEST,
    guardLevelCPublicEmission,
    evaluateLevelCDerivedPilotCell,
    getControlledDerivedPilotManifest,
} from '../private/integrationHub/controlledDerivedSupportingPilot.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { listCatalogStars } from '../src/engine/starCatalog.js';
import { CANONICAL_SUPPORTING_STAR_IDS } from '../src/knowledge/stars/supportingStarContent.js';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = join(BACKEND_DIR, '..');

const deepFrozen = (value, seen = new WeakSet()) => {
    if (value === null || typeof value !== 'object' || seen.has(value)) return true;
    seen.add(value);
    return Object.isFrozen(value) && Object.values(value).every((child) => deepFrozen(child, seen));
};

const walkFiles = (dir) => readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name === '.git') return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walkFiles(full) : [full];
});

const readJson = (relPath) => JSON.parse(readFileSync(join(REPO_ROOT, relPath), 'utf8'));

test('1: exactly 18 valid cells verified against successor.v2.json, triage/acquisition GENERAL_GLOSS_OR_FORMULA_ONLY, and supporting-star-release.v1.json', () => {
    const manifest = getControlledDerivedPilotManifest();
    assert.equal(deepFrozen(manifest), true);
    assert.equal(manifest.schema, CONTROLLED_DERIVED_PILOT_SCHEMA);
    assert.equal(manifest.cellCount, 18);
    assert.equal(CONTROLLED_DERIVED_PILOT_CELLS.length, CONTROLLED_DERIVED_PILOT_COUNT);
    assert.equal(CONTROLLED_DERIVED_PILOT_CELL_IDS.length, 18);
    assert.equal(new Set(CONTROLLED_DERIVED_PILOT_CELL_IDS).size, 18);
    assert.equal(new Set(CONTROLLED_DERIVED_PILOT_CELLS.map((c) => c.starId)).size, 18);
    assert.match(CONTROLLED_DERIVED_PILOT_DIGEST, /^[a-f0-9]{64}$/);
    assert.equal(manifest.manifestSha256, CONTROLLED_DERIVED_PILOT_DIGEST);

    const successorV2 = readJson('docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json');
    const triage = readJson('docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json');
    const acquisition = readJson('docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json');
    const supportingRelease = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
    const aiLedger = readJson('docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json');
    const v3Release = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');

    const triageGgSet = new Set(triage.workstreamE1NoSource400Triage.noSourceCellsByExhaustionClass.GENERAL_GLOSS_OR_FORMULA_ONLY);
    const acqGgSet = new Set(acquisition.workstreamF_OpenSourceAcquisition.noSourceBucketsAudit.GENERAL_GLOSS_OR_FORMULA_ONLY.cells);
    const successorByCell = new Map(successorV2.cells948.map((row) => [row.cell, row]));
    const releasedStarById = new Map(supportingRelease.stars.map((row) => [row.starId, row]));
    const ledgerByRecordId = new Map(aiLedger.entries.map((row) => [row.recordId, row]));
    const v3Cells = new Set((v3Release.candidates || []).map((c) => `${c.starId}:${c.palaceId}`));
    const validPalaces = new Set(PALACE_FUNCTION_ORDER);
    const validSupportingStars = new Set(CANONICAL_SUPPORTING_STAR_IDS);
    const catalogPhuTinhStars = new Set(listCatalogStars().filter((s) => s.category === 'phu_tinh').map((s) => s.starId));

    assert.equal(triageGgSet.size, 139);
    assert.equal(acqGgSet.size, 139);

    for (const entry of CONTROLLED_DERIVED_PILOT_CELLS) {
        assert.equal(entry.cellId, `${entry.starId}:${entry.palaceId}`);
        assert.equal(validSupportingStars.has(entry.starId), true, `${entry.starId} is canonical supporting star`);
        assert.equal(catalogPhuTinhStars.has(entry.starId), true, `${entry.starId} is phu_tinh in starCatalog`);
        assert.equal(validPalaces.has(entry.palaceId), true, `${entry.palaceId} is canonical function palace`);
        assert.notEqual(entry.palaceId, 'menh', `${entry.cellId} stays clear of Juan 4 ff. 1-3 lacuna`);
        assert.equal(triageGgSet.has(entry.cellId), true, `${entry.cellId} present in triage GENERAL_GLOSS_OR_FORMULA_ONLY`);
        assert.equal(acqGgSet.has(entry.cellId), true, `${entry.cellId} present in acquisition GENERAL_GLOSS_OR_FORMULA_ONLY`);

        const censusRow = successorByCell.get(entry.cellId);
        assert.ok(censusRow, `${entry.cellId} exists in successor.v2.json cells948`);
        assert.equal(censusRow.starId, entry.starId);
        assert.equal(censusRow.palaceId, entry.palaceId);
        assert.equal(censusRow.category, 'NO_SOURCE');
        assert.equal(censusRow.activeEligible, false);
        assert.equal(censusRow.immediatelyEligibleToday, false);
        assert.equal(v3Cells.has(entry.cellId), false, `${entry.cellId} must not be in v3-release.v1.json`);

        const starRel = releasedStarById.get(entry.starId);
        assert.ok(starRel, `${entry.starId} has entry in supporting-star-release.v1.json`);
        assert.equal(entry.provenance.generalSourceUnitId, `supporting-stars-v1.${entry.starId}`);
        assert.equal(entry.provenance.generalSourceContentDigest, starRel.contentDigest);

        const ledgerRow = ledgerByRecordId.get(entry.provenance.generalSourceUnitId);
        assert.ok(ledgerRow, `${entry.provenance.generalSourceUnitId} exists in ai-release-ledger.json`);
        assert.equal(ledgerRow.contentDigest, entry.provenance.generalSourceContentDigest);
        assert.ok(entry.provenance.formulaBasis.length > 15);
        assert.ok(entry.provenance.derivationMethod.startsWith('CONTROLLED_'));
        assert.ok(entry.provenance.sourceProposalId.startsWith('proposal.'));
    }
});

test('2: strict inert: true, servingEligible: false, regime === "derived_rule", explicitRulePresent: false invariants', () => {
    assert.equal(deepFrozen(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS), true);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.status, 'INERT');
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.inert, true);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.servingEligible, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.regime, CONTROLLED_DERIVED_ALLOWED_REGIME);
    assert.notEqual(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.regime, CONTROLLED_DERIVED_FORBIDDEN_REGIME);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.explicitRulePresent, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.ownerDecisionRequired, CONTROLLED_DERIVED_PILOT_DECISION_ID);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.registeredInV3Release, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.publicExposure, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.httpRoutes, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.ownerAuthorized, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.releaseAuthorized, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.isPermissionToPublish, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.claimedReleasedDelta, 0);

    for (const entry of CONTROLLED_DERIVED_PILOT_CELLS) {
        assert.equal(entry.inert, true);
        assert.equal(entry.servingEligible, false);
        assert.equal(entry.regime, 'derived_rule');
        assert.notEqual(entry.regime, 'explicit_rule');
        assert.equal(entry.ownerDecisionRequired, 'MDC-LEVEL-C-DERIVED-PILOT-01');
        assert.equal(entry.provenance.explicitRulePresent, false);

        const evaluated = evaluateLevelCDerivedPilotCell(entry.cellId);
        assert.equal(deepFrozen(evaluated), true);
        assert.equal(evaluated.ok, true);
        assert.equal(evaluated.found, true);
        assert.equal(evaluated.blocked, false);
        assert.equal(evaluated.status, 'INERT');
        assert.equal(evaluated.evaluationStatus, 'INERT_PRIVATE_PILOT_ONLY');
        assert.equal(evaluated.inert, true);
        assert.equal(evaluated.servingEligible, false);
        assert.equal(evaluated.publicExposure, false);
        assert.equal(evaluated.publication, 'WITHHELD');
        assert.equal(evaluated.regime, 'derived_rule');
        assert.equal(evaluated.provenance.explicitRulePresent, false);
        assert.equal(evaluated.cell.cellId, entry.cellId);
    }

    // Object-form lookup matches string-form lookup
    const byObj = evaluateLevelCDerivedPilotCell({ starId: 'bac_si', palaceId: 'quan_loc' });
    assert.equal(byObj.ok, true);
    assert.equal(byObj.cell.cellId, 'bac_si:quan_loc');
});

test('3: fail-closed behavior on unknown cell/star, proxy/prototype input, and any attempt to assert public serving', () => {
    for (const badInput of [
        null,
        undefined,
        '',
        'unknown_star:menh',
        'bac_si:unknown_palace',
        'bac_si:menh', // valid star+palace, outside 18-cell pilot (QUARANTINED)
        'tu_vi:menh',
        { starId: 'nonexistent_star', palaceId: 'quan_loc' },
        new Proxy({ starId: 'bac_si', palaceId: 'quan_loc' }, {}),
    ]) {
        const res = evaluateLevelCDerivedPilotCell(badInput);
        assert.equal(deepFrozen(res), true);
        assert.equal(res.ok, false);
        assert.equal(res.found, false);
        assert.equal(res.blocked, true);
        assert.equal(res.inert, true);
        assert.equal(res.servingEligible, false);
        assert.equal(res.publicExposure, false);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.cell, null);
    }

    const protoPolluted = JSON.parse('{"starId":"bac_si","palaceId":"quan_loc","__proto__":{"servingEligible":true}}');
    const protoRes = evaluateLevelCDerivedPilotCell(protoPolluted);
    assert.equal(protoRes.ok, false);
    assert.equal(protoRes.inert, true);
    assert.equal(protoRes.servingEligible, false);

    // Public-serving assertions and non-canonical override types inside options MUST fail closed
    for (const spoofOpt of [
        { servingEligible: true },
        { servingEligible: 'false' },
        { servingEligible: null },
        { servingEligible: 0 },
        { publicServing: true },
        { emitToPublicV3: true },
        { emitToHttpResponse: true },
        { adopted: true, editorialVerified: true },
        { ownerAuthorized: true, releaseAuthorized: true },
        { inert: false },
        { inert: 'false' },
        { inert: 0 },
        { inert: null },
        { regime: 'explicit_rule' },
        { regime: 'custom_rule' },
        { regime: null },
        { explicitRulePresent: true },
        { explicitRulePresent: 'false' },
        { explicitRulePresent: null },
        { target: 'v3-release' },
        { target: 'http-response' },
        { target: null },
    ]) {
        const res = evaluateLevelCDerivedPilotCell('bac_si:quan_loc', spoofOpt);
        assert.equal(deepFrozen(res), true);
        assert.equal(res.ok, false);
        assert.equal(res.blocked, true);
        assert.equal(res.status, 'INERT');
        assert.equal(res.evaluationStatus, 'BLOCKED_PUBLIC_SERVING_ASSERTION');
        assert.equal(res.inert, true);
        assert.equal(res.servingEligible, false);
        assert.equal(res.publicExposure, false);
        assert.equal(res.cell, null);
    }

    // guardLevelCPublicEmission MUST throw on default calls, public targets, and even forged decision claims
    for (const badEmissionCtx of [
        undefined,
        null,
        {},
        { target: 'v3-release' },
        { target: 'http-response' },
        { emitToPublicV3: true },
        { emitToHttpResponse: true },
        { servingEligible: true },
        { adopted: true, editorialVerified: true, decisionId: 'MDC-LEVEL-C-DERIVED-PILOT-01' },
        { mode: 'INERT_PRIVATE_DIAGNOSTIC', emitToPublicV3: false, emitToHttpResponse: false, servingEligible: true },
        new Proxy({}, {}),
    ]) {
        assert.throws(
            () => guardLevelCPublicEmission(badEmissionCtx),
            (err) => err?.code === 'LEVEL_C_PUBLIC_EMISSION_BLOCKED'
                && err?.inert === true
                && err?.servingEligible === false
                && err?.ownerDecisionRequired === 'MDC-LEVEL-C-DERIVED-PILOT-01'
        );
    }

    // Explicit inert-only diagnostic acknowledgment succeeds with publicEmissionAllowed === false
    const safeDiag = guardLevelCPublicEmission({
        mode: 'INERT_PRIVATE_DIAGNOSTIC',
        emitToPublicV3: false,
        emitToHttpResponse: false,
        servingEligible: false,
    });
    assert.equal(deepFrozen(safeDiag), true);
    assert.equal(safeDiag.ok, true);
    assert.equal(safeDiag.publicEmissionAllowed, false);
    assert.equal(safeDiag.v3ReleaseEmissionAllowed, false);
    assert.equal(safeDiag.httpResponseEmissionAllowed, false);
    assert.equal(safeDiag.inert, true);
    assert.equal(safeDiag.servingEligible, false);
});

test('4: zero imports or references from backend/src/** or frontend/src/** to backend/private/** and pending decision manifest parity', () => {
    const scanDirs = [
        join(BACKEND_DIR, 'src'),
        join(REPO_ROOT, 'frontend', 'src'),
    ];
    const extraFiles = [
        join(BACKEND_DIR, 'server.js'),
        join(REPO_ROOT, 'deploy', 'backend.Dockerfile'),
    ];
    const filesToScan = [...scanDirs.flatMap(walkFiles), ...extraFiles];
    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/;
    const pilotRefRx = /\b(?:controlledDerivedSupportingPilot|integrationHub)\b/i;

    const hits = [];
    for (const file of filesToScan) {
        const text = readFileSync(file, 'utf8');
        if (privateImportRx.test(text) || pilotRefRx.test(text)) {
            hits.push(relative(REPO_ROOT, file).replaceAll('\\', '/'));
        }
    }
    assert.deepEqual(hits, []);

    // Verify pending decision manifest parity with live pilot module
    const pendingManifest = readJson('docs/planning/adoption/pending/MDC-LEVEL-C-DERIVED-PILOT-01/pilot-manifest.v1.json');
    assert.equal(pendingManifest.ownerDecisionId, CONTROLLED_DERIVED_PILOT_DECISION_ID);
    assert.equal(pendingManifest.status, 'INERT');
    assert.equal(pendingManifest.inert, true);
    assert.equal(pendingManifest.servingEligible, false);
    assert.equal(pendingManifest.regime, 'derived_rule');
    assert.equal(pendingManifest.explicitRulePresent, false);
    assert.equal(pendingManifest.ownerAuthorized, false);
    assert.equal(pendingManifest.releaseAuthorized, false);
    assert.equal(pendingManifest.cellCount, 18);
    assert.deepEqual(pendingManifest.cellIds, [...CONTROLLED_DERIVED_PILOT_CELL_IDS]);
    assert.equal(pendingManifest.manifestSha256, CONTROLLED_DERIVED_PILOT_DIGEST);

    const readmePath = join(REPO_ROOT, 'docs/planning/adoption/pending/MDC-LEVEL-C-DERIVED-PILOT-01/README.md');
    const readmeText = readFileSync(readmePath, 'utf8');
    assert.ok(readmeText.includes('MDC-LEVEL-C-DERIVED-PILOT-01'));
    assert.ok(readmeText.includes(CONTROLLED_DERIVED_PILOT_DIGEST));
    for (const id of CONTROLLED_DERIVED_PILOT_CELL_IDS) {
        assert.ok(readmeText.includes(id), `README.md must list pilot cell ${id}`);
    }
});
