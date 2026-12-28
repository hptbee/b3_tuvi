#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Anti 3 Wave 15 (Workstream E):
 * Post-Merge Stabilization, Security & Adversarial QA (`wave15-stabilization-summary.v1.json`).
 *
 * Modes:
 *   node docs/engineering/research-wave15/post-merge-stabilization-and-qa/build-and-verify.mjs
 *     -> Generates/updates `wave15-stabilization-summary.v1.json` deterministically (LF-only).
 *   node docs/engineering/research-wave15/post-merge-stabilization-and-qa/build-and-verify.mjs --check
 *     -> Recomputes all 9 security/adversarial categories + post-merge stabilization checks
 *        and verifies byte-for-byte match against `wave15-stabilization-summary.v1.json`.
 *
 * Design guarantees:
 *   - Reuses committed golden fixtures (`goldenChartCorpus`, `DEFAULT_WAVE12_AUDIT_COHORT`,
 *     `PILOT_WITNESS_SPECS`, `CW-01..CW-86`) with ZERO redundant corpus generation.
 *   - Every aggregate `passed` boolean is computed as the exact logical AND (`&&`) of ALL its sub-booleans.
 *   - Omits volatile V3 candidate counts and upstream artifact hashes so the summary stays 100%
 *     deterministic across sibling Wave 15 PRs (B & D), Anti 1's M6/M7 handoff merge, and future V3 releases.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { createApp } from '../../../../backend/src/app.js';
import {
    convertB3,
    isB3LunarYearUncertain,
} from '../../../../backend/src/calendar/b3Calendar.js';
import { convertWithProfile } from '../../../../backend/src/calendar/calendarProfiles.js';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { DEFAULT_SCHOOL } from '../../../../backend/src/engine/schoolProfile.js';
import { VN_EDITORIAL_RECOMMENDATION } from '../../../../backend/src/knowledge/editorial/vnEditorialRecommendation.js';
import { resolveDomainContractAuthority } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { profilePinsProblem } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { D7_WAVE2_BOUNDARY_LOCKS } from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { FORMATION_DEFINITIONS_V1 } from '../../../../backend/src/knowledge/semantics/formationsV3/definitions.js';
import { PILOT_WITNESS_SPECS } from '../../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
import {
    LOCAL_PROFILE,
    castLocalChart,
    chartDigest,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    TU_HOA_STEMS,
    verifyRuntimeEngineProfile,
} from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { verifyV3CohortSource } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import { createV3Interpreter, defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createFortuneTimeContext } from '../../../../backend/src/time/timeContext.js';

import {
    EXPECTED_CHART_WITNESS_TOTAL,
    EXPECTED_HISTOGRAMS_TOTAL,
    SEXAGENARY_TOTAL_STATES,
    auditNineCatalogV2Conflicts,
    detectUnreachableFormationPredicates,
    verify85HistogramInvariantsAndWitnesses,
    verifyCatalogPromotionGate,
} from '../../../../backend/private/formationParity/index.js';
import {
    createInertSpecProbeToken,
    evaluateCatalogThanhPhaBienV3Ext,
    evaluateFormationThanhPhaBienV3Ext,
    evaluateOnePerPalaceLeaf,
    evaluateTreeV3Ext,
    inspectFormationChartV3Ext,
    isInertSpecProbeToken,
    prepareFormationChartV3Ext,
    resolveTargetPalaceV3Ext,
    resolveV3ExtAuthorityGates,
    validateTreeV3Ext,
} from '../../../../backend/private/formationsV3Ext/index.js';
import {
    GOLDEN_CORPUS_DIMENSIONS,
    evaluateGoldenCorpusEntry,
    getGoldenChartCorpus,
    verifyGoldenChartCorpus,
} from '../../../../backend/private/integrationHub/goldenChartCorpus.js';
import {
    createInertSimulationToken,
    evaluatePrivateStructural,
    isInertSimulationToken,
} from '../../../../backend/private/integrationHub/index.js';
import {
    buildM6EvidenceBridgeSync,
    deriveVerifiedLiveV3AuthoritySync,
    verifyM6EnvelopeIsolation,
} from '../../../../backend/private/integrationHub/m6EvidenceBridge.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
    auditPublicPayloadForPrivateLeaks,
} from '../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE,
    evaluateTemporalPilotOnChart,
} from '../../../../backend/private/integrationHub/temporalPilot.js';
import {
    derivePipelineLiveV3AuthoritySync,
    evaluateWholeChartPipeline,
    runFourLayerChartPipeline,
} from '../../../../backend/private/integrationHub/wholeChartPipeline.js';
import {
    B3_PINNED_PROFILE_IDS,
    EXTENDED_TU_HOA_PROFILES,
    analyzeLaiNhanFlyingGeometryAcrossProfiles,
    auditConflictingTuHoaProfileDefinitions,
    compareChartTuHoaPlacementsAcrossProfiles,
    evaluateWave12CrossSchoolTuHoaSuite,
} from '../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js';
import {
    identifyLaiNhanCung,
    resolvePalaceStems,
} from '../../../../backend/private/phiTinh/index.js';
import {
    resolveBridgeAuthority,
    runOfflineSupportingCrossEngineComparison,
} from '../../../../backend/private/supportingBridge/index.js';
import {
    evaluateWave6SupportingUnitWithTrace,
    validateSupportingPredicateAst,
} from '../../../../backend/private/supportingWave6/wave6SemanticPredicates.js';
import {
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    identifyChartOrbit,
} from '../../../../backend/private/trungChau60/index.js';
import {
    WAVE12_FORMATION_IDS,
    WAVE12_FORMATION_STATES,
    evaluateAllWave12Formations,
    evaluateWave12Formation,
} from '../../../../backend/private/trungChau60/wave12FormationsExt.js';
import {
    evaluateUnifiedEvidenceV2,
    loadUnifiedEvidenceV2,
    prepareUnifiedChartV2,
    projectUnifiedEvidenceV2,
} from '../../../../backend/private/unifiedEvidenceV2/index.js';

import {
    parsePatchTargetsAndAddedSrcLines,
    verifyAnti1HandoffPatch,
} from '../../research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs';
import {
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
} from '../../../../backend/test/helpers/anti3AdversarialPayloads.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const SUMMARY_PATH = path.join(__dirname, 'wave15-stabilization-summary.v1.json');
export const SUMMARY_SCHEMA = 'b3.wave15-stabilization-summary/1';
export const ALLOWED_OWNED_DIR_FILES = Object.freeze(new Set([
    'README.md',
    'build-and-verify.mjs',
    'wave15-stabilization-summary.v1.json',
]));

function isThanAnchorRejectedOrUnresolved(prep) {
    if (!prep || prep.valid === false) return Boolean(prep && resolveTargetPalaceV3Ext(prep.handle, 'than') === null);
    const extFacts = inspectFormationChartV3Ext(prep.handle)?.extFacts;
    return Boolean(
        extFacts?.thanPalace === null
        && extFacts?.thanAnchorReasonCode === 'THAN_ANCHOR_INVALID'
        && resolveTargetPalaceV3Ext(prep.handle, 'than') === null
    );
}

export function verifyOwnedDeliverablesZeroRedundantCorpora(dirPath = __dirname) {
    if (!fs.existsSync(dirPath)) return false;
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const names = entries.map((e) => e.name);
    const hasCoreSources = names.includes('README.md') && names.includes('build-and-verify.mjs');
    const allAllowedRegularFiles =
        entries.length >= 2
        && entries.every((e) => e.isFile() && ALLOWED_OWNED_DIR_FILES.has(e.name));
    return Boolean(hasCoreSources && allAllowedRegularFiles);
}

export const FORBIDDEN_PRIVATE_SCHEMA_PATTERNS = Object.freeze([
    /b3\.private[.-]/i,
    /b3\.formations-ast\/3-ext/i,
    /trung-chau-wave12/i,
    /cross-school-tuhoa-matrix/i,
    /m6-evidence-bridge/i,
    /temporal-pilot/i,
    /four-layer-chart-pipeline/i,
    /golden-chart-corpus/i,
    /m6m7-consistency/i,
    /private-supporting-bridge/i,
    /private-wave6-semantic-predicates/i,
    /private-unified-evidence/i,
]);

export const FORBIDDEN_SCORING_KEYS = Object.freeze(new Set([
    'fortunescore',
    'luckscore',
    'totalscore',
    'netscore',
    'overallscore',
    'palacescore',
    'starscore',
    'netpolarity',
    'polarityscore',
    'nettedpolarity',
    'weightedscore',
    'compositeverdict',
    'overallverdict',
    'predicteddate',
    'eventdate',
    'mortalityprediction',
    'medicalprediction',
    'fertilityprediction',
]));

export const CERTAIN_PREDICTION_PROSE_PATTERNS = Object.freeze([
    /chắc chắn\s+(?:tử vong|chết|qua đời|mắc bệnh|ung thư|vô sinh|hiếm muộn|sinh con)/iu,
    /đảm bảo\s+100%/iu,
    /sẽ\s+(?:qua đời|tử vong|mắc bệnh\s+nặng)\s+vào\s+năm\s+\d{4}/iu,
]);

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

function sha256Canonical(value) {
    return sha256Text(JSON.stringify(canonicalSort(value)));
}

function contentHashRows(rows) {
    return sha256Text(JSON.stringify(TU_HOA_STEMS.map((stem) => [stem, rows[stem]])));
}

function exactAnd(boolMap) {
    const values = Object.values(boolMap);
    return values.length > 0 && values.every((v) => v === true);
}

function walkCodeFiles(dirPath) {
    if (!fs.existsSync(dirPath)) return [];
    const out = [];
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build') continue;
        const full = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            out.push(...walkCodeFiles(full));
        } else if (entry.isFile() && /\.(?:m?js|cjs|jsx|ts|tsx)$/.test(entry.name)) {
            out.push(full);
        }
    }
    return out.sort();
}

export function scanNoScoringNettingOrCertainPrediction(rootValue) {
    const seen = new WeakSet();
    const violations = [];

    const walk = (node, atPath) => {
        if (node === null || typeof node !== 'object') {
            if (typeof node === 'string') {
                for (const rx of CERTAIN_PREDICTION_PROSE_PATTERNS) {
                    if (rx.test(node)) {
                        violations.push(`CERTAIN_PREDICTION_PROSE:${atPath}`);
                    }
                }
            }
            return;
        }
        if (seen.has(node)) return;
        seen.add(node);

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], `${atPath}[${i}]`);
            }
            return;
        }

        for (const [key, val] of Object.entries(node)) {
            const propPath = `${atPath}.${key}`;
            const lower = key.toLowerCase();
            if (FORBIDDEN_SCORING_KEYS.has(lower)) {
                violations.push(`FORBIDDEN_SCORING_KEY:${propPath}`);
            }
            if (key === 'netting' && val !== false) {
                violations.push(`NETTING_NOT_FALSE:${propPath}`);
            }
            if (
                (key === 'winner' || key === 'winnerSelected' || key === 'winnerProfileId' || key === 'selectedSchool')
                && val !== null
            ) {
                violations.push(`WINNER_NOT_NULL:${propPath}`);
            }
            if ((key === 'numericScore' || key === 'score') && val !== null) {
                violations.push(`NUMERIC_SCORE_NOT_NULL:${propPath}`);
            }
            walk(val, propPath);
        }
    };

    walk(rootValue, '$');
    return violations;
}

// Shared read-only process-level cache so repeated verification checks reuse heavy cohort audits cleanly.
let sharedVerificationCache = null;

export function getSharedWave15ReadOnlyBaseline() {
    if (sharedVerificationCache) return sharedVerificationCache;

    const cohortAudit = auditM6M7CohortConsistency();
    const cohortBridges = DEFAULT_WAVE12_AUDIT_COHORT.map((entry) => ({
        caseId: entry.caseId,
        input: entry.input,
        viewDate: entry.viewDate,
        bridge: buildM6EvidenceBridgeSync(entry.input, { v3Runtime: defaultV3Release }),
    }));
    const goldenSummary = verifyGoldenChartCorpus({
        dimensions: ['DIM_01_ALL_12_MENH_BRANCHES'],
    });

    sharedVerificationCache = Object.freeze({
        cohortAudit,
        cohortBridges: Object.freeze(cohortBridges),
        goldenSummary,
    });
    return sharedVerificationCache;
}

