import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { convertB3 } from '../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { branchIndexRelations } from '../src/engine/palaceRelation.js';
import {
    ALL_CANONICAL_PALACES,
    DEEP_STAR_PALACE_INTERACTIONS_SCHEMA,
    FORBIDDEN_BRIGHTNESS_5_STARS,
    PRIORITIZED_PALACES,
    SECONDARY_PALACES,
    UNVARIANTED_TINH_HE_PALACES,
    evaluateDeepStarPalaceInteractions,
    evaluatePalaceDeepInteractions,
} from '../src/interpretation/deepStarPalaceInteractions.js';
import { DERIVED_MAJOR_DECISION_KEY } from '../src/interpretation/derivedMajorBasis.js';
import {
    MAJOR_LEVELC_DERIVED_UNIT_IDS,
    SUPPORTING_LEVELC_UNIT_IDS,
    unitIdOf,
} from '../src/knowledge/v3Release/v3Content.js';
import {
    DISPOSITION_ENHANCED_QUALIFIERS,
    DISPOSITION_PROMOTION_READY,
    DISPOSITION_RETAIN_NEW_SOURCE,
    verifyReassessment,
} from '../../docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const HAN_RX = /[\u3400-\u9FFF\uF900-\uFAFF]/;
const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;
const FORBIDDEN_EVALUATIVE_KEYS = new Set([
    'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
    'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
    'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

function deepFreeze(value, seen = new WeakSet()) {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const child of Object.values(value)) deepFreeze(child, seen);
            Object.freeze(value);
        }
    }
    return value;
}

function castChart({ day, month, year, hour, gender }) {
    const b3 = convertB3({ day, month, year });
    assert.equal(b3.ok, true, `convertB3 ok for ${year}-${month}-${day}`);
    assert.equal(b3.calendar?.certainty, 'COMPUTED');
    const ld = b3.lunar;
    const tv = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(hour), gender, ld.isLeapMonth);
    const chart = normalizeChart({ tuviInfo: tv, lunarInfo: ld, input: { name: '', day, month, year, hour, gender } });
    assert.equal(chart.ok, true);
    return { ...chart, calendar: b3.calendar };
}

function findChartWithTuViBranch(targetBranchId) {
    for (let day = 1; day <= 28; day += 1) {
        for (const month of [1, 4, 7, 10]) {
            const c = castChart({ day, month, year: 1984, hour: 9, gender: 1 });
            const tvPalace = c.palaces.find((p) => p.stars.some((s) => s.starId === 'tu_vi'));
            if (tvPalace?.branchId === targetBranchId) return c;
        }
    }
    throw new Error(`Could not find chart with tu_vi at branch ${targetBranchId}`);
}

function scanOutputPurity(node, prefix = '$') {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
        assert.equal(HAN_RX.test(node), false, `Han character leaked at ${prefix}: ${node}`);
        return;
    }
    if (typeof node !== 'object') return;
    assert.equal(Object.isFrozen(node), true, `Expected deep-frozen object at ${prefix}`);
    if (Array.isArray(node)) {
        node.forEach((item, idx) => scanOutputPurity(item, `${prefix}[${idx}]`));
        return;
    }
    for (const [k, v] of Object.entries(node)) {
        assert.equal(FORBIDDEN_EVALUATIVE_KEYS.has(k), false, `Forbidden evaluative key ${k} at ${prefix}.${k}`);
        scanOutputPurity(v, `${prefix}.${k}`);
    }
}

