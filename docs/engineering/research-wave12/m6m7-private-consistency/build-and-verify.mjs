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
    const hits = [];

    for (const filePath of targets) {
        const text = fs.readFileSync(filePath, 'utf8');
        if (privateImportRx.test(text) || auditorRefRx.test(text)) {
            hits.push(path.relative(REPO_ROOT, filePath).replace(/\\/g, '/'));
        }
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
            severity: 'MEDIUM',
            domain: 'M6_M7_AUTHORITY_CONTRACT',
            affectedModules: [
                'backend/src/interpretation/releasedSynthesisSections.js',
                'backend/src/knowledge/semantics/domainContracts/d7Temporal.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.D7_AUTHORITY_KEY_DRIFT))
                .map((c) => c.caseId),
            description: 'buildTemporalBoundaryDisclosure and buildFourLayerIsolationSummary check MDC-D7/1#D7 instead of canonical DK.D7_LN1 (MDC-D7/1#D7-LN1) used by d7Temporal.js, wholeChart.domain.d7, and wholeChart.temporalReadiness.',
            mitigationInWave12: 'Detected and surfaced explicitly by m6m7ConsistencyAuditor while keeping D-7 strictly NOT_ADOPTED.',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT,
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
            description: 'Live defaultV3Release has 20 active owner-adopted decisions (D-1, D-3 natal, D-8, D-8a, P2BR, P2SETS, SUPCTX), while default-mode m6EvidenceBridge / wholeChartPipeline hub runs CLOSED_DEFAULT and reports d1/d3Natal/d8/d8a as NOT_ADOPTED blockers. Genuine holds (D-2, D-4, D-5, D-7) stay NOT_ADOPTED in both.',
            mitigationInWave12: 'Auditor separates genuine active holds (D-2/D-4/D-5/D-7) from stale default-hub authority drift without relaxing any hold.',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS,
            severity: 'MEDIUM',
            domain: 'M7_TEMPORAL_PROJECTION',
            affectedModules: [
                'backend/private/integrationHub/temporalPilot.js',
                'backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS))
                .map((c) => c.caseId),
            description: 'temporalPilot drops selectedBranchId/startAge/endAge on direct Dai Van wrappers and drops natalFunctionMapping (reads natalFunctionAtBranch) inside b3TemporalEvaluation candidate summaries.',
            mitigationInWave12: 'Auditor cross-verifies capabilityAtEvaluatedAge against temporalEvaluation and reconstructs verified branch/palace mappings in verifiedPositions.',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.COUNTERVAILING_SCOPE_ASYMMETRY,
            severity: 'MEDIUM',
            domain: 'M6_COUNTERVAILING_PRESERVATION',
            affectedModules: [
                'backend/src/interpretation/releasedSynthesis.js',
                'backend/src/interpretation/releasedSynthesisSections.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.COUNTERVAILING_SCOPE_ASYMMETRY))
                .map((c) => c.caseId),
            description: 'Palace-level countervailingGroups requires strict same-palace favourable+unfavourable coexistence, and wave5ControlledSynthesis.unresolvedAndCountervailing only builds Tam Phuong Tu Chinh pairs for Menh, omitting non-Menh TPTC and chart-wide countervailing pairs.',
            mitigationInWave12: 'Auditor verifies 100% adverse-unit retention and constructs full 12-palace TPTC and chart-wide countervailing views with zero netting or scoring.',
        },
        {
            gapCode: KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT,
            severity: 'LOW',
            domain: 'M7_TEMPORAL_UNCERTAINTY',
            affectedModules: [
                'backend/private/integrationHub/temporalPilot.js',
                'backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js',
            ],
            observedInCases: cohortAudit.cases
                .filter((c) => c.detectedGapCodes.includes(KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT))
                .map((c) => c.caseId),
            description: 'For natal leap-month days 1..14 (e.g. 1990-06-25, lunar day 3), classical Dai Van fails closed with status BLOCKED in temporalPilot vs UNSUPPORTED_CONVENTION in temporalEvaluation.',
            mitigationInWave12: 'Both fail closed with null branch; auditor records vocabulary alignment note under calendar uncertainty disclosures.',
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
            + `${report.gapCatalog.length} documented gaps, 0 invariant violations, digest=${report.reportDigest.slice(0, 16)}...)`
        );
        return;
    }

    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, serialized, 'utf8');
    console.log(
        `Generated ${path.relative(REPO_ROOT, REPORT_PATH)} `
        + `(${report.cohortSummary.cohortSize} charts, ${report.gapCatalog.length} gaps, digest=${report.reportDigest.slice(0, 16)}...)`
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main();
}
