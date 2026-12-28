#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Wave 12 Track H:
 * M6/M7 Private Synthesis & Temporal Consistency Report (`m6m7-consistency-report.v1.json`).
 *
 * Modes:
 *   node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs
 *     -> Generates/updates `m6m7-consistency-report.v1.json` deterministically (LF-normalized).
 *   node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs --check
 *     -> Recomputes and verifies byte-for-byte equality with `m6m7-consistency-report.v1.json`.
 *
 * Strictly INERT & PRIVATE: never mutates `backend/src/**`, `v3-release.v1.json`, or any public route.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    M6M7_CONSISTENCY_AUDITOR_VERSION,
    M6M7_AUDITOR_GOVERNANCE_LOCKS,
    KNOWN_M6M7_GAP_CODES,
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
} from '../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js';
import { defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
    loadUnifiedEvidenceV2,
    prepareUnifiedChartV2,
    evaluateUnifiedEvidenceV2,
    projectUnifiedEvidenceV2,
    UNIFIED_V2_VERSION,
} from '../../../../backend/private/unifiedEvidenceV2/index.js';
import {
    castLocalChart,
    chartDigest,
    LOCAL_PROFILE,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const REPORT_PATH = path.join(__dirname, 'm6m7-consistency-report.v1.json');
export const REPORT_SCHEMA = 'b3.wave12-m6m7-private-consistency-report/1';

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Text(text) {
    return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function walkFiles(dirPath) {
    if (!fs.existsSync(dirPath)) return [];
    const out = [];
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build') continue;
        const full = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            out.push(...walkFiles(full));
        } else if (entry.isFile() && /\.(?:m?js|cjs|jsx|ts|tsx)$/.test(entry.name)) {
            out.push(full);
        }
    }
    return out.sort();
}