test('1. Static Four-Layer isolation, LF hygiene, and canonical palace ordering constants', () => {
    assert.deepEqual(PRIORITIZED_PALACES, ['menh', 'quan_loc', 'tai_bach', 'phuc_duc', 'phu_the', 'thien_di']);
    assert.deepEqual(SECONDARY_PALACES, ['huynh_de', 'tu_tuc', 'tat_ach', 'no_boc', 'dien_trach', 'phu_mau']);
    assert.equal(ALL_CANONICAL_PALACES.length, 12);

    const files = [
        path.join(REPO_ROOT, 'backend/src/interpretation/deepStarPalaceInteractions.js'),
        __filename,
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/verify.mjs'),
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/README.md'),
    ];
    for (const file of files) {
        const buf = fs.readFileSync(file);
        assert.equal(buf.includes(0x0d), false, `CRLF found in ${file}`);
        assert.equal(buf.at(-1), 0x0a, `Missing trailing LF in ${file}`);
        const text = buf.toString('utf8');
        assert.equal(LOCAL_PATH_LEAK_RE.test(text), false, `Local path leak found in ${file}`);
    }

    const engineSrc = fs.readFileSync(path.join(REPO_ROOT, 'backend/src/interpretation/deepStarPalaceInteractions.js'), 'utf8');
    assert.equal(/from\s+['"][^'"]*(?:node:fs|private\/|domainContracts\/|semantics\/|knowledge\/tuHoa\/|knowledge\/stars\/|v3Runtime\.js)/.test(engineSrc), false);
});

test('2. Evaluates all 9 depth dimensions across 12 Tu Vi orbits and preserves strict governance locks', () => {
    for (let tvBranch = 1; tvBranch <= 12; tvBranch += 1) {
        const chart = findChartWithTuViBranch(tvBranch);
        const res = evaluateDeepStarPalaceInteractions(chart);
        assert.equal(res.schema, DEEP_STAR_PALACE_INTERACTIONS_SCHEMA);
        assert.equal(res.ok, true);
        assert.equal(res.status, 'EVALUATED_STRUCTURAL_WITHHELD');
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.editorialRelease, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.scoring, 'NONE');
        assert.equal(res.netting, false);
        assert.equal(res.winner, null);
        assert.equal(res.borrowedStarsMutateOccupancy, false);
        assert.equal(res.governsEqualsOccupies, false);
        assert.equal(res.menhEqualsThan, false);
        assert.equal(res.palaceCount, 12);
        assert.equal(res.prioritizedCount, 6);
        assert.equal(res.secondaryCount, 6);
        assert.deepEqual(res.palaces.map((p) => p.palaceId), ALL_CANONICAL_PALACES);

        for (const p of res.palaces) {
            const d = p.dimensions;
            assert.ok(d.coLocation && d.oppositeAndVcdMirror && d.tamPhuongTuChinh);
            assert.ok(d.flankingAndNeighbors && d.catalystsAndBreakers && d.brightnessAndMarkers);
            assert.ok(d.natalTuHoaAndPhuTinh && d.epistemicRuleBasis && d.starSystem60AndFormations);
            assert.equal(d.catalystsAndBreakers.scoring, 'NONE');
            assert.equal(d.catalystsAndBreakers.netting, false);
            assert.equal(d.catalystsAndBreakers.winner, null);
            assert.equal(d.oppositeAndVcdMirror.borrowedStarsMutateOccupancy, false);
            assert.equal(d.starSystem60AndFormations.starSystem60.tuViBranchId, tvBranch);
            assert.equal(d.starSystem60AndFormations.evaluatedFormations.prose, null);
            assert.equal(d.starSystem60AndFormations.evaluatedFormations.publication, 'WITHHELD');
            if (UNVARIANTED_TINH_HE_PALACES.includes(p.palaceId)) {
                assert.equal(d.starSystem60AndFormations.starSystem60.unvariantedZeroLocked, true);
                assert.equal(d.starSystem60AndFormations.starSystem60.applicableVariant, false);
            }
        }
        scanOutputPurity(res);
    }
});

test('3. VCD structural mirror never mutates occupancy, Menh != Than overlay works, and frozen input stays unmutated', () => {
    const chart = castChart({ day: 18, month: 4, year: 1984, hour: 1, gender: 1 });
    deepFreeze(chart);
    const res = evaluateDeepStarPalaceInteractions(chart);
    assert.equal(res.ok, true);
    assert.ok(res.chartSummary.vcdPalaceIds.length >= 2, 'Expected at least 2 VCD palaces');

    for (const vcdId of res.chartSummary.vcdPalaceIds) {
        const entry = res.byPalace[vcdId];
        const opp = entry.dimensions.oppositeAndVcdMirror;
        assert.equal(opp.isVcd, true);
        assert.deepEqual(opp.occupyingMajorStarIds, []);
        assert.equal(opp.borrowedStarsMutateOccupancy, false);
        assert.equal(opp.vcdStructuralMirror.borrowedForStructuralReferenceOnly, true);
        assert.equal(opp.vcdStructuralMirror.oppositeStemBorrowed, false);
        assert.equal(opp.vcdStructuralMirror.brightnessAtEmptyBranch, 'NOT_EVALUATED');
        assert.ok(opp.vcdStructuralMirror.mirroredOppositeMajorStarIds.length > 0);
    }

    // Check explicit Than overlay on non-colocated chart
    const nonColoc = castChart({ day: 15, month: 5, year: 1988, hour: 9, gender: 1 });
    const thanRes = evaluatePalaceDeepInteractions(nonColoc, 'than');
    assert.equal(thanRes.isThanOverlay, true);
    assert.equal(thanRes.isThan, true);
    assert.notEqual(thanRes.palaceId, 'menh');
    assert.equal(thanRes.dimensions.epistemicRuleBasis.menhVsThanDistinction.menhThanCoLocated, false);
    assert.equal(thanRes.dimensions.epistemicRuleBasis.menhVsThanDistinction.thanIsOverlayNot13thPalace, true);
});

test('4. 4-zone catalyst/breaker coexistence without netting, giap flanking & nhi_hop, and 6+1 canonical axes', () => {
    const chart = castChart({ day: 18, month: 4, year: 1984, hour: 1, gender: 1 });
    const res = evaluateDeepStarPalaceInteractions(chart);
    assert.ok(res.chartSummary.coexistingCatalystBreakerPalaces.length > 0);

    for (const pid of res.chartSummary.coexistingCatalystBreakerPalaces) {
        const cb = res.byPalace[pid].dimensions.catalystsAndBreakers;
        assert.equal(cb.hasCatalysts, true);
        assert.equal(cb.hasBreakers, true);
        assert.equal(cb.simultaneousPresence, true);
        assert.equal(cb.coexistenceState, 'BOTH_CATALYSTS_AND_BREAKERS_PRESENT');
        assert.equal(cb.bothSidesPreserved, true);
        assert.equal(cb.netting, false);
        assert.equal(cb.scoring, 'NONE');
        assert.equal(cb.winner, null);
    }

    // Palace hosting Loc Ton must ALWAYS be flanked by Kinh Duong and Da La
    const locTonPalace = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'loc_ton'));
    assert.ok(locTonPalace);
    const ltEntry = res.byPalace[locTonPalace.functionId];
    assert.equal(ltEntry.dimensions.flankingAndNeighbors.flankingPatterns.giapKinhDa, true);

    // Verify nhiHop parity and 6+1 axis linkage
    for (const p of res.palaces) {
        const rel = branchIndexRelations(p.branchId);
        assert.equal(p.dimensions.flankingAndNeighbors.nhiHopPartner.branchId, rel.nhiHop);
        assert.ok(p.dimensions.flankingAndNeighbors.canonicalAxisLinks.length >= 1);
    }
});

