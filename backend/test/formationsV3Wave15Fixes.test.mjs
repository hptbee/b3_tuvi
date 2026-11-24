import test from 'node:test';
import assert from 'node:assert/strict';
import tuviRing from '../src/data/tuviRing.json' with { type: 'json' };
import phuRing from '../src/data/phuRing.json' with { type: 'json' };
import { getPalaceByFunction } from '../src/engine/chartQuery.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormationTree } from '../src/knowledge/semantics/formationsV3/leaves.js';
import { evaluateFormation } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import { validateFormationDefinition } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { loadFormationSources } from '../src/knowledge/semantics/formationsV3/sources.js';
import { TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import {
    ROOT,
    ENGINE,
    prepEngine,
    prepSynthetic,
    syntheticDefinition,
    completeEvidence
} from './fixtures/formationsV3Charts.mjs';

const TRUSTED_SOURCES = loadFormationSources(ROOT, TRUSTED_FORMATION_DEFINITIONS);

const wrap12 = n => ((n - 1) % 12 + 12) % 12 + 1;
const mod12 = n => ((n % 12) + 12) % 12;

test('A1-FV3-01: chartFacts.factConflicts and getPalaceByFunction enforce unique isThan and thanPalaceId agreement', () => {
    const base = prepEngine(1988, 6, 7, 1);
    assert.equal(base.prepared.valid, true);
    const validThan = getPalaceByFunction(base.chart, 'than');
    assert.ok(validThan);
    assert.equal(validThan.isThan, true);
    assert.equal(validThan.id, base.chart.thanPalaceId);

    // 1. Two palaces marked isThan === true -> fail closed on both chartQuery and prepareFormationChart
    const dualThan = structuredClone(base.chart);
    dualThan.palaces[0].isThan = true;
    dualThan.palaces[6].isThan = true;
    assert.equal(getPalaceByFunction(dualThan, 'than'), null);
    const prepDual = prepareFormationChart({ chart: dualThan, provenance: ENGINE });
    assert.equal(prepDual.valid, false);
    assert.ok(prepDual.errors.some(e => e.code === 'FACT_CONFLICT' && e.path.endsWith('.isThan')));

    const thanDef = syntheticDefinition({
        definitionId: 'SX-W15-THAN',
        anchors: ['than'],
        condition: { op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] }
    });
    const resDual = evaluateFormation('SX-W15-THAN', prepDual.handle, {
        definitions: [thanDef],
        sources: completeEvidence(['SX-W15-THAN'])
    });
    assert.equal(resDual.status, 'NOT_EVALUABLE');
    assert.deepEqual(resDual.reasonCodes, ['FACT_CONFLICT']);

    // 2. Zero palaces marked isThan === true on ENGINE_CAST -> fail closed (FACT_CONFLICT when thanPalaceId disagrees, INCOMPLETE_ENGINE_CAST when thanPalaceId is null)
    const noThan = structuredClone(base.chart);
    for (const p of noThan.palaces) p.isThan = false;
    assert.equal(getPalaceByFunction(noThan, 'than'), null);
    const prepNoThan = prepareFormationChart({ chart: noThan, provenance: ENGINE });
    assert.equal(prepNoThan.valid, false);
    assert.ok(prepNoThan.errors.some(e => e.code === 'FACT_CONFLICT' && e.path === '$.thanPalaceId'));

    const noThanNullId = structuredClone(noThan);
    noThanNullId.thanPalaceId = null;
    assert.equal(getPalaceByFunction(noThanNullId, 'than'), null);
    const prepNoThanNullId = prepareFormationChart({ chart: noThanNullId, provenance: ENGINE });
    assert.equal(prepNoThanNullId.valid, false);
    assert.ok(prepNoThanNullId.errors.some(e => e.code === 'INCOMPLETE_ENGINE_CAST' && e.path === '$.palaces.than'));

    // 3. Mismatched chart.thanPalaceId vs unique isThan === true palace -> fail closed
    const badThanId = structuredClone(base.chart);
    const realThanBranch = badThanId.palaces.find(p => p.isThan === true).branchId;
    badThanId.thanPalaceId = String(wrap12(realThanBranch + 1));
    assert.equal(getPalaceByFunction(badThanId, 'than'), null);
    const prepBadId = prepareFormationChart({ chart: badThanId, provenance: ENGINE });
    assert.equal(prepBadId.valid, false);
    assert.ok(prepBadId.errors.some(e => e.code === 'FACT_CONFLICT' && e.path === '$.thanPalaceId'));

    // 4. Non-boolean truthy isThan (isThan: 1) -> fail closed
    const nonBoolThan = structuredClone(base.chart);
    nonBoolThan.palaces.forEach(p => { p.isThan = false; });
    nonBoolThan.palaces[0].isThan = 1;
    assert.equal(getPalaceByFunction(nonBoolThan, 'than'), null);
    const prepNonBool = prepareFormationChart({ chart: nonBoolThan, provenance: ENGINE });
    assert.equal(prepNonBool.valid, false);
    assert.ok(prepNonBool.errors.some(e => e.code === 'FACT_CONFLICT'));

    // 5. SYNTHETIC_PARTIAL without than stays valid (backward-compatible), yet target:'than' evaluates UNRESOLVED
    const synthNoThan = prepSynthetic({ menh: 3, stars: { 3: { major: ['Tử Vi (M)'] } } });
    assert.equal(synthNoThan.prepared.valid, true);
    assert.equal(getPalaceByFunction(synthNoThan.chart, 'than'), null);
    const resSynthThan = evaluateFormation('SX-W15-THAN', synthNoThan.prepared.handle, {
        definitions: [thanDef],
        sources: completeEvidence(['SX-W15-THAN'])
    });
    assert.equal(resSynthThan.status, 'UNRESOLVED');
    assert.ok(resSynthThan.reasonCodes.includes('FUNCTION_PALACE_UNKNOWN'));

    // 6. SYNTHETIC_PARTIAL with duplicate isThan or mismatched thanPalaceId still fails closed
    const synthDupThan = structuredClone(synthNoThan.chart);
    synthDupThan.palaces[0].isThan = true;
    synthDupThan.palaces[6].isThan = true;
    assert.equal(prepareFormationChart({ chart: synthDupThan, provenance: synthNoThan.provenance }).valid, false);
    const synthBadId = structuredClone(synthNoThan.chart);
    synthBadId.thanPalaceId = '3';
    assert.equal(prepareFormationChart({ chart: synthBadId, provenance: synthNoThan.provenance }).valid, false);
});

