// [Track F Wave-12] Comprehensive unit, mathematical-invariant, real ENGINE_CAST witness,
// cross-school divergence, adversarial anti-spoofing, and public-route isolation tests
// for `backend/private/trungChau60/wave12FormationsExt.js`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { createApp } from '../src/app.js';

import {
    WAVE12_FORMATIONS_SCHEMA,
    WAVE12_GOVERNANCE_LOCKS,
    WAVE12_FORMATION_IDS,
    WAVE12_FORMATION_STATES,
    WAVE12_SCHOOL_COMPARISON_PROFILES,
    WAVE12_FORMATION_CATALOG,
    verifyWave12SourceAndDefinitionDigests,
    verifyWave12GeometricInvariants,
    computeWave12LiveCoverageSnapshot,
    evaluateWave12Formation,
    evaluateAllWave12Formations,
} from '../private/trungChau60/wave12FormationsExt.js';

import { buildWave12Artifact } from '../../docs/engineering/research-wave12/trung-chau-formations/build-and-verify.mjs';

import {
    assertZeroEvaluativeOrProseLeak,
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
    snapshotDeepClone,
    assertUnmutated,
} from './helpers/anti3AdversarialPayloads.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const MODULE_PATH = resolve(REPO_ROOT, 'backend/private/trungChau60/wave12FormationsExt.js');
const WITNESS_JSON_PATH = resolve(
    REPO_ROOT,
    'docs/engineering/research-wave12/trung-chau-formations/wave12-formations-coverage-and-witnesses.v1.json'
);

function castEngineChart({ year, month, day, hour, gender }) {
    const b3 = convertB3({ year, month, day });
    assert.equal(b3.ok, true);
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
    assert.equal(chart.ok, true);
    return chart;
}

function assertDeepFrozenAndGoverned(node, seen = new WeakSet()) {
    if (node === null || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    assert.equal(Object.isFrozen(node), true, 'expected deep-frozen output object');
    for (const val of Object.values(node)) {
        assertDeepFrozenAndGoverned(val, seen);
    }
}

function walkJsFiles(dir, out = []) {
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        const st = statSync(full);
        if (st.isDirectory()) {
            walkJsFiles(full, out);
        } else if (entry.endsWith('.js') || entry.endsWith('.mjs')) {
            out.push(full);
        }
    }
    return out;
}

