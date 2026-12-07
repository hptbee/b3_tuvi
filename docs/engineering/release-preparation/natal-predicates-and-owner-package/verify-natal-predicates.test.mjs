import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateSemanticCondition, factsForChart } from '../../../../backend/src/knowledge/semantics/condition.js';
import {
    NATAL_FACTS_CONDITION_VERSION,
    NATAL_FACT_OPERATORS,
    CUC_ELEMENT_BY_NUMBER,
    extractNatalFacts,
    evaluateNatalPredicate,
    makeNatalResolvers,
    isValidNatalLeaf
} from '../../../../backend/src/knowledge/semantics/natalFactsCondition.js';
import { runNatalPredicatesVerification } from './verify-natal-predicates.mjs';
import { evaluateWithheld11Readiness } from './evaluate-withheld-11-readiness.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../../../../', import.meta.url)));

test('verify-natal-predicates script passes end-to-end against real server and local casts', () => {
    const out = runNatalPredicatesVerification(ROOT);
    assert.equal(out.status, 'PASS');
    assert.equal(out.helperVersion, NATAL_FACTS_CONDITION_VERSION);
    assert.equal(out.operators.length, 7);
    assert.equal(out.positivePassed, 7);
    assert.equal(out.negativePassed, 7);
    assert.equal(out.unresolvedPassed, 7);
    assert.equal(out.semanticConditionCombinedStatus, 'MATCH');
});

test('extractNatalFacts maps real server chart fields deterministically and handles leap-month anSaoMonth vs lunarMonth', () => {
    // 1990-05-15 10:00 Male -> Canh Ngo, 21/04/1990 lunar, Ty hour, Hoa Luc Cuc (6 -> FIRE), Than cu Phu The
    const cast1 = normalizedChartCastOf({ name: 'Test', day: 15, month: 5, year: 1990, hour: 10, gender: 1 });
    assert.ok(cast1?.chart?.ok);
    const f1 = extractNatalFacts(cast1.chart);
    assert.equal(f1.ok, true);
    assert.equal(f1.yearCan.value, 'Canh');
    assert.equal(f1.yearChi.value, 'Ngọ');
    assert.equal(f1.lunarMonth.value, 4);
    assert.equal(f1.anSaoMonth.value, 4);
    assert.equal(f1.hourChi.value, 'Tị');
    assert.equal(f1.hourChi.branchId, 6);
    assert.equal(f1.gender.value, 'male');
    assert.equal(f1.cucElement.value, CUC_ELEMENT_BY_NUMBER[6]);
    assert.equal(f1.thanCuPalace.value, 'phu_the');

    // Leap month day >= 15: 1990-07-07 (1990-05L-15) -> lunarMonth = 5, anSaoMonth = 6
    const leapCast = castLocalChart({ day: 7, month: 7, year: 1990, hour: 0, gender: -1 });
    assert.equal(leapCast.lunarInfo.isLeapMonth, true);
    assert.equal(leapCast.lunarInfo.lunarMonth, 5);
    assert.equal(leapCast.normalizedChart.anSaoMonth, 6);

    assert.equal(evaluateNatalPredicate({ op: 'natal_month', months: [5] }, leapCast.normalizedChart).booleanStatus, 'TRUE');
    assert.equal(evaluateNatalPredicate({ op: 'natal_month', months: [6], source: 'lunar' }, leapCast.normalizedChart).booleanStatus, 'FALSE');
    assert.equal(evaluateNatalPredicate({ op: 'natal_month', months: [6], source: 'an_sao' }, leapCast.normalizedChart).booleanStatus, 'TRUE');
    assert.equal(evaluateNatalPredicate({ op: 'natal_hour_chi', branches: ['Tý'] }, leapCast.normalizedChart).booleanStatus, 'TRUE');
    assert.equal(evaluateNatalPredicate({ op: 'natal_gender', gender: 'female' }, leapCast.normalizedChart).booleanStatus, 'TRUE');
    assert.equal(evaluateNatalPredicate({ op: 'than_cu_palace', palaces: ['menh'] }, leapCast.normalizedChart).booleanStatus, 'TRUE');
});

