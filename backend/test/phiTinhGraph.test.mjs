import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { profileSetIdentity } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, validateTuHoaProfileSet } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import {
    COMPARATIVE_PHI_TINH_TU_HOA_TABLES,
    FULL_93_NATAL_STAR_IDS,
    KHAM_THIEN_18_CORE_STAR_IDS,
    PHI_TINH_MODES,
    buildPhiHoaGraph,
    computeFlyingTransformation,
    detectPhiHoaStructuralPatterns,
    evaluateD3NatalGuardVector,
    resolvePalaceStemsAndLaiNhan,
    traceKyChuyenKyFromEdges,
    validatePhiTinhModeAndProfile,
} from '../private/phiTinh/flyingAndGraph.js';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const backendDir = join(repoRoot, 'backend');
const moduleFile = join(backendDir, 'private', 'phiTinh', 'flyingAndGraph.js');
const profilesV1File = join(backendDir, 'src', 'knowledge', 'tuHoa', 'profiles.v1.json');
const vectorsFile = join(
    repoRoot,
    'docs',
    'engineering',
    'classical-source-research',
    'layer3-tuhoa-phitinh-test-vectors-v2',
    'tuhoa-phitinh-executable-vectors.json',
);

const sha256Text = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const canonical = (v) =>
    v !== null && typeof v === 'object'
        ? Array.isArray(v)
            ? v.map(canonical)
            : Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]))
        : v;
const sha256Canonical = (v) => sha256Text(JSON.stringify(canonical(v)));

const profilesV1BytesBefore = readFileSync(profilesV1File, 'utf8');
const profilesV1ShaBefore = sha256Text(profilesV1BytesBefore);
const vectorsDoc = JSON.parse(readFileSync(vectorsFile, 'utf8'));

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
    'advice',
    'confidence',
    'fortune',
    'meaning',
    'netpolarity',
    'pct',
    'percent',
    'percentage',
    'percentages',
    'point',
    'points',
    'prob',
    'probability',
    'prose',
    'rank',
    'ranking',
    'ranks',
    'rate',
    'rates',
    'rating',
    'ratings',
    'ratio',
    'ratios',
    'score',
    'scores',
    'strength',
    'weight',
    'weighting',
    'weights',
]);

function isDeeplyFrozen(value, seen = new Set()) {
    if (value === null || typeof value !== 'object') return true;
    if (seen.has(value)) return true;
    seen.add(value);
    if (!Object.isFrozen(value)) return false;
    for (const key of Object.keys(value)) {
        if (!isDeeplyFrozen(value[key], seen)) return false;
    }
    return true;
}

function collectForbiddenKeys(value, path = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectForbiddenKeys(item, `${path}[${idx}]`, out));
        return out;
    }
    for (const [key, child] of Object.entries(value)) {
        const lower = key.toLowerCase();
        const tokens = key
            .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
        if (
            FORBIDDEN_EVALUATIVE_KEYS.has(lower) ||
            tokens.some((tok) => FORBIDDEN_EVALUATIVE_KEYS.has(tok) && key !== 'proseAllowed')
        ) {
            out.push(`${path}.${key}`);
        }
        collectForbiddenKeys(child, `${path}.${key}`, out);
    }
    return out;
}

function walkDir(dir) {
    return readdirSync(dir).flatMap((name) => {
        if (name === 'node_modules') return [];
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walkDir(full) : [full];
    });
}

