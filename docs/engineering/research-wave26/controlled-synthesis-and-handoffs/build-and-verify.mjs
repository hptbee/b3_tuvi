#!/usr/bin/env node
// Deterministic builder & --check verifier for Anti 3 Phase 2 PR 5 (Wave 26 Phases G + H + I):
// 10-Level Controlled Synthesis Engine, Six Paired-Palace Axes & D4-R3 Narrowing,
// Phase 2 Golden-Chart Corpus & Adversarial Suite, Opt-In integrationHub Wiring,
// and Master Anti 1 & Anti 2 Handoff Packages.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { branchIndexRelations } from '../../../../backend/src/engine/palaceRelation.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { makeClaim } from '../../../../backend/src/knowledge/semantics/domainContracts/d4Synthesis.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { defaultV3Release, loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import * as integrationHub from '../../../../backend/private/integrationHub/index.js';
import * as phase2Hub from '../../../../backend/private/integrationHub/phase2Index.js';
import { inspectPhase4V3Inventory } from '../../../../backend/private/integrationHub/goldenChartCorpusPhase4.js';
import {
    D4_CONFLICT_NARROWING_V26_SCHEMA,
    MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
    MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
    SIX_PAIRED_AXES_V26_SCHEMA,
    TEN_SYNTHESIS_LEVEL_IDS,
    WAVE24_1001_DISCREPANCY_RESOLUTIONS,
    evaluateSixPairedAxesV26,
    evaluateTenLevelControlledSynthesis,
    propagateSynthesisConflictsAndAbstentions,
} from '../../../../backend/private/integrationHub/multiLevelSynthesisV26.js';
import {
    GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
    GOLDEN_CORPUS_PHASE2_SCHEMA,
    PHASE2_GOLDEN_DIMENSIONS,
    evaluatePhase2GoldenCorpus,
} from '../../../../backend/private/integrationHub/goldenChartCorpusPhase2.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ARTIFACT_PATH = path.join(__dirname, 'wave26-controlled-synthesis-and-golden.v1.json');
const README_PATH = path.join(__dirname, 'README.md');

export const ARTIFACT_SCHEMA = 'b3.research-wave26.controlled-synthesis-and-golden/1';

const FORBIDDEN_EVAL_KEY_RX = /^(?:score|scores|weight|weights|weighting|rank|ranks|ranking|rate|rates|rating|ratings|ratio|ratios|pct|percent|percentage|percentages|point|points|prob|probability|confidence|strength|netPolarity|fortune|meaning|prose|advice|eventDate|eventDates|eventDay|occursOn|occursAt|predictedDate|predictedEvent|datedEvent|happensOn|when)$/i;
const LOCAL_PATH_LEAK_RX = new RegExp(['[A-Za-z]:\\\\', '/Us' + 'ers/', 'file' + ':///'].join('|'));

// Test 1b raw-text ban patterns (constructed dynamically so this verifier does not false-trigger itself)
const TEST1B_BANNED_LITERALS = [
    'ex' + 'press',
    'fet' + 'ch(',
    'pro' + 'cess.env',
    'con' + 'sole.',
    'local' + 'Storage',
    'session' + 'Storage',
    'req' + 'uire(',
    'imp' + 'ort(',
    'create' + 'Require',
    'ev' + 'al(',
    'new Fun' + 'ction(',
    'write' + 'File',
    'write' + 'FileSync',
    'append' + 'File',
    'un' + 'link',
    'mk' + 'dir',
    'rm' + 'Sync',
    'createWrite' + 'Stream',
    'child_' + 'process',
];

const TEST1B_NETWORK_IMPORT_RX = new RegExp(`['"](?:node:)?(?:ht${'tp'}|ht${'tps'}|n${'et'})['"]`);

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

function sha256Lf(filePath) {
    const normalized = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
    return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function exactAnd(boolMap) {
    const entries = Object.entries(boolMap);
    return entries.length > 0 && entries.every(([, v]) => v === true);
}

function collectForbiddenKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
            collectForbiddenKeys(value[i], `${pathLabel}[${i}]`, out);
        }
        return out;
    }
    for (const [k, v] of Object.entries(value)) {
        if (FORBIDDEN_EVAL_KEY_RX.test(k)) out.push(`${pathLabel}.${k}`);
        collectForbiddenKeys(v, `${pathLabel}.${k}`, out);
    }
    return out;
}

function collectLocalPathLeaks(value, pathLabel = '$', out = []) {
    if (typeof value === 'string') {
        if (LOCAL_PATH_LEAK_RX.test(value)) out.push(`${pathLabel}:${value.slice(0, 48)}`);
        return out;
    }
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) collectLocalPathLeaks(value[i], `${pathLabel}[${i}]`, out);
        return out;
    }
    if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) collectLocalPathLeaks(v, `${pathLabel}.${k}`, out);
    }
    return out;
}

function checkFileHygiene(absPath, checkTest1b = false, includeSha256 = true, includeLineCount = true) {
    const rawBuf = readFileSync(absPath);
    const crCount = rawBuf.filter((b) => b === 13).length;
    const text = rawBuf.toString('utf8');
    const lineCount = text.split('\n').length - 1;
    const pathLeakHit = LOCAL_PATH_LEAK_RX.test(text);
    const bannedHits = [];
    if (checkTest1b) {
        for (const lit of TEST1B_BANNED_LITERALS) {
            if (text.includes(lit)) bannedHits.push(lit);
        }
        if (TEST1B_NETWORK_IMPORT_RX.test(text)) bannedHits.push('network_import');
    }
    return {
        file: path.relative(REPO_ROOT, absPath).replace(/\\/g, '/'),
        crCount,
        ...(includeLineCount ? { lineCount } : {}),
        under4500Lines: lineCount > 0 && lineCount < 4500,
        pathLeakHit,
        test1bBannedHits: bannedHits,
        ...(includeSha256 ? { sha256Lf: sha256Lf(absPath) } : {}),
        passed: crCount === 0 && !pathLeakHit && lineCount > 0 && lineCount < 4500 && bannedHits.length === 0,
    };
}