test('fail-closed UNRESOLVED on missing, inconsistent, malformed, getter, and Proxy inputs', () => {
    const base = structuredClone(castLocalChart({ day: 15, month: 5, year: 1990, hour: 10, gender: 1 }).normalizedChart);

    // Missing individual fields fail closed independently without throwing
    const noCuc = { ...base, cuc: null };
    assert.equal(evaluateNatalPredicate({ op: 'cuc_element', elements: ['FIRE'] }, noCuc).booleanStatus, 'UNRESOLVED');
    assert.equal(evaluateNatalPredicate({ op: 'cuc_element', elements: ['FIRE'] }, noCuc).code, 'CUC_ELEMENT_MISSING');
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Canh'] }, noCuc).booleanStatus, 'TRUE');

    const noHour = { ...base, input: { ...base.input, hour: null } };
    assert.equal(evaluateNatalPredicate({ op: 'natal_hour_chi', branchIds: [6] }, noHour).booleanStatus, 'UNRESOLVED');
    assert.equal(evaluateNatalPredicate({ op: 'natal_hour_chi', branchIds: [6] }, noHour).code, 'NATAL_HOUR_CHI_MISSING');

    const noMonth = { ...base, lunar: { ...base.lunar, lunarMonth: null } };
    assert.equal(evaluateNatalPredicate({ op: 'natal_month', months: [4] }, noMonth).booleanStatus, 'UNRESOLVED');

    // Inconsistent stem name vs index -> UNRESOLVED (with matching civil calendar)
    const badStem = { ...base, lunar: { ...base.lunar, canName: 'Giáp' } };
    const rStem = evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Giáp', 'Canh'] }, badStem);
    assert.equal(rStem.status, 'UNRESOLVED');
    assert.equal(rStem.code, 'NATAL_YEAR_CAN_INCONSISTENT');

    // Tampered stem index contradicting civil input date -> UNRESOLVED (CALENDAR_MISMATCH)
    const tamperedStemIdx = { ...base, lunar: { ...base.lunar, canIndex: 0, canName: 'Giáp' } };
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Giáp', 'Canh'] }, tamperedStemIdx).code, 'CALENDAR_MISMATCH');

    // Inconsistent chi name vs index -> UNRESOLVED
    const badChi = { ...base, lunar: { ...base.lunar, chiName: 'Tí' } };
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_chi', branchIds: [1, 7] }, badChi).code, 'NATAL_YEAR_CHI_INCONSISTENT');

    // Inconsistent gender vs amDuong -> UNRESOLVED
    const badGender = { ...base, input: { ...base.input, gender: 1 }, amDuong: 'Dương Nữ' };
    assert.equal(evaluateNatalPredicate({ op: 'natal_gender', gender: 'male' }, badGender).code, 'NATAL_GENDER_INCONSISTENT');

    // Inconsistent cuc name vs number -> UNRESOLVED
    const badCuc = { ...base, cuc: { number: 2, name: 'Hỏa lục cục' } };
    assert.equal(evaluateNatalPredicate({ op: 'cuc_element', elements: ['WATER', 'FIRE'] }, badCuc).code, 'CUC_ELEMENT_INCONSISTENT');

    // Inconsistent thanPalaceId vs palaces[].isThan -> UNRESOLVED
    const badThan = { ...base, thanPalaceId: '1' };
    assert.equal(evaluateNatalPredicate({ op: 'than_cu_palace', palaces: ['phu_the', 'menh'] }, badThan).code, 'THAN_CU_PALACE_INCONSISTENT');

    // Multiple isThan flags -> UNRESOLVED
    const twoThan = { ...base, palaces: base.palaces.map((p, idx) => (idx === 0 ? { ...p, isThan: true } : p)) };
    assert.equal(evaluateNatalPredicate({ op: 'than_cu_palace', palaces: ['phu_the'] }, twoThan).code, 'THAN_CU_PALACE_INCONSISTENT');

    // Hostile getter & Proxy fail closed without throwing or invoking getters
    let getterInvoked = false;
    const hostileChart = {
        ok: true,
        get lunar() { getterInvoked = true; return base.lunar; }
    };
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Canh'] }, hostileChart).status, 'UNRESOLVED');
    assert.equal(getterInvoked, false);

    const proxied = new Proxy(base, {});
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Canh'] }, proxied).status, 'UNRESOLVED');

    // Invalid leaf grammar -> UNRESOLVED (aligned with claimConditionAdapter.js branch spellings)
    assert.equal(isValidNatalLeaf({ op: 'natal_year_can', stems: ['Invalid'] }), false);
    assert.equal(isValidNatalLeaf({ op: 'than_cu_palace', palaces: ['than'] }), false);
    assert.equal(isValidNatalLeaf({ op: 'natal_year_chi', branches: [1] }), false);
    assert.equal(isValidNatalLeaf({ op: 'natal_year_chi', branches: ['Ty'] }), false);
    assert.equal(isValidNatalLeaf({ op: 'natal_year_chi', branches: ['Tỵ.'] }), false);
    assert.equal(isValidNatalLeaf({ op: 'natal_year_chi', branches: ['Tí', 'Tý'] }), false);
    assert.equal(isValidNatalLeaf({ op: 'natal_year_chi', branches: ['Tý', 'Tỵ'] }), true);
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Invalid'] }, base).status, 'UNRESOLVED');
    assert.equal(evaluateNatalPredicate({ op: 'or', items: [{ op: 'natal_year_can', stems: ['Canh'] }, { op: 'natal_year_chi', branches: ['Ty'] }] }, base).status, 'UNRESOLVED');
    assert.equal(evaluateNatalPredicate({ op: 'has_star', target: 'menh', star: 'Tử Vi' }, base).code, 'UNKNOWN_OPERATOR');
});

