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
    LEVEL_C_INFERENCE_SCHEMA,
    LEVEL_C_BATCH_SCHEMA,
    LEVEL_C_OWNER_DECISION_ID,
    LEVEL_C_CANONICAL_STATUS,
    LEVEL_C_TOTAL_CELLS,
    LEVEL_C_TOTAL_STARS,
    LEVEL_C_BASIS,
    LEVEL_C_GOVERNANCE_LOCKS,
    LEVEL_C_139_CELLS,
    LEVEL_C_139_CELLS_DIGEST,
    evaluateLevelCSupportingInferenceSync,
    evaluateLevelCSupportingInference,
    evaluateLevelC139Batch,
} from '../private/integrationHub/controlledDerivedSupportingPilot.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { listCatalogStars } from '../src/engine/starCatalog.js';
import { CANONICAL_SUPPORTING_STAR_IDS } from '../src/knowledge/stars/supportingStarContent.js';
import { defaultSupportingStarRelease } from '../src/knowledge/stars/supportingStarRelease.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';

const LEVEL_C_CELL_SET = new Set(LEVEL_C_139_CELLS);
// Pre-Level-C view of defaultV3Release: retains real Major-star V3 readings while excluding the 139 Level-C cells
// so the INERT_LEVEL_C_DERIVED_EVALUATED path and 139-cell derived batch remain exercised alongside live canonical precedence.
const preLevelCV3 = {
    releasedCount: () => defaultV3Release.releasedCount(),
    authorizedSelections: () => defaultV3Release.authorizedSelections().filter((s) => !LEVEL_C_CELL_SET.has(`${s.starId}:${s.palaceId}`)),
    prepareCast: (cast) => defaultV3Release.prepareCast(cast),
    interpretCast: (cast, certainty, selection, preparedChart) => (
        LEVEL_C_CELL_SET.has(`${selection.starId}:${selection.palaceId}`)
            ? { availability: 'no_applicable', interpretations: [] }
            : defaultV3Release.interpretCast(cast, certainty, selection, preparedChart)
    ),
};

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
    const pilotRefRx = /\b(?:controlledDerivedSupportingPilot|levelCSupportingInference|integrationHub)\b/i;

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