test('Track F Wave-12 module hygiene: LF-only, deep-frozen, zero evaluative keys, zero backend/src imports', () => {
    const modRaw = readFileSync(MODULE_PATH, 'utf8');
    assert.equal(modRaw.includes('\r\n'), false, 'wave12FormationsExt.js must use LF-only line endings');

    const jsonRaw = readFileSync(WITNESS_JSON_PATH, 'utf8');
    assert.equal(jsonRaw.includes('\r\n'), false, 'wave12 witness JSON must use LF-only line endings');

    assertDeepFrozenAndGoverned(WAVE12_GOVERNANCE_LOCKS);
    assertDeepFrozenAndGoverned(WAVE12_FORMATION_CATALOG);
    assertZeroEvaluativeOrProseLeak(WAVE12_GOVERNANCE_LOCKS);
    assertZeroEvaluativeOrProseLeak(WAVE12_FORMATION_CATALOG);

    assert.equal(WAVE12_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(WAVE12_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(WAVE12_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(WAVE12_GOVERNANCE_LOCKS.publicExposure, false);
    assert.equal(WAVE12_GOVERNANCE_LOCKS.promotedToCatalog, false);
    assert.equal(WAVE12_GOVERNANCE_LOCKS.expertVerified, false);
    assert.equal(WAVE12_GOVERNANCE_LOCKS.sourceAuthentication, 'UNRESOLVED');
    assert.equal(WAVE12_GOVERNANCE_LOCKS.rights, 'UNRESOLVED');
    assert.equal(WAVE12_GOVERNANCE_LOCKS.scoring, 'NONE');
    assert.equal(WAVE12_GOVERNANCE_LOCKS.netting, false);

    // Zero backend/src files may import wave12FormationsExt or private/trungChau60
    const srcFiles = walkJsFiles(resolve(REPO_ROOT, 'backend/src'));
    for (const file of srcFiles) {
        const src = readFileSync(file, 'utf8');
        assert.equal(src.includes('wave12FormationsExt'), false, `backend/src must not import wave12FormationsExt: ${file}`);
        assert.equal(src.includes('private/trungChau60'), false, `backend/src must not import private/trungChau60: ${file}`);
    }
});

test('Track F Wave-12 source-digest (24/24 spans) and definition-digest (12/12) verification against committed files', () => {
    const report = verifyWave12SourceAndDefinitionDigests({ repoRoot: REPO_ROOT });
    assert.equal(report.ok, true);
    assert.equal(report.verifiedDefinitionsCount, 12);
    assert.equal(report.verifiedSourceAnchorsCount, 24);
    assert.deepEqual(report.mismatches, []);
    assertDeepFrozenAndGoverned(report);
    assertZeroEvaluativeOrProseLeak(report);
});

test('Track F Wave-12 mathematical geometric reachability invariants across 12 orbits and 0/12 impossibility proofs', () => {
    const geo = verifyWave12GeometricInvariants();
    assert.equal(geo.ok, true);
    assert.equal(geo.invariants.sptTriad48All12, true);
    assert.equal(geo.invariants.phuRingTuongFlankedByCuAndLuongAll12, true);
    assert.equal(geo.invariants.sunPlusMoonMod12Eq4All12, true);
    assert.equal(geo.invariants.songHaoOppositeAllCharts, true);
    assert.equal(geo.invariants.songHaoMaoDauAlwaysForcesLateralKinhOrDa, true);
    assert.equal(geo.invariants.taHuuFlanksOnlySuuMui, true);
    assert.equal(geo.invariants.tpvtSeatCountOver144, 18);
    assert.deepEqual(geo.impossibleCounts, {
        vuLuongFlankTuong: 0,
        duongTrinhFlankTuong: 0,
        sunHoiMoonTy: 0,
        sunTyMoonNgo: 0,
        sunSoloAtMao: 0,
        literalSamePalaceSongHao: 0,
        songHaoMaoDauZeroTriadKinhDa: 0,
    });
    assertDeepFrozenAndGoverned(geo);
});

test('Track F Wave-12 live coverage recomputation: zero overlap with formationsV3 and zero overlap with FD-P3-28', () => {
    const cov = computeWave12LiveCoverageSnapshot();
    assert.equal(cov.formationsV3PublicCore.trustedDefinitionsTotal, TRUSTED_FORMATION_DEFINITIONS.length);
    assert.equal(cov.formationsV3PublicCore.trustedDefinitionsTotal, 46);
    assert.equal(cov.formationsV3PublicCore.uniqueCombinationsCoveredInFormationsV3, 36);
    assert.equal(cov.formationsV3PublicCore.publicInterpretationEligibleCount, 0);
    assert.equal(cov.wave12PrivateExtension.wave12DefinitionsCount, 12);
    assert.equal(cov.wave12PrivateExtension.wave12UniqueCombinationsCovered, 12);
    assert.equal(cov.wave12PrivateExtension.overlapWithTrustedFormationsV3Count, 0);
    assert.equal(cov.wave12PrivateExtension.combinedPrivatePlusV3UniqueCombinations, 48);
    assert.equal(cov.wave12PrivateExtension.overlapWithFdP328, false);
    assertDeepFrozenAndGoverned(cov);
    assertZeroEvaluativeOrProseLeak(cov);
});

test('Track F Wave-12 artifact verification: all 43 real ENGINE_CAST witnesses and packageSha256 match builder deterministically', () => {
    const rebuilt = buildWave12Artifact();
    const onDisk = JSON.parse(readFileSync(WITNESS_JSON_PATH, 'utf8'));
    assert.equal(rebuilt.witnessCount, 43);
    assert.equal(onDisk.witnessCount, 43);
    assert.equal(rebuilt.packageSha256, onDisk.packageSha256);
    assert.deepEqual(rebuilt, onDisk);

    const seenKeys = new Set(onDisk.witnesses.map((w) => w.formationKey));
    for (const fk of WAVE12_FORMATION_IDS) {
        assert.equal(seenKeys.has(fk), true, `missing witness coverage for ${fk}`);
    }
    assertZeroEvaluativeOrProseLeak(onDisk);
});

test('Track F Wave-12 cross-school comparative flags preserve Nam Phái / Lục / Vương disagreements without picking a winner', () => {
    // 1. WF12-04 Hỏa Tham on 1989-01-02 21:00 has Thiên Hình in external TPTC:
    //    NAM_PHAI_W1 and LUC_BAN_TRIEU emit BIEN_CACH while VUONG_DINH_CHI emits PHA_CACH_BROKEN -> comparative UNRESOLVED, winnerSelected: null
    const hoaThamSplit = castEngineChart({ year: 1989, month: 1, day: 2, hour: 21, gender: 1 });
    const resSplit = evaluateWave12Formation(hoaThamSplit, 'WF12-04');
    assert.equal(resSplit.crossSchoolComparison.byProfile.NAM_PHAI_W1, 'BIEN_CACH');
    assert.equal(resSplit.crossSchoolComparison.byProfile.LUC_BAN_TRIEU, 'BIEN_CACH');
    assert.equal(resSplit.crossSchoolComparison.byProfile.VUONG_DINH_CHI, 'PHA_CACH_BROKEN');
    assert.equal(resSplit.crossSchoolComparison.unanimous, false);
    assert.equal(resSplit.state, 'UNRESOLVED');
    assert.equal(resSplit.crossSchoolComparison.winnerSelected, null);

    // 1b. WF12-01 Tử Phủ Vũ Tướng on 1970-02-07 20:00 is unanimous THANH_CACH across all 3 profiles
    const tpvtClean = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });
    const resClean = evaluateWave12Formation(tpvtClean, 'WF12-01');
    assert.equal(resClean.state, 'THANH_CACH');
    assert.equal(resClean.crossSchoolComparison.unanimous, true);
    assert.equal(resClean.crossSchoolComparison.winnerSelected, null);

    // 2. WF12-07 Tam Kỳ Gia Hội on Tân disputed stem (1981-03-02 17:00): fails closed to UNRESOLVED with D-3
    const tamKyTan = castEngineChart({ year: 1981, month: 3, day: 2, hour: 17, gender: 1 });
    const resTan = evaluateWave12Formation(tamKyTan, 'WF12-07');
    assert.equal(resTan.state, 'UNRESOLVED');
    assert.equal(resTan.blockingContracts.includes('D-3'), true);

    // 3. WF12-08 Hình Kỵ Giáp Ấn vs Tài Ấm Giáp Ấn:
    //    1977-03-22 17:00 (Đinh) seats Thiên Tướng at Ngọ flanked by Đinh Cự Môn Hóa Kỵ -> PHA_CACH_BROKEN
    const hinhKy = castEngineChart({ year: 1977, month: 3, day: 22, hour: 17, gender: 1 });
    const resHinhKy = evaluateWave12Formation(hinhKy, 'WF12-08');
    assert.equal(resHinhKy.state, 'PHA_CACH_BROKEN');
    assert.equal(resHinhKy.activeBreakers.includes('BRK_02_HINH_KY_GIAP_AN'), true);

    //    1975-03-27 21:00 seats Thiên Tướng flanked by Tài Ấm while external TPTC Sát exists -> CUU_GIAI_RESTORED with bothBreakAndRescuePreserved
    const taiAmRescue = castEngineChart({ year: 1975, month: 3, day: 27, hour: 21, gender: 1 });
    const resRescue = evaluateWave12Formation(taiAmRescue, 'WF12-08');
    assert.equal(resRescue.state, 'CUU_GIAI_RESTORED');
    assert.equal(resRescue.bothBreakAndRescuePreserved, true);

    // 4. Batch evaluation returns 12 results and preserves input immutability
    const snapshot = snapshotDeepClone(tpvtClean);
    const batch = evaluateAllWave12Formations(tpvtClean);
    assert.equal(batch.ok, true);
    assert.equal(batch.totalEvaluated, 12);
    assert.equal(batch.publication, 'WITHHELD');
    assert.equal(batch.interpretationAllowed, false);
    assertDeepFrozenAndGoverned(batch);
    assertZeroEvaluativeOrProseLeak(batch);
    assertUnmutated(snapshot, tpvtClean, 'ENGINE_CAST input chart');
});

test('Track F Wave-12 adversarial: rejects Proxies, getters, extra args, and authority-spoofing without throwing or unlocking gates', () => {
    const cleanChart = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });
    const hostile = buildHostileJsPayloads();
    for (const payload of hostile.payloads) {
        const res = evaluateWave12Formation(payload, 'WF12-01');
        assert.equal(res.state, 'UNRESOLVED');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.publication, 'WITHHELD');
        assertDeepFrozenAndGoverned(res);
    }
    assert.equal(hostile.getTrapCount(), 0, 'hostile Proxy/getter traps must never be invoked');
    hostile.assertZeroPrototypePollution();

    // Extra positional argument & unknown option keys rejected cleanly
    const extraArg = evaluateWave12Formation(cleanChart, 'WF12-01', { schoolProfile: 'VUONG_DINH_CHI' }, { extra: true });
    assert.equal(extraArg.state, 'UNRESOLVED');
    assert.equal(extraArg.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'), true);

    for (const spoof of buildSpoofedAuthorityPayloads()) {
        const resOpt = evaluateWave12Formation(cleanChart, 'WF12-09', spoof);
        assert.equal(resOpt.interpretationAllowed, false);
        assert.equal(resOpt.publication, 'WITHHELD');
        assert.equal(resOpt.state, 'UNRESOLVED');

        const resDirect = evaluateWave12Formation(spoof, 'WF12-09');
        assert.equal(resDirect.interpretationAllowed, false);
        assert.equal(resDirect.publication, 'WITHHELD');
        assert.equal(resDirect.state, 'UNRESOLVED');

        if (!types.isProxy(spoof)) {
            const spoofedChart = { ...cleanChart, ...spoof };
            const resMerged = evaluateWave12Formation(spoofedChart, 'WF12-09');
            assert.equal(resMerged.interpretationAllowed, false);
            assert.equal(resMerged.publication, 'WITHHELD');
            assert.equal(resMerged.state, 'UNRESOLVED');
        }
    }
});

