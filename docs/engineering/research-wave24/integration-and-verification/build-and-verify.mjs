#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Anti 3 Wave 24 Cohort 4 (`[Anti3][Integration]`):
 * Workstreams H (`H01-H05`) & I (`I01-I08`) — Single-Writer Integration, M6/M7 `#986` Digest Lineage,
 * Public/Private HTTP Isolation, `#976` Cache Preservation, Cumulative Mathematical Reachability,
 * and Adversarial Security QA (`wave24-integration-and-verification.v1.json`).
 *
 * Modes:
 *   node docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs
 *     -> Generates/updates `wave24-integration-and-verification.v1.json` deterministically (LF-only).
 *   node docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs --check
 *     -> Recomputes all H01-H05 & I01-I08 checks and verifies byte-for-byte parity (exit 0).
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { createApp } from '../../../../backend/src/app.js';
import {
    b3LunarYearUncertainDates,
    convertB3,
    isB3LunarYearUncertain,
} from '../../../../backend/src/calendar/b3Calendar.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { createV3Interpreter, defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

import { SEXAGENARY_TOTAL_STATES } from '../../../../backend/private/formationParity/index.js';
import { createInertSpecProbeToken } from '../../../../backend/private/formationsV3Ext/index.js';
import * as integrationHub from '../../../../backend/private/integrationHub/index.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
    auditPublicPayloadForPrivateLeaks,
} from '../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    EXTENDED_TU_HOA_PROFILES,
    UNATTESTED_FOLK_TU_HOA_SWAPS,
    createTemporalEvalContext,
    enumerateAll120LaiNhanStates,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateDaiVanAndTrangSinhProfileWithContext,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTieuVanAndLuuTinhOverlayWithContext,
    evaluateTrungChauThreePlateOverlay,
    evaluateTrungChauThreePlateOverlayWithContext,
    getContextTemporalEvaluation,
    inspectCrossSchoolTuHoaStemMatrix,
} from '../../../../backend/private/phiTinh/index.js';
import {
    EXTENDED_FORMATIONS_PARTITION_INVARIANT,
    SIXTY_STAR_SYSTEM_IDS,
    TRUNG_CHAU_ORBITS,
    TWELVE_VCD_AXIS_IDS,
    verifyTrungChau63CatalogDisposition,
} from '../../../../backend/private/trungChau60/index.js';
import {
    REPORT_PATH as WAVE12_M6M7_REPORT_PATH,
    buildWave12ConsistencyReport,
} from '../../research-wave12/m6m7-private-consistency/build-and-verify.mjs';
import { verifyHistoricalJsonDigest } from '../../../../scripts/qa/liveReleaseInvariants.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const ARTIFACT_PATH = path.join(__dirname, 'wave24-integration-and-verification.v1.json');
export const README_PATH = path.join(__dirname, 'README.md');
export const ARTIFACT_SCHEMA = 'b3.research-wave24.integration-and-verification/1';

export const WAVE23_HANDOFF_REL_PATH =
    'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json';
export const COHORT1_AUDIT_REL_PATH =
    'docs/engineering/research-wave24/formations-gaps-and-parity/wave24-formations-reconciliation.v1.json';
export const COHORT2_AUDIT_REL_PATH =
    'docs/engineering/research-wave24/phitinh-tuhoa-temporal/wave24-phitinh-temporal-audit.v1.json';
export const COHORT3_AUDIT_REL_PATH =
    'docs/engineering/research-wave24/controlled-synthesis-axes/wave24-controlled-synthesis-audit.v1.json';
export const WAVE12_M6M7_REPORT_REL_PATH =
    'docs/engineering/research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json';

export const EXPECTED_PINS = Object.freeze({
    wave23HandoffPackageSha256: '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545',
    d01ProofReceiptSha256: '1d1349c8ac454f906bec1ec02ea72bd45c68a6cacbd85a89e8438e79657d7a32',
    d02ProofReceiptSha256: '5567dcca05f74f5bd631c202473f357a26cc3b68cae38c2d74554f61a8674c6d',
    d03ProofReceiptSha256: '189d324b79a1a9c7f3b56776b621fd85d5ff8cd8835b3ae2848dd595e2a72bb2',
    cohort1FormationsPackageSha256: '8ab829e533212fcf019e7585b2678088393e04907bf9a4f356eca0ab58b922f5',
    cohort2PhiTinhArtifactSha256: 'bc93db29509d3d605b16dfa7144860109c7db56ad40695dc967780480f78af4e',
    cohort3SynthesisArtifactSha256: 'e46f0f392a48597a8c3ee9f355456aa1698a0fa01a05b081bed000946ae44d56',
    wanli1607PackageSha256: 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1',
});

export const REQUIRED_WAVE24_BARREL_EXPORTS = Object.freeze({
    cohort1Formations: Object.freeze([
        'WAVE24_RECONCILIATION_SCHEMA',
        'WAVE23_HANDOFF_RELATIVE_PATH',
        'WAVE23_HANDOFF_PACKAGE_SHA256',
        'WAVE23_D01_PROOF_RECEIPT_SHA256',
        'FROZEN_COMBO41_REVIEW_B_RELATIVE_PATH',
        'WAVE24_GOVERNANCE_LOCKS',
        'WAVE24_GAP_RECONCILIATION_MATRIX_24',
        'WAVE24_COMBO41_SPLIT_CATALOG',
        'loadPinnedWave23D01Handoff',
        'verifyWave23FormationHandoffPin',
        'verifyCombo01LocTonKinhDaInvariant',
        'evaluateWm22Combo01TuPhu',
        'evaluateWm22Combo03CoNguyetDongLuong',
        'verifyCombo10MaoCoHostInvariant',
        'evaluateWm22Combo10NhatChieuLoiMon',
        'verifyCombo09HoiSoleMajorInvariant',
        'evaluateWm22Combo09NguyetLangThienMon',
        'verifyCombo18NhiHopInvariant',
        'evaluateWm22CoexistenceCombo18And25',
        'verifyVcdZeroDoubleEmptyInvariant',
        'evaluateWm22VoChinhDieuCanonical',
        'verifyCombo41MathematicalProofs',
        'evaluateCombo41SplitFormations',
        'verifyCombo46OppositeTrineAlgebraicTheorem',
        'evaluateCombo46ParityAudit',
        'verifyCombo13And14ThinTuatSoleInvariant',
        'evaluateWm22HoaLinhThamCanonical',
        'verifyCombo22PhuRingWrapAroundInvariant',
        'evaluateWm22Combo22ThienTuongFlankCanonical',
        'verifyTuongSatZeroOverlapInvariant',
        'evaluateWm22ThatSatVsSatPhaThamCanonical',
        'verifyTaPhuThanImpossibleConjunction',
        'evaluateWm22MenhThanPhucDiExt',
        'evaluateWm22Combo41bTemporalCoexistence',
        'evaluateWave24Combo21Consumption',
        'verifyWave24Implemented11AndDeprecated4',
        'verifyAllWave24MathematicalInvariants',
        'evaluateAllWave24ReconciledFormations',
        'evaluatePrivateExtendedAndWave24Formations',
    ]),
    cohort2TemporalWpq: Object.freeze([
        'TEMPORAL_WPQ_CONTRACT_ID',
        'TEMPORAL_WPQ_SCHEMA',
        'TEMPORAL_WPQ_GOVERNANCE_LOCKS',
        'WPQ_PREDICATE_CONTRACT_REGISTRY',
        'NAM_BAC_DAU_STAR_CLASSIFICATION',
        'NHAT_LUC_VS_KHI_SO_VI_12',
        'D3_OWNER_DECISION_OPTIONS_4',
        'UNATTESTED_FOLK_TU_HOA_SWAPS',
        'auditUnattestedFolkTuHoaVariants',
        'inspectWpqTemporalContractMapping',
        'evaluateClassicalFiveYearNamBacDauSplit',
        'evaluateDauQuanAndLeapBoundaryContract',
        'evaluateAllWpqTemporalPredicates',
    ]),
    cohort2SongLocSongKy: Object.freeze([
        'SONG_LOC_SONG_KY_CONTRACT_ID',
        'SONG_LOC_SONG_KY_SCHEMA',
        'NHI_HOP_BRANCH_PARTNERS',
        'SONG_LOC_SONG_KY_GOVERNANCE_LOCKS',
        'evaluateNatalStaticSongLocAndKyAntecedents',
        'evaluateSongLocAndSongKyContract',
    ]),
    cohort2Wanli1607AndContext: Object.freeze([
        'WANLI_1607_COMPARISON_SCHEMA',
        'WANLI_1607_SOURCE_ID',
        'WANLI_1607_UPSTREAM_SCHEMA',
        'WANLI_1607_PACKAGE_SHA256',
        'WANLI_1607_DISPOSITION_COUNTS',
        'WANLI_1607_GOVERNANCE_LOCKS',
        'loadWanli1607ComparisonCorpus',
        'computeWanli1607StarAndMenhPositions',
        'inspectWanli1607HistoricalMatrix',
        'lookupWanli1607RecordByCell',
        'compareChartAgainstWanli1607Provenance',
        'MULTI_PLATE_PHI_TINH_SCHEMA',
        'MULTI_PLATE_SCHOOL_IDS',
        'MULTI_PLATE_GOVERNANCE_LOCKS',
        'evaluateMultiPlatePhiTinhInteractions',
        'evaluateMultiPlatePhiTinhInteractionsWithContext',
        'chartDigestLocal',
    ]),
    cohort3ControlledSynthesis: Object.freeze([
        'CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA',
        'CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA',
        'WAVE23_D03_HANDOFF_PIN',
        'CONTROLLED_SYNTHESIS_POLICY_INVARIANTS',
        'CONTROLLED_SYNTHESIS_PAIRED_AXES',
        'CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS',
        'CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES',
        'CONTROLLED_SYNTHESIS_PROVENANCE_TIERS',
        'CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES',
        'CONTROLLED_SYNTHESIS_EPISTEMIC_STATES',
        'CONTROLLED_SYNTHESIS_AXIS_CONTRACTS',
        'CONTROLLED_SYNTHESIS_RULE_CONTRACTS',
        'buildCanonicalSynthesisClaimIdentity',
        'deduplicateSynthesisClaims',
        'evaluateControlledSynthesisAxes',
        'evaluateControlledSynthesisRule',
        'buildControlledSynthesisDiagnostic',
        'auditControlledSynthesisDiagnostic',
    ]),
});