test('5. Natal L-10 Tu Hoa consensus vs 6 disputed stems and brightness / Tuan-Triet authority guard', () => {
    // 1984 Giap Ty: unanimous all 4 slots
    const giapChart = castChart({ day: 18, month: 4, year: 1984, hour: 1, gender: 1 });
    const giapRes = evaluateDeepStarPalaceInteractions(giapChart, { focusPalaces: ['menh'] });
    const giapTh = giapRes.byPalace.menh.dimensions.natalTuHoaAndPhuTinh;
    assert.equal(giapTh.natalStemName, 'Giáp');
    assert.equal(giapTh.tuHoaStatus, 'UNANIMOUS_ALL_4_SLOTS');
    assert.equal(giapTh.disputedSlots.length, 0);
    assert.equal(giapTh.nonNatalTuHoaStatus, 'WITHHELD');

    // 1990 Canh Ngo: 2 B3 disputed slots (Canh:hoa_khoa, Canh:hoa_ky) fail closed
    const canhChart = castChart({ day: 15, month: 6, year: 1990, hour: 7, gender: 1 });
    const canhRes = evaluateDeepStarPalaceInteractions(canhChart, { focusPalaces: ['menh'] });
    const canhTh = canhRes.byPalace.menh.dimensions.natalTuHoaAndPhuTinh;
    assert.equal(canhTh.natalStemName, 'Canh');
    assert.equal(canhTh.tuHoaStatus, 'PARTIAL_WITH_DISPUTED_STEM_SLOTS');
    assert.deepEqual(canhTh.disputedSlots.map((d) => d.slotKey), ['Canh:hoa_khoa', 'Canh:hoa_ky']);
    for (const slot of canhTh.l10Slots.filter((s) => s.disputed)) {
        assert.equal(slot.status, 'UNRESOLVED_DISPUTED_STEM');
        assert.equal(slot.carrierStarId, null);
        assert.equal(slot.winner, null);
        assert.ok(slot.candidateCarrierStarIds.length >= 2);
    }

    // Verify FORBIDDEN_BRIGHTNESS_5_STARS authority lock and menh P2BR exclusion
    const allBr5Hits = canhRes.byPalace.menh.dimensions.brightnessAndMarkers.supportingStarBrightness
        .filter((s) => FORBIDDEN_BRIGHTNESS_5_STARS.includes(s.starId));
    for (const s of allBr5Hits) {
        assert.equal(s.inForbiddenBrightness5, true);
        assert.equal(s.brightnessAuthority, 'UNRESOLVED_NON_J2_TABLE_OD_SUPBR_EXT_01');
    }
    for (const mb of canhRes.byPalace.menh.dimensions.brightnessAndMarkers.majorStarBrightness) {
        assert.equal(mb.authorityScopeNote, 'MDC_P2BR_EXCLUDES_MENH_D1_REQUIRED');
    }
});