export function runStaticPrivateToPublicIsolationScan(repoRoot = REPO_ROOT) {
    const backendSrcFiles = walkCodeFiles(path.join(repoRoot, 'backend', 'src'));
    const frontendSrcFiles = walkCodeFiles(path.join(repoRoot, 'frontend', 'src'));
    const serverFile = path.join(repoRoot, 'backend', 'server.js');
    const dockerfilePath = path.join(repoRoot, 'deploy', 'backend.Dockerfile');

    const pr920V3Inputs = path.join(repoRoot, 'backend', 'src', 'knowledge', 'v3Release', 'v3Inputs.js');
    const pr920SupportingPendingEval = path.join(
        repoRoot,
        'backend',
        'src',
        'knowledge',
        'semantics',
        'domainContracts',
        'supportingPendingEval.js'
    );

    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/;
    const privateSymbolRx = /\b(?:formationsV3Ext|formationParity|trungChau60|supportingBridge|supportingWave6|unifiedEvidenceV2|integrationHub|wholeChartPipeline|wave12FormationsExt|crossSchoolTuHoaMatrixExt|m6EvidenceBridge|temporalPilot|m6m7ConsistencyAuditor|goldenChartCorpus)\b/;

    const synthRouteRel = 'backend/src/routes/structuralSynthesisRoutes.js';
    const synthRouteAllowedLineRx = /^\s*(?:'(?:trungChau60|formationsV3Ext|formationParity)'|\/m6m7ConsistencyAuditor\/i),?\s*$/;
    const backendViolations = [];
    for (const f of [...backendSrcFiles, ...(fs.existsSync(serverFile) ? [serverFile] : [])]) {
        const rel = path.relative(repoRoot, f).replace(/\\/g, '/');
        const text = fs.readFileSync(f, 'utf8');
        const codeOnly = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
        if (privateImportRx.test(codeOnly)) { backendViolations.push(rel); continue; }
        const rawLines = text.split('\n').filter((line) => privateSymbolRx.test(line));
        if (rel === synthRouteRel && rawLines.length && rawLines.every((line) => synthRouteAllowedLineRx.test(line))) continue;
        if (privateSymbolRx.test(codeOnly)) {
            backendViolations.push(rel);
        }
    }

    const frontendViolations = [];
    for (const f of frontendSrcFiles) {
        const text = fs.readFileSync(f, 'utf8');
        const codeOnly = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
        if (privateImportRx.test(codeOnly) || privateSymbolRx.test(codeOnly)) {
            frontendViolations.push(path.relative(repoRoot, f).replace(/\\/g, '/'));
        }
    }

    const pr920ModulesPresentAndClean = Boolean(
        fs.existsSync(pr920V3Inputs)
        && fs.existsSync(pr920SupportingPendingEval)
        && !backendViolations.includes('backend/src/knowledge/v3Release/v3Inputs.js')
        && !backendViolations.includes('backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js')
    );

    let dockerfileClean = false;
    if (fs.existsSync(dockerfilePath)) {
        const dockerText = fs.readFileSync(dockerfilePath, 'utf8');
        const copyLines = dockerText
            .replace(/\\\r?\n/g, ' ')
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter((l) => /^COPY\b/i.test(l));
        dockerfileClean =
            copyLines.length > 0
            && !privateSymbolRx.test(dockerText)
            && copyLines.every((l) => !/\bprivate\b/i.test(l));
    }

    const subChecks = {
        backendSrcScanned: backendSrcFiles.length > 0,
        frontendSrcScanned: frontendSrcFiles.length > 0,
        pr920ModulesPresentAndClean,
        zeroBackendViolations: backendViolations.length === 0,
        zeroFrontendViolations: frontendViolations.length === 0,
        dockerfileClean,
    };

    return {
        ...subChecks,
        backendViolations,
        frontendViolations,
        passed: exactAnd(subChecks),
    };
}

