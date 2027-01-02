#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Phase 4 Workstream D:
 *   - `docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json`
 *   - `docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/README.md`
 *
 * Reassesses every active derived Major-Star cell (8 / 168) and active derived Supporting-Star cell (802 / 948)
 * in `backend/src/knowledge/v3Release/v3-release.v1.json` into three mutually exclusive, non-fabricating dispositions:
 *   (a) PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE
 *   (b) RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE
 *   (c) ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION
 *
 * Enforces OD-SRC-TB-01 (zero new Tan Bien text), 0 automatic releases, INERT/WITHHELD governance locks,
 * LF-only endings, zero local path leaks, and zero forbidden evaluative keys.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
    MAJOR_LEVELC_DERIVED_UNIT_IDS,
    P3_FORMATION_UNIT_IDS,
    SUPPORTING_LEVELC_UNIT_IDS,
    unitIdOf,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {
    PRIORITIZED_PALACES,
    SECONDARY_PALACES,
    evaluateDeepStarPalaceInteractions,
} from '../../../../backend/src/interpretation/deepStarPalaceInteractions.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import { isLegitimatelyPromotedLedgerEntry, verifyLiveV3ReleaseIntegrity } from '../../../../scripts/qa/liveReleaseInvariants.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const ARTIFACT_PATH = path.join(PKG_DIR, 'phase4-derived-cell-reassessment.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

export const DISPOSITION_PROMOTION_READY = 'PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE';
export const DISPOSITION_RETAIN_NEW_SOURCE = 'RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE';
export const DISPOSITION_ENHANCED_QUALIFIERS = 'ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION';

export const VALID_DISPOSITIONS = Object.freeze([
    DISPOSITION_PROMOTION_READY,
    DISPOSITION_RETAIN_NEW_SOURCE,
    DISPOSITION_ENHANCED_QUALIFIERS,
]);

const PRIORITIZED_SET = new Set(PRIORITIZED_PALACES);

const LOCAL_PATH_LEAK_RE =
    /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
    'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
    'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
    'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const HAN_RX = /[\u3400-\u9FFF\uF900-\uFAFF]/;

const PROMOTION_READY_SUPPORTING_EVIDENCE = Object.freeze({
    'huu_bat:menh': Object.freeze({
        sourcePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        locator: 'J2:430-431',
        sourceFamily: 'TOAN_THU_J2_PURE_CLASSICAL',
        satisfiedLiveDecisions: Object.freeze([
            'MDC-SUPCTX-S4/1#PRE553-MENH',
            'MDC-COSTAR/1#OD-COSTAR-PAIRING-01',
            'MDC-COSTAR/1#OD-SUP-VERB-HAO-01',
            'MDC-D3/1#L-10',
            'MDC-SUPCTX/1#SUP-EX1',
            'MDC-SUPCTX/1#SUP-ZONE',
            'MDC-SUPSET/1#SUP-JI',
        ]),
        priorDraftDropNote: 'Dropped from Wave EXP-2/3 Pass-1 registration solely due to fixable AST encoding defect (host-only hoa_ky / bare tau mapping); re-authoring with zone Hui + L-10 unanimous gating + carbon-high-editorial review is unblocked.',
    }),
    'ta_phu:no_boc': Object.freeze({
        sourcePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        locator: 'J2:729',
        sourceFamily: 'TOAN_THU_J2_PURE_CLASSICAL',
        satisfiedLiveDecisions: Object.freeze([
            'MDC-COSTAR/1#OD-COSTAR-PAIRING-01',
            'MDC-COSTAR/1#OD-SUP-VERB-HAO-01',
            'MDC-D3/1#L-10',
            'MDC-P2-HAO/1#OD-P2-HAO-01',
            'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',
            'MDC-SUPCTX/1#SUP-ZONE',
        ]),
        priorDraftDropNote: 'Dropped from Wave EXP-2/3 Pass-1 registration solely due to fixable AST encoding defect on second malefic limb (identical structure to released P2:linh_tinh:no_boc:3 at J2:735); first limb (vuong tuong) remains held on OD-SUPBR-EXT-01.',
    }),
});

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256FileLf = (relPath) => {
    const abs = path.join(REPO_ROOT, relPath);
    const raw = fs.readFileSync(abs, 'utf8');
    return crypto.createHash('sha256').update(lf(raw), 'utf8').digest('hex');
};

function assertCondition(cond, message) {
    if (!cond) throw new Error(`phase4-deep-star-palace-reassessment: ${message}`);
}

function checkLfAndPathHygiene(absPath) {
    const buf = fs.readFileSync(absPath);
    assertCondition(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
    assertCondition(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
    const text = buf.toString('utf8');
    assertCondition(
        !LOCAL_PATH_LEAK_RE.test(text),
        `Local path leak detected in ${path.relative(REPO_ROOT, absPath)}`,
    );
    return text;
}

function scanJsonSafety(node, prefix = '$') {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
        assertCondition(!HAN_RX.test(node), `Han character leak at ${prefix}`);
        return;
    }
    if (typeof node !== 'object') return;
    if (Array.isArray(node)) {
        node.forEach((item, idx) => scanJsonSafety(item, `${prefix}[${idx}]`));
        return;
    }
    for (const [k, v] of Object.entries(node)) {
        assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
        scanJsonSafety(v, `${prefix}.${k}`);
    }
}

function readJson(relPath) {
    return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
}

function palaceTierOf(palaceId) {
    return PRIORITIZED_SET.has(palaceId) ? 'PRIORITIZED' : 'SECONDARY';
}

function deepQualifiersForCell(starId, palaceId, category, extra = {}) {
    return {
        palaceTier: palaceTierOf(palaceId),
        starCategory: category,
        interactionDimensionsApplicable: [
            'coLocation',
            'oppositeAndVcdMirror',
            'tamPhuongTuChinh',
            'flankingAndNeighbors',
            'catalystsAndBreakers',
            'brightnessAndMarkers',
            'natalTuHoaAndPhuTinh',
            'epistemicRuleBasis',
            'starSystem60AndFormations',
        ],
        explicitRulePrecedence: true,
        borrowedStarsMutateOccupancy: false,
        governsEqualsOccupies: false,
        ...extra,
    };
}

export function buildReassessmentArtifact({ excludePromotedUnits = null, knownCandidateIds = null } = {}) {
    const v3RelPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
    const w19v2Path = 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json';
    const g184Path = 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json';
    const ct13Path = 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json';
    const w18Path = 'docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json';
    const w20Path = 'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json';
    const w21Path = 'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json';
    const w25Path = 'docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/wave25-gated-and-editorial-audit.v1.json';
    const j2Path = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
    const exp23EvidencePath = 'docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md';

    const v3 = readJson(v3RelPath);
    const w19v2 = readJson(w19v2Path);
    const g184 = readJson(g184Path);
    const ct13 = readJson(ct13Path);
    const w18 = readJson(w18Path);
    const w20 = readJson(w20Path);
    const w21 = readJson(w21Path);
    const w25 = readJson(w25Path);

    const MAJOR_STARS = new Set([
        'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
        'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan',
    ]);
    const SUP_STARS = new Set(w19v2.cells948.map((c) => c.starId));
    const MAJ_DER = new Set(MAJOR_LEVELC_DERIVED_UNIT_IDS);
    const SUP_DER = new Set(SUPPORTING_LEVELC_UNIT_IDS);
    const P3_SET = new Set(P3_FORMATION_UNIT_IDS);

    const majorExplicitCells = new Set();
    const majorDerivedMap = new Map();
    const supExplicitCells = new Set();
    const supDerivedMap = new Map();

    let releasedTotal = 0;
    let withheldTotal = 0;

    for (const c of v3.candidates) {
        if (knownCandidateIds && !knownCandidateIds.has(c.candidateId)) continue;
        const uid = unitIdOf(c.candidateId);
        if (c.publication !== 'released' || excludePromotedUnits?.has(uid)) {
            withheldTotal += 1;
            continue;
        }
        releasedTotal += 1;
        if (P3_SET.has(uid)) continue;
        const starId = c.publicContent?.starId;
        const palaceId = c.publicContent?.palace;
        const cell = `${starId}:${palaceId}`;
        if (MAJOR_STARS.has(starId)) {
            if (MAJ_DER.has(uid)) majorDerivedMap.set(cell, { unitId: uid, candidateId: c.candidateId, starId, palaceId });
            else majorExplicitCells.add(cell);
        } else if (SUP_STARS.has(starId)) {
            if (SUP_DER.has(uid)) supDerivedMap.set(cell, { unitId: uid, candidateId: c.candidateId, starId, palaceId });
            else supExplicitCells.add(cell);
        }
    }

    const ct13ByStarPalace = new Map(ct13.cells.map((c) => [`${c.starId}:${c.palace ?? c.palaceId}`, c]));
    const majorDerivedCells = [];
    for (const [cell, info] of [...majorDerivedMap.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        assertCondition(!majorExplicitCells.has(cell), `Unexpected explicit overlap on major derived cell ${cell}`);
        const ctRec = ct13ByStarPalace.get(cell);
        assertCondition(ctRec, `Missing CHINHTINH-FINAL-13 record for ${cell}`);
        const isNaj3 = ctRec.decisionGroupId === 'OD-CT13-03' || ctRec.decisionGroupId === 'OD-CT13-05';
        const disposition = isNaj3 ? DISPOSITION_ENHANCED_QUALIFIERS : DISPOSITION_RETAIN_NEW_SOURCE;
        const existingSourcesOnDisk = (ctRec.primarySources || []).map((ps) => ({
            source: ps.source ?? null,
            path: ps.path ?? null,
            line: ps.line ?? null,
            lfSpanSha256: ps.lfSpanSha256 ?? null,
        }));
        const reciprocalPeers = (ctRec.reciprocalCoHostLines || []).map((r) => ({
            source: r.source ?? 'J2',
            path: r.path ?? j2Path,
            line: r.line ?? null,
            lfSpanSha256: r.lfSpanSha256 ?? null,
        }));
        const openGates = isNaj3
            ? [
                'GATE-PLATE-NAJ-03',
                ...(ctRec.activeBlockers || []),
                ...(cell === 'thien_dong:quan_loc' ? ['CSI-D-055'] : []),
                ...(cell === 'thien_phu:thien_di' ? ['OD-TEXT-J2-694-FUCHI'] : []),
                ...(cell === 'thien_phu:phu_the' ? ['OPEN:XIANGSHENG-LEFT'] : []),
            ]
            : [
                ...(ctRec.activeBlockers || []),
                'OD-CT13-06_OPTION_A_OWN_ENTRY_ABSENT',
            ];

        majorDerivedCells.push({
            cell,
            unitId: info.unitId,
            candidateId: info.candidateId,
            starId: info.starId,
            palaceId: info.palaceId,
            palaceTier: palaceTierOf(info.palaceId),
            decisionKey: 'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',
            currentRuleBasis: 'derived_rule',
            decisionGroupId: ctRec.decisionGroupId,
            disposition,
            reasonCode: isNaj3
                ? 'EXISTING_J2_AND_NAJ_W1_HELD_ON_NON_DELEGABLE_HUMAN_PLATE_OR_OPEN_GATES'
                : 'ABSENT_STANDALONE_OWN_ENTRY_IN_J2_AND_W1_RECIPROCAL_COHOST_ONLY',
            existingSourcesOnDisk: isNaj3 ? existingSourcesOnDisk : [...existingSourcesOnDisk, ...reciprocalPeers],
            openGates: [...new Set(openGates)],
            structuralQualifiers: deepQualifiersForCell(info.starId, info.palaceId, 'chinh_tinh', {
                hasReciprocalCoHostWitness: reciprocalPeers.length > 0,
                hasUnverifiedJ2Line: isNaj3,
                najPlatePath: ctRec.independentWitnessCollation?.platePath ?? null,
            }),
            promotionAllowedWithoutEditorialReview: false,
            requiresIndependentEditorialReview: true,
        });
    }

    const w19ByCell = new Map(w19v2.cells948.map((c) => [c.cell, c]));
    const g184ByCell = new Map(g184.records184.map((r) => [r.cell, r]));
    const w18ByCell = new Map(w18.candidates49.map((c) => [c.cell, c]));
    const w20ByCell = new Map(w20.records.map((r) => [r.cell, r]));
    const w21ByCell = new Map(w21.records.map((r) => [r.cell, r]));
    const haoByCell = new Map(w25.workstreamC06HaoReconciliation22.cells22.map((c) => [c.cell, c]));

    const overriddenSupportingLevelCCells = [];
    const supportingActiveDerivedCells = [];

    for (const [cell, info] of [...supDerivedMap.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        const w19Rec = w19ByCell.get(cell);
        assertCondition(w19Rec, `Missing Wave 19 v2 record for ${cell}`);
        if (supExplicitCells.has(cell)) {
            overriddenSupportingLevelCCells.push({
                cell,
                derivedUnitId: info.unitId,
                candidateId: info.candidateId,
                starId: info.starId,
                palaceId: info.palaceId,
                wave19Category: w19Rec.category,
                runtimeStatus: 'SUPPRESSED_BY_EXPLICIT_RULE_PRECEDENCE',
            });
            continue;
        }

        const cat = w19Rec.category;
        const gRec = g184ByCell.get(cell) ?? null;
        const w18Rec = w18ByCell.get(cell) ?? null;
        const w20Rec = w20ByCell.get(cell) ?? null;
        const w21Rec = w21ByCell.get(cell) ?? null;
        const haoRec = haoByCell.get(cell) ?? null;

        let disposition;
        let reasonCode;
        let existingSourcesOnDisk = [];
        let openGates = [];

        if (Object.hasOwn(PROMOTION_READY_SUPPORTING_EVIDENCE, cell)) {
            const pr = PROMOTION_READY_SUPPORTING_EVIDENCE[cell];
            disposition = DISPOSITION_PROMOTION_READY;
            reasonCode = 'ADMISSIBLE_PURE_J2_SOURCE_ACTIVE_SCOPE004_005_PENDING_CLEAN_AST_AND_EDITORIAL_REVIEW';
            existingSourcesOnDisk = [{
                sourceId: 'TOAN_THU_J2',
                filePath: pr.sourcePath,
                locator: pr.locator,
                sourceFamily: pr.sourceFamily,
            }];
            openGates = [
                'CLEAN_AST_REAUTHORING_FROM_PASS1_DROP',
                'INDEPENDENT_B3_RELEASE_POLICY_3_CARBON_HIGH_EDITORIAL_REVIEW',
            ];
        } else if (cat === 'AUTHORED_CANDIDATE_BLOCKED_OR_GATED') {
            assertCondition(gRec, `Missing gated184 record for ${cell}`);
            existingSourcesOnDisk = (gRec.sourceLinks || []).map((s) => ({
                sourceId: s.sourceId ?? null,
                filePath: s.filePath ?? null,
                locator: s.locator ?? null,
                spanLfSha256: s.spanLfSha256 ?? null,
            }));
            openGates = [...new Set([...(gRec.post1028RemainingOwnerGates || []), ...(gRec.missingContractGates || [])])];

            if (haoRec && haoRec.haoClass === 'MATHEMATICALLY_UNREACHABLE_CLAUSE') {
                disposition = DISPOSITION_RETAIN_NEW_SOURCE;
                reasonCode = 'HAO_CLAUSE_MATHEMATICALLY_UNREACHABLE_ZERO_CHARTS_LOCKED_EXPLICIT_ZERO';
            } else {
                disposition = DISPOSITION_ENHANCED_QUALIFIERS;
                reasonCode = `GATED_NON_TAN_BIEN_CLASSICAL_SOURCE_${gRec.post1028BlockerCategory}`;
            }
        } else if (cat === 'WAVE20_EXTERNAL_ACQUIRED' || cat === 'WAVE21_EXTERNAL_ACQUIRED') {
            const extRec = w20Rec ?? w21Rec;
            assertCondition(extRec, `Missing Wave 20/21 record for ${cell}`);
            existingSourcesOnDisk = [{
                sourceId: extRec.sourceId,
                edition: extRec.edition ? 'NON_TAN_BIEN_EXTERNAL_ARCHIVAL_PRINT' : null,
                classicalTextSha256: extRec.classicalTextSha256 ?? null,
                schoolAttribution: extRec.schoolAttribution ?? null,
            }];
            if (extRec.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607') {
                disposition = DISPOSITION_RETAIN_NEW_SOURCE;
                reasonCode = 'WANLI_1607_RESEARCH_ONLY_ISOLATED_6MH_INCOMPATIBLE_WITH_B3_3MH_ENGINE';
                openGates = ['OD-WANLI-1607-SCHOOL-PROFILE_RESEARCH_ONLY', 'REQUIRES_B3_COMPATIBLE_NON_TAN_BIEN_SOURCE'];
            } else {
                disposition = DISPOSITION_ENHANCED_QUALIFIERS;
                reasonCode = extRec.sourceId === 'EXT_ZWDSS_QUANSHU_JUAN2'
                    ? 'QUANSHU_GENERAL_12_GODS_REQUIRES_DOMAIN_PALACE_SPECIFICITY_RULING'
                    : 'QUANSHU_TEMPORAL_LIMIT_GATED_UNDER_MDC_D7_1';
                openGates = extRec.sourceId === 'EXT_ZWDSS_QUANSHU_JUAN2'
                    ? ['REQUIRES_DOMAIN_PALACE_SPECIFICITY_RULING', 'GATE-RIGHTS-WIKISOURCE-02']
                    : ['MDC-D7/1', 'GATE-RIGHTS-WIKISOURCE-02'];
            }
        } else if (cat === 'SOURCE_READY_CANDIDATE') {
            assertCondition(w18Rec, `Missing Wave 18 record for ${cell}`);
            disposition = DISPOSITION_RETAIN_NEW_SOURCE;
            reasonCode = 'WAVE18_T1_WORKING_TRANSCRIPTION_BARRED_BY_OD_SRC_TB_01';
            existingSourcesOnDisk = [{
                sourceId: w18Rec.sourceId ?? 'T1_WORKING_TRANSCRIPTION',
                barredUnder: 'OD-SRC-TB-01',
            }];
            openGates = ['OD-SRC-TB-01', 'GATE-T1-CONTEXT-CONTRACT'];
        } else if (
            cat === 'NO_SOURCE'
            || cat === 'BARRED_TAN_BIEN_OD_SRC_TB_01'
            || cat === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE'
            || cat === 'BARRED_KV_POINT2_OD_SUP_KV_01'
            || cat === 'BARRED_KV_POINT4_OD_SUP_KV_01'
            || cat === 'QUARANTINED'
        ) {
            disposition = DISPOSITION_RETAIN_NEW_SOURCE;
            reasonCode = `NO_ADMISSIBLE_NON_TAN_BIEN_SOURCE_${cat}`;
            openGates = cat === 'NO_SOURCE'
                ? ['EXHAUSTED_ZERO_LEGITIMATE_HITS']
                : cat.startsWith('BARRED_TAN_BIEN') || cat === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE'
                    ? ['OD-SRC-TB-01']
                    : cat.startsWith('BARRED_KV')
                        ? ['OD-SUP-KV-01']
                        : ['QUARANTINED_SOURCE_DEFECT'];
        } else {
            throw new Error(`Unhandled Wave 19 category ${cat} on ${cell}`);
        }

        supportingActiveDerivedCells.push({
            cell,
            unitId: info.unitId,
            candidateId: info.candidateId,
            starId: info.starId,
            palaceId: info.palaceId,
            palaceTier: palaceTierOf(info.palaceId),
            decisionKey: 'MDC-LEVELC/1#OD-SUP-DERIVED-01',
            currentRuleBasis: 'derived_rule',
            wave19Category: cat,
            disposition,
            reasonCode,
            existingSourcesOnDisk,
            openGates,
            structuralQualifiers: deepQualifiersForCell(info.starId, info.palaceId, 'phu_tinh', {
                wave19Category: cat,
                gatedCohortId: gRec?.cohortId ?? null,
            }),
            promotionAllowedWithoutEditorialReview: false,
            requiresIndependentEditorialReview: true,
        });
    }

    const countByDisposition = (rows) => {
        const out = {
            [DISPOSITION_PROMOTION_READY]: 0,
            [DISPOSITION_RETAIN_NEW_SOURCE]: 0,
            [DISPOSITION_ENHANCED_QUALIFIERS]: 0,
        };
        for (const r of rows) out[r.disposition] += 1;
        return out;
    };

    const majorCounts = countByDisposition(majorDerivedCells);
    const supportingCounts = countByDisposition(supportingActiveDerivedCells);
    const combinedCounts = {
        [DISPOSITION_PROMOTION_READY]: majorCounts[DISPOSITION_PROMOTION_READY] + supportingCounts[DISPOSITION_PROMOTION_READY],
        [DISPOSITION_RETAIN_NEW_SOURCE]: majorCounts[DISPOSITION_RETAIN_NEW_SOURCE] + supportingCounts[DISPOSITION_RETAIN_NEW_SOURCE],
        [DISPOSITION_ENHANCED_QUALIFIERS]: majorCounts[DISPOSITION_ENHANCED_QUALIFIERS] + supportingCounts[DISPOSITION_ENHANCED_QUALIFIERS],
    };

    const body = {
        schema: 'b3.phase4-derived-cell-reassessment/1',
        workstream: 'Phase 4 WS-D Deep Star x Palace Interactions & Derived-Cell Reassessment',
        status: 'INERT',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        registeredInV3Release: false,
        interpretationAllowed: false,
        publicExposure: false,
        ownerAuthorized: false,
        releaseAuthorized: false,
        isPermissionToPublish: false,
        claimedReleasedDelta: 0,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        expertVerified: false,
        winner: null,
        winnerProfileId: null,
        scoring: 'NONE',
        netting: false,
        definiteFutureEventPredictionsAllowed: false,
        tanBienPolicyEnforced: 'OD-SRC-TB-01_ZERO_NEW_TAN_BIEN_TEXT',
        inputArtifactPins: {
            v3ReleaseSha256: sha256FileLf(v3RelPath),
            wave19SuccessorV2Sha256: sha256FileLf(w19v2Path),
            gated184Sha256: sha256FileLf(g184Path),
            chinhTinhFinal13Sha256: sha256FileLf(ct13Path),
            wave18Sha256: sha256FileLf(w18Path),
            wave20Sha256: sha256FileLf(w20Path),
            wave21Sha256: sha256FileLf(w21Path),
            wave25Sha256: sha256FileLf(w25Path),
            derivedJuan2Sha256: sha256FileLf(j2Path),
            exp23SourceEvidenceSha256: sha256FileLf(exp23EvidencePath),
        },
        liveBaselineCounts: {
            v3TotalCandidates: v3.candidates.length,
            v3ReleasedUnits: releasedTotal,
            v3WithheldUnits: withheldTotal,
            majorCanonicalCells: 168,
            majorExplicitCells: majorExplicitCells.size,
            majorDerivedCells: majorDerivedCells.length,
            supportingCanonicalCells: 948,
            supportingExplicitCells: supExplicitCells.size,
            supportingActiveDerivedCells: supportingActiveDerivedCells.length,
            supportingOverriddenDerivedCells: overriddenSupportingLevelCCells.length,
            supportingMathematicallyUnreachableCells: 22,
        },
        reassessmentSummary: {
            totalReassessedCells: majorDerivedCells.length + supportingActiveDerivedCells.length,
            majorDerivedCounts: majorCounts,
            supportingActiveDerivedCounts: supportingCounts,
            combinedCounts,
            promotionReadyCellsList: [
                ...majorDerivedCells.filter((c) => c.disposition === DISPOSITION_PROMOTION_READY).map((c) => c.cell),
                ...supportingActiveDerivedCells.filter((c) => c.disposition === DISPOSITION_PROMOTION_READY).map((c) => c.cell),
            ],
        },
        majorDerivedCells,
        supportingActiveDerivedCells,
        overriddenSupportingLevelCCells,
    };

    scanJsonSafety(body);
    const packageSha256 = crypto.createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex');
    return { ...body, packageSha256 };
}

export function verifyReassessment() {
    const jsonText = checkLfAndPathHygiene(ARTIFACT_PATH);
    const readmeText = checkLfAndPathHygiene(README_PATH);
    checkLfAndPathHygiene(__filename);

    const linkReport = checkMarkdownFile(README_PATH, REPO_ROOT);
    assertCondition(linkReport.length === 0, `Broken markdown links in README.md: ${JSON.stringify(linkReport)}`);

    const recorded = JSON.parse(jsonText);
    scanJsonSafety(recorded);

    assertCondition(recorded.status === 'INERT', 'status must remain INERT');
    assertCondition(recorded.publication === 'WITHHELD', 'publication must remain WITHHELD');
    assertCondition(recorded.editorialRelease === 'WITHHELD', 'editorialRelease must remain WITHHELD');
    assertCondition(recorded.interpretationAllowed === false, 'interpretationAllowed must be false');
    assertCondition(recorded.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
    assertCondition(recorded.scoring === 'NONE' && recorded.netting === false && recorded.winner === null, 'scoring/netting/winner lock failed');

    const { packageSha256: recordedSha, ...withoutSha } = recorded;
    const computedSha = crypto.createHash('sha256').update(canonicalJson(withoutSha), 'utf8').digest('hex');
    assertCondition(recordedSha === computedSha, `packageSha256 mismatch: recorded=${recordedSha}, computed=${computedSha}`);
    assertCondition(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

    const v3RelPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
    const ledRelPath = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
    const v3Buf = fs.readFileSync(path.join(REPO_ROOT, v3RelPath));
    const ledBuf = fs.readFileSync(path.join(REPO_ROOT, ledRelPath));
    assertCondition(!v3Buf.includes(0x0d), `CRLF detected in ${v3RelPath}`);
    assertCondition(!ledBuf.includes(0x0d), `CRLF detected in ${ledRelPath}`);
    verifyLiveV3ReleaseIntegrity({
        root: REPO_ROOT,
        v3Text: v3Buf.toString('utf8'),
        ledText: ledBuf.toString('utf8'),
        baselineMetrics: {
            v3TotalRegistered: recorded.liveBaselineCounts.v3TotalCandidates,
            v3Released: recorded.liveBaselineCounts.v3ReleasedUnits,
            v3Withheld: recorded.liveBaselineCounts.v3WithheldUnits,
        },
        isDefaultLiveRead: true,
    });
    const liveV3Sha = crypto.createHash('sha256').update(v3Buf).digest('hex');
    const v3Changed = liveV3Sha !== recorded.inputArtifactPins.v3ReleaseSha256;
    if (v3Changed) {
        const liveV3 = JSON.parse(v3Buf.toString('utf8'));
        const liveLedger = JSON.parse(ledBuf.toString('utf8'));
        const ledgerById = new Map((liveLedger.entries ?? []).map((e) => [e.starId, e]));
        const excludePromotedUnits = new Set();
        for (const uid of [
            'P2:huu_bat:menh:2',
            'P2:huu_bat:menh:3',
            'P2:huu_bat:menh:4',
            'P2:huu_bat:menh:5',
            'P2:ta_phu:no_boc:2',
            'P2:ta_phu:menh:5',
            'P2:hoa_tinh:thien_di:4',
            'P2:linh_tinh:thien_di:3',
            'P2:thien_phu:phu_the:2',
        ]) {
            const token = 'v3u-' + Buffer.from(uid, 'utf8').toString('base64url');
            const cand = liveV3.candidates.find((c) => c.candidateId === token);
            if (cand?.publication === 'released' && isLegitimatelyPromotedLedgerEntry(ledgerById.get(token), cand)) {
                excludePromotedUnits.add(uid);
            }
        }
        const historicalRebuilt = buildReassessmentArtifact({ excludePromotedUnits });
        const normalizedExpected = {
            ...historicalRebuilt,
            inputArtifactPins: {
                ...historicalRebuilt.inputArtifactPins,
                v3ReleaseSha256: recorded.inputArtifactPins.v3ReleaseSha256,
            },
            liveBaselineCounts: {
                ...historicalRebuilt.liveBaselineCounts,
                v3TotalCandidates: recorded.liveBaselineCounts.v3TotalCandidates,
                v3ReleasedUnits: recorded.liveBaselineCounts.v3ReleasedUnits,
                v3WithheldUnits: recorded.liveBaselineCounts.v3WithheldUnits,
            },
        };
        const { packageSha256: _ignored, ...normBody } = normalizedExpected;
        const normSha = crypto.createHash('sha256').update(canonicalJson(normBody), 'utf8').digest('hex');
        assertCondition(normSha === recordedSha, `Rebuilt artifact sha mismatch (after legitimate V3 advancement): expected=${normSha}, recorded=${recordedSha}`);
    } else {
        const expected = buildReassessmentArtifact();
        assertCondition(expected.packageSha256 === recordedSha, `Rebuilt artifact sha mismatch: expected=${expected.packageSha256}, recorded=${recordedSha}`);
    }

    assertCondition(recorded.liveBaselineCounts.majorExplicitCells === 160, 'Expected 160 explicit major cells');
    assertCondition(recorded.liveBaselineCounts.majorDerivedCells === 8, 'Expected 8 derived major cells');
    assertCondition(recorded.liveBaselineCounts.supportingExplicitCells === 124, 'Expected 124 explicit supporting cells');
    assertCondition(recorded.liveBaselineCounts.supportingActiveDerivedCells === 802, 'Expected 802 active derived supporting cells');
    assertCondition(recorded.liveBaselineCounts.supportingOverriddenDerivedCells === 37, 'Expected 37 overridden supporting Level-C cells');
    assertCondition(recorded.reassessmentSummary.totalReassessedCells === 810, 'Expected 810 total reassessed cells');

    // Disjointness & zero Tan Bien promotion leaks
    const allCells = [
        ...recorded.majorDerivedCells.map((c) => `M:${c.cell}`),
        ...recorded.supportingActiveDerivedCells.map((c) => `S:${c.cell}`),
    ];
    assertCondition(new Set(allCells).size === 810, 'Duplicate cell in reassessment output');
    for (const row of [...recorded.majorDerivedCells, ...recorded.supportingActiveDerivedCells]) {
        assertCondition(VALID_DISPOSITIONS.includes(row.disposition), `Invalid disposition on ${row.cell}`);
        assertCondition(row.promotionAllowedWithoutEditorialReview === false, `Promotion without review forbidden on ${row.cell}`);
        if (row.disposition === DISPOSITION_PROMOTION_READY) {
            assertCondition(!row.wave19Category || !String(row.wave19Category).includes('TAN_BIEN'), `Tan Bien cell must not be promotion ready: ${row.cell}`);
            assertCondition(row.existingSourcesOnDisk.every((s) => s.sourceId !== 'T1_WORKING_TRANSCRIPTION'), `T1 source barred on ${row.cell}`);
        }
    }

    // Smoke-check live 9-dimension engine helper linkage without mutating chart
    const probeChart = {
        ok: true,
        palaces: Array.from({ length: 12 }, (_, idx) => {
            const b = idx + 1;
            const fn = [
                'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
                'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
            ][idx];
            return {
                id: String(b),
                branchId: b,
                branchName: ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'][idx],
                functionId: fn,
                isMenh: fn === 'menh',
                isThan: fn === 'menh',
                isTuan: false,
                isTriet: false,
                stars: fn === 'menh' ? [{ instanceId: '1:tu_vi:major:0', starId: 'tu_vi', category: 'chinh_tinh', list: 'major', palaceId: '1', brightness: 'B', brightnessStatus: 'known' }] : [],
            };
        }),
        lunar: { canIndex: 0, chiIndex: 1 },
        calendar: { certainty: 'COMPUTED' },
    };
    const deepProbe = evaluateDeepStarPalaceInteractions(probeChart, { focusPalaces: ['menh'] });
    assertCondition(deepProbe.ok === true && deepProbe.publication === 'WITHHELD', 'Deep engine probe failed');

    return {
        ok: true,
        packageSha256: recordedSha,
        majorDerivedCounts: recorded.reassessmentSummary.majorDerivedCounts,
        supportingActiveDerivedCounts: recorded.reassessmentSummary.supportingActiveDerivedCounts,
        combinedCounts: recorded.reassessmentSummary.combinedCounts,
        totalReassessedCells: recorded.reassessmentSummary.totalReassessedCells,
    };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    const args = new Set(process.argv.slice(2));
    if (args.has('--write')) {
        const artifact = buildReassessmentArtifact();
        fs.mkdirSync(PKG_DIR, { recursive: true });
        fs.writeFileSync(ARTIFACT_PATH, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');
        console.log(JSON.stringify({
            written: path.relative(REPO_ROOT, ARTIFACT_PATH),
            reassessmentSummary: artifact.reassessmentSummary,
            packageSha256: artifact.packageSha256,
        }, null, 2));
    } else if (args.has('--check') || args.size === 0) {
        console.log(JSON.stringify(verifyReassessment(), null, 2));
    } else {
        throw new Error(`Unsupported arguments: ${[...args].join(' ')}`);
    }
}