test('A1-FV3-02: evaluateFormationTree and evaluateFormation do not leak matchedFacts from negated or failed branches', () => {
    const menhDan = prepSynthetic({ menh: 3, stars: { 3: { major: ['Tử Vi (M)'] } } });
    const chartData = { chart: menhDan.chart, known: () => true, markersKnown: true };

    // 1. Exact Wave-14 reproduction: or(not(branch(menh, Dần)), branch(menh, Dần)) on Mệnh = Dần
    const reproTree = {
        op: 'or',
        items: [
            { op: 'not', item: { op: 'branch', target: 'menh', branches: ['Dần'] } },
            { op: 'branch', target: 'menh', branches: ['Dần'] }
        ]
    };
    const treeOut = evaluateFormationTree(reproTree, chartData);
    assert.equal(treeOut.status, 'MATCH');
    assert.deepEqual(treeOut.matched, [{ leafPath: '$.items[1]', palaceId: '3', branchId: 3 }]);

    const reproDef = syntheticDefinition({ definitionId: 'SX-W15-REPRO', condition: reproTree });
    const evalOut = evaluateFormation('SX-W15-REPRO', menhDan.prepared.handle, {
        definitions: [reproDef],
        sources: completeEvidence(['SX-W15-REPRO'])
    });
    assert.equal(evalOut.status, 'APPLIES');
    assert.deepEqual(evalOut.matchedFacts, [{ leafPath: 'R/condition$.items[1]', palaceId: '3', branchId: 3 }]);

    // 2. Direct negation: not(branch(menh, Dần)) -> NO_MATCH with empty matchedFacts
    const negTree = { op: 'not', item: { op: 'branch', target: 'menh', branches: ['Dần'] } };
    const negOut = evaluateFormationTree(negTree, chartData);
    assert.equal(negOut.status, 'NO_MATCH');
    assert.deepEqual(negOut.matched, []);
    const negDef = syntheticDefinition({ definitionId: 'SX-W15-NEG', condition: negTree });
    const negEval = evaluateFormation('SX-W15-NEG', menhDan.prepared.handle, {
        definitions: [negDef],
        sources: completeEvidence(['SX-W15-NEG'])
    });
    assert.equal(negEval.status, 'DOES_NOT_APPLY');
    assert.deepEqual(negEval.matchedFacts, []);

    // 3. Satisfied negation: not(branch(menh, Tý)) -> MATCH with matched: [] and anchors.matched: ['menh']
    const posNegTree = { op: 'not', item: { op: 'branch', target: 'menh', branches: ['Tý'] } };
    const posNegOut = evaluateFormationTree(posNegTree, chartData);
    assert.equal(posNegOut.status, 'MATCH');
    assert.deepEqual(posNegOut.matched, []);
    assert.deepEqual(posNegOut.anchors.matched, ['menh']);

    // 4. Failed conjunctive arm inside matching disjunction: or(and(Dần, Sửu), Dần) -> only $.items[1] in matchedFacts
    const failedAndInOr = {
        op: 'or',
        items: [
            {
                op: 'and',
                items: [
                    { op: 'branch', target: 'menh', branches: ['Dần'] },
                    { op: 'branch', target: 'menh', branches: ['Sửu'] }
                ]
            },
            { op: 'branch', target: 'menh', branches: ['Dần'] }
        ]
    };
    const failedAndOut = evaluateFormationTree(failedAndInOr, chartData);
    assert.equal(failedAndOut.status, 'MATCH');
    assert.deepEqual(failedAndOut.matched, [{ leafPath: '$.items[1]', palaceId: '3', branchId: 3 }]);

    // 5. UNRESOLVED and keeps matched M-child while dropping failed/unresolved children; UNRESOLVED or drops N-child
    const unresolvedAnd = {
        op: 'and',
        items: [
            { op: 'branch', target: 'menh', branches: ['Dần'] },
            { op: 'marker', markers: ['tuan'], scope: 'target', target: 'menh' }
        ]
    };
    const uAndOut = evaluateFormationTree(unresolvedAnd, chartData);
    assert.equal(uAndOut.status, 'UNRESOLVED');
    assert.deepEqual(uAndOut.matched, [{ leafPath: '$.items[0]', palaceId: '3', branchId: 3 }]);

    const unresolvedOr = {
        op: 'or',
        items: [
            {
                op: 'and',
                items: [
                    { op: 'branch', target: 'menh', branches: ['Dần'] },
                    { op: 'branch', target: 'menh', branches: ['Sửu'] }
                ]
            },
            { op: 'marker', markers: ['tuan'], scope: 'target', target: 'menh' }
        ]
    };
    const uOrOut = evaluateFormationTree(unresolvedOr, chartData);
    assert.equal(uOrOut.status, 'UNRESOLVED');
    assert.deepEqual(uOrOut.matched, []);
});