test('pure module isolation, cleanliness, frozen constants, and comparative table isolation', () => {
    const sourceText = readFileSync(moduleFile, 'utf8');
    assert.equal(sourceText.includes('\r'), false, 'CRLF forbidden');
    for (const [idx, line] of sourceText.split('\n').entries()) {
        assert.equal(/\s+$/.test(line), false, `trailing whitespace at line ${idx + 1}`);
    }

    const bannedPatterns = [
        /\bfrom\s+['"](node:)?(fs|http|https|net|child_process)['"]/,
        /\bexpress\b/,
        /\bfetch\s*\(/,
        /process\.env/,
        /console\./,
        /localStorage/,
        /sessionStorage/,
        /\brequire\s*\(/,
        /\bimport\s*\(/,
        /createRequire/,
        /\beval\s*\(/,
        /new\s+Function\b/,
        /lib\/nihai/i,
        /docs\/tianji-ziwei/i,
        /lib\/classics\/data/i,
        /\bni_quote\b/i,
        /9789888317127/,
    ];
    for (const pattern of bannedPatterns) {
        assert.equal(pattern.test(sourceText), false, `flyingAndGraph.js matched banned pattern ${pattern}`);
    }

    const publicFiles = [...walkDir(join(backendDir, 'src')), ...walkDir(join(repoRoot, 'frontend', 'src'))];
    assert.ok(publicFiles.length > 100);
    const leaks = publicFiles.filter((f) => readFileSync(f, 'utf8').includes('private/phiTinh'));
    assert.deepEqual(leaks, []);

    assert.equal(isDeeplyFrozen(PHI_TINH_MODES), true);
    assert.equal(isDeeplyFrozen(KHAM_THIEN_18_CORE_STAR_IDS), true);
    assert.equal(isDeeplyFrozen(FULL_93_NATAL_STAR_IDS), true);
    assert.equal(isDeeplyFrozen(COMPARATIVE_PHI_TINH_TU_HOA_TABLES), true);

    assert.deepEqual(PHI_TINH_MODES, {
        BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET: 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET',
        PHI_TINH_TAM_HOP_FULL_MAJOR_AUX: 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX',
    });
    assert.equal(KHAM_THIEN_18_CORE_STAR_IDS.length, 18);
    assert.equal(FULL_93_NATAL_STAR_IDS.length, 93);
    assert.deepEqual(KHAM_THIEN_18_CORE_STAR_IDS, [
        'tu_vi',
        'thien_co',
        'thai_duong',
        'vu_khuc',
        'thien_dong',
        'liem_trinh',
        'thien_phu',
        'thai_am',
        'tham_lang',
        'cu_mon',
        'thien_tuong',
        'thien_luong',
        'that_sat',
        'pha_quan',
        'ta_phu',
        'huu_bat',
        'van_xuong',
        'van_khuc',
    ]);

    assert.deepEqual(
        Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES).sort(),
        ['bac-phai-kham-thien-18-star', 'trung-chau-luc-ban-trieu', 'trung-chau-vuong-dinh-chi'],
    );
    assert.equal(TU_HOA_PROFILE_IDS.length, 5);
    for (const compId of Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES)) {
        assert.equal(TU_HOA_PROFILE_IDS.includes(compId), false);
        assert.equal(COMPARATIVE_PHI_TINH_TU_HOA_TABLES[compId].committedInProfilesV1, false);
        assert.equal(COMPARATIVE_PHI_TINH_TU_HOA_TABLES[compId].publication, 'WITHHELD');
        assert.equal(COMPARATIVE_PHI_TINH_TU_HOA_TABLES[compId].interpretationAllowed, false);
    }

    // Verify all 40 cells in COMPARATIVE_PHI_TINH_TU_HOA_TABLES match fortyCellMatrix in tuhoa-phitinh-executable-vectors.json
    const fortyCells = vectorsDoc.natalTuHoaEightProfileAudit.fortyCellMatrix;
    assert.equal(fortyCells.length, 40);
    for (const cell of fortyCells) {
        assert.deepEqual(
            COMPARATIVE_PHI_TINH_TU_HOA_TABLES['trung-chau-vuong-dinh-chi'].cells[cell.stemVi][cell.slotId],
            cell.comparativeCarriers.trungChauVdc,
            `VDC mismatch at ${cell.cellKey}`,
        );
        assert.deepEqual(
            COMPARATIVE_PHI_TINH_TU_HOA_TABLES['trung-chau-luc-ban-trieu'].cells[cell.stemVi][cell.slotId],
            cell.comparativeCarriers.trungChauLbt,
            `LBT mismatch at ${cell.cellKey}`,
        );
        assert.deepEqual(
            COMPARATIVE_PHI_TINH_TU_HOA_TABLES['bac-phai-kham-thien-18-star'].cells[cell.stemVi][cell.slotId],
            cell.comparativeCarriers.bacPhaiKhamThien18,
            `Kham Thien 18 mismatch at ${cell.cellKey}`,
        );
    }
});

test('validatePhiTinhModeAndProfile enforces mode separation, blocks NAM_PHAI/TAM_HOP, and rejects unknown profiles', () => {
    for (const pid of [...TU_HOA_PROFILE_IDS, ...Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES)]) {
        const kham = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: pid,
        });
        assert.equal(kham.ok, true);
        assert.equal(kham.valid, true);
        assert.equal(kham.schoolMode, 'BAC_PHAI_KHAM_THIEN');
        assert.equal(kham.publication, 'WITHHELD');
        assert.equal(kham.interpretationAllowed, false);
        assert.equal(isDeeplyFrozen(kham), true);

        const full = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
            tuHoaProfileId: pid,
            schoolMode: 'BAC_PHAI_PHI_TINH_LAI',
        });
        assert.equal(full.ok, true);
        assert.equal(full.valid, true);
        assert.equal(full.schoolMode, 'BAC_PHAI_PHI_TINH_LAI');
        assert.equal(isDeeplyFrozen(full), true);
    }

    // Never silently combines the two modes!
    const mismatch1 = validatePhiTinhModeAndProfile({
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        schoolMode: 'BAC_PHAI_KHAM_THIEN',
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(mismatch1.ok, false);
    assert.equal(mismatch1.reasonCode, 'SUB_MODE_STAR_SCOPE_MISMATCH');

    const mismatch2 = validatePhiTinhModeAndProfile({
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        schoolMode: 'BAC_PHAI_PHI_TINH_LAI',
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(mismatch2.ok, false);
    assert.equal(mismatch2.reasonCode, 'SUB_MODE_STAR_SCOPE_MISMATCH');

    // Blocks NAM_PHAI / TAM_HOP / vn-tam-hop-default
    for (const forbidden of ['NAM_PHAI', 'TAM_HOP', 'vn-tam-hop-default']) {
        const bySchool = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            schoolMode: forbidden,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(bySchool.ok, false);
        assert.equal(bySchool.reasonCode, 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP');

        const byMode = validatePhiTinhModeAndProfile({
            mode: forbidden,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(byMode.ok, false);
        assert.equal(byMode.reasonCode, 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP');
    }

    // Blocks missing or unknown mode
    for (const badMode of [undefined, null, '', 'COMBINED_MODE', 'BAC_PHAI_KHAM_THIEN', 42]) {
        const res = validatePhiTinhModeAndProfile({
            mode: badMode,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(res.ok, false);
        assert.equal(res.reasonCode, 'INVALID_PHI_TINH_MODE');
    }

    // Blocks Tam Hợp overlays in Khâm Thiên 18-star sub-mode
    for (const overlay of [{ useBrightness: true }, { useTuanTriet: true }]) {
        const res = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            ...overlay,
        });
        assert.equal(res.ok, false);
        assert.equal(res.reasonCode, 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS');
    }

    // Explicitly rejects vn-toan-tap-v1 and missing/unknown profile IDs
    for (const badProfile of [undefined, null, '', 'vn-toan-tap-v1', 'unknown-profile', 'DEFAULT']) {
        const res = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: badProfile,
        });
        assert.equal(res.ok, false);
        assert.equal(res.reasonCode, 'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE');
    }
});

test('verifies all 960 Phi Hóa edges across 10 real B3 charts, mode separation, detectors, and zero chart mutation', () => {
    const realChartVectors = vectorsDoc.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors;
    assert.equal(realChartVectors.length, 10);

    let totalKhamEdges = 0;
    let totalFullEdges = 0;
    let totalSingleEdgesVerified = 0;

    for (const rc of realChartVectors) {
        const cast = castLocalChart(rc.birthInput);
        const chart = cast.normalizedChart;
        const chartCloneBefore = structuredClone(chart);
        const digestBefore = chartDigest(chart);
        assert.equal(digestBefore, rc.chartDigest, `${rc.chartId} chartDigest`);

        const gKham = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            schoolMode: 'BAC_PHAI_KHAM_THIEN',
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        const gFull = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
            schoolMode: 'BAC_PHAI_PHI_TINH_LAI',
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });

        assert.equal(gKham.ok, true);
        assert.equal(gFull.ok, true);
        assert.equal(isDeeplyFrozen(gKham), true);
        assert.equal(isDeeplyFrozen(gFull), true);
        assert.deepEqual(collectForbiddenKeys(gKham), []);
        assert.deepEqual(collectForbiddenKeys(gFull), []);

        // Governance locks
        for (const g of [gKham, gFull]) {
            assert.equal(g.publication, 'WITHHELD');
            assert.equal(g.interpretationAllowed, false);
            assert.equal(g.proseAllowed, false);
        }

        // Exact edge counts & SHA-256 parity with committed executable vectors
        assert.equal(gKham.edges.length, 48);
        assert.equal(gFull.edges.length, 48);
        assert.equal(gKham.edgesSha256, sha256Canonical(gKham.edges));
        assert.equal(gFull.edgesSha256, sha256Canonical(gFull.edges));
        assert.equal(gKham.edgesSha256, rc.khamThien18Expected.edgesSha256, `${rc.chartId} Kham Thien edgesSha256`);
        assert.equal(gFull.edgesSha256, rc.phiTinhFullExpected.edgesSha256, `${rc.chartId} Phi Tinh full edgesSha256`);
        assert.notEqual(gKham.edgesSha256, gFull.edgesSha256, `${rc.chartId} modes must stay distinct`);

        // Board filter stats prove 75 aux stars + 4 Tuần/Triệt flags stripped in Khâm Thiên vs 93 retained in Full mode
        assert.equal(gKham.boardFilterStats.retainedStarCount, rc.khamThien18Expected.retainedStarCount);
        assert.equal(gKham.boardFilterStats.strippedAuxStarCount, rc.khamThien18Expected.strippedAuxStarCount);
        assert.equal(gKham.boardFilterStats.strippedTuanTrietFlags, rc.khamThien18Expected.strippedTuanTrietFlags);
        assert.equal(gKham.edgeStats.resolvedEdgeCount, 48);
        assert.equal(gKham.edgeStats.disputedEdgeCount, rc.khamThien18Expected.disputedEdgeCount);

        assert.equal(gFull.boardFilterStats.retainedStarCount, rc.phiTinhFullExpected.retainedStarCount);
        assert.equal(gFull.boardFilterStats.strippedAuxStarCount, 0);
        assert.equal(gFull.boardFilterStats.strippedTuanTrietFlags, 0);
        assert.equal(gFull.edgeStats.resolvedEdgeCount, 48);

        assert.equal(gKham.edges.every((e) => e.targetAuxiliaryMetadata === null), true);
        assert.equal(
            gFull.edges.every(
                (e) =>
                    e.targetAuxiliaryMetadata !== null &&
                    typeof e.targetAuxiliaryMetadata.isTuan === 'boolean' &&
                    typeof e.targetAuxiliaryMetadata.isTriet === 'boolean',
            ),
            true,
        );

        // Verify Lai Nhân Cung parity
        assert.equal(gKham.laiNhan.branchId, rc.laiNhanExpected.branchId);
        assert.equal(gKham.laiNhan.functionId, rc.laiNhanExpected.functionId);
        assert.equal(gKham.laiNhan.classification, rc.laiNhanExpected.classification);
        assert.equal(gKham.laiNhan.isTuChinhVi, rc.laiNhanExpected.isTuChinhVi);

        // Verify structural pattern detectors against committed vector expectations
        const det = detectPhiHoaStructuralPatterns(gKham);
        assert.equal(det.ok, true);
        assert.equal(isDeeplyFrozen(det), true);
        assert.deepEqual(collectForbiddenKeys(det), []);
        assert.equal(det.lyTamCount, rc.detectorsExpected.lyTamCount);
        assert.equal(det.huongTamCount, rc.detectorsExpected.huongTamCount);
        assert.deepEqual(det.lyTamCompact, rc.detectorsExpected.lyTamEdges);
        assert.deepEqual(det.huongTamCompact, rc.detectorsExpected.huongTamEdges);
        assert.deepEqual(det.locXuatCompact, rc.detectorsExpected.locXuatEdges);
        assert.equal(det.phiNhapBatXuatCount, rc.detectorsExpected.phiNhapBatXuatCount);
        assert.equal(det.phiNhapDischargedCount, rc.detectorsExpected.phiNhapDischargedCount);
        assert.equal(det.maxKyChuyenKyHops, rc.detectorsExpected.maxKyChuyenKyHops);
        assert.deepEqual(det.distinctKyCycles, rc.detectorsExpected.kyDistinctCycles);
        assert.deepEqual(det.locTuyKyTauHighlights, rc.detectorsExpected.locTuyKyTauHighlights);

        // Verify all 96 individual computeFlyingTransformation edges per chart match buildPhiHoaGraph 1-to-1
        for (const [mode, graphEdges] of [
            [PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET, gKham.edges],
            [PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX, gFull.edges],
        ]) {
            let idx = 0;
            for (let branchId = 1; branchId <= 12; branchId += 1) {
                for (const slot of TU_HOA_SLOTS) {
                    const expectedEdge = graphEdges[idx];
                    idx += 1;
                    const single = computeFlyingTransformation({
                        fromBranchId: branchId,
                        palaceStemIndex: expectedEdge.sourceCanIndex,
                        slot,
                        mode,
                        tuHoaProfileId: 'RUNTIME_ENGINE',
                        chart,
                    });
                    assert.equal(isDeeplyFrozen(single), true);
                    assert.equal(single.fromBranchId, expectedEdge.sourceBranchId);
                    assert.equal(single.fromFunctionId, expectedEdge.sourceFunction);
                    assert.equal(single.palaceStemIndex, expectedEdge.sourceCanIndex);
                    assert.equal(single.palaceStemName, expectedEdge.sourceStem);
                    assert.equal(single.slot, expectedEdge.hoaSlot);
                    assert.equal(single.carrierStarId, expectedEdge.starId);
                    assert.equal(single.toBranchId, expectedEdge.targetBranchId);
                    assert.equal(single.toFunctionId, expectedEdge.targetFunction);
                    assert.equal(single.tuHoaAxis, expectedEdge.tuHoaAxis);
                    assert.deepEqual(single.targetAuxiliaryMetadata, expectedEdge.targetAuxiliaryMetadata);
                    assert.equal(single.status, 'RESOLVED');
                    assert.equal(single.reasonCode, null);
                    assert.equal(single.mode, mode);
                    assert.equal(single.tuHoaProfileId, 'RUNTIME_ENGINE');
                    assert.equal(single.publication, 'WITHHELD');
                    assert.equal(single.interpretationAllowed, false);
                    totalSingleEdgesVerified += 1;
                }
            }
        }

        // Caller chart is completely unmutated and unfrozen!
        assert.equal(Object.isFrozen(chart), false);
        assert.deepEqual(chart, chartCloneBefore);
        assert.equal(chartDigest(chart), digestBefore);

        totalKhamEdges += gKham.edges.length;
        totalFullEdges += gFull.edges.length;
    }

    assert.equal(totalKhamEdges, 480);
    assert.equal(totalFullEdges, 480);
    assert.equal(totalKhamEdges + totalFullEdges, 960);
    assert.equal(totalSingleEdgesVerified, 960);
});

test('loc_ton fail-closed in Khâm Thiên vs resolved in Full mode, star-inventory separation, and stem disputes', () => {
    const s09 = vectorsDoc.bacPhaiPhiTinhExecutableVectors;
    const iso = s09.subModeAndDisputeIsolationVectors;
    const giapSpec = s09.phiHoaRealChartVectors.find((c) => c.chartId === 'giap_1984');
    const canhSpec = s09.phiHoaRealChartVectors.find((c) => c.chartId === 'canh_1990');
    const giapChart = castLocalChart(giapSpec.birthInput).normalizedChart;
    const canhChart = castLocalChart(canhSpec.birthInput).normalizedChart;

    // 1. Single-edge loc_ton carrier test across both modes
    const locTonKhamEdge = computeFlyingTransformation({
        fromBranchId: 11,
        palaceStemIndex: 0,
        slot: 'hoa_loc',
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        overrideCarrier: 'loc_ton',
        chart: giapChart,
    });
    assert.equal(locTonKhamEdge.status, 'UNRESOLVED_UNMAPPED_CARRIER');
    assert.equal(locTonKhamEdge.reasonCode, 'UNMAPPED_IN_KHAM_THIEN_CORE');
    assert.equal(locTonKhamEdge.carrierStarId, 'loc_ton');
    assert.equal(locTonKhamEdge.toBranchId, null);
    assert.equal(locTonKhamEdge.toFunctionId, null);
    assert.equal(isDeeplyFrozen(locTonKhamEdge), true);

    const locTonFullEdge = computeFlyingTransformation({
        fromBranchId: 11,
        palaceStemIndex: 0,
        slot: 'hoa_loc',
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        overrideCarrier: 'loc_ton',
        chart: giapChart,
    });
    assert.equal(locTonFullEdge.status, 'RESOLVED');
    assert.equal(locTonFullEdge.reasonCode, null);
    assert.equal(locTonFullEdge.carrierStarId, 'loc_ton');
    assert.equal(locTonFullEdge.toBranchId, 3);
    assert.equal(isDeeplyFrozen(locTonFullEdge), true);

    // 2. Graph-level subModeAndDisputeIsolationVectors parity
    const locTonCustom = { Giáp: ['loc_ton', 'pha_quan', 'vu_khuc', 'thai_duong'] };
    const non18Graph = buildPhiHoaGraph(giapChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        customProfileRows: locTonCustom,
    });
    assert.equal(non18Graph.ok, true);
    assert.equal(non18Graph.status, 'PARTIAL_UNRESOLVED');
    assert.equal(non18Graph.edgeStats.resolvedEdgeCount, iso.khamThienNon18CoreFailClosed.resolvedEdgeCount);
    assert.equal(
        non18Graph.edges.filter((e) => e.edgeStatus === 'UNMAPPED_IN_KHAM_THIEN_CORE').length,
        iso.khamThienNon18CoreFailClosed.unmappedCount,
    );

    const fullPassGraph = buildPhiHoaGraph(giapChart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        customProfileRows: locTonCustom,
    });
    assert.equal(fullPassGraph.ok, true);
    assert.equal(fullPassGraph.status, 'RESOLVED');
    assert.equal(fullPassGraph.edgeStats.resolvedEdgeCount, iso.phiTinhTamHopFullMajorAuxPass.resolvedEdgeCount);

    const omitVuGraph = buildPhiHoaGraph(giapChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        omitStarIds: ['vu_khuc'],
    });
    assert.equal(omitVuGraph.edgeStats.resolvedEdgeCount, iso.missingStarInChartFailClosed.resolvedEdgeCount);
    assert.equal(
        omitVuGraph.edges.filter((e) => e.edgeStatus === 'STAR_ABSENT_IN_CHART').length,
        iso.missingStarInChartFailClosed.absentEdgeCount,
    );

    // 3. Chart completeness inventory separation: 18-star board passes Khâm Thiên but fails closed in Full 93-star mode!
    const stripped18Chart = structuredClone(giapChart);
    const coreSet = new Set(KHAM_THIEN_18_CORE_STAR_IDS);
    for (const p of stripped18Chart.palaces) {
        p.stars = p.stars.filter((s) => coreSet.has(s.starId));
    }
    const strippedOnKham = buildPhiHoaGraph(stripped18Chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(strippedOnKham.ok, true);
    assert.equal(strippedOnKham.edgesSha256, giapSpec.khamThien18Expected.edgesSha256);

    const strippedOnFull = buildPhiHoaGraph(stripped18Chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(strippedOnFull.ok, false);
    assert.equal(strippedOnFull.status, 'BLOCKED');
    assert.equal(strippedOnFull.reasonCode, 'INCOMPLETE_CHART_STAR_INVENTORY');

    const missingCoreChart = structuredClone(stripped18Chart);
    for (const p of missingCoreChart.palaces) {
        p.stars = p.stars.filter((s) => s.starId !== 'vu_khuc');
    }
    const missingCoreOnKham = buildPhiHoaGraph(missingCoreChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(missingCoreOnKham.ok, false);
    assert.equal(missingCoreOnKham.reasonCode, 'INCOMPLETE_CHART_STAR_INVENTORY');

    // 4. Canh 1990 stem dispute & strictDisputeMode halting
    const disp = iso.canh1990StemDisputeVector;
    const gRt = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const gMing = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'quanshu-ming-w1-ai',
    });
    const gT1 = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 't1-tan-bien-8-23',
    });
    const gStrict = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        strictDisputeMode: true,
    });
    assert.equal(
        gRt.edges.find((e) => e.sourceBranchId === 5 && e.hoaType === 'KY').targetFunction,
        disp.runtimeCanhKyTargetFunction,
    );
    assert.equal(
        gMing.edges.find((e) => e.sourceBranchId === 5 && e.hoaType === 'KY').targetFunction,
        disp.mingW1CanhKyTargetFunction,
    );
    assert.equal(
        gRt.edges.find((e) => e.sourceBranchId === 6 && e.hoaType === 'QUYEN').targetFunction,
        disp.runtimeTanQuyenTargetFunction,
    );
    assert.equal(
        gT1.edges.find((e) => e.sourceBranchId === 6 && e.hoaType === 'QUYEN').targetFunction,
        disp.t1TanQuyenTargetFunction,
    );
    assert.equal(gStrict.edgeStats.failedClosedEdgeCount, disp.strictDisputeFailedEdgeCount);
    assert.equal(
        traceKyChuyenKyFromEdges(gStrict.edges, 5, 12).terminationReason,
        disp.strictKyFromBranch5Termination,
    );

    // 5. Comparative tables fail closed on unresolved or multi-candidate cells
    const gCompKham = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'bac-phai-kham-thien-18-star',
    });
    assert.equal(gCompKham.ok, true);
    assert.equal(gCompKham.status, 'PARTIAL_UNRESOLVED');
    assert.ok(gCompKham.edges.some((e) => e.edgeStatus === 'UNRESOLVED_COMPARATIVE_CELL'));

    const gCompVdc = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'trung-chau-vuong-dinh-chi',
    });
    assert.equal(gCompVdc.ok, true);
    assert.equal(gCompVdc.status, 'PARTIAL_UNRESOLVED');
    assert.ok(gCompVdc.edges.some((e) => e.edgeStatus === 'UNRESOLVED_DISPUTED_STEM'));

    // 6. Kỵ Chuyển Kỵ synthetic 12-cycle and maxHops guards + 120-state Lai Nhân Cung
    const cycVec = iso.kyChuyenKyCycleTerminationVectors;
    const syn12Edges = Array.from({ length: 12 }, (_, idx) => ({
        sourceBranchId: idx + 1,
        hoaType: 'KY',
        starId: 'cu_mon',
        targetBranchId: ((idx + 1) % 12) + 1,
        edgeStatus: 'RESOLVED',
    }));
    const syn12Full = traceKyChuyenKyFromEdges(syn12Edges, 1, 12);
    const syn12Abort = traceKyChuyenKyFromEdges(syn12Edges, 1, 5);
    assert.equal(syn12Full.hopCount, cycVec.synthetic12CycleHopCount);
    assert.equal(syn12Full.terminationReason, cycVec.synthetic12CycleTermination);
    assert.equal(syn12Abort.hopCount, cycVec.synthetic12MaxHop5AbortCount);
    assert.equal(syn12Abort.terminationReason, cycVec.synthetic12MaxHop5Termination);
    assert.equal(traceKyChuyenKyFromEdges(syn12Edges, 1, 99).terminationReason, 'INVALID_CYCLE_HOP_LIMIT');

    const tenStemVecs = s09.laiNhanUniquenessAndCollisionVectors.tenStemVectors;
    let verified120 = 0;
    for (const sv of tenStemVecs) {
        for (let menhB = 1; menhB <= 12; menhB += 1) {
            const ln = resolvePalaceStemsAndLaiNhan(sv.stemIndex, { menhBranchId: menhB });
            assert.equal(ln.ok, true);
            assert.equal(ln.laiNhanBranchId, sv.laiNhanBranchId);
            assert.ok(ln.laiNhanBranchId >= 3 && ln.laiNhanBranchId <= 12);
            assert.deepEqual(ln.naive12BranchHits, sv.naive12BranchHits);
            verified120 += 1;
        }
    }
    assert.equal(verified120, 120);
});