test('5: real server-cast chart Level-C evaluation checks general_released, palace, tam_hop/doi_cung, and major-star V3 context without fabricating prose', async () => {
    // Witness W-04 places an_quang in thien_di; also test with both birthInput and castLocalChart/normalizedChartCastOf
    const birthInput = { day: 15, month: 1, year: 1975, hour: 4, gender: 1 };
    const cast = normalizedChartCastOf({ ...birthInput, name: '' });
    assert.ok(cast?.chart?.ok);

    // Find a 139 Level-C cell present on this cast chart
    const levelCSet = new Set(LEVEL_C_139_CELLS);
    let targetStarId = null;
    let targetPalaceId = null;
    for (const p of cast.chart.palaces) {
        for (const s of p.stars) {
            if (s.category === 'phu_tinh' && levelCSet.has(`${s.starId}:${p.functionId}`)) {
                targetStarId = s.starId;
                targetPalaceId = p.functionId;
                break;
            }
        }
        if (targetStarId) break;
    }
    assert.ok(targetStarId && targetPalaceId, 'real cast chart must contain at least one 139 Level-C cell');

    const resFromCast = await evaluateLevelCSupportingInference({
        chart: cast,
        starId: targetStarId,
        palaceId: targetPalaceId,
    }, { v3Runtime: preLevelCV3 });
    assert.equal(deepFrozen(resFromCast), true);
    assert.equal(resFromCast.ok, true);
    assert.equal(resFromCast.blocked, false);
    assert.equal(resFromCast.schema, LEVEL_C_INFERENCE_SCHEMA);
    assert.equal(resFromCast.canonicalStatus, LEVEL_C_CANONICAL_STATUS);
    assert.equal(resFromCast.status, 'INERT');
    assert.equal(resFromCast.inert, true);
    assert.equal(resFromCast.servingEligible, false);
    assert.equal(resFromCast.publication, 'WITHHELD');
    assert.equal(resFromCast.publicExposure, false);
    assert.equal(resFromCast.ownerDecisionRequired, LEVEL_C_OWNER_DECISION_ID);
    assert.equal(resFromCast.odSupDerived01Adopted, false);
    assert.equal(resFromCast.publicV3CountDelta, 0);
    assert.equal(resFromCast.regime, 'derived_rule');
    assert.equal(resFromCast.explicitRulePresent, false);
    assert.equal(resFromCast.proseFabricated, false);
    assert.deepEqual(resFromCast.basis, [...LEVEL_C_BASIS]);

    assert.equal(resFromCast.generalStarGate.gate, 'general_released');
    assert.equal(resFromCast.generalStarGate.passed, true);
    assert.equal(resFromCast.generalStarGate.unitId, `supporting-stars-v1.${targetStarId}`);
    assert.match(resFromCast.generalStarGate.contentDigest, /^[a-f0-9]{64}$/);
    assert.ok(resFromCast.generalStarGate.supportingPolarityNature.themesCount >= 1);

    assert.equal(resFromCast.chartContext.starPresentInTargetPalace, true);
    assert.equal(resFromCast.palaceContext.palaceId, targetPalaceId);
    assert.equal(resFromCast.palaceContext.tamHopPalaces.length, 2);
    assert.ok(resFromCast.palaceContext.doiCungPalace);
    assert.equal(resFromCast.palaceContext.doiCungPalace.xungChieu, true);

    assert.equal(resFromCast.derivedInference.proseFabricated, false);
    assert.equal(resFromCast.derivedInference.numericScoring, 'NONE');
    assert.equal(resFromCast.derivedInference.polarityNetting, false);
    assert.equal(resFromCast.citedSources.generalUnit.unitId, `supporting-stars-v1.${targetStarId}`);
    assert.match(resFromCast.outputDigest, /^[a-f0-9]{64}$/);

    // Same cell evaluated via castLocalChart + birthInput produces identical outputDigest
    const localCast = castLocalChart(birthInput);
    const resFromLocalCast = await evaluateLevelCSupportingInference({
        chart: localCast,
        starId: targetStarId,
        palaceId: targetPalaceId,
    }, { v3Runtime: preLevelCV3 });
    assert.equal(resFromLocalCast.outputDigest, resFromCast.outputDigest);

    // Live defaultV3Release now serves canonical contextual readings for the 139 Level-C cells and takes precedence.
    const livePrecedenceRes = await evaluateLevelCSupportingInference({
        chart: cast,
        starId: targetStarId,
        palaceId: targetPalaceId,
    });
    assert.equal(livePrecedenceRes.evaluationStatus, 'DEFERRED_TO_CANONICAL_CONTEXTUAL');
    assert.equal(livePrecedenceRes.canonicalPrecedenceApplied, true);

    // Also verify a real cast chart that triggers released Major-star V3 interpretations in target/tam_hop/doi_cung
    // Witness chart { day: 15, month: 1, year: 1975, hour: 16, gender: 1 } has released V3 major-star readings
    const majorCtxRes = await evaluateLevelCSupportingInference({
        birthInput: { day: 15, month: 1, year: 1975, hour: 16, gender: 1 },
        starId: 'giai_than',
        palaceId: 'phuc_duc',
    }, { v3Runtime: preLevelCV3 });
    assert.equal(majorCtxRes.ok, true);
    assert.equal(majorCtxRes.canonicalStatus, LEVEL_C_CANONICAL_STATUS);
    assert.equal(majorCtxRes.publicV3CountDelta, 0);
});