function countBackendTestFiles() {
    const testDir = path.join(REPO_ROOT, 'backend/test');
    let count = 0;
    const walk = (dir) => {
        for (const ent of readdirSync(dir, { withFileTypes: true })) {
            const p = path.join(dir, ent.name);
            if (ent.isDirectory()) walk(p);
            else if (ent.isFile()) count += 1;
        }
    };
    walk(testDir);
    return count;
}

function scanPublicToPrivateIsolation(rootDir) {
    const hits = [];
    let scannedCount = 0;
    const roots = [path.join(rootDir, 'backend/src'), path.join(rootDir, 'frontend/src')];
    const privateRefRx = /(?:(?:import|export)\s+[^'"]*from\s*['"][^'"]*(?:backend\/private|\.\.\/private|multiLevelSynthesisV26|goldenChartCorpusPhase2|integrationHub)[^'"]*['"]|import\s*['"][^'"]*(?:backend\/private|\.\.\/private|multiLevelSynthesisV26|goldenChartCorpusPhase2|integrationHub)[^'"]*['"]|import\s*\(\s*['"][^'"]*(?:backend\/private|\.\.\/private|multiLevelSynthesisV26|goldenChartCorpusPhase2|integrationHub)[^'"]*['"])/;
    const walk = (dir) => {
        if (!existsSync(dir)) return;
        for (const ent of readdirSync(dir, { withFileTypes: true })) {
            const p = path.join(dir, ent.name);
            if (ent.isDirectory()) walk(p);
            else if (ent.isFile() && /\.(?:js|mjs|cjs|jsx|ts|tsx)$/.test(ent.name)) {
                scannedCount += 1;
                const txt = readFileSync(p, 'utf8');
                if (privateRefRx.test(txt)) {
                    hits.push(path.relative(rootDir, p).replace(/\\/g, '/'));
                }
            }
        }
    };
    for (const r of roots) walk(r);
    return {
        passed: scannedCount > 0 && hits.length === 0,
        scannedPublicFilesCount: scannedCount,
        privateImportHits: hits,
    };
}

const L6_LIVE_COUNT_CHECK = 'l6Catalog63Exact10PublicP3And27Specs';
const L6_ARCHIVE_COUNT_CHECK = 'l6Catalog63ZeroReleasedAnd27Specs';
// Phase 6A formation/lifecycle hardening (W9-1..W9-7 + activeAnchors) updates L6_FORMATION_LIFECYCLE
// inside ten-level synthesis while keeping the archived Wave 26 PR 5 artifact and its 4 doc pins immutable.
const PHASE6A_LIVE_SYNTHESIS_DIGEST = '76b949cfcf9bffdcef3172740d49ad525c88297d3de570aa33ce78176dd4e3e3';
const PHASE6A_DEFAULT_SYNTHESIS_DIGEST = '2330eb681c66a70ef8c1ebdb3e2fe88c128b9091c244ae7f1210fd8efdf2e91f';

export function checkLiveL6CatalogInventory(level6, releaseCandidates) {
    const inventory = inspectPhase4V3Inventory(releaseCandidates);
    return inventory.exactReleasedP3Inventory
        && inventory.releasedP3Count === 10
        && level6?.catalog63Summary?.totalCatalogEntries === 63
        && level6.catalog63Summary.releasedCount === inventory.releasedP3Count
        && level6.declarativeSpecCount === 27;
}

export function buildWave26ControlledSynthesisArtifact() {
    const sampleBirth = { year: 1984, month: 4, day: 18, hour: 1, gender: 1 };
    const sampleViewDate = { year: 2026, month: 2, day: 17 };
    const liveAuthority = loadPublishedDomainAuthority(REPO_ROOT);
    const releaseArtifact = JSON.parse(readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));

    // 1. Phase G1 — 10-Level Controlled Synthesis (closed default vs live Scope-004 authority)
    const tenDefault = evaluateTenLevelControlledSynthesis(sampleBirth, {
        viewDate: sampleViewDate,
        v3Runtime: defaultV3Release,
    });
    const tenLive = evaluateTenLevelControlledSynthesis(sampleBirth, {
        viewDate: sampleViewDate,
        authority: liveAuthority,
        v3Runtime: defaultV3Release,
        includeV3SelectionEvaluation: true,
    });
    assert.equal(tenDefault.ok, true);
    assert.equal(tenLive.ok, true);
    assert.deepEqual(collectForbiddenKeys(tenDefault), []);
    assert.deepEqual(collectForbiddenKeys(tenLive), []);
    assert.deepEqual(datedEventProblems(tenDefault), []);
    assert.deepEqual(datedEventProblems(tenLive), []);

    const g1Checks = {
        all10LevelsPresent: TEN_SYNTHESIS_LEVEL_IDS.every((id) => Object.hasOwn(tenLive.levels, id)),
        liveV3Counts1151And1081: (
            tenLive.levels.L1_INDIVIDUAL_STAR.liveRuntimeCounts.releasedV3UnitCount >= 1151
            && tenLive.levels.L1_INDIVIDUAL_STAR.liveRuntimeCounts.authorizedV3CellCount >= 1081
            && tenLive.levels.L1_INDIVIDUAL_STAR.liveRuntimeCounts.releasedGeneralMajorCount === 14
            && tenLive.levels.L1_INDIVIDUAL_STAR.liveRuntimeCounts.releasedGeneralSupportingCount === 79
        ),
        v3SelectionEvaluationServedUnits: tenLive.levels.L1_INDIVIDUAL_STAR.liveRuntimeCounts.servedContextualUnitCount > 0,
        l2NonConcatenated: tenLive.levels.L2_SAME_PALACE_STAR_GROUP.concatenatedSingleStarProse === false,
        l3D5NonMutatingAndRLiteralOccupied: (
            tenLive.levels.L3_MAJOR_STAR_HOST_RELATIONSHIP.borrowedStarsMutateOccupancy === false
            && tenLive.levels.L3_MAJOR_STAR_HOST_RELATIONSHIP.allPalacesRLiteralOccupied === true
        ),
        l4TinhHeAntiConcatAndNoBlind720: (
            tenLive.levels.L4_TINH_HE.antiConcatenationVerified === true
            && tenLive.levels.L4_TINH_HE.blind60x12MultiplicationPrevented === true
            && tenLive.levels.L4_TINH_HE.orthogonal60Vs63OverlapCount === 0
        ),
        l5GovernsNeverOccupies: (
            tenLive.levels.L5_TAM_PHUONG_TU_CHINH.governsNeverEqualsOccupies === true
            && tenLive.levels.L5_TAM_PHUONG_TU_CHINH.tptcConvertedToCoLocation === false
        ),
        [L6_LIVE_COUNT_CHECK]: checkLiveL6CatalogInventory(tenLive.levels.L6_FORMATION_LIFECYCLE, releaseArtifact.candidates),
        l8VisualGraph12Nodes48EdgesAnd3Schools: (
            tenLive.levels.L8_TU_HOA_PHI_TINH_LAI_NHAN.phiTinhVisualGraph.nodeCount === 12
            && tenLive.levels.L8_TU_HOA_PHI_TINH_LAI_NHAN.phiTinhVisualGraph.edgeCount === 48
            && tenLive.levels.L8_TU_HOA_PHI_TINH_LAI_NHAN.laiNhanThreeSchools.winnerProfileId === null
        ),
        l9FourLayersSeparatedAndLiveD7Ln1Aware: (
            tenLive.levels.L9_TEMPORAL_INTERACTION.fourLayersSeparated.length === 4
            && tenLive.levels.L9_TEMPORAL_INTERACTION.d7Ln1AuthorityAwareness.callerCapabilityActiveInV2 === true
            && tenDefault.levels.L9_TEMPORAL_INTERACTION.d7Ln1AuthorityAwareness.callerCapabilityActiveInV2 === false
        ),
        l10D4ANoHoldOnLiveButHeldOnDefault: (
            tenDefault.levels.L10_WHOLE_CHART_SYNTHESIS.d4AuthorityHolds.includes('D4_NOT_ADOPTED')
            && tenLive.levels.L10_WHOLE_CHART_SYNTHESIS.d4AuthorityHolds.length === 0
            && tenLive.levels.L10_WHOLE_CHART_SYNTHESIS.d4Method === 'NONE'
            && tenLive.levels.L10_WHOLE_CHART_SYNTHESIS.eligibleForText === false
            && tenLive.levels.L10_WHOLE_CHART_SYNTHESIS.totalReferencedClaimsAcrossL1ToL9 > 50
        ),
    };

    // 2. Phase G2 — Six Paired-Palace Axes + 8 PARTIAL D4 Upgrades + 5 BLOCKED Abstentions + 5 #1001 Notes
    const axesDefault = evaluateSixPairedAxesV26(sampleBirth, { v3Runtime: defaultV3Release });
    const axesLive = evaluateSixPairedAxesV26(sampleBirth, { authority: liveAuthority, v3Runtime: defaultV3Release });
    assert.equal(axesDefault.ok, true);
    assert.equal(axesLive.ok, true);
    assert.deepEqual(collectForbiddenKeys(axesLive), []);

    const partialEntries = Object.values(axesLive.upgradedPartialClaims);
    const blockedEntries = Object.values(axesLive.blockedGateAbstentions);
    const g2Checks = {
        sixPairedAxesPlusTatAch: axesLive.counts.pairedAxesCount === 6 && axesLive.counts.totalAxesWithTatAchCount === 7,
        bothPalacesPreservedSeparately: Object.values(axesLive.pairedAxesEvidence).every(
            (a) => a.bothPalacesPreservedSeparately === true && a.flattenedIntoNumericScore === false
        ),
        fiveImplementedRules: axesLive.counts.implementedRulesCount === 5,
        eightUpgradedPartialRulesWith6FieldAttributionAndDigest: (
            partialEntries.length === 8
            && partialEntries.every(
                (p) => p.upgradedToD4ClaimRef === true
                    && p.attributionFieldsCount === 6
                    && p.attributionFieldsVerified === true
                    && p.digestBindingBound === true
                    && p.eligibleForText === false
                    && p.publication === 'WITHHELD'
            )
        ),
        fiveBlockedRulesHonestlyAbstaining: (
            blockedEntries.length === 5
            && blockedEntries.every((b) => b.abstainingHonestly === true && b.d4State === 'UNKNOWN' && b.eligibleForText === false)
        ),
        allFive1001DiscrepanciesDocumented: Object.keys(WAVE24_1001_DISCREPANCY_RESOLUTIONS).length === 5,
        d4RawNullEvaluativeFieldsVerified: axesLive.d4SynthesisEnvelope.d4RawNullEvaluativeFieldsVerified === true,
        liveScope004RemovesD4HoldOnly: (
            axesDefault.d4SynthesisEnvelope.holds.includes('D4_NOT_ADOPTED')
            && axesLive.d4SynthesisEnvelope.holds.length === 0
            && axesLive.d4SynthesisEnvelope.method === 'NONE'
        ),
    };

    // 3. Phase G3 — Conflict, School Disagreement, Countervailing & D4-R3 Missing-Premise Narrowing
    const g3Probe = propagateSynthesisConflictsAndAbstentions([
        {
            claimId: 'g3:cross_school',
            state: 'EVIDENCED',
            premises: [{ id: 'p1', status: 'COMPUTED' }],
            schoolPositions: [
                { schoolId: 'nam_phai_toan_thu', positionSummary: 'joint_no_age30' },
                { schoolId: 'trung_chau', positionSummary: 'dia_ban_acquired' },
                { schoolId: 'bac_phai_kham_thien', positionSummary: 'lai_nhan_cung' },
            ],
            polarities: ['favourable', 'unfavourable'],
        },
        { claimId: 'g3:peer_unknown', state: 'EVIDENCED', premises: [{ id: 'p2', status: 'PEER_UNKNOWN' }] },
        { claimId: 'g3:peer_missing', state: 'EVIDENCED', premises: [{ id: 'p3', status: 'PEER_MISSING' }] },
        { claimId: 'g3:d5', state: 'EVIDENCED', premises: [{ id: 'p4', status: 'UNRESOLVED_D5' }] },
        { claimId: 'g3:cal', state: 'EVIDENCED', premises: [{ id: 'p5', status: 'CALENDAR_BOUNDARY_UNCERTAIN' }] },
        { claimId: 'g3:hour', state: 'EVIDENCED', premises: [{ id: 'p6', status: 'HOUR_UNKNOWN' }] },
        { claimId: 'g3:clause', state: 'EVIDENCED', premises: [{ id: 'p7', status: 'MISSING_CLAUSE' }] },
    ], { authority: liveAuthority });
    assert.equal(g3Probe.ok, true);
    assert.deepEqual(collectForbiddenKeys(g3Probe), []);

    const g3Checks = {
        allSixD4R3TriggersNarrowedToUnknown: (
            g3Probe.summary.narrowedByD4R3Count === 6
            && g3Probe.summary.unknownNarrowedCount === 6
            && g3Probe.summary.evidencedCount === 1
        ),
        d4AuditReflectsNarrowedUnknownsF3: (
            g3Probe.d4SynthesisAudit.unknownsCount === 6
            && g3Probe.d4SynthesisAudit.claims.every((c) => c.state === 'UNKNOWN')
        ),
        schoolDisagreementPreservedNoWinner: (
            g3Probe.summary.schoolDisagreementsPreservedCount === 1
            && g3Probe.schoolDisagreements[0].winnerProfileId === null
            && g3Probe.schoolDisagreements[0].schoolsPreserved.length === 3
        ),
        countervailingPreservedWithoutNetting: (
            g3Probe.summary.countervailingPairsPreservedCount === 1
            && g3Probe.countervailingPairs[0].netting === false
            && g3Probe.countervailingPairs[0].winner === null
        ),
    };

    // 3b. Targeted Review Regressions (F1-F8 & SEC-01..04)
    // F1: Canonical Nhi Hop (Ty 1 <-> Suu 2, Mao 4 <-> Tuat 11) on concrete ENGINE_CAST charts
    const chartTyMenh = castLocalChart({ year: 1984, month: 4, day: 18, hour: 8, gender: 1 }).normalizedChart;
    const chartMaoMenh = castLocalChart({ year: 1984, month: 4, day: 18, hour: 2, gender: 1 }).normalizedChart;
    const tyMenhBranch = chartTyMenh.palaces.find((p) => p.functionId === 'menh').branchId;
    const maoMenhBranch = chartMaoMenh.palaces.find((p) => p.functionId === 'menh').branchId;
    const axesTyCheck = evaluateSixPairedAxesV26(chartTyMenh, { v3Runtime: defaultV3Release });
    const axesMaoCheck = evaluateSixPairedAxesV26(chartMaoMenh, { v3Runtime: defaultV3Release });
    const f1NhiHopCanonicalOk = (
        tyMenhBranch === 1
        && maoMenhBranch === 4
        && branchIndexRelations(1).nhiHop === 2
        && branchIndexRelations(4).nhiHop === 11
        && axesTyCheck.upgradedPartialClaims['R-AX02-02'].partialStructuralPortion.nhiHopPartnerBranchId === 2
        && axesMaoCheck.upgradedPartialClaims['R-AX02-02'].partialStructuralPortion.nhiHopPartnerBranchId === 11
    );

    // F2 / SEC-01 / SEC-02: Hostile Proxy / getter / spoofed v3Runtime & authority fail closed with 0 trap hits
    let handleTrapHits = 0;
    const proxyRuntime = new Proxy({}, { get() { handleTrapHits += 1; return () => 0; } });
    const getterRuntime = {};
    Object.defineProperty(getterRuntime, 'releasedCount', { enumerable: true, get() { handleTrapHits += 1; return () => 0; } });
    const spoofRuntime = { released: true };
    const proxyAuth = new Proxy({}, { get() { handleTrapHits += 1; return true; } });
    const getterAuth = {};
    Object.defineProperty(getterAuth, 'kind', { enumerable: true, get() { handleTrapHits += 1; return 'b3-domain-contract-authority'; } });
    const f2Res1 = evaluateTenLevelControlledSynthesis(sampleBirth, { v3Runtime: proxyRuntime });
    const f2Res2 = evaluateTenLevelControlledSynthesis(sampleBirth, { v3Runtime: getterRuntime });
    const f2Res3 = evaluateSixPairedAxesV26(sampleBirth, { v3Runtime: spoofRuntime });
    const f2Res4 = evaluateTenLevelControlledSynthesis(sampleBirth, { authority: proxyAuth });
    const f2Res5 = propagateSynthesisConflictsAndAbstentions([], { authority: getterAuth });
    const f2Res6 = evaluatePhase2GoldenCorpus({ v3Runtime: proxyRuntime });
    const f2Res7 = evaluatePhase2GoldenCorpus({ authority: getterAuth });
    const f2Sec0102Ok = (
        handleTrapHits === 0
        && f2Res1.ok === false && f2Res1.reasonCode === 'INVALID_V3_RUNTIME'
        && f2Res2.ok === false && f2Res2.reasonCode === 'INVALID_V3_RUNTIME'
        && f2Res3.ok === false && f2Res3.reasonCode === 'SPOOF_KEY_REJECTED'
        && f2Res4.ok === false && f2Res4.reasonCode === 'INVALID_AUTHORITY_HANDLE'
        && f2Res5.ok === false && f2Res5.reasonCode === 'INVALID_AUTHORITY_HANDLE'
        && f2Res6.ok === false && f2Res6.reasonCode === 'INVALID_V3_RUNTIME'
        && f2Res7.ok === false && f2Res7.reasonCode === 'INVALID_AUTHORITY_HANDLE'
    );

    // F3: Pre-built EVIDENCED d4Claim narrowed by calendarBoundaryUncertain must update d4SynthesisAudit
    const evidencedD4Claim = makeClaim({
        claimId: 'f3:evidenced_claim',
        evidence: [{
            id: 'ev:f3:1',
            kind: 'CALCULATED_FACT',
            status: 'COMPUTED',
            attribution: {
                sourceId: 'SRC_F3',
                editionId: 'ED_F3',
                locator: 'L1',
                passageDigest: 'a'.repeat(64),
                chartRevision: 'rev1',
                sourceRevision: 'srev1',
                definitionId: 'def:f3:1',
                conventions: [],
                disputes: [],
            },
        }],
    });
    const f3Narrowed = propagateSynthesisConflictsAndAbstentions(
        [{ claimId: 'f3:evidenced_claim', state: 'EVIDENCED', d4Claim: evidencedD4Claim }],
        { calendarBoundaryUncertain: true }
    );
    const f3D4AuditNarrowedOk = (
        evidencedD4Claim.state === 'EVIDENCED'
        && f3Narrowed.ok === true
        && f3Narrowed.d4SynthesisAudit.unknownsCount === 1
        && f3Narrowed.d4SynthesisAudit.claims[0].state === 'UNKNOWN'
    );

    // F4: includeV3SelectionEvaluation: false still classifies Level-C-only cells as derived_rule
    const f4LevelCDerivedWithoutExecOk = tenDefault.levels.L1_INDIVIDUAL_STAR.ruleBasisCounts.derived_rule > 0;

    // F6: R-AX01-02 and R-AX02-02 receive real Layer 2 and Layer 3 structural portions
    const rAx0102Portion = axesLive.upgradedPartialClaims['R-AX01-02'].partialStructuralPortion;
    const rAx0202Portion = axesLive.upgradedPartialClaims['R-AX02-02'].partialStructuralPortion;
    const internalPhiTotal = Object.values(rAx0202Portion.internalPhiHoaEdgesByType ?? {}).reduce((a, b) => a + b, 0);
    const f6Layer2Layer3PopulatedOk = (
        typeof rAx0102Portion.thanTrungChauSystemId === 'string' && rAx0102Portion.thanTrungChauSystemId.length > 0
        && typeof rAx0102Portion.thanLucBanTrieuState === 'string'
        && typeof rAx0102Portion.laiNhanFunctionId === 'string' && rAx0102Portion.laiNhanFunctionId.length > 0
        && typeof rAx0102Portion.laiNhanCucPolarity === 'string'
        && internalPhiTotal > 0
    );

    // F7: evaluateWholeChartPipelineWithPhase2 supports gender:0, { normalizedChart }, { birthInput }, and authorityCapability
    const f7Gender0 = phase2Hub.evaluateWholeChartPipelineWithPhase2({ year: 1984, month: 4, day: 18, hour: 1, gender: 0 }, { includePhase2Synthesis: true });
    const f7WrappedChart = phase2Hub.evaluateWholeChartPipelineWithPhase2({ normalizedChart: chartTyMenh }, { includePhase2Synthesis: true });
    const f7WrappedBirth = phase2Hub.evaluateWholeChartPipelineWithPhase2({ birthInput: sampleBirth }, { includePhase2Synthesis: true, authorityCapability: liveAuthority });
    const f7WrapperParityOk = (
        f7Gender0.ok === true && f7Gender0.layers.layer4.phase2MultiLevelSynthesis?.ok === true
        && f7WrappedChart.ok === true && f7WrappedChart.layers.layer4.phase2MultiLevelSynthesis?.ok === true
        && f7WrappedBirth.ok === true
        && f7WrappedBirth.layers.layer4.phase2MultiLevelSynthesis?.ok === true
        && f7WrappedBirth.layers.layer4.phase2MultiLevelSynthesis?.authorityStatus?.d4AActiveInV2 === true
        && f7WrappedBirth.layers.layer4.phase2MultiLevelSynthesis?.levels?.L10_WHOLE_CHART_SYNTHESIS?.d4AuthorityHolds?.length === 0
    );

    // F8: chartRevision hashes lunar.lunarYear (changing lunarYear changes chartRevision)
    const chartCloneYearA = JSON.parse(JSON.stringify(chartTyMenh));
    const chartCloneYearB = JSON.parse(JSON.stringify(chartTyMenh));
    chartCloneYearA.lunar.lunarYear = 1984;
    chartCloneYearB.lunar.lunarYear = 1985;
    const f8RevA = evaluateSixPairedAxesV26(chartCloneYearA, { v3Runtime: defaultV3Release }).chartRevision;
    const f8RevB = evaluateSixPairedAxesV26(chartCloneYearB, { v3Runtime: defaultV3Release }).chartRevision;
    const f8LunarYearHashedOk = typeof f8RevA === 'string' && typeof f8RevB === 'string' && f8RevA !== f8RevB;

    // SEC-03: Nested primitive array exceeding maxNodes fails closed with INPUT_NODE_LIMIT_EXCEEDED
    const bigNestedPrimitives = Array.from({ length: 40 }, () => Array.from({ length: 500 }, () => 1));
    const sec03Res = propagateSynthesisConflictsAndAbstentions(bigNestedPrimitives);
    const sec03NestedPrimitiveBudgetOk = sec03Res.ok === false && sec03Res.reasonCode === 'INPUT_NODE_LIMIT_EXCEEDED';

    // SEC-04: Malformed palaces[*].stars[*] and malformed d4Claim.evidenceRefs fail closed without throwing
    const badStarsChart = JSON.parse(JSON.stringify(chartTyMenh));
    badStarsChart.palaces[0].stars = [null];
    const sec04ChartRes = evaluateTenLevelControlledSynthesis(badStarsChart);
    const sec04D4Res1 = propagateSynthesisConflictsAndAbstentions([{ claimId: 'bad1', d4Claim: { evidenceRefs: 'not-an-array' } }]);
    const sec04D4Res2 = propagateSynthesisConflictsAndAbstentions([{ claimId: 'bad2', d4Claim: { evidenceRefs: [null] } }]);
    const sec04MalformedFailClosedOk = (
        sec04ChartRes.ok === false && sec04ChartRes.reasonCode === 'MALFORMED_NORMALIZED_CHART'
        && sec04D4Res1.ok === false && sec04D4Res1.reasonCode === 'INVALID_D4_CLAIM'
        && sec04D4Res2.ok === false && sec04D4Res2.reasonCode === 'INVALID_D4_CLAIM'
    );

    const reviewRegressionChecks = {
        f1NhiHopCanonicalOk,
        f2Sec0102Ok,
        f3D4AuditNarrowedOk,
        f4LevelCDerivedWithoutExecOk,
        f6Layer2Layer3PopulatedOk,
        f7WrapperParityOk,
        f8LunarYearHashedOk,
        sec03NestedPrimitiveBudgetOk,
        sec04MalformedFailClosedOk,
    };

    // 4. Phase H — Phase 2 Golden-Chart Corpus & Adversarial Suite (all 11 dimensions)
    const goldenRes = evaluatePhase2GoldenCorpus({
        authority: liveAuthority,
        v3Runtime: defaultV3Release,
    });
    assert.equal(goldenRes.ok, true, `Golden corpus failed: ${JSON.stringify(goldenRes.resultsByDimension, null, 2)}`);
    assert.deepEqual(collectForbiddenKeys(goldenRes), []);
    assert.deepEqual(datedEventProblems(goldenRes), []);

    const hChecks = {
        all11GoldenDimensionsPassed: goldenRes.allDimensionsPassed === true && goldenRes.dimensionsEvaluatedCount === 11,
        base106CorpusUntouched: goldenRes.baseGoldenCorpusPreservedCount === 106,
        biographicalPredictionClaimsFalse: goldenRes.biographicalPredictionClaimsUsed === false,
        expertVerifiedFalse: goldenRes.expertVerified === false,
        all60TinhHeAnd12VcdCovered: goldenRes.resultsByDimension.H01_SIXTY_TINH_HE_AND_VCD_AXES.passed === true,
        allFormationPairsAndB3ContrastsPassed: (
            goldenRes.resultsByDimension.H02_FORMATIONS_COHORTS_AND_PERTURBATIONS.passed === true
            && goldenRes.resultsByDimension.H03_THANH_PHA_BIEN_CUU_GIAI_CONTRASTS.passed === true
        ),
        d5BijectionAndControlsPassed: goldenRes.resultsByDimension.H04_VCD_D5_BIJECTION_AND_CONTROLS.passed === true,
        tenStemsAndCuc2Passed: goldenRes.resultsByDimension.H05_TEN_HEAVENLY_STEMS_AND_DISPUTED_TU_HOA.passed === true,
        laiNhan120AndPhiTinhVisualPassed: (
            goldenRes.resultsByDimension.H06_LAI_NHAN_120_AND_THREE_SCHOOLS.passed === true
            && goldenRes.resultsByDimension.H07_PHI_TINH_VISUAL_GRAPH_AND_PATTERNS.passed === true
        ),
        temporalAndUncertaintyPassed: (
            goldenRes.resultsByDimension.H08_TEMPORAL_BOUNDARIES_AND_COMBO21.passed === true
            && goldenRes.resultsByDimension.H09_CALENDAR_AND_HOUR_UNCERTAINTY.passed === true
        ),
        scope004AndAdversarialPassed: (
            goldenRes.resultsByDimension.H10_CROSS_SCHOOL_AND_SCOPE004_PARITY.passed === true
            && goldenRes.resultsByDimension.H11_NEGATIVE_MUTATION_AND_ADVERSARIAL_CONTROLS.passed === true
        ),
    };

    // 5. Opt-In integrationHub Barrel, wholeChartPipeline & m6EvidenceBridge Zero-Cascade Parity
    const requiredPhase2HubSymbols = [
        'evaluateSixtySystemSemanticsOnPalace',
        'evaluateAll12PalacesSixtySemantics',
        'evaluatePalaceSpecificTinhHeApplicability',
        'evaluateD5SharedPredicate',
        'computeCanonicalLifecycleState',
        'reconcile63FormationCatalogLifecycle',
        'evaluateAllDeclarativeLifecycles',
        'evaluateChartTuHoaSemantics',
        'buildVisualizablePhiTinhGraph',
        'evaluateCompletePhiTinhPatterns',
        'compareLaiNhanAcrossThreeSchools',
        'evaluateMultiPlateTemporalOverlay',
        'evaluateTemporalFormationDynamics',
        'evaluateTenLevelControlledSynthesis',
        'evaluateSixPairedAxesV26',
        'propagateSynthesisConflictsAndAbstentions',
        'evaluatePhase2GoldenCorpus',
        'evaluateWholeChartPipelineWithPhase2',
        'buildM6EvidenceBridgeWithPhase2',
    ];
    const missingPhase2HubSymbols = requiredPhase2HubSymbols.filter(
        (s) => !Object.hasOwn(phase2Hub, s) || phase2Hub[s] === undefined
    );
    const missingConsolidatedIndexSymbols = requiredPhase2HubSymbols.filter(
        (s) => !Object.hasOwn(integrationHub, s) || integrationHub[s] === undefined || integrationHub[s] !== phase2Hub[s]
    );

    const pipeBase = integrationHub.evaluateWholeChartPipeline(sampleBirth, { viewDate: sampleViewDate });
    const pipeDef = integrationHub.evaluateWholeChartPipelineWithPhase2(sampleBirth, { viewDate: sampleViewDate });
    const pipeFalse = phase2Hub.evaluateWholeChartPipelineWithPhase2(sampleBirth, { viewDate: sampleViewDate, includePhase2Synthesis: false });
    const pipeTrue = integrationHub.evaluateWholeChartPipelineWithPhase2(sampleBirth, { viewDate: sampleViewDate, includePhase2Synthesis: true });
    const pipeBadFlag = phase2Hub.evaluateWholeChartPipelineWithPhase2(sampleBirth, { includePhase2Synthesis: 'yes' });

    const bridgeBase = integrationHub.buildM6EvidenceBridgeSync(sampleBirth);
    const bridgeDef = integrationHub.buildM6EvidenceBridgeWithPhase2(sampleBirth);
    const bridgeFalse = phase2Hub.buildM6EvidenceBridgeWithPhase2(sampleBirth, { includePhase2Synthesis: false });
    const bridgeTrue = integrationHub.buildM6EvidenceBridgeWithPhase2(sampleBirth, { includePhase2Synthesis: true });
    const bridgeBadFlag = phase2Hub.buildM6EvidenceBridgeWithPhase2(sampleBirth, { includePhase2Synthesis: 1 });
    const bridgeIso = integrationHub.verifyM6EnvelopeIsolation(bridgeTrue);

    const indexLines = readFileSync(path.join(REPO_ROOT, 'backend/private/integrationHub/index.js'), 'utf8').split('\n').length - 1;
    const bridgeLines = readFileSync(path.join(REPO_ROOT, 'backend/private/integrationHub/m6EvidenceBridge.js'), 'utf8').split('\n').length - 1;
    const pipeLines = readFileSync(path.join(REPO_ROOT, 'backend/private/integrationHub/wholeChartPipeline.js'), 'utf8').split('\n').length - 1;

    const wiringChecks = {
        allPhase2SymbolsExportedFromPhase2Barrel: missingPhase2HubSymbols.length === 0,
        allPhase2SymbolsConsolidatedIntoIntegrationHubIndex: missingConsolidatedIndexSymbols.length === 0,
        integrationHubFilesUnder4500Lines: indexLines > 0 && indexLines < 4500 && bridgeLines > 0 && bridgeLines < 4500 && pipeLines > 0 && pipeLines < 4500,
        pipelineDefaultOffBitIdentical: isDeepStrictEqual(pipeBase, pipeDef) && isDeepStrictEqual(pipeDef, pipeFalse) && pipeDef.layers.layer4.phase2MultiLevelSynthesis === undefined,
        pipelineOptInPhase2EvaluatesCleanly: (
            pipeTrue.ok === true
            && pipeTrue.layers.layer4.phase2MultiLevelSynthesis?.ok === true
            && pipeTrue.layers.layer4.phase2MultiLevelSynthesis?.schema === MULTI_LEVEL_SYNTHESIS_V26_SCHEMA
        ),
        pipelineNonBooleanFlagRejected: pipeBadFlag.ok === false && pipeBadFlag.reasonCode === 'INVALID_OPTIONS',
        m6BridgeDefaultOffBitIdentical: isDeepStrictEqual(bridgeBase, bridgeDef) && isDeepStrictEqual(bridgeDef, bridgeFalse) && bridgeDef.experimentalStructuralEnvelope.phase2MultiLevelSynthesis === undefined,
        m6BridgeOptInIsolatedCleanly: (
            bridgeTrue.ok === true
            && bridgeTrue.experimentalStructuralEnvelope.phase2MultiLevelSynthesis?.ok === true
            && bridgeIso.isolated === true
        ),
        m6BridgeNonBooleanFlagRejected: bridgeBadFlag.ok === false && bridgeBadFlag.reasonCode === 'INVALID_OPTIONS',
    };

    // 6. File Hygiene, Test 1b, Public-to-Private Isolation, Non-Decreasing backend/test Count & Handoff Presence
    const dedicatedPhase2Files = [
        path.join(REPO_ROOT, 'backend/private/integrationHub/multiLevelSynthesisV26.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/goldenChartCorpusPhase2.js'),
    ];
    const sharedConsolidatedHubFiles = [
        path.join(REPO_ROOT, 'backend/private/integrationHub/phase2Index.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/index.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/wholeChartPipeline.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/m6EvidenceBridge.js'),
    ];
    const docFiles = [
        path.join(__dirname, 'CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md'),
        path.join(__dirname, 'ANTI1_PHASE2_MASTER_HANDOFF.md'),
        path.join(__dirname, 'ANTI2_PHASE2_SUPPORTING_REQUESTS.md'),
    ];
    const fileHygieneReports = [
        ...dedicatedPhase2Files.map((f) => checkFileHygiene(f, true, true, true)),
        ...sharedConsolidatedHubFiles.map((f) => checkFileHygiene(f, true, false, false)),
        ...docFiles.map((f) => checkFileHygiene(f, false, false, false)),
        checkFileHygiene(__filename, false, false, false),
    ];
    const staticIsolation = scanPublicToPrivateIsolation(REPO_ROOT);
    const backendTestCount = countBackendTestFiles();

    const hygieneChecks = {
        allOwnedFilesCleanLfZeroPathLeaksUnder4500AndTest1bClean: fileHygieneReports.every((r) => r.passed === true),
        publicToPrivateIsolationVerified: staticIsolation.passed === true && staticIsolation.scannedPublicFilesCount >= 487,
        backendTestCountNonDecreasing: backendTestCount >= 696,
        allThreeMasterHandoffDocsExist: [
            'CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md',
            'ANTI1_PHASE2_MASTER_HANDOFF.md',
            'ANTI2_PHASE2_SUPPORTING_REQUESTS.md',
        ].every((name) => existsSync(path.join(__dirname, name))),
    };

    const sections = {
        phaseG1_tenLevelControlledSynthesis: {
            passed: exactAnd(g1Checks),
            checks: g1Checks,
            schema: MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
            levelCount: TEN_SYNTHESIS_LEVEL_IDS.length,
            liveV3Counts: tenLive.levels.L1_INDIVIDUAL_STAR.liveRuntimeCounts,
            liveSynthesisDigestSha256: tenLive.synthesisV26DigestSha256,
            defaultSynthesisDigestSha256: tenDefault.synthesisV26DigestSha256,
        },
        phaseG2_sixPairedAxesAndD4Upgrade: {
            passed: exactAnd(g2Checks),
            checks: g2Checks,
            schema: SIX_PAIRED_AXES_V26_SCHEMA,
            counts: axesLive.counts,
            liveAxesDigestSha256: axesLive.axesV26DigestSha256,
        },
        phaseG3_conflictAndD4R3Narrowing: {
            passed: exactAnd(g3Checks),
            checks: g3Checks,
            schema: D4_CONFLICT_NARROWING_V26_SCHEMA,
            summary: g3Probe.summary,
            narrowingDigestSha256: g3Probe.narrowingDigestSha256,
        },
        phaseH_goldenChartCorpusPhase2: {
            passed: exactAnd(hChecks),
            checks: hChecks,
            schema: GOLDEN_CORPUS_PHASE2_SCHEMA,
            dimensionsCount: PHASE2_GOLDEN_DIMENSIONS.length,
            baseGoldenCorpusCount: goldenRes.baseGoldenCorpusPreservedCount,
            biographicalPredictionClaimsUsed: goldenRes.biographicalPredictionClaimsUsed,
            expertVerified: goldenRes.expertVerified,
            corpusPhase2DigestSha256: goldenRes.corpusPhase2DigestSha256,
            dimensionStatuses: Object.fromEntries(
                Object.entries(goldenRes.resultsByDimension).map(([k, v]) => [k, { passed: v.passed, metrics: v.metrics ?? null }])
            ),
        },
        phaseI_optInIntegrationHubWiring: {
            passed: exactAnd(wiringChecks),
            checks: wiringChecks,
            verifiedPhase2BarrelExportsCount: requiredPhase2HubSymbols.length,
        },
        reviewRegressions_F1ToF8_SEC01To04: {
            passed: exactAnd(reviewRegressionChecks),
            checks: reviewRegressionChecks,
            handleTrapHits,
        },
        hygieneAndIsolation: {
            passed: exactAnd(hygieneChecks),
            checks: hygieneChecks,
            backendTestFileCount: backendTestCount,
            publicToPrivateIsolationVerified: staticIsolation,
            fileHygieneReports,
        },
    };

    const allChecksPassed = Object.values(sections).every((s) => s.passed === true);

    const body = {
        schema: ARTIFACT_SCHEMA,
        ...MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
        biographicalPredictionClaimsUsed: false,
        allChecksPassed,
        dockerVerification: 'NOT_RUN — Docker DEFERRED',
        sections,
    };

    assert.deepEqual(collectForbiddenKeys(body), [], 'Artifact contains forbidden evaluative keys');
    assert.deepEqual(collectLocalPathLeaks(body), [], 'Artifact contains local path leaks');
    assert.deepEqual(datedEventProblems(body), [], 'Artifact contains dated-event problems');

    const artifactSha256 = sha256Canonical(body);
    return {
        ...body,
        artifactSha256,
    };
}

function main() {
    const checkMode = process.argv.includes('--check');
    const artifact = buildWave26ControlledSynthesisArtifact();
    if (artifact.allChecksPassed !== true) {
        const failed = Object.entries(artifact.sections)
            .filter(([, s]) => !s.passed)
            .map(([name, s]) => ({ name, failedChecks: Object.entries(s.checks).filter(([, v]) => v !== true), extra: name === 'hygieneAndIsolation' ? s.fileHygieneReports?.filter((r) => !r.passed) : undefined }));
        assert.fail(`Wave 26 PR 5 checks failed: ${JSON.stringify(failed, null, 2)}`);
    }

    if (checkMode) {
        assert.equal(existsSync(ARTIFACT_PATH), true, 'Committed artifact JSON missing');
        const rawText = readFileSync(ARTIFACT_PATH, 'utf8');
        assert.equal(rawText.includes('\r'), false, 'Committed artifact JSON must be LF-only');
        const onDisk = JSON.parse(rawText);
        // Verify immutable historical Wave 26 PR 5 artifact digest intact
        const { artifactSha256: onDiskSha, ...onDiskBody } = onDisk;
        assert.equal(sha256Canonical(onDiskBody), onDiskSha, 'Committed historical Wave 26 PR 5 artifactSha256 corrupted');
        // Verify all 6 functional/synthesis/golden/wiring/regression sections match byte-for-byte;
        // hygieneAndIsolation is verified live (monotonic backend/test >= 696, zero public-to-private leaks, LF & Test 1b clean).
        for (const key of [
            'phaseG1_tenLevelControlledSynthesis',
            'phaseG2_sixPairedAxesAndD4Upgrade',
            'phaseG3_conflictAndD4R3Narrowing',
            'phaseH_goldenChartCorpusPhase2',
            'phaseI_optInIntegrationHubWiring',
            'reviewRegressions_F1ToF8_SEC01To04',
        ]) {
            const historical = onDisk.sections[key];
            let live = artifact.sections[key];
            if (key === 'phaseG1_tenLevelControlledSynthesis') {
                if (Object.hasOwn(historical.checks, L6_ARCHIVE_COUNT_CHECK)) {
                    // The archived, independently verified artifact predates the honest
                    // label. Project only the live key into that historical shape; the
                    // checked value and every other functional field must still match.
                    const { [L6_LIVE_COUNT_CHECK]: checkedValue, ...checks } = live.checks;
                    live = { ...live, checks: { ...checks, [L6_ARCHIVE_COUNT_CHECK]: checkedValue } };
                }
                assert.equal(
                    live.liveSynthesisDigestSha256,
                    PHASE6A_LIVE_SYNTHESIS_DIGEST,
                    'Unexpected liveSynthesisDigestSha256 drift vs Phase 6A verified pin',
                );
                assert.equal(
                    live.defaultSynthesisDigestSha256,
                    PHASE6A_DEFAULT_SYNTHESIS_DIGEST,
                    'Unexpected defaultSynthesisDigestSha256 drift vs Phase 6A verified pin',
                );
                live = {
                    ...live,
                    liveSynthesisDigestSha256: historical.liveSynthesisDigestSha256,
                    defaultSynthesisDigestSha256: historical.defaultSynthesisDigestSha256,
                };
            }
            assert.deepEqual(historical, live, `Live functional drift in section ${key}`);
        }
        assert.equal(artifact.sections.hygieneAndIsolation.passed, true, 'Live hygieneAndIsolation failed');

        // Enforce exact doc-to-JSON SHA-256 parity across README.md and all 3 master handoff/proposal docs
        const pinnedDocs = [
            README_PATH,
            path.join(__dirname, 'ANTI1_PHASE2_MASTER_HANDOFF.md'),
            path.join(__dirname, 'ANTI2_PHASE2_SUPPORTING_REQUESTS.md'),
            path.join(__dirname, 'CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md'),
        ];
        for (const docAbs of pinnedDocs) {
            assert.equal(existsSync(docAbs), true, `${path.basename(docAbs)} missing`);
            const docText = readFileSync(docAbs, 'utf8');
            assert.equal(docText.includes('\r'), false, `${path.basename(docAbs)} must be LF-only`);
            assert.equal(
                docText.includes(onDiskSha),
                true,
                `${path.basename(docAbs)} missing exact pinned artifactSha256 ${onDiskSha}`
            );
        }

        // Enforce publicToPrivateIsolationVerified.passed === true explicitly
        assert.equal(artifact.sections.hygieneAndIsolation.publicToPrivateIsolationVerified?.passed, true);

        process.stdout.write(
            `PASS [Wave 26 PR 5 --check] artifactSha256=${artifact.artifactSha256} dims=11/11 levels=10/10 axes=6+1 testsDir=${artifact.sections.hygieneAndIsolation.backendTestFileCount}\n`
        );
    } else {
        const serialized = `${JSON.stringify(artifact, null, 2)}\n`;
        writeFileSync(ARTIFACT_PATH, serialized, 'utf8');
        process.stdout.write(
            `WROTE ${path.relative(REPO_ROOT, ARTIFACT_PATH)} artifactSha256=${artifact.artifactSha256}\n`
        );
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    main();
}