test('6. Epistemic rule-basis alignment with derivedMajorBasis.js and strict explicit_rule > derived_rule precedence', () => {
    // Find a chart with a derived major cell (e.g. that_sat in tai_bach or thien_dong in quan_loc)
    let targetChart = null;
    let targetPalaceId = null;
    let targetStarId = null;
    for (let day = 1; day <= 28 && !targetChart; day += 1) {
        for (const hour of [1, 5, 9, 13, 17, 21]) {
            const c = castChart({ day, month: 3, year: 1986, hour, gender: 1 });
            for (const [starId, palaceId] of [
                ['that_sat', 'tai_bach'],
                ['thien_luong', 'phuc_duc'],
                ['that_sat', 'dien_trach'],
                ['tham_lang', 'tat_ach'],
                ['thien_luong', 'tat_ach'],
                ['thien_dong', 'quan_loc'],
                ['thien_phu', 'thien_di'],
                ['thien_phu', 'phu_the'],
            ]) {
                const pal = c.palaces.find((p) => p.functionId === palaceId);
                if (pal?.stars.some((s) => s.starId === starId)) {
                    targetChart = c;
                    targetPalaceId = palaceId;
                    targetStarId = starId;
                    break;
                }
            }
            if (targetChart) break;
        }
    }
    assert.ok(targetChart, 'Expected real chart hitting at least one MDC-LEVELC-MAJOR/1 cell');

    const derivedRes = evaluatePalaceDeepInteractions(targetChart, targetPalaceId);
    const mc = derivedRes.dimensions.epistemicRuleBasis.majorStarClassifications.find((m) => m.starId === targetStarId);
    assert.equal(mc.isDerivedMajorCell, true);
    assert.equal(mc.ruleBasis, 'derived_rule');
    assert.equal(mc.derivedDecisionKey, DERIVED_MAJOR_DECISION_KEY);

    // When explicitCellKeys contains this cell, strict explicit_rule > derived_rule precedence must apply
    const overrideRes = evaluatePalaceDeepInteractions(targetChart, targetPalaceId, {
        explicitCellKeys: new Set([`${targetStarId}:${targetPalaceId}`]),
    });
    const mcOverridden = overrideRes.dimensions.epistemicRuleBasis.majorStarClassifications.find((m) => m.starId === targetStarId);
    assert.equal(mcOverridden.ruleBasis, 'explicit_rule');
    assert.equal(mcOverridden.explicitRulePresent, true);
    assert.equal(mcOverridden.classificationSource, 'EXPLICIT_PRECEDENCE_OVERRIDE');
});