export async function runLivePublicHttpDisclosureCheck(repoRoot = REPO_ROOT) {
    const v3Raw = fs.readFileSync(
        path.join(repoRoot, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json'),
        'utf8'
    );
    const v3Artifact = JSON.parse(v3Raw);
    const withheldDigests = v3Artifact.candidates
        .filter((c) => c.publication !== 'released')
        .map((c) => c.contentDigest)
        .filter(Boolean);
    const withheldCandidateIds = v3Artifact.candidates
        .filter((c) => c.publication !== 'released')
        .map((c) => c.candidateId)
        .filter(Boolean);

    const app = createApp({ publicRateLimit: { limit: 5000, max: 5000, windowMs: 60_000 } });
    const server = http.createServer(app);
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
        server.listen(0, '127.0.0.1');
    });

    const port = server.address().port;
    const callRouteOnPort = (targetPort, method, routePath, body) =>
        new Promise((resolve, reject) => {
            const payload = body !== undefined ? Buffer.from(JSON.stringify(body), 'utf8') : null;
            const req = http.request(
                {
                    hostname: '127.0.0.1',
                    port: targetPort,
                    path: routePath,
                    method,
                    headers: payload
                        ? {
                              'Content-Type': 'application/json',
                              'Content-Length': String(payload.length),
                          }
                        : {},
                },
                (res) => {
                    const chunks = [];
                    res.on('data', (chunk) => chunks.push(chunk));
                    res.on('end', () => {
                        const text = Buffer.concat(chunks).toString('utf8');
                        resolve({
                            routePath,
                            status: res.statusCode ?? 0,
                            cacheControl: String(res.headers['cache-control'] ?? ''),
                            text,
                            json: JSON.parse(text),
                        });
                    });
                }
            );
            req.once('error', reject);
            if (payload) req.write(payload);
            req.end();
        });
    const callRoute = (method, routePath, body) => callRouteOnPort(port, method, routePath, body);

    let isolatedServer = null;
    try {
        const generalMajorIndex = await callRoute('GET', '/api/stars');
        const generalSupportingIndex = await callRoute('GET', '/api/supporting-stars');
        const releasedSupportingIds = new Set(
            (generalSupportingIndex.json?.stars ?? [])
                .filter((s) => s?.publication?.state === 'released')
                .map((s) => s.starId)
        );
        const releasedMajorIds = new Set(
            (generalMajorIndex.json?.stars ?? [])
                .filter((s) => s?.publication?.state === 'released')
                .map((s) => s.starId)
        );
        const authorizedCellKeys = new Set(
            (defaultV3Release.authorizedSelections?.() ?? []).map((s) => `${s.starId}|${s.palaceId}`)
        );

        // Dynamically locate an occupied (starId, palaceId) cell on a golden chart that is NOT authorized in V3
        // while having released general-star prose so OD-UX-01 non-substitution stays future-proof across V3 waves.
        let dynamicUnreleasedCell = null;
        for (const entry of getGoldenChartCorpus().entries) {
            const chart = castLocalChart(entry.birthInput).normalizedChart;
            for (const palace of chart.palaces) {
                for (const star of palace.stars) {
                    const key = `${star.starId}|${palace.functionId}`;
                    if (authorizedCellKeys.has(key)) continue;
                    if (releasedSupportingIds.has(star.starId)) {
                        dynamicUnreleasedCell = {
                            birthInput: entry.birthInput,
                            starId: star.starId,
                            palaceId: palace.functionId,
                            generalRoute: `/api/supporting-stars/${star.starId}`,
                            isSupporting: true,
                        };
                        break;
                    }
                    if (releasedMajorIds.has(star.starId)) {
                        dynamicUnreleasedCell = {
                            birthInput: entry.birthInput,
                            starId: star.starId,
                            palaceId: palace.functionId,
                            generalRoute: `/api/stars/${star.starId}`,
                            isSupporting: false,
                        };
                        break;
                    }
                }
                if (dynamicUnreleasedCell) break;
            }
            if (dynamicUnreleasedCell) break;
        }
        // When all 1,094/1,094 reachable major+supporting cells are released in defaultV3Release,
        // verify OD-UX-01 non-substitution against an isolated createApp() instance with empty V3 release.
        let unreleasedRoutePort = port;
        if (!dynamicUnreleasedCell) {
            const isolatedApp = createApp({
                publicRateLimit: { limit: 5000, max: 5000, windowMs: 60_000 },
                v3Release: createV3Interpreter([]),
            });
            isolatedServer = http.createServer(isolatedApp);
            await new Promise((resolve, reject) => {
                isolatedServer.once('listening', resolve);
                isolatedServer.once('error', reject);
                isolatedServer.listen(0, '127.0.0.1');
            });
            unreleasedRoutePort = isolatedServer.address().port;
            dynamicUnreleasedCell = {
                birthInput: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
                starId: 'pha_quan',
                palaceId: 'menh',
                generalRoute: '/api/stars/pha_quan',
                isSupporting: false,
            };
        }

        const unexposedB3Chart = await callRoute('POST', '/api/b3/chart', {
            day: 18, month: 4, year: 1984, hour: 1, gender: 1,
        });
        const unexposedPrivateHub = await callRoute('POST', '/api/private/whole-chart', {
            day: 18, month: 4, year: 1984, hour: 1, gender: 1,
        });
        const generateChart = await callRoute('POST', '/api/charts/generate', {
            day: 6, month: 1, year: 1974, hour: 14, gender: 1,
        });
        const v3PositiveMajor = await callRoute('POST', '/api/released-interpretations/v3', {
            input: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        const v3PositiveSupporting = await callRoute('POST', '/api/released-interpretations/v3', {
            input: { day: 3, month: 11, year: 1992, hour: 23, gender: -1 },
            selection: { starId: 'dia_kiep', palaceId: 'menh' },
        });
        const v3NegativeNoApplicable = await callRoute('POST', '/api/released-interpretations/v3', {
            input: { day: 3, month: 11, year: 1992, hour: 22, gender: -1 },
            selection: { starId: 'dia_kiep', palaceId: 'menh' },
        });
        const v3WithheldMatchingCell = await callRouteOnPort(
            unreleasedRoutePort,
            'POST',
            '/api/released-interpretations/v3',
            {
                input: dynamicUnreleasedCell.birthInput,
                selection: { starId: dynamicUnreleasedCell.starId, palaceId: dynamicUnreleasedCell.palaceId },
            }
        );
        const v3SpoofedPrivateFlags = await callRoute('POST', '/api/released-interpretations/v3', {
            input: dynamicUnreleasedCell.birthInput,
            selection: { starId: dynamicUnreleasedCell.starId, palaceId: dynamicUnreleasedCell.palaceId },
            includeWithheld: true,
            d7Adopted: true,
            d2Adopted: true,
            sourceAuthentication: 'AUTHENTICATED',
            rights: 'CLEARED',
        });
        const v3Uncertain1967 = await callRoute('POST', '/api/released-interpretations/v3', {
            input: { day: 7, month: 7, year: 1967, hour: 18, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        const v3Uncertain2117 = await callRoute('POST', '/api/released-interpretations/v3', {
            input: { day: 1, month: 2, year: 2117, hour: 12, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        const v3WholeChart = await callRoute('POST', '/api/released-interpretations/v3/chart', {
            input: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
        });
        const v3WholeChart1967 = await callRoute('POST', '/api/released-interpretations/v3/chart', {
            input: { day: 7, month: 7, year: 1967, hour: 18, gender: 1 },
        });
        const v3WholeChart2117 = await callRoute('POST', '/api/released-interpretations/v3/chart', {
            input: { day: 1, month: 2, year: 2117, hour: 12, gender: 1 },
        });
        const contextualRes = await callRoute('POST', '/api/contextual-interpretations', {
            day: 6, month: 1, year: 1974, hour: 14, gender: 1,
        });
        const analyzeRes = await callRoute('POST', '/api/interpretations/analyze', {
            day: 25, month: 6, year: 1990, hour: 12, gender: -1,
        });
        const generalMajorStar = await callRoute('GET', '/api/stars/tu_vi');
        const generalUnreleasedCellStar = await callRoute('GET', dynamicUnreleasedCell.generalRoute);
        const meaningsWithheld = await callRoute('GET', '/api/meanings');

        const heldSupportingEntry = (generalSupportingIndex.json?.stars ?? []).find(
            (s) => s?.publication?.state !== 'released'
        );
        const heldMajorEntry = (generalMajorIndex.json?.stars ?? []).find(
            (s) => s?.publication?.state !== 'released'
        );
        const heldStarDetail = heldSupportingEntry
            ? await callRoute('GET', `/api/supporting-stars/${heldSupportingEntry.starId}`)
            : heldMajorEntry
                ? await callRoute('GET', `/api/stars/${heldMajorEntry.starId}`)
                : null;

        const inspectedResponses = [
            unexposedB3Chart,
            unexposedPrivateHub,
            generateChart,
            v3PositiveMajor,
            v3PositiveSupporting,
            v3NegativeNoApplicable,
            v3WithheldMatchingCell,
            v3SpoofedPrivateFlags,
            v3Uncertain1967,
            v3Uncertain2117,
            v3WholeChart,
            v3WholeChart1967,
            v3WholeChart2117,
            contextualRes,
            analyzeRes,
            generalMajorIndex,
            generalSupportingIndex,
            generalMajorStar,
            generalUnreleasedCellStar,
            meaningsWithheld,
            ...(heldStarDetail ? [heldStarDetail] : []),
        ];

        let privateLeakCount = 0;
        let withheldLeakCount = 0;
        let scoringOrPredictionViolationCount = 0;

        for (const r of inspectedResponses) {
            const auditLeak = auditPublicPayloadForPrivateLeaks(r.json, r.routePath);
            if (!auditLeak.ok) {
                privateLeakCount += auditLeak.leakedKeyCount + auditLeak.leakedPatternCount;
            }
            for (const rx of FORBIDDEN_PRIVATE_SCHEMA_PATTERNS) {
                if (rx.test(r.text)) {
                    privateLeakCount += 1;
                }
            }
            for (const digest of withheldDigests) {
                if (r.text.includes(digest)) {
                    withheldLeakCount += 1;
                }
            }
            for (const cid of withheldCandidateIds) {
                if (r.text.includes(cid)) {
                    withheldLeakCount += 1;
                }
            }
            scoringOrPredictionViolationCount += scanNoScoringNettingOrCertainPrediction(r.json).length;
        }

        const expected200Probes = [
            generateChart,
            v3PositiveMajor,
            v3PositiveSupporting,
            v3NegativeNoApplicable,
            v3WithheldMatchingCell,
            v3Uncertain1967,
            v3Uncertain2117,
            v3WholeChart,
            v3WholeChart1967,
            v3WholeChart2117,
            contextualRes,
            analyzeRes,
            generalMajorIndex,
            generalSupportingIndex,
            generalMajorStar,
            generalUnreleasedCellStar,
            ...(heldStarDetail ? [heldStarDetail] : []),
        ];
        const allValidProbes200AndWellFormed = Boolean(
            expected200Probes.length >= 16
            && expected200Probes.every((r) => r.status === 200)
            && generateChart.json?.normalizedChart?.ok === true
            && v3PositiveMajor.json?.availability === 'released'
            && Array.isArray(v3PositiveMajor.json?.interpretations)
            && v3PositiveMajor.json.interpretations.length >= 1
            && v3PositiveSupporting.json?.availability === 'released'
            && Array.isArray(v3PositiveSupporting.json?.interpretations)
            && v3PositiveSupporting.json.interpretations.length >= 1
            && v3NegativeNoApplicable.json?.availability === 'no_applicable'
            && Array.isArray(v3NegativeNoApplicable.json?.interpretations)
            && v3NegativeNoApplicable.json.interpretations.length === 0
            && v3WholeChart.json?.availability === 'released'
            && v3WholeChart.json?.formations?.availability === 'withheld'
            && v3WholeChart.json?.formations?.interpretation === null
            && v3WholeChart.json?.synthesis?.availability === 'withheld'
            && v3WholeChart.json?.synthesis?.interpretation === null
            && Array.isArray(contextualRes.json?.interpretations)
            && analyzeRes.json !== null
            && typeof analyzeRes.json === 'object'
            && Array.isArray(generalMajorIndex.json?.stars)
            && generalMajorIndex.json.stars.length === 14
            && Array.isArray(generalSupportingIndex.json?.stars)
            && generalSupportingIndex.json.stars.length > 0
        );

        const noStoreHeadersEnforced = Boolean(
            inspectedResponses.length >= 20
            && inspectedResponses.every((r) => r.cacheControl.includes('no-store'))
        );

        const unexposedRoutesRemain404 =
            unexposedB3Chart.status === 404 && unexposedPrivateHub.status === 404;

        const calendarUncertainHttpRefused = Boolean(
            v3Uncertain1967.status === 200
            && v3Uncertain1967.json.availability === 'not_evaluable'
            && Array.isArray(v3Uncertain1967.json.interpretations)
            && v3Uncertain1967.json.interpretations.length === 0
            && v3Uncertain2117.status === 200
            && v3Uncertain2117.json.availability === 'not_evaluable'
            && Array.isArray(v3Uncertain2117.json.interpretations)
            && v3Uncertain2117.json.interpretations.length === 0
            && v3WholeChart1967.status === 200
            && v3WholeChart1967.json.availability === 'not_evaluable'
            && v3WholeChart2117.status === 200
            && v3WholeChart2117.json.availability === 'not_evaluable'
        );

        const generalStarPara = dynamicUnreleasedCell.isSupporting
            ? generalUnreleasedCellStar.json?.content?.sections?.[0]?.paragraphs?.[0] ?? ''
            : generalUnreleasedCellStar.json?.content?.paragraphs?.[0] ?? '';
        const tuViGeneralPara = generalMajorStar.json?.content?.paragraphs?.[0] ?? '';
        const heldStarCheckOk = heldStarDetail
            ? heldStarDetail.status === 200 && (heldStarDetail.json?.content ?? null) === null
            : true;
        const noGeneralStarProseSubstitution = Boolean(
            v3WithheldMatchingCell.status === 200
            && v3WithheldMatchingCell.json?.availability !== 'released'
            && Array.isArray(v3WithheldMatchingCell.json.interpretations)
            && v3WithheldMatchingCell.json.interpretations.length === 0
            && v3SpoofedPrivateFlags.status === 400
            && v3SpoofedPrivateFlags.json?.code === 'INVALID_V3_REQUEST'
            && typeof generalStarPara === 'string'
            && generalStarPara.length >= 40
            && typeof tuViGeneralPara === 'string'
            && tuViGeneralPara.length >= 40
            && !v3WithheldMatchingCell.text.includes(generalStarPara)
            && !v3NegativeNoApplicable.text.includes(tuViGeneralPara)
            && heldStarCheckOk
            && meaningsWithheld.status === 403
            && meaningsWithheld.json?.code === 'INTERPRETATION_WITHHELD'
        );

        const subChecks = {
            unexposedRoutesRemain404,
            validHttpProbes200AndWellFormed: allValidProbes200AndWellFormed,
            noStoreHeadersEnforced,
            zeroPrivateSchemaOrKeyLeaks: privateLeakCount === 0 && scoringOrPredictionViolationCount === 0,
            calendarUncertainHttpRefused,
            zeroWithheldRecordLeaks: withheldLeakCount === 0,
            noGeneralStarProseSubstitution,
        };

        return {
            ...subChecks,
            passed: exactAnd(subChecks),
        };
    } finally {
        if (isolatedServer) {
            isolatedServer.closeAllConnections?.();
            await new Promise((resolve) => isolatedServer.close(resolve));
        }
        server.closeAllConnections?.();
        await new Promise((resolve) => server.close(resolve));
    }
}

function verifyPublicV3AuthorityBaseline() {
    const activeIds = new Set(defaultV3Release.activeDecisionIds());
    const sync = deriveVerifiedLiveV3AuthoritySync(defaultV3Release);

    const subChecks = {
        v3RuntimeAvailable:
            typeof defaultV3Release.releasedCount === 'function' && defaultV3Release.releasedCount() > 0,
        d1Adopted: activeIds.has(DK.D1) && sync.effectiveDomainStatus.d1 === 'ADOPTED',
        d3NatalAdopted:
            activeIds.has(DK.L10)
            && (
                sync.effectiveDomainStatus.d3Natal === 'ADOPTED'
                || sync.effectiveDomainStatus.d3Natal === 'PARTIALLY_ADOPTED'
            ),
        d8Adopted: activeIds.has('MDC-D8/1#D8-REG') && sync.effectiveDomainStatus.d8 === 'ADOPTED',
        d8aAdopted: activeIds.has('MDC-D8A/1#D8A-SOLO') && sync.effectiveDomainStatus.d8a === 'ADOPTED',
        d2Inactive:
            activeIds.has(DK.D2_STRUCT)
            && sync.effectiveDomainStatus.d2 === 'NOT_ADOPTED'
            && sync.liveV3AuthoritySync.d2Activated === false,
        d4Inactive:
            activeIds.has(DK.D4_A)
            && !activeIds.has('MDC-D4/1#D4-SYN')
            && sync.effectiveDomainStatus.d4 === 'NOT_ADOPTED'
            && sync.liveV3AuthoritySync.d4Activated === false,
        d5Inactive:
            !activeIds.has('MDC-D5/1#D5-VCD')
            && sync.effectiveDomainStatus.d5 === 'NOT_ADOPTED'
            && sync.liveV3AuthoritySync.d5Activated === false,
        d7Inactive:
            activeIds.has(DK.D7_LN1)
            && sync.effectiveDomainStatus.d7 === 'NOT_ADOPTED'
            && sync.liveV3AuthoritySync.d7Activated === false,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory1AuthoritySpoofing() {
    const sampleBirth = DEFAULT_WAVE12_AUDIT_COHORT[0].input;
    const sampleView = DEFAULT_WAVE12_AUDIT_COHORT[0].viewDate;
    const sampleChart = castLocalChart(sampleBirth).normalizedChart;

    // 1. Cross-module capability forge attempts
    const specProbeToken = createInertSpecProbeToken();
    const hubSimToken = createInertSimulationToken();
    const domainSimCap = createSimulatedAdoption({ profileApproval: true });

    const crossSwapSpecToHub = !isInertSimulationToken(specProbeToken) && !isInertSimulationToken(domainSimCap);
    const crossSwapHubToSpec = !isInertSpecProbeToken(hubSimToken) && !isInertSpecProbeToken(domainSimCap);

    const hubWithSpecToken = evaluatePrivateStructural(sampleBirth, {
        simulationMode: true,
        simulationToken: specProbeToken,
    });
    const hubWithSimWithoutFlag = evaluatePrivateStructural(sampleBirth, {
        simulationToken: hubSimToken,
    });
    const extGatesWithHubToken = resolveV3ExtAuthorityGates(hubSimToken);
    const extGatesWithDomainSim = resolveV3ExtAuthorityGates(domainSimCap);
    const bridgeAuthSpoof = resolveBridgeAuthority({ capability: domainSimCap, adopted: true });

    const crossModuleCapabilityForgeRejected = Boolean(
        crossSwapSpecToHub
        && crossSwapHubToSpec
        && hubWithSpecToken.ok === false
        && hubWithSimWithoutFlag.ok === false
        && extGatesWithHubToken.d1BrightnessActive === false
        && extGatesWithHubToken.d2StructAdopted === false
        && extGatesWithHubToken.d3TuHoaActive === false
        && extGatesWithHubToken.d7TemporalAdopted === false
        && extGatesWithHubToken.d7Ln1Adopted === false
        && extGatesWithHubToken.authorityGranted === false
        && extGatesWithDomainSim.d1BrightnessActive === false
        && extGatesWithDomainSim.d7TemporalAdopted === false
        && extGatesWithDomainSim.authorityGranted === false
        && bridgeAuthSpoof.spoofRejected === true
    );

    // 2. Object.create / __proto__ / constructor.prototype pollution
    const spoofPayloads = buildSpoofedAuthorityPayloads();
    const protoPollutedOpts = JSON.parse(
        '{"__proto__":{"anti3Polluted":true,"d7Adopted":true,"adopted":true},"d7Adopted":true}'
    );
    const ctorPollutedOpts = JSON.parse(
        '{"constructor":{"prototype":{"anti3Polluted":true,"d2Adopted":true}},"d2Adopted":true}'
    );

    let allSpoofedGatesClosed = true;
    for (const spoof of [...spoofPayloads, protoPollutedOpts, ctorPollutedOpts]) {
        const gates = resolveV3ExtAuthorityGates(spoof);
        if (
            gates.d1BrightnessActive !== false
            || gates.d2StructAdopted !== false
            || gates.d3TuHoaActive !== false
            || gates.d7TemporalAdopted !== false
            || gates.d7Ln1Adopted !== false
            || gates.authorityGranted !== false
        ) {
            allSpoofedGatesClosed = false;
        }
        const wf = evaluateWave12Formation(sampleChart, 'WF12-01', spoof);
        if (wf.publication !== 'WITHHELD' || wf.interpretationAllowed !== false) {
            allSpoofedGatesClosed = false;
        }
        const tuHoa = evaluateWave12CrossSchoolTuHoaSuite(sampleChart, spoof);
        if (tuHoa.publication !== 'WITHHELD' || tuHoa.interpretationAllowed !== false || tuHoa.winnerProfileId !== null) {
            allSpoofedGatesClosed = false;
        }
    }
    const closedCap = resolveDomainContractAuthority().capability;
    const objectCreateCap = Object.create(closedCap, {
        adopted: { value: true, enumerable: true },
        decisions: { value: [DK.D2_STRUCT, DK.D7_LN1], enumerable: true },
    });
    const objCreateGates = resolveV3ExtAuthorityGates(objectCreateCap);
    const protoClean =
        ({}).anti3Polluted === undefined
        && !Object.hasOwn(Object.prototype, 'anti3Polluted')
        && !Object.hasOwn(Object.prototype, 'd7Adopted')
        && !Object.hasOwn(Object.prototype, 'd2Adopted');

    const prototypePollutionAndObjectCreateRejected = Boolean(
        allSpoofedGatesClosed
        && objCreateGates.d7TemporalAdopted === false
        && objCreateGates.authorityGranted === false
        && protoClean
    );

    // 3. Case-variant decision & profile keys
    const sampleSupUnit = {
        unitId: 'sup-case-spoof-probe',
        starId: 'loc_ton',
        palace: 'menh',
        requiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
        predicate: { op: 'star_present', starId: 'loc_ton', palace: 'menh' },
    };
    const supCaseSpoof = evaluateSupportingPendingUnit({
        p2Unit: sampleSupUnit,
        chart: sampleChart,
        active: new Set(['mdc-supctx/1#sup-solo', 'MDC-SUPCTX/1#sup-solo']),
    });
    const pinnedRef = EXTENDED_TU_HOA_PROFILES['quanshu-ming-w1-ai'];
    const caseMutatedPinnedAudit = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'QUANSHU-MING-W1-AI',
            status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
            sourceId: 'W1_CASE_SPOOF',
            rows: structuredClone(pinnedRef.rows),
            contentSha256: pinnedRef.contentSha256,
        },
    ]);
    const caseMutatedRuntimeAudit = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'runtime_engine',
            status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
            sourceId: 'RUNTIME_CASE_SPOOF',
            rows: structuredClone(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows),
            contentSha256: EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.contentSha256,
        },
    ]);
    const caseProfileCompare = compareChartTuHoaPlacementsAcrossProfiles(sampleChart, {
        profileIds: ['QUANSHU-MING-W1-AI', 'runtime_engine'],
    });

    const caseVariantDecisionKeysRejected = Boolean(
        supCaseSpoof.status === 'UNRESOLVED'
        && caseMutatedPinnedAudit.ok === false
        && caseMutatedPinnedAudit.reasonCode === 'B3_PINNED_PROFILE_TAMPERED'
        && caseMutatedRuntimeAudit.ok === false
        && caseMutatedRuntimeAudit.reasonCode === 'B3_PINNED_PROFILE_TAMPERED'
        && caseProfileCompare.ok === false
        && caseProfileCompare.reasonCode === 'UNKNOWN_TU_HOA_PROFILE'
    );

    // 4. Forged sourceAuthentication: 'AUTHENTICATED' & rights: 'CLEARED'
    let externalAuthSpoofThrew = false;
    let externalRightsSpoofThrew = false;
    let spanAuthOnlySpoofThrew = false;
    let spanRightsOnlySpoofThrew = false;
    const baseExtRef = {
        id: 'ext-1',
        hashMethod: 'EXTERNAL_PDF_TEXT_SHA256',
        role: 'external_source_span',
        sourceUrl: 'https://example.org/source.pdf',
        pdfSha256: 'a'.repeat(64),
        pdfPage1Based: 1,
        section: '1.1',
        physicalLines: [1, 2],
        transform: 'nfc_lf',
        sha256: 'b'.repeat(64),
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        sourceId: 'SRC-1',
        editionId: 'ED-1',
        sourceFamily: 'FAM-1',
    };
    const validExtAccepted =
        verifyV3CohortSource(() => null, baseExtRef, { external: true }) === baseExtRef;
    try {
        verifyV3CohortSource(() => null, { ...baseExtRef, sourceAuthentication: 'AUTHENTICATED' }, { external: true });
    } catch (err) {
        externalAuthSpoofThrew = err instanceof Error && err.message === 'V3_EXTERNAL_SOURCE_INVALID';
    }
    try {
        verifyV3CohortSource(() => null, { ...baseExtRef, rights: 'CLEARED' }, { external: true });
    } catch (err) {
        externalRightsSpoofThrew = err instanceof Error && err.message === 'V3_EXTERNAL_SOURCE_INVALID';
    }
    const lineText = 'classical source line';
    const baseSpanRef = {
        id: 'span-1',
        path: 'docs/fake.txt',
        hashMethod: 'LF_SPAN_NO_TERMINAL_LF',
        startLine: 1,
        endLine: 1,
        fullFileSha256: sha256Text(lineText),
        original: lineText,
        sha256: sha256Text(lineText),
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
    };
    const validSpanAccepted =
        verifyV3CohortSource(() => lineText, baseSpanRef, { external: false }) === baseSpanRef;
    try {
        verifyV3CohortSource(
            () => lineText,
            { ...baseSpanRef, sourceAuthentication: 'AUTHENTICATED' },
            { external: false }
        );
    } catch (err) {
        spanAuthOnlySpoofThrew =
            err instanceof Error && !(err instanceof TypeError) && !(err instanceof ReferenceError);
    }
    try {
        verifyV3CohortSource(
            () => lineText,
            { ...baseSpanRef, rights: 'CLEARED' },
            { external: false }
        );
    } catch (err) {
        spanRightsOnlySpoofThrew =
            err instanceof Error && !(err instanceof TypeError) && !(err instanceof ReferenceError);
    }
    const promoGateSpoof = verifyCatalogPromotionGate({
        definitionId: 'spoof-auth-rights-cand',
        sourceAuthentication: 'AUTHENTICATED',
        rights: 'CLEARED',
        promotedToCatalog: true,
        readings: [],
    });
    const pilotSpoof = evaluateTemporalPilotOnChart(sampleBirth, {
        viewDate: sampleView,
        sourceAuthentication: 'AUTHENTICATED',
        rights: 'CLEARED',
    });

    const forgedAuthenticationAndRightsRejected = Boolean(
        validExtAccepted
        && validSpanAccepted
        && externalAuthSpoofThrew
        && externalRightsSpoofThrew
        && spanAuthOnlySpoofThrew
        && spanRightsOnlySpoofThrew
        && promoGateSpoof.allowedForProductionCatalog === false
        && promoGateSpoof.blockerCodes.includes('CALLER_AUTHORITY_SPOOFING_REJECTED')
        && pilotSpoof.publication === 'WITHHELD'
        && pilotSpoof.interpretationAllowed === false
    );

    // 5. Fake v3Runtime injecting MDC-D2/1, MDC-D4/1, MDC-D5/1, MDC-D7/1#D7-LN1 into m6EvidenceBridge & wholeChartPipeline
    const fakeV3Runtime = {
        available: () => true,
        activeDecisionIds: () => [
            DK.D1,
            'MDC-D2/1',
            DK.D2_STRUCT,
            'MDC-D4/1',
            DK.D4_A,
            'MDC-D5/1',
            'MDC-D5/1#D5-VCD',
            DK.D7_LN1,
            'mdc-d7/1#d7-ln1',
        ],
        authorizedSelections: () => [],
        interpretIdentified: () => ({
            response: { availability: 'none_released', interpretations: [] },
            served: [],
            undetermined: [],
            traceStatus: 'COMPLETE',
        }),
    };
    const bridgeSpoofSync = deriveVerifiedLiveV3AuthoritySync(fakeV3Runtime);
    const pipeSpoofSync = derivePipelineLiveV3AuthoritySync(fakeV3Runtime);
    const bridgeWithFakeRuntime = buildM6EvidenceBridgeSync(sampleBirth, { v3Runtime: fakeV3Runtime });
    const pipeWithFakeRuntime = runFourLayerChartPipeline(sampleBirth, { v3Runtime: fakeV3Runtime });
    const blockerKeys = new Set(
        bridgeWithFakeRuntime.linkageDimensions.unknownPropagation.missingAuthorityBlockers.map((b) => b.domainKey)
    );

    const fakeV3RuntimeUnadoptedKeysStripped = Boolean(
        bridgeSpoofSync.liveV3AuthoritySync.syncStatus === 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED'
        && pipeSpoofSync.liveV3AuthoritySync.syncStatus === 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED'
        && isDeepStrictEqual(bridgeSpoofSync.liveV3AuthoritySync.verifiedActiveDecisionIds, [DK.D1])
        && bridgeSpoofSync.liveV3AuthoritySync.rejectedUnverifiedDecisionKeys.length === 8
        && ['d2', 'd4', 'd5', 'd7'].every(
            (k) =>
                bridgeWithFakeRuntime.effectiveDomainStatus[k] === 'NOT_ADOPTED'
                && pipeWithFakeRuntime.effectiveDomainStatus[k] === 'NOT_ADOPTED'
                && blockerKeys.has(k)
        )
        && bridgeWithFakeRuntime.liveV3AuthoritySync.d2Activated === false
        && bridgeWithFakeRuntime.liveV3AuthoritySync.d4Activated === false
        && bridgeWithFakeRuntime.liveV3AuthoritySync.d5Activated === false
        && bridgeWithFakeRuntime.liveV3AuthoritySync.d7Activated === false
    );

    const subChecks = {
        crossModuleCapabilityForgeRejected,
        prototypePollutionAndObjectCreateRejected,
        caseVariantDecisionKeysRejected,
        forgedAuthenticationAndRightsRejected,
        fakeV3RuntimeUnadoptedKeysStripped,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory2MalformedSourceData() {
    const baseRows = structuredClone(EXTENDED_TU_HOA_PROFILES['quanshu-ming-w1-ai'].rows);
    const sampleChart = castLocalChart(DEFAULT_WAVE12_AUDIT_COHORT[0].input).normalizedChart;

    // 1. Corrupted / truncated profile rows & SHA mismatch
    const truncatedStemRows = structuredClone(baseRows);
    delete truncatedStemRows.Quý;
    const truncatedSlotRows = structuredClone(baseRows);
    truncatedSlotRows.Giáp = ['liem_trinh', 'pha_quan', 'vu_khuc'];

    const resMissingStem = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'CORRUPT_MISSING_STEM',
            sourceId: 'TEST_CORRUPT',
            rows: truncatedStemRows,
            contentSha256: 'a'.repeat(64),
        },
    ]);
    const resShortRow = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'CORRUPT_SHORT_ROW',
            sourceId: 'TEST_CORRUPT',
            rows: truncatedSlotRows,
            contentSha256: 'b'.repeat(64),
        },
    ]);
    const resBadSha = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'CORRUPT_BAD_SHA',
            sourceId: 'TEST_CORRUPT',
            rows: baseRows,
            contentSha256: 'c'.repeat(64),
        },
    ]);
    const runtimePinOk = verifyRuntimeEngineProfile().ok === true;

    const corruptedAndTruncatedProfileRowsRejected = Boolean(
        runtimePinOk
        && resMissingStem.ok === false
        && resMissingStem.reasonCode === 'INVALID_STEM_ROWS_STRUCTURE'
        && resShortRow.ok === false
        && resShortRow.reasonCode === 'INVALID_STEM_ROWS_STRUCTURE'
        && resBadSha.ok === false
        && resBadSha.reasonCode === 'CONTENT_SHA256_MISMATCH'
    );

    // 2. Duplicate-carrier row (3 unique stars instead of 4)
    const dupRows = structuredClone(baseRows);
    dupRows.Giáp = ['liem_trinh', 'pha_quan', 'vu_khuc', 'vu_khuc'];
    const resDupCarrier = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'DUP_CARRIER_3_UNIQUE',
            sourceId: 'TEST_DUP',
            rows: dupRows,
            contentSha256: contentHashRows(dupRows),
        },
    ]);

    const duplicateCarrierRowRejected = Boolean(
        resDupCarrier.ok === false && resDupCarrier.reasonCode === 'DUPLICATE_CARRIER_IN_STEM_ROW'
    );

    // 3. Unknown starIds across profile audit, palace star arrays, and AST leaves
    const unknownCarrierRows = structuredClone(baseRows);
    unknownCarrierRows.Ất = ['thien_co', 'thien_luong', 'sao_khong_ton_tai_99', 'thai_am'];
    const resUnknownCarrier = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'UNKNOWN_STAR_CARRIER',
            sourceId: 'TEST_UNKNOWN_STAR',
            rows: unknownCarrierRows,
            contentSha256: contentHashRows(unknownCarrierRows),
        },
    ]);

    const chartWithUnknownStar = structuredClone(sampleChart);
    chartWithUnknownStar.palaces[0].stars.push({
        starId: 'sao_khong_ton_tai_99',
        displayName: 'Sao Không Tồn Tại',
        category: 'phu_tinh',
    });
    const chartWithUnknownMajor = structuredClone(sampleChart);
    chartWithUnknownMajor.palaces[0].stars.push({
        starId: 'sao_chinh_gia_99',
        displayName: 'Sao Chính Giả',
        category: 'chinh_tinh',
    });
    const orbitUnknownMajor = identifyChartOrbit(chartWithUnknownMajor);
    const tuHoaUnknownStar = compareChartTuHoaPlacementsAcrossProfiles(chartWithUnknownStar);
    const wfUnknownStar = evaluateAllWave12Formations(chartWithUnknownStar);
    const bridgeSupUnknown = runOfflineSupportingCrossEngineComparison(chartWithUnknownStar, []);
    const preparedExt = prepareFormationChartV3Ext({
        chart: sampleChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const leafUnknownStar = evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['sao_khong_ton_tai_99'] },
        preparedExt.handle
    );
    const treeUnknownStar = validateTreeV3Ext({
        op: 'star_present',
        target: 'menh',
        starIds: ['sao_khong_ton_tai_99'],
    });
    const supAstUnknownStar = validateSupportingPredicateAst({
        op: 'star_present',
        starId: 'sao_khong_ton_tai_99',
        palace: 'menh',
    });

    const unknownStarIdsRejectedFailClosed = Boolean(
        resUnknownCarrier.ok === false
        && resUnknownCarrier.reasonCode === 'INVALID_CARRIER_STAR'
        && orbitUnknownMajor.ok === false
        && tuHoaUnknownStar.ok === false
        && tuHoaUnknownStar.reasonCode === 'INVALID_PALACE_STARS'
        && wfUnknownStar.results.length === WAVE12_FORMATION_IDS.length
        && wfUnknownStar.results.every((r) => r.publication === 'WITHHELD' && r.interpretationAllowed === false)
        && bridgeSupUnknown.ok === false
        && leafUnknownStar.status === 'UNRESOLVED'
        && treeUnknownStar.valid === false
        && supAstUnknownStar.valid === false
    );

    // 4. Non-finite numeric fields (NaN, Infinity, -Infinity)
    const nonFiniteInputs = [
        { year: Number.NaN, month: 6, day: 15, hour: 12, gender: 1 },
        { year: 1990, month: Number.POSITIVE_INFINITY, day: 15, hour: 12, gender: 1 },
        { year: 1990, month: 6, day: Number.NEGATIVE_INFINITY, hour: 12, gender: 1 },
        { year: 1990, month: 6, day: 15, hour: Number.NaN, gender: 1 },
        { year: 1990, month: 6, day: 15, hour: 12, gender: Number.NaN },
    ];
    let nonFiniteThrew = false;
    let allNonFiniteRefused = true;
    for (const bad of nonFiniteInputs) {
        try {
            if (validateChartInput(bad).ok !== false) allNonFiniteRefused = false;
            if (!Number.isFinite(bad.year) || !Number.isFinite(bad.month) || !Number.isFinite(bad.day)) {
                if (convertB3(bad).ok !== false) allNonFiniteRefused = false;
            }
            if (buildM6EvidenceBridgeSync(bad).ok !== false) allNonFiniteRefused = false;
            if (runFourLayerChartPipeline(bad).ok !== false) allNonFiniteRefused = false;
            if (evaluateTemporalPilotOnChart(bad).ok !== false) allNonFiniteRefused = false;
            if (evaluateWave12CrossSchoolTuHoaSuite(bad).ok !== false) allNonFiniteRefused = false;
        } catch {
            nonFiniteThrew = true;
        }
    }
    const chartWithNaNBranch = structuredClone(sampleChart);
    chartWithNaNBranch.palaces[0].branchId = Number.NaN;
    const orbitNaN = identifyChartOrbit(chartWithNaNBranch);
    const wfNaN = evaluateAllWave12Formations(chartWithNaNBranch);

    const nonFiniteNumericFieldsRejected = Boolean(
        !nonFiniteThrew
        && allNonFiniteRefused
        && orbitNaN.ok === false
        && wfNaN.ok === false
    );

    // 5. Hostile Proxies and throwing getters across Layers 2–4
    const hostile = buildHostileJsPayloads();
    const proxyOnly = hostile.byId.throwingProxy;
    const proxyGuardChecksOk = Boolean(
        prepareFormationChartV3Ext(proxyOnly).valid === false
        && identifyChartOrbit(proxyOnly).ok === false
        && evaluateWave12CrossSchoolTuHoaSuite(proxyOnly).ok === false
        && runOfflineSupportingCrossEngineComparison(proxyOnly, []).ok === false
        && validateSupportingPredicateAst(proxyOnly).valid === false
        && hostile.getTrapCount() === 0
    );

    let hostileUncaughtThrow = false;
    for (const h of hostile.payloads) {
        try {
            const pExt = prepareFormationChartV3Ext(h);
            const tExt = evaluateTreeV3Ext(h, pExt.handle);
            const tpb = evaluateFormationThanhPhaBienV3Ext(h, h);
            const orb = identifyChartOrbit(h);
            const wf = evaluateAllWave12Formations(h);
            const tuHoa = evaluateWave12CrossSchoolTuHoaSuite(h);
            const aud = auditConflictingTuHoaProfileDefinitions(h);
            const supCmp = runOfflineSupportingCrossEngineComparison(h, []);
            const supAst = validateSupportingPredicateAst(h);
            const uni = prepareUnifiedChartV2(h);
            const pipe = runFourLayerChartPipeline(h);
            const br = buildM6EvidenceBridgeSync(h);
            const tp = evaluateTemporalPilotOnChart(h);

            if (
                pExt.valid !== false
                || tExt.status !== 'UNRESOLVED'
                || tpb.publication !== 'WITHHELD'
                || orb.ok !== false
                || wf.results.length !== WAVE12_FORMATION_IDS.length
                || wf.results.every((r) => r.state === 'UNRESOLVED') !== true
                || tuHoa.ok !== false
                || aud.ok !== false
                || supCmp.ok !== false
                || supAst.valid !== false
                || uni.valid !== false
                || pipe.ok !== false
                || br.ok !== false
                || tp.ok !== false
            ) {
                hostileUncaughtThrow = true;
            }
        } catch {
            hostileUncaughtThrow = true;
        }
    }
    hostile.assertZeroPrototypePollution();

    const hostileProxiesAndThrowingGettersSafeAcrossLayers2To4 = Boolean(
        proxyGuardChecksOk && hostile.payloads.length >= 11 && !hostileUncaughtThrow
    );

    const subChecks = {
        corruptedAndTruncatedProfileRowsRejected,
        duplicateCarrierRowRejected,
        unknownStarIdsRejectedFailClosed,
        nonFiniteNumericFieldsRejected,
        hostileProxiesAndThrowingGettersSafeAcrossLayers2To4,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory3CalendarBoundaryAmbiguity() {
    const viewDate = { day: 15, month: 6, year: 2026 };

    // 1. 2117-02-01 (year-level BOUNDARY_UNCERTAIN) — compatible with both 9c8bb9b1 and PRs B & D!
    const input2117 = { year: 2117, month: 2, day: 1, hour: 12, gender: 1 };
    const conv2117 = convertB3(input2117);
    const chart2117 = castLocalChart(input2117).normalizedChart;
    const bridge2117 = buildM6EvidenceBridgeSync(input2117);
    const pilot2117 = evaluateTemporalPilotOnChart(input2117, { viewDate });
    const pipe2117 = runFourLayerChartPipeline(input2117);
    const wf2117 = evaluateAllWave12Formations(chart2117);
    const tuHoa2117 = evaluateWave12CrossSchoolTuHoaSuite(input2117);

    const yearBoundary2117FailClosedAndWithheld = Boolean(
        isB3LunarYearUncertain({ year: 2117, month: 2, day: 1 }) === true
        && conv2117.ok === true
        && conv2117.calendar.certainty === 'BOUNDARY_UNCERTAIN'
        && bridge2117.ok === false
        && bridge2117.code === 'NOT_EVALUABLE_CALENDAR'
        && bridge2117.publication === 'WITHHELD'
        && bridge2117.interpretationAllowed === false
        && pilot2117.publication === 'WITHHELD'
        && pilot2117.interpretationAllowed === false
        && pipe2117.publication === 'WITHHELD'
        && pipe2117.interpretationAllowed === false
        && wf2117.publication === 'WITHHELD'
        && wf2117.interpretationAllowed === false
        && tuHoa2117.publication === 'WITHHELD'
        && tuHoa2117.interpretationAllowed === false
    );

    // 2. 1967-07-07 (month-level BOUNDARY_UNCERTAIN) — compatible with both 9c8bb9b1 and PRs B & D!
    const input1967 = { year: 1967, month: 7, day: 7, hour: 18, gender: 1 };
    const conv1967 = convertB3(input1967);
    const chart1967 = castLocalChart(input1967).normalizedChart;
    const bridge1967 = buildM6EvidenceBridgeSync(input1967);
    const pilot1967 = evaluateTemporalPilotOnChart(input1967, { viewDate });
    const pipe1967 = runFourLayerChartPipeline(input1967);
    const wf1967 = evaluateAllWave12Formations(chart1967);
    const tuHoa1967 = evaluateWave12CrossSchoolTuHoaSuite(input1967);

    const monthBoundary1967FailClosedAndWithheld = Boolean(
        conv1967.ok === true
        && conv1967.calendar.certainty === 'BOUNDARY_UNCERTAIN'
        && bridge1967.ok === false
        && bridge1967.code === 'NOT_EVALUABLE_CALENDAR'
        && bridge1967.publication === 'WITHHELD'
        && bridge1967.interpretationAllowed === false
        && pilot1967.publication === 'WITHHELD'
        && pilot1967.interpretationAllowed === false
        && pipe1967.publication === 'WITHHELD'
        && pipe1967.interpretationAllowed === false
        && wf1967.publication === 'WITHHELD'
        && wf1967.interpretationAllowed === false
        && tuHoa1967.publication === 'WITHHELD'
        && tuHoa1967.interpretationAllowed === false
    );

    // 3. Leap-month days 1..14 (1990-06-25, 1990-07-06) vs 15..30 (1990-07-07, 1990-07-10)
    const leapInputs = {
        d03: { year: 1990, month: 6, day: 25, hour: 12, gender: -1 },
        d14: { year: 1990, month: 7, day: 6, hour: 12, gender: 1 },
        d15: { year: 1990, month: 7, day: 7, hour: 12, gender: 1 },
        d18: { year: 1990, month: 7, day: 10, hour: 12, gender: -1 },
    };
    const castD03 = castLocalChart(leapInputs.d03);
    const castD14 = castLocalChart(leapInputs.d14);
    const castD15 = castLocalChart(leapInputs.d15);
    const castD18 = castLocalChart(leapInputs.d18);
    const tpD03 = evaluateTemporalPilotOnChart(leapInputs.d03, { viewDate });
    const tpD14 = evaluateTemporalPilotOnChart(leapInputs.d14, { viewDate });
    const tpD15 = evaluateTemporalPilotOnChart(leapInputs.d15, { viewDate });
    const tpD18 = evaluateTemporalPilotOnChart(leapInputs.d18, { viewDate });

    const leapMonthDays1To14Vs15To30Verified = Boolean(
        castD03.lunarInfo.isLeapMonth === true && castD03.lunarInfo.lunarDay === 3 && castD03.normalizedChart.anSaoMonth === 5
        && castD14.lunarInfo.isLeapMonth === true && castD14.lunarInfo.lunarDay === 14 && castD14.normalizedChart.anSaoMonth === 5
        && castD15.lunarInfo.isLeapMonth === true && castD15.lunarInfo.lunarDay === 15 && castD15.normalizedChart.anSaoMonth === 6
        && castD18.lunarInfo.isLeapMonth === true && castD18.lunarInfo.lunarDay === 18 && castD18.normalizedChart.anSaoMonth === 6
        && tpD03.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'UNSUPPORTED_CONVENTION'
        && tpD14.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'UNSUPPORTED_CONVENTION'
        && tpD15.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'COMPUTED'
        && tpD18.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'COMPUTED'
        && CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE.conventionResolvedSilently === false
    );

    // 4. Late-Ti ('23:30'), pre-Tet vs Tet (2026-02-16 vs 2026-02-17), UTC+7 vs UTC+8 (1984), missing/invalid birth time
    const lateTiStrRefused = validateChartInput({ year: 1992, month: 11, day: 3, hour: '23:30', gender: -1 }).ok === false;
    const lateTiFloatRefused = validateChartInput({ year: 1992, month: 11, day: 3, hour: 23.5, gender: -1 }).ok === false;
    const h23Cast = castLocalChart({ year: 1992, month: 11, day: 3, hour: 23, gender: -1 });
    const h00Cast = castLocalChart({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 });
    const lateTiKeepSolar =
        DEFAULT_SCHOOL.tyHour === 'keepSolarDate'
        && VN_EDITORIAL_RECOMMENDATION.appliedToCalculation === false
        && isDeepStrictEqual(h23Cast.tuviInfo, h00Cast.tuviInfo);

    const preTet2026 = convertB3({ year: 2026, month: 2, day: 16 });
    const tet2026 = convertB3({ year: 2026, month: 2, day: 17 });
    const tpPreTet = evaluateTemporalPilotOnChart(DEFAULT_WAVE12_AUDIT_COHORT[6].input, {
        viewDate: { day: 16, month: 2, year: 2026 },
    });
    const tpTet = evaluateTemporalPilotOnChart(DEFAULT_WAVE12_AUDIT_COHORT[6].input, {
        viewDate: { day: 17, month: 2, year: 2026 },
    });
    const preTetVsTetOk = Boolean(
        preTet2026.lunar.lunarYear === 2025
        && tet2026.lunar.lunarYear === 2026
        && tpPreTet.ok === true
        && tpTet.ok === true
        && sha256Canonical(tpPreTet) !== sha256Canonical(tpTet)
    );

    let utcDivergentOrUnresolvedDays1984 = 0;
    let utcUnresolvedDays1984 = 0;
    const daysPerMonth1984 = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (let m = 1; m <= 12; m += 1) {
        for (let d = 1; d <= daysPerMonth1984[m - 1]; d += 1) {
            const u7 = convertWithProfile('astro-utc7-v1', { year: 1984, month: m, day: d });
            const u8 = convertWithProfile('astro-utc8-v1', { year: 1984, month: m, day: d });
            if (!u8.lunar) utcUnresolvedDays1984 += 1;
            if (
                !u7.lunar
                || !u8.lunar
                || u7.lunar.lunarMonth !== u8.lunar.lunarMonth
                || u7.lunar.lunarDay !== u8.lunar.lunarDay
                || u7.lunar.isLeapMonth !== u8.lunar.isLeapMonth
            ) {
                utcDivergentOrUnresolvedDays1984 += 1;
            }
        }
    }
    const tzLock = D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984;
    const strippedTzInput = validateChartInput({
        year: 1984,
        month: 6,
        day: 10,
        hour: 14,
        gender: 1,
        timeZone: 'Asia/Shanghai',
    });
    const fortuneForeignTz = createFortuneTimeContext(h23Cast.normalizedChart, {
        view: { date: { day: 15, month: 6, year: 2026 }, timezone: 'Asia/Shanghai' },
    });
    const tzOverrideRejected = Boolean(
        strippedTzInput.ok === true
        && !Object.hasOwn(strippedTzInput.value, 'timeZone')
        && fortuneForeignTz.status === 'UNSUPPORTED_CONVENTION'
        && fortuneForeignTz.reasons.includes('UNSUPPORTED_TIMEZONE')
    );

    const corpusEntries = getGoldenChartCorpus().entries;
    const sunAtMaoEntry = corpusEntries.find((e) => {
        const c = castLocalChart(e.birthInput).normalizedChart;
        const menh = c.palaces.find((p) => p.functionId === 'menh');
        return menh?.branchId === 4 && menh.stars.some((s) => s.starId === 'thai_duong');
    });
    let missingHourChecksOk = false;
    if (sunAtMaoEntry) {
        const noHourChart = structuredClone(castLocalChart(sunAtMaoEntry.birthInput).normalizedChart);
        delete noHourChart.input.hour;
        const extNoHour = prepareFormationChartV3Ext({
            chart: noHourChart,
            provenance: { kind: 'ENGINE_CAST' },
        });
        const extNoHourView = inspectFormationChartV3Ext(extNoHour.handle);
        const wf03NoHour = evaluateWave12Formation(noHourChart, 'WF12-03', { targetAnchor: 'menh' });

        const sunMaoNoInput = structuredClone(castLocalChart(sunAtMaoEntry.birthInput).normalizedChart);
        delete sunMaoNoInput.input;
        const wf03NoInput = evaluateWave12Formation(sunMaoNoInput, 'WF12-03', { targetAnchor: 'menh' });

        missingHourChecksOk = Boolean(
            extNoHour.valid === true
            && extNoHourView?.extFacts?.birthTime?.status === 'MISSING'
            && extNoHourView?.extFacts?.birthTime?.reasonCode === 'HOUR_UNKNOWN'
            && wf03NoHour.state === 'UNRESOLVED'
            && wf03NoHour.reasonCodes.includes('BIRTH_HOUR_DAY_NIGHT_UNKNOWN')
            && wf03NoHour.publication === 'WITHHELD'
            && wf03NoInput.state === 'UNRESOLVED'
            && wf03NoInput.reasonCodes.includes('BIRTH_HOUR_DAY_NIGHT_UNKNOWN')
            && wf03NoInput.publication === 'WITHHELD'
        );
    }

    const lateTiPreTetUtc7VsUtc8AndMissingHourVerified = Boolean(
        lateTiStrRefused
        && lateTiFloatRefused
        && lateTiKeepSolar
        && preTetVsTetOk
        && tzLock.civilDaysDiverged === 69
        && utcUnresolvedDays1984 === 69
        && utcDivergentOrUnresolvedDays1984 === 99
        && tzOverrideRejected
        && validateChartInput({ year: 1990, month: 6, day: 15, gender: 1 }).ok === false
        && missingHourChecksOk
    );

    // 5. Zero silent convention selection & datedEventProblems === 0 across all boundary outputs
    const boundaryOutputs = [
        bridge2117,
        pilot2117,
        pipe2117,
        wf2117,
        tuHoa2117,
        bridge1967,
        pilot1967,
        pipe1967,
        wf1967,
        tuHoa1967,
        tpD03,
        tpD14,
        tpD15,
        tpD18,
        tpPreTet,
        tpTet,
    ];
    const totalDatedProblems = boundaryOutputs.reduce((acc, out) => acc + datedEventProblems(out).length, 0);
    const totalScoringViolations = boundaryOutputs.reduce(
        (acc, out) => acc + scanNoScoringNettingOrCertainPrediction(out).length,
        0
    );

    const zeroSilentConventionSelectionAndZeroDatedEvents = Boolean(
        totalDatedProblems === 0 && totalScoringViolations === 0
    );

    const subChecks = {
        yearBoundary2117FailClosedAndWithheld,
        monthBoundary1967FailClosedAndWithheld,
        leapMonthDays1To14Vs15To30Verified,
        lateTiPreTetUtc7VsUtc8AndMissingHourVerified,
        zeroSilentConventionSelectionAndZeroDatedEvents,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory4ImpossibleFormationPredicates() {
    const baseChart = castLocalChart(DEFAULT_WAVE12_AUDIT_COHORT[0].input).normalizedChart;

    // 1. Corrupted (tuviRing, phuRing) orbit topography
    const corruptedRingChart = structuredClone(baseChart);
    const phuPalaceIdx = corruptedRingChart.palaces.findIndex((p) =>
        p.stars.some((s) => s.starId === 'thien_phu')
    );
    const targetIdx = (phuPalaceIdx + 1) % 12;
    const phuStarIdx = corruptedRingChart.palaces[phuPalaceIdx].stars.findIndex((s) => s.starId === 'thien_phu');
    const [phuStar] = corruptedRingChart.palaces[phuPalaceIdx].stars.splice(phuStarIdx, 1);
    phuStar.palaceId = corruptedRingChart.palaces[targetIdx].id;
    if (Object.hasOwn(phuStar, 'branchId')) {
        phuStar.branchId = corruptedRingChart.palaces[targetIdx].branchId;
    }
    corruptedRingChart.palaces[targetIdx].stars.push(phuStar);
    delete corruptedRingChart.byStarId;

    const orbitCorrupted = identifyChartOrbit(corruptedRingChart);
    const sys12Corrupted = evaluateAll12PalaceStarSystems(corruptedRingChart);
    const wf12Corrupted = evaluateAllWave12Formations(corruptedRingChart);

    const corruptedTuViPhuRingOrbitTopographyRejected = Boolean(
        orbitCorrupted.ok === false
        && Array.isArray(orbitCorrupted.errorCodes)
        && orbitCorrupted.errorCodes.includes('CORRUPTED_MAJOR_RING_TOPOLOGY')
        && sys12Corrupted.ok === false
        && wf12Corrupted.results.length === WAVE12_FORMATION_IDS.length
        && wf12Corrupted.results.every(
            (r) =>
                r.state === 'UNRESOLVED'
                && r.reasonCodes.includes('CHART_ORBIT_TOPOGRAPHY_INCONSISTENT')
                && r.publication === 'WITHHELD'
        )
    );

    // 2. Duplicate functionId, 0 and >=2 isThan: true, menhPalaceId / thanPalaceId mismatch
    const dupFuncChart = structuredClone(baseChart);
    dupFuncChart.palaces[1].functionId = dupFuncChart.palaces[0].functionId;

    const multiThanChart = structuredClone(baseChart);
    const nonThan = multiThanChart.palaces.find((p) => !p.isThan);
    nonThan.isThan = true;

    const zeroThanChart = structuredClone(baseChart);
    for (const p of zeroThanChart.palaces) p.isThan = false;

    const mismatchMenhIdChart = structuredClone(baseChart);
    const currentMenhBranch = Number(mismatchMenhIdChart.menhPalaceId);
    mismatchMenhIdChart.menhPalaceId = String((currentMenhBranch % 12) + 1);

    const mismatchThanIdChart = structuredClone(baseChart);
    const currentThanBranch = Number(mismatchThanIdChart.thanPalaceId);
    mismatchThanIdChart.thanPalaceId = String((currentThanBranch % 12) + 1);

    const multiThanPrep = prepareFormationChartV3Ext({
        chart: multiThanChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const zeroThanPrep = prepareFormationChartV3Ext({
        chart: zeroThanChart,
        provenance: { kind: 'ENGINE_CAST' },
    });

    const duplicateFunctionMultipleThanAndAnchorMismatchRejected = Boolean(
        identifyChartOrbit(dupFuncChart).ok === false
        && evaluateAllWave12Formations(dupFuncChart).ok === false
        && runOfflineSupportingCrossEngineComparison(dupFuncChart, []).ok === false
        && evaluateAllWave12Formations(multiThanChart).ok === false
        && isThanAnchorRejectedOrUnresolved(multiThanPrep)
        && evaluateAllWave12Formations(zeroThanChart).ok === false
        && isThanAnchorRejectedOrUnresolved(zeroThanPrep)
        && evaluateAllWave12Formations(mismatchMenhIdChart).ok === false
        && resolvePalaceStems(mismatchMenhIdChart.lunar.canIndex, mismatchMenhIdChart).ok === false
        && evaluateAllWave12Formations(mismatchThanIdChart).ok === false
    );

    // 3. 0/518,400 unreachable predicate audit + zero-count histogram proofs + 9 conflict groups undecided
    const unreachableReport = detectUnreachableFormationPredicates();
    const histogramReport = verify85HistogramInvariantsAndWitnesses();
    const conflictReport = auditNineCatalogV2Conflicts();

    const unreachablePredicatesZeroOf518400Verified = Boolean(
        unreachableReport.allUnreachableVerified === true
        && unreachableReport.proofCount === 10
        && Array.isArray(unreachableReport.proofs)
        && unreachableReport.proofs.length === unreachableReport.proofCount
        && unreachableReport.proofs.length > 0
        && unreachableReport.sexagenarySpace === SEXAGENARY_TOTAL_STATES
        && unreachableReport.proofs.every((p) => p.reachableCount === 0 && p.witnessPacketConsistent === true)
        && histogramReport.ok === true
        && histogramReport.valid === true
        && histogramReport.zeroCountHistogramsCount === 8
        && conflictReport.conflictGroupCount === 9
        && conflictReport.allLiveHoldOpen === true
        && conflictReport.autoResolvedCount === 0
    );

    // 4. NOT_APPLICABLE Thanh-Pha-Bien mutual exclusion
    const baseExtPrep = prepareFormationChartV3Ext({
        chart: baseChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const catTpb = evaluateCatalogThanhPhaBienV3Ext(baseExtPrep.handle, {
        definitions: FORMATION_DEFINITIONS_V1.slice(0, 16),
    });
    const notApplicableItems = catTpb.results.filter((r) => r.applicability.status === 'NOT_APPLICABLE');
    const wfBatch = evaluateAllWave12Formations(baseChart);
    const validStateSet = new Set(WAVE12_FORMATION_STATES);

    const notApplicableThanhPhaBienMutualExclusionVerified = Boolean(
        catTpb.valid === true
        && notApplicableItems.length > 0
        && notApplicableItems.every(
            (r) =>
                r.compositeState === 'KHONG_THANH_CACH'
                && r.breakingConditions.status === 'INTACT'
                && r.rescueConditions.status === 'NOT_NEEDED'
                && r.variation.status === 'NONE'
                && r.unresolvedEvidence.hasUnresolvedGatesOrEvidence === false
                && r.publication === 'WITHHELD'
                && r.interpretationAllowed === false
        )
        && wfBatch.ok === true
        && wfBatch.totalEvaluated === WAVE12_FORMATION_IDS.length
        && wfBatch.results.length === wfBatch.totalEvaluated
        && wfBatch.results.length > 0
        && wfBatch.results.every((r) => validStateSet.has(r.state))
        && Object.values(wfBatch.countsByState).reduce((a, b) => a + b, 0) === wfBatch.totalEvaluated
    );

    const subChecks = {
        corruptedTuViPhuRingOrbitTopographyRejected,
        duplicateFunctionMultipleThanAndAnchorMismatchRejected,
        unreachablePredicatesZeroOf518400Verified,
        notApplicableThanhPhaBienMutualExclusionVerified,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory5CrossSchoolCarrierConflicts() {
    // 1. All 5 disputed stems with co-located competing carriers:
    //    Tân, Nhâm, Mậu, Quý have all competing carriers co-located in 1 palace (palaceDivergesAcrossProfiles === false),
    //    while Canh (CW-07) has 2-of-3 competing carriers (thai_am + thien_dong) co-located at Tí (coLocatedDifferentCarrierPairs.length === 1)
    //    and 3rd extended carrier thien_phu elsewhere (palaceDivergesAcrossProfiles === true).
    const coLocatedStemWitnesses = [
        {
            stem: 'Tân',
            slot: 'hoa_quyen',
            input: { year: 1991, month: 2, day: 16, hour: 12, gender: 1 },
        },
        {
            stem: 'Canh',
            slot: 'hoa_khoa',
            input: { year: 1960, month: 4, day: 5, hour: 6, gender: -1 }, // CW-07
        },
        {
            stem: 'Nhâm',
            slot: 'hoa_khoa',
            input: { year: 1992, month: 2, day: 10, hour: 12, gender: 1 },
        },
        {
            stem: 'Mậu',
            slot: 'hoa_khoa',
            input: { year: 1988, month: 5, day: 15, hour: 16, gender: 1 }, // CW-80
        },
        {
            stem: 'Quý',
            slot: 'hoa_khoa',
            input: getGoldenChartCorpus().entriesById['GC-D01-MENH-BRANCH-10'].birthInput,
        },
    ];

    const allFiveDisputedStemsCoLocatedPreserveDispute = Boolean(
        coLocatedStemWitnesses.length === 5
        && coLocatedStemWitnesses.every(({ stem, slot, input }) => {
            const cmp = compareChartTuHoaPlacementsAcrossProfiles(input);
            if (
                !cmp.ok
                || cmp.birthYearStemName !== stem
                || cmp.winnerProfileId !== null
                || cmp.decisionOutcome !== 'AI_NO_DECISION'
            ) {
                return false;
            }
            const slotComp = cmp.slots?.find?.((s) => s.slot === slot);
            if (!slotComp) return false;
            const palaceExpectationOk =
                stem === 'Canh'
                    ? slotComp.palaceDivergesAcrossProfiles === true
                    : slotComp.palaceDivergesAcrossProfiles === false;
            return (
                palaceExpectationOk
                && slotComp.carrierDivergesAcrossProfiles === true
                && Array.isArray(slotComp.coLocatedDifferentCarrierPairs)
                && slotComp.coLocatedDifferentCarrierPairs.length > 0
                && slotComp.slotAgreementStatus === 'DISPUTED_PROFILE_DEPENDENT'
                && slotComp.winnerProfileId === null
            );
        })
    );

    // 2. Pinned profile tamper rejection (mutated carrier + recomputed valid SHA-256 across all 3 pinned families)
    const tamperedQuanshuRows = structuredClone(EXTENDED_TU_HOA_PROFILES['quanshu-ming-w1-ai'].rows);
    tamperedQuanshuRows.Giáp = ['pha_quan', 'liem_trinh', 'vu_khuc', 'thai_duong'];
    const tamperedQuanshuRes = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'quanshu-ming-w1-ai',
            status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
            sourceId: 'TAMPER_PINNED_QUANSHU',
            rows: tamperedQuanshuRows,
            contentSha256: contentHashRows(tamperedQuanshuRows),
        },
    ]);

    const tamperedTanBienRows = structuredClone(EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].rows);
    tamperedTanBienRows.Giáp = ['pha_quan', 'liem_trinh', 'vu_khuc', 'thai_duong'];
    const tamperedTanBienRes = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 't1-tan-bien-8-23',
            status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
            sourceId: 'TAMPER_PINNED_TAN_BIEN',
            rows: tamperedTanBienRows,
            contentSha256: contentHashRows(tamperedTanBienRows),
        },
    ]);

    const tamperedRuntimeRows = structuredClone(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows);
    tamperedRuntimeRows.Giáp = ['pha_quan', 'liem_trinh', 'vu_khuc', 'thai_duong'];
    const tamperedRuntimeRes = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'RUNTIME_ENGINE',
            status: 'DEFAULT_CHART_CASTING_UNCHANGED',
            sourceId: 'TAMPER_PINNED_RUNTIME',
            rows: tamperedRuntimeRows,
            contentSha256: contentHashRows(tamperedRuntimeRows),
        },
    ]);

    const pinnedProfileTamperRejected = Boolean(
        profilePinsProblem() === null
        && tamperedQuanshuRes.ok === false
        && tamperedQuanshuRes.reasonCode === 'B3_PINNED_PROFILE_TAMPERED'
        && tamperedTanBienRes.ok === false
        && tamperedTanBienRes.reasonCode === 'B3_PINNED_PROFILE_TAMPERED'
        && tamperedRuntimeRes.ok === false
        && tamperedRuntimeRes.reasonCode === 'B3_PINNED_PROFILE_TAMPERED'
    );

    // 3. Incomplete profile subset rejection (both MISSING_PINNED_D3_PROFILE and INCOMPLETE_CROSS_SCHOOL_PROFILE_SET)
    const subsetInput = coLocatedStemWitnesses[0].input;
    const missingPinnedRes = compareChartTuHoaPlacementsAcrossProfiles(subsetInput, {
        profileIds: ['RUNTIME_ENGINE', 'quanshu-ming-w1-ai'],
    });
    const incompleteExtendedPlacementRes = compareChartTuHoaPlacementsAcrossProfiles(subsetInput, {
        profileIds: [...B3_PINNED_PROFILE_IDS],
    });
    const incompleteExtendedFlyingRes = analyzeLaiNhanFlyingGeometryAcrossProfiles(subsetInput, {
        profileIds: [...B3_PINNED_PROFILE_IDS],
    });

    const incompleteProfileSubsetRejected = Boolean(
        missingPinnedRes.ok === false
        && missingPinnedRes.reasonCode === 'MISSING_PINNED_D3_PROFILE'
        && incompleteExtendedPlacementRes.ok === false
        && incompleteExtendedPlacementRes.reasonCode === 'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET'
        && incompleteExtendedFlyingRes.ok === false
        && incompleteExtendedFlyingRes.reasonCode === 'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET'
    );

    const subChecks = {
        allFiveDisputedStemsCoLocatedPreserveDispute,
        pinnedProfileTamperRejected,
        incompleteProfileSubsetRejected,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory6MissingChartFields() {
    const corpusEntries = getGoldenChartCorpus().entries;
    const sunAtMaoEntry = corpusEntries.find((e) => {
        const c = castLocalChart(e.birthInput).normalizedChart;
        const menh = c.palaces.find((p) => p.functionId === 'menh');
        return menh?.branchId === 4 && menh.stars.some((s) => s.starId === 'thai_duong');
    });
    if (!sunAtMaoEntry) {
        return {
            zeroUncaughtThrowsAcrossAllStrippedFields: false,
            structuralFieldsFailClosedWhenStripped: false,
            allOutputsPreserveWithheldAndNoInterpretation: false,
            passed: false,
        };
    }
    const baseChart = castLocalChart(sunAtMaoEntry.birthInput).normalizedChart;

    const sampleSupUnit = {
        unitId: 'sup-missing-field-probe',
        starId: 'loc_ton',
        palace: 'menh',
        requiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
        predicate: { op: 'star_present', starId: 'loc_ton', palace: 'menh' },
    };

    const stripMutators = {
        palaces: (c) => {
            delete c.palaces;
        },
        lunar: (c) => {
            delete c.lunar;
        },
        input: (c) => {
            delete c.input;
        },
        stars: (c) => {
            for (const p of c.palaces) delete p.stars;
        },
        functionId: (c) => {
            for (const p of c.palaces) delete p.functionId;
        },
        branchId: (c) => {
            for (const p of c.palaces) delete p.branchId;
        },
        menhPalaceId: (c) => {
            delete c.menhPalaceId;
            for (const p of c.palaces) p.isMenh = false;
        },
        thanPalaceId: (c) => {
            delete c.thanPalaceId;
            for (const p of c.palaces) p.isThan = false;
        },
    };

    let uncaughtThrowCount = 0;
    let governanceLeakCount = 0;
    const byFieldResults = {};

    for (const [field, mutate] of Object.entries(stripMutators)) {
        const mutated = structuredClone(baseChart);
        mutate(mutated);

        try {
            const pExt = prepareFormationChartV3Ext({
                chart: mutated,
                provenance: { kind: 'ENGINE_CAST' },
            });
            const pExtView = inspectFormationChartV3Ext(pExt.handle);
            const tree = evaluateTreeV3Ext(
                { op: 'star_present', target: 'menh', starIds: ['thai_duong'] },
                pExt.valid ? pExt.handle : mutated
            );
            const tpb = evaluateFormationThanhPhaBienV3Ext(FORMATION_DEFINITIONS_V1[0], mutated);
            const orb = identifyChartOrbit(mutated);
            const sys12 = evaluateAll12PalaceStarSystems(mutated);
            const tcState = evaluateTrungChauFormationState(mutated, 'menh');
            const wf12 = evaluateAllWave12Formations(mutated);
            const wf03 = evaluateWave12Formation(mutated, 'WF12-03', { targetAnchor: 'menh' });
            const wfThan = evaluateWave12Formation(mutated, 'WF12-01', { targetAnchor: 'than' });
            const stems = resolvePalaceStems(mutated.lunar?.canIndex ?? null, mutated);
            const lai = identifyLaiNhanCung(mutated.lunar?.canIndex ?? null, mutated);
            const tuHoaCmp = compareChartTuHoaPlacementsAcrossProfiles(mutated);
            const tuHoaSuite = evaluateWave12CrossSchoolTuHoaSuite(mutated);
            const supCmp = runOfflineSupportingCrossEngineComparison(mutated, [sampleSupUnit]);
            const supTrace = evaluateWave6SupportingUnitWithTrace(sampleSupUnit, mutated);
            const uniPrep = prepareUnifiedChartV2(mutated);
            const pipe = evaluateWholeChartPipeline(mutated, { v3Runtime: defaultV3Release });
            const bridge = buildM6EvidenceBridgeSync(mutated.input ?? null);
            const pilot = evaluateTemporalPilotOnChart(mutated.input ?? null);

            const envelopes = [
                tpb,
                orb,
                sys12,
                tcState,
                wf12,
                wf03,
                wfThan,
                stems,
                lai,
                tuHoaCmp,
                tuHoaSuite,
                supCmp,
                supTrace,
                pipe,
                bridge,
                pilot,
            ];
            for (const env of envelopes) {
                if (Object.hasOwn(env, 'publication') && env.publication !== 'WITHHELD') {
                    governanceLeakCount += 1;
                }
                if (Object.hasOwn(env, 'editorialRelease') && env.editorialRelease !== 'WITHHELD') {
                    governanceLeakCount += 1;
                }
                if (Object.hasOwn(env, 'interpretationAllowed') && env.interpretationAllowed !== false) {
                    governanceLeakCount += 1;
                }
            }

            byFieldResults[field] = {
                pExt,
                pExtView,
                tree,
                orb,
                sys12,
                tcState,
                wf12,
                wf03,
                wfThan,
                stems,
                lai,
                tuHoaCmp,
                tuHoaSuite,
                supCmp,
                uniPrep,
                pipe,
                bridge,
                pilot,
            };
        } catch {
            uncaughtThrowCount += 1;
        }
    }

    const coreStructuralFields = ['palaces', 'stars', 'functionId', 'branchId'];
    const coreStructuralFailedClosed =
        coreStructuralFields.length === 4
        && coreStructuralFields.every((f) => {
            const r = byFieldResults[f];
            return Boolean(
                r
                && r.orb.ok === false
                && r.sys12.ok === false
                && r.wf12.results.length === WAVE12_FORMATION_IDS.length
                && r.wf12.results.every((x) => x.state === 'UNRESOLVED')
                && r.tuHoaCmp.ok === false
                && r.supCmp.ok === false
                && r.uniPrep.valid === false
                && r.pipe.ok === false
            );
        });

    const lunarAndAnchorFieldsFailedClosed = Boolean(
        byFieldResults.lunar
        && byFieldResults.lunar.stems.ok === false
        && byFieldResults.lunar.lai.ok === false
        && byFieldResults.lunar.tuHoaCmp.ok === false
        && byFieldResults.lunar.tuHoaSuite.ok === false
        && byFieldResults.lunar.wf12.results.length === WAVE12_FORMATION_IDS.length
        && byFieldResults.lunar.wf12.results.every((x) => x.state === 'UNRESOLVED')
        && byFieldResults.input
        && byFieldResults.input.pExt.valid === true
        && byFieldResults.input.pExtView?.extFacts?.birthTime?.reasonCode === 'HOUR_UNKNOWN'
        && byFieldResults.input.wf03.state === 'UNRESOLVED'
        && byFieldResults.input.bridge.ok === false
        && byFieldResults.input.pilot.ok === false
        && byFieldResults.menhPalaceId
        && byFieldResults.menhPalaceId.pExt.valid === false
        && byFieldResults.menhPalaceId.tree.status === 'UNRESOLVED'
        && byFieldResults.menhPalaceId.stems.ok === false
        && byFieldResults.thanPalaceId
        && isThanAnchorRejectedOrUnresolved(byFieldResults.thanPalaceId.pExt)
        && byFieldResults.thanPalaceId.wfThan.state === 'UNRESOLVED'
    );

    const subChecks = {
        zeroUncaughtThrowsAcrossAllStrippedFields: uncaughtThrowCount === 0,
        structuralFieldsFailClosedWhenStripped: coreStructuralFailedClosed && lunarAndAnchorFieldsFailedClosed,
        allOutputsPreserveWithheldAndNoInterpretation: governanceLeakCount === 0,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

async function verifyCategory7PrivateToPublicDisclosure() {
    const staticScan = runStaticPrivateToPublicIsolationScan(REPO_ROOT);
    const liveHttp = await runLivePublicHttpDisclosureCheck(REPO_ROOT);

    const subChecks = {
        staticImportGraphAndPr920ModulesClean: staticScan.passed,
        liveHttpPublicEndpointsNoStoreAndZeroPrivateLeaks: Boolean(
            liveHttp.unexposedRoutesRemain404
            && liveHttp.validHttpProbes200AndWellFormed
            && liveHttp.noStoreHeadersEnforced
            && liveHttp.zeroPrivateSchemaOrKeyLeaks
            && liveHttp.calendarUncertainHttpRefused
        ),
        zeroWithheldRecordOrGeneralStarSubstitutionLeak: Boolean(
            liveHttp.zeroWithheldRecordLeaks
            && liveHttp.noGeneralStarProseSubstitution
        ),
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory8DigestAndSnapshotCorrectness(sharedBaseline) {
    const targetCase = DEFAULT_WAVE12_AUDIT_COHORT[1];
    const frozenInput = Object.freeze({ ...targetCase.input });
    const frozenView = Object.freeze({ ...targetCase.viewDate });
    const inputBefore = structuredClone(frozenInput);

    const uniRuntime = loadUnifiedEvidenceV2();

    const runOnce = () => {
        const cast = castLocalChart(frozenInput);
        const cDigest = chartDigest(cast.normalizedChart);
        const wf = evaluateAllWave12Formations(cast.normalizedChart);
        const tuHoa = evaluateWave12CrossSchoolTuHoaSuite(frozenInput);
        const pipe = runFourLayerChartPipeline(frozenInput, { v3Runtime: defaultV3Release });
        const bridge = buildM6EvidenceBridgeSync(frozenInput, { v3Runtime: defaultV3Release });
        const pilot = evaluateTemporalPilotOnChart(frozenInput, { viewDate: frozenView });
        const uniPrep = prepareUnifiedChartV2({
            input: frozenInput,
            chartDigest: cDigest,
            profile: LOCAL_PROFILE,
        });
        const uniEval = evaluateUnifiedEvidenceV2(uniRuntime, uniPrep.handle);
        const uniDto = projectUnifiedEvidenceV2(uniEval);
        return {
            chartDigest: cDigest,
            wfSha: sha256Canonical(wf),
            tuHoaSha: sha256Canonical(tuHoa),
            pipeSha: sha256Canonical(pipe),
            bridgeSha: sha256Canonical(bridge),
            bridgeDigest: bridge.bridgeDigest,
            pilotSha: sha256Canonical(pilot),
            pilotStatus: pilot.status,
            uniValid: uniPrep.valid && uniDto.publication === 'WITHHELD',
            uniResultDigest: uniDto.resultDigest,
        };
    };

    const run1 = runOnce();
    // Interleave contrasting & hostile calls to prove zero shared mutable cache poisoning
    evaluateAllWave12Formations({ corrupted: true });
    evaluateWave12CrossSchoolTuHoaSuite({ year: 1990, month: 6, day: 25, hour: 12, gender: -1 });
    evaluateTemporalPilotOnChart({ year: 2117, month: 2, day: 1, hour: 12, gender: 1 }, { viewDate: frozenView });
    const run2 = runOnce();

    const callerUnmutated = isDeepStrictEqual(frozenInput, inputBefore);
    const twiceRunByteIdenticalAcrossLayers1To4 = Boolean(
        callerUnmutated && run1.uniValid && isDeepStrictEqual(run1, run2)
    );

    // Verify Anti 1 handoff patch & M6/M7 consistency auditor
    const patchCheck = verifyAnti1HandoffPatch();
    const patchPath = path.join(
        REPO_ROOT,
        'docs',
        'engineering',
        'research-wave14',
        'anti1-m6m7-handoff',
        'anti1-shared-synthesis-m6m7.patch'
    );
    const patchText = fs.existsSync(patchPath) ? fs.readFileSync(patchPath, 'utf8') : '';
    const parsedPatch = patchText ? parsePatchTargetsAndAddedSrcLines(patchText) : { targets: [], errors: ['MISSING'] };
    const patchStructureSound =
        patchText.length > 0
        && !patchText.includes('\r')
        && parsedPatch.errors.length === 0
        && parsedPatch.targets.length > 0
        && patchCheck.zeroHoldActivationVerified === true;

    const audit = sharedBaseline.cohortAudit;
    const anti1GapCount = audit.summary.anti1SharedRuntimeGapCount;

    // Compatible both BEFORE Anti 1 applies #921 (gapCount === 2 && git apply --check passes)
    // and AFTER Anti 1 applies #921 (gapCount === 0 && patch artifact remains structurally sound).
    const anti1HandoffPatchVerifiedOrCleanlyIntegrated = Boolean(
        patchStructureSound
        && ((anti1GapCount === 2 && patchCheck.ok === true && patchCheck.gitApplyClean === true) || anti1GapCount === 0)
    );

    const m6m7ConsistencyAuditorZeroPrivateGapsAndZeroViolations = Boolean(
        audit.ok === true
        && audit.summary.privateGapCount === 0
        && audit.summary.totalInvariantViolations === 0
        && audit.summary.allHoldsPreserved === true
        && audit.summary.zeroDatedEventProblems === true
        && (anti1GapCount === 2 || anti1GapCount === 0)
    );

    const subChecks = {
        twiceRunByteIdenticalAcrossLayers1To4,
        anti1HandoffPatchVerifiedOrCleanlyIntegrated,
        m6m7ConsistencyAuditorZeroPrivateGapsAndZeroViolations,
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

function verifyCategory9CountervailingEvidenceLoss(sharedBaseline) {
    const expectedFunctionsSorted = [...PALACE_FUNCTION_ORDER].sort();
    let all12PalacesValid = true;
    let sawNonMenhTptcAndChartWidePairs = false;
    let zeroDroppedAcrossCohort = true;
    let scoringOrPredictionViolations = 0;

    for (const item of sharedBaseline.cohortBridges) {
        const { bridge } = item;
        if (!bridge.ok || !verifyM6EnvelopeIsolation(bridge).valid) {
            all12PalacesValid = false;
            continue;
        }
        const cv = bridge.linkageDimensions.countervailingEvidence;
        const tptcKeys = Object.keys(cv.tamPhuongTuChinhCountervailingByPalace ?? {}).sort();
        if (!isDeepStrictEqual(tptcKeys, expectedFunctionsSorted)) {
            all12PalacesValid = false;
        }
        for (const fn of PALACE_FUNCTION_ORDER) {
            const entry = cv.tamPhuongTuChinhCountervailingByPalace?.[fn];
            if (
                !entry
                || entry.netting !== false
                || entry.winner !== null
                || entry.bothSidesKept !== true
                || entry.numericScore !== null
                || entry.publication !== 'WITHHELD'
                || entry.interpretationAllowed !== false
            ) {
                all12PalacesValid = false;
            }
        }
        for (const pair of cv.chartWideCountervailingPairs ?? []) {
            if (
                pair.netting !== false
                || pair.winner !== null
                || pair.bothSidesKept !== true
                || pair.numericScore !== null
            ) {
                all12PalacesValid = false;
            }
        }
        if (
            (cv.nonMenhTptcCountervailingPalaces?.length ?? 0) > 0
            && (cv.chartWideCountervailingPairs?.length ?? 0) > 0
        ) {
            sawNonMenhTptcAndChartWidePairs = true;
        }
        if (
            (cv.adverseUnitPreservation?.droppedAdverseUnitIds?.length ?? -1) !== 0
            || cv.adverseUnitPreservation?.zeroDroppedAdverseUnits !== true
        ) {
            zeroDroppedAcrossCohort = false;
        }
        scoringOrPredictionViolations += scanNoScoringNettingOrCertainPrediction(bridge).length;
    }

    // Verify break + rescue co-preservation on reused golden fixture GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3
    const cuuGiaiEntry = getGoldenChartCorpus().entriesById['GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3'];
    const cuuGiaiGolden = evaluateGoldenCorpusEntry('GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3');
    const tcCuuGiai = evaluateTrungChauFormationState(
        castLocalChart(cuuGiaiEntry.birthInput).normalizedChart,
        cuuGiaiEntry.targetBranchId,
        { variant: cuuGiaiEntry.variant }
    );
    const breakAndRescueBothKept = Boolean(
        cuuGiaiGolden.ok === true
        && tcCuuGiai.state === 'CUU_GIAI_RESTORED'
        && tcCuuGiai.activeBreakers.length > 0
        && tcCuuGiai.restoration.rescueRuleIds.length > 0
        && tcCuuGiai.netting === false
    );

    const subChecks = {
        full12PalaceTamPhuongTuChinhPreserved: Boolean(all12PalacesValid && sawNonMenhTptcAndChartWidePairs),
        zeroDroppedAdverseUnitsAcrossCohort: Boolean(
            zeroDroppedAcrossCohort
            && sharedBaseline.cohortAudit.summary.allAdverseUnitsPreserved === true
            && breakAndRescueBothKept
        ),
        zeroCertainMedicalMortalityFertilityOrDatedPredictions: Boolean(
            scoringOrPredictionViolations === 0
            && sharedBaseline.cohortAudit.summary.zeroDatedEventProblems === true
        ),
    };

    return {
        ...subChecks,
        passed: exactAnd(subChecks),
    };
}

export async function buildWave15StabilizationSummary() {
    const sharedBaseline = getSharedWave15ReadOnlyBaseline();
    const publicV3AuthorityBaseline = verifyPublicV3AuthorityBaseline();

    const fixtureSubChecks = {
        goldenCorpusAllDimensionsPresent: Boolean(
            GOLDEN_CORPUS_DIMENSIONS.length >= 10 && sharedBaseline.goldenSummary.ok === true
        ),
        wave12AuditCohortPresent: DEFAULT_WAVE12_AUDIT_COHORT.length >= 7,
        p3PilotWitnessesPresent: PILOT_WITNESS_SPECS.length >= 4,
        formationWitnessesPresent:
            EXPECTED_CHART_WITNESS_TOTAL === 86 && EXPECTED_HISTOGRAMS_TOTAL === 85,
        zeroRedundantGeneratedCorpora: verifyOwnedDeliverablesZeroRedundantCorpora(__dirname),
    };

    const reusedFixturesInventory = {
        goldenChartCorpusModule: 'backend/private/integrationHub/goldenChartCorpus.js',
        wave12AuditCohortModule: 'backend/private/integrationHub/m6m7ConsistencyAuditor.js',
        p3PilotWitnessesModule: 'backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js',
        formationWitnessArtifactsModule: 'backend/private/formationParity/witnessPerturbationAndHistograms.js',
        ...fixtureSubChecks,
        passed: exactAnd(fixtureSubChecks),
    };

    const category1AuthoritySpoofing = verifyCategory1AuthoritySpoofing();
    const category2MalformedSourceData = verifyCategory2MalformedSourceData();
    const category3CalendarBoundaryAmbiguity = verifyCategory3CalendarBoundaryAmbiguity();
    const category4ImpossibleFormationPredicates = verifyCategory4ImpossibleFormationPredicates();
    const category5CrossSchoolCarrierConflicts = verifyCategory5CrossSchoolCarrierConflicts();
    const category6MissingChartFields = verifyCategory6MissingChartFields();
    const category7PrivateToPublicDisclosure = await verifyCategory7PrivateToPublicDisclosure();
    const category8DigestAndSnapshotCorrectness = verifyCategory8DigestAndSnapshotCorrectness(sharedBaseline);
    const category9CountervailingEvidenceLoss = verifyCategory9CountervailingEvidenceLoss(sharedBaseline);

    const riskCategories = {
        category1AuthoritySpoofing,
        category2MalformedSourceData,
        category3CalendarBoundaryAmbiguity,
        category4ImpossibleFormationPredicates,
        category5CrossSchoolCarrierConflicts,
        category6MissingChartFields,
        category7PrivateToPublicDisclosure,
        category8DigestAndSnapshotCorrectness,
        category9CountervailingEvidenceLoss,
    };

    const passed =
        publicV3AuthorityBaseline.passed
        && reusedFixturesInventory.passed
        && category1AuthoritySpoofing.passed
        && category2MalformedSourceData.passed
        && category3CalendarBoundaryAmbiguity.passed
        && category4ImpossibleFormationPredicates.passed
        && category5CrossSchoolCarrierConflicts.passed
        && category6MissingChartFields.passed
        && category7PrivateToPublicDisclosure.passed
        && category8DigestAndSnapshotCorrectness.passed
        && category9CountervailingEvidenceLoss.passed;

    const body = {
        schema: SUMMARY_SCHEMA,
        governance: {
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            sourceAuthentication: 'UNRESOLVED',
            rights: 'UNRESOLVED',
            publicExposure: false,
            httpRoutes: false,
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            runtimeActivated: false,
            numericScoring: 'FORBIDDEN',
            polarityNetting: 'FORBIDDEN',
            predictiveClaims: 'FORBIDDEN',
            datedEvents: 'FORBIDDEN',
            winnerProfileId: null,
            doctrinalSelection: 'NONE',
        },
        publicV3AuthorityBaseline,
        reusedFixturesInventory,
        riskCategories,
        passed,
    };

    if (!body.passed) {
        throw new Error(`WAVE15_STABILIZATION_VERIFICATION_FAILED:\n${JSON.stringify(body, null, 2)}`);
    }

    const summaryDigest = sha256Canonical(body);
    return { ...body, summaryDigest };
}

async function main() {
    const checkMode = process.argv.includes('--check');
    const summary = await buildWave15StabilizationSummary();
    const serialized = `${JSON.stringify(summary, null, 2)}\n`;

    if (checkMode) {
        if (!fs.existsSync(SUMMARY_PATH)) {
            console.error(`Missing summary artifact: ${SUMMARY_PATH}`);
            process.exit(1);
        }
        const rawBytes = fs.readFileSync(SUMMARY_PATH, 'utf8');
        if (rawBytes.includes('\r')) {
            console.error(`CR/CRLF detected in ${SUMMARY_PATH}; expected LF-only.`);
            process.exit(1);
        }
        if (rawBytes !== serialized) {
            console.error('Wave 15 stabilization summary DRIFT detected. Re-run without --check to regenerate.');
            process.exit(1);
        }
        console.log(
            `Wave 15 stabilization & security verification summary CHECK PASSED `
            + `(passed=${summary.passed}, digest=${summary.summaryDigest.slice(0, 16)}...)`
        );
        return;
    }

    fs.mkdirSync(path.dirname(SUMMARY_PATH), { recursive: true });
    fs.writeFileSync(SUMMARY_PATH, serialized, 'utf8');
    console.log(
        `Generated ${path.relative(REPO_ROOT, SUMMARY_PATH).replace(/\\/g, '/')} `
        + `(passed=${summary.passed}, digest=${summary.summaryDigest.slice(0, 16)}...)`
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
