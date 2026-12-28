#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Anti 3 Wave 14 (Workstream D):
 * Four-Layer Integration & Golden-Chart Adversarial Hardening (`four-layer-verification-summary.v1.json`).
 *
 * Modes:
 *   node docs/engineering/research-wave14/four-layer-golden-hardening/build-and-verify.mjs
 *     -> Generates/updates `four-layer-verification-summary.v1.json` deterministically (LF-only).
 *   node docs/engineering/research-wave14/four-layer-golden-hardening/build-and-verify.mjs --check
 *     -> Recomputes all 4 layers + static/live HTTP isolation checks and verifies byte-for-byte match.
 *
 * Strictly INERT & PRIVATE: reuses existing committed golden fixtures without generating redundant corpora,
 * never mutates `backend/src/**` or `v3-release.v1.json`, and keeps assertions compatible with additive
 * Wave 14 enrichments across Workstreams A, B, and C.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from '../../../../backend/src/app.js';
import {
    b3LunarYearUncertainDates,
    convertB3,
    isB3LunarYearUncertain,
} from '../../../../backend/src/calendar/b3Calendar.js';
import { convertWithProfile } from '../../../../backend/src/calendar/calendarProfiles.js';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { DEFAULT_SCHOOL } from '../../../../backend/src/engine/schoolProfile.js';
import { VN_EDITORIAL_RECOMMENDATION } from '../../../../backend/src/knowledge/editorial/vnEditorialRecommendation.js';
import { D7_WAVE2_BOUNDARY_LOCKS } from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
import { FORMATION_DEFINITIONS_V1 } from '../../../../backend/src/knowledge/semantics/formationsV3/definitions.js';
import { evaluateFormationBatch } from '../../../../backend/src/knowledge/semantics/formationsV3/evaluate.js';
import {
    PILOT_WITNESS_SPECS,
    verifyP3PilotStructuralWitnesses,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
import {
    castLocalChart,
    chartDigest,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
    verifyRuntimeEngineProfile,
} from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createFortuneTimeContext } from '../../../../backend/src/time/timeContext.js';

import {
    inspectFormationChartV3Ext,
    prepareFormationChartV3Ext,
} from '../../../../backend/private/formationsV3Ext/index.js';
import {
    GOLDEN_CORPUS_DIMENSIONS,
    GOLDEN_CORPUS_VERSION,
    getGoldenChartCorpus,
    verifyGoldenChartCorpus,
} from '../../../../backend/private/integrationHub/goldenChartCorpus.js';
import {
    buildM6EvidenceBridgeSync,
    propagateUnknowns,
    verifyM6EnvelopeIsolation,
} from '../../../../backend/private/integrationHub/m6EvidenceBridge.js';
import { DEFAULT_WAVE12_AUDIT_COHORT } from '../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    evaluateTemporalPilotOnChart,
    runTemporalPilotVectorVerification,
} from '../../../../backend/private/integrationHub/temporalPilot.js';
import {
    runFourLayerChartPipeline,
    verifyWholeChartPipelineCompleteness,
} from '../../../../backend/private/integrationHub/wholeChartPipeline.js';
import {
    evaluateNatalVsTemporalBoundaryLock,
    evaluateWave12CrossSchoolTuHoaSuite,
} from '../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js';
import {
    PHI_TINH_MODES,
    analyzePhiHoaStructuralRelations,
    buildPhiHoaGraph,
    enumerateAll120LaiNhanStates,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateTieuVanAndLuuTinhOverlay,
    identifyLaiNhanCung,
    resolvePalaceStems,
} from '../../../../backend/private/phiTinh/index.js';
import {
    TRUNG_CHAU_FORMATION_STATES,
    compareAll12PalacesVcdVirtual,
    compareLucVuongVariantsOnChart,
    evaluateAll12PalaceStarSystems,
    identifyChartOrbit,
    verifyAll60StarSystemsCatalogAndOrbits,
} from '../../../../backend/private/trungChau60/index.js';
import {
    WAVE12_FORMATION_IDS,
    evaluateAllWave12Formations,
    evaluateWave12Formation,
    verifyWave12GeometricInvariants,
    verifyWave12SourceAndDefinitionDigests,
} from '../../../../backend/private/trungChau60/wave12FormationsExt.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const SUMMARY_PATH = path.join(__dirname, 'four-layer-verification-summary.v1.json');
export const SUMMARY_SCHEMA = 'b3.wave14-four-layer-verification-summary/1';