test('7. Dimension 9 links 60 Tinh He orbits, SYS_55/Orbit-6, formulas, and optional external lifecycle/system60 payloads', () => {
    // 1984-04-18 h=1 g=1 has Nhat Nguyet Dong Lam formula match and Tu Vi at branch 6 or 12? Let's test both!
    const chart84 = castChart({ day: 18, month: 4, year: 1984, hour: 1, gender: 1 });
    const res84 = evaluateDeepStarPalaceInteractions(chart84, {
        starSystem60: {
            byPalace: {
                menh: { ok: true, systemId: 'SYS_EXT_TEST', shortCode: 'SYS_TEST', regimeDA: { status: 'VERIFIED_CLASSICAL_AXIS_VERSE' }, regimeDB: { status: 'CONTROLLED_DERIVED_STRUCTURAL_READY', applicableVariant: true } },
            },
        },
        formationLifecycles: [
            {
                formationId: 'combo_01',
                definitionId: 'FD-01',
                primaryLifecycleState: 'THANH_CACH_STRUCTURAL',
                anchors: ['menh'],
                branchIds: [chart84.menhPalaceId],
            },
        ],
    });
    assert.ok(res84.chartSummary.totalStructuralFormulaHits >= 1);
    const menhDim9 = res84.byPalace.menh.dimensions.starSystem60AndFormations;
    assert.equal(menhDim9.starSystem60.externalTinhHeLinked, true);
    assert.equal(menhDim9.starSystem60.externalTinhHe.shortCode, 'SYS_TEST');
    assert.equal(menhDim9.evaluatedFormations.externalLifecycleCount, 1);
    assert.ok(menhDim9.evaluatedFormations.starSystem60Link.linkedFormationIds.includes('combo_01'));
    assert.equal(menhDim9.evaluatedFormations.prose, null);

    // Find Orbit 6 (Tu Vi at branch 6) and check SYS_55 vacuum detection
    const orbit6Chart = findChartWithTuViBranch(6);
    const orbit6Res = evaluateDeepStarPalaceInteractions(orbit6Chart);
    const sys55Palace = orbit6Res.palaces.find((p) => p.dimensions.starSystem60AndFormations.starSystem60.isSys55Vacuum);
    assert.ok(sys55Palace, 'Orbit 6 chart must expose SYS_55 vacuum cell');
    assert.equal(sys55Palace.dimensions.starSystem60AndFormations.starSystem60.isOrbit6SelfReflected, true);
    assert.equal(sys55Palace.dimensions.starSystem60AndFormations.starSystem60.orbitId, 'ORBIT_6_TY_HOI');
});