test('6: fail-closed when general star is missing/unreleased, calendar uncertain, or OD-SUP-DERIVED-01 spoofed without adoption', async () => {
    const birthInput = { day: 15, month: 1, year: 1975, hour: 4, gender: 1 };
    const noopV3 = {
        releasedCount: () => 270,
        authorizedSelections: () => [],
        interpretCast: () => ({ availability: 'no_applicable', interpretations: [] }),
    };

    // 1. Missing general star entry -> BLOCKED_GENERAL_STAR_NOT_RELEASED
    const missingGen = evaluateLevelCSupportingInferenceSync(
        { birthInput, starId: 'bac_si', palaceId: 'quan_loc' },
        { v3Runtime: noopV3, supportingRuntime: { entry: () => null } }
    );
    assert.equal(missingGen.ok, false);
    assert.equal(missingGen.blocked, true);
    assert.equal(missingGen.evaluationStatus, 'BLOCKED_GENERAL_STAR_NOT_RELEASED');
    assert.equal(missingGen.generalReleased, false);
    assert.equal(missingGen.publicV3CountDelta, 0);
    assert.equal(missingGen.canonicalStatus, LEVEL_C_CANONICAL_STATUS);

    // 2. Withheld general star entry -> BLOCKED_GENERAL_STAR_NOT_RELEASED
    const realEntry = defaultSupportingStarRelease.entry('bac_si');
    const withheldRuntime = {
        entry: (id) => (id === 'bac_si' ? { ...realEntry, publication: { state: 'withheld', audience: 'public' } } : null),
    };
    const withheldGen = evaluateLevelCSupportingInferenceSync(
        { birthInput, starId: 'bac_si', palaceId: 'quan_loc' },
        { v3Runtime: noopV3, supportingRuntime: withheldRuntime }
    );
    assert.equal(withheldGen.ok, false);
    assert.equal(withheldGen.blocked, true);
    assert.equal(withheldGen.evaluationStatus, 'BLOCKED_GENERAL_STAR_NOT_RELEASED');
    assert.equal(withheldGen.generalReleased, false);

    // 3. Spoofed OD-SUP-DERIVED-01 flags or forged capabilities MUST fail closed
    for (const spoof of [
        { odSupDerived01: true },
        { odSupDerived01Adopted: true },
        { 'OD-SUP-DERIVED-01': true },
        { 'OD-SUP-DERIVED-01': 'ADOPTED' },
        { odSupDerived01Status: 'ADOPTED' },
        { decisionId: 'OD-SUP-DERIVED-01', adopted: true },
        { canonicalStatus: 'CANONICAL' },
        { publicV3CountDelta: 139 },
        { servingEligible: true },
        { capability: { decisions: ['OD-SUP-DERIVED-01'] } },
        { authority: { mode: 'OWNER_ADOPTION', adopted: true } },
    ]) {
        const spoofedOpt = evaluateLevelCSupportingInferenceSync(
            { birthInput, starId: 'bac_si', palaceId: 'quan_loc' },
            { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease, ...spoof }
        );
        assert.equal(deepFrozen(spoofedOpt), true);
        assert.equal(spoofedOpt.ok, false);
        assert.equal(spoofedOpt.blocked, true);
        assert.equal(spoofedOpt.evaluationStatus, 'BLOCKED_PUBLIC_SERVING_ASSERTION');
        assert.equal(spoofedOpt.canonicalStatus, LEVEL_C_CANONICAL_STATUS);
        assert.equal(spoofedOpt.odSupDerived01Adopted, false);
        assert.equal(spoofedOpt.servingEligible, false);
        assert.equal(spoofedOpt.publicV3CountDelta, 0);

        const spoofedInput = evaluateLevelCSupportingInferenceSync(
            { birthInput, starId: 'bac_si', palaceId: 'quan_loc', ...spoof },
            { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease }
        );
        assert.equal(spoofedInput.ok, false);
        assert.equal(spoofedInput.blocked, true);
        assert.equal(spoofedInput.evaluationStatus, 'BLOCKED_PUBLIC_SERVING_ASSERTION');
        assert.equal(spoofedInput.publicV3CountDelta, 0);
    }

    // 4. Spoofed OD-SUP-DERIVED-01 also blocked by guardLevelCPublicEmission
    assert.throws(
        () => guardLevelCPublicEmission({
            mode: 'INERT_PRIVATE_DIAGNOSTIC',
            emitToPublicV3: false,
            emitToHttpResponse: false,
            servingEligible: false,
            odSupDerived01Adopted: true,
        }),
        (err) => err?.code === 'LEVEL_C_PUBLIC_EMISSION_BLOCKED'
    );
});

