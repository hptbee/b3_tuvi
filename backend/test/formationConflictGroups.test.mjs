import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    CONFLICT_CLASSIFICATIONS,
    EXPECTED_NINE_CONFLICT_GROUPS,
    V3_EXT_ONLY_LEAF_OPS,
    auditNineCatalogV2Conflicts,
    detectUnreachableFormationPredicates,
    verifyCatalogPromotionGate
} from '../private/formationParity/conflictGroupVerifier.js';
import { FORMATION_DEFINITIONS_V1 } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { FORMATION_DEFINITIONS_CATALOG_V1, TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1, FORMATION_CAPTURES_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import { engineChart, prepEngine, prepSynthetic, ROOT } from './fixtures/formationsV3Charts.mjs';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const MODULE_FILE = join(BACKEND_DIR, 'private', 'formationParity', 'conflictGroupVerifier.js');

const astV3ExtSpecs = JSON.parse(
    readFileSync(
        resolve(ROOT, 'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json'),
        'utf8'
    )
);
const chartWitnesses = JSON.parse(
    readFileSync(
        resolve(ROOT, 'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-chart-witnesses.json'),
        'utf8'
    )
);

const WITNESS_BY_ID = new Map(chartWitnesses.uniqueRealCharts.map((c) => [c.chartWitnessId, c]));

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
    'score', 'scores', 'weight', 'weights', 'weighting', 'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios', 'pct', 'percent',
    'percentage', 'percentages', 'point', 'points', 'prob', 'probability',
    'confidence', 'strength', 'netPolarity', 'fortune', 'meaning', 'prose', 'advice'
]);

function walkFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
        if (name === 'node_modules' || name === '.git') return [];
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walkFiles(full) : [full];
    });
}

function assertDeepFrozenAndEvaluativeFree(value, seen = new WeakSet(), at = '$') {
    if (value === null || typeof value !== 'object') return;
    assert.equal(Object.isFrozen(value), true, `Expected frozen object at ${at}`);
    if (seen.has(value)) return;
    seen.add(value);
    for (const [k, v] of Object.entries(value)) {
        assert.equal(FORBIDDEN_EVALUATIVE_KEYS.has(k), false, `Forbidden evaluative key ${k} at ${at}.${k}`);
        assertDeepFrozenAndEvaluativeFree(v, seen, `${at}.${k}`);
    }
}

function castWitness(cwId) {
    const cw = WITNESS_BY_ID.get(cwId);
    assert.ok(cw, `Missing witness ${cwId}`);
    return prepEngine(cw.year, cw.month, cw.hour, cw.gender, cw.day);
}

function groupFromAudit(audit, comboId) {
    const grp = audit.groups.find((g) => g.conflictGroup === comboId);
    assert.ok(grp, `Missing conflict group ${comboId}`);
    return grp;
}

function variantById(list, definitionId) {
    const found = list.find((v) => v.definitionId === definitionId);
    assert.ok(found, `Missing variant ${definitionId}`);
    return found;
}