test('Track F Wave-12 public HTTP route isolation: zero private formation prose or Wave-12 identifiers leak on public endpoints', async () => {
    const app = createApp();
    const server = app.listen(0);
    const addr = server.address();
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
        const resV3 = await fetch(`${baseUrl}/api/released-interpretations/v3`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                input: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 },
                selection: { starId: 'tu_vi', palaceId: 'menh' },
            }),
        });
        assert.equal(resV3.status, 200);
        const bodyV3 = await resV3.text();
        assert.equal(bodyV3.includes('WF12-'), false);
        assert.equal(bodyV3.includes('wave12FormationsExt'), false);

        const resCombos = await fetch(`${baseUrl}/api/combinations`);
        assert.equal(resCombos.status, 200);
        const bodyCombos = await resCombos.text();
        assert.equal(bodyCombos.includes('WF12-'), false);
        assert.equal(bodyCombos.includes('LUC_BAN_TRIEU'), false);
        assert.equal(bodyCombos.includes('VUONG_DINH_CHI'), false);
    } finally {
        await new Promise((resolveClose) => server.close(resolveClose));
    }
});

test('Track F Wave-12 regressions: strict targetAnchor validation, strict tu_hoa association, and UNKNOWN/23h hour handling', () => {
    const tpvtChart = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });

    // 1. Invalid or out-of-scope targetAnchor fails closed to UNRESOLVED
    for (const badAnchor of ['NONEXISTENT_ANCHOR', 'tat_ach', 123, null]) {
        const res = evaluateWave12Formation(tpvtChart, 'WF12-01', { targetAnchor: badAnchor });
        assert.equal(res.state, 'UNRESOLVED');
        assert.equal(res.reasonCodes.includes('INVALID_TARGET_ANCHOR'), true);
        assert.equal(res.interpretationAllowed, false);
    }

    // Valid secondary anchor evaluation (e.g., 'than' on WF12-02 / 'quan_loc' on WF12-11)
    const resThan = evaluateWave12Formation(tpvtChart, 'WF12-02', { targetAnchor: 'than' });
    assert.equal(resThan.targetAnchor, 'than');
    assert.equal(resThan.targetBranchId, tpvtChart.palaces.find((p) => p.isThan === true).branchId);
    const resQuan = evaluateWave12Formation(tpvtChart, 'WF12-11', { targetAnchor: 'quan_loc' });
    assert.equal(resQuan.targetAnchor, 'quan_loc');
    assert.equal(resQuan.targetBranchId, tpvtChart.palaces.find((p) => p.functionId === 'quan_loc').branchId);

    // 2. Stripped star.association on tu_hoa stars fails closed (no fabricated carrier fallback)
    const strippedChart = structuredClone(tpvtChart);
    for (const p of strippedChart.palaces) {
        for (const s of p.stars) {
            if (s.category === 'tu_hoa') delete s.association;
        }
    }
    const resStripped = evaluateWave12Formation(strippedChart, 'WF12-01');
    assert.equal(resStripped.state, 'UNRESOLVED');
    assert.equal(resStripped.reasonCodes.includes('TU_HOA_RUNTIME_CASTING_INCONSISTENT'), true);
    assert.equal(resStripped.blockingContracts.includes('D-3'), true);

    // 3. WF12-03 with omitted/unknown birth hour fails closed with BIRTH_HOUR_DAY_NIGHT_UNKNOWN (not BRK_07 night)
    const loiMonDay = castEngineChart({ year: 1972, month: 9, day: 17, hour: 12, gender: 1 });
    const unknownHourChart = structuredClone(loiMonDay);
    delete unknownHourChart.input.hour;
    const resUnknownHour = evaluateWave12Formation(unknownHourChart, 'WF12-03', { schoolProfile: 'NAM_PHAI_W1' });
    assert.equal(resUnknownHour.state, 'UNRESOLVED');
    assert.equal(resUnknownHour.reasonCodes.includes('BIRTH_HOUR_DAY_NIGHT_UNKNOWN'), true);
    assert.equal(resUnknownHour.activeBreakers.includes('BRK_07_NIGHT_BIRTH_MISALIGNMENT'), false);

    // Hour 23 (Tý) maps canonically to NIGHT (D-1 gated UNRESOLVED, not DAY)
    const hour23Chart = structuredClone(loiMonDay);
    hour23Chart.input.hour = 23;
    const resHour23 = evaluateWave12Formation(hour23Chart, 'WF12-03', { schoolProfile: 'NAM_PHAI_W1' });
    assert.equal(resHour23.state, 'UNRESOLVED');
    assert.equal(resHour23.activeBreakers.includes('BRK_07_NIGHT_BIRTH_MISALIGNMENT'), true);
    assert.equal(resHour23.blockingContracts.includes('D-1'), true);
});