test('7: canonical contextual reading precedence overrides / prevents derived fallback when contextual exists', async () => {
    // A. Real server-cast chart + real released canonical contextual unit (loc_ton:dien_trach:2)
    const locTonInput = { day: 15, month: 1, year: 1975, hour: 4, gender: 1 };
    const realContextualRes = await evaluateLevelCSupportingInference({
        birthInput: locTonInput,
        starId: 'loc_ton',
        palaceId: 'dien_trach',
    });
    assert.equal(realContextualRes.ok, true);
    assert.equal(realContextualRes.blocked, false);
    assert.equal(realContextualRes.evaluationStatus, 'DEFERRED_TO_CANONICAL_CONTEXTUAL');
    assert.equal(realContextualRes.reasonCode, 'CANONICAL_CONTEXTUAL_READING_PRECEDENCE');
    assert.equal(realContextualRes.canonicalPrecedenceApplied, true);
    assert.equal(realContextualRes.derivedFallbackBlocked, true);
    assert.equal(realContextualRes.derivedInference, null);
    assert.equal(realContextualRes.canonicalContextual.availability, 'released');
    assert.ok(realContextualRes.canonicalContextual.unitIds.includes('P2:loc_ton:dien_trach:2'));
    assert.equal(realContextualRes.publicV3CountDelta, 0);

    // B. Injected v3Runtime asserting a released contextual unit for a 139-cell entry (bac_si:quan_loc)
    const mockV3WithContextual = {
        releasedCount: () => 271,
        authorizedSelections: () => [{ starId: 'bac_si', palaceId: 'quan_loc' }],
        interpretIdentified: () => ({
            response: {
                availability: 'released',
                interpretations: [{ starId: 'bac_si', palace: 'quan_loc', polarity: 'favourable', paragraphs: ['canonical'] }],
            },
            served: [{ unitId: 'P2:bac_si:quan_loc:1', candidateId: 'c1', contentDigest: 'a'.repeat(64), servedUnder: null }],
            undetermined: [],
            traceStatus: 'COMPLETE',
        }),
    };
    const mockCtxRes = evaluateLevelCSupportingInferenceSync(
        { birthInput: locTonInput, starId: 'bac_si', palaceId: 'quan_loc' },
        { v3Runtime: mockV3WithContextual, supportingRuntime: defaultSupportingStarRelease }
    );
    assert.equal(mockCtxRes.ok, true);
    assert.equal(mockCtxRes.evaluationStatus, 'DEFERRED_TO_CANONICAL_CONTEXTUAL');
    assert.equal(mockCtxRes.canonicalPrecedenceApplied, true);
    assert.equal(mockCtxRes.derivedFallbackBlocked, true);
    assert.equal(mockCtxRes.derivedInference, null);
    assert.deepEqual(mockCtxRes.canonicalContextual.unitIds, ['P2:bac_si:quan_loc:1']);
});