test('private module isolation, purity, LF line endings, and frozen exported constants', () => {
    const publicFiles = [
        ...walkFiles(join(BACKEND_DIR, 'src')),
        ...walkFiles(join(ROOT, 'frontend', 'src'))
    ];
    assert.ok(publicFiles.length > 100);
    // Defensive blocklist entry `'formationParity',` in structuralSynthesisRoutes.js FORBIDDEN_PUBLIC_LEAK_KEYS is permitted; conflictGroupVerifier stays strictly 0 hits.
    const synthRoute = join(BACKEND_DIR, 'src', 'routes', 'structuralSynthesisRoutes.js');
    const leaks = publicFiles.filter((f) => {
        const lines = readFileSync(f, 'utf8').split('\n');
        if (lines.some((l) => l.includes('conflictGroupVerifier'))) return true;
        const fpHits = lines.filter((l) => l.includes('formationParity'));
        if (!fpHits.length) return false;
        return f !== synthRoute || !fpHits.every((l) => /^\s*'formationParity',?\s*$/.test(l));
    });
    assert.deepEqual(leaks, []);

    for (const targetFile of [MODULE_FILE, fileURLToPath(import.meta.url)]) {
        const fileSrc = readFileSync(targetFile, 'utf8');
        assert.equal(fileSrc.includes('\r\n'), false, `CRLF forbidden in ${targetFile}`);
        for (const [idx, line] of fileSrc.split('\n').entries()) {
            assert.equal(/\s+$/.test(line), false, `Trailing whitespace at ${targetFile}:${idx + 1}`);
        }
    }
    const moduleSrc = readFileSync(MODULE_FILE, 'utf8');

    const bannedPatterns = [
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
        /from\s+['"](node:)?(http|https|net|child_process)['"]/,
        /writeFileSync|appendFileSync|rmSync|unlinkSync|mkdirSync/,
        /nihai|tianji-ziwei|lib\/classics\/data|ni_quote|9789888317127/
    ];
    for (const pattern of bannedPatterns) {
        assert.equal(pattern.test(moduleSrc), false, `Module matched banned pattern ${pattern}`);
    }

    assertDeepFrozenAndEvaluativeFree(CONFLICT_CLASSIFICATIONS);
    assertDeepFrozenAndEvaluativeFree(EXPECTED_NINE_CONFLICT_GROUPS);
    assertDeepFrozenAndEvaluativeFree(V3_EXT_ONLY_LEAF_OPS);
    assert.equal(EXPECTED_NINE_CONFLICT_GROUPS.length, 9);
    assert.equal(V3_EXT_ONLY_LEAF_OPS.length, 9);
});

test('auditNineCatalogV2Conflicts: default audit inspects all 9 groups, 18 live variants, 18 prepared replacements, provenance, and classifications', () => {
    const audit = auditNineCatalogV2Conflicts();
    assertDeepFrozenAndEvaluativeFree(audit);

    assert.equal(audit.publication, 'WITHHELD');
    assert.equal(audit.interpretationAllowed, false);
    assert.equal(audit.conflictGroupCount, 9);
    assert.equal(audit.liveVariantCount, 18);
    assert.equal(audit.preparedReplacementCount, 18);
    assert.equal(audit.allLiveHoldOpen, true);
    assert.equal(audit.allPreparedHoldOpen, true);
    assert.equal(audit.allLiveSchemaValid, true);
    assert.equal(audit.allPreparedSchemaValid, true);
    assert.equal(audit.allProvenanceVerified, true);
    assert.equal(audit.chartInputMode, 'DEFAULT_WITNESS_CW01');
    assert.equal(audit.chartValid, true);
    assert.equal(audit.chartStatus, 'EVALUATED');
    assert.equal(audit.allLiveUnresolved, true);
    assert.equal(audit.allPreparedUnresolved, true);
    assert.equal(audit.autoResolvedCount, 0);

    assert.deepEqual(
        audit.classificationSummary.byPrimaryClass[CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT],
        ['combo_05', 'combo_38', 'combo_48']
    );
    assert.deepEqual(
        audit.classificationSummary.byPrimaryClass[CONFLICT_CLASSIFICATIONS.ACCIDENTAL_ENCODING_ASYMMETRY],
        ['combo_12']
    );
    assert.deepEqual(
        audit.classificationSummary.byPrimaryClass[CONFLICT_CLASSIFICATIONS.REDUNDANT_BLOCKED_BRIGHTNESS_GATE],
        ['combo_55']
    );
    assert.deepEqual(
        audit.classificationSummary.byPrimaryClass[CONFLICT_CLASSIFICATIONS.META_COMPARISON_VERDICT_ONLY],
        ['combo_07', 'combo_11']
    );
    assert.deepEqual(
        audit.classificationSummary.byPrimaryClass[CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT],
        ['combo_26', 'combo_34']
    );
    assert.ok(
        ['combo_07', 'combo_11', 'combo_26', 'combo_34'].every((id) =>
            audit.classificationSummary.byTag[CONFLICT_CLASSIFICATIONS.GENUINE_SOURCE_OR_CONTRACT_SPLIT].includes(id)
        )
    );

    for (const grp of audit.groups) {
        assert.equal(grp.publication, 'WITHHELD');
        assert.equal(grp.interpretationAllowed, false);
        assert.equal(grp.allGroupHoldOpen, true);
        assert.equal(grp.allGroupUnresolved, true);
        assert.equal(grp.provenance.researchId, grp.conflictGroup);
        assert.equal(typeof grp.provenance.locator, 'string');
        assert.match(grp.provenance.passageDigest, /^[0-9a-f]{64}$/);
        assert.match(grp.provenance.decisionFile, /^docs\/knowledge\/decisions\/.+\.json$/);
        assert.equal(grp.provenance.decisionStatus, 'CONFLICT');
        assert.equal(grp.provenance.digestVerified, true);
        assert.equal(grp.provenance.reviewRefs.length, 2);

        assert.equal(grp.liveVariants.length, 2);
        assert.deepEqual(grp.liveVariants.map((v) => v.reviewer), ['REVIEW_A', 'REVIEW_B']);
        for (const lv of grp.liveVariants) {
            assert.equal(lv.conflictHold.decided, false);
            assert.equal(lv.evidenceState, 'CONFLICT');
            assert.equal(lv.evaluation.status, 'UNRESOLVED');
            assert.equal(lv.evaluation.hasVariantConflictOpenCode, true);
            assert.ok(lv.evaluation.reasonCodes.includes(`VARIANT_CONFLICT_OPEN:${grp.conflictGroup}`));
            assert.equal(lv.evaluation.interpretationAllowed, false);
        }

        assert.equal(grp.preparedReplacements.length, 2);
        for (const pr of grp.preparedReplacements) {
            assert.equal(pr.conflictHold.decided, false);
            assert.equal(pr.promotedToCatalog, false);
            assert.equal(pr.schemaValid, true);
            assert.equal(pr.evaluation.status, 'UNRESOLVED');
            assert.equal(pr.evaluation.statusUnderCompleteEvidenceProbe, 'UNRESOLVED');
            assert.equal(pr.evaluation.hasVariantConflictOpenCode, true);
            assert.equal(pr.evaluation.conflictOpenUnderCompleteEvidenceProbe, true);
            assert.equal(pr.evaluation.interpretationAllowed, false);
        }
    }
});

test('auditNineCatalogV2Conflicts on combo_05: W1 Sửu+Tỵ+Dậu (CW-02) vs Tân Biên Mùi+Mão+Hợi (CW-35) stay UNRESOLVED with VARIANT_CONFLICT_OPEN', () => {
    const cw02 = castWitness('CW-02');
    const auditSuu = auditNineCatalogV2Conflicts(cw02.chart);
    assertDeepFrozenAndEvaluativeFree(auditSuu);
    assert.equal(auditSuu.chartInputMode, 'CALLER_CHART');
    assert.equal(auditSuu.allLiveUnresolved, true);
    assert.equal(auditSuu.allPreparedUnresolved, true);

    const g05Suu = groupFromAudit(auditSuu, 'combo_05');
    assert.equal(g05Suu.impossibleDisjunctReachableStates, 0);
    assert.deepEqual(variantById(g05Suu.liveVariants, 'FD-V05A').evaluation.readingConditionStatuses, ['NO_MATCH']);
    assert.deepEqual(variantById(g05Suu.liveVariants, 'FD-V05B').evaluation.readingConditionStatuses, ['NO_MATCH']);
    const w1Suu = variantById(g05Suu.preparedReplacements, 'FD-V05-CLEAN-W1');
    const muiOnSuu = variantById(g05Suu.preparedReplacements, 'FD-V05-CLEAN-MUI-D2');
    assert.deepEqual(w1Suu.evaluation.readingConditionStatuses, ['MATCH']);
    assert.equal(w1Suu.evaluation.heldStructuralStatusUnderCompleteEvidenceProbe, 'UNRESOLVED');
    assert.ok(w1Suu.evaluation.reasonCodes.includes('QUALIFIER_UNRESOLVED'));
    assert.equal(w1Suu.evaluation.status, 'UNRESOLVED');
    assert.equal(w1Suu.evaluation.statusUnderCompleteEvidenceProbe, 'UNRESOLVED');
    assert.deepEqual(muiOnSuu.evaluation.readingConditionStatuses, ['NO_MATCH']);

    const cw35 = castWitness('CW-35');
    const auditMui = auditNineCatalogV2Conflicts(cw35.prepared.handle);
    const g05Mui = groupFromAudit(auditMui, 'combo_05');
    assert.deepEqual(variantById(g05Mui.liveVariants, 'FD-V05A').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g05Mui.liveVariants, 'FD-V05B').evaluation.readingConditionStatuses, ['MATCH']);
    assert.equal(variantById(g05Mui.liveVariants, 'FD-V05A').evaluation.status, 'UNRESOLVED');
    assert.deepEqual(variantById(g05Mui.preparedReplacements, 'FD-V05-CLEAN-MUI-D2').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g05Mui.preparedReplacements, 'FD-V05-CLEAN-W1').evaluation.readingConditionStatuses, ['NO_MATCH']);
    assert.equal(variantById(g05Mui.preparedReplacements, 'FD-V05-CLEAN-MUI-D2').evaluation.status, 'UNRESOLVED');
});