test('verifies all 8 D-3 fail-closed vectors (TV-D3-01..08) and extended comparative drift fail-closed', () => {
    const d3Vecs = vectorsDoc.natalTuHoaEightProfileAudit.inertD3TestVectors;
    assert.equal(d3Vecs.length, 8);

    for (const vec of d3Vecs) {
        const res = evaluateD3NatalGuardVector(vec);
        assert.equal(res.ok, true, vec.vectorId);
        assert.equal(isDeeplyFrozen(res), true);
        assert.deepEqual(collectForbiddenKeys(res), []);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.proseAllowed, false);

        if (vec.vectorId === 'TV-D3-08-UNASSIGNED-AND-GUARDS') {
            assert.equal(res.mergedResult, 'UNRESOLVED');
            assert.equal(res.guardsVerified.unassignedReason, vec.expectedGuards.unassignedReason);
            assert.equal(res.guardsVerified.decadalReason, vec.expectedGuards.decadalReason);
            assert.equal(res.guardsVerified.unknownStemReason, vec.expectedGuards.unknownStemReason);
            assert.deepEqual(
                res.guardsVerified.lexicalAndHuaXGuardReasons,
                vec.expectedGuards.lexicalAndHuaXGuardReasons,
            );
            continue;
        }

        assert.equal(res.mergedResult, vec.expectedMergedResult, `${vec.vectorId} mergedResult`);
        assert.equal(res.raisesConflictReason, vec.raisesConflictReason, `${vec.vectorId} raisesConflictReason`);
        assert.deepEqual(res.perProfileStatus, vec.expectedPerProfileStatus, `${vec.vectorId} perProfileStatus`);

        if (vec.vectorId === 'TV-D3-06-MAU-KHOA-DRIFT' || vec.vectorId === 'TV-D3-07-QUY-KHOA-DRIFT') {
            assert.equal(res.comparativeDriftDisputed, true);
            const withComparative = evaluateD3NatalGuardVector({
                ...vec,
                includeComparative: true,
            });
            assert.equal(withComparative.mergedResult, 'UNRESOLVED');
            assert.equal(withComparative.raisesConflictReason, 'TU_HOA_PROFILE_DEPENDENT');
        }
    }

    // Direct D-3 guard checks for non-NATAL layers, unknown stem, unassigned slot, and lexical clauses
    for (const nonNatalLayer of ['DECADE', 'DAI_HAN', 'LUU_NIEN', 'PHI_HOA']) {
        const r = evaluateD3NatalGuardVector({
            layer: nonNatalLayer,
            stemIndex: 0,
            leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
            stars: ['liem_trinh'],
        });
        assert.equal(r.mergedResult, 'UNRESOLVED');
        assert.equal(r.reasons.includes('TU_HOA_DECADAL_OUT_OF_SCOPE'), true);
    }

    const unknownStemRes = evaluateD3NatalGuardVector({
        layer: 'NATAL',
        stemIndex: null,
        leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
        stars: ['liem_trinh'],
    });
    assert.equal(unknownStemRes.mergedResult, 'UNRESOLVED');
    assert.equal(unknownStemRes.reasons.includes('BIRTH_STEM_UNKNOWN'), true);

    const unassignedSlotRes = evaluateD3NatalGuardVector({
        layer: 'NATAL',
        stemIndex: 0,
        leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'unassigned_slot' },
        stars: ['liem_trinh'],
    });
    assert.equal(unassignedSlotRes.mergedResult, 'UNRESOLVED');
    assert.equal(unassignedSlotRes.reasons.includes('TU_HOA_UNASSIGNED_CELL'), true);

    const lexicalRes = evaluateD3NatalGuardVector({
        layer: 'NATAL',
        stemIndex: 0,
        clause: '命逢化吉又見化科權祿',
        guards: { huaX: true },
        leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
        stars: ['liem_trinh'],
    });
    assert.equal(lexicalRes.mergedResult, 'UNRESOLVED');
    assert.deepEqual(lexicalRes.reasons, [
        'TU_HOA_LEXICAL_GENERIC_OPEN',
        'TU_HOA_LEXICAL_HUA_X_OPEN',
        'TU_HOA_TEMPORAL_READING_OPEN',
    ]);
});