const LOCAL_PATH_LEAK_RE =
    /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/u;

const FORBIDDEN_EVALUATIVE_KEY_TOKENS = new Set([
    'score', 'scores', 'numericscore',
    'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios',
    'pct', 'percent', 'percentage', 'percentages',
    'point', 'points', 'prob', 'probability',
    'confidence', 'strength',
    'netpolarity', 'fortune', 'meaning', 'prose', 'advice',
    'datedevent', 'deathdate', 'eventdate', 'eventdates', 'eventday',
    'marriagedate', 'occursat', 'occurson', 'predicteddate', 'predictedevent', 'predictiondate', 'when',
]);

const FORBIDDEN_PUBLIC_HTTP_PATTERNS = Object.freeze([
    /b3\.private[.-]/i,
    /b3\.formations-ast\/3-ext/i,
    /wave24FormationsReconciliation/i,
    /temporalWpqContracts/i,
    /songLocAndSongKyContracts/i,
    /wanli1607HistoricalComparison/i,
    /controlledSynthesisDiagnostic/i,
    /"controlledSynthesisAxes"\s*:/i,
    /SYNTH-AX-0[1-7]/,
    /R-AX0[1-7]-0[1-3]/,
    /WPQ-0[1-8]/,
    /A3-D02-SONG-LOC-SONG-KY/,
    /EXT_WANLI_XU_DAOZANG_ZWDSS_1607/,
    /m6m7ConsistencyAuditor/i,
]);

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    for (const key of Object.getOwnPropertyNames(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

export function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

export function exactAnd(boolMap) {
    const entries = Object.entries(boolMap);
    return entries.length > 0 && entries.every(([, v]) => v === true);
}

export function collectForbiddenEvaluativeKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectForbiddenEvaluativeKeys(item, `${pathLabel}[${idx}]`, out));
        return out;
    }
    for (const key of Object.keys(value)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const tokens = key
            .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
        if (FORBIDDEN_EVALUATIVE_KEY_TOKENS.has(folded) || tokens.some((tok) => FORBIDDEN_EVALUATIVE_KEY_TOKENS.has(tok))) {
            out.push(`${pathLabel}.${key}`);
        }
        collectForbiddenEvaluativeKeys(value[key], `${pathLabel}.${key}`, out);
    }
    return out;
}

export function checkFileLfAndPathHygiene(absPath) {
    if (!fs.existsSync(absPath)) {
        return { exists: false, crlfClean: false, singleTrailingLf: false, noLocalPathLeak: false, passed: false };
    }
    const buf = fs.readFileSync(absPath);
    const crlfClean = !buf.includes(0x0d);
    const singleTrailingLf = buf.length >= 2 && buf.at(-1) === 0x0a && buf.at(-2) !== 0x0a;
    const text = buf.toString('utf8');
    const noLocalPathLeak = !LOCAL_PATH_LEAK_RE.test(text);
    return {
        exists: true,
        crlfClean,
        singleTrailingLf,
        noLocalPathLeak,
        passed: crlfClean && singleTrailingLf && noLocalPathLeak,
    };
}

function walkRuntimeFiles(dirAbs) {
    if (!fs.existsSync(dirAbs)) return [];
    const out = [];
    for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build' || entry.name.startsWith('.')) {
            continue;
        }
        const full = path.join(dirAbs, entry.name);
        if (entry.isDirectory()) {
            out.push(...walkRuntimeFiles(full));
        } else if (
            entry.isFile()
            && /\.(?:m?js|cjs|jsx|ts|tsx|json)$/u.test(entry.name)
            && !/\.(?:test|spec)\.[cm]?[jt]sx?$/u.test(entry.name)
        ) {
            out.push(full);
        }
    }
    return out;
}

function stripJsComments(source) {
    return source
        .replace(/\/\*[\s\S]*?\*\//gu, '')
        .replace(/(^|[^:\\])\/\/.*$/gmu, '$1');
}

export function runStaticIsolationScan(repoRoot = REPO_ROOT) {
    const backendSrcFiles = walkRuntimeFiles(path.join(repoRoot, 'backend', 'src'));
    const frontendSrcFiles = walkRuntimeFiles(path.join(repoRoot, 'frontend', 'src'));
    const serverFile = path.join(repoRoot, 'backend', 'server.js');
    const dockerfilePath = path.join(repoRoot, 'deploy', 'backend.Dockerfile');

    const privateImportRx =
        /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/u;
    const wave24PrivateSymbolRx =
        /\b(?:formationsV3Ext|formationParity|trungChau60|supportingBridge|supportingWave6|unifiedEvidenceV2|integrationHub|wholeChartPipeline|m6EvidenceBridge|temporalPilot|m6m7ConsistencyAuditor|goldenChartCorpus|wave24FormationsReconciliation|temporalWpqContracts|songLocAndSongKyContracts|wanli1607HistoricalComparison|controlledSynthesisDiagnostic|evaluateAllWave24ReconciledFormations|evaluateAllWpqTemporalPredicates|evaluateSongLocAndSongKyContract|compareChartAgainstWanli1607Provenance|evaluateControlledSynthesisAxes|evaluateControlledSynthesisRule)\b/u;

    const synthRouteRel = 'backend/src/routes/structuralSynthesisRoutes.js';
    const synthRouteAllowedLineRx = /^\s*(?:'(?:trungChau60|formationsV3Ext|formationParity)'|\/m6m7ConsistencyAuditor\/i),?\s*$/;
    const backendViolations = [];
    for (const f of [...backendSrcFiles, ...(fs.existsSync(serverFile) ? [serverFile] : [])]) {
        const rel = path.relative(repoRoot, f).replace(/\\/g, '/');
        const raw = fs.readFileSync(f, 'utf8');
        const stripped = f.endsWith('.json') ? raw : stripJsComments(raw);
        if (privateImportRx.test(stripped)) { backendViolations.push(rel); continue; }
        const rawLines = raw.split('\n').filter((line) => wave24PrivateSymbolRx.test(line));
        if (rel === synthRouteRel && rawLines.length && rawLines.every((line) => synthRouteAllowedLineRx.test(line))) continue;
        if (wave24PrivateSymbolRx.test(stripped)) {
            backendViolations.push(rel);
        }
    }

    const frontendViolations = [];
    for (const f of frontendSrcFiles) {
        const raw = fs.readFileSync(f, 'utf8');
        const stripped = f.endsWith('.json') ? raw : stripJsComments(raw);
        if (privateImportRx.test(stripped) || wave24PrivateSymbolRx.test(stripped)) {
            frontendViolations.push(path.relative(repoRoot, f).replace(/\\/g, '/'));
        }
    }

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
            && !wave24PrivateSymbolRx.test(dockerText)
            && copyLines.every((l) => !/\bprivate\b/i.test(l) && !/\bresearch-wave24\b/i.test(l));
    }

    const checks = {
        backendSrcScannedNonEmpty: backendSrcFiles.length > 0 && fs.existsSync(serverFile),
        frontendSrcScannedNonEmpty: frontendSrcFiles.length > 0,
        zeroBackendViolations: backendViolations.length === 0,
        zeroFrontendViolations: frontendViolations.length === 0,
        dockerfileClean,
    };

    return {
        checks,
        backendViolations,
        frontendViolations,
        passed: exactAnd(checks),
    };
}