test('auditNineCatalogV2Conflicts on combo_12: Sửu (CW-08) vs Mùi (CW-81) exposes FD-V12B conjunctive bug while keeping all variants UNRESOLVED', () => {
    const auditSuu = auditNineCatalogV2Conflicts(castWitness('CW-08').prepared.handle);
    const g12Suu = groupFromAudit(auditSuu, 'combo_12');
    assert.equal(g12Suu.conflictClass, CONFLICT_CLASSIFICATIONS.ACCIDENTAL_ENCODING_ASYMMETRY);
    assert.deepEqual(variantById(g12Suu.liveVariants, 'FD-V12A').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g12Suu.liveVariants, 'FD-V12B').evaluation.readingConditionStatuses, ['MATCH']);
    const clean12Suu = variantById(g12Suu.preparedReplacements, 'FD-V12-CLEAN-SUU-MUI');
    assert.deepEqual(clean12Suu.evaluation.readingConditionStatuses, ['MATCH']);
    assert.equal(clean12Suu.evaluation.heldStructuralStatusUnderCompleteEvidenceProbe, 'APPLIES');
    assert.equal(clean12Suu.evaluation.statusUnderCompleteEvidenceProbe, 'UNRESOLVED');
    assert.deepEqual(variantById(g12Suu.preparedReplacements, 'FD-V12-CLEAN-TUMO-SHOUZHAO').evaluation.readingConditionStatuses, ['MATCH']);

    const auditMui = auditNineCatalogV2Conflicts(castWitness('CW-81').chart);
    const g12Mui = groupFromAudit(auditMui, 'combo_12');
    assert.deepEqual(variantById(g12Mui.liveVariants, 'FD-V12A').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g12Mui.liveVariants, 'FD-V12B').evaluation.readingConditionStatuses, ['NO_MATCH']);
    assert.deepEqual(variantById(g12Mui.preparedReplacements, 'FD-V12-CLEAN-SUU-MUI').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g12Mui.preparedReplacements, 'FD-V12-CLEAN-TUMO-SHOUZHAO').evaluation.readingConditionStatuses, ['MATCH']);
    for (const v of [...g12Mui.liveVariants, ...g12Mui.preparedReplacements]) {
        assert.equal(v.evaluation.status, 'UNRESOLVED');
        assert.equal(v.evaluation.hasVariantConflictOpenCode, true);
    }
});