test('8: 139-cell batch evaluation deterministic check across representative real charts', async () => {
    const run1 = await evaluateLevelC139Batch({ v3Runtime: preLevelCV3 });
    const run2 = await evaluateLevelC139Batch({ v3Runtime: preLevelCV3 });

    assert.equal(deepFrozen(run1), true);
    assert.equal(run1.schema, LEVEL_C_BATCH_SCHEMA);
    assert.equal(run1.ok, true);
    assert.equal(run1.totalCells, LEVEL_C_TOTAL_CELLS);
    assert.equal(run1.evaluatedCells, 139);
    assert.equal(run1.readyCells, 139);
    assert.equal(run1.failedCells, 0);
    assert.equal(run1.crashes, 0);
    assert.equal(run1.uniqueStarsCovered, LEVEL_C_TOTAL_STARS);
    assert.equal(run1.palacesCoveredCount, 12);
    assert.equal(run1.publicV3CountDelta, 0);
    assert.equal(run1.canonicalStatus, LEVEL_C_CANONICAL_STATUS);
    assert.equal(run1.odSupDerived01Adopted, false);
    assert.equal(run1.inert, true);
    assert.equal(run1.servingEligible, false);
    assert.equal(run1.cells139Digest, LEVEL_C_139_CELLS_DIGEST);

    // Determinism check
    assert.equal(run1.batchDigest, run2.batchDigest);
    assert.deepEqual(
        run1.results.map((r) => ({ cellId: r.cellId, outputDigest: r.outputDigest })),
        run2.results.map((r) => ({ cellId: r.cellId, outputDigest: r.outputDigest }))
    );
});