export async function runLiveHttpIsolationGuard(repoRoot = REPO_ROOT) {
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

    const { port } = server.address();
    const requestJsonOnPort = (targetPort, method, routePath, body) =>
        new Promise((resolve, reject) => {
            const payload = body !== undefined ? Buffer.from(JSON.stringify(body), 'utf8') : null;
            const req = http.request(
                {
                    hostname: '127.0.0.1',
                    port: targetPort,
                    path: routePath,
                    method,
                    headers: payload
                        ? { 'Content-Type': 'application/json', 'Content-Length': String(payload.length) }
                        : {},
                },
                (res) => {
                    const chunks = [];
                    res.on('data', (c) => chunks.push(c));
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
    const requestJson = (method, routePath, body) => requestJsonOnPort(port, method, routePath, body);

    let isolatedServer = null;
    try {
        const generalMajorIndex = await requestJson('GET', '/api/stars');
        const generalSupportingIndex = await requestJson('GET', '/api/supporting-stars');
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

        let unreleasedCell = null;
        for (const entry of integrationHub.getGoldenChartCorpus().entries) {
            const chart = castLocalChart(entry.birthInput).normalizedChart;
            for (const palace of chart.palaces) {
                for (const star of palace.stars) {
                    const key = `${star.starId}|${palace.functionId}`;
                    if (authorizedCellKeys.has(key)) continue;
                    if (releasedSupportingIds.has(star.starId)) {
                        unreleasedCell = {
                            birthInput: entry.birthInput,
                            starId: star.starId,
                            palaceId: palace.functionId,
                            generalRoute: `/api/supporting-stars/${star.starId}`,
                            isSupporting: true,
                        };
                        break;
                    }
                    if (releasedMajorIds.has(star.starId)) {
                        unreleasedCell = {
                            birthInput: entry.birthInput,
                            starId: star.starId,
                            palaceId: palace.functionId,
                            generalRoute: `/api/stars/${star.starId}`,
                            isSupporting: false,
                        };
                        break;
                    }
                }
                if (unreleasedCell) break;
            }
            if (unreleasedCell) break;
        }
        // When all 1,094/1,094 reachable major+supporting cells are released in defaultV3Release,
        // verify OD-UX-01 non-substitution against an isolated createApp() instance with empty V3 release.
        let unreleasedPort = port;
        if (!unreleasedCell) {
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
            unreleasedPort = isolatedServer.address().port;
            unreleasedCell = {
                birthInput: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
                starId: 'pha_quan',
                palaceId: 'menh',
                generalRoute: '/api/stars/pha_quan',
                isSupporting: false,
            };
        }

        const healthRes = await requestJson('GET', '/api/health');
        const unexposedWave24 = await requestJson('POST', '/api/private/wave24', {
            day: 15, month: 6, year: 1990, hour: 8, gender: 1,
        });
        const unexposedWholeChart = await requestJson('POST', '/api/private/whole-chart', {
            day: 15, month: 6, year: 1990, hour: 8, gender: 1,
        });
        const meaningsWithheld = await requestJson('GET', '/api/meanings/tu_vi');
        const generateChart = await requestJson('POST', '/api/charts/generate', {
            day: 6, month: 1, year: 1974, hour: 14, gender: 1,
        });
        const v3Positive = await requestJson('POST', '/api/released-interpretations/v3', {
            input: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        const v3NoApplicable = await requestJson('POST', '/api/released-interpretations/v3', {
            input: { day: 3, month: 11, year: 1992, hour: 22, gender: -1 },
            selection: { starId: 'dia_kiep', palaceId: 'menh' },
        });
        const v3Unreleased = await requestJsonOnPort(
            unreleasedPort,
            'POST',
            '/api/released-interpretations/v3',
            {
                input: unreleasedCell.birthInput,
                selection: { starId: unreleasedCell.starId, palaceId: unreleasedCell.palaceId },
            }
        );
        const v3SpoofedWave24Flags = await requestJson('POST', '/api/released-interpretations/v3', {
            input: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
            includeWave24Reconciliation: true,
            includeControlledSynthesisAxes: true,
            includeTemporalWpqContracts: true,
            d7Adopted: true,
        });
        const v3Uncertain1967 = await requestJson('POST', '/api/released-interpretations/v3', {
            input: { day: 7, month: 7, year: 1967, hour: 18, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        const v3Uncertain2117 = await requestJson('POST', '/api/released-interpretations/v3', {
            input: { day: 1, month: 2, year: 2117, hour: 12, gender: 1 },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        const v3WholeChart = await requestJson('POST', '/api/released-interpretations/v3/chart', {
            input: { day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
        });
        const contextualRes = await requestJson('POST', '/api/contextual-interpretations', {
            day: 6, month: 1, year: 1974, hour: 14, gender: 1,
        });
        const analyzeRes = await requestJson('POST', '/api/interpretations/analyze', {
            day: 25, month: 6, year: 1990, hour: 12, gender: -1,
        });
        const generalUnreleasedStar = unreleasedCell
            ? await requestJson('GET', unreleasedCell.generalRoute)
            : null;

        const responses = [
            healthRes,
            unexposedWave24,
            unexposedWholeChart,
            meaningsWithheld,
            generateChart,
            v3Positive,
            v3NoApplicable,
            ...(v3Unreleased ? [v3Unreleased] : []),
            v3SpoofedWave24Flags,
            v3Uncertain1967,
            v3Uncertain2117,
            v3WholeChart,
            contextualRes,
            analyzeRes,
            generalMajorIndex,
            generalSupportingIndex,
            ...(generalUnreleasedStar ? [generalUnreleasedStar] : []),
        ];

        let privateLeakHits = 0;
        let withheldLeakHits = 0;

        for (const r of responses) {
            const leakScan = auditPublicPayloadForPrivateLeaks(r.json, r.routePath);
            if (!leakScan.ok) {
                privateLeakHits += leakScan.leakedKeyCount + leakScan.leakedPatternCount;
            }
            for (const rx of FORBIDDEN_PUBLIC_HTTP_PATTERNS) {
                if (rx.test(r.text)) privateLeakHits += 1;
            }
            for (const d of withheldDigests) {
                if (r.text.includes(d)) withheldLeakHits += 1;
            }
            for (const cid of withheldCandidateIds) {
                if (r.text.includes(cid)) withheldLeakHits += 1;
            }
        }

        const generalTextSample = unreleasedCell
            ? (unreleasedCell.isSupporting
                ? generalUnreleasedStar?.json?.content?.sections?.[0]?.paragraphs?.[0] ?? ''
                : generalUnreleasedStar?.json?.content?.paragraphs?.[0] ?? '')
            : '';

        const liveActive = activeDecisions();
        const holdsInactive =
            !liveActive.has(DK.D2_STRUCT)
            && !liveActive.has(DK.D2_DIGEST)
            && !liveActive.has(DK.D2_UNIT)
            && !liveActive.has(DK.D4_A)
            && !liveActive.has('MDC-D4/1#D4-SYN')
            && !liveActive.has('MDC-D5/1#D5-VCD')
            && !liveActive.has(DK.D7_LN1);

        const checks = {
            expected200RoutesSucceeded:
                healthRes.status === 200
                && generateChart.status === 200
                && v3Positive.status === 200
                && v3Positive.json?.availability === 'released'
                && v3NoApplicable.status === 200
                && v3NoApplicable.json?.availability === 'no_applicable'
                && v3WholeChart.status === 200
                && v3WholeChart.json?.formations?.availability === 'withheld'
                && v3WholeChart.json?.synthesis?.availability === 'withheld'
                && contextualRes.status === 200
                && analyzeRes.status === 200,
            expected403MeaningsWithheld:
                meaningsWithheld.status === 403 && meaningsWithheld.json?.code === 'INTERPRETATION_WITHHELD',
            expected404UnexposedPrivateRoutes:
                unexposedWave24.status === 404 && unexposedWholeChart.status === 404,
            spoofedWave24FlagsRejected400:
                v3SpoofedWave24Flags.status === 400 && v3SpoofedWave24Flags.json?.code === 'INVALID_V3_REQUEST',
            calendarUncertainHttpNotEvaluable:
                v3Uncertain1967.status === 200
                && v3Uncertain1967.json?.availability === 'not_evaluable'
                && v3Uncertain2117.status === 200
                && v3Uncertain2117.json?.availability === 'not_evaluable',
            noStoreHeaderOnAllApiResponses:
                responses.length >= 16 && responses.every((r) => r.cacheControl.includes('no-store')),
            zeroPrivateWave24Leaks: privateLeakHits === 0,
            zeroWithheldCandidateLeaks: withheldLeakHits === 0,
            noGeneralStarSubstitution: Boolean(
                unreleasedCell
                && v3Unreleased?.status === 200
                && v3Unreleased?.json?.availability !== 'released'
                && Array.isArray(v3Unreleased?.json?.interpretations)
                && v3Unreleased.json.interpretations.length === 0
                && generalTextSample.length >= 40
                && !v3Unreleased.text.includes(generalTextSample)
            ),
            d2D4D5D7StrictlyInactive: holdsInactive,
        };

        return {
            checks,
            passed: exactAnd(checks),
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

let cachedArtifact = null;

export async function buildWave24IntegrationArtifact() {
    if (cachedArtifact) return cachedArtifact;

    // ---- H01: Single-writer barrel & opt-in pipeline wiring ----
    const missingExportsByCohort = {};
    for (const [groupKey, names] of Object.entries(REQUIRED_WAVE24_BARREL_EXPORTS)) {
        missingExportsByCohort[groupKey] = names.filter((n) => !(n in integrationHub) || integrationHub[n] === undefined);
    }
    const totalRequiredWave24Exports = Object.values(REQUIRED_WAVE24_BARREL_EXPORTS).reduce((s, arr) => s + arr.length, 0);
    const totalMissingWave24Exports = Object.values(missingExportsByCohort).reduce((s, arr) => s + arr.length, 0);

    const sampleBirth = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
    const sampleViewDate = Object.freeze({ day: 15, month: 6, year: 2026 });
    const sampleChart = castLocalChart(sampleBirth).normalizedChart;

    const hubDefault = integrationHub.evaluatePrivateStructural(sampleChart);
    const hubExplicitFalse = integrationHub.evaluatePrivateStructural(sampleChart, { includeWave24Reconciliation: false });
    const hubOptIn = integrationHub.evaluatePrivateStructural(sampleChart, { includeWave24Reconciliation: true });

    const pipeDefault = integrationHub.evaluateWholeChartPipeline(sampleBirth, { viewDate: sampleViewDate });
    const pipeExplicitFalse = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeWave24Reconciliation: false,
        includeTemporalWpqContracts: false,
        includeControlledSynthesisAxes: false,
    });
    const pipeFormationsOnly = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeWave24Reconciliation: true,
    });
    const pipeTemporalOnly = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeTemporalWpqContracts: true,
    });
    const pipeSynthesisOnly = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeControlledSynthesisAxes: true,
    });
    const pipeAllOptIn = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });
    const pipeCompletenessAllOptIn = integrationHub.verifyWholeChartPipelineCompleteness(sampleBirth, {
        viewDate: sampleViewDate,
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });

    const bridgeDefault = integrationHub.buildM6EvidenceBridgeSync(sampleBirth);
    const bridgeExplicitFalse = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, { includeWave24Reconciliation: false });
    const bridgeOptIn = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, { includeWave24Reconciliation: true });
    const bridgeOptInIsolation = integrationHub.verifyM6EnvelopeIsolation(bridgeOptIn);

    const invalidOptionChecks = [
        integrationHub.evaluatePrivateStructural(sampleChart, { includeWave24Reconciliation: 'true' }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeWave24Reconciliation: 'yes' }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeTemporalWpqContracts: 1 }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeControlledSynthesisAxes: null }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.buildM6EvidenceBridgeSync(sampleBirth, { includeWave24Reconciliation: 'yes' }).reasonCode === 'INVALID_OPTIONS',
    ];

    const h01Checks = {
        allWave24BarrelSymbolsExported: totalRequiredWave24Exports === 93 && totalMissingWave24Exports === 0,
        hubDefaultBitIdenticalToExplicitFalse:
            isDeepStrictEqual(hubDefault, hubExplicitFalse)
            && !Object.hasOwn(hubDefault.sections.trungChau60.data, 'wave24Reconciliation')
            && !Object.hasOwn(hubDefault.sections.trungChau60.data.extendedFormations, 'wave24SplitSubFormations'),
        hubOptInAttachesWave24Formations:
            hubOptIn.sections.trungChau60.data.wave24Reconciliation?.ok === true
            && Boolean(hubOptIn.sections.trungChau60.data.extendedFormations?.wave24SplitSubFormations),
        pipelineDefaultBitIdenticalToExplicitFalse:
            pipeDefault.ok === true
            && isDeepStrictEqual(pipeDefault, pipeExplicitFalse)
            && pipeDefault.provenance.resultDigest === pipeExplicitFalse.provenance.resultDigest,
        optInWave24ReconciliationOrthogonalToLayer2:
            pipeFormationsOnly.ok === true
            && pipeFormationsOnly.layers.layer2.wave24FormationsReconciliation?.ok === true
            && pipeFormationsOnly.layers.layer2.wave24FormationsReconciliation?.authorizedStatus === 'UNRESOLVED'
            && pipeFormationsOnly.layers.layer2.wave24FormationsReconciliation?.d2GateStatus === 'NOT_ADOPTED'
            && pipeFormationsOnly.provenance.layerDigests.layer1 === pipeDefault.provenance.layerDigests.layer1
            && pipeFormationsOnly.provenance.layerDigests.layer3 === pipeDefault.provenance.layerDigests.layer3,
        optInTemporalWpqOrthogonalToLayer3:
            pipeTemporalOnly.ok === true
            && pipeTemporalOnly.layers.layer3.temporalPointers.temporalWpqContracts?.ok === true
            && Object.keys(pipeTemporalOnly.layers.layer3.temporalPointers.temporalWpqContracts.predicates).length === 8
            && pipeTemporalOnly.layers.layer3.songLocAndSongKyContract?.ok === true
            && pipeTemporalOnly.layers.layer3.wanli1607Comparison?.ok === true
            && pipeTemporalOnly.provenance.layerDigests.layer1 === pipeDefault.provenance.layerDigests.layer1
            && pipeTemporalOnly.provenance.layerDigests.layer2 === pipeDefault.provenance.layerDigests.layer2
            && pipeTemporalOnly.provenance.layerDigests.layer4 === pipeDefault.provenance.layerDigests.layer4,
        optInControlledSynthesisAxesOrthogonalToLayer4:
            pipeSynthesisOnly.ok === true
            && pipeSynthesisOnly.layers.layer4.controlledSynthesisAxes?.ok === true
            && Object.keys(pipeSynthesisOnly.layers.layer4.controlledSynthesisAxes.axesById).length === 7
            && Object.keys(pipeSynthesisOnly.layers.layer4.controlledSynthesisAxes.rulesById).length === 18
            && pipeSynthesisOnly.provenance.layerDigests.layer1 === pipeDefault.provenance.layerDigests.layer1
            && pipeSynthesisOnly.provenance.layerDigests.layer2 === pipeDefault.provenance.layerDigests.layer2
            && pipeSynthesisOnly.provenance.layerDigests.layer3 === pipeDefault.provenance.layerDigests.layer3,
        combinedAllWave24OptInAndCompletenessClean:
            pipeAllOptIn.ok === true
            && pipeAllOptIn.publication === 'WITHHELD'
            && pipeAllOptIn.interpretationAllowed === false
            && pipeAllOptIn.publicExposure === false
            && pipeCompletenessAllOptIn.ok === true
            && pipeCompletenessAllOptIn.complete === true
            && pipeCompletenessAllOptIn.silentDropCount === 0,
        m6BridgeDefaultPreservedAndOptInIsolated:
            bridgeDefault.ok === true
            && isDeepStrictEqual(bridgeDefault, bridgeExplicitFalse)
            && bridgeOptIn.ok === true
            && bridgeOptInIsolation.valid === true
            && bridgeOptInIsolation.isolated === true
            && bridgeOptIn.releasedEditorialEnvelope.experimentalInjectionCount === 0
            && isDeepStrictEqual(bridgeOptIn.releasedEditorialEnvelope, bridgeDefault.releasedEditorialEnvelope),
        invalidNonBooleanFlagsRejectedFailClosed: invalidOptionChecks.every(Boolean),
    };

    // ---- H02-H03: M6/M7 consistency & #986 digest lineage ----
    const committedWave12Report = JSON.parse(fs.readFileSync(WAVE12_M6M7_REPORT_PATH, 'utf8'));
    const recomputedWave12Report = buildWave12ConsistencyReport();
    const directCohortAudit = auditM6M7CohortConsistency(DEFAULT_WAVE12_AUDIT_COHORT);

    const wave23HandoffDoc = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, WAVE23_HANDOFF_REL_PATH), 'utf8')
    );
    const cohort1Doc = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, COHORT1_AUDIT_REL_PATH), 'utf8')
    );
    const cohort2Doc = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, COHORT2_AUDIT_REL_PATH), 'utf8')
    );
    const cohort3Doc = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, COHORT3_AUDIT_REL_PATH), 'utf8')
    );

    const hasValidSortedDigest = (doc, digestKey) => {
        try {
            return verifyHistoricalJsonDigest(doc, digestKey, { mode: 'sortedJson' }).ok === true;
        } catch {
            return false;
        }
    };
    const h02H03Checks = {
        cohortSizeSevenVerified: directCohortAudit.ok === true && directCohortAudit.summary.cohortSize === 7,
        zeroPrivateGaps: directCohortAudit.summary.privateGapCount === 0,
        zeroAnti1SharedRuntimeGaps: directCohortAudit.summary.anti1SharedRuntimeGapCount === 0,
        zeroInvariantViolations: directCohortAudit.summary.totalInvariantViolations === 0,
        allHoldsAndZeroDatedEventsPreserved:
            directCohortAudit.summary.allHoldsPreserved === true
            && directCohortAudit.summary.zeroDatedEventProblems === true,
        pr986ReportDigestParityOnDefaultOff:
            hasValidSortedDigest(committedWave12Report, 'reportDigest')
            && /^[0-9a-f]{64}$/u.test(committedWave12Report.cohortAuditDigest)
            && committedWave12Report.governance?.publication === 'WITHHELD'
            && committedWave12Report.governance?.interpretationAllowed === false
            && committedWave12Report.staticIsolation?.staticIsolationPassed === true
            && hasValidSortedDigest(recomputedWave12Report, 'reportDigest')
            && hasValidSortedDigest(directCohortAudit, 'cohortAuditDigest')
            && recomputedWave12Report.cohortAuditDigest === directCohortAudit.cohortAuditDigest
            && recomputedWave12Report.cohortSummary.privateGapCount === 0
            && recomputedWave12Report.cohortSummary.anti1SharedRuntimeGapCount === 0
            && recomputedWave12Report.cohortSummary.totalInvariantViolations === 0
            && recomputedWave12Report.staticIsolation.staticIsolationPassed === true,
        wave23HandoffAndAllThreeCohortPinsIntact:
            wave23HandoffDoc.packageSha256 === EXPECTED_PINS.wave23HandoffPackageSha256
            && wave23HandoffDoc.workstreamD01_formationImplementationReadiness.proofReceiptSha256 === EXPECTED_PINS.d01ProofReceiptSha256
            && wave23HandoffDoc.workstreamD02_tuHoaPhiTinhKhamThienContracts.proofReceiptSha256 === EXPECTED_PINS.d02ProofReceiptSha256
            && wave23HandoffDoc.workstreamD03_controlledSynthesisContracts.proofReceiptSha256 === EXPECTED_PINS.d03ProofReceiptSha256
            && cohort1Doc.packageSha256 === EXPECTED_PINS.cohort1FormationsPackageSha256
            && cohort2Doc.artifactSha256 === EXPECTED_PINS.cohort2PhiTinhArtifactSha256
            && cohort3Doc.artifactSha256 === EXPECTED_PINS.cohort3SynthesisArtifactSha256,
    };

    // ---- H04: Public/private isolation & live HTTP leak guard ----
    const staticIsolation = runStaticIsolationScan(REPO_ROOT);
    const httpIsolation = await runLiveHttpIsolationGuard(REPO_ROOT);
    const h04Checks = {
        ...staticIsolation.checks,
        ...httpIsolation.checks,
    };

    // ---- H05: #976 cache & #983 call-scoped context preservation ----
    const birthAlt = Object.freeze({ day: 15, month: 6, year: 1991, hour: 8, gender: 1 });
    const viewAlt = Object.freeze({ day: 1, month: 6, year: 2027 });

    const seqA1 = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        schoolProfileId: 'trung-chau-luc-ban-trieu',
    });
    const seqOptA = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        schoolProfileId: 'trung-chau-luc-ban-trieu',
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });
    const seqB1 = integrationHub.evaluateWholeChartPipeline(birthAlt, {
        viewDate: viewAlt,
        schoolProfileId: 'trung-chau-vuong-dinh-chi',
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });
    const seqA2 = integrationHub.evaluateWholeChartPipeline({ ...sampleBirth }, {
        viewDate: { ...sampleViewDate },
        schoolProfileId: 'trung-chau-luc-ban-trieu',
    });
    const seqOptA2 = integrationHub.evaluateWholeChartPipeline({ ...sampleBirth }, {
        viewDate: { ...sampleViewDate },
        schoolProfileId: 'trung-chau-luc-ban-trieu',
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });

    const mutableBirth = { ...sampleBirth };
    const mutableDate = { day: 16, month: 2, year: 2026 };
    const preTetOpt = integrationHub.evaluateWholeChartPipeline(mutableBirth, {
        viewDate: mutableDate,
        includeTemporalWpqContracts: true,
    });
    mutableDate.day = 17;
    const onTetOpt = integrationHub.evaluateWholeChartPipeline(mutableBirth, {
        viewDate: mutableDate,
        includeTemporalWpqContracts: true,
    });
    mutableBirth.year = birthAlt.year;
    const mutatedYearOpt = integrationHub.evaluateWholeChartPipeline(mutableBirth, {
        viewDate: mutableDate,
        includeTemporalWpqContracts: true,
    });

    const sharedCtx = createTemporalEvalContext({ viewDate: sampleViewDate });
    const wpqWithCtx = integrationHub.evaluateAllWpqTemporalPredicates(sampleBirth, sampleViewDate, {}, sharedCtx);
    const wpqUncached = integrationHub.evaluateAllWpqTemporalPredicates(sampleBirth, sampleViewDate);
    const songWithCtx = integrationHub.evaluateSongLocAndSongKyContract(
        sampleBirth,
        { viewDate: sampleViewDate },
        {},
        sharedCtx
    );
    const songUncached = integrationHub.evaluateSongLocAndSongKyContract(sampleBirth, { viewDate: sampleViewDate });
    const daiCtx = evaluateDaiVanAndTrangSinhProfileWithContext(sampleBirth, undefined, sharedCtx);
    const tieuCtx = evaluateTieuVanAndLuuTinhOverlayWithContext(sampleBirth, sampleViewDate, undefined, sharedCtx);
    const threeCtx = evaluateTrungChauThreePlateOverlayWithContext(sampleBirth, sampleViewDate, undefined, sharedCtx);
    const ctxEvSample = getContextTemporalEvaluation(sharedCtx, sampleViewDate);
    const ctxEvInvalid = getContextTemporalEvaluation(sharedCtx, { ...sampleViewDate, extra: true });

    const h05Checks = {
        alternatingDefaultAndOptInZeroCrossContamination:
            isDeepStrictEqual(seqA1, seqA2)
            && isDeepStrictEqual(seqOptA, seqOptA2)
            && seqA1.provenance.resultDigest !== seqOptA.provenance.resultDigest
            && seqOptA.provenance.resultDigest !== seqB1.provenance.resultDigest,
        inPlaceCallerMutationInvalidatesCleanly:
            preTetOpt.ok === true
            && onTetOpt.ok === true
            && mutatedYearOpt.ok === true
            && preTetOpt.provenance.resultDigest !== onTetOpt.provenance.resultDigest
            && onTetOpt.provenance.chartDigest !== mutatedYearOpt.provenance.chartDigest,
        pr983CallScopedTemporalContextMatchesUncached:
            isDeepStrictEqual(wpqWithCtx, wpqUncached)
            && isDeepStrictEqual(songWithCtx, songUncached)
            && isDeepStrictEqual(daiCtx, evaluateDaiVanAndTrangSinhProfile(sampleBirth))
            && isDeepStrictEqual(tieuCtx, evaluateTieuVanAndLuuTinhOverlay(sampleBirth, sampleViewDate))
            && isDeepStrictEqual(threeCtx, evaluateTrungChauThreePlateOverlay(sampleBirth, sampleViewDate))
            && Boolean(ctxEvSample?.ev)
            && ctxEvInvalid === null,
    };

    // ---- I01: Combinatorial state-space (518,400 tuples vs 8,640 structural states) & 10-dimension Golden Corpus ----
    const theoreticalTupleCount = 10 * 12 * 12 * 30 * 12; // 10 stems * 12 branches * 12 months * 30 days * 12 hours
    const structuralOrbitStateCount = 12 * 12 * 60; // 12 menhBranches * 12 tuViBranches * 60 sexagenary stems/branches
    const goldenVerification = integrationHub.verifyGoldenChartCorpus();

    const i01Checks = {
        theoretical518400TupleAlgebraVerified:
            SEXAGENARY_TOTAL_STATES === 518400 && theoreticalTupleCount === 518400,
        structural8640OrbitStateAlgebraVerified:
            structuralOrbitStateCount === 8640
            && TRUNG_CHAU_ORBITS.length === 6
            && SIXTY_STAR_SYSTEM_IDS.length === 60
            && TWELVE_VCD_AXIS_IDS.length === 12,
        all10GoldenCorpusDimensionsVerified:
            goldenVerification.ok === true
            && goldenVerification.failedEntriesCount === 0
            && goldenVerification.verifiedDimensions.length === 10
            && goldenVerification.allNatalOccupancyUnmutated === true
            && goldenVerification.direct60CatalogParity === true,
    };

    // ---- I02: Proven 0/518,400 impossibility & TPTC vs same-palace algebraic theorems ----
    const mathInvariants = integrationHub.verifyAllWave24MathematicalInvariants();
    const disposition63 = verifyTrungChau63CatalogDisposition();

    // Exhaustively verify natal Thân parity over all 12 months × 12 hour branches = 144 (month, hour) pairs
    let oddOffsetThanOccurrences = 0;
    const seenEvenOffsets = new Set();
    for (let m = 1; m <= 12; m += 1) {
        for (let h = 1; h <= 12; h += 1) {
            const menhZero = (((2 + (m - 1) - (h - 1)) % 12) + 12) % 12;
            const thanZero = (((2 + (m - 1) + (h - 1)) % 12) + 12) % 12;
            const offset = (((thanZero - menhZero) % 12) + 12) % 12;
            if (offset % 2 !== 0) oddOffsetThanOccurrences += 1;
            else seenEvenOffsets.add(offset);
        }
    }

    const i02Checks = {
        all11Wave24MathematicalInvariantsVerified: mathInvariants.ok === true,
        locTonKinhDaZeroCoTptcVerified: mathInvariants.invariants.b01_locTonKinhDaExclusion.ok === true,
        combo46OppositeTrineAlgebraVerified: mathInvariants.invariants.b08_combo46OppositeTrineAlgebra.ok === true,
        taPhuThanThienDiImpossibilityVerified: mathInvariants.invariants.c04_taPhuThanImpossibleConjunction.ok === true,
        tuongSatZeroMutualTptcOverlapVerified: mathInvariants.invariants.c03_tuongSatZeroOverlap.ok === true,
        vcdZeroDoubleEmptyOppositeVerified: mathInvariants.invariants.b06_vcdZeroDoubleEmpty.ok === true,
        natalThanConfinedToSixEvenOffsetsZeroOddPalaces:
            oddOffsetThanOccurrences === 0 && seenEvenOffsets.size === 6,
        canonical63CatalogDispositionPartitionVerified:
            disposition63.ok === true
            && EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalUniqueModeledCount === 58
            && EXTENDED_FORMATIONS_PARTITION_INVARIANT.zeroOverlapVerified === true
            && disposition63.forcedSyntheticFormationsCount === 0,
    };

    // ---- I03: 120 Lai Nhân states (0 Tí/Sửu), 400-cell Tứ Hóa matrix, & 44-record Wanli 1607 isolation ----
    const laiNhanEntries = enumerateAll120LaiNhanStates();
    const tiSuuLaiNhanCount = laiNhanEntries.filter(
        (s) => s.laiNhanBranchId === 1 || s.laiNhanBranchId === 2
    ).length;
    const tuLapMenhCount = laiNhanEntries.filter(
        (s) => s.laiNhanClassification === 'NOI_CUC_TU_LAP_MENH'
    ).length;

    const stemMatrix = inspectCrossSchoolTuHoaStemMatrix();
    const folkProbeRows = structuredClone(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows);
    folkProbeRows.Giáp = ['liem_trinh', 'pha_quan', 'van_khuc', 'thai_duong'];
    folkProbeRows.Mậu = ['tham_lang', 'thai_am', 'thien_co', 'thai_duong'];
    folkProbeRows.Canh = ['thai_duong', 'thai_am', 'vu_khuc', 'thien_dong'];
    folkProbeRows.Tân = ['cu_mon', 'thai_duong', 'van_xuong', 'van_khuc'];
    folkProbeRows.Nhâm = ['thien_luong', 'tu_vi', 'vu_khuc', 'vu_khuc'];
    folkProbeRows.Quý = ['pha_quan', 'cu_mon', 'tham_lang', 'tham_lang'];
    const folkRejected = integrationHub.auditUnattestedFolkTuHoaVariants(folkProbeRows);
    const attestedAccepted = integrationHub.auditUnattestedFolkTuHoaVariants(
        EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows
    );
    const wanliMatrix = integrationHub.inspectWanli1607HistoricalMatrix();

    const i03Checks = {
        all120LaiNhanStatesEnumeratedWithZeroTiSuu:
            Array.isArray(laiNhanEntries)
            && laiNhanEntries.length === 120
            && tiSuuLaiNhanCount === 0
            && tuLapMenhCount === 10,
        tuHoa400CellMatrixAndFolkSwapRejectionVerified:
            stemMatrix.ok === true
            && stemMatrix.winnerProfileId === null
            && attestedAccepted.ok === true
            && folkRejected.ok === false
            && folkRejected.unattestedCount === UNATTESTED_FOLK_TU_HOA_SWAPS.length
            && UNATTESTED_FOLK_TU_HOA_SWAPS.length === 9,
        wanli1607FortyFourRecordsIsolatedFromNamPhai:
            wanliMatrix.ok === true
            && wanliMatrix.totalRecords === 44
            && wanliMatrix.dispositionCounts.CONDITIONAL_EQUIVALENCE === 6
            && wanliMatrix.dispositionCounts.NAME_COLLISION === 10
            && wanliMatrix.dispositionCounts.PLACEMENT_CONFLICT === 23
            && wanliMatrix.dispositionCounts.PALACE_SCOPE_CONFLICT === 5
            && (wanliMatrix.dispositionCounts.VERIFIED_EQUIVALENT ?? 0) === 0,
    };

    // ---- I04: All 62 Wave 23 #989 live ENGINE_CAST witnesses across Cohorts 1, 2, 3 & integrationHub ----
    const d01Witnesses = wave23HandoffDoc.workstreamD01_formationImplementationReadiness.actionableFormationSpecs.flatMap(
        (s) => s.liveWitnesses
    );
    const d02WitnessGroups = wave23HandoffDoc.workstreamD02_tuHoaPhiTinhKhamThienContracts.discriminatingLiveWitnesses;
    const d02Witnesses = [
        ...d02WitnessGroups.phiTinhAndLaiNhanWitnesses6,
        ...d02WitnessGroups.disputedStemD3AndGraphWitnesses5,
        ...d02WitnessGroups.temporalAndGateWitnesses6,
    ];
    const d03Witnesses = wave23HandoffDoc.workstreamD03_controlledSynthesisContracts.axisContracts7.flatMap(
        (a) => a.liveCastLocalChartWitnesses
    );

    let d01Passed = 0;
    for (const w of d01Witnesses) {
        const rawIn = w.input ?? w.birthInput;
        const cleanBirth = {
            day: rawIn.day,
            month: rawIn.month,
            year: rawIn.year,
            hour: rawIn.hour,
            gender: rawIn.gender === 0 ? -1 : rawIn.gender,
        };
        const cast = castLocalChart(cleanBirth);
        const w24Res = integrationHub.evaluateAllWave24ReconciledFormations(cast.normalizedChart);
        if (cast.normalizedChart.ok && w24Res.ok && w24Res.publication === 'WITHHELD') {
            d01Passed += 1;
        }
    }

    let d02Passed = 0;
    for (const w of d02Witnesses) {
        const rawIn = w.input ?? w.birthInput;
        const cleanBirth = {
            day: rawIn.day,
            month: rawIn.month,
            year: rawIn.year,
            hour: rawIn.hour,
            gender: rawIn.gender === 0 ? -1 : rawIn.gender,
        };
        const cast = castLocalChart(cleanBirth);
        const songRes = integrationHub.evaluateNatalStaticSongLocAndKyAntecedents(cast.normalizedChart);
        const wanliRes = integrationHub.compareChartAgainstWanli1607Provenance(cast.normalizedChart);
        if (cast.normalizedChart.ok && songRes.ok && wanliRes.ok && songRes.netting === false) {
            d02Passed += 1;
        }
    }

    let d03Passed = 0;
    for (const w of d03Witnesses) {
        const rawIn = w.input ?? w.birthInput;
        const cleanBirth = {
            day: rawIn.day,
            month: rawIn.month,
            year: rawIn.year,
            hour: rawIn.hour,
            gender: rawIn.gender === 0 ? -1 : rawIn.gender,
        };
        const axesRes = integrationHub.evaluateControlledSynthesisAxes(cleanBirth);
        if (
            axesRes.ok
            && axesRes.publication === 'WITHHELD'
            && axesRes.winnerProfileId === null
            && axesRes.netting === false
            && Object.keys(axesRes.rulesById).length === 18
        ) {
            d03Passed += 1;
        }
    }

    const i04Checks = {
        d01All30FormationWitnessesVerified: d01Witnesses.length === 30 && d01Passed === 30,
        d02All17PhiTinhTemporalWitnessesVerified: d02Witnesses.length === 17 && d02Passed === 17,
        d03All15ControlledSynthesisWitnessesVerified: d03Witnesses.length === 15 && d03Passed === 15,
        total62LiveWitnessesVerified: d01Passed + d02Passed + d03Passed === 62,
    };

    // ---- I05: Calendar V4 boundary, leap-day-10 vs leap-day-15 Đẩu Quân, Tết & late-Tí parity ----
    const uncertainYearDates = b3LunarYearUncertainDates();
    const u2117 = { day: 1, month: 2, year: 2117, hour: 12, gender: 1 };
    const u1967 = { day: 7, month: 7, year: 1967, hour: 12, gender: 1 };
    const leap10Birth = { day: 3, month: 10, year: 1995, hour: 12, gender: 1 }; // 1995 leap month 8 day 9/10 (<15)
    const leap15Birth = { day: 5, month: 4, year: 2023, hour: 12, gender: 1 }; // 2023 leap month 2 day 15

    const pipe2117 = integrationHub.evaluateWholeChartPipeline(u2117, {
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });
    const pipe1967 = integrationHub.evaluateWholeChartPipeline(u1967, {
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });
    const bridge2117 = integrationHub.buildM6EvidenceBridgeSync(u2117, { includeWave24Reconciliation: true });
    const bridge1967 = integrationHub.buildM6EvidenceBridgeSync(u1967, { includeWave24Reconciliation: true });
    const wpq2117 = integrationHub.evaluateAllWpqTemporalPredicates(sampleBirth, { day: 1, month: 2, year: 2117 });

    const dqLeap10 = integrationHub.evaluateDauQuanAndLeapBoundaryContract(leap10Birth, sampleViewDate);
    const dqLeap15 = integrationHub.evaluateDauQuanAndLeapBoundaryContract(leap15Birth, sampleViewDate);
    const leap15Chart = castLocalChart(leap15Birth).normalizedChart;
    const leap15NatalDauQuanBranch = leap15Chart.palaces.find((p) =>
        p.stars.some((s) => s.starId === 'dau_quan')
    )?.branchId;

    const i05Checks = {
        allFourLunarYearUncertainDatesDetected:
            uncertainYearDates.length >= 4
            && uncertainYearDates.every((iso) => {
                const [year, month, day] = String(iso).split('-').map(Number);
                const tuple = { year, month, day };
                return isB3LunarYearUncertain(tuple) && convertB3(tuple).calendar.certainty !== 'COMPUTED';
            }),
        yearUncertain2117FailsClosedAcrossHub:
            pipe2117.ok === false
            && pipe2117.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
            && bridge2117.ok === false
            && bridge2117.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
            && wpq2117.ok === false
            && wpq2117.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
            && datedEventProblems(pipe2117).length === 0,
        monthUncertain1967FailsClosedAcrossHub:
            pipe1967.ok === false
            && pipe1967.reasonCode === 'NOT_EVALUABLE_CALENDAR'
            && bridge1967.ok === false
            && (bridge1967.reasonCode ?? bridge1967.code) === 'NOT_EVALUABLE_CALENDAR'
            && datedEventProblems(pipe1967).length === 0,
        leapDay10BlockedVsLeapDay15DauQuanNatalMatch:
            dqLeap10.ok === true
            && dqLeap10.leapAndBoundaryContract.classicalMajorLeapGateStatus === 'BLOCKED'
            && dqLeap15.ok === true
            && dqLeap15.leapAndBoundaryContract.classicalMajorLeapGateStatus === 'SUPPORTED_WITH_CONVENTION'
            && dqLeap15.dauQuanContract.canonicalBoundaryCheck.natalBranchId === leap15NatalDauQuanBranch
            && dqLeap15.dauQuanContract.threeProfileBranches.t1NatalThaiTue === leap15NatalDauQuanBranch,
    };

    // ---- I06: Hostile JS payloads (Proxies, throwing getters, __proto__, cycles, oversized inputs) ----
    let trapCount = 0;
    const makeTrapProxy = (target = {}) =>
        new Proxy(target, {
            get() {
                trapCount += 1;
                throw new Error('HOSTILE_PROXY_GET');
            },
            ownKeys() {
                trapCount += 1;
                throw new Error('HOSTILE_PROXY_OWNKEYS');
            },
            getOwnPropertyDescriptor() {
                trapCount += 1;
                throw new Error('HOSTILE_PROXY_DESC');
            },
        });

    let getterCount = 0;
    const makeThrowingGetterObj = () => {
        const obj = { day: 15, month: 6, year: 1990, hour: 8 };
        Object.defineProperty(obj, 'gender', {
            enumerable: true,
            get() {
                getterCount += 1;
                throw new Error('HOSTILE_GETTER');
            },
        });
        return obj;
    };
    const makeThrowingOptionObj = () => {
        const opt = {};
        Object.defineProperty(opt, 'includeWave24Reconciliation', {
            enumerable: true,
            get() {
                getterCount += 1;
                throw new Error('HOSTILE_OPTION_GETTER');
            },
        });
        return opt;
    };

    const protoPoison = JSON.parse('{"day":15,"month":6,"year":1990,"hour":8,"gender":1,"__proto__":{"wave24Polluted":true}}');
    const cyclicObj = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    cyclicObj.self = cyclicObj;
    const oversizedOpt = { schoolProfileId: 'x'.repeat(20_000) };

    const hostileResults = [
        integrationHub.evaluatePrivateStructural(makeTrapProxy(sampleChart)),
        integrationHub.evaluatePrivateStructural(sampleChart, makeTrapProxy({})),
        integrationHub.evaluatePrivateStructural(sampleChart, makeThrowingOptionObj()),
        integrationHub.evaluatePrivateStructural(sampleChart, oversizedOpt),
        integrationHub.evaluateWholeChartPipeline(makeTrapProxy(sampleBirth)),
        integrationHub.evaluateWholeChartPipeline(makeThrowingGetterObj()),
        integrationHub.evaluateWholeChartPipeline(protoPoison),
        integrationHub.evaluateWholeChartPipeline(cyclicObj),
        integrationHub.evaluateWholeChartPipeline(sampleBirth, makeTrapProxy({})),
        integrationHub.evaluateWholeChartPipeline(sampleBirth, makeThrowingOptionObj()),
        integrationHub.evaluateWholeChartPipeline(sampleBirth, oversizedOpt),
        integrationHub.buildM6EvidenceBridgeSync(makeTrapProxy(sampleBirth)),
        integrationHub.buildM6EvidenceBridgeSync(makeThrowingGetterObj()),
        integrationHub.buildM6EvidenceBridgeSync(protoPoison),
        integrationHub.evaluateAllWave24ReconciledFormations(makeTrapProxy(sampleChart)),
        integrationHub.evaluateAllWpqTemporalPredicates(makeTrapProxy(sampleBirth), sampleViewDate),
        integrationHub.evaluateAllWpqTemporalPredicates(makeThrowingGetterObj(), sampleViewDate),
        integrationHub.evaluateSongLocAndSongKyContract(makeTrapProxy(sampleBirth), { viewDate: sampleViewDate }),
        integrationHub.compareChartAgainstWanli1607Provenance(makeTrapProxy(sampleBirth)),
        integrationHub.evaluateControlledSynthesisAxes(makeTrapProxy(sampleBirth)),
        integrationHub.evaluateControlledSynthesisAxes(sampleBirth, makeTrapProxy({})),
        integrationHub.evaluateControlledSynthesisAxes(sampleBirth, makeThrowingOptionObj()),
    ];

    const i06Checks = {
        allHostilePayloadsFailedClosedWithoutThrow: hostileResults.every((r) => r && r.ok === false),
        zeroProxyTrapInvocations: trapCount === 0,
        zeroHostileGetterInvocations: getterCount === 0,
        globalObjectPrototypeUnpolluted: Object.prototype.wave24Polluted === undefined,
        allHostileFailuresRetainWithheldLock: hostileResults.every((r) => r.publication === 'WITHHELD'),
    };

    // ---- I07: Forged authority, cross-token confusion & governance lock invariants ----
    const specProbeToken = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: true,
    });
    const hubSimToken = integrationHub.createInertSimulationToken({ domains: ['D-2', 'D-5'] });
    const delegatedFakeSimToken = Object.create(hubSimToken);
    const forgedOwnerCap = {
        kind: 'b3-domain-contract-authority/1',
        mode: 'OWNER_ADOPTION',
        simulated: false,
        activeDecisions: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT, DK.D4_A, 'MDC-D5/1#D5-VCD', DK.D7_LN1],
    };
    const fakeV3Runtime = {
        authorizedSelections: () => defaultV3Release.authorizedSelections(),
        interpretIdentified: (...args) => defaultV3Release.interpretIdentified(...args),
        activeDecisionIds: () => [
            ...defaultV3Release.activeDecisionIds(),
            DK.D2_STRUCT,
            DK.D4_A,
            'MDC-D5/1#D5-VCD',
            DK.D7_LN1,
        ],
    };

    const crossTokenPipe1 = integrationHub.evaluateWholeChartPipeline(sampleBirth, { simulationToken: specProbeToken });
    const crossTokenPipe2 = integrationHub.evaluateWholeChartPipeline(sampleBirth, { simulationToken: delegatedFakeSimToken });
    const crossTokenFormations = integrationHub.evaluateAllWave24ReconciledFormations(sampleChart, { probeToken: hubSimToken });
    const forgedCapPipe = integrationHub.evaluateWholeChartPipeline(sampleBirth, { authorityCapability: forgedOwnerCap });
    const fakeRuntimePipe = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        v3Runtime: fakeV3Runtime,
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });
    const fakeRuntimeBridge = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, {
        v3Runtime: fakeV3Runtime,
        includeWave24Reconciliation: true,
    });
    const diagAuditOnOptIn = integrationHub.auditControlledSynthesisDiagnostic(
        integrationHub.buildControlledSynthesisDiagnostic(sampleBirth)
    );

    const i07Checks = {
        crossModuleTokenConfusionRejected:
            crossTokenPipe1.ok === false
            && crossTokenPipe1.reasonCode === 'CALLER_AUTHORITY_CLAIM_REJECTED'
            && crossTokenPipe2.ok === false
            && crossTokenPipe2.reasonCode === 'CALLER_AUTHORITY_CLAIM_REJECTED'
            && crossTokenFormations.ok === false,
        forgedOwnerCapabilityRejected:
            forgedCapPipe.ok === false
            && forgedCapPipe.reasonCode === 'CALLER_AUTHORITY_CLAIM_REJECTED'
            && forgedCapPipe.authorityMode === 'CLOSED_DEFAULT',
        fakeV3RuntimeUnadoptedHoldsStripped:
            fakeRuntimePipe.ok === true
            && fakeRuntimePipe.liveV3AuthoritySync.syncStatus === 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED'
            && fakeRuntimePipe.effectiveDomainStatus.d2 === 'NOT_ADOPTED'
            && fakeRuntimePipe.effectiveDomainStatus.d4 === 'NOT_ADOPTED'
            && fakeRuntimePipe.effectiveDomainStatus.d5 === 'NOT_ADOPTED'
            && fakeRuntimePipe.effectiveDomainStatus.d7 === 'NOT_ADOPTED'
            && fakeRuntimeBridge.ok === true
            && fakeRuntimeBridge.liveV3AuthoritySync.d2Activated === false
            && fakeRuntimeBridge.liveV3AuthoritySync.d4Activated === false
            && fakeRuntimeBridge.liveV3AuthoritySync.d5Activated === false
            && fakeRuntimeBridge.liveV3AuthoritySync.d7Activated === false,
        synthesisSelfAuditorZeroViolations:
            diagAuditOnOptIn.ok === true && diagAuditOnOptIn.violationCount === 0,
    };

    // ---- I08: Artifact hygiene, doc links & resumable Wave 24 checkpoint ----
    const cohort4SourceFiles = [
        path.join(REPO_ROOT, 'backend/private/integrationHub/index.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/wholeChartPipeline.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/m6EvidenceBridge.js'),
        path.join(REPO_ROOT, 'backend/test/anti3Wave24IntegrationAndQa.test.mjs'),
        README_PATH,
        __filename,
    ];
    const hygieneResults = cohort4SourceFiles.map(checkFileLfAndPathHygiene);
    const rawReadmeLinkProblems = fs.existsSync(README_PATH)
        ? checkMarkdownFile(README_PATH, REPO_ROOT)
        : ['MISSING_README'];
    const readmeLinkProblems = Array.isArray(rawReadmeLinkProblems)
        ? rawReadmeLinkProblems.filter(
            (b) => !(
                !fs.existsSync(ARTIFACT_PATH)
                && typeof b === 'object'
                && b !== null
                && b.raw === './wave24-integration-and-verification.v1.json'
            )
        )
        : rawReadmeLinkProblems;

    const i08Checks = {
        allCohort4SourceFilesLfOnlyAndZeroPathLeaks: hygieneResults.every((h) => h.passed),
        readmeLinksValid: Array.isArray(readmeLinkProblems) && readmeLinkProblems.length === 0,
        all12FunctionalPalacesCanonical: PALACE_FUNCTION_ORDER.length === 12,
    };

    const sections = {
        H01_barrelAndOptInPipeline: {
            checks: h01Checks,
            exportedWave24SymbolCount: totalRequiredWave24Exports,
            missingWave24SymbolCount: totalMissingWave24Exports,
            passed: exactAnd(h01Checks),
        },
        H02_H03_m6m7ConsistencyAndDigestLineage: {
            checks: h02H03Checks,
            cohortSize: directCohortAudit.summary.cohortSize,
            privateGapCount: directCohortAudit.summary.privateGapCount,
            anti1SharedRuntimeGapCount: directCohortAudit.summary.anti1SharedRuntimeGapCount,
            totalInvariantViolations: directCohortAudit.summary.totalInvariantViolations,
            pinnedDigests: EXPECTED_PINS,
            passed: exactAnd(h02H03Checks),
        },
        H04_publicPrivateIsolationAndHttpGuard: {
            checks: h04Checks,
            passed: exactAnd(h04Checks),
        },
        H05_pr976CacheAndContextPreservation: {
            checks: h05Checks,
            passed: exactAnd(h05Checks),
        },
        I01_stateSpaceAndGoldenCorpus: {
            checks: i01Checks,
            theoreticalTupleCount,
            structuralOrbitStateCount,
            goldenDimensionsVerifiedCount: goldenVerification.verifiedDimensions.length,
            goldenEntriesEvaluatedCount: goldenVerification.totalEntriesEvaluated,
            passed: exactAnd(i01Checks),
        },
        I02_impossibilityAndAlgebraicTheorems: {
            checks: i02Checks,
            canonicalDispositionFormula: disposition63.formula,
            oddOffsetThanOccurrences,
            passed: exactAnd(i02Checks),
        },
        I03_laiNhanTuHoaAndWanli1607: {
            checks: i03Checks,
            laiNhanStateCount: laiNhanEntries.length,
            tiSuuLaiNhanCount,
            wanli1607TotalRecords: wanliMatrix.totalRecords,
            passed: exactAnd(i03Checks),
        },
        I04_all62Wave23LiveWitnesses: {
            checks: i04Checks,
            d01WitnessCount: d01Passed,
            d02WitnessCount: d02Passed,
            d03WitnessCount: d03Passed,
            totalWitnessCount: d01Passed + d02Passed + d03Passed,
            passed: exactAnd(i04Checks),
        },
        I05_calendarAndBoundaryParity: {
            checks: i05Checks,
            passed: exactAnd(i05Checks),
        },
        I06_hostileJsAndResourcePayloads: {
            checks: i06Checks,
            hostileCaseCount: hostileResults.length,
            trapCount,
            getterCount,
            passed: exactAnd(i06Checks),
        },
        I07_forgedAuthorityAndGovernanceLocks: {
            checks: i07Checks,
            passed: exactAnd(i07Checks),
        },
        I08_artifactHygieneAndCheckpoint: {
            checks: i08Checks,
            passed: exactAnd(i08Checks),
        },
    };

    const allChecksPassed = exactAnd(
        Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.passed]))
    );

    const resumableCheckpoint = {
        wave: 'WAVE_24',
        stream: 'ANTI_3_ADVANCED_INTERPRETATION_ENGINEERING',
        cohort: 'COHORT_4_SINGLE_INTEGRATION_WRITER',
        workstreamsCompleted: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
        mergedCohortArtifacts: {
            wave23HandoffPath: WAVE23_HANDOFF_REL_PATH,
            cohort1FormationsAuditPath: COHORT1_AUDIT_REL_PATH,
            cohort2PhiTinhTemporalAuditPath: COHORT2_AUDIT_REL_PATH,
            cohort3ControlledSynthesisAuditPath: COHORT3_AUDIT_REL_PATH,
            wave12M6M7ConsistencyReportPath: WAVE12_M6M7_REPORT_REL_PATH,
        },
        crossAntiHandoff: {
            sourceAndTarget: 'Anti 3 Wave 24 Cohort 4 ([Anti3][Integration]) -> Anti 1 Release Commander & Anti 2 Knowledge Production',
            ownedIntegrationFiles: [
                'backend/private/integrationHub/index.js',
                'backend/private/integrationHub/wholeChartPipeline.js',
                'backend/private/integrationHub/m6EvidenceBridge.js',
                'backend/test/anti3Wave24IntegrationAndQa.test.mjs',
                'docs/engineering/research-wave24/integration-and-verification/README.md',
                'docs/engineering/research-wave24/integration-and-verification/wave24-integration-and-verification.v1.json',
                'docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs',
            ],
            unrunDeferredChecks: [
                'NOT_RUN — Docker image build & container packaging (DEFERRED per Owner Docker directive)',
                'NOT_RUN — Hosted GitHub Actions CI & attestation provenance (M0/M1 DEFERRED per Owner governance directive)',
                'UNRESOLVED — Classical primary source authentication and legal rights clearance',
            ],
            pendingOwnerDecisions: [
                'MDC-D2/1 (formation structural/digest/unit release authority)',
                'MDC-D3/1 extensions (Canh/Tân/Nhâm/Mậu/Quý multi-profile & Class D Bắc Phái / Khâm Thiên ingestion)',
                'MDC-D4/1 (whole-chart synthesis method & cross-school profile selection)',
                'MDC-D5/1 (Vô Chính Diệu opposite-palace borrowing)',
                'MDC-D7/1 & MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL (temporal WPQ-01..07 runtime adoption)',
                'SP-01 (Tuần/Triệt marker scope) & OD-SUP-J3-COMPOUND-PALACE-01',
            ],
            nextActionableStep:
                'Anti 1 reviews and merges Wave 24 single-writer integration branch onto main with zero public runtime activation while D-2/D-4/D-5/D-7 remain unadopted.',
        },
    };

    const body = {
        schema: ARTIFACT_SCHEMA,
        wave: 'WAVE_24',
        cohort: 'COHORT_4_INTEGRATION_AND_VERIFICATION',
        status: 'INERT',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
        httpRoutes: false,
        promotedToCatalog: false,
        runtimeActivated: false,
        d2Activated: false,
        d4Activated: false,
        d5Activated: false,
        d7Activated: false,
        netting: false,
        winner: null,
        winnerProfileId: null,
        universalPrecedence: false,
        decisionOutcome: 'AI_NO_DECISION',
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        expertVerified: false,
        allChecksPassed,
        sections,
        resumableCheckpoint,
    };

    const forbiddenKeys = collectForbiddenEvaluativeKeys(body);
    if (forbiddenKeys.length > 0) {
        throw new Error(`FORBIDDEN_EVALUATIVE_KEYS_IN_WAVE24_INTEGRATION_ARTIFACT:${forbiddenKeys.join(',')}`);
    }
    const datedProblems = datedEventProblems(body);
    if (datedProblems.length > 0) {
        throw new Error(`DATED_EVENT_PROBLEMS_IN_WAVE24_INTEGRATION_ARTIFACT:${datedProblems.join(',')}`);
    }
    if (!allChecksPassed) {
        const failedSections = Object.entries(sections)
            .filter(([, s]) => !s.passed)
            .map(([k, s]) => `${k}:${Object.entries(s.checks).filter(([, ok]) => !ok).map(([ck]) => ck).join('+')}`);
        throw new Error(`WAVE24_INTEGRATION_CHECKS_FAILED:${failedSections.join('; ')}`);
    }

    const artifactSha256 = sha256Canonical(body);
    cachedArtifact = deepFreeze({ ...body, artifactSha256 });
    return cachedArtifact;
}