test('auditNineCatalogV2Conflicts on combo_38 and combo_55: Mùi vs Sửu opposite luminaries and Ngọ fixed Miếu brightness stay UNRESOLVED', () => {
    // combo_38 on CW-54 (Mệnh Mùi, Sun+Moon at Sửu): all 4 variants match geometry, all top-level UNRESOLVED
    const auditMui = auditNineCatalogV2Conflicts(castWitness('CW-54').prepared.handle);
    const g38Mui = groupFromAudit(auditMui, 'combo_38');
    assert.equal(g38Mui.conflictClass, CONFLICT_CLASSIFICATIONS.MATHEMATICAL_CONTRADICTION_IMPOSSIBLE_DISJUNCT);
    for (const v of [...g38Mui.liveVariants, ...g38Mui.preparedReplacements]) {
        assert.deepEqual(v.evaluation.readingConditionStatuses, ['MATCH']);
        assert.equal(v.evaluation.status, 'UNRESOLVED');
        assert.equal(v.evaluation.hasVariantConflictOpenCode, true);
    }

    // combo_38 on real solar chart 1984-08-15 h=14 g=1 (Mệnh Sửu, Sun+Moon at Mùi): FD-V38A fails due to impossible Sửu+Tý+Hợi clause
    const suuOppChart = engineChart(1984, 8, 14, 1, 15).chart;
    const auditSuuOpp = auditNineCatalogV2Conflicts(suuOppChart);
    const g38Suu = groupFromAudit(auditSuuOpp, 'combo_38');
    assert.deepEqual(variantById(g38Suu.liveVariants, 'FD-V38A').evaluation.readingConditionStatuses, ['NO_MATCH']);
    assert.deepEqual(variantById(g38Suu.liveVariants, 'FD-V38B').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g38Suu.preparedReplacements, 'FD-V38-CLEAN-OPP').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g38Suu.preparedReplacements, 'FD-V38-CLEAN-MENH-ONLY').evaluation.readingConditionStatuses, ['MATCH']);
    assert.equal(auditSuuOpp.allLiveUnresolved, true);
    assert.equal(auditSuuOpp.allPreparedUnresolved, true);

    // combo_55 on CW-84 (Mệnh Ngọ + Thái Dương) vs CW-01 (negative)
    const auditNgo = auditNineCatalogV2Conflicts(castWitness('CW-84').prepared.handle);
    const g55Ngo = groupFromAudit(auditNgo, 'combo_55');
    assert.equal(g55Ngo.conflictClass, CONFLICT_CLASSIFICATIONS.REDUNDANT_BLOCKED_BRIGHTNESS_GATE);
    assert.equal(g55Ngo.starStatusNgoGrade, 'M');
    assert.deepEqual(variantById(g55Ngo.liveVariants, 'FD-V55A').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g55Ngo.liveVariants, 'FD-V55B').evaluation.readingConditionStatuses, ['UNRESOLVED']);
    assert.deepEqual(variantById(g55Ngo.preparedReplacements, 'FD-V55-CLEAN-NGO').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g55Ngo.preparedReplacements, 'FD-V55-CLEAN-V55B-GATED').evaluation.readingConditionStatuses, ['UNRESOLVED']);
    for (const v of [...g55Ngo.liveVariants, ...g55Ngo.preparedReplacements]) {
        assert.equal(v.evaluation.status, 'UNRESOLVED');
        assert.equal(v.evaluation.hasVariantConflictOpenCode, true);
    }

    const g55Neg = groupFromAudit(auditMui, 'combo_55');
    assert.deepEqual(variantById(g55Neg.liveVariants, 'FD-V55A').evaluation.readingConditionStatuses, ['NO_MATCH']);
    assert.deepEqual(variantById(g55Neg.preparedReplacements, 'FD-V55-CLEAN-NGO').evaluation.readingConditionStatuses, ['NO_MATCH']);
});

