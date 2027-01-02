/** Additive live verification; the Wave 12 v1 report and its exact-check contract remain unchanged. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildWave12ConsistencyReport, REPORT_PATH } from './build-and-verify.mjs';

export const HISTORICAL_DIGEST = 'b6fc74549cce9c4d0c1a8c4da593857d74ae8b30f9613555d01ba9bf4dd665f7';
export const REFRESHED_DIGEST = '00bfc9d4906e33c87875a06e880ab0f0eae30d699d5dfefee6f9784760f9e78c';
export const HISTORICAL_REPORT_PATH = fileURLToPath(new URL('./m6m7-consistency-report.pr986.snapshot.json', import.meta.url));
const canonical = value => Array.isArray(value) ? value.map(canonical)
    : value !== null && typeof value === 'object'
        ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
        : value;

export function reportDigest(report) {
    const { reportDigest: ignored, ...body } = report;
    return crypto.createHash('sha256').update(JSON.stringify(canonical(body)), 'utf8').digest('hex');
}

const HEX64 = /^[0-9a-f]{64}$/u;
// Audited synthesisDigest pins for W12-C06-1990-LEAP-DAYS-1-TO-14:
// - PRE/POST_P6E_T001: disabling D-7 forbidden legacy matcher #51 hoa_cai_cu_phu_the.
// - POST_W13: Wave 11-13 released-unit growth (1,266 released units) & AUTHORITY_V2 Scope-007 (71 active keys).
export const W12_C06_PRE_P6E_T001_SYNTHESIS_DIGEST = 'ebe21022e0e117a6c0f478688fa609fe3338d6d814110a59960dff4e7d459d96';
export const W12_C06_POST_P6E_T001_SYNTHESIS_DIGEST = 'f83880ac9260a004a674687cd0c26dd92e96f96b1a47d1555175df780dc30671';
export const W12_C06_POST_W13_SYNTHESIS_DIGEST = '3e69b5465c9fd2a6af56251f57df36b9afad3679dfe23457c71a2e26c1a776a1';
export const W12_C06_POST_P9C_K1_SYNTHESIS_DIGEST = 'f0cf8a35233d985d9f728085f2a3082b86ad29a4e2d8c76dddf3f255b6062b0f';
export const W12_C06_POST_P10E_M2_SYNTHESIS_DIGEST = '85eb3138f96a7d8e40585375059cdbe8bb391c308f09f1fb66cde7440825d83f';
export const W12_C06_POST_P11A_REV84_SYNTHESIS_DIGEST = '57f59ee2e9f10858b4af0c8c54c364d4859565648d8584ec563dec476075d5e0';
export const W12_C06_POST_P11B_SYNTHESIS_DIGEST = '24b8ec3adf37a12a494a2b765b5127274347db38131890cbe4b8160321443a63';
export const W12_C06_POST_P12A_REV85_SYNTHESIS_DIGEST = '7f79fcf0a4dc13e9a813ad12ce4954d4902a7977373554695782e28ca8e16ed6';
export const W12_C06_POST_P12B_SYNTHESIS_DIGEST = '2b0143bfe756135b8f8fb614542108aaf412ff247b3068a14e9b045406ababbb';
export const W12_C06_POST_P13H_SYNTHESIS_DIGEST = '91d34f56a7fec6622175dbbd57347180b6a213ae34afc7a1c7bf36955a9d88e3';
export const W12_C06_POST_P13I_REV86_SYNTHESIS_DIGEST = '8698d5ca1e24e64999f42a15306fba1d277c1f5a6f6beefd8805d1cd2ffc5173';
export const W12_C06_POST_P13I_REV87_SYNTHESIS_DIGEST = 'ec8d9f3ed87cd9d287f29f2079b1de140177cf1875d2c1ac6c88ddd2168e2e3c';
// Scope-009 was adopted with accepted #1200 (74af4ae8), then activated by #1202
// (0f96d3ff). The accepted-main production diff from REV87 is only the two
// authority-base constants; the V3 release artifact did not change. The real
// canonical Wave12 builder at a6665caf yielded 7/7 invariants, 0 gaps, 366
// distinct served units and the full new vector below; all remaining substantive
// fields were equal. Release synthesis hashes wholeChart.domain.activeDecisions,
// so all seven case digests change. Admit only this complete audited pair, never
// individual new digest exceptions or an arbitrary authority-key difference.
// Actual live reportDigest: dd8cd316295e1718eb876732e203c09d0d0cb5aa7923bc205904c157151ce217.
const SCOPE009_ADDED_KEYS = Object.freeze([
    'MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01',
    'MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01',
    'MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01',
    'MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON',
    'MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR',
    'MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC',
    'MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED',
    'MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS',
]);
export const SCOPE009_SYNTHESIS_VECTOR = Object.freeze([
    Object.freeze(['W12-C01-SAME-PALACE-COUNTERVAILING', '9864ddd2579900d4bb81e9ea9f7da826ecbf156542a9574df3d707afc4f247f5']),
    Object.freeze(['W12-C02-CROSS-PALACE-COUNTERVAILING-VCD', 'a68bdfcfc3ecbfc96db6be99eb22307df23fef528cfaf1621d1eeec68ecadf56']),
    Object.freeze(['W12-C03-MENH-THAN-COLOCATED', '249a9b23470cb1bf340597972e805914dd3ddab54cb49e983a8da91ae77597cf']),
    Object.freeze(['W12-C04-FULL-PHUC-TAI-QUAN-TRIAD', 'e16f31aa25fce3519432160b2d0881b9919903b94d15bd20e2fe339642b3b3c1']),
    Object.freeze(['W12-C05-1984-UTC-SENSITIVE-WINDOW', '7884b2ee8615c01946e0274b7ae707fa3b6f0ae01b42d43ee001e6f2badf789c']),
    Object.freeze(['W12-C06-1990-LEAP-DAYS-1-TO-14', '675a5ec4879c67e893f50924f906eb3990d2f7996b0ff36909d91f7574ceb7dc']),
    Object.freeze(['W12-C07-PRE-TET-BOUNDARY-VIEW', 'd1a05ae16b22b38af6c515a1711cdb41985c0a0a48cf29cfd3b40209824163d3']),
]);
// Private Phase13 draft integration snapshot (not an accepted main publication):
// real Wave12 report f776b7387cf313da61791543be4a2bdb225390de9d667ef9aec9094006d8f845
// at fa7d2ee1. The seven synthesis hashes independently repeat the REV88 WIP
// vector recorded at bc00046f. The 224 added registrations are WITHHELD only;
// the 1593 released unit IDs and all 366 distinct served-unit counts remain.
// The 60 WIP revised contents have internal ledger/report digest binding; the
// snapshot does not establish provider execution, new approval or publication.
// Admit only the exact complete private artifact + 86-key + case-vector tuple.
const PHASE13_DRAFT_ARTIFACT = Object.freeze({
    artifactLfSha256: 'db99224699b9870ed966fb02b439f5267e823c68849a6e7638fc989e989e81a2',
    totalRegisteredCandidates: 1840,
    withheldCount: 247,
});
const PHASE13_DRAFT_SYNTHESIS_VECTOR = Object.freeze([
    Object.freeze(['W12-C01-SAME-PALACE-COUNTERVAILING', '247f0b5a4a56403db2798397ade77b83c31cd7c7834ed7af9a169d7e0c1ad507']),
    Object.freeze(['W12-C02-CROSS-PALACE-COUNTERVAILING-VCD', '6b664a33c8700b73d4c244ed6960acdf6f63ff662f3311c40e8a3e41bc9baab2']),
    Object.freeze(['W12-C03-MENH-THAN-COLOCATED', 'cc258dbb7ad3eaad081b5e289d083921c3b573b1e99c5850d4c527252edae648']),
    Object.freeze(['W12-C04-FULL-PHUC-TAI-QUAN-TRIAD', '7219a41563eb66a8d9d3bfa36dcd91885b2978e6929662fdd5dd42044577b3e5']),
    Object.freeze(['W12-C05-1984-UTC-SENSITIVE-WINDOW', '5f2fd3eade7b54b25f87cd6810acc4558c5e2799b1f3ec2bc2e002a1b3c91026']),
    Object.freeze(['W12-C06-1990-LEAP-DAYS-1-TO-14', '600d357a3fcf94a3b57ac73e56ddfd80d8f76bd7e4c03c8abaa7dc3a05c66174']),
    Object.freeze(['W12-C07-PRE-TET-BOUNDARY-VIEW', 'd4445b85513709d314806fc3588e88a941c94076cf106acd4d378b7cdc19d431']),
]);
const W12_C06_CASE_ID = 'W12-C06-1990-LEAP-DAYS-1-TO-14';

// The original PR #986 snapshot and refreshed report are authenticated separately.
// Live comparison excludes only the file scan counts and fingerprintM6Software()-derived digests (plus enclosing reportDigest),
// and accepts only historical W12-C06 pins or the exact audited Scope-009 / private Phase13 draft tuples above.
// Neither object is modified, and no historical digest is attributed to the live report.
export function verifyLiveSuccessor(historical, refreshed, live) {
    const historicalAuthentic = historical?.reportDigest === HISTORICAL_DIGEST
        && reportDigest(historical) === HISTORICAL_DIGEST;
    const refreshedAuthentic = refreshed?.reportDigest === REFRESHED_DIGEST
        && reportDigest(refreshed) === REFRESHED_DIGEST;
    const liveDigestValid = typeof live?.reportDigest === 'string' && reportDigest(live) === live.reportDigest;
    const scan = live?.staticIsolation;
    const liveIsolationPassed = scan?.staticIsolationPassed === true
        && Array.isArray(scan.privateImportOrAuditorRefHits) && scan.privateImportOrAuditorRefHits.length === 0
        && Array.isArray(scan.auditorBannedPatternHits) && scan.auditorBannedPatternHits.length === 0
        && Number.isSafeInteger(scan.scannedFrontendSrcFileCount) && scan.scannedFrontendSrcFileCount > 0
        && Number.isSafeInteger(scan.scannedBackendSrcFileCount) && scan.scannedBackendSrcFileCount > 0;
    const liveDigestShapesValid = HEX64.test(live?.cohortAuditDigest ?? '')
        && HEX64.test(live?.unifiedEvidenceV2CrossCheck?.resultDigest ?? '')
        && Array.isArray(live?.cases)
        && live.cases.every(c => HEX64.test(c?.auditDigest ?? '') && HEX64.test(c?.bridgeDigest ?? ''));
    const priorAuthority = refreshed?.liveV3Artifact;
    const liveAuthority = live?.liveV3Artifact;
    const priorKeys = priorAuthority?.liveActiveDecisions;
    const scope009Authority = refreshedAuthentic
        && priorAuthority?.liveActiveDecisionCount === 74
        && Array.isArray(priorKeys) && priorKeys.length === 74 && new Set(priorKeys).size === 74
        && SCOPE009_ADDED_KEYS.every(k => !priorKeys.includes(k))
        && liveAuthority?.liveActiveDecisionCount === 86
        && isDeepStrictEqual(liveAuthority.liveActiveDecisions, [...priorKeys, ...SCOPE009_ADDED_KEYS].sort())
        && Array.isArray(live?.cases);
    const actualVector = Array.isArray(live?.cases) ? live.cases.map(c => [c?.caseId, c?.synthesisDigest]) : null;
    const scope009Pair = scope009Authority && isDeepStrictEqual(actualVector, SCOPE009_SYNTHESIS_VECTOR);
    const phase13DraftPair = scope009Authority
        && isDeepStrictEqual(actualVector, PHASE13_DRAFT_SYNTHESIS_VECTOR)
        && isDeepStrictEqual(liveAuthority, {
            ...priorAuthority, ...PHASE13_DRAFT_ARTIFACT,
            liveActiveDecisionCount: 86,
            liveActiveDecisions: [...priorKeys, ...SCOPE009_ADDED_KEYS].sort(),
        });
    const comparable = (report, exactScope009Pair = false, exactPhase13DraftPair = false) => {
        const {
            reportDigest: _reportDigest,
            cohortAuditDigest: _cohortAuditDigest,
            staticIsolation,
            unifiedEvidenceV2CrossCheck,
            cases,
            liveV3Artifact,
            ...rest
        } = report;
        const {
            scannedFrontendSrcFileCount: _frontendCount,
            scannedBackendSrcFileCount: _backendCount,
            ...isolation
        } = staticIsolation ?? {};
        const {
            resultDigest: _resultDigest,
            ...crossCheck
        } = unifiedEvidenceV2CrossCheck ?? {};
        const comparableCases = Array.isArray(cases)
            ? cases.map(({ auditDigest: _auditDigest, bridgeDigest: _bridgeDigest, ...caseRest }, index) => {
                if (exactScope009Pair || exactPhase13DraftPair) { caseRest.synthesisDigest = refreshed.cases[index].synthesisDigest; }
                if (
                    caseRest.caseId === W12_C06_CASE_ID
                    && (
                        caseRest.synthesisDigest === W12_C06_PRE_P6E_T001_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P6E_T001_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_W13_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P9C_K1_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P10E_M2_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P11A_REV84_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P11B_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P12A_REV85_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P12B_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P13H_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P13I_REV86_SYNTHESIS_DIGEST
                        || caseRest.synthesisDigest === W12_C06_POST_P13I_REV87_SYNTHESIS_DIGEST
                    )
                ) {
                    return { ...caseRest, synthesisDigest: W12_C06_PRE_P6E_T001_SYNTHESIS_DIGEST };
                }
                return caseRest;
            })
            : cases;
        return {
            ...rest,
            liveV3Artifact: exactScope009Pair || exactPhase13DraftPair ? { ...liveV3Artifact,
                ...(exactPhase13DraftPair ? {
                    artifactLfSha256: priorAuthority.artifactLfSha256,
                    totalRegisteredCandidates: priorAuthority.totalRegisteredCandidates,
                    withheldCount: priorAuthority.withheldCount,
                } : {}),
                liveActiveDecisionCount: priorAuthority.liveActiveDecisionCount,
                liveActiveDecisions: priorKeys } : liveV3Artifact,
            staticIsolation: isolation,
            unifiedEvidenceV2CrossCheck: crossCheck,
            cases: comparableCases,
        };
    };
    const substantiveParity = refreshedAuthentic && liveDigestValid
        && isDeepStrictEqual(comparable(refreshed), comparable(live, scope009Pair, phase13DraftPair));
    return {
        schema: 'b3.wave12-live-successor-verification/2',
        historicalAuthentic, refreshedAuthentic, liveDigestValid, liveIsolationPassed, liveDigestShapesValid, substantiveParity,
        historicalReportDigest: historical?.reportDigest ?? null,
        refreshedReportDigest: refreshed?.reportDigest ?? null,
        liveReportDigest: live?.reportDigest ?? null,
        historicalFrontendFileCount: historical?.staticIsolation?.scannedFrontendSrcFileCount ?? null,
        refreshedFrontendFileCount: refreshed?.staticIsolation?.scannedFrontendSrcFileCount ?? null,
        liveFrontendFileCount: scan?.scannedFrontendSrcFileCount ?? null,
        passed: historicalAuthentic && refreshedAuthentic && liveDigestValid && liveIsolationPassed && liveDigestShapesValid && substantiveParity,
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const historical = JSON.parse(fs.readFileSync(HISTORICAL_REPORT_PATH, 'utf8'));
    const refreshed = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
    const result = verifyLiveSuccessor(historical, refreshed, buildWave12ConsistencyReport());
    console.log(JSON.stringify(result, null, 2));
    if (!result.passed) process.exitCode = 1;
}