test('A1-FV3-03: catalogV2 classical literal encodings remain pinned with exact mathematical 0/518,400 and Sửu/Mùi dispositions', () => {
    // All 6 conflict variants remain valid, CONFLICT-pinned, and UNRESOLVED with open conflictHold
    for (const id of ['FD-V05A', 'FD-V05B', 'FD-V12B', 'FD-V38A', 'FD-V38B', 'FD-V48A', 'FD-V48B']) {
        const def = FORMATION_CONFLICT_VARIANTS_V1.find(d => d.definitionId === id);
        assert.ok(def, `missing ${id}`);
        assert.equal(def.conflictHold.decided, false, id);
        assert.equal(validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS }).valid, true, id);
        assert.equal(TRUSTED_SOURCES.get(id).state, 'CONFLICT', id);
    }

    // Mathematical proof 1 (FD-V05A/B & FD-V38A Sửu disjunct): Sun@Tý forces Moon@Dần (≠ Hợi) across all 12 Tử Vi orbits
    const sunOffset = tuviRing.indexOf('Thái Dương');
    const liemOffset = tuviRing.indexOf('Liêm Trinh');
    const moonOffset = phuRing.indexOf('Thái Âm');
    const tuongOffset = phuRing.indexOf('Thiên Tướng');

    let suuTyHoiHits = 0;
    let tuongLiemFlankHits = 0;
    for (let tv = 1; tv <= 12; tv += 1) {
        const phu = mod12(4 - (tv - 1)) + 1; // mirror rule across Dần(3)-Thân(9): (tv-1) + (phu-1) ≡ 4 (mod 12)
        const sun = mod12((tv - 1) - sunOffset) + 1;
        const moon = mod12((phu - 1) + moonOffset) + 1;
        assert.equal(mod12((sun - 1) + (moon - 1)), 2, `Sun+Moon invariant on tv=${tv}`);
        if (sun === 1 && moon === 12) suuTyHoiHits += 1;

        const liem = mod12((tv - 1) - liemOffset) + 1;
        const tuong = mod12((phu - 1) + tuongOffset) + 1;
        if (liem === wrap12(tuong - 1) || liem === wrap12(tuong + 1)) tuongLiemFlankHits += 1;
    }
    assert.equal(suuTyHoiHits, 0);
    assert.equal(tuongLiemFlankHits, 0);

    // Mathematical proof 2 (FD-V48A/B Quốc Ấn alternative): Kình (loc+1) and Quốc Ấn (loc-4) always differ by +5 mod 12
    let quocAnKinhFlankHits = 0;
    for (let loc = 1; loc <= 12; loc += 1) {
        const kinh = wrap12(loc + 1);
        const quocAn = wrap12(loc - 4);
        if (kinh === wrap12(quocAn - 1) || kinh === wrap12(quocAn + 1)) quocAnKinhFlankHits += 1;
    }
    assert.equal(quocAnKinhFlankHits, 0);

    // Reachable disjuncts & pinned REVIEW_B behavior on synthetic witnesses (all remain top-level UNRESOLVED)
    // FD-V05A/B Mùi disjunct matches when Mệnh=Mùi, Sun=Mão, Moon=Hợi
    const v05MuiChart = prepSynthetic({ menh: 8, stars: { 4: { major: ['Thái Dương'] }, 12: { major: ['Thái Âm'] } } });
    for (const id of ['FD-V05A', 'FD-V05B']) {
        const r = evaluateFormation(id, v05MuiChart.prepared.handle, { sources: TRUSTED_SOURCES });
        assert.equal(r.readings[0].condition.status, 'MATCH');
        assert.equal(r.status, 'UNRESOLVED');
    }

    // FD-V12B preserves pinned REVIEW_B conjunctive branch_suu_mui + branch_suu (MATCH on Sửu, NO_MATCH on Mùi)
    const v12Suu = prepSynthetic({ menh: 2, stars: { 2: { major: ['Tham Lang', 'Vũ Khúc'] } } });
    const v12Mui = prepSynthetic({ menh: 8, stars: { 8: { major: ['Tham Lang', 'Vũ Khúc'] } } });
    assert.equal(evaluateFormation('FD-V12B', v12Suu.prepared.handle, { sources: TRUSTED_SOURCES }).readings[0].condition.status, 'MATCH');
    assert.equal(evaluateFormation('FD-V12B', v12Mui.prepared.handle, { sources: TRUSTED_SOURCES }).readings[0].condition.status, 'NO_MATCH');
    assert.equal(evaluateFormation('FD-V12A', v12Mui.prepared.handle, { sources: TRUSTED_SOURCES }).readings[0].condition.status, 'MATCH');

    // FD-V38B matches Mệnh=Sửu with Sun+Moon opposite at Mùi while FD-V38A fails on its literal Sửu+Tý+Hợi disjunct
    const v38Suu = prepSynthetic({ menh: 2, stars: { 8: { major: ['Thái Dương', 'Thái Âm'] } } });
    assert.equal(evaluateFormation('FD-V38A', v38Suu.prepared.handle, { sources: TRUSTED_SOURCES }).readings[0].condition.status, 'NO_MATCH');
    assert.equal(evaluateFormation('FD-V38B', v38Suu.prepared.handle, { sources: TRUSTED_SOURCES }).readings[0].condition.status, 'MATCH');
});