test('auditNineCatalogV2Conflicts covers remaining groups combo_07, combo_11, combo_26, combo_34, combo_48 on real witnesses', () => {
    // combo_07: CW-79 (Mệnh Dần Cự+Nhật) vs CW-80 (Mệnh Thân Cự+Nhật)
    const g07Dan = groupFromAudit(auditNineCatalogV2Conflicts(castWitness('CW-79').chart), 'combo_07');
    assert.equal(g07Dan.liveAstIdentical, true);
    assert.deepEqual(variantById(g07Dan.liveVariants, 'FD-V07A').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g07Dan.liveVariants, 'FD-V07B').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g07Dan.preparedReplacements, 'FD-V07-CLEAN-DAN-OR-QUAN').evaluation.readingConditionStatuses, ['MATCH', 'MATCH']);

    const g07Than = groupFromAudit(auditNineCatalogV2Conflicts(castWitness('CW-80').chart), 'combo_07');
    assert.deepEqual(variantById(g07Than.preparedReplacements, 'FD-V07-CLEAN-MENH').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g07Than.preparedReplacements, 'FD-V07-CLEAN-DAN-OR-QUAN').evaluation.readingConditionStatuses, ['NO_MATCH', 'MATCH']);
    assert.equal(variantById(g07Than.preparedReplacements, 'FD-V07-CLEAN-DAN-OR-QUAN').evaluation.status, 'UNRESOLVED');

    // combo_11: CW-01 (Mệnh Dần Thất Sát + Tử/Phủ opp)
    const g11 = groupFromAudit(auditNineCatalogV2Conflicts(castWitness('CW-01').chart), 'combo_11');
    assert.equal(g11.liveAstIdentical, true);
    assert.deepEqual(variantById(g11.liveVariants, 'FD-V11A').evaluation.readingConditionStatuses, ['MATCH']);
    assert.deepEqual(variantById(g11.preparedReplacements, 'FD-V11-CLEAN-W1-4BRANCH').evaluation.readingConditionStatuses, ['MATCH']);

    // combo_26: CW-82 (Thiên Mã at Mệnh)
    const g26 = groupFromAudit(auditNineCatalogV2Conflicts(castWitness('CW-82').chart), 'combo_26');
    assert.equal(g26.liveAstIdentical, false);
    assert.deepEqual(variantById(g26.liveVariants, 'FD-V26A').evaluation.readingConditionStatuses, ['UNRESOLVED']);
    assert.equal(variantById(g26.preparedReplacements, 'FD-V26-CLEAN-SP01').evaluation.status, 'UNRESOLVED');

    // combo_34: CW-71 (Mệnh Thân, Tử+Phủ in Tài/Quan trine)
    const g34 = groupFromAudit(auditNineCatalogV2Conflicts(castWitness('CW-71').chart), 'combo_34');
    assert.equal(g34.liveAstIdentical, false);
    assert.deepEqual(variantById(g34.preparedReplacements, 'FD-V34-CLEAN-W1-PS26').evaluation.readingConditionStatuses, ['MATCH']);
    assert.equal(variantById(g34.preparedReplacements, 'FD-V34-CLEAN-W1-PS26').evaluation.status, 'UNRESOLVED');

    // combo_48: CW-75 (Mệnh Tý with Thiên Hình + Liêm Trinh)
    const g48 = groupFromAudit(auditNineCatalogV2Conflicts(castWitness('CW-75').chart), 'combo_48');
    assert.equal(g48.impossibleDisjunctReachableStates, 0);
    assert.deepEqual(variantById(g48.liveVariants, 'FD-V48A').evaluation.readingConditionStatuses, ['NO_MATCH']);
    assert.deepEqual(variantById(g48.preparedReplacements, 'FD-V48-CLEAN-PS35-HINH-LIEM').evaluation.readingConditionStatuses, ['MATCH']);
    assert.equal(variantById(g48.preparedReplacements, 'FD-V48-CLEAN-PS35-HINH-LIEM').evaluation.status, 'UNRESOLVED');
});

test('auditNineCatalogV2Conflicts fails closed on malformed, Proxy, getter-trapped, cyclic, or incomplete chart inputs', () => {
    let getterInvoked = false;
    const getterTrap = Object.defineProperty({}, 'ok', {
        enumerable: true,
        get() {
            getterInvoked = true;
            return true;
        }
    });
    let proxyTrapInvoked = false;
    const proxyChart = new Proxy({ ok: true }, {
        get() {
            proxyTrapInvoked = true;
            return true;
        }
    });
    const cyclic = { ok: true };
    cyclic.self = cyclic;

    const synthBuilt = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi'] } }, castStarIds: ['tu_vi'] });
    assert.equal( auditNineCatalogV2Conflicts({ chart: synthBuilt.chart, provenance: synthBuilt.provenance }).chartValid, true);

    for (const bad of [123, 'chart', [], {}, { ok: true, palaces: [] }, getterTrap, proxyChart, cyclic]) {
        const res = auditNineCatalogV2Conflicts(bad);
        assertDeepFrozenAndEvaluativeFree(res);
        assert.equal(res.chartValid, false);
        assert.equal(res.chartStatus, 'NOT_EVALUABLE');
        assert.equal(res.allLiveUnresolved, false);
        assert.equal(res.allPreparedUnresolved, false);
        assert.equal(res.autoResolvedCount, 0);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        for (const grp of res.groups) {
            for (const v of [...grp.liveVariants, ...grp.preparedReplacements]) {
                assert.equal(v.evaluation.status, 'NOT_EVALUABLE');
                assert.equal(v.evaluation.interpretationAllowed, false);
            }
        }
    }
    assert.equal(getterInvoked, false, 'Getter trap must never be invoked');
    assert.equal(proxyTrapInvoked, false, 'Proxy trap must never be invoked');
});