function runStaticIsolationScan() {
    const backendSrcFiles = walkFiles(path.join(REPO_ROOT, 'backend', 'src'));
    const frontendSrcFiles = walkFiles(path.join(REPO_ROOT, 'frontend', 'src'));
    const serverFile = path.join(REPO_ROOT, 'backend', 'server.js');
    const targets = [
        ...backendSrcFiles,
        ...frontendSrcFiles,
        ...(fs.existsSync(serverFile) ? [serverFile] : []),
    ];

    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/;
    const auditorRefRx = /\bm6m7ConsistencyAuditor\b/;
    const synthRouteRel = 'backend/src/routes/structuralSynthesisRoutes.js';
    const hits = [];

    for (const filePath of targets) {
        const rel = path.relative(REPO_ROOT, filePath).replace(/\\/g, '/');
        const text = fs.readFileSync(filePath, 'utf8');
        if (privateImportRx.test(text)) { hits.push(rel); continue; }
        const refLines = text.split('\n').filter((line) => auditorRefRx.test(line));
        if (!refLines.length) continue;
        // Exempt only the defensive leak-guard regex literal in structuralSynthesisRoutes.js FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS.
        if (rel === synthRouteRel && refLines.every((line) => /^\s*\/m6m7ConsistencyAuditor\/i,?\s*$/.test(line))) continue;
        hits.push(rel);
    }

    const auditorSource = fs.readFileSync(
        path.join(REPO_ROOT, 'backend', 'private', 'integrationHub', 'm6m7ConsistencyAuditor.js'),
        'utf8'
    );
    const bannedPatterns = [
        ['express', /\bexpress\b/],
        ['fetch(', /\bfetch\s*\(/],
        ['process.env', /process\.env/],
        ['console.', /console\./],
        ['localStorage', /\blocalStorage\b/],
        ['sessionStorage', /\bsessionStorage\b/],
        ['route-handler', /\b(?:app|router)\.(?:get|post|put|delete|patch|use|all)\s*\(/],
        ['network-or-proc-import', /(?:from|import)\s*['"](?:node:)?(?:http|https|net|child_process)(?:\/[^'"]*)?['"]/],
        ['require(', /\brequire\s*\(/],
        ['import(', /\bimport\s*\(/],
        ['createRequire', /\bcreateRequire\b/],
        ['eval(', /\beval\s*\(/],
        ['new Function(', /\bnew\s+Function\s*\(/],
        ['file-write', /\b(?:writeFile|writeFileSync|appendFile|appendFileSync|unlink|unlinkSync|mkdir|mkdirSync|rmSync|createWriteStream)\b/],
    ];
    const auditorBannedPatternHits = bannedPatterns
        .filter(([, rx]) => rx.test(auditorSource))
        .map(([label]) => label);

    return {
        scannedBackendSrcFileCount: backendSrcFiles.length,
        scannedFrontendSrcFileCount: frontendSrcFiles.length,
        privateImportOrAuditorRefHits: hits,
        auditorBannedPatternHits,
        staticIsolationPassed: hits.length === 0 && auditorBannedPatternHits.length === 0,
    };
}

function readLiveV3ArtifactSummary() {
    const v3Path = path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json');
    const raw = fs.readFileSync(v3Path, 'utf8').replace(/\r\n/g, '\n');
    const artifact = JSON.parse(raw);
    const candidates = Array.isArray(artifact.candidates) ? artifact.candidates : [];
    const released = candidates.filter((c) => c.publication === 'released');
    const withheld = candidates.filter((c) => c.publication !== 'released');
    const distinctReleasedCells = new Set(
        released.map((c) => `${c.publicContent?.starId ?? ''}|${c.publicContent?.palace ?? ''}`)
    );
    const activeDecisions = [...(defaultV3Release.activeDecisionIds?.() ?? [])].sort();

    return {
        artifactPath: 'backend/src/knowledge/v3Release/v3-release.v1.json',
        artifactLfSha256: sha256Text(raw),
        totalRegisteredCandidates: candidates.length,
        releasedCount: released.length,
        withheldCount: withheld.length,
        distinctReleasedCellCount: distinctReleasedCells.size,
        liveActiveDecisionCount: activeDecisions.length,
        liveActiveDecisions: activeDecisions,
    };
}

function runUnifiedEvidenceV2CrossCheck() {
    const sampleEntry = DEFAULT_WAVE12_AUDIT_COHORT[1]; // W12-C02-CROSS-PALACE-COUNTERVAILING-VCD
    const cast = castLocalChart(sampleEntry.input);
    const digest = chartDigest(cast.normalizedChart);
    const src = loadUnifiedEvidenceV2();
    const prep = prepareUnifiedChartV2({
        input: sampleEntry.input,
        chartDigest: digest,
        profile: LOCAL_PROFILE,
    });
    if (!prep.valid) {
        throw new Error(`UNIFIED_V2_PREPARE_FAILED:${prep.reasonCodes.join(',')}`);
    }
    const evalHandle = evaluateUnifiedEvidenceV2(src, prep.handle);
    const dto = projectUnifiedEvidenceV2(evalHandle);

    return {
        sampleCaseId: sampleEntry.caseId,
        unifiedEvidenceSchema: UNIFIED_V2_VERSION,
        chartDigest: digest,
        resultDigest: dto.resultDigest,
        claimCounts: dto.wholeChart.claimCounts,
        vcdPalaceIds: dto.palaces.filter((p) => p.vcd.isVcd).map((p) => p.palaceId),
        holds: {
            D2: dto.holds.D2.status,
            D4: dto.holds.D4.status,
            D5: dto.holds.D5.status,
        },
        publication: dto.publication,
        method: dto.method,
        interpretation: dto.interpretation,
        route: dto.route,
    };
}

export function buildWave12ConsistencyReport() {
    const v3LiveSummary = readLiveV3ArtifactSummary();
    const cohortAudit = auditM6M7CohortConsistency(DEFAULT_WAVE12_AUDIT_COHORT);
    if (!cohortAudit.ok) {
        throw new Error(`WAVE12_COHORT_AUDIT_FAILED:${cohortAudit.status}`);
    }
    const unifiedEvidenceV2Check = runUnifiedEvidenceV2CrossCheck();
    const staticIsolation = runStaticIsolationScan();
    if (!staticIsolation.staticIsolationPassed) {
        throw new Error('WAVE12_STATIC_ISOLATION_FAILED');
    }

    const gapCatalog = [
        {
            gapCode: KNOWN_M6M7_GAP_CODES.D7_AUTHORITY_KEY_DRIFT,
            ownerScope: 'ANTI1_SHARED_RUNTIME',
            remediationStatus: 'REMEDIATED_IN_WAVE15_SHARED_RUNTIME',
            privateLayerRemediated: true,
            sharedRuntimeRemediated: true,
            handoffPatchPath: 'docs/engineering/research-wave14/anti1-m6m7-handoff/anti1-shared-synthesis-m6m7.patch',
            severity: 'MEDIUM',
            domain: 'M6_M7_AUTHORITY_CONTRACT',
            affectedModules: [
                'backend/src/interpretation/releasedSynthesisSections.js',
                'backend/private/integrationHub/m6EvidenceBridge.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.D7_AUTHORITY_KEY_DRIFT))
                .map((c) => c.caseId),
            description: 'Remediated in Wave 14 (private mirror) and Wave 15 (shared runtime): shared runtime buildTemporalBoundaryDisclosure and buildFourLayerIsolationSummary now reference canonical DK.D7_LN1 (MDC-D7/1#D7-LN1) matching d7Temporal.js, wholeChart.domain.d7, wholeChart.temporalReadiness, and private m6EvidenceBridge (d7Adopted === false).',
            mitigationInWave12: '0 remaining occurrences across cohort; both private m6EvidenceBridge and shared releasedSynthesisSections.js enforce canonical d7AuthorityKey === MDC-D7/1#D7-LN1 with d7Adopted === false.',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT,
            ownerScope: 'PRIVATE_INTEGRATION_HUB',
            remediationStatus: 'REMEDIATED_IN_WAVE14_PRIVATE',
            privateLayerRemediated: true,
            handoffPatchPath: null,
            severity: 'HIGH',
            domain: 'M6_AUTHORITY_SYNC',
            affectedModules: [
                'backend/private/integrationHub/m6EvidenceBridge.js',
                'backend/private/integrationHub/wholeChartPipeline.js',
                'backend/src/knowledge/v3Release/v3Runtime.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT))
                .map((c) => c.caseId),
            description: 'Remediated in Wave 14: m6EvidenceBridge and wholeChartPipeline preserve experimentalStructuralEnvelope.authorityMode === CLOSED_DEFAULT while exposing verified read-only liveV3AuthoritySync and effectiveDomainStatus synchronized to defaultV3Release.activeDecisionIds() (adopted domains no longer misreported as NOT_ADOPTED blockers; D-2/D-4/D-5/D-7 remain NOT_ADOPTED blockers).',
            mitigationInWave12: '0 remaining occurrences across cohort; auditor verifies closed-envelope preservation, live authority sync, spoof rejection, and unadopted hold enforcement.',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS,
            ownerScope: 'PRIVATE_INTEGRATION_HUB',
            remediationStatus: 'REMEDIATED_IN_WAVE14_PRIVATE',
            privateLayerRemediated: true,
            handoffPatchPath: null,
            severity: 'MEDIUM',
            domain: 'M7_TEMPORAL_PROJECTION',
            affectedModules: [
                'backend/private/integrationHub/temporalPilot.js',
                'backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS))
                .map((c) => c.caseId),
            description: 'Remediated in Wave 14: temporalPilot deterministically derives selectedBranchId on DV_1_CLASSICAL_QUANSHU and DV_4_MODERN_IZTRO, maps startAge/endAge on DV_4_MODERN_IZTRO, and preserves both natalFunctionMapping and natalFunctionAtBranch across all b3TemporalEvaluation candidates.',
            mitigationInWave12: '0 remaining occurrences across cohort; auditor verifies 0 dropped branch/age/natalFunction projections against temporalEvaluation.',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.COUNTERVAILING_SCOPE_ASYMMETRY,
            ownerScope: 'ANTI1_SHARED_RUNTIME',
            remediationStatus: 'REMEDIATED_IN_WAVE15_SHARED_RUNTIME',
            privateLayerRemediated: true,
            sharedRuntimeRemediated: true,
            handoffPatchPath: 'docs/engineering/research-wave14/anti1-m6m7-handoff/anti1-shared-synthesis-m6m7.patch',
            severity: 'MEDIUM',
            domain: 'M6_COUNTERVAILING_PRESERVATION',
            affectedModules: [
                'backend/src/interpretation/releasedSynthesisSections.js',
                'backend/private/integrationHub/m6EvidenceBridge.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.COUNTERVAILING_SCOPE_ASYMMETRY))
                .map((c) => c.caseId),
            description: 'Remediated in Wave 14 (private bridge) and Wave 15 (shared runtime): shared runtime releasedSynthesisSections.buildUnresolvedAndCountervailing and private m6EvidenceBridge both expose full 12-palace tamPhuongTuChinhByPalace, nonMenhTptcCountervailingPalaces, bySection.chartWideAll12Palaces, and chartWideCountervailingPairs while keeping legacy Mệnh-section countervailingPairs backward-compatible.',
            mitigationInWave12: '0 remaining occurrences across cohort; both private m6EvidenceBridge and shared releasedSynthesisSections.js preserve 12-palace TPTC and chart-wide countervailing pairs (netting: false, winner: null, bothSidesKept: true, numericScoring: FORBIDDEN, 0 dropped adverse units).',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT,
            ownerScope: 'PRIVATE_INTEGRATION_HUB',
            remediationStatus: 'REMEDIATED_IN_WAVE14_PRIVATE',
            privateLayerRemediated: true,
            handoffPatchPath: null,
            severity: 'LOW',
            domain: 'M7_TEMPORAL_UNCERTAINTY',
            affectedModules: [
                'backend/private/integrationHub/temporalPilot.js',
                'backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT))
                .map((c) => c.caseId),
            description: 'Remediated in Wave 14: temporalPilot keeps status BLOCKED backward-compatible while adding canonicalCalculationStatus (UNSUPPORTED_CONVENTION for leap-month days 1..14, COMPUTED for supported conventions) and explicit calendarUncertaintyVocabularyBridge without silently resolving any convention.',
            mitigationInWave12: '0 remaining occurrences across cohort; auditor verifies canonicalCalculationStatus parity and vocabulary bridge invariants.',
        },
    ];

    const body = {
        schema: REPORT_SCHEMA,
        auditorSchema: M6M7_CONSISTENCY_AUDITOR_VERSION,
        governance: M6M7_AUDITOR_GOVERNANCE_LOCKS,
        liveV3Artifact: v3LiveSummary,
        staticIsolation,
        unifiedEvidenceV2CrossCheck: unifiedEvidenceV2Check,
        cohortSummary: cohortAudit.summary,
        cohortAuditDigest: cohortAudit.cohortAuditDigest,
        gapCatalog,
        cases: cohortAudit.cases,
    };

    const reportDigest = sha256Text(JSON.stringify(canonicalSort(body)));
    return { ...body, reportDigest };
}

function main() {
    const checkMode = process.argv.includes('--check');
    const report = buildWave12ConsistencyReport();
    const serialized = `${JSON.stringify(report, null, 2)}\n`;

    if (checkMode) {
        if (!fs.existsSync(REPORT_PATH)) {
            console.error(`Missing report artifact: ${REPORT_PATH}`);
            process.exit(1);
        }
        const existing = fs.readFileSync(REPORT_PATH, 'utf8').replace(/\r\n/g, '\n');
        if (existing !== serialized) {
            console.error('Wave 12 M6/M7 consistency report DRIFT detected. Re-run without --check to regenerate.');
            process.exit(1);
        }
        console.log(
            `Wave 12 M6/M7 consistency report CHECK PASSED (${report.cohortSummary.cohortSize} charts, `
            + `${report.cohortSummary.privateGapCount} private gaps, `
            + `${report.cohortSummary.anti1SharedRuntimeGapCount} Anti 1 shared-runtime gaps, `
            + `0 invariant violations, digest=${report.reportDigest.slice(0, 16)}...)`
        );
        return;
    }

    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, serialized, 'utf8');
    console.log(
        `Generated ${path.relative(REPO_ROOT, REPORT_PATH)} `
        + `(${report.cohortSummary.cohortSize} charts, ${report.cohortSummary.privateGapCount} private gaps, `
        + `${report.cohortSummary.anti1SharedRuntimeGapCount} Anti 1 shared-runtime gaps, digest=${report.reportDigest.slice(0, 16)}...)`
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main();
}