async function main() {
    const checkMode = process.argv.includes('--check');
    const artifact = await buildWave24IntegrationArtifact();
    const serialized = `${JSON.stringify(artifact, null, 2)}\n`;

    if (checkMode) {
        if (!fs.existsSync(ARTIFACT_PATH)) {
            console.error(`Missing Wave 24 integration artifact: ${ARTIFACT_PATH}`);
            process.exit(1);
        }
        const rawBuf = fs.readFileSync(ARTIFACT_PATH);
        if (rawBuf.includes(0x0d)) {
            console.error(`CRLF detected in ${ARTIFACT_PATH}`);
            process.exit(1);
        }
        const existing = rawBuf.toString('utf8');
        if (existing !== serialized) {
            console.error('Wave 24 integration artifact DRIFT detected. Re-run without --check to regenerate.');
            process.exit(1);
        }
        const brokenLinksOnCheck = checkMarkdownFile(README_PATH, REPO_ROOT);
        if (brokenLinksOnCheck.length > 0) {
            console.error(`Broken doc links in README.md: ${JSON.stringify(brokenLinksOnCheck)}`);
            process.exit(1);
        }
        console.log(
            `Wave 24 integration & verification CHECK PASSED (allChecksPassed=${artifact.allChecksPassed}, `
            + `62/62 #989 witnesses, 0/0/0 M6/M7 gaps, sha256=${artifact.artifactSha256})`
        );
        return;
    }

    fs.mkdirSync(path.dirname(ARTIFACT_PATH), { recursive: true });
    fs.writeFileSync(ARTIFACT_PATH, serialized, 'utf8');
    console.log(
        `Generated ${path.relative(REPO_ROOT, ARTIFACT_PATH).replace(/\\/g, '/')} `
        + `(allChecksPassed=${artifact.allChecksPassed}, sha256=${artifact.artifactSha256})`
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