test('9: SEC-01..03 adversarial hardening: unverifiable precomputed calendar, spoofed options.preparedChart, and depth-15 nested spoof all FAIL CLOSED', () => {
    const birthInput = { day: 15, month: 1, year: 1975, hour: 4, gender: 1 };
    const serverCast = normalizedChartCastOf({ ...birthInput, name: '' });
    assert.ok(serverCast?.chart?.ok);

    const noopV3 = {
        releasedCount: () => 270,
        authorizedSelections: () => [],
        interpretCast: () => ({ availability: 'no_applicable', interpretations: [] }),
    };

    // SEC-01a: Precomputed chart claiming calendar: { certainty: 'COMPUTED' } WITHOUT valid birthInput MUST fail closed
    const chartWithoutBirth = {
        ...serverCast.chart,
        input: { name: '' },
        calendar: { certainty: 'COMPUTED', lunarYearUncertain: false },
    };
    const sec01a = evaluateLevelCSupportingInferenceSync(
        { chart: chartWithoutBirth, certainty: 'COMPUTED', starId: 'bac_si', palaceId: 'quan_loc' },
        { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease }
    );
    assert.equal(deepFrozen(sec01a), true);
    assert.equal(sec01a.ok, false);
    assert.equal(sec01a.blocked, true);
    assert.equal(sec01a.evaluationStatus, 'REJECTED_INVALID_CHART_OR_CALENDAR');
    assert.equal(sec01a.reasonCode, 'CALENDAR_CERTAINTY_UNVERIFIABLE_BIRTH_INPUT_REQUIRED');
    assert.equal(sec01a.publicV3CountDelta, 0);

    // SEC-01b: Tampered chart whose palaces disagree with canonical server cast for birthInput MUST fail closed
    const tamperedChart = structuredClone(serverCast.chart);
    tamperedChart.palaces[0].stars = [];
    const sec01b = evaluateLevelCSupportingInferenceSync(
        { chart: tamperedChart, birthInput, starId: 'bac_si', palaceId: 'quan_loc' },
        { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease }
    );
    assert.equal(sec01b.ok, false);
    assert.equal(sec01b.blocked, true);
    assert.equal(sec01b.reasonCode, 'CHART_MISMATCH_WITH_BIRTH_INPUT');
    assert.equal(sec01b.publicV3CountDelta, 0);

    // SEC-02: Caller-supplied options.preparedChart MUST fail closed (even with valid birthInput or precomputed chart)
    const sec02a = evaluateLevelCSupportingInferenceSync(
        { birthInput, starId: 'bac_si', palaceId: 'quan_loc' },
        { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease, preparedChart: { forged: true } }
    );
    assert.equal(sec02a.ok, false);
    assert.equal(sec02a.blocked, true);
    assert.equal(sec02a.evaluationStatus, 'BLOCKED_PUBLIC_SERVING_ASSERTION');
    assert.equal(sec02a.reasonCode, 'UNTRUSTED_PREPARED_CHART_OPTION_REJECTED');
    assert.equal(sec02a.publicV3CountDelta, 0);

    const sec02b = evaluateLevelCSupportingInferenceSync(
        { chart: chartWithoutBirth, starId: 'bac_si', palaceId: 'quan_loc' },
        { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease, preparedChart: { ok: true } }
    );
    assert.equal(sec02b.ok, false);
    assert.equal(sec02b.blocked, true);
    assert.equal(sec02b.publicV3CountDelta, 0);

    // SEC-03: Depth-15 nested spoof flag (beyond comparativeBounds depth 8, inside CHART_INPUT_LIMITS depth 16) MUST fail closed
    let deepNode15 = { odSupDerived01Adopted: true };
    for (let i = 0; i < 14; i += 1) {
        deepNode15 = { nested: deepNode15 };
    }
    const sec03a = evaluateLevelCSupportingInferenceSync(
        { birthInput, starId: 'bac_si', palaceId: 'quan_loc', metadata: deepNode15 },
        { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease }
    );
    assert.equal(sec03a.ok, false);
    assert.equal(sec03a.blocked, true);
    assert.equal(sec03a.evaluationStatus, 'BLOCKED_PUBLIC_SERVING_ASSERTION');
    assert.ok(sec03a.rejectedFlags.includes('odSupDerived01Adopted'));
    assert.equal(sec03a.publicV3CountDelta, 0);

    // Also test depth-15 DENIED_SPOOF_FLAGS key (`adopted: true`)
    let deepAdopted15 = { adopted: true };
    for (let i = 0; i < 14; i += 1) {
        deepAdopted15 = { nested: deepAdopted15 };
    }
    const sec03b = evaluateLevelCSupportingInferenceSync(
        { birthInput, starId: 'bac_si', palaceId: 'quan_loc', metadata: deepAdopted15 },
        { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease }
    );
    assert.equal(sec03b.ok, false);
    assert.equal(sec03b.blocked, true);
    assert.equal(sec03b.evaluationStatus, 'BLOCKED_PUBLIC_SERVING_ASSERTION');
    assert.ok(sec03b.rejectedFlags.includes('adopted'));

    // Depth > CHART_INPUT_LIMITS.depth (16) also fails closed via snapshot bounds
    let deepNode20 = { safe: true };
    for (let i = 0; i < 20; i += 1) {
        deepNode20 = { nested: deepNode20 };
    }
    const sec03c = evaluateLevelCSupportingInferenceSync(
        { birthInput, starId: 'bac_si', palaceId: 'quan_loc', metadata: deepNode20 },
        { v3Runtime: noopV3, supportingRuntime: defaultSupportingStarRelease }
    );
    assert.equal(sec03c.ok, false);
    assert.equal(sec03c.blocked, true);
    assert.equal(sec03c.evaluationStatus, 'REJECTED_INVALID_INPUT');
});

test('10: MDC-LEVELC/2 activation leaves 18-cell inert pilot locks intact while defaultV3Release exposes all 4 MDC-LEVELC/2 keys', () => {
    const active = new Set(defaultV3Release.activeDecisionIds() || []);
    for (const key of [
        'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
        'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01',
        'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01',
        'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01',
    ]) {
        assert.equal(active.has(key), true, `defaultV3Release must carry active ${key}`);
    }
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.inert, true);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.servingEligible, false);
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.regime, 'derived_rule');
    assert.equal(CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS.publicExposure, false);
    const evalRes = evaluateLevelCDerivedPilotCell('bac_si:quan_loc');
    assert.equal(evalRes.ok, true);
    assert.equal(evalRes.regime, 'derived_rule');
    assert.equal(evalRes.servingEligible, false);
    assert.equal(evalRes.publicExposure, false);
});