test('detectUnreachableFormationPredicates proves reachableCount === 0 across all 10 PROOF-01..10 predicates', () => {
    const out = detectUnreachableFormationPredicates();
    assertDeepFrozenAndEvaluativeFree(out);

    assert.equal(out.publication, 'WITHHELD');
    assert.equal(out.interpretationAllowed, false);
    assert.equal(out.proofCount, 10);
    assert.equal(out.sexagenarySpace, 518400);
    assert.equal(out.allUnreachableVerified, true);

    const expectedProofIds = [
        'PROOF-01-dinggui-27',
        'PROOF-02-dingfu-04',
        'PROOF-03-dingpin-07-literal',
        'PROOF-04-combo-42-w1-flanks',
        'PROOF-05-combo-30-default',
        'PROOF-06-combo-56-same',
        'PROOF-07-combo-04-miao',
        'PROOF-08-dingfu-03-rev',
        'PROOF-09-V05-V38A-Suu',
        'PROOF-10-V48-all-an'
    ];
    assert.deepEqual(out.proofs.map((p) => p.proofId), expectedProofIds);
    assert.deepEqual(
        out.proofs.map((p) => p.shortProofId),
        ['PROOF-01', 'PROOF-02', 'PROOF-03', 'PROOF-04', 'PROOF-05', 'PROOF-06', 'PROOF-07', 'PROOF-08', 'PROOF-09', 'PROOF-10']
    );

    for (const proof of out.proofs) {
        assert.equal(proof.reachableCount, 0, `${proof.proofId} must have reachableCount === 0`);
        assert.equal(proof.reducedOrbitalHits, 0, `${proof.proofId} must have reducedOrbitalHits === 0`);
        assert.equal(proof.sexagenarySpace, 518400);
        assert.equal(proof.unconstrainedSpace, 1036800);
        assert.equal(proof.witnessPacketConsistent, true, `${proof.proofId} must match formation-chart-witnesses.json`);
        assert.equal(typeof proof.mathematicalWitnessReason, 'string');
        assert.ok(proof.mathematicalWitnessReason.length > 30);
        assert.equal(proof.publication, 'WITHHELD');
        assert.equal(proof.interpretationAllowed, false);
    }

    // PROOF-03 specifically exposes 900 unconstrained states eliminated exclusively by Sexagenary (Can, Chi) parity.
    const p3 = out.proofs.find((p) => p.shortProofId === 'PROOF-03');
    assert.equal(p3.unconstrainedReachableCount, 900);
    assert.equal(p3.reachableCount, 0);
});