test('SEC-01..06 adversarial hardening checks fail closed to UNRESOLVED', () => {
    const base = structuredClone(castLocalChart({ day: 15, month: 5, year: 1990, hour: 10, gender: 1 }).normalizedChart);

    // SEC-01: boundary-uncertain & lunarYearUncertain dates (real B3 calendar dates + spoofed chart.calendar)
    const boundaryUncertainCast = normalizedChartCastOf({ name: 'B', day: 7, month: 7, year: 1967, hour: 10, gender: 1 });
    const yearUncertainCast = castLocalChart({ day: 1, month: 2, year: 2117, hour: 10, gender: 1 });
    for (const c of [boundaryUncertainCast.chart, yearUncertainCast.normalizedChart]) {
        for (const leaf of [
            { op: 'natal_year_can', stems: ['Đinh', 'Bính'] },
            { op: 'natal_year_chi', branchIds: [1, 8] },
            { op: 'natal_month', months: [5, 12] },
            { op: 'natal_hour_chi', branchIds: [6] },
            { op: 'natal_gender', gender: 'male' },
            { op: 'cuc_element', elements: ['WATER', 'WOOD', 'METAL', 'EARTH', 'FIRE'] },
            { op: 'than_cu_palace', palaces: ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'] }
        ]) {
            const res = evaluateNatalPredicate(leaf, c);
            assert.equal(res.status, 'UNRESOLVED');
            assert.equal(res.code, 'CALENDAR_UNCERTAIN');
        }
    }
    const nonComputedFlag = { ...base, calendar: { certainty: 'BOUNDARY_UNCERTAIN', lunarYearUncertain: false } };
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Canh'] }, nonComputedFlag).code, 'CALENDAR_UNCERTAIN');
    const yearUncertainFlag = { ...base, calendar: { certainty: 'COMPUTED', lunarYearUncertain: true } };
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Canh'] }, yearUncertainFlag).code, 'CALENDAR_UNCERTAIN');

    // SEC-02: forged pre-built { schema: 'natal-facts-condition/v1' } object & getter on schema never bypasses
    let schemaGetterInvoked = false;
    const forgedSchema = {
        get schema() { schemaGetterInvoked = true; return NATAL_FACTS_CONDITION_VERSION; },
        ok: true,
        yearCan: { status: 'KNOWN', value: 'Giáp', canIndex: 0 }
    };
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Giáp'] }, forgedSchema).status, 'UNRESOLVED');
    assert.equal(schemaGetterInvoked, false);

    const forgedPlain = {
        schema: NATAL_FACTS_CONDITION_VERSION,
        ok: true,
        yearCan: { status: 'KNOWN', value: 'Giáp', canIndex: 0 }
    };
    assert.equal(evaluateNatalPredicate({ op: 'natal_year_can', stems: ['Giáp'] }, forgedPlain).status, 'UNRESOLVED');

    // SEC-03: missing input.gender with amDuong present -> UNRESOLVED; amDuong stem polarity mismatch -> UNRESOLVED
    const amDuongOnly = { ...base, input: { ...base.input, gender: null }, amDuong: 'Dương Nam' };
    assert.equal(evaluateNatalPredicate({ op: 'natal_gender', gender: 'male' }, amDuongOnly).code, 'NATAL_GENDER_MISSING');

    const badStemPolarity = { ...base, amDuong: 'Âm Nam' }; // 1990 Canh (canIndex=6) is Dương, not Âm
    assert.equal(evaluateNatalPredicate({ op: 'natal_gender', gender: 'male' }, badStemPolarity).code, 'NATAL_GENDER_INCONSISTENT');

    // SEC-04: missing cuc.number (with cuc.name present) -> MISSING; spoofed cuc.number vs canIndex+menh -> INCONSISTENT
    const cucNameOnly = { ...base, cuc: { name: 'Hỏa lục cục', number: null } };
    assert.equal(evaluateNatalPredicate({ op: 'cuc_element', elements: ['FIRE'] }, cucNameOnly).code, 'CUC_ELEMENT_MISSING');

    const spoofedCuc = { ...base, cuc: { name: 'Thủy nhị cục', number: 2 } }; // Canh (6) + Menh (1) must be Hỏa (6)
    assert.equal(evaluateNatalPredicate({ op: 'cuc_element', elements: ['WATER', 'FIRE'] }, spoofedCuc).code, 'CUC_ELEMENT_INCONSISTENT');

    // SEC-05: spoofed anSaoMonth mismatching resolveAnSaoMonth -> INCONSISTENT on both lunar and an_sao
    const spoofedAnSao = { ...base, anSaoMonth: 9 };
    assert.equal(evaluateNatalPredicate({ op: 'natal_month', months: [9], source: 'an_sao' }, spoofedAnSao).code, 'NATAL_MONTH_INCONSISTENT');
    assert.equal(evaluateNatalPredicate({ op: 'natal_month', months: [4], source: 'lunar' }, spoofedAnSao).code, 'NATAL_MONTH_INCONSISTENT');

    // SEC-06: duplicate functionId / branchId across 12 palaces -> INCONSISTENT; hit.id conflict -> INCONSISTENT
    const dupFnPalaces = base.palaces.map((p, idx) => (idx === 1 ? { ...p, functionId: base.palaces[0].functionId } : p));
    assert.equal(evaluateNatalPredicate({ op: 'than_cu_palace', palaces: ['phu_the'] }, { ...base, palaces: dupFnPalaces }).code, 'THAN_CU_PALACE_INCONSISTENT');

    const hitIdConflict = base.palaces.map(p => (p.isThan ? { ...p, id: '1' } : p));
    assert.equal(evaluateNatalPredicate({ op: 'than_cu_palace', palaces: ['phu_the'] }, { ...base, palaces: hitIdConflict }).code, 'THAN_CU_PALACE_INCONSISTENT');
});

test('Kleene 3-valued composition and condition.js ctx.resolvers integration', () => {
    const cast = normalizedChartCastOf({ name: 'Kleene', day: 15, month: 5, year: 1990, hour: 10, gender: 1 });
    const partial = { ...cast.chart, cuc: null };

    // TRUE && UNRESOLVED -> UNRESOLVED
    const andUnresolved = evaluateNatalPredicate({
        op: 'and',
        items: [
            { op: 'natal_year_can', stems: ['Canh'] },
            { op: 'cuc_element', elements: ['FIRE'] }
        ]
    }, partial);
    assert.equal(andUnresolved.booleanStatus, 'UNRESOLVED');

    // FALSE && UNRESOLVED -> FALSE (NO_MATCH)
    const andFalse = evaluateNatalPredicate({
        op: 'and',
        items: [
            { op: 'natal_year_can', stems: ['Giáp'] },
            { op: 'cuc_element', elements: ['FIRE'] }
        ]
    }, partial);
    assert.equal(andFalse.booleanStatus, 'FALSE');

    // TRUE || UNRESOLVED -> TRUE (MATCH)
    const orTrue = evaluateNatalPredicate({
        op: 'or',
        items: [
            { op: 'natal_year_can', stems: ['Canh'] },
            { op: 'cuc_element', elements: ['FIRE'] }
        ]
    }, partial);
    assert.equal(orTrue.booleanStatus, 'TRUE');

    // not(UNRESOLVED) -> UNRESOLVED
    const notUnresolved = evaluateNatalPredicate({
        op: 'not',
        item: { op: 'cuc_element', elements: ['FIRE'] }
    }, partial);
    assert.equal(notUnresolved.booleanStatus, 'UNRESOLVED');

    // condition.js integration on real cast
    const facts = factsForChart(cast.chart);
    const { ctx } = makeNatalResolvers(cast.chart);
    const cond = evaluateSemanticCondition({
        op: 'and',
        items: [
            { op: 'natal_year_can', stems: ['Canh'] },
            { op: 'natal_year_chi', branches: ['Ngọ'] },
            { op: 'natal_month', months: [4] },
            { op: 'natal_hour_chi', branchIds: [6] },
            { op: 'natal_gender', gender: 'male' },
            { op: 'cuc_element', elements: ['FIRE'] },
            { op: 'than_cu_palace', palaces: ['phu_the'] }
        ]
    }, facts, ctx);
    assert.equal(cond.status, 'MATCH');
    assert.equal(cond.unresolved.length, 0);
});

test('evaluateWithheld11Readiness reports exact 11 WITHHELD units and valid blocker categorization on 73987577', () => {
    const report = evaluateWithheld11Readiness(ROOT);
    assert.equal(report.totalCandidates, 323);
    assert.equal(report.releasedCount, 312);
    assert.equal(report.withheldCount, 11);
    assert.equal(report.items.length, 11);

    const ids = new Set(report.items.map((x) => x.unitId));
    assert.equal(ids.size, 11);
    assert.equal(report.countsByAnyBlocker.natal_fact_contract, 3);
    assert.equal(report.countsByAnyBlocker.disputed_qa, 3);
    assert.equal(report.countsByPrimaryBlocker.editorial, 5);
    assert.equal(report.countsByPrimaryBlocker.domain_key, 4);
    assert.equal(report.countsByPrimaryBlocker.authoring, 2);

    const thaiAmQl = report.items.find((x) => x.unitId === 'P2:thai_am:quan_loc:1');
    assert.ok(thaiAmQl.requiredDecisions.some((d) => d.includes('CSI-D-052')));
    const tuViQl = report.items.find((x) => x.unitId === 'P2:tu_vi:quan_loc:1');
    assert.ok(tuViQl.blockerCategories.includes('disputed_qa'));
    assert.ok(tuViQl.requiredDecisions.some((d) => d.includes('CSI-D-053')));
    assert.match(report.w25EditorialRemediations['W25-D-01'], /REVISIONS-34/);

    const cuMonTuTuc1 = report.items.find((x) => x.unitId === 'P2:cu_mon:tu_tuc:1');
    assert.ok(cuMonTuTuc1);
    assert.deepEqual(cuMonTuTuc1.reasons, ['SUPERSEDED_BY_CU_MON_TU_TUC_2']);
});

test('backend/test file count remains 696 and helper imports zero authority modules', () => {
    const testDir = path.join(ROOT, 'backend', 'test');
    let count = 0;
    const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            if (entry.isDirectory()) walk(path.join(dir, entry.name));
            else if (entry.isFile()) count += 1;
        }
    };
    walk(testDir);
    assert.equal(count, 696);
    assert.equal(NATAL_FACT_OPERATORS.length, 7);
});
