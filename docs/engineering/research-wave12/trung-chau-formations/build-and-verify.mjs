#!/usr/bin/env node
// Deterministic builder & verifier for Wave-12 Trung Châu & Classical Formations package.
// Recomputes live coverage, verifies 24 source spans + 12 definition digests, runs all 12-orbit
// geometric proofs, casts real ENGINE_CAST witnesses, and verifies/writes LF JSON with packageSha256.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3 } from '../../../../backend/src/calendar/b3Calendar.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import {
    WAVE12_FORMATIONS_SCHEMA,
    WAVE12_GOVERNANCE_LOCKS,
    WAVE12_FORMATION_CATALOG,
    verifyWave12SourceAndDefinitionDigests,
    verifyWave12GeometricInvariants,
    computeWave12LiveCoverageSnapshot,
    evaluateWave12Formation,
    evaluateAllWave12Formations,
} from '../../../../backend/private/trungChau60/wave12FormationsExt.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../../../../');
const OUTPUT_PATH = resolve(__dirname, 'wave12-formations-coverage-and-witnesses.v1.json');

function canonicalStringify(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(canonicalStringify).join(',')}]`;
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

function sha256Hex(text) {
    return createHash('sha256').update(text, 'utf8').digest('hex');
}

function castEngineChart({ year, month, day, hour, gender }) {
    const b3 = convertB3({ year, month, day });
    if (!b3.ok) {
        throw new Error(`CALENDAR_FAILED:${year}-${month}-${day}`);
    }
    const tuviInfo = calculateTuVi(
        b3.lunar.canIndex,
        b3.lunar.chiIndex,
        b3.lunar.lunarDay,
        b3.lunar.lunarMonth,
        hourBranchIndex(hour),
        gender,
        b3.lunar.isLeapMonth
    );
    const chart = normalizeChart({
        tuviInfo,
        lunarInfo: b3.lunar,
        input: { year, month, day, hour, gender },
    });
    if (!chart.ok) {
        throw new Error(`CHART_NORMALIZE_FAILED:${year}-${month}-${day}`);
    }
    return chart;
}

// Curated real ENGINE_CAST witnesses covering positive, transformation/rescue, conditional,
// breaker-negated (PHÁ CÁCH), gated (UNRESOLVED), and non-matching negative controls.
const WITNESS_SPECS = [
    // WF12-01 (combo_02 Tử Phủ Vũ Tướng)
    { witnessId: 'W12-01-POS', formationKey: 'WF12-01', kind: 'POSITIVE', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-01-COND', formationKey: 'WF12-01', kind: 'CONDITIONAL_CO_QUAN', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 9, hour: 4, gender: 1 }, expectedState: 'PHA_CACH_CONDITIONAL' },
    { witnessId: 'W12-01-BRK', formationKey: 'WF12-01', kind: 'BREAKER_PHA_CACH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 1, day: 12, hour: 13, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-01-NEG', formationKey: 'WF12-01', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 5, day: 2, hour: 17, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-02 (combo_04 Sát Phá Tham + Triều Đẩu + RST_01)
    { witnessId: 'W12-02-POS', formationKey: 'WF12-02', kind: 'POSITIVE', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 7, hour: 12, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-02-RST', formationKey: 'WF12-02', kind: 'RESCUE_CUU_GIAI', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1990, month: 3, day: 7, hour: 1, gender: 1 }, expectedState: 'CUU_GIAI_RESTORED' },
    { witnessId: 'W12-02-BRK', formationKey: 'WF12-02', kind: 'BREAKER_PHA_CACH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 5, day: 12, hour: 17, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-02-NEG', formationKey: 'WF12-02', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-03 (combo_10 Nhật Chiếu Lôi Môn)
    { witnessId: 'W12-03-POS', formationKey: 'WF12-03', kind: 'POSITIVE_DAY', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1972, month: 9, day: 17, hour: 12, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-03-NIGHT-D1', formationKey: 'WF12-03', kind: 'GATED_D1_NIGHT', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1975, month: 3, day: 7, hour: 21, gender: 1 }, expectedState: 'UNRESOLVED' },
    { witnessId: 'W12-03-BRK', formationKey: 'WF12-03', kind: 'BREAKER_PHA_CACH', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1975, month: 11, day: 2, hour: 13, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-03-NEG', formationKey: 'WF12-03', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1975, month: 5, day: 2, hour: 17, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-04 (combo_13 Hỏa Tham TRANS_02)
    { witnessId: 'W12-04-BIEN', formationKey: 'WF12-04', kind: 'TRANSFORMATION_BIEN_CACH', schoolProfile: 'LUC_BAN_TRIEU', birth: { year: 1989, month: 1, day: 2, hour: 21, gender: 1 }, expectedState: 'BIEN_CACH' },
    { witnessId: 'W12-04-BRK', formationKey: 'WF12-04', kind: 'BREAKER_PHA_CACH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 9, day: 12, hour: 9, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-04-NEG', formationKey: 'WF12-04', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'LUC_BAN_TRIEU', birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-05 (combo_14 Linh Tham TRANS_02)
    { witnessId: 'W12-05-BIEN', formationKey: 'WF12-05', kind: 'TRANSFORMATION_BIEN_CACH', schoolProfile: 'LUC_BAN_TRIEU', birth: { year: 1975, month: 5, day: 2, hour: 17, gender: 1 }, expectedState: 'BIEN_CACH' },
    { witnessId: 'W12-05-BRK', formationKey: 'WF12-05', kind: 'BREAKER_PHA_CACH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1977, month: 5, day: 7, hour: 17, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-05-NEG', formationKey: 'WF12-05', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'LUC_BAN_TRIEU', birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-06 (combo_15 Thạch Trung Ẩn Ngọc)
    { witnessId: 'W12-06-POS', formationKey: 'WF12-06', kind: 'POSITIVE', schoolProfile: 'LUC_BAN_TRIEU', birth: { year: 1973, month: 4, day: 7, hour: 20, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-06-COND', formationKey: 'WF12-06', kind: 'CONDITIONAL_MISSING_TAM_HOA', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1979, month: 6, day: 7, hour: 12, gender: 1 }, expectedState: 'PHA_CACH_CONDITIONAL' },
    { witnessId: 'W12-06-BRK', formationKey: 'WF12-06', kind: 'BREAKER_PHA_CACH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 9, day: 7, hour: 5, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-06-NEG', formationKey: 'WF12-06', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'LUC_BAN_TRIEU', birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-07 (combo_16 Tam Kỳ Gia Hội + D-3 disputed stem)
    { witnessId: 'W12-07-POS', formationKey: 'WF12-07', kind: 'POSITIVE_UNANIMOUS_STEM', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1986, month: 3, day: 7, hour: 17, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-07-D3', formationKey: 'WF12-07', kind: 'GATED_D3_DISPUTED_STEM', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1981, month: 3, day: 2, hour: 17, gender: 1 }, expectedState: 'UNRESOLVED' },
    { witnessId: 'W12-07-BRK', formationKey: 'WF12-07', kind: 'BREAKER_PHA_CACH', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1977, month: 3, day: 27, hour: 9, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-07-NEG', formationKey: 'WF12-07', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 5, day: 2, hour: 17, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-08 (combo_22 Hình Kỵ Giáp Ấn vs Tài Ấm Giáp Ấn)
    { witnessId: 'W12-08-POS', formationKey: 'WF12-08', kind: 'POSITIVE_TAI_AM', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 13, hour: 22, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-08-RST', formationKey: 'WF12-08', kind: 'RESCUE_TAI_AM_OVER_SAT', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 3, day: 27, hour: 21, gender: 1 }, expectedState: 'CUU_GIAI_RESTORED' },
    { witnessId: 'W12-08-BRK', formationKey: 'WF12-08', kind: 'BREAKER_HINH_KY', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1977, month: 3, day: 22, hour: 17, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-08-NEG', formationKey: 'WF12-08', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 5, day: 2, hour: 17, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-09 (combo_30 Nhật Nguyệt Tàng Huy / Phản Bối + D-1 gate)
    { witnessId: 'W12-09-D1', formationKey: 'WF12-09', kind: 'GATED_D1_PHAN_BOI', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1970, month: 1, day: 1, hour: 0, gender: 1 }, expectedState: 'UNRESOLVED' },
    { witnessId: 'W12-09-NEG', formationKey: 'WF12-09', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'NAM_PHAI_W1', birth: { year: 1972, month: 9, day: 17, hour: 12, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-10 (combo_44 Đế Ngộ Hung Đồ vs Phụ Bật Củng Chủ)
    { witnessId: 'W12-10-POS', formationKey: 'WF12-10', kind: 'POSITIVE_PHU_BAT_CUNG_CHU', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-10-RST', formationKey: 'WF12-10', kind: 'RESCUE_CUU_GIAI', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1973, month: 5, day: 5, hour: 8, gender: 1 }, expectedState: 'CUU_GIAI_RESTORED' },
    { witnessId: 'W12-10-BRK', formationKey: 'WF12-10', kind: 'BREAKER_HUNG_DO', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 3, day: 17, hour: 1, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-10-NEG', formationKey: 'WF12-10', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 5, day: 2, hour: 17, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-11 (combo_53 Cát Xứ Tàng Hung)
    { witnessId: 'W12-11-POS', formationKey: 'WF12-11', kind: 'POSITIVE_CLEAN_LOC', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 7, hour: 4, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-11-BRK', formationKey: 'WF12-11', kind: 'BREAKER_LOC_KY', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 1, day: 1, hour: 14, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-11-SP01', formationKey: 'WF12-11', kind: 'GATED_SP01_TUAN_TRIET', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 1, day: 12, hour: 9, gender: 1 }, expectedState: 'UNRESOLVED' },
    { witnessId: 'W12-11-NEG', formationKey: 'WF12-11', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1975, month: 3, day: 17, hour: 1, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },

    // WF12-12 (combo_56 Chúng Thủy Triều Đông)
    { witnessId: 'W12-12-POS', formationKey: 'WF12-12', kind: 'POSITIVE_OPPOSITE_AXIS', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1983, month: 7, day: 5, hour: 6, gender: 1 }, expectedState: 'THANH_CACH' },
    { witnessId: 'W12-12-BRK', formationKey: 'WF12-12', kind: 'BREAKER_PHA_CACH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1977, month: 9, day: 2, hour: 9, gender: 1 }, expectedState: 'PHA_CACH_BROKEN' },
    { witnessId: 'W12-12-NEG', formationKey: 'WF12-12', kind: 'NEGATIVE_NON_MATCH', schoolProfile: 'VUONG_DINH_CHI', birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },
];

export function buildWave12Artifact() {
    const digestReport = verifyWave12SourceAndDefinitionDigests({ repoRoot: REPO_ROOT });
    if (!digestReport.ok) {
        throw new Error(`DIGEST_VERIFICATION_FAILED:${JSON.stringify(digestReport.mismatches)}`);
    }
    const geometricReport = verifyWave12GeometricInvariants();
    if (!geometricReport.ok) {
        throw new Error(`GEOMETRIC_VERIFICATION_FAILED:${JSON.stringify(geometricReport)}`);
    }
    const coverage = computeWave12LiveCoverageSnapshot();

    const witnesses = WITNESS_SPECS.map((spec) => {
        const chart = castEngineChart(spec.birth);
        const evalRes = evaluateWave12Formation(chart, spec.formationKey, { schoolProfile: spec.schoolProfile });
        if (evalRes.state !== spec.expectedState) {
            throw new Error(`WITNESS_MISMATCH:${spec.witnessId}:expected=${spec.expectedState}:actual=${evalRes.state}`);
        }
        return {
            witnessId: spec.witnessId,
            formationKey: spec.formationKey,
            combinationId: evalRes.combinationId,
            kind: spec.kind,
            schoolProfile: spec.schoolProfile,
            birth: spec.birth,
            canIndex: chart.lunar.canIndex,
            chiIndex: chart.lunar.chiIndex,
            menhBranchId: evalRes.menhBranchId,
            menhSystemId: evalRes.menhSystemId,
            actualState: evalRes.state,
            entryHeadMatched: evalRes.entryHeadMatched,
            tailClausesTriggered: evalRes.tailClausesTriggered,
            activeBreakers: evalRes.activeBreakers,
            transformations: evalRes.transformations,
            rescues: evalRes.rescues,
            blockingContracts: evalRes.blockingContracts,
            crossSchoolByProfile: evalRes.crossSchoolComparison.byProfile,
            unanimousAcrossProfiles: evalRes.crossSchoolComparison.unanimous,
            definitionDigest: evalRes.definitionDigest,
        };
    });

    // Also run a representative full-12 batch evaluation on 1970-02-07 20:00 as a deterministic batch anchor.
    const batchSummary = evaluateAllWave12Formations(castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 }));

    const bodyWithoutSha = {
        schema: 'b3.research-wave12.trung-chau-formations-coverage/1',
        moduleSchema: WAVE12_FORMATIONS_SCHEMA,
        governance: WAVE12_GOVERNANCE_LOCKS,
        liveCoverage: coverage,
        digestVerification: {
            ok: digestReport.ok,
            verifiedDefinitionsCount: digestReport.verifiedDefinitionsCount,
            verifiedSourceAnchorsCount: digestReport.verifiedSourceAnchorsCount,
        },
        geometricVerification: {
            ok: geometricReport.ok,
            invariants: geometricReport.invariants,
            impossibleCounts: geometricReport.impossibleCounts,
        },
        formationCatalogSummary: WAVE12_FORMATION_CATALOG.map((d) => ({
            formationKey: d.formationKey,
            combinationId: d.combinationId,
            name: d.name,
            classicalTitleZh: d.classicalTitleZh,
            systemFamily: d.systemFamily,
            linkedAxisCodes: d.linkedAxisCodes,
            definitionDigest: d.definitionDigest,
            sourceDigests: d.sourceDigests,
            invariantId: d.geometricReachabilityInvariant.invariantId,
            reachableOrbitCellsOver144: d.geometricReachabilityInvariant.reachableOrbitCellsOver144,
        })),
        witnessCount: witnesses.length,
        witnesses,
        batchAnchorCounts: batchSummary.countsByState,
    };

    const packageSha256 = sha256Hex(canonicalStringify(bodyWithoutSha));
    return {
        ...bodyWithoutSha,
        packageSha256,
    };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const checkOnly = process.argv.includes('--check');
    const artifact = buildWave12Artifact();
    const expectedJson = `${JSON.stringify(artifact, null, 2)}\n`;
    if (checkOnly) {
        const disk = readFileSync(OUTPUT_PATH, 'utf8');
        if (disk.includes('\r\n')) {
            throw new Error('ARTIFACT_CRLF_DETECTED');
        }
        if (disk !== expectedJson) {
            throw new Error('ARTIFACT_OUT_OF_SYNC_WITH_BUILDER');
        }
        console.log(`VERIFIED wave12-formations-coverage-and-witnesses.v1.json (${artifact.witnessCount} witnesses, packageSha256=${artifact.packageSha256})`);
    } else {
        writeFileSync(OUTPUT_PATH, expectedJson, 'utf8');
        console.log(`WROTE wave12-formations-coverage-and-witnesses.v1.json (${artifact.witnessCount} witnesses, packageSha256=${artifact.packageSha256})`);
    }
}