test('8. Fail-closed controls reject calendar uncertainty, unknown/boundary hour, spoofed options, and hostile Proxies/getters', () => {
    const valid = castChart({ day: 18, month: 4, year: 1984, hour: 1, gender: 1 });

    assert.equal(evaluateDeepStarPalaceInteractions({ ...valid, lunarYearUncertain: true }).status, 'UNRESOLVED');
    assert.equal(evaluateDeepStarPalaceInteractions({ ...valid, lunarYearUncertain: true }).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    assert.equal(evaluateDeepStarPalaceInteractions({ ...valid, calendar: { certainty: 'BOUNDARY_UNCERTAIN' } }).reasonCode, 'CALENDAR_BOUNDARY_UNCERTAIN');
    assert.equal(evaluateDeepStarPalaceInteractions({ ...valid, calendarCertainty: 'UNKNOWN' }).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
    assert.equal(evaluateDeepStarPalaceInteractions({ ...valid, hourUnknown: true }).reasonCode, 'HOUR_UNKNOWN');
    assert.equal(evaluateDeepStarPalaceInteractions({ ...valid, input: { ...valid.input, hour: 23 } }).reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');
    assert.equal(evaluateDeepStarPalaceInteractions({ ...valid, input: { ...valid.input, canhGioBoundary: true } }).reasonCode, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');

    assert.equal(evaluateDeepStarPalaceInteractions(new Proxy(valid, {})).status, 'BLOCKED');
    assert.equal(evaluateDeepStarPalaceInteractions(valid, new Proxy({}, {})).status, 'BLOCKED');
    assert.equal(evaluateDeepStarPalaceInteractions(valid, { publication: 'RELEASED' }).reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
    assert.equal(evaluateDeepStarPalaceInteractions(valid, { bypassGates: true }).reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
    assert.equal(evaluateDeepStarPalaceInteractions(valid, { focusPalaces: [] }).reasonCode, 'INVALID_FOCUS_PALACES');
    assert.equal(evaluateDeepStarPalaceInteractions(valid, { focusPalaces: ['fake_palace'] }).reasonCode, 'INVALID_FOCUS_PALACES');
    assert.equal(evaluatePalaceDeepInteractions(valid, 'fake_palace').reasonCode, 'INVALID_PALACE_ID');

    const hostileOpts = {};
    Object.defineProperty(hostileOpts, 'focusPalaces', {
        enumerable: true,
        get() {
            throw new Error('TRAP');
        },
    });
    assert.equal(evaluateDeepStarPalaceInteractions(valid, hostileOpts).reasonCode, 'HOSTILE_OPTIONS_ACCESSOR');
});

test('9. Phase 4 WS-D Derived-Cell Reassessment package parity, exact 8+802 counts, and zero Tan Bien leaks', () => {
    const res = verifyReassessment();
    assert.equal(res.ok, true);
    assert.equal(res.totalReassessedCells, 810);
    assert.deepEqual(res.majorDerivedCounts, {
        [DISPOSITION_PROMOTION_READY]: 0,
        [DISPOSITION_RETAIN_NEW_SOURCE]: 5,
        [DISPOSITION_ENHANCED_QUALIFIERS]: 3,
    });
    assert.deepEqual(res.supportingActiveDerivedCounts, {
        [DISPOSITION_PROMOTION_READY]: 2,
        [DISPOSITION_RETAIN_NEW_SOURCE]: 684,
        [DISPOSITION_ENHANCED_QUALIFIERS]: 116,
    });
    assert.deepEqual(res.combinedCounts, {
        [DISPOSITION_PROMOTION_READY]: 2,
        [DISPOSITION_RETAIN_NEW_SOURCE]: 689,
        [DISPOSITION_ENHANCED_QUALIFIERS]: 119,
    });

    const cliOut = execFileSync(
        process.execPath,
        ['docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/verify.mjs', '--check'],
        { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const parsed = JSON.parse(cliOut);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.packageSha256, res.packageSha256);
});

test('10. Cross-palace anti-repetition gate across 1,236 released readings and derived epistemic hygiene', () => {
    const v3Path = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
    const v3 = JSON.parse(fs.readFileSync(v3Path, 'utf8'));
    const derivedUnitSet = new Set([...MAJOR_LEVELC_DERIVED_UNIT_IDS, ...SUPPORTING_LEVELC_UNIT_IDS]);
    const tokenRx = /\b(?:MDC-[A-Z0-9-]+|OD-[A-Z0-9-]+|GATE-[A-Z0-9-]+|P[23]:[a-z_]+:)/;

    const seenByStarText = new Map();
    const crossPalaceRepeats = [];
    let releasedCount = 0;
    let derivedVerifiedCount = 0;

    for (const c of v3.candidates) {
        if (c.publication !== 'released') continue;
        releasedCount += 1;
        const pc = c.publicContent || {};
        if (pc.starId && pc.palace) {
            const text = (pc.paragraphs || []).join('\n').trim();
            const key = `${pc.starId}::${text}`;
            if (seenByStarText.has(key) && seenByStarText.get(key) !== pc.palace) {
                crossPalaceRepeats.push({ starId: pc.starId, p1: seenByStarText.get(key), p2: pc.palace, candidateId: c.candidateId });
            } else {
                seenByStarText.set(key, pc.palace);
            }
        }
        const uid = unitIdOf(c.candidateId);
        if (derivedUnitSet.has(uid)) {
            derivedVerifiedCount += 1;
            assert.equal(Array.isArray(pc.paragraphs) && pc.paragraphs.length > 0, true, `Empty paragraphs on ${uid}`);
            assert.equal(typeof pc.attributionVi === 'string' && pc.attributionVi.length > 0, true, `Missing attributionVi on ${uid}`);
            assert.equal(typeof pc.sourceDisclosureVi === 'string' && pc.sourceDisclosureVi.length > 0, true, `Missing sourceDisclosureVi on ${uid}`);
            assert.equal(c.provenance?.sourceAuthentication, 'unverified', `Expected unverified sourceAuthentication on ${uid}`);
            const blob = JSON.stringify(pc);
            assert.equal(HAN_RX.test(blob), false, `Han character leaked in derived ${uid}`);
            assert.equal(tokenRx.test(blob), false, `Internal policy token leaked in derived ${uid}`);
        }
    }

    assert.equal(releasedCount, 1236);
    assert.deepEqual(crossPalaceRepeats, []);
    assert.equal(derivedVerifiedCount, 8 + 839);
});

test('11. F6.4-1: vcdMarkerGuard triggers on opposite-palace Tuan/Triet (1971-11-15 h=16) and stays NOT_TRIGGERED on clean VCD (1970-04-15 h=6)', () => {
    const oppTrietChart = castChart({ day: 15, month: 11, year: 1971, hour: 16, gender: 1 });
    const oppRes = evaluatePalaceDeepInteractions(oppTrietChart, 'tu_tuc');
    assert.equal(oppRes.dimensions.oppositeAndVcdMirror.isVcd, true);
    assert.equal(oppRes.dimensions.brightnessAndMarkers.markers.host.hasAnyMarker, false);
    assert.equal(oppRes.dimensions.brightnessAndMarkers.markers.opposite.isTriet, true);
    assert.equal(
        oppRes.dimensions.brightnessAndMarkers.vcdMarkerGuard,
        'D5_MARKER_READING_OPEN_UNRESOLVED_SP01',
        'VCD palace with opposite-palace Triet must trigger vcdMarkerGuard',
    );

    const cleanVcdChart = castChart({ day: 15, month: 4, year: 1970, hour: 6, gender: 1 });
    const cleanRes = evaluatePalaceDeepInteractions(cleanVcdChart, 'tu_tuc');
    assert.equal(cleanRes.dimensions.oppositeAndVcdMirror.isVcd, true);
    assert.equal(cleanRes.dimensions.brightnessAndMarkers.markers.host.hasAnyMarker, false);
    assert.equal(cleanRes.dimensions.brightnessAndMarkers.markers.opposite.isTuan, false);
    assert.equal(cleanRes.dimensions.brightnessAndMarkers.markers.opposite.isTriet, false);
    assert.equal(cleanRes.dimensions.brightnessAndMarkers.vcdMarkerGuard, 'NOT_TRIGGERED');
});

test('12. Security F-06: nested Proxy options and hostile evaluatePalaceDeepInteractions options fail closed without invoking traps', () => {
    const chart = castChart({ day: 15, month: 4, year: 1970, hour: 6, gender: 1 });
    let trapFired = false;
    const throwingHandler = {
        get() { trapFired = true; throw new Error('proxy trap fired'); },
        ownKeys() { trapFired = true; throw new Error('proxy ownKeys fired'); },
        getOwnPropertyDescriptor() { trapFired = true; throw new Error('proxy desc fired'); },
    };

    const proxyFocus = new Proxy(['menh'], throwingHandler);
    const resFocus = evaluateDeepStarPalaceInteractions(chart, { focusPalaces: proxyFocus });
    assert.equal(resFocus.ok, false);
    assert.equal(resFocus.status, 'BLOCKED');
    assert.equal(resFocus.reasonCode, 'INVALID_FOCUS_PALACES');
    assert.equal(trapFired, false);

    const proxyKeysArr = new Proxy(['tu_vi:menh'], throwingHandler);
    const resKeysArr = evaluateDeepStarPalaceInteractions(chart, { explicitCellKeys: proxyKeysArr });
    assert.equal(resKeysArr.ok, false);
    assert.equal(resKeysArr.reasonCode, 'INVALID_EXPLICIT_CELL_KEYS');
    assert.equal(trapFired, false);

    const proxyKeysSet = new Proxy(new Set(['tu_vi:menh']), throwingHandler);
    const resKeysSet = evaluateDeepStarPalaceInteractions(chart, { explicitCellKeys: proxyKeysSet });
    assert.equal(resKeysSet.ok, false);
    assert.equal(resKeysSet.reasonCode, 'INVALID_EXPLICIT_CELL_KEYS');
    assert.equal(trapFired, false);

    const proxyCands = new Proxy([], throwingHandler);
    const resCands = evaluateDeepStarPalaceInteractions(chart, { v3ReleaseCandidates: proxyCands });
    assert.equal(resCands.ok, false);
    assert.equal(resCands.reasonCode, 'INVALID_V3_CANDIDATES');
    assert.equal(trapFired, false);

    const sparseCands = [];
    sparseCands.length = 1;
    sparseCands.extra = {};
    const resSparse = evaluateDeepStarPalaceInteractions(chart, { v3ReleaseCandidates: sparseCands });
    assert.equal(resSparse.ok, false);
    assert.equal(resSparse.reasonCode, 'INVALID_V3_CANDIDATES');

    // evaluatePalaceDeepInteractions must validate options BEFORE spreading
    const proxyOpts = new Proxy({}, throwingHandler);
    const resPalaceProxy = evaluatePalaceDeepInteractions(chart, 'menh', proxyOpts);
    assert.equal(resPalaceProxy.ok, false);
    assert.equal(resPalaceProxy.reasonCode, 'INVALID_OPTIONS');
    assert.equal(trapFired, false);

    let getterFired = false;
    const getterOpts = {};
    Object.defineProperty(getterOpts, 'includeNonPublicFormulas', {
        enumerable: true,
        get() { getterFired = true; return false; },
    });
    const resPalaceGetter = evaluatePalaceDeepInteractions(chart, 'menh', getterOpts);
    assert.equal(resPalaceGetter.ok, false);
    assert.equal(resPalaceGetter.reasonCode, 'HOSTILE_OPTIONS_ACCESSOR');
    assert.equal(getterFired, false);

    const resPalaceNull = evaluatePalaceDeepInteractions(chart, 'menh', null);
    assert.equal(resPalaceNull.ok, false);
    assert.equal(resPalaceNull.reasonCode, 'INVALID_OPTIONS');
});

test('13. P6D-T001 cross-layer boundary parity: Leap-15 hold, malformed lunar BLOCKED, Leap 10/20, hour=23, and BOUNDARY_UNCERTAIN', () => {
    const leap15 = castChart({ day: 5, month: 4, year: 2023, hour: 8, gender: 1 });
    assert.equal(leap15.lunar.isLeapMonth, true);
    assert.equal(leap15.lunar.lunarDay, 15);
    const leap15Res = evaluateDeepStarPalaceInteractions(leap15);
    assert.equal(leap15Res.ok, false);
    assert.equal(leap15Res.status, 'UNRESOLVED');
    assert.equal(leap15Res.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');

    // calendar.leapDay15, lunar.leapMonthDay, and input.isLeapMonth+lunarDay all fail closed
    const base = castChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
    for (const variant of [
        { ...base, lunar: { ...base.lunar, leapMonthDay: 15 } },
        { ...base, calendar: { ...base.calendar, leapDay15: true } },
        { ...base, input: { ...base.input, isLeapMonth: true, lunarDay: 15 } },
        { ...base, input: { ...base.input, leapMonthDay: 15 } },
    ]) {
        const res = evaluateDeepStarPalaceInteractions(variant);
        assert.equal(res.ok, false);
        assert.equal(res.status, 'UNRESOLVED');
        assert.equal(res.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
    }

    // Malformed chart.lunar and bad hour/lunar types must still return BLOCKED / INVALID_CHART_INPUT
    for (const badVariant of [
        { ...base, lunar: null },
        { ...base, lunar: 'bad' },
        { ...base, lunar: 123 },
        { ...base, lunar: { canIndex: 99, chiIndex: 1 } },
        { ...base, lunar: { ...base.lunar, isLeapMonth: 'true' } },
        { ...base, lunar: { ...base.lunar, isLeapMonth: true, lunarDay: '15' } },
        { ...base, lunar: { ...base.lunar, isLeapMonth: true, lunarDay: 0 } },
        { ...base, input: { ...base.input, hour: '23' } },
    ]) {
        const res = evaluateDeepStarPalaceInteractions(badVariant);
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'INVALID_CHART_INPUT');
    }

    // Leap Day 10 and Day 20 evaluate normally
    const leap10 = castChart({ day: 31, month: 3, year: 2023, hour: 8, gender: 1 });
    assert.equal(evaluateDeepStarPalaceInteractions(leap10).ok, true);
    const leap20 = castChart({ day: 10, month: 4, year: 2023, hour: 8, gender: 1 });
    assert.equal(evaluateDeepStarPalaceInteractions(leap20).ok, true);

    // Late-Tý hour=23 fails closed
    const lateTy = castChart({ day: 21, month: 1, year: 2023, hour: 23, gender: 1 });
    const lateTyRes = evaluateDeepStarPalaceInteractions(lateTy);
    assert.equal(lateTyRes.ok, false);
    assert.equal(lateTyRes.status, 'UNRESOLVED');
    assert.equal(lateTyRes.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');

    // BOUNDARY_UNCERTAIN fails closed
    const uncRes = evaluateDeepStarPalaceInteractions({
        ...base,
        calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
    });
    assert.equal(uncRes.ok, false);
    assert.equal(uncRes.status, 'UNRESOLVED');
    assert.equal(uncRes.reasonCode, 'CALENDAR_BOUNDARY_UNCERTAIN');
});
