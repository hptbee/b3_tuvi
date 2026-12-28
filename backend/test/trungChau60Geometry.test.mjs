import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateChartInput } from '../src/engine/chartInput.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { wrapIndex } from '../src/engine/starNames.js';
import systemsDoc from '../../docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json' with { type: 'json' };
import {
    ORBIT_6_SELF_REFLECTED_SYSTEM_IDS,
    SIXTY_STAR_SYSTEM_IDS,
    SYS_55_UNIQUE_VACUUM_SYSTEM_ID,
    TRUNG_CHAU_60_SCHEMA,
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    TRUNG_CHAU_ORBITS,
    TWELVE_VCD_AXIS_IDS,
    evaluateAll12PalaceStarSystems,
    evaluatePalaceGeometry,
    identifyChartOrbit,
    identifyPalaceStarSystem,
    verifyAll60StarSystemsCatalogAndOrbits,
} from '../private/trungChau60/starSystemsGeometry.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_DIR = path.resolve(TEST_DIR, '..');
const REPO_ROOT = path.resolve(BACKEND_DIR, '..');
const MODULE_FILE = path.join(BACKEND_DIR, 'private', 'trungChau60', 'starSystemsGeometry.js');

const BRANCH_VN = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

const FORBIDDEN_EVAL_TOKENS = new Set([
    'score', 'scores', 'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking', 'rate', 'rates', 'rating', 'ratings',
    'ratio', 'ratios', 'pct', 'percent', 'percentage', 'percentages',
    'point', 'points', 'prob', 'probability', 'confidence', 'strength',
    'netpolarity', 'fortune', 'meaning', 'prose', 'advice',
]);

function splitTokens(key) {
    return String(key)
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .split(/[^a-zA-Z0-9]+/)
        .map((t) => t.toLowerCase())
        .filter(Boolean);
}

function assertNoForbiddenKeys(value, currentPath = '$') {
    if (Array.isArray(value)) {
        value.forEach((item, idx) => assertNoForbiddenKeys(item, `${currentPath}[${idx}]`));
        return;
    }
    if (value !== null && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) {
            const tokens = splitTokens(key);
            const hasNetPolarity = tokens.some((tok, idx) => tok === 'net' && tokens[idx + 1] === 'polarity');
            assert.equal(hasNetPolarity, false, `Forbidden netPolarity key "${key}" at ${currentPath}.${key}`);
            for (const tok of tokens) {
                assert.equal(
                    FORBIDDEN_EVAL_TOKENS.has(tok),
                    false,
                    `Forbidden evaluative/prose token "${tok}" in key "${key}" at ${currentPath}.${key}`
                );
            }
            assertNoForbiddenKeys(child, `${currentPath}.${key}`);
        }
    }
}

function assertDeepFrozen(value, currentPath = '$') {
    if (value !== null && typeof value === 'object') {
        assert.equal(Object.isFrozen(value), true, `Expected frozen object at ${currentPath}`);
        for (const [k, child] of Object.entries(value)) {
            assertDeepFrozen(child, `${currentPath}.${k}`);
        }
    }
}

function assertGovernanceLocks(result) {
    assert.equal(result.schemaVersion, TRUNG_CHAU_60_SCHEMA);
    assert.equal(result.schoolProfileIsolation, 'ISOLATED_LAYER2_PRIVATE_NEVER_OVERRIDE_NAM_PHAI');
    assert.equal(result.publication, 'WITHHELD');
    assert.equal(result.editorialRelease, 'WITHHELD');
    assert.equal(result.interpretationAllowed, false);
    assert.equal(result.borrowedStarsMutateOccupancy, false);
}

function walkFiles(dir) {
    return fs.readdirSync(dir).flatMap((name) => {
        if (name === 'node_modules') return [];
        const full = path.join(dir, name);
        return fs.statSync(full).isDirectory() ? walkFiles(full) : [full];
    });
}

function castSolarWitness(solarInputStr) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):00\|gender=(-?1)$/.exec(String(solarInputStr));
    assert.ok(match, `Invalid solarInput format: ${solarInputStr}`);
    const checked = validateChartInput({
        year: Number(match[1]),
        month: Number(match[2]),
        day: Number(match[3]),
        hour: Number(match[4]),
        gender: Number(match[5]),
    });
    assert.equal(checked.ok, true);
    const inp = checked.value;
    const lunar = solarToLunar(inp.day, inp.month, inp.year);
    const hourBranch = hourBranchIndex(inp.hour);
    const raw = calculateTuVi(
        lunar.canIndex,
        lunar.chiIndex,
        lunar.lunarDay,
        lunar.lunarMonth,
        hourBranch,
        inp.gender,
        lunar.isLeapMonth
    );
    const norm = normalizeChart({ tuviInfo: raw, lunarInfo: lunar, input: inp });
    assert.equal(norm.ok, true);
    return { inp, lunar, hourBranch, raw, norm };
}

// Pre-cast the 18 committed solar witnesses once for shared verification across tests
const CAST_WITNESSES = systemsDoc.verifiedChartWitnesses.map((w) => ({
    witness: w,
    ...castSolarWitness(w.solarInput),
}));

// Map each of the 12 Tử Vi branch positions (1..12) to a real engine-cast normalized chart
const REAL_CHART_BY_TUVI = new Map();
for (const cw of CAST_WITNESSES) {
    const tv = Number(cw.norm.byStarId.tu_vi[0].palaceId);
    if (!REAL_CHART_BY_TUVI.has(tv)) {
        REAL_CHART_BY_TUVI.set(tv, cw.norm);
    }
}