test('defensive security: blocks temporal activation, authority spoofing, getters, Proxies, cycles, and preserves profiles.v1.json', () => {
    const giapSpec = vectorsDoc.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors[0];
    const validChart = castLocalChart(giapSpec.birthInput).normalizedChart;

    // Temporal activation flags blocked everywhere
    for (const flag of [{ activateTemporal: true }, { d3NonNatalAuthorized: true }]) {
        assert.equal(
            validatePhiTinhModeAndProfile({
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                ...flag,
            }).reasonCode,
            'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
        );
        assert.equal(
            buildPhiHoaGraph(validChart, {
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                ...flag,
            }).reasonCode,
            'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
        );
        assert.equal(
            computeFlyingTransformation({
                fromBranchId: 1,
                palaceStemIndex: 0,
                slot: 'hoa_loc',
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                chart: validChart,
                ...flag,
            }).reasonCode,
            'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
        );
        assert.equal(
            evaluateD3NatalGuardVector({
                layer: 'NATAL',
                stemIndex: 0,
                leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
                stars: ['liem_trinh'],
                ...flag,
            }).reasonCode,
            'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
        );
    }

    // Caller authority-spoofing flags never mint authority and fail closed
    for (const spoof of [
        { approved: true },
        { d3TuHoaActive: true },
        { d7TemporalAdopted: true },
        { publication: 'RELEASED' },
        { interpretationAllowed: true },
        { proseAllowed: true },
    ]) {
        const g = buildPhiHoaGraph(validChart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            ...spoof,
        });
        assert.equal(g.ok, false);
        assert.equal(g.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
        assert.equal(g.publication, 'WITHHELD');
        assert.equal(g.interpretationAllowed, false);
        assert.equal(g.proseAllowed, false);
    }

    // Hostile getter, Proxy, circular reference, sparse array, and prototype-pollution payloads never invoke traps
    let trapCalls = 0;
    const getterPayload = Object.defineProperty({}, 'mode', {
        enumerable: true,
        get() {
            trapCalls += 1;
            throw new Error('getter invoked');
        },
    });
    const proxyPayload = new Proxy(
        {},
        {
            get() {
                trapCalls += 1;
                throw new Error('proxy get trap invoked');
            },
            ownKeys() {
                trapCalls += 1;
                throw new Error('proxy ownKeys trap invoked');
            },
        },
    );
    const cyclic = {};
    cyclic.self = cyclic;
    const protoPolluted = JSON.parse('{"__proto__":{"polluted":true}}');
    const ctorPolluted = JSON.parse('{"constructor":{"prototype":{"polluted":true}}}');
    const sparseArr = Array(3);

    for (const hostile of [getterPayload, proxyPayload, cyclic, protoPolluted, ctorPolluted, sparseArr]) {
        assert.equal(validatePhiTinhModeAndProfile(hostile).ok, false);
        assert.equal(computeFlyingTransformation(hostile).status, 'BLOCKED');
        assert.equal(
            buildPhiHoaGraph(hostile, {
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
            }).ok,
            false,
        );
        assert.equal(buildPhiHoaGraph(validChart, hostile).ok, false);
        assert.equal(evaluateD3NatalGuardVector(hostile).ok, false);
    }
    assert.equal(trapCalls, 0);
    assert.equal({}.polluted, undefined);

    // profiles.v1.json and live D-3 profile set identity are 100% untouched
    const profilesV1BytesAfter = readFileSync(profilesV1File, 'utf8');
    assert.equal(sha256Text(profilesV1BytesAfter), profilesV1ShaBefore);
    assert.equal(validateTuHoaProfileSet(JSON.parse(profilesV1BytesAfter)).ok, true);
    assert.equal(
        profileSetIdentity().profileSetSha256,
        vectorsDoc.natalTuHoaEightProfileAudit.committedProfileSet.profileSetSha256,
    );
});