test('verifyCatalogPromotionGate audits live TRUSTED_FORMATION_DEFINITIONS cleanly and blocks all unsupported categories', () => {
    // 1. Unmodified canonical AI_ACCEPTED source_bound entries in V1 / CatalogV1 pass alreadyCanonicalSourceBound
    const canonicalSourceBound = [...FORMATION_DEFINITIONS_V1, ...FORMATION_DEFINITIONS_CATALOG_V1].filter((d) => d.usage === 'source_bound');
    assert.equal(canonicalSourceBound.length, 14);
    for (const def of canonicalSourceBound) {
        const check = verifyCatalogPromotionGate(def);
        assertDeepFrozenAndEvaluativeFree(check);
        assert.equal(check.allowedForProductionCatalog, true, def.definitionId);
        assert.equal(check.alreadyCanonicalSourceBound, true);
        assert.deepEqual(check.blockerCodes, []);
        assert.equal(check.publication, 'WITHHELD');
        assert.equal(check.interpretationAllowed, false);
        assert.equal(check.liveTrustedCatalogAudit.clean, true);
        assert.equal(check.liveTrustedCatalogAudit.totalDefinitions, TRUSTED_FORMATION_DEFINITIONS.length);
        assert.equal(check.liveTrustedCatalogAudit.unsupportedOrDeprecatedCount, 0);
        assert.equal(check.liveTrustedCatalogAudit.astronomicallyUnreachableCount, 0);
        assert.equal(check.liveTrustedCatalogAudit.modernHeuristicCount, 0);
        assert.equal(check.liveTrustedCatalogAudit.v3ExtOperatorLeakCount, 0);
        assert.equal(check.liveTrustedCatalogAudit.unpromotedSpecLeakCount, 0);
        assert.equal(check.liveTrustedCatalogAudit.forgedDecidedConflictCount, 0);
    }

    // 2. Deprecated formations (combo_31, combo_42, combo_51, combo_52) + external UNSUPPORTED_OR_DEPRECATE rules
    for (const dep of astV3ExtSpecs.deprecationAndUnreachableProofs7.filter((d) => d.disposition === 'UNSUPPORTED_OR_DEPRECATE')) {
        const res = verifyCatalogPromotionGate(dep);
        assertDeepFrozenAndEvaluativeFree(res);
        assert.equal(res.allowedForProductionCatalog, false, dep.formationId);
        assert.ok(res.blockerCodes.includes('DEPRECATED_OR_UNSUPPORTED_FORMATION'), dep.formationId);
    }
    for (const extId of ['patterns-08', 'patterns-24', 'dinggui-12', 'dinggui-21']) {
        const res = verifyCatalogPromotionGate({ definitionId: `EXT-${extId}`, formationId: extId, usage: 'source_bound' });
        assert.equal(res.allowedForProductionCatalog, false);
        assert.ok(res.blockerCodes.includes('DEPRECATED_OR_UNSUPPORTED_FORMATION'));
    }

    // 3. Astronomically unreachable formations (dinggui-27, dingfu-04, dingpin-07, dinggui-07, dingfu-01) + impossible ASTs
    for (const unr of astV3ExtSpecs.deprecationAndUnreachableProofs7.filter((d) => d.disposition === 'ASTRONOMICALLY_UNREACHABLE')) {
        const res = verifyCatalogPromotionGate(unr);
        assert.equal(res.allowedForProductionCatalog, false, unr.formationId);
        assert.ok(res.blockerCodes.includes('ASTRONOMICALLY_UNREACHABLE_PREDICATE'), unr.formationId);
    }
    const impossibleHaoAst = {
        definitionId: 'CAND-HAO-SAME',
        formationId: 'cand_hao',
        name: 'Cand Hao',
        usage: 'source_bound',
        readings: [{
            readingId: 'R',
            origin: 'SOURCE_STATED',
            evidenceRef: 'test',
            condition: { op: 'stars_in_zone', target: 'menh', starIds: ['dai_hao', 'tieu_hao'], at: 'target', quantifier: 'all' },
            exclusion: null
        }],
        anchors: ['menh']
    };
    const haoRes = verifyCatalogPromotionGate(impossibleHaoAst);
    assert.equal(haoRes.allowedForProductionCatalog, false);
    assert.ok(haoRes.blockerCodes.includes('ASTRONOMICALLY_UNREACHABLE_PREDICATE'));

    // 4. Modern heuristic candidates (both explicit MODERN_HEURISTIC_DO_NOT_ADOPT tag and unlabeled astV3Ext match)
    const c50Spec = astV3ExtSpecs.disputedDualProfileSpecs24.find((d) => d.formationId === 'combo_50');
    const explicitModern = {
        definitionId: 'CAND-MOD-50',
        formationId: 'combo_50',
        schoolProfile: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
        usage: 'source_bound'
    };
    assert.ok(verifyCatalogPromotionGate(explicitModern).blockerCodes.includes('MODERN_HEURISTIC_DO_NOT_ADOPT'));

    const unlabeledModernAst = {
        definitionId: 'CAND-MOD-50-UNLABELED',
        formationId: 'combo_50',
        name: 'Lộ Bàng Mai Thi',
        usage: 'source_bound',
        readings: [{
            readingId: 'R',
            origin: 'SOURCE_STATED',
            evidenceRef: 'unlabeled',
            condition: c50Spec.schoolProfiles.MODERN_HEURISTIC_DO_NOT_ADOPT.astV3Ext,
            exclusion: null
        }],
        anchors: ['menh']
    };
    const unlabRes = verifyCatalogPromotionGate(unlabeledModernAst);
    assert.equal(unlabRes.allowedForProductionCatalog, false);
    assert.ok(unlabRes.blockerCodes.includes('MODERN_HEURISTIC_DO_NOT_ADOPT'));

    // 5. Capture-bound, unsourced_peer, and unreviewed pure-geometry specs
    for (const cap of FORMATION_CAPTURES_V1) {
        const res = verifyCatalogPromotionGate(cap);
        assert.equal(res.allowedForProductionCatalog, false, cap.definitionId);
        assert.ok(res.blockerCodes.includes('CAPTURE_BOUND_UNREVIEWED'), cap.definitionId);
    }
    for (const pure of astV3ExtSpecs.pureGeometrySpecs7) {
        const res = verifyCatalogPromotionGate(pure);
        assert.equal(res.allowedForProductionCatalog, false, pure.definitionId);
        assert.ok(res.blockerCodes.includes('UNPROMOTED_PREPARED_SPEC'));
    }

    // 6. All 18 live conflict variants + all 18 prepared replacement definitions stay blocked on CONFLICT_HOLD_OPEN
    for (const lv of FORMATION_CONFLICT_VARIANTS_V1) {
        const res = verifyCatalogPromotionGate(lv);
        assert.equal(res.allowedForProductionCatalog, false, lv.definitionId);
        assert.ok(res.blockerCodes.includes('CONFLICT_HOLD_OPEN'));
        assert.ok(res.blockerCodes.includes('PINNED_RESEARCH_CONFLICT_UNRESOLVED'));
    }
    for (const grp of astV3ExtSpecs.catalogV2ConflictReplacements9) {
        for (const cleanDef of grp.cleanReplacementDefinitions) {
            const res = verifyCatalogPromotionGate(cleanDef);
            assert.equal(res.allowedForProductionCatalog, false, cleanDef.definitionId);
            assert.ok(res.blockerCodes.includes('CONFLICT_HOLD_OPEN'), cleanDef.definitionId);
            assert.ok(res.blockerCodes.includes('PINNED_RESEARCH_CONFLICT_UNRESOLVED'), cleanDef.definitionId);
            assert.ok(res.blockerCodes.includes('UNPROMOTED_PREPARED_SPEC'), cleanDef.definitionId);
        }
    }

    // 7. v3-ext-only operators and temporal D-7 gated candidates
    for (const gated of astV3ExtSpecs.safeGatedSpecs9.filter((g) => g.requiredNewExtensions.length > 0)) {
        const res = verifyCatalogPromotionGate(gated);
        assert.equal(res.allowedForProductionCatalog, false, gated.definitionId);
        assert.ok(res.blockerCodes.includes('V3_EXT_OPERATOR_UNSUPPORTED_IN_V1'), gated.definitionId);
    }
    for (const temp of astV3ExtSpecs.temporalGatedSpecs8) {
        const res = verifyCatalogPromotionGate(temp);
        assert.equal(res.allowedForProductionCatalog, false, temp.formationId);
        assert.ok(res.blockerCodes.includes('V3_EXT_OPERATOR_UNSUPPORTED_IN_V1'));
        assert.ok(res.blockerCodes.includes('TEMPORAL_D7_GATED'));
    }
});