test('private module isolation, pure ESM boundaries, quarantine cleanliness, and LF formatting', () => {
    const publicFiles = [
        ...walkFiles(path.join(BACKEND_DIR, 'src')),
        ...walkFiles(path.join(REPO_ROOT, 'frontend', 'src')),
    ];
    assert.ok(publicFiles.length > 100);
    // Only static closed-gate / leak-blocklist literals in releasedSynthesisSections.js and structuralSynthesisRoutes.js may contain `trungChau60`.
    const synthesisSectionsFile = path.join(BACKEND_DIR, 'src', 'interpretation', 'releasedSynthesisSections.js');
    const synthRouteFile = path.join(BACKEND_DIR, 'src', 'routes', 'structuralSynthesisRoutes.js');
    const exactLeaks = publicFiles.filter((file) => {
        const lines = fs.readFileSync(file, 'utf8').split('\n').filter((line) => /starSystemsGeometry|private[\\/]trungChau60|\btrungChau60\b/.test(line));
        if (!lines.length) return false;
        if (file === synthRouteFile && lines.every((line) => /^\s*'trungChau60',?\s*$/.test(line))) return false;
        return true;
    });
    assert.deepEqual(exactLeaks, []);
    const substringHits = publicFiles.filter((file) => fs.readFileSync(file, 'utf8').includes('trungChau60'));
    assert.deepEqual(substringHits.sort(), [synthesisSectionsFile, synthRouteFile].sort());
    const matchingLines = fs.readFileSync(synthesisSectionsFile, 'utf8').split('\n').filter((line) => line.includes('trungChau60'));
    assert.equal(matchingLines.length, 1);
    assert.match(matchingLines[0], /^\s*trungChau60Served:\s*false,?\s*$/);
    const routeLines = fs.readFileSync(synthRouteFile, 'utf8').split('\n').filter((line) => line.includes('trungChau60'));
    assert.equal(routeLines.length, 1);
    assert.match(routeLines[0], /^\s*'trungChau60',?\s*$/);

    const moduleText = fs.readFileSync(MODULE_FILE, 'utf8');
    const testText = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
    for (const [label, content] of [['starSystemsGeometry.js', moduleText], ['trungChau60Geometry.test.mjs', testText]]) {
        assert.equal(content.includes('\r'), false, `${label} must use LF only`);
        assert.equal(content.endsWith('\n') && !content.endsWith('\n\n'), true, `${label} must end with single LF`);
        const trailingWsLine = content.split('\n').findIndex((line) => /[ \t]+$/.test(line));
        assert.equal(trailingWsLine, -1, `${label} has trailing whitespace at line ${trailingWsLine + 1}`);
    }

    const bannedPatterns = [
        /\bexpress\b/,
        /\bfetch\s*\(/,
        /process\.env/,
        /console\./,
        /localStorage/,
        /sessionStorage/,
        /from\s+['"](node:)?(fs|http|https|net|child_process)['"]/,
        /\brequire\s*\(/,
        /\bimport\s*\(/,
        /createRequire/,
        /\beval\s*\(/,
        /new Function\s*\(/,
        new RegExp('lib/' + 'nihai', 'i'),
        new RegExp('docs/' + 'tianji-ziwei', 'i'),
        new RegExp('lib/classics/' + 'data', 'i'),
        new RegExp('ni_' + 'quote', 'i'),
        new RegExp('9789888' + '317127'),
    ];
    for (const pattern of bannedPatterns) {
        assert.equal(pattern.test(moduleText), false, `starSystemsGeometry.js matched banned pattern ${pattern}`);
    }
});

test('exported schema, governance locks, 60 system IDs, and 12 VCD axis IDs are complete and deep-frozen', () => {
    assert.equal(TRUNG_CHAU_60_SCHEMA, 'b3.private-trung-chau-60/1');
    assertDeepFrozen(TRUNG_CHAU_GOVERNANCE_LOCKS);
    assertGovernanceLocks(TRUNG_CHAU_GOVERNANCE_LOCKS);
    assertNoForbiddenKeys(TRUNG_CHAU_GOVERNANCE_LOCKS);

    assertDeepFrozen(SIXTY_STAR_SYSTEM_IDS);
    assert.equal(SIXTY_STAR_SYSTEM_IDS.length, 60);
    assert.equal(new Set(SIXTY_STAR_SYSTEM_IDS).size, 60);
    SIXTY_STAR_SYSTEM_IDS.forEach((id, index) => {
        const expectedPrefix = `SYS_${String(index + 1).padStart(2, '0')}_`;
        assert.equal(id.startsWith(expectedPrefix), true, `Expected prefix ${expectedPrefix} on ${id}`);
    });

    assertDeepFrozen(TWELVE_VCD_AXIS_IDS);
    assert.equal(TWELVE_VCD_AXIS_IDS.length, 12);
    assert.equal(new Set(TWELVE_VCD_AXIS_IDS).size, 12);
    assert.equal(TWELVE_VCD_AXIS_IDS.filter((id) => id.includes('ORBIT_1_')).length, 2);
    assert.equal(TWELVE_VCD_AXIS_IDS.filter((id) => id.includes('ORBIT_2_')).length, 2);
    assert.equal(TWELVE_VCD_AXIS_IDS.filter((id) => id.includes('ORBIT_3_')).length, 0);
    assert.equal(TWELVE_VCD_AXIS_IDS.filter((id) => id.includes('ORBIT_4_')).length, 2);
    assert.equal(TWELVE_VCD_AXIS_IDS.filter((id) => id.includes('ORBIT_5_')).length, 2);
    assert.equal(TWELVE_VCD_AXIS_IDS.filter((id) => id.includes('ORBIT_6_')).length, 4);

    assertDeepFrozen(TRUNG_CHAU_ORBITS);
    assertNoForbiddenKeys(TRUNG_CHAU_ORBITS);
    assert.equal(TRUNG_CHAU_ORBITS.length, 6);
    assertDeepFrozen(ORBIT_6_SELF_REFLECTED_SYSTEM_IDS);
    assert.equal(SYS_55_UNIQUE_VACUUM_SYSTEM_ID, 'SYS_55_thai_duong_cu_mon_寅申');
});

test('all 18 committed solar-input B3 chart witnesses re-cast deterministically and cover all 12 Tử Vi branches', () => {
    assert.equal(CAST_WITNESSES.length, 18);
    assert.equal(REAL_CHART_BY_TUVI.size, 12, 'Expected all 12 Tử Vi branches (1..12) covered by real solar witnesses');

    for (const { witness, lunar, hourBranch, norm } of CAST_WITNESSES) {
        const tuViBranchId = Number(norm.byStarId.tu_vi[0].palaceId);
        const menhPalace = norm.palaces.find((p) => p.functionId === 'menh');
        const menhMajors = menhPalace.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
        const vcdBranches = norm.palaces
            .filter((p) => !p.stars.some((s) => s.category === 'chinh_tinh'))
            .map((p) => p.branchId);
        const actualLunar = `${lunar.lunarYear}-${lunar.lunarMonth}-${lunar.lunarDay}|leap=${lunar.isLeapMonth}|can=${lunar.canIndex}|chi=${lunar.chiIndex}|hourBranch=${hourBranch}`;
        const vec = menhMajors.length === 0 ? 'VCD' : menhMajors.join('+');
        const actualChart = `cuc=${norm.cuc.number}|tuVi=${tuViBranchId}:${BRANCH_VN[tuViBranchId - 1]}|menh=${menhPalace.branchId}:${vec}|vcd=${vcdBranches.join(',') || 'NONE'}`;

        assert.equal(actualLunar, witness.expectedLunar, `Lunar mismatch on ${witness.witnessId}`);
        assert.equal(actualChart, witness.expectedChart, `Chart mismatch on ${witness.witnessId}`);

        const orbit = identifyChartOrbit(norm);
        assert.equal(orbit.ok, true);
        assert.equal(orbit.tuViBranchId, tuViBranchId);
        assert.equal(orbit.thienPhuBranchId, wrapIndex(18 - tuViBranchId));
        assert.equal((orbit.thaiDuongBranchId + orbit.thaiAmBranchId) % 12, 4);
        assert.equal(orbit.sunMoonInvariantSatisfied, true);
        assertDeepFrozen(orbit);
        assertGovernanceLocks(orbit);
        assertNoForbiddenKeys(orbit);

        const menhSys = identifyPalaceStarSystem(norm, 'menh');
        assert.equal(menhSys.ok, true);
        assert.deepEqual(menhSys.occupyingMajorStarIds, menhMajors);
        assert.equal(menhSys.isVoChinhDieu, menhMajors.length === 0);
        assertDeepFrozen(menhSys);
        assertGovernanceLocks(menhSys);
        assertNoForbiddenKeys(menhSys);

        const all12 = evaluateAll12PalaceStarSystems(norm);
        assert.equal(all12.ok, true);
        assert.equal(all12.partition.partitionVerified, true);
        assert.deepEqual(all12.partition.vcdBranchIds, vcdBranches);
        assertDeepFrozen(all12);
        assertGovernanceLocks(all12);
        assertNoForbiddenKeys(all12);
    }
});

test('all 60 star systems (120 poles) and all 12 VCD axes (24 poles) match committed vectors across all 12 Tử Vi branches', () => {
    const observedSystemPoles = new Map();
    const observedVcdPoles = new Map();

    const expectedOrbitPartitions = new Map([
        [1, { pairVn: 'Tý/Ngọ', populated: 10, solo: 6, dual: 4, vcd: 2 }],
        [2, { pairVn: 'Sửu/Mùi', populated: 10, solo: 6, dual: 4, vcd: 2 }],
        [3, { pairVn: 'Dần/Thân', populated: 12, solo: 10, dual: 2, vcd: 0 }],
        [4, { pairVn: 'Mão/Dậu', populated: 10, solo: 6, dual: 4, vcd: 2 }],
        [5, { pairVn: 'Thìn/Tuất', populated: 10, solo: 6, dual: 4, vcd: 2 }],
        [6, { pairVn: 'Tỵ/Hợi', populated: 8, solo: 2, dual: 6, vcd: 4 }],
    ]);

    for (let tv = 1; tv <= 12; tv += 1) {
        const chart = REAL_CHART_BY_TUVI.get(tv);
        assert.ok(chart, `Missing real chart for Tử Vi at branch ${tv}`);

        const report = evaluateAll12PalaceStarSystems(chart);
        assert.equal(report.ok, true);
        assertGovernanceLocks(report);
        assertDeepFrozen(report);
        assertNoForbiddenKeys(report);

        const orbitNum = ((tv - 1) % 6) + 1;
        const expPart = expectedOrbitPartitions.get(orbitNum);
        assert.equal(report.orbit.orbitNumber, orbitNum);
        assert.equal(report.orbit.orbitBranchPairVn, expPart.pairVn);
        assert.equal(report.orbit.orbitPoleKey, tv <= 6 ? 'poleA' : 'poleB');
        assert.equal((report.orbit.thaiDuongBranchId + report.orbit.thaiAmBranchId) % 12, 4);
        assert.equal(report.partition.populatedSystemCount, expPart.populated);
        assert.equal(report.partition.soloHostCount, expPart.solo);
        assert.equal(report.partition.dualHostCount, expPart.dual);
        assert.equal(report.partition.vcdAxisCount, expPart.vcd);

        for (let branchId = 1; branchId <= 12; branchId += 1) {
            const single = identifyPalaceStarSystem(chart, branchId);
            assert.deepEqual(single, report.byBranchId[branchId]);
            assert.equal(single.poleVectors.verifiedLiveMatch, true);

            if (single.isVoChinhDieu) {
                assert.equal(single.classificationKind, 'VCD_AXIS');
                assert.deepEqual(single.occupyingMajorStarIds, []);
                assert.equal(single.systemId, null);
                assert.equal(TWELVE_VCD_AXIS_IDS.includes(single.vcdAxisId), true);
                assert.equal(single.virtualBorrowPreview.selfSeat.actualOccupyingMajorStarIds.length, 0);
                assert.equal(single.virtualBorrowPreview.selfSeat.virtualBorrowedMajorStarIds.length, 2);
                const key = `${single.vcdAxisId}:${single.poleKey}`;
                assert.equal(observedVcdPoles.has(key), false, `Duplicate VCD pole ${key}`);
                observedVcdPoles.set(key, single);
            } else {
                assert.equal(single.classificationKind, 'STAR_SYSTEM');
                assert.ok(single.occupyingMajorStarIds.length === 1 || single.occupyingMajorStarIds.length === 2);
                assert.equal(SIXTY_STAR_SYSTEM_IDS.includes(single.systemId), true);
                assert.equal(single.vcdAxisId, null);
                assert.deepEqual(
                    single.virtualBorrowPreview.selfSeat.actualOccupyingMajorStarIds,
                    single.occupyingMajorStarIds
                );
                assert.deepEqual(single.virtualBorrowPreview.selfSeat.virtualBorrowedMajorStarIds, []);
                const key = `${single.systemId}:${single.poleKey}`;
                assert.equal(observedSystemPoles.has(key), false, `Duplicate system pole ${key}`);
                observedSystemPoles.set(key, single);
            }
        }
    }

    assert.equal(observedSystemPoles.size, 120);
    assert.equal(observedVcdPoles.size, 24);

    for (const sys of systemsDoc.sixtyStarSystems) {
        for (const poleKey of ['poleA', 'poleB']) {
            const actual = observedSystemPoles.get(`${sys.systemId}:${poleKey}`);
            assert.ok(actual, `Missing ${sys.systemId}:${poleKey}`);
            assert.equal(actual.poleVectors.poleGeometry, sys[poleKey].poleGeometry);
            assert.equal(actual.poleVectors.tptcPreBorrow, sys[poleKey].tptcPreBorrow);
            assert.equal(actual.poleVectors.tptcPostBorrow, sys[poleKey].tptcPostBorrow);
            assert.equal(actual.poleVectors.flankAndNhiHopRaw, sys[poleKey].flankAndNhiHopRaw);
            assert.equal(actual.tuHoaHooks.tuHoaStemMap, sys.tuHoaStemMap);
            assert.equal(actual.tuHoaHooks.d3DisputedHooks, sys.d3DisputedHooks);
        }
    }

    for (const vcd of systemsDoc.twelveVcdAxes) {
        for (const poleKey of ['poleA', 'poleB']) {
            const actual = observedVcdPoles.get(`${vcd.vcdSystemId}:${poleKey}`);
            assert.ok(actual, `Missing ${vcd.vcdSystemId}:${poleKey}`);
            assert.equal(actual.poleVectors.poleGeometry, vcd[poleKey].poleGeometry);
            assert.equal(actual.poleVectors.tptcPreBorrow, vcd[poleKey].tptcPreBorrow);
            assert.equal(actual.poleVectors.tptcPostBorrow, vcd[poleKey].tptcPostBorrow);
            assert.equal(actual.poleVectors.flankAndNhiHopRaw, vcd[poleKey].flankAndNhiHopRaw);
            assert.equal(actual.twoVcdInTriadPreBorrow, vcd[poleKey].twoVcdInTriad);
        }
    }
});

test('unique SYS_55 3/3-VCD pre-borrow vacuum, 12 VCD-opposite systems, 4 Orbit-6 self-reflected systems, and 0/12 W1 impossibilities', () => {
    const threeEmptyHits = [];
    const allSelfReflectedIds = new Set();
    const orbit6SelfReflectedHits = new Map();

    for (let tv = 1; tv <= 12; tv += 1) {
        const chart = REAL_CHART_BY_TUVI.get(tv);
        const report = evaluateAll12PalaceStarSystems(chart);

        // Verify 0/12 W1 geometric falsifications on every real orbit
        const majorAt = (b) => report.byBranchId[b].occupyingMajorStarIds;
        const sunB = report.orbit.thaiDuongBranchId;
        const moonB = report.orbit.thaiAmBranchId;
        assert.equal((sunB + moonB) % 12, 4);
        assert.equal((sunB === 12 && moonB === 6) || (sunB === 1 && moonB === 7), false);
        assert.equal(
            [5, 11].some((b) => majorAt(b).includes('tu_vi') && majorAt(b).includes('pha_quan')),
            false
        );
        assert.equal(majorAt(4).includes('vu_khuc') && majorAt(4).includes('pha_quan'), false);
        assert.equal(
            [6, 12].some((b) => majorAt(b).includes('liem_trinh') && majorAt(b).includes('that_sat')),
            false
        );
        assert.equal(
            [2, 8].some((b) => majorAt(b).includes('cu_mon') && majorAt(b).includes('thien_co')),
            false
        );
        assert.equal(
            (sunB === wrapIndex(tv - 1) && moonB === wrapIndex(tv + 1))
            || (sunB === wrapIndex(tv + 1) && moonB === wrapIndex(tv - 1)),
            false
        );

        for (const entry of report.palaces) {
            if (entry.extEmptyCount === 3) {
                threeEmptyHits.push(`${entry.systemId ?? entry.vcdAxisId}:${entry.poleKey}:${entry.branchVn}`);
            }
            if (!entry.isVoChinhDieu && entry.oppositeIsVcd) {
                allSelfReflectedIds.add(entry.systemId);
                assert.equal(entry.isSelfReflectedOpposite, true);
                assert.equal(entry.virtualBorrowPreview.isSelfReflectedOpposite, true);
                assert.equal(entry.virtualBorrowPreview.oppositeSeat.isSelfReflectedOpposite, true);
                assert.deepEqual(entry.virtualBorrowPreview.oppositeSeat.actualOccupyingMajorStarIds, []);
                assert.deepEqual(
                    entry.virtualBorrowPreview.oppositeSeat.virtualBorrowedMajorStarIds,
                    entry.occupyingMajorStarIds
                );
                assert.deepEqual(entry.rawOppositeMajorStarIds, []);

                if (entry.orbitNumber === 6) {
                    orbit6SelfReflectedHits.set(entry.systemId, entry.extEmptyCount);
                    assert.equal(entry.isOrbit6SelfReflectedOpposite, true);
                    assert.equal(entry.virtualBorrowPreview.isOrbit6SelfReflectedSystem, true);
                    assert.equal(entry.virtualBorrowPreview.oppositeSeat.source, 'ORBIT6_SELF_REFLECTED_OPPOSITE_BORROW');
                    assert.equal(entry.virtualBorrowPreview.oppositeSeat.isOrbit6SelfReflected, true);
                } else {
                    assert.equal(entry.isOrbit6SelfReflectedOpposite, false);
                    assert.equal(entry.virtualBorrowPreview.isOrbit6SelfReflectedSystem, false);
                    assert.equal(entry.virtualBorrowPreview.oppositeSeat.source, 'SELF_REFLECTED_OPPOSITE_BORROW');
                    assert.equal(entry.virtualBorrowPreview.oppositeSeat.isOrbit6SelfReflected, false);
                }
            } else {
                assert.equal(entry.isSelfReflectedOpposite, false);
                assert.equal(entry.isOrbit6SelfReflectedOpposite, false);
            }
        }
    }

    // 12 dual-major systems across Orbits 1, 2, 4, 5, 6 face the 12 VCD axes
    assert.equal(allSelfReflectedIds.size, 12);

    // SYS_55 (Pole A Dần under TuVi=Tỵ, Pole B Thân under TuVi=Hợi) is the ONLY 3/3 external-empty system in all 144 cells
    assert.deepEqual(threeEmptyHits, [
        'SYS_55_thai_duong_cu_mon_寅申:poleA:Dần',
        'SYS_55_thai_duong_cu_mon_寅申:poleB:Thân',
    ]);

    // Exact 4 Orbit-6 self-reflected systems and their pre-borrow extEmptyCount stratification
    assert.deepEqual(
        Object.fromEntries(orbit6SelfReflectedHits),
        {
            SYS_53_thai_am_thien_dong_子午: 2,
            SYS_54_tham_lang_vu_khuc_丑未: 1,
            SYS_55_thai_duong_cu_mon_寅申: 3,
            SYS_58_thien_co_thien_luong_辰戌: 2,
        }
    );

    // Detailed check on SYS_55 Pole A (TuVi=6 Tỵ, Mệnh=3 Dần) and opposite VCD Thân (9)
    const chartTy = REAL_CHART_BY_TUVI.get(6);
    const sys55PoleA = identifyPalaceStarSystem(chartTy, 3);
    assert.equal(sys55PoleA.systemId, SYS_55_UNIQUE_VACUUM_SYSTEM_ID);
    assert.equal(sys55PoleA.isSys55UniquePreBorrowVacuum, true);
    assert.equal(sys55PoleA.extEmptyCount, 3);
    assert.deepEqual(sys55PoleA.occupyingMajorStarIds, ['thai_duong', 'cu_mon']);
    assert.deepEqual(sys55PoleA.virtualBorrowPreview.trineForwardP4Seat.virtualBorrowedMajorStarIds, ['thai_am', 'thien_dong']);
    assert.deepEqual(sys55PoleA.virtualBorrowPreview.trineBackwardM4Seat.virtualBorrowedMajorStarIds, ['thien_co', 'thien_luong']);
    assert.equal(sys55PoleA.virtualBorrowPreview.postBorrowTriadDistinctMajorStarIds.length, 6);

    const vcdThan = identifyPalaceStarSystem(chartTy, 9);
    assert.equal(vcdThan.isVoChinhDieu, true);
    assert.equal(vcdThan.vcdAxisId, 'VCD_ORBIT_6_巳亥_寅申_OPP_thai_duong_cu_mon');
    assert.deepEqual(vcdThan.occupyingMajorStarIds, [], 'Borrowed stars must NEVER enter occupyingMajorStarIds');
    assert.deepEqual(vcdThan.virtualBorrowPreview.selfSeat.virtualBorrowedMajorStarIds, ['thai_duong', 'cu_mon']);
    assert.equal(
        vcdThan.virtualBorrowPreview.selfSeat.retainedSourceBrightnessByStar.every(
            (b) => b.retainedSourceBranchId === 3 && b.reEvaluatedAtEmptyBranch === false
        ),
        true
    );
});

test('evaluatePalaceGeometry verifies Bản Cung, Xung Chiếu, Tam Hợp, Tam Phương Tứ Chính, Giáp (±1), and Nhị Hợp ((15 - b) mod 12)', () => {
    const expectedNhiHop = {
        1: 2, 2: 1,
        3: 12, 12: 3,
        4: 11, 11: 4,
        5: 10, 10: 5,
        6: 9, 9: 6,
        7: 8, 8: 7,
    };

    // Witness WIT_W3_S01_ORBIT2_SUU_TUPHA_NHAM_TA_HUU_FLANK: Mệnh at Sửu (branch 2), Tả Phù@Dần(3), Hữu Bật@Tý(1)
    const suuWitness = CAST_WITNESSES.find(
        (w) => w.witness.witnessId === 'WIT_W3_S01_ORBIT2_SUU_TUPHA_NHAM_TA_HUU_FLANK'
    ).norm;

    for (let b = 1; b <= 12; b += 1) {
        const palace = suuWitness.palaces.find((p) => p.branchId === b);
        const byBranch = evaluatePalaceGeometry(suuWitness, b);
        const byFunc = evaluatePalaceGeometry(suuWitness, palace.functionId);
        assert.deepEqual(byBranch, byFunc, `Selector parity mismatch at branch ${b} / ${palace.functionId}`);
        assert.equal(byBranch.ok, true);
        assertDeepFrozen(byBranch);
        assertGovernanceLocks(byBranch);
        assertNoForbiddenKeys(byBranch);

        assert.equal(byBranch.banCung.occupancyRole, 'ACTUAL_OCCUPANCY');
        assert.equal('aspectRole' in byBranch.banCung, false);

        assert.equal(byBranch.xungChieu.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
        assert.equal(byBranch.xungChieu.branchId, wrapIndex(b + 6));

        assert.equal(byBranch.tamHop.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
        assert.deepEqual(byBranch.tamHop.branchIds, [wrapIndex(b + 4), wrapIndex(b - 4)]);
        assert.equal(byBranch.tamHop.forwardWingP4.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
        assert.equal(byBranch.tamHop.backwardWingM4.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');

        assert.deepEqual(
            byBranch.tamPhuongTuChinh.branchIds,
            [b, wrapIndex(b + 4), wrapIndex(b - 4), wrapIndex(b + 6)]
        );
        assert.equal(byBranch.tamPhuongTuChinh.banCung.occupancyRole, 'ACTUAL_OCCUPANCY');
        for (const ext of byBranch.tamPhuongTuChinh.externalPalaces) {
            assert.equal(ext.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
        }

        assert.equal(byBranch.giap.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
        assert.deepEqual(byBranch.giap.branchIds, [wrapIndex(b - 1), wrapIndex(b + 1)]);
        assert.equal(byBranch.giap.backwardFlankM1.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
        assert.equal(byBranch.giap.forwardFlankP1.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');

        assert.equal(byBranch.nhiHop.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
        assert.equal(byBranch.nhiHop.branchId, expectedNhiHop[b]);
        assert.equal(byBranch.nhiHop.branchId, wrapIndex(15 - b));
        assert.equal(byBranch.nhiHop.sixHarmonyFormulaSatisfied, true);
    }

    const menhGeo = evaluatePalaceGeometry(suuWitness, 'menh');
    assert.equal(menhGeo.branchId, 2);
    assert.deepEqual(menhGeo.banCung.occupyingMajorStarIds, ['tu_vi', 'pha_quan']);
    assert.equal(menhGeo.giap.backwardFlankM1.supportingStarIds.includes('huu_bat'), true);
    assert.equal(menhGeo.giap.forwardFlankP1.supportingStarIds.includes('ta_phu'), true);
    assert.equal(menhGeo.nhiHop.branchId, 1);

    // Witness WIT_W3_S01_ORBIT3_DAN_DINH_LIEMTUONG_HINH_KY: Hình Kỵ Giáp Ấn around Ngọ (branch 7)
    const dinhWitness = CAST_WITNESSES.find(
        (w) => w.witness.witnessId === 'WIT_W3_S01_ORBIT3_DAN_DINH_LIEMTUONG_HINH_KY'
    ).norm;
    const ngoGeo = evaluatePalaceGeometry(dinhWitness, 'menh');
    assert.equal(ngoGeo.branchId, 7);
    assert.deepEqual(ngoGeo.banCung.occupyingMajorStarIds, ['thien_tuong', 'liem_trinh']);
    assert.equal(ngoGeo.giap.backwardFlankM1.branchId, 6);
    assert.equal(ngoGeo.giap.backwardFlankM1.majorStarIds.includes('cu_mon'), true);
    assert.equal(ngoGeo.giap.backwardFlankM1.tuHoaStarIds.includes('hoa_ky'), true);
    assert.equal(ngoGeo.giap.forwardFlankP1.branchId, 8);
    assert.equal(ngoGeo.giap.forwardFlankP1.supportingStarIds.includes('kinh_duong'), true);

    // Verify Tuần and Triệt markers appear in markerIds and starIdsByCategory.marker
    const tuanPalace = dinhWitness.palaces.find((p) => p.isTuan);
    const trietPalace = dinhWitness.palaces.find((p) => p.isTriet);
    assert.ok(tuanPalace && trietPalace);
    assert.equal(evaluatePalaceGeometry(dinhWitness, tuanPalace.branchId).banCung.markerIds.includes('tuan'), true);
    assert.equal(evaluatePalaceGeometry(dinhWitness, trietPalace.branchId).banCung.markerIds.includes('triet'), true);
});

test('zero mutation of input chart, byStarId, and DEFAULT_SCHOOL (vn-tam-hop-default), plus resistance to authority-spoofing flags', () => {
    const baseChart = structuredClone(REAL_CHART_BY_TUVI.get(6));
    const chartBefore = JSON.stringify(baseChart);
    const defaultSchoolBefore = JSON.stringify(DEFAULT_SCHOOL);

    for (const fnId of PALACE_FUNCTION_ORDER) {
        evaluatePalaceGeometry(baseChart, fnId);
        identifyPalaceStarSystem(baseChart, fnId);
    }
    identifyChartOrbit(baseChart);
    evaluateAll12PalaceStarSystems(baseChart);

    assert.equal(JSON.stringify(baseChart), chartBefore, 'Input chart must never be mutated');
    assert.equal(JSON.stringify(DEFAULT_SCHOOL), defaultSchoolBefore, 'DEFAULT_SCHOOL must never be mutated');
    assert.equal(baseChart.schoolId, 'vn-tam-hop-default');

    // Attempt to spoof authority via caller flags on chart AND extra arguments
    const spoofChart = {
        ...structuredClone(baseChart),
        approved: true,
        d3TuHoaActive: true,
        d5Adopted: true,
        d7TemporalAdopted: true,
        publication: 'RELEASED',
        editorialRelease: 'RELEASED',
        interpretationAllowed: true,
        borrowedStarsMutateOccupancy: true,
    };
    const spoofArg = {
        approved: true,
        d3TuHoaActive: true,
        d5Adopted: true,
        d7TemporalAdopted: true,
        publication: 'RELEASED',
        interpretationAllowed: true,
    };

    const r1 = identifyChartOrbit(spoofChart, spoofArg);
    const r2 = evaluatePalaceGeometry(spoofChart, 7, spoofArg);
    const r3 = identifyPalaceStarSystem(spoofChart, 7, spoofArg);
    const r4 = evaluateAll12PalaceStarSystems(spoofChart, spoofArg);

    for (const res of [r1, r2, r3, r4]) {
        assert.equal(res.ok, true);
        assertGovernanceLocks(res);
        assert.equal(res.d5AuthorityState, 'D5_NOT_ADOPTED');
        assert.equal(res.schoolProfileId, 'vn-tam-hop-default');
    }
    assert.deepEqual(r3.occupyingMajorStarIds, []);

    // Unauthorized schoolId on chart must fail closed as BLOCKED
    const unauthorizedSchoolChart = {
        ...structuredClone(baseChart),
        schoolId: 'trung-chau-unapproved-profile',
    };
    for (const res of [
        identifyChartOrbit(unauthorizedSchoolChart),
        evaluatePalaceGeometry(unauthorizedSchoolChart, 'menh'),
        identifyPalaceStarSystem(unauthorizedSchoolChart, 'menh'),
        evaluateAll12PalaceStarSystems(unauthorizedSchoolChart),
    ]) {
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'UNAUTHORIZED_SCHOOL_PROFILE');
        assertGovernanceLocks(res);
        assertDeepFrozen(res);
    }
});

test('fail-closed rejection of incomplete, algebraically corrupted, Proxy, getter-trap, circular, and prototype-polluted inputs', () => {
    const clean = () => structuredClone(REAL_CHART_BY_TUVI.get(1));

    // 1. Missing major star (tu_vi removed)
    const missingMajor = clean();
    missingMajor.palaces[0].stars = missingMajor.palaces[0].stars.filter((s) => s.starId !== 'tu_vi');
    delete missingMajor.byStarId.tu_vi;

    // 2. Duplicate major star (two tu_vi instances)
    const duplicateMajor = clean();
    const tuViStar = structuredClone(duplicateMajor.palaces[0].stars.find((s) => s.starId === 'tu_vi'));
    tuViStar.palaceId = '2';
    duplicateMajor.palaces[1].stars.push(tuViStar);

    // 3. Corrupted ring topology: swap thai_duong and tham_lang (still 14 unique majors, but violates ring & Sun+Moon≡4 mod 12)
    const corruptedTopology = clean();
    delete corruptedTopology.byStarId;
    const sunPalace = corruptedTopology.palaces.find((p) => p.stars.some((s) => s.starId === 'thai_duong'));
    const thamPalace = corruptedTopology.palaces.find((p) => p.stars.some((s) => s.starId === 'tham_lang'));
    const sunObj = sunPalace.stars.find((s) => s.starId === 'thai_duong');
    const thamObj = thamPalace.stars.find((s) => s.starId === 'tham_lang');
    sunPalace.stars = sunPalace.stars.filter((s) => s.starId !== 'thai_duong');
    thamPalace.stars = thamPalace.stars.filter((s) => s.starId !== 'tham_lang');
    sunObj.palaceId = thamPalace.id;
    thamObj.palaceId = sunPalace.id;
    thamPalace.stars.push(sunObj);
    sunPalace.stars.push(thamObj);

    // 4. Corrupted byStarId index disagreeing with palaces
    const mismatchedByStarId = clean();
    mismatchedByStarId.byStarId.tu_vi[0].palaceId = '7';

    // 5. Wrong palace count (11 palaces)
    const elevenPalaces = clean();
    elevenPalaces.palaces.pop();

    // 6. Prototype-polluted chart via JSON.parse('{"__proto__": ...}')
    const protoPolluted = JSON.parse('{"__proto__":{"polluted":true},"ok":true,"palaces":[]}');

    // 7. Circular reference
    const circular = clean();
    circular.self = circular;

    // 8. Sparse array in palaces
    const sparse = clean();
    // eslint-disable-next-line no-sparse-arrays
    sparse.palaces[0].stars = [,];

    for (const badChart of [
        null,
        undefined,
        42,
        'chart',
        [],
        { ok: false },
        missingMajor,
        duplicateMajor,
        corruptedTopology,
        mismatchedByStarId,
        elevenPalaces,
        protoPolluted,
        circular,
        sparse,
    ]) {
        for (const res of [
            identifyChartOrbit(badChart),
            evaluatePalaceGeometry(badChart, 1),
            identifyPalaceStarSystem(badChart, 1),
            evaluateAll12PalaceStarSystems(badChart),
        ]) {
            assert.equal(res.ok, false);
            assert.equal(res.status, 'NOT_EVALUABLE');
            assert.equal(res.reasonCode, 'INCOMPLETE_MAIN_STAR_INVENTORY');
            assert.equal(res.errorCodes.includes('INCOMPLETE_MAIN_STAR_INVENTORY'), true);
            assertGovernanceLocks(res);
            assertDeepFrozen(res);
            assertNoForbiddenKeys(res);
        }
    }

    // 9. Proxy traps on chart, nested palaces, and selector must NEVER be invoked
    let trapCount = 0;
    const countingHandler = new Proxy({}, {
        get() {
            trapCount += 1;
            throw new Error('Proxy trap must never be invoked');
        },
    });
    const proxyChart = new Proxy(clean(), countingHandler);
    const nestedProxyChart = clean();
    nestedProxyChart.palaces = new Proxy(nestedProxyChart.palaces, countingHandler);
    const proxySelector = new Proxy({}, countingHandler);

    for (const pc of [proxyChart, nestedProxyChart]) {
        assert.equal(identifyChartOrbit(pc).ok, false);
        assert.equal(evaluatePalaceGeometry(pc, 1).ok, false);
        assert.equal(identifyPalaceStarSystem(pc, 1).ok, false);
        assert.equal(evaluateAll12PalaceStarSystems(pc).ok, false);
    }
    const validChart = clean();
    assert.equal(evaluatePalaceGeometry(validChart, proxySelector).ok, false);
    assert.equal(identifyPalaceStarSystem(validChart, proxySelector).ok, false);
    assert.equal(trapCount, 0, 'Zero Proxy traps may be invoked');

    // 10. Getter accessor trap on chart must NEVER be invoked
    let getterInvoked = false;
    const getterTrapChart = {};
    Object.defineProperty(getterTrapChart, 'palaces', {
        enumerable: true,
        get() {
            getterInvoked = true;
            throw new Error('Getter must never be invoked');
        },
    });
    assert.equal(identifyChartOrbit(getterTrapChart).ok, false);
    assert.equal(evaluatePalaceGeometry(getterTrapChart, 'menh').ok, false);
    assert.equal(identifyPalaceStarSystem(getterTrapChart, 'menh').ok, false);
    assert.equal(evaluateAll12PalaceStarSystems(getterTrapChart).ok, false);
    assert.equal(getterInvoked, false, 'Zero caller getters may be invoked');

    // 11. Invalid palace selectors on a valid chart fail closed with INVALID_PALACE_SELECTOR
    for (const badSelector of [0, 13, -1, 1.5, Number.NaN, '1', 'than', 'unknown_palace', '__proto__', 'constructor', '', null, undefined, true, {}]) {
        const gRes = evaluatePalaceGeometry(validChart, badSelector);
        const sRes = identifyPalaceStarSystem(validChart, badSelector);
        for (const res of [gRes, sRes]) {
            assert.equal(res.ok, false);
            assert.equal(res.status, 'NOT_EVALUABLE');
            assert.equal(res.reasonCode, 'INVALID_PALACE_SELECTOR');
            assertGovernanceLocks(res);
            assertDeepFrozen(res);
            assertNoForbiddenKeys(res);
        }
    }
});

test('Scope-005 regression: NGUYET_LANG_THIEN_MON fires exclusively on SYS_09_thai_am_巳亥 and never on SYS_22_thien_tuong_liem_trinh_子午', () => {
    const audit = verifyAll60StarSystemsCatalogAndOrbits();
    assert.equal(audit.ok, true);
    const systems = audit.sourceEvidenceAudit.systems;
    const sys09 = systems.find((s) => s.systemId === 'SYS_09_thai_am_巳亥');
    const sys22 = systems.find((s) => s.systemId === 'SYS_22_thien_tuong_liem_trinh_子午');
    assert.ok(sys09, 'SYS_09_thai_am_巳亥 must exist');
    assert.ok(sys22, 'SYS_22_thien_tuong_liem_trinh_子午 must exist');
    assert.equal(sys09.classicalFormations.includes('NGUYET_LANG_THIEN_MON'), true);
    assert.equal(sys22.classicalFormations.includes('NGUYET_LANG_THIEN_MON'), false);
    const matches = systems.filter((s) => s.classicalFormations.includes('NGUYET_LANG_THIEN_MON')).map((s) => s.systemId);
    assert.deepEqual(matches, ['SYS_09_thai_am_巳亥']);
});