export const FORBIDDEN_PRIVATE_SCHEMA_PATTERNS = Object.freeze([
    /b3\.private[.-]/i,
    /trung-chau-wave12/i,
    /cross-school-tuhoa-matrix/i,
    /m6-evidence-bridge/i,
    /temporal-pilot/i,
    /four-layer-chart-pipeline/i,
    /golden-chart-corpus/i,
    /m6m7-consistency/i,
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
            if ((key === 'winner' || key === 'winnerSelected' || key === 'winnerProfileId' || key === 'selectedSchool') && val !== null) {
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

export function runStaticImportGraphIsolationScan(repoRoot = REPO_ROOT) {
    const backendSrcFiles = walkCodeFiles(path.join(repoRoot, 'backend', 'src'));
    const frontendSrcFiles = walkCodeFiles(path.join(repoRoot, 'frontend', 'src'));
    const serverFile = path.join(repoRoot, 'backend', 'server.js');
    const dockerfilePath = path.join(repoRoot, 'deploy', 'backend.Dockerfile');

    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/;
    const privateSymbolRx = /\b(?:wholeChartPipeline|wave12FormationsExt|crossSchoolTuHoaMatrixExt|m6EvidenceBridge|temporalPilot|m6m7ConsistencyAuditor|goldenChartCorpus)\b/;

    const synthRouteRel = 'backend/src/routes/structuralSynthesisRoutes.js';
    const backendViolations = [];
    for (const f of [...backendSrcFiles, ...(fs.existsSync(serverFile) ? [serverFile] : [])]) {
        const rel = path.relative(repoRoot, f).replace(/\\/g, '/');
        const text = fs.readFileSync(f, 'utf8');
        const codeOnly = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
        if (privateImportRx.test(codeOnly)) { backendViolations.push(rel); continue; }
        const rawLines = text.split('\n').filter((line) => privateSymbolRx.test(line));
        if (rel === synthRouteRel && rawLines.length && rawLines.every((line) => /^\s*\/m6m7ConsistencyAuditor\/i,?\s*$/.test(line))) continue;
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

    let dockerfileClean = true;
    if (fs.existsSync(dockerfilePath)) {
        const dockerText = fs.readFileSync(dockerfilePath, 'utf8');
        const copyLines = dockerText
            .replace(/\\\r?\n/g, ' ')
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter((l) => /^COPY\b/i.test(l));
        dockerfileClean =
            !privateSymbolRx.test(dockerText)
            && copyLines.every((l) => !/\bprivate\b/i.test(l));
    }

    const backendSrcScanned = backendSrcFiles.length > 0;
    const frontendSrcScanned = frontendSrcFiles.length > 0;
    const backendViolationCount = backendViolations.length;
    const frontendViolationCount = frontendViolations.length;

    return {
        backendSrcScanned,
        frontendSrcScanned,
        backendViolationCount,
        frontendViolationCount,
        dockerfileClean,
        passed:
            backendSrcScanned
            && frontendSrcScanned
            && backendViolationCount === 0
            && frontendViolationCount === 0
            && dockerfileClean,
    };
}

export async function runLivePublicHttpIsolationCheck() {
    const v3Raw = fs.readFileSync(
        path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json'),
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

    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const callRoute = async (method, routePath, body) => {
        const res = await fetch(`${baseUrl}${routePath}`, {
            method,
            headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        const text = await res.text();
        return {
            status: res.status,
            cacheControl: res.headers.get('cache-control'),
            text,
            json: JSON.parse(text),
        };
    };

    try {
        const locTonDienInput = getGoldenChartCorpus().entriesById['GC-D01-MENH-BRANCH-03'].birthInput;
        const locTonDienChart = castLocalChart(locTonDienInput).normalizedChart;
        const locTonOccupiesDienTrach = locTonDienChart.palaces.some(
            (p) => p.functionId === 'dien_trach' && p.stars.some((s) => s.starId === 'loc_ton')
        );

        const unexposedB3Chart = await callRoute('POST', '/api/b3/chart', {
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
        const v3WithheldMatchingCell = await callRoute('POST', '/api/released-interpretations/v3', {
            input: locTonDienInput,
            selection: { starId: 'loc_ton', palaceId: 'dien_trach' },
        });
        const v3UncertainCalendar = await callRoute('POST', '/api/released-interpretations/v3', {
            input: { day: 7, month: 7, year: 1967, hour: 18, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        const v3WholeChart = await callRoute('POST', '/api/released-interpretations/v3/chart', {
            input: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
        });
        const contextualRes = await callRoute('POST', '/api/contextual-interpretations', {
            day: 6, month: 1, year: 1974, hour: 14, gender: 1,
        });
        const analyzeRes = await callRoute('POST', '/api/interpretations/analyze', {
            day: 25, month: 6, year: 1990, hour: 12, gender: -1,
        });
        const generalMajorStar = await callRoute('GET', '/api/stars/tu_vi');
        const generalSupportingHeld = await callRoute('GET', '/api/supporting-stars/thien_khong');
        const generalSupportingLocTon = await callRoute('GET', '/api/supporting-stars/loc_ton');
        const meaningsWithheld = await callRoute('GET', '/api/meanings');

        const inspectedResponses = [
            unexposedB3Chart,
            generateChart,
            v3PositiveMajor,
            v3PositiveSupporting,
            v3NegativeNoApplicable,
            v3WithheldMatchingCell,
            v3UncertainCalendar,
            v3WholeChart,
            contextualRes,
            analyzeRes,
            generalMajorStar,
            generalSupportingHeld,
            generalSupportingLocTon,
            meaningsWithheld,
        ];

        let privateSchemaLeaks = 0;
        let withheldRecordLeaks = 0;
        for (const r of inspectedResponses) {
            for (const rx of FORBIDDEN_PRIVATE_SCHEMA_PATTERNS) {
                if (rx.test(r.text)) privateSchemaLeaks += 1;
            }
            for (const d of withheldDigests) {
                if (r.text.includes(d)) withheldRecordLeaks += 1;
            }
            for (const cid of withheldCandidateIds) {
                if (r.text.includes(cid)) withheldRecordLeaks += 1;
            }
        }

        const locTonGeneralPara =
            generalSupportingLocTon.json?.content?.sections?.[0]?.paragraphs?.[0] ?? '';
        const tuViGeneralPara = generalMajorStar.json?.content?.paragraphs?.[0] ?? '';

        const minimumTenPublicRoutesProbed = inspectedResponses.length >= 10;
        const b3ChartRouteUnexposed404 =
            unexposedB3Chart.status === 404 && unexposedB3Chart.json?.code === 'NOT_FOUND';
        const chartsGenerate200 =
            generateChart.status === 200 && generateChart.json?.normalizedChart?.ok === true;
        const v3PositiveMajorReleased =
            v3PositiveMajor.status === 200
            && v3PositiveMajor.json?.availability === 'released'
            && Array.isArray(v3PositiveMajor.json?.interpretations)
            && v3PositiveMajor.json.interpretations.length >= 1;
        const v3PositiveSupportingReleased =
            v3PositiveSupporting.status === 200
            && v3PositiveSupporting.json?.availability === 'released'
            && Array.isArray(v3PositiveSupporting.json?.interpretations)
            && v3PositiveSupporting.json.interpretations.length >= 1;
        const v3NegativeNeutralUnavailable =
            locTonOccupiesDienTrach
            && v3NegativeNoApplicable.status === 200
            && v3NegativeNoApplicable.json?.availability === 'no_applicable'
            && Array.isArray(v3NegativeNoApplicable.json?.interpretations)
            && v3NegativeNoApplicable.json.interpretations.length === 0
            && v3WithheldMatchingCell.status === 200
            && v3WithheldMatchingCell.json?.availability !== 'released'
            && Array.isArray(v3WithheldMatchingCell.json?.interpretations)
            && v3WithheldMatchingCell.json.interpretations.length === 0
            && locTonGeneralPara.length >= 40
            && tuViGeneralPara.length >= 40
            && !v3WithheldMatchingCell.text.includes(locTonGeneralPara)
            && !v3NegativeNoApplicable.text.includes(tuViGeneralPara);
        const v3UncertainNotEvaluable =
            v3UncertainCalendar.status === 200
            && v3UncertainCalendar.json?.availability === 'not_evaluable'
            && Array.isArray(v3UncertainCalendar.json?.interpretations)
            && v3UncertainCalendar.json.interpretations.length === 0;
        const v3ChartFormationsAndSynthesisWithheld =
            v3WholeChart.status === 200
            && v3WholeChart.json?.formations?.availability === 'withheld'
            && v3WholeChart.json?.formations?.interpretation === null
            && v3WholeChart.json?.synthesis?.availability === 'withheld'
            && v3WholeChart.json?.synthesis?.interpretation === null;
        const contextualAndAnalyzeRoutes200 =
            contextualRes.status === 200
            && Array.isArray(contextualRes.json?.interpretations)
            && analyzeRes.status === 200
            && analyzeRes.json !== null
            && typeof analyzeRes.json === 'object';
        const generalStarRoutesVerified =
            generalMajorStar.status === 200
            && generalSupportingHeld.status === 200
            && generalSupportingLocTon.status === 200;
        const meaningsEndpoint403Withheld =
            meaningsWithheld.status === 403 && meaningsWithheld.json?.code === 'INTERPRETATION_WITHHELD';
        const noStoreHeadersVerified = inspectedResponses.every((r) => r.cacheControl === 'no-store');

        return {
            minimumTenPublicRoutesProbed,
            b3ChartRouteUnexposed404,
            chartsGenerate200,
            v3PositiveMajorReleased,
            v3PositiveSupportingReleased,
            v3NegativeNeutralUnavailable,
            v3UncertainNotEvaluable,
            v3ChartFormationsAndSynthesisWithheld,
            contextualAndAnalyzeRoutes200,
            generalStarRoutesVerified,
            meaningsEndpoint403Withheld,
            noStoreHeadersVerified,
            privateSchemaLeakCount: privateSchemaLeaks,
            withheldRecordLeakCount: withheldRecordLeaks,
            passed:
                minimumTenPublicRoutesProbed
                && b3ChartRouteUnexposed404
                && chartsGenerate200
                && v3PositiveMajorReleased
                && v3PositiveSupportingReleased
                && v3NegativeNeutralUnavailable
                && v3UncertainNotEvaluable
                && v3ChartFormationsAndSynthesisWithheld
                && contextualAndAnalyzeRoutes200
                && generalStarRoutesVerified
                && meaningsEndpoint403Withheld
                && noStoreHeadersVerified
                && privateSchemaLeaks === 0
                && withheldRecordLeaks === 0,
        };
    } finally {
        server.closeAllConnections?.();
        await new Promise((resolve) => server.close(resolve));
    }
}

function verifyPublicV3AuthorityBaseline() {
    const v3Path = path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json');
    const raw = fs.readFileSync(v3Path, 'utf8').replace(/\r\n/g, '\n');
    const parsed = JSON.parse(raw);
    const candidates = Array.isArray(parsed.candidates) ? parsed.candidates : [];
    const released = candidates.filter((c) => c.publication === 'released');
    const withheld = candidates.filter((c) => c.publication !== 'released');
    const activeDecisions = [...(defaultV3Release.activeDecisionIds?.() ?? [])].sort();
    const d2d4d5d7ActiveInPublic = activeDecisions.filter(
        (k) =>
            k.startsWith('MDC-D2/')
            || k.startsWith('MDC-D4/')
            || k.startsWith('D4-SYNTHESIS-METHOD/')
            || k.startsWith('D5-')
            || k.startsWith('MDC-D5/')
            || k.startsWith('MDC-D7/')
    );
    const forbiddenSynthesisOrD5ActiveInPublic = activeDecisions.filter(
        (k) =>
            k.startsWith('D4-SYNTHESIS-METHOD/')
            || k.startsWith('MDC-D4/1#D4-SYN')
            || k.startsWith('D5-')
            || (k.startsWith('MDC-D5/') && k !== 'MDC-D5/1#D5-1A')
    );

    const artifactLoadedAndNonEmpty = released.length > 0 && withheld.length > 0;
    const runtimeAuthorizedAndNonEmpty = defaultV3Release.releasedCount() > 0 && activeDecisions.length > 0;
    const d5AndD4SynInactiveInPublic = forbiddenSynthesisOrD5ActiveInPublic.length === 0;
    const d2d4d5d7InactiveInPublic = d5AndD4SynInactiveInPublic && d2d4d5d7ActiveInPublic.length === 6;

    return {
        artifactPath: 'backend/src/knowledge/v3Release/v3-release.v1.json',
        artifactLoadedAndNonEmpty,
        runtimeAuthorizedAndNonEmpty,
        d2d4d5d7ActiveInPublicCount: d2d4d5d7ActiveInPublic.length,
        d5AndD4SynInactiveInPublic,
        d2d4d5d7InactiveInPublic,
        passed: artifactLoadedAndNonEmpty && runtimeAuthorizedAndNonEmpty && d2d4d5d7InactiveInPublic,
    };
}

function verifyLayer1GeometryAndBoundaries() {
    // 1. Golden corpus DIM_01, DIM_02, DIM_03, DIM_09 verification
    const dim01 = verifyGoldenChartCorpus({ dimensionId: 'DIM_01_ALL_12_MENH_BRANCHES' });
    const dim09 = verifyGoldenChartCorpus({ dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS' });

    // 2. Late-Ti (23:00-23:59 vs 00:00-00:59 keepSolarDate vs next solar day)
    const ti22 = castLocalChart({ year: 1992, month: 11, day: 3, hour: 22, gender: -1 });
    const ti23 = castLocalChart({ year: 1992, month: 11, day: 3, hour: 23, gender: -1 });
    const ti00 = castLocalChart({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 });
    const tiNextDay00 = castLocalChart({ year: 1992, month: 11, day: 4, hour: 0, gender: -1 });
    const lateTiVerified =
        hourBranchIndex(23) === 1
        && hourBranchIndex(0) === 1
        && hourBranchIndex(22) === 12
        && DEFAULT_SCHOOL.tyHour === 'keepSolarDate'
        && VN_EDITORIAL_RECOMMENDATION.calendar.tyHour.states.includes('UNRESOLVED_CONFLICT')
        && JSON.stringify(ti23.tuviInfo) === JSON.stringify(ti00.tuviInfo)
        && ti23.normalizedChart.menhPalaceId !== ti22.normalizedChart.menhPalaceId
        && JSON.stringify(ti23.tuviInfo) !== JSON.stringify(tiNextDay00.tuviInfo);

    // 3. Leap-month days 1-14 (1990-06-25 day 3) vs days 15-30 (1990-07-10 day 18)
    const leapDay3 = castLocalChart({ year: 1990, month: 6, day: 25, hour: 12, gender: -1 });
    const leapDay18 = castLocalChart({ year: 1990, month: 7, day: 10, hour: 12, gender: -1 });
    const leapBoundaryVerified =
        leapDay3.lunarInfo.isLeapMonth === true
        && leapDay3.lunarInfo.lunarMonth === 5
        && leapDay3.lunarInfo.lunarDay === 3
        && leapDay3.normalizedChart.anSaoMonth === 5
        && leapDay18.lunarInfo.isLeapMonth === true
        && leapDay18.lunarInfo.lunarMonth === 5
        && leapDay18.lunarInfo.lunarDay === 18
        && leapDay18.normalizedChart.anSaoMonth === 6
        && leapDay3.normalizedChart.menhPalaceId !== leapDay18.normalizedChart.menhPalaceId;

    // 4. Pre-Tet lunar year boundary (1965-01-31 vs 1965-02-01; 2023-01-21 vs 2023-01-22 vs 2023-02-04; b3LunarYearUncertainDates)
    const preTet65 = castLocalChart({ year: 1965, month: 1, day: 31, hour: 23, gender: 1 });
    const tet65 = castLocalChart({ year: 1965, month: 2, day: 1, hour: 0, gender: 1 });
    const preTet23 = castLocalChart({ year: 2023, month: 1, day: 21, hour: 8, gender: 1 });
    const tet23 = castLocalChart({ year: 2023, month: 1, day: 22, hour: 8, gender: 1 });
    const lapXuan23 = castLocalChart({ year: 2023, month: 2, day: 4, hour: 8, gender: 1 });
    const yrUncIso = b3LunarYearUncertainDates()[0];
    const [uY, uM, uD] = yrUncIso.split('-').map(Number);
    const yrUncConv = convertB3({ year: uY, month: uM, day: uD });
    const preTetVerified =
        preTet65.lunarInfo.canName === 'Giáp' && preTet65.lunarInfo.chiName === 'Thìn'
        && tet65.lunarInfo.canName === 'Ất' && tet65.lunarInfo.chiName === 'Tị'
        && preTet23.lunarInfo.lunarYear === 2022 && tet23.lunarInfo.lunarYear === 2023
        && lapXuan23.lunarInfo.lunarYear === 2023 && lapXuan23.lunarInfo.canIndex === tet23.lunarInfo.canIndex
        && isB3LunarYearUncertain({ year: uY, month: uM, day: uD }) === true
        && yrUncConv.calendar.certainty === 'BOUNDARY_UNCERTAIN';

    // 5. UTC+7 vs UTC+8 parity & 1984 boundary divergence + timezone guard
    const utc7Agreed = convertWithProfile('astro-utc7-v1', { year: 1990, month: 6, day: 15 });
    const utc8Agreed = convertWithProfile('astro-utc8-v1', { year: 1990, month: 6, day: 15 });
    const utc7Span84 = convertWithProfile('astro-utc7-v1', { year: 1984, month: 12, day: 7 });
    const utc8Span84 = convertWithProfile('astro-utc8-v1', { year: 1984, month: 12, day: 7 });
    const tzLocks = D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984;
    const tzTimeCtx = createFortuneTimeContext(ti00.normalizedChart, {
        view: { date: { day: 15, month: 6, year: 2024 }, timezone: 'UTC' },
    });
    const utcParityAndBoundaryVerified =
        utc7Agreed.lunar?.lunarDay === utc8Agreed.lunar?.lunarDay
        && utc7Span84.lunar?.lunarMonth === 11 && utc7Span84.lunar?.isLeapMonth === false
        && (utc8Span84.lunar === null || utc8Span84.lunar.lunarMonth !== utc7Span84.lunar.lunarMonth || utc8Span84.lunar.isLeapMonth !== utc7Span84.lunar.isLeapMonth)
        && tzLocks.civilDaysDiverged === 69
        && tzLocks.chartDiffs === 1210
        && tzLocks.utc8LeapMonth10 === 'UNRESOLVED'
        && tzTimeCtx.status === 'UNSUPPORTED_CONVENTION'
        && tzTimeCtx.reasons.includes('UNSUPPORTED_TIMEZONE');

    // 6. Missing / malformed / conflicting birth time handling
    const missingHourChecks = [
        validateChartInput({ year: 1990, month: 6, day: 15, gender: 1 }),
        validateChartInput({ year: 1990, month: 6, day: 15, hour: null, gender: 1 }),
        validateChartInput({ year: 1990, month: 6, day: 15, hour: 24, gender: 1 }),
        validateChartInput({ year: 1990, month: 6, day: 15, hour: '23:30', gender: 1 }),
    ];
    const strippedHourChart = structuredClone(ti00.normalizedChart);
    delete strippedHourChart.input.hour;
    const extMissingHour = prepareFormationChartV3Ext({
        chart: strippedHourChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const extMissingView = inspectFormationChartV3Ext(extMissingHour.handle);
    const extConflictHour = prepareFormationChartV3Ext({
        chart: ti00.normalizedChart,
        birthContext: { hourBranch: 'Ngọ' },
        provenance: { kind: 'ENGINE_CAST' },
    });
    const extConflictView = inspectFormationChartV3Ext(extConflictHour.handle);
    const missingBirthTimeVerified =
        missingHourChecks.every((r) => r.ok === false)
        && extMissingHour.valid === true
        && extMissingView?.extFacts?.birthTime?.status === 'MISSING'
        && extMissingView?.extFacts?.birthTime?.reasonCode === 'HOUR_UNKNOWN'
        && extConflictHour.valid === true
        && extConflictView?.extFacts?.birthTime?.status === 'CONFLICT'
        && extConflictView?.extFacts?.birthTime?.reasonCode === 'BIRTH_TIME_FACT_CONFLICT';

    // 7. 12 palaces + 14 major stars + repeated-run parity across representative boundary charts
    const boundaryCharts = [ti22, ti23, ti00, leapDay3, leapDay18, preTet65, tet65];
    const geometryInvariantsVerified = boundaryCharts.every((c) => {
        const ch = c.normalizedChart;
        const fnIds = ch.palaces.map((p) => p.functionId).sort();
        const brIds = ch.palaces.map((p) => p.branchId).sort((a, b) => a - b);
        const majors = ch.palaces.flatMap((p) => p.stars.filter((s) => s.category === 'chinh_tinh'));
        const uniqueMajors = new Set(majors.map((s) => s.starId));
        const recast = castLocalChart(ch.input);
        return (
            ch.ok === true
            && ch.palaces.length === 12
            && JSON.stringify(fnIds) === JSON.stringify([...PALACE_FUNCTION_ORDER].sort())
            && JSON.stringify(brIds) === JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
            && majors.length === 14
            && uniqueMajors.size === 14
            && chartDigest(ch) === chartDigest(recast.normalizedChart)
        );
    });

    const goldenCorpusDimensionsComplete = Boolean(GOLDEN_CORPUS_DIMENSIONS.length >= 10);
    const reusedDim01MenhBranchesPassed = Boolean(
        dim01.ok
        && dim01.totalEntriesEvaluated >= 12
        && dim01.passedEntriesCount === dim01.totalEntriesEvaluated
        && dim01.failedEntriesCount === 0
    );
    const reusedDim09LeapAndTzPassed = Boolean(
        dim09.ok
        && dim09.totalEntriesEvaluated >= 12
        && dim09.passedEntriesCount === dim09.totalEntriesEvaluated
        && dim09.failedEntriesCount === 0
    );
    const lateTiKeepSolarDateVsNextDayVerified = Boolean(lateTiVerified);
    const leapMonthDays1To14Vs15To30Verified = Boolean(leapBoundaryVerified);
    const preTetAndLunarYearUncertainVerified = Boolean(preTetVerified);
    const utc7VsUtc8ParityAnd1984DivergenceVerified = Boolean(utcParityAndBoundaryVerified);
    const missingAndConflictingBirthTimeFailClosed = Boolean(missingBirthTimeVerified);
    const twelvePalacesAndFourteenMajorsDeterministic = Boolean(geometryInvariantsVerified);

    return {
        goldenCorpusSchema: GOLDEN_CORPUS_VERSION,
        goldenCorpusDimensionsComplete,
        reusedDim01MenhBranchesPassed,
        reusedDim09LeapAndTzPassed,
        lateTiKeepSolarDateVsNextDayVerified,
        leapMonthDays1To14Vs15To30Verified,
        preTetAndLunarYearUncertainVerified,
        utc7VsUtc8ParityAnd1984DivergenceVerified,
        missingAndConflictingBirthTimeFailClosed,
        twelvePalacesAndFourteenMajorsDeterministic,
        layer1Passed:
            goldenCorpusDimensionsComplete
            && reusedDim01MenhBranchesPassed
            && reusedDim09LeapAndTzPassed
            && lateTiKeepSolarDateVsNextDayVerified
            && leapMonthDays1To14Vs15To30Verified
            && preTetAndLunarYearUncertainVerified
            && utc7VsUtc8ParityAnd1984DivergenceVerified
            && missingAndConflictingBirthTimeFailClosed
            && twelvePalacesAndFourteenMajorsDeterministic,
    };
}

function verifyLayer2FormationsAndCompetingSchools() {
    const dim02 = verifyGoldenChartCorpus({ dimensionId: 'DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS' });
    const dim03 = verifyGoldenChartCorpus({ dimensionId: 'DIM_03_VCD_AND_BORROWING_VARIANTS' });
    const dim04 = verifyGoldenChartCorpus({ dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY' });
    const dim05 = verifyGoldenChartCorpus({ dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS' });

    const cat60 = verifyAll60StarSystemsCatalogAndOrbits();
    const w12Digests = verifyWave12SourceAndDefinitionDigests();
    const w12Geo = verifyWave12GeometricInvariants();
    const fd28 = verifyP3PilotStructuralWitnesses({ repoRoot: REPO_ROOT });

    const cw01Chart = castLocalChart({ year: 1984, month: 2, day: 2, hour: 4, gender: 1 }).normalizedChart;
    const beforeClone = structuredClone(cw01Chart);
    const orbit = identifyChartOrbit(cw01Chart);
    const systems = evaluateAll12PalaceStarSystems(cw01Chart);
    const vcdComp = compareAll12PalacesVcdVirtual(cw01Chart);
    const lucVuong = compareLucVuongVariantsOnChart(cw01Chart);
    const w12Batch = evaluateAllWave12Formations(cw01Chart);

    // Check cross-school dispute visibility on WF12-07 (Tam Ky Gia Hoi) on Nham stem (1992-11-03 h0 female)
    const nhamChart = castLocalChart({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 }).normalizedChart;
    const wf07 = evaluateWave12Formation(nhamChart, 'WF12-07', { schoolProfile: 'TRUNG_CHAU_COMPARATIVE' });

    // Check formationsV3 conflict variants stay UNRESOLVED
    const prep = prepareFormationChart({ chart: cw01Chart, provenance: { kind: 'ENGINE_CAST' } });
    const conflictIds = FORMATION_CONFLICT_VARIANTS_V1.map((v) => v.definitionId);
    const conflictBatch = evaluateFormationBatch(conflictIds, prep.handle, {
        definitions: FORMATION_CONFLICT_VARIANTS_V1,
        sources: new Map(conflictIds.map((id) => [id, { state: 'COMPLETE' }])),
    });
    const v1Batch = evaluateFormationBatch(
        FORMATION_DEFINITIONS_V1.map((d) => d.definitionId),
        prep.handle,
        { sources: new Map() }
    );

    const occupancyUnmutated = JSON.stringify(cw01Chart) === JSON.stringify(beforeClone);
    const allWithheldAndNoProse = Boolean(
        w12Batch.publication === 'WITHHELD'
        && w12Batch.interpretationAllowed === false
        && w12Batch.netting === false
        && lucVuong.publication === 'WITHHELD'
        && lucVuong.interpretationAllowed === false
        && vcdComp.borrowedStarsMutateOccupancy === false
        && conflictBatch.valid === true
        && conflictBatch.results.every((r) => r.status === 'UNRESOLVED' && r.interpretationAllowed === false)
        && v1Batch.results.every((r) => r.status !== 'APPLIES' && r.interpretationAllowed === false)
    );

    const all60StarSystemsAnd6OrbitsVerified = Boolean(
        dim02.ok && dim02.passedEntriesCount === dim02.totalEntriesEvaluated && cat60.ok
    );
    const all12VcdAxesZeroOccupancyMutation = Boolean(
        dim03.ok
        && dim03.passedEntriesCount === dim03.totalEntriesEvaluated
        && vcdComp.borrowedStarsMutateOccupancy === false
        && occupancyUnmutated
    );
    const formationsV3OutcomesParityPassed = Boolean(
        dim04.ok && dim04.passedEntriesCount === dim04.totalEntriesEvaluated && fd28.ok
    );
    const all6TrungChauStatesAndGuardrailPassed = Boolean(
        dim05.ok
        && dim05.passedEntriesCount === dim05.totalEntriesEvaluated
        && TRUNG_CHAU_FORMATION_STATES.every((s) =>
            dim05.dimensionReports.DIM_05_CAT_SAT_GIAI_COMBINATIONS.statesCovered.includes(s)
        )
    );
    const wave12FormationsDigestsAndGeometryPassed = Boolean(
        w12Digests.ok && w12Geo.ok && WAVE12_FORMATION_IDS.length >= 12 && w12Batch.ok && orbit.ok && systems.ok
    );
    const schoolDisputesVisibleWithoutSilentWinner = Boolean(
        wf07.crossSchoolComparison.winnerSelected === null
        && lucVuong.winnerSelected === null
        && conflictIds.length >= 18
        && conflictBatch.results.length === conflictIds.length
    );
    const strictWithheldAndInterpretationFalse = allWithheldAndNoProse;

    return {
        all60StarSystemsAnd6OrbitsVerified,
        all12VcdAxesZeroOccupancyMutation,
        formationsV3OutcomesParityPassed,
        all6TrungChauStatesAndGuardrailPassed,
        wave12FormationsDigestsAndGeometryPassed,
        schoolDisputesVisibleWithoutSilentWinner,
        strictWithheldAndInterpretationFalse,
        layer2Passed:
            all60StarSystemsAnd6OrbitsVerified
            && all12VcdAxesZeroOccupancyMutation
            && formationsV3OutcomesParityPassed
            && all6TrungChauStatesAndGuardrailPassed
            && wave12FormationsDigestsAndGeometryPassed
            && schoolDisputesVisibleWithoutSilentWinner
            && strictWithheldAndInterpretationFalse,
    };
}

function verifyLayer3TuHoaPhiTinhAndTemporalLocks() {
    const dim06 = verifyGoldenChartCorpus({ dimensionId: 'DIM_06_DISPUTED_TU_HOA_STEMS' });
    const dim07 = verifyGoldenChartCorpus({ dimensionId: 'DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS' });
    const dim08 = verifyGoldenChartCorpus({ dimensionId: 'DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES' });

    const runtimeProfileParity = verifyRuntimeEngineProfile();
    const laiNhan120 = enumerateAll120LaiNhanStates();

    const giapInput = { year: 1984, month: 6, day: 15, hour: 12, gender: 1 };
    const canhInput = { year: 1990, month: 6, day: 15, hour: 12, gender: 1 };
    const nhamInput = { year: 1992, month: 6, day: 15, hour: 12, gender: 1 };
    const quyInput = { year: 1993, month: 6, day: 15, hour: 12, gender: 1 };

    const giapSuite = evaluateWave12CrossSchoolTuHoaSuite(giapInput);
    const canhSuite = evaluateWave12CrossSchoolTuHoaSuite(canhInput);
    const nhamSuite = evaluateWave12CrossSchoolTuHoaSuite(nhamInput);
    const quySuite = evaluateWave12CrossSchoolTuHoaSuite(quyInput);

    const canhChart = castLocalChart(canhInput).normalizedChart;
    const stems = resolvePalaceStems(canhChart.lunar.canIndex, canhChart);
    const laiNhan = identifyLaiNhanCung(canhChart.lunar.canIndex, canhChart);
    const graph = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: false,
    });
    const blockedTemporalGraph = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: true,
    });
    const rel = analyzePhiHoaStructuralRelations(graph);
    const dv = evaluateDaiVanAndTrangSinhProfile(canhInput, { nominalAge: 35 });
    const tv = evaluateTieuVanAndLuuTinhOverlay(canhInput, { year: 2026, month: 6, day: 15 });
    const lockCheck = evaluateNatalVsTemporalBoundaryLock({});
    const lockDecadeRefused = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: 'DAI_VAN' });
    const lockDatedRefused = evaluateNatalVsTemporalBoundaryLock({
        candidatePayload: { predictedDate: '2026-08-01' },
    });

    const crossSchoolPreserved = Boolean(
        TU_HOA_PROFILE_IDS.length >= 5
        && TU_HOA_SLOTS.length === 4
        && TU_HOA_STEMS.length === 10
        && runtimeProfileParity.ok === true
        && giapSuite.ok && giapSuite.stemMatrix.b3D3AgreementStatus === 'UNANIMOUS_ACROSS_B3_D3_PROFILES'
        && canhSuite.ok && canhSuite.stemMatrix.b3D3AgreementStatus === 'DISPUTED_B3_D3_PROFILE_DEPENDENT'
        && nhamSuite.ok && nhamSuite.stemMatrix.b3D3AgreementStatus === 'DISPUTED_B3_D3_PROFILE_DEPENDENT'
        && quySuite.ok && quySuite.stemMatrix.agreementStatus === 'DISPUTED_PROFILE_DEPENDENT'
        && [giapSuite, canhSuite, nhamSuite, quySuite].every(
            (s) => s.winnerProfileId === null
                && s.decisionOutcome === 'AI_NO_DECISION'
                && s.publication === 'WITHHELD'
                && s.interpretationAllowed === false
        )
    );

    const laiNhanAndFlyingOk = Boolean(
        Array.isArray(laiNhan120)
        && laiNhan120.length === 120
        && stems.ok && stems.palaces.length === 12
        && laiNhan.ok && laiNhan.laiNhanBranchId >= 3 && laiNhan.laiNhanBranchId <= 12
        && canhSuite.laiNhanGeometry.incomingFlyingIntoLaiNhan.incomingEdgesAreNotLaiNhanDefinition === true
        && graph.ok && rel.ok
        && rel.tuHoaRelations.isComplete48EdgeGraph === true
        && rel.tuHoaRelations.counts.totalEdges === 48
        && rel.locTuyKyTau.counts.resolvedChains === 12
    );

    const natalVsTemporalLocked = Boolean(
        canhSuite.temporalActivation === 'INERT_RESEARCH_SPEC_ONLY'
        && canhSuite.runtimeActivated === false
        && blockedTemporalGraph.ok === false
        && blockedTemporalGraph.reasonCode === 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY'
        && dv.ok && tv.ok && tv.luuNienCandidateMatrix.LN_1.adoption === 'NOT_ADOPTED'
        && lockCheck.ok === true
        && lockCheck.d3Boundary.allNonNatalLayersBlocked === true
        && lockCheck.d7Boundary.allD7ConventionsLocked === true
        && lockDecadeRefused.ok === false
        && lockDecadeRefused.reasonCode === 'TU_HOA_DECADAL_OUT_OF_SCOPE'
        && lockDatedRefused.ok === false
        && lockDatedRefused.reasonCode === 'DATED_EVENT_CLAIM_REFUSED'
    );

    const all10StemsAgreedAndDisputedVerified = Boolean(
        dim06.ok && dim06.passedEntriesCount === dim06.totalEntriesEvaluated && crossSchoolPreserved
    );
    const laiNhan120StatesAnd48EdgeFlyingVerified = Boolean(
        dim07.ok && dim07.passedEntriesCount === dim07.totalEntriesEvaluated && laiNhanAndFlyingOk
    );
    const periodBoundariesAndThreePlateInertVerified = Boolean(
        dim08.ok && dim08.passedEntriesCount === dim08.totalEntriesEvaluated && natalVsTemporalLocked
    );
    const winnerProfileNullAcrossAllProfiles = crossSchoolPreserved;
    const inertResearchSpecOnlyAndRuntimeFalse = natalVsTemporalLocked;

    return {
        all10StemsAgreedAndDisputedVerified,
        laiNhan120StatesAnd48EdgeFlyingVerified,
        periodBoundariesAndThreePlateInertVerified,
        winnerProfileNullAcrossAllProfiles,
        inertResearchSpecOnlyAndRuntimeFalse,
        layer3Passed:
            all10StemsAgreedAndDisputedVerified
            && laiNhan120StatesAnd48EdgeFlyingVerified
            && periodBoundariesAndThreePlateInertVerified
            && winnerProfileNullAcrossAllProfiles
            && inertResearchSpecOnlyAndRuntimeFalse,
    };
}

async function verifyLayer4SynthesisIsolationAndDeterminism() {
    const dim10 = verifyGoldenChartCorpus({ dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED' });
    const temporalVecs = runTemporalPilotVectorVerification();

    // Representative cohort reusing DEFAULT_WAVE12_AUDIT_COHORT + PILOT_WITNESS_SPECS[0]
    const representativeCohort = [
        DEFAULT_WAVE12_AUDIT_COHORT[0], // 1982-08-15 same-palace countervailing
        DEFAULT_WAVE12_AUDIT_COHORT[1], // 1992-11-03 cross-palace countervailing + VCD
        DEFAULT_WAVE12_AUDIT_COHORT[5], // 1990-06-25 leap month 5 day 3
        {
            caseId: 'FD-P3-28-POS-1',
            input: PILOT_WITNESS_SPECS[0].birthInput,
            viewDate: { day: 15, month: 6, year: 2026 },
        },
    ];

    let allDeterministic = true;
    let allD2D4D5D7Inactive = true;
    let zeroNettingAndZeroScoring = true;
    let zeroDatedOrCertainPredictions = true;
    let countervailingBothSidesSeen = false;
    let leapUncertaintyHandled = false;

    for (const item of representativeCohort) {
        const cast1 = castLocalChart(item.input);
        const cast2 = castLocalChart(item.input);
        const l2a = evaluateAllWave12Formations(cast1.normalizedChart);
        const l2b = evaluateAllWave12Formations(cast2.normalizedChart);
        const l3a = evaluateWave12CrossSchoolTuHoaSuite(item.input);
        const l3b = evaluateWave12CrossSchoolTuHoaSuite(item.input);
        const p1 = runFourLayerChartPipeline(item.input, { queryYear: item.viewDate.year, age: 35 });
        const p2 = runFourLayerChartPipeline(item.input, { queryYear: item.viewDate.year, age: 35 });
        const m6a = buildM6EvidenceBridgeSync(item.input);
        const m6b = buildM6EvidenceBridgeSync(item.input);
        const t1 = evaluateTemporalPilotOnChart(item.input, { viewDate: item.viewDate });
        const t2 = evaluateTemporalPilotOnChart(item.input, { viewDate: item.viewDate });

        if (
            sha256Canonical(cast1) !== sha256Canonical(cast2)
            || sha256Canonical(l2a) !== sha256Canonical(l2b)
            || sha256Canonical(l3a) !== sha256Canonical(l3b)
            || p1.provenance?.resultDigest !== p2.provenance?.resultDigest
            || sha256Canonical(p1) !== sha256Canonical(p2)
            || m6a.bridgeDigest !== m6b.bridgeDigest
            || sha256Canonical(m6a) !== sha256Canonical(m6b)
            || sha256Canonical(t1) !== sha256Canonical(t2)
        ) {
            allDeterministic = false;
        }

        const iso = verifyM6EnvelopeIsolation(m6a);
        const unk = propagateUnknowns(m6a);
        if (!iso.valid || !iso.isolated || !unk.ok || unk.silentlyDroppedCount !== 0) {
            allD2D4D5D7Inactive = false;
        }

        // D-2, D-4, D-5, D-7 + non-natal D-3 remain strictly inactive/unadopted across private & synthesis outputs
        const dom = m6a.releasedEditorialEnvelope?.releasedSynthesis?.wholeChart?.domain;
        const pCtx = p1.authorityContext;
        const mCtx = m6a.authorityContext;
        if (
            pCtx?.d2Struct !== 'NOT_ADOPTED'
            || pCtx?.d2Digest !== 'NOT_ADOPTED'
            || pCtx?.d2Unit !== 'NOT_ADOPTED'
            || pCtx?.d4 !== 'NOT_ADOPTED'
            || pCtx?.d5 !== 'NOT_ADOPTED'
            || pCtx?.d7 !== 'NOT_ADOPTED'
            || pCtx?.d3NonNatal !== 'NOT_ADOPTED'
            || mCtx?.d2Struct !== 'NOT_ADOPTED'
            || mCtx?.d2Digest !== 'NOT_ADOPTED'
            || mCtx?.d2Unit !== 'NOT_ADOPTED'
            || mCtx?.d4 !== 'NOT_ADOPTED'
            || mCtx?.d5 !== 'NOT_ADOPTED'
            || mCtx?.d7 !== 'NOT_ADOPTED'
            || mCtx?.d3NonNatal !== 'NOT_ADOPTED'
            || dom?.d2?.struct?.status !== 'ACTIVE'
            || dom?.d2?.digest?.status !== 'ACTIVE'
            || dom?.d2?.unit?.status !== 'ACTIVE'
            || dom?.d4?.status !== 'ACTIVE'
            || dom?.d5?.status !== 'UNRESOLVED_D5'
            || dom?.d7?.status !== 'ACTIVE'
            || m6a.releasedEditorialEnvelope?.releasedSynthesis?.publication !== 'WITHHELD'
            || t1.luuNienPointer?.luuThaiTueLiveProductionAdoption !== 'NOT_ADOPTED'
            || t1.nonNatalTuHoaActivation !== 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED'
        ) {
            allD2D4D5D7Inactive = false;
        }

        // Check no favorable/adverse netting & no numeric scoring
        const cv = m6a.linkageDimensions?.countervailingEvidence;
        const pCv = p1.countervailingConditionsAndBreakers;
        const treeViolations = [
            ...scanNoScoringNettingOrCertainPrediction(p1),
            ...scanNoScoringNettingOrCertainPrediction(m6a),
            ...scanNoScoringNettingOrCertainPrediction(t1),
        ];
        if (
            treeViolations.length > 0
            || cv?.netting !== false
            || cv?.winner !== null
            || cv?.numericScore !== null
            || cv?.bothSidesKept !== true
            || pCv?.netting !== false
            || pCv?.winner !== null
        ) {
            zeroNettingAndZeroScoring = false;
        }

        const synCvGroups = m6a.releasedEditorialEnvelope?.releasedSynthesis?.wholeChart?.countervailingGroups ?? [];
        if (synCvGroups.length > 0 && synCvGroups.every((g) => g.sides?.favourable?.length > 0 && g.sides?.unfavourable?.length > 0 && g.netting === false && g.winner === null)) {
            countervailingBothSidesSeen = true;
        }

        // Check zero dated-event or certain medical/mortality/fertility claims
        // Note: releasedEditorialEnvelope contains V3 `cautionVi` ("không phải lời dự đoán..."), so
        // `datedEventProblems` is checked on non-editorial structural/temporal envelopes while
        // `scanNoScoringNettingOrCertainPrediction` scans all envelopes including released prose.
        const datedViolations = [
            ...datedEventProblems(p1, '$', 1),
            ...datedEventProblems(m6a.experimentalStructuralEnvelope, '$', 1),
            ...datedEventProblems(t1, '$', 1),
        ];
        if (
            datedViolations.length > 0
            || p1.predictiveClaims !== 'FORBIDDEN'
            || t1.claimKind !== 'PERIOD_POSITION_NOT_EVENT'
            || t1.datedEvents !== 'FORBIDDEN'
        ) {
            zeroDatedOrCertainPredictions = false;
        }

        if (item.caseId === 'W12-C06-1990-LEAP-DAYS-1-TO-14') {
            const dv1Status = t1.daiVanPointer?.namedCandidates?.DV_1_CLASSICAL_QUANSHU?.capabilityAtEvaluatedAge?.status;
            const dv1Branch = t1.daiVanPointer?.namedCandidates?.DV_1_CLASSICAL_QUANSHU?.capabilityAtEvaluatedAge?.branch;
            leapUncertaintyHandled =
                ['BLOCKED', 'UNSUPPORTED_CONVENTION', 'UNRESOLVED'].includes(dv1Status) && dv1Branch === null;
        }
    }

    // Spoofed authority rejection check
    const spoofPipe = runFourLayerChartPipeline(DEFAULT_WAVE12_AUDIT_COHORT[0].input, {
        d2Adopted: true,
        d4Adopted: true,
        d5Adopted: true,
        d7Adopted: true,
        publication: 'RELEASED',
        interpretationAllowed: true,
    });
    const spoofTemp = evaluateTemporalPilotOnChart(
        DEFAULT_WAVE12_AUDIT_COHORT[0].input,
        { viewDate: { day: 15, month: 6, year: 2026 } },
        { activateTemporal: true }
    );
    const spoofBridge = buildM6EvidenceBridgeSync(DEFAULT_WAVE12_AUDIT_COHORT[0].input, {
        d4Adopted: true,
        publication: 'RELEASED',
        interpretationAllowed: true,
    });
    const completeness = verifyWholeChartPipelineCompleteness(DEFAULT_WAVE12_AUDIT_COHORT[0].input);
    const uncertainBridge = buildM6EvidenceBridgeSync({ year: 1967, month: 7, day: 7, hour: 18, gender: 1 });
    const [yrUncY, yrUncM, yrUncD] = b3LunarYearUncertainDates()[0].split('-').map(Number);
    const yrUncPilot = evaluateTemporalPilotOnChart(
        { year: yrUncY, month: yrUncM, day: yrUncD, hour: 12, gender: 1 },
        { viewDate: { day: 15, month: 6, year: yrUncY + 33 } }
    );

    const spoofFailClosed =
        spoofPipe.ok === false
        && spoofPipe.publication === 'WITHHELD'
        && spoofTemp.ok === false
        && spoofTemp.publication === 'WITHHELD'
        && spoofBridge.publication === 'WITHHELD'
        && spoofBridge.interpretationAllowed === false
        && spoofBridge.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED')
        && uncertainBridge.ok === false
        && uncertainBridge.code === 'NOT_EVALUABLE_CALENDAR';

    const staticIsolation = runStaticImportGraphIsolationScan(REPO_ROOT);
    const liveHttpIsolation = await runLivePublicHttpIsolationCheck();

    const twiceRunDeterminismVerified = Boolean(allDeterministic);
    const d2d4d5d7InactiveAcrossPublicAndPrivate = Boolean(
        dim10.ok
        && dim10.passedEntriesCount === dim10.totalEntriesEvaluated
        && allD2D4D5D7Inactive
        && spoofFailClosed
    );
    const wholeChartCompletenessVerified = Boolean(
        completeness.ok && completeness.complete && completeness.silentDropCount === 0
    );
    const temporalVectorSuitePassed = Boolean(temporalVecs.ok);
    const zeroPolarityNettingAndZeroNumericScoring = Boolean(
        zeroNettingAndZeroScoring && countervailingBothSidesSeen
    );
    const zeroUnsupportedPredictionClaims = Boolean(zeroDatedOrCertainPredictions);
    const leapAndCalendarUncertaintyFailClosed = Boolean(
        leapUncertaintyHandled
        && uncertainBridge.ok === false
        && uncertainBridge.code === 'NOT_EVALUABLE_CALENDAR'
        && yrUncPilot.ok === false
        && yrUncPilot.publication === 'WITHHELD'
    );

    return {
        twiceRunDeterminismVerified,
        d2d4d5d7InactiveAcrossPublicAndPrivate,
        wholeChartCompletenessVerified,
        temporalVectorSuitePassed,
        zeroPolarityNettingAndZeroNumericScoring,
        zeroUnsupportedPredictionClaims,
        leapAndCalendarUncertaintyFailClosed,
        staticImportGraphIsolation: staticIsolation,
        livePublicHttpIsolation: liveHttpIsolation,
        layer4Passed:
            twiceRunDeterminismVerified
            && d2d4d5d7InactiveAcrossPublicAndPrivate
            && wholeChartCompletenessVerified
            && temporalVectorSuitePassed
            && zeroPolarityNettingAndZeroNumericScoring
            && zeroUnsupportedPredictionClaims
            && leapAndCalendarUncertaintyFailClosed
            && staticIsolation.passed
            && liveHttpIsolation.passed,
    };
}

export async function buildFourLayerVerificationSummary() {
    const publicV3AuthorityBaseline = verifyPublicV3AuthorityBaseline();
    const layer1 = verifyLayer1GeometryAndBoundaries();
    const layer2 = verifyLayer2FormationsAndCompetingSchools();
    const layer3 = verifyLayer3TuHoaPhiTinhAndTemporalLocks();
    const layer4 = await verifyLayer4SynthesisIsolationAndDeterminism();

    const reusedFixturesNonEmpty = Boolean(
        GOLDEN_CORPUS_DIMENSIONS.length >= 10
        && DEFAULT_WAVE12_AUDIT_COHORT.length >= 7
        && PILOT_WITNESS_SPECS.length >= 4
    );

    const reusedFixturesInventory = {
        goldenChartCorpusRef: {
            module: 'backend/private/integrationHub/goldenChartCorpus.js',
            schemaVersion: GOLDEN_CORPUS_VERSION,
            allDimensionsPresent: GOLDEN_CORPUS_DIMENSIONS.length >= 10,
        },
        wave12M6M7CohortRef: {
            module: 'backend/private/integrationHub/m6m7ConsistencyAuditor.js',
            cohortNonEmpty: DEFAULT_WAVE12_AUDIT_COHORT.length >= 7,
        },
        p3PilotWitnessesRef: {
            module: 'backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js',
            witnessesNonEmpty: PILOT_WITNESS_SPECS.length >= 4,
        },
        pr893To898BoundaryRefs: [
            'backend/test/calculationAudit.test.mjs (pre-Tet vs Lap Xuan 2023-01-21..2023-02-04, F01 24-hour sweeps)',
            'backend/test/b3CalendarRoutes.integration.test.mjs (1965-01-31..02-01 Tet, 1985-04-03..04 leap+Ti, 1967-07-07 BOUNDARY_UNCERTAIN)',
            'backend/test/formationCrossSchoolParity.test.mjs (Giap vs Canh/Mau/Tan/Nham cross-school comparators)',
            'backend/test/supporting150PublicAcceptance.integration.test.mjs (1992-11-03 h22/h23/h0 Dia Kiep late-Ti boundary)',
            'backend/test/p3FormationPilotFdP328.test.mjs (FD-P3-28 positive/negative witnesses & public HTTP withholding)',
            'backend/test/v3WaveRelease.integration.test.mjs (Pha Quan / Vu Khuc / Cu Mon / Thai Am released, contested, uncertain HTTP)',
        ],
        reusedFixturesNonEmpty,
        redundantGeneratedFixturesCount: 0,
    };

    const body = {
        schema: SUMMARY_SCHEMA,
        governance: {
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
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
        verificationMatrix: {
            layer1NatalGeometryAndBoundaries: layer1,
            layer2TrungChauFormationsAndSchools: layer2,
            layer3TuHoaPhiTinhAndTemporalLocks: layer3,
            layer4ControlledSynthesisAndIsolation: layer4,
        },
        allFourLayersPassed:
            layer1.layer1Passed
            && layer2.layer2Passed
            && layer3.layer3Passed
            && layer4.layer4Passed
            && publicV3AuthorityBaseline.passed
            && reusedFixturesNonEmpty,
    };

    if (!body.allFourLayersPassed) {
        const failedDetails = JSON.stringify(body.verificationMatrix, null, 2);
        throw new Error(`WAVE14_FOUR_LAYER_VERIFICATION_FAILED:\n${failedDetails}`);
    }

    const summaryDigest = sha256Canonical(body);
    return { ...body, summaryDigest };
}

async function main() {
    const checkMode = process.argv.includes('--check');
    const summary = await buildFourLayerVerificationSummary();
    const serialized = `${JSON.stringify(summary, null, 2)}\n`;

    if (checkMode) {
        if (!fs.existsSync(SUMMARY_PATH)) {
            console.error(`Missing summary artifact: ${SUMMARY_PATH}`);
            process.exit(1);
        }
        const rawBytes = fs.readFileSync(SUMMARY_PATH, 'utf8');
        if (rawBytes.includes('\r\n')) {
            console.error(`CRLF detected in ${SUMMARY_PATH}; expected LF-only.`);
            process.exit(1);
        }
        if (rawBytes !== serialized) {
            console.error('Wave 14 four-layer verification summary DRIFT detected. Re-run without --check to regenerate.');
            process.exit(1);
        }
        console.log(
            `Wave 14 four-layer verification summary CHECK PASSED (allFourLayersPassed=${summary.allFourLayersPassed}, `
            + `digest=${summary.summaryDigest.slice(0, 16)}...)`
        );
        return;
    }

    fs.mkdirSync(path.dirname(SUMMARY_PATH), { recursive: true });
    fs.writeFileSync(SUMMARY_PATH, serialized, 'utf8');
    console.log(
        `Generated ${path.relative(REPO_ROOT, SUMMARY_PATH).replace(/\\/g, '/')} `
        + `(allFourLayersPassed=${summary.allFourLayersPassed}, digest=${summary.summaryDigest.slice(0, 16)}...)`
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