test('verifyCatalogPromotionGate rejects caller-forged conflict resolution, authority spoofing, interpretive keys, and tainted inputs', () => {
    const cleanW1 = structuredClone(astV3ExtSpecs.catalogV2ConflictReplacements9[0].cleanReplacementDefinitions[0]);

    // Caller-forged { promotedToCatalog: true, conflictHold: { decided: true } }
    const forgedConflict = {
        ...cleanW1,
        promotedToCatalog: true,
        approved: true,
        d2Active: true,
        d3TuHoaActive: true,
        d7TemporalAdopted: true,
        conflictHold: {
            ...cleanW1.conflictHold,
            decided: true
        }
    };
    const forgedRes = verifyCatalogPromotionGate(forgedConflict);
    assertDeepFrozenAndEvaluativeFree(forgedRes);
    assert.equal(forgedRes.allowedForProductionCatalog, false);
    assert.ok(forgedRes.blockerCodes.includes('FORGED_CONFLICT_RESOLUTION'));
    assert.ok(forgedRes.blockerCodes.includes('CALLER_AUTHORITY_SPOOFING_REJECTED'));
    assert.ok(forgedRes.blockerCodes.includes('PINNED_RESEARCH_CONFLICT_UNRESOLVED'));
    assert.ok(forgedRes.blockerCodes.includes('DEFINITION_SCHEMA_INVALID'));

    // Stripping conflictHold/variantOf/attribution from a conflict-group formation still fails closed on pinned research
    const strippedConflict = structuredClone(cleanW1);
    delete strippedConflict.conflictHold;
    delete strippedConflict.variantOf;
    delete strippedConflict.attribution;
    const strippedRes = verifyCatalogPromotionGate(strippedConflict);
    assert.equal(strippedRes.allowedForProductionCatalog, false);
    assert.ok(strippedRes.blockerCodes.includes('PINNED_RESEARCH_CONFLICT_UNRESOLVED'));
    assert.ok(strippedRes.blockerCodes.includes('NOT_REGISTERED_IN_CANONICAL_SOURCE_BOUND_CATALOG'));

    // Cloning an accepted canonical definition (FD-02) under a new id or adding forbidden evaluative keys is rejected
    const fd02Clone = structuredClone(FORMATION_DEFINITIONS_V1.find((d) => d.definitionId === 'FD-02'));
    fd02Clone.definitionId = 'FD-02-SPOOF';
    const spoofIdRes = verifyCatalogPromotionGate(fd02Clone);
    assert.equal(spoofIdRes.allowedForProductionCatalog, false);
    assert.ok(spoofIdRes.blockerCodes.includes('NOT_REGISTERED_IN_CANONICAL_SOURCE_BOUND_CATALOG'));

    const withEvaluativeKey = {
        ...structuredClone(FORMATION_DEFINITIONS_V1.find((d) => d.definitionId === 'FD-02')),
        meaning: 'unauthorized prose'
    };
    const evalKeyRes = verifyCatalogPromotionGate(withEvaluativeKey);
    assert.equal(evalKeyRes.allowedForProductionCatalog, false);
    assert.ok(evalKeyRes.blockerCodes.includes('FORBIDDEN_EVALUATIVE_OR_INTERPRETIVE_KEY'));

    // Proxy, getter trap, cycle, and non-object inputs fail closed without invoking caller code
    let getterCalled = false;
    const getterCand = Object.defineProperty({}, 'definitionId', {
        enumerable: true,
        get() {
            getterCalled = true;
            return 'FD-02';
        }
    });
    let proxyCalled = false;
    const proxyCand = new Proxy({ definitionId: 'FD-02' }, {
        get() {
            proxyCalled = true;
            return 'FD-02';
        }
    });
    const cyclicCand = { definitionId: 'FD-02' };
    cyclicCand.self = cyclicCand;
    const protoPolluted = JSON.parse('{"__proto__":{"polluted":true},"definitionId":"FD-02"}');
    const ctorPolluted = { ...structuredClone(FORMATION_DEFINITIONS_V1.find((d) => d.definitionId === 'FD-02')) };
    Object.defineProperty(ctorPolluted, 'constructor', { value: { polluted: true }, enumerable: true });

    for (const bad of [null, undefined, 42, 'FD-02', [], getterCand, proxyCand, cyclicCand, protoPolluted, ctorPolluted]) {
        const res = verifyCatalogPromotionGate(bad);
        assertDeepFrozenAndEvaluativeFree(res);
        assert.equal(res.allowedForProductionCatalog, false);
        assert.deepEqual(res.blockerCodes, ['INVALID_CANDIDATE_INPUT']);
    }
    assert.equal(auditNineCatalogV2Conflicts(protoPolluted).chartValid, false);
    assert.equal(({}).polluted, undefined);
    assert.equal(getterCalled, false);
    assert.equal(proxyCalled, false);
});