test('boundary validation on malformed charts, single-edge inputs, comparative table divergence, and NEG-L3-01..08', () => {
    const s09 = vectorsDoc.bacPhaiPhiTinhExecutableVectors;
    const nhamSpec = s09.phiHoaRealChartVectors.find((c) => c.chartId === 'nham_1992');
    const nhamChart = castLocalChart(nhamSpec.birthInput).normalizedChart;

    // Comparative Nhâm:hoa_khoa divergence: Trung Châu VDC -> thien_phu vs Bắc Phái Khâm Thiên 18 -> ta_phu
    const vdcNhamKhoa = computeFlyingTransformation({
        fromBranchId: 3,
        palaceStemIndex: 8,
        slot: 'hoa_khoa',
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'trung-chau-vuong-dinh-chi',
        chart: nhamChart,
    });
    const khamNhamKhoa = computeFlyingTransformation({
        fromBranchId: 3,
        palaceStemIndex: 8,
        slot: 'hoa_khoa',
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'bac-phai-kham-thien-18-star',
        chart: nhamChart,
    });
    assert.equal(vdcNhamKhoa.status, 'RESOLVED');
    assert.equal(vdcNhamKhoa.carrierStarId, 'thien_phu');
    assert.equal(khamNhamKhoa.status, 'RESOLVED');
    assert.equal(khamNhamKhoa.carrierStarId, 'ta_phu');
    assert.notEqual(vdcNhamKhoa.toBranchId, khamNhamKhoa.toBranchId);

    // Comparative unresolved cell (Giáp:hoa_khoa in bac-phai-kham-thien-18-star) & disputed cell (Mậu:hoa_khoa in VDC)
    const compUnresolved = computeFlyingTransformation({
        fromBranchId: 3,
        palaceStemIndex: 0,
        slot: 'hoa_khoa',
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'bac-phai-kham-thien-18-star',
        chart: nhamChart,
    });
    assert.equal(compUnresolved.status, 'UNRESOLVED');
    assert.equal(compUnresolved.reasonCode, 'COMPARATIVE_CELL_UNRESOLVED_OR_GATED');
    assert.equal(compUnresolved.toBranchId, null);

    const compDisputed = computeFlyingTransformation({
        fromBranchId: 3,
        palaceStemIndex: 4,
        slot: 'hoa_khoa',
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'trung-chau-vuong-dinh-chi',
        chart: nhamChart,
    });
    assert.equal(compDisputed.status, 'UNRESOLVED');
    assert.equal(compDisputed.reasonCode, 'COMPARATIVE_CELL_DISPUTED_CANDIDATES');
    assert.equal(compDisputed.toBranchId, null);

    // Single-edge parameter boundary checks
    for (const badBranch of [0, 13, 1.5, '1', null, undefined]) {
        assert.equal(
            computeFlyingTransformation({
                fromBranchId: badBranch,
                palaceStemIndex: 0,
                slot: 'hoa_loc',
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                chart: nhamChart,
            }).reasonCode,
            'INVALID_SOURCE_BRANCH_ID',
        );
    }
    for (const badStem of [-1, 10, 2.5, 'Giáp', null, undefined]) {
        assert.equal(
            computeFlyingTransformation({
                fromBranchId: 1,
                palaceStemIndex: badStem,
                slot: 'hoa_loc',
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                chart: nhamChart,
            }).reasonCode,
            'INVALID_PALACE_STEM_INDEX',
        );
    }
    for (const badSlot of ['hoa_none', '', null, undefined, 99]) {
        assert.equal(
            computeFlyingTransformation({
                fromBranchId: 1,
                palaceStemIndex: 0,
                slot: badSlot,
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                chart: nhamChart,
            }).reasonCode,
            'INVALID_TU_HOA_SLOT',
        );
    }
    for (const badOverride of ['hoa_loc', 'unknown_star', '', 123]) {
        assert.equal(
            computeFlyingTransformation({
                fromBranchId: 1,
                palaceStemIndex: 0,
                slot: 'hoa_loc',
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                overrideCarrier: badOverride,
                chart: nhamChart,
            }).reasonCode,
            'INVALID_CARRIER_STAR_OVERRIDE',
        );
    }
    const singleAbsent = computeFlyingTransformation({
        fromBranchId: 1,
        palaceStemIndex: 0,
        slot: 'hoa_loc',
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        omitStarIds: ['liem_trinh'],
        chart: nhamChart,
    });
    assert.equal(singleAbsent.status, 'UNRESOLVED_STAR_ABSENT');
    assert.equal(singleAbsent.reasonCode, 'STAR_ABSENT_IN_CHART');

    // Malformed chart completeness checks on buildPhiHoaGraph
    const modeOpts = {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    };
    const elevenPalaces = structuredClone(nhamChart);
    elevenPalaces.palaces.pop();
    assert.equal(buildPhiHoaGraph(elevenPalaces, modeOpts).reasonCode, 'INCOMPLETE_OR_INVALID_CHART');

    const badStemChart = structuredClone(nhamChart);
    badStemChart.lunar.canIndex = 12;
    assert.equal(buildPhiHoaGraph(badStemChart, modeOpts).reasonCode, 'INVALID_BIRTH_YEAR_STEM');

    const mismatchedCanName = structuredClone(nhamChart);
    mismatchedCanName.lunar.canName = 'Giáp';
    assert.equal(buildPhiHoaGraph(mismatchedCanName, modeOpts).reasonCode, 'CHART_BIRTH_STEM_MISMATCH');

    const badFullCanChi = structuredClone(nhamChart);
    badFullCanChi.palaces[0].fullCanChi = 'Q.Tí';
    assert.equal(buildPhiHoaGraph(badFullCanChi, modeOpts).reasonCode, 'INVALID_OR_MISMATCHED_PALACE_STEM');

    const dupStarChart = structuredClone(nhamChart);
    dupStarChart.palaces[0].stars.push({
        starId: 'tu_vi',
        category: 'chinh_tinh',
        brightness: null,
    });
    assert.equal(buildPhiHoaGraph(dupStarChart, modeOpts).reasonCode, 'DUPLICATE_STAR_PLACEMENT_IN_CHART');

    // D-3 invalid leaf & non-Hóa leaf fail-closed checks
    assert.equal(evaluateD3NatalGuardVector({}).reasonCode, 'INVALID_D3_LEAF');
    assert.equal(
        evaluateD3NatalGuardVector({
            layer: 'NATAL',
            stemIndex: 0,
            leaf: { op: 'star_present', target: 'menh', starId: 'tu_vi' },
            stars: ['tu_vi'],
        }).reasonCode,
        'NON_HOA_LEAF_OUT_OF_D3_SCOPE',
    );
    assert.equal(
        evaluateD3NatalGuardVector({
            layer: '',
            stemIndex: 0,
            leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
            stars: ['liem_trinh'],
        }).reasonCode,
        'INVALID_D3_LAYER',
    );
    assert.equal(
        evaluateD3NatalGuardVector({
            layer: 'NATAL',
            stemIndex: 0,
            leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
            stars: [42],
        }).reasonCode,
        'INVALID_D3_STARS_LIST',
    );

    // Verify all 8 NEG-L3-01..08 fixture IDs from tuhoa-phitinh-executable-vectors.json
    const negIds = s09.negativeContractFixtures.map((f) => f.id);
    assert.deepEqual(negIds, [
        'NEG-L3-01',
        'NEG-L3-02',
        'NEG-L3-03',
        'NEG-L3-04',
        'NEG-L3-05',
        'NEG-L3-06',
        'NEG-L3-07',
        'NEG-L3-08',
    ]);
    for (const badStem of [-1, 10, 1.5, 'Giáp', null]) {
        assert.equal(resolvePalaceStemsAndLaiNhan(badStem).reasonCode, 'INVALID_BIRTH_YEAR_STEM');
    }

    // Verify this test file itself uses LF line endings and has no trailing whitespace
    const selfText = readFileSync(fileURLToPath(import.meta.url), 'utf8');
    assert.equal(selfText.includes('\r'), false);
    for (const [idx, line] of selfText.split('\n').entries()) {
        assert.equal(/\s+$/.test(line), false, `phiTinhGraph.test.mjs trailing whitespace at line ${idx + 1}`);
    }
});
