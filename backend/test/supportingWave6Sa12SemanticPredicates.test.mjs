import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  closeDecisions,
  DK,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import {
  CANONICAL_SUPPORTING_AST_OPS,
  classifyExtendedScopeOfUnit,
  classifyUnresolvedLeaf,
  evaluateWave6SupportingUnitWithTrace,
  EXTENDED_DECISION_PACKAGE_IDS,
  EXTENDED_SCOPE_CLASSIFIERS,
  FORBIDDEN_BRIGHTNESS_5,
  validateSupportingPredicateAst,
  WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
  WAVE6_SEMANTIC_PREDICATES_VERSION,
} from '../private/supportingWave6/wave6SemanticPredicates.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

const BATCH_DIRS = [
  'batch-a-supctx-ready-1',
  'batch-b-supctx-ready-2',
  'batch-c-supbr-ready',
  'batch-d-supset-ready-1',
  'batch-e-supset-and-trio-ready',
  'batch-f-supctx-ext-gated',
  'batch-g-supbr-ext-gated',
  'batch-h-supset-ext-gated-1',
  'batch-i-supset-ext-gated-2',
  'batch-j-supset-ext-gated-3',
  'batch-k-supgrp-cohost-ready',
  'batch-l-supgrp-blocked-ext',
  'batch-m-v3-sibling-successors',
  'batch-n-pre553-menh-ext-6',
];

function loadAllBatches() {
  const batches = [];
  const allCandidates = [];
  for (const dirName of BATCH_DIRS) {
    const filePath = path.join(
      REPO_ROOT,
      'docs/engineering/release-preparation/supporting-wave5-batches',
      dirName,
      'batch.v1.json',
    );
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    batches.push({ dirName, filePath, parsed });
    for (const candidate of parsed.candidates) {
      allCandidates.push({ dirName, batchId: parsed.batchId, candidate });
    }
  }
  return { batches, allCandidates };
}

const { batches: LOADED_BATCHES, allCandidates: ALL_105_CANDIDATES } = loadAllBatches();

const chartCache = new Map();
function castControlChart(input) {
  const key = JSON.stringify(input);
  let chart = chartCache.get(key);
  if (!chart) {
    chart = normalizedChartCastOf(input).chart;
    chartCache.set(key, chart);
  }
  return chart;
}

test('SA-12 Wave 6 semantic predicates: exports, version, governance locks, and canonical catalogs are frozen', () => {
  assert.equal(WAVE6_SEMANTIC_PREDICATES_VERSION, 'b3.private-wave6-semantic-predicates/1');
  assert.equal(Object.isFrozen(WAVE6_SEMANTIC_GOVERNANCE_LOCKS), true);
  assert.deepEqual(WAVE6_SEMANTIC_GOVERNANCE_LOCKS, {
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
    publicExposure: false,
    httpRoutes: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    defaultProfileOverrideAllowed: false,
  });

  assert.equal(Object.isFrozen(CANONICAL_SUPPORTING_AST_OPS), true);
  assert.deepEqual(CANONICAL_SUPPORTING_AST_OPS, [
    'and',
    'or',
    'star_present',
    'native_sex',
    'brightness',
    'supctx_zone_tail',
    'supctx_solo',
    'supctx_xiangsheng',
    'supgrp_cohost',
    'supset_ji',
    'supset_sisha',
    'supset_sha',
    'unresolved',
  ]);

  assert.equal(Object.isFrozen(FORBIDDEN_BRIGHTNESS_5), true);
  assert.deepEqual(FORBIDDEN_BRIGHTNESS_5, [
    'van_xuong',
    'hoa_tinh',
    'linh_tinh',
    'ta_phu',
    'huu_bat',
  ]);

  assert.equal(Object.isFrozen(EXTENDED_DECISION_PACKAGE_IDS), true);
  assert.deepEqual(EXTENDED_DECISION_PACKAGE_IDS, [
    'OD-SUPBR-EXT-01',
    'OD-SUP-VERB-HAO-01',
    'OD-SUP-THAN-01',
    'MDC-D7/1',
  ]);

  assert.equal(Object.isFrozen(EXTENDED_SCOPE_CLASSIFIERS), true);
  assert.deepEqual(Object.keys(EXTENDED_SCOPE_CLASSIFIERS), [
    'J2_PALACE_VERSE_553_847',
    'PRE_J2_553_STAR_ESSAY',
    'TOAN_THU_QA_SHEN_MING',
    'TAN_BIEN_MENH_COMMA_THAN',
    'TAN_BIEN_CHAPTER_INTRO_CAUTION',
    'TEMPORAL_D7_ANNUAL_POINTER',
    'W1_PRIMARY_RESTORATION',
    'J3_LOCATOR_VERSE',
  ]);
});

test('SA-12 Wave 6 semantic predicates: validateSupportingPredicateAst passes all 105 prepared cohorts across Batches A-N', () => {
  assert.equal(LOADED_BATCHES.length, 14);
  assert.equal(ALL_105_CANDIDATES.length, 105);

  const partialMatchOrUnits = [];
  let totalUnresolvedLeaves = 0;

  for (const { dirName, candidate } of ALL_105_CANDIDATES) {
    const report = validateSupportingPredicateAst(candidate);
    assert.equal(
      report.valid,
      true,
      `Expected valid AST in ${dirName} for ${candidate.unitId}, got errors: ${JSON.stringify(report.errors)}`,
    );
    assert.equal(Object.isFrozen(report), true);
    assert.equal(report.unitId, candidate.unitId);
    assert.equal(report.starId, candidate.starId);
    assert.equal(report.palace, candidate.palace);
    assert.equal(report.forbiddenBrightnessViolation, false);
    assert.equal(
      report.selfExclusionChecks.every((chk) => chk.compliant),
      true,
    );
    assert.equal(report.undeclaredLeafDecisions.length, 0);

    for (const op of report.astOps) {
      assert.equal(
        CANONICAL_SUPPORTING_AST_OPS.includes(op),
        true,
        `Unexpected operator ${op} in ${candidate.unitId}`,
      );
    }

    for (const leafInfo of report.unresolvedLeaves) {
      totalUnresolvedLeaves += 1;
      assert.equal(
        EXTENDED_DECISION_PACKAGE_IDS.includes(leafInfo.primaryDecisionPackage),
        true,
        `Unclassified unresolved leaf on ${candidate.unitId}: ${JSON.stringify(leafInfo)}`,
      );
      assert.equal(leafInfo.recognized, true);
    }

    if (report.orBranchAnalysis.allowsCleanLimbPartialMatch) {
      partialMatchOrUnits.push(candidate.unitId);
      assert.equal(report.orBranchAnalysis.hasOrWithUnresolvedLimb, true);
      assert.equal(report.orBranchAnalysis.unresolvedLimbRemainsFailClosed, true);
    }

    const scopeInfo = classifyExtendedScopeOfUnit(candidate);
    assert.equal(Object.isFrozen(scopeInfo), true);
    assert.equal(
      Object.prototype.hasOwnProperty.call(EXTENDED_SCOPE_CLASSIFIERS, scopeInfo.scopeId),
      true,
    );
  }

  assert.equal(totalUnresolvedLeaves > 0, true);
  assert.deepEqual(partialMatchOrUnits.sort(), [
    'P2:hoa_tinh:no_boc:1',
    'P2:linh_tinh:dien_trach:1',
    'P2:linh_tinh:huynh_de:1',
    'P2:linh_tinh:no_boc:1',
    'P2:van_khuc:quan_loc:1',
    'P2:van_khuc:tat_ach:1',
  ]);
});

test('SA-12 Wave 6 semantic predicates: FORBIDDEN_BRIGHTNESS_5 quarantine rejects all 5 forbidden stars on op:brightness and MDC-SUPBR/1#SUP-BR', () => {
  for (const forbiddenStarId of FORBIDDEN_BRIGHTNESS_5) {
    const offendingUnit = {
      unitId: `P2:${forbiddenStarId}:menh:synthetic`,
      starId: forbiddenStarId,
      palace: 'menh',
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR'],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', starId: forbiddenStarId, target: 'menh' },
          {
            op: 'brightness',
            star: forbiddenStarId,
            target: 'menh',
            grades: ['mieu', 'vuong'],
          },
        ],
      },
    };

    const report = validateSupportingPredicateAst(offendingUnit);
    assert.equal(report.valid, false);
    assert.equal(report.forbiddenBrightnessViolation, true);
    assert.equal(
      report.errors.some((e) => e.includes(`FORBIDDEN_BRIGHTNESS_5_DECISION_KEY:${forbiddenStarId}`)),
      true,
    );
    assert.equal(
      report.errors.some((e) => e.includes(`FORBIDDEN_BRIGHTNESS_5_OP:${forbiddenStarId}`)),
      true,
    );
    assert.equal(
      report.errors.some((e) => e.includes(`FORBIDDEN_BRIGHTNESS_5_STAR:${forbiddenStarId}`)),
      true,
    );
  }
});

test('SA-12 Wave 6 semantic predicates: mandatory host and co-host self-exclusion enforcement on supset_ji, supset_sisha, supset_sha', () => {
  const missingHostUnit = {
    unitId: 'P2:van_xuong:menh:bad_host',
    starId: 'van_xuong',
    palace: 'menh',
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', starId: 'van_xuong', target: 'menh' },
        {
          op: 'supset_ji',
          target: 'menh',
          hostStarId: 'van_khuc',
          cohostStarIds: [],
          mode: 'condition',
        },
      ],
    },
  };
  const hostReport = validateSupportingPredicateAst(missingHostUnit);
  assert.equal(hostReport.valid, false);
  assert.equal(hostReport.selfExclusionChecks.length, 1);
  assert.equal(hostReport.selfExclusionChecks[0].compliant, false);
  assert.equal(
    hostReport.errors.some((e) => e.includes('SUPSET_HOST_STAR_MISMATCH:van_khuc!==van_xuong')),
    true,
  );

  const missingCohostUnit = {
    unitId: 'P2:ta_phu:phu_the:bad_cohost',
    starId: 'ta_phu',
    palace: 'phu_the',
    requiredDecisions: [
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPGRP/1#SUP-COHOST',
      'MDC-SUPSET/1#SUP-SISHA',
    ],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', starId: 'ta_phu', target: 'phu_the' },
        { op: 'supgrp_cohost', target: 'phu_the', hostStarId: 'ta_phu', stars: ['ta_phu', 'huu_bat'] },
        {
          op: 'supset_sisha',
          target: 'phu_the',
          hostStarId: 'ta_phu',
          cohostStarIds: [],
          mode: 'exclusion',
        },
      ],
    },
  };
  const cohostReport = validateSupportingPredicateAst(missingCohostUnit);
  assert.equal(cohostReport.valid, false);
  assert.equal(cohostReport.selfExclusionChecks.length, 1);
  assert.equal(cohostReport.selfExclusionChecks[0].compliant, false);
  assert.equal(
    cohostReport.errors.some((e) => e.includes('SUPSET_INCOMPLETE_COHOST_SELF_EXCLUSION:huu_bat')),
    true,
  );
});

test('SA-12 Wave 6 semantic predicates: requiredDecisions prerequisite closure and undeclared decision key detection', () => {
  const undeclaredUnit = {
    unitId: 'P2:van_khuc:menh:undeclared_br',
    starId: 'van_khuc',
    palace: 'menh',
    requiredDecisions: [],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', starId: 'van_khuc', target: 'menh' },
        { op: 'brightness', star: 'van_khuc', target: 'menh', grades: ['mieu'] },
      ],
    },
  };
  const undeclaredReport = validateSupportingPredicateAst(undeclaredUnit);
  assert.equal(undeclaredReport.valid, false);
  assert.deepEqual(undeclaredReport.undeclaredLeafDecisions, ['MDC-SUPBR/1#SUP-BR']);
  assert.equal(
    undeclaredReport.errors.includes('UNDECLARED_LEAF_DECISION_KEY:MDC-SUPBR/1#SUP-BR'),
    true,
  );

  const unclosedExecutableUnit = {
    unitId: 'P2:van_xuong:menh:unclosed_ji',
    starId: 'van_xuong',
    palace: 'menh',
    requiredDecisions: ['MDC-SUPSET/1#SUP-JI'],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', starId: 'van_xuong', target: 'menh' },
        {
          op: 'supset_ji',
          target: 'menh',
          hostStarId: 'van_xuong',
          cohostStarIds: [],
          mode: 'condition',
        },
      ],
    },
  };
  const unclosedExecReport = validateSupportingPredicateAst(unclosedExecutableUnit);
  assert.equal(unclosedExecReport.valid, false);
  assert.deepEqual(unclosedExecReport.missingPrerequisiteDecisions, ['MDC-SUPCTX/1#SUP-ZONE']);
  assert.equal(
    unclosedExecReport.errors.includes('MISSING_DECISION_PREREQUISITE:MDC-SUPCTX/1#SUP-ZONE'),
    true,
  );

  // Batch M P2:dia_kiep:menh:1 declares MDC-SUPSET/1#SUP-JI documentarily with unresolved leaves
  const diaKiepEntry = ALL_105_CANDIDATES.find((x) => x.candidate.unitId === 'P2:dia_kiep:menh:1');
  assert.ok(diaKiepEntry);
  const lenientReport = validateSupportingPredicateAst(diaKiepEntry.candidate);
  assert.equal(lenientReport.valid, true);
  assert.deepEqual(lenientReport.missingPrerequisiteDecisions, ['MDC-SUPCTX/1#SUP-ZONE']);
  assert.equal(
    lenientReport.warnings.includes('DOCUMENTARY_DECISION_PREREQUISITE_NOT_CLOSED:MDC-SUPCTX/1#SUP-ZONE'),
    true,
  );

  const strictReport = validateSupportingPredicateAst(diaKiepEntry.candidate, {
    strictPrerequisiteClosure: true,
  });
  assert.equal(strictReport.valid, false);
  assert.equal(
    strictReport.errors.includes('MISSING_DECISION_PREREQUISITE:MDC-SUPCTX/1#SUP-ZONE'),
    true,
  );
});

test('SA-12 Wave 6 semantic predicates: verb-hao-18-clause-decomposition.v1.json and extended scope classifiers cover all 18 verb/formation clauses and 8 scope families', () => {
  const verbHaoPath = path.join(
    REPO_ROOT,
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json',
  );
  const verbHaoDoc = JSON.parse(fs.readFileSync(verbHaoPath, 'utf8'));
  assert.equal(verbHaoDoc.clauses.length, 18);

  for (const clause of verbHaoDoc.clauses) {
    assert.ok(Array.isArray(clause.preparedUnitIds) && clause.preparedUnitIds.length > 0);
    for (const unitId of clause.preparedUnitIds) {
      const matchingEntry = ALL_105_CANDIDATES.find((x) => x.candidate.unitId === unitId);
      assert.ok(matchingEntry, `Expected candidate ${unitId} in Batches A-N`);
      const report = validateSupportingPredicateAst(matchingEntry.candidate);
      assert.equal(report.valid, true);

      const hasVerbOrExtLeaf = report.unresolvedLeaves.some(
        (leaf) =>
          leaf.token === clause.currentUnresolvedKey
          || leaf.key === clause.currentUnresolvedKey
          || leaf.decisionPackages.includes('OD-SUP-VERB-HAO-01')
          || leaf.decisionPackages.includes('OD-SUPBR-EXT-01'),
      );
      assert.equal(
        hasVerbOrExtLeaf,
        true,
        `Expected unresolved leaf matching ${clause.currentUnresolvedKey} in ${unitId}`,
      );
    }
  }

  // Verify direct classifier mappings for all 4 extended decision packages
  assert.equal(
    classifyUnresolvedLeaf({ key: 'BRIGHTNESS_NO_J2_TABLE' }, { starId: 'van_xuong' })
      .primaryDecisionPackage,
    'OD-SUPBR-EXT-01',
  );
  assert.equal(
    classifyUnresolvedLeaf({ key: 'UNMAPPED_XIAN_GONG_J2_459' }).primaryDecisionPackage,
    'OD-SUPBR-EXT-01',
  );
  assert.equal(
    classifyUnresolvedLeaf({ key: 'HAO_KY_IDENTITY' }).primaryDecisionPackage,
    'OD-SUP-VERB-HAO-01',
  );
  assert.equal(
    classifyUnresolvedLeaf({ key: 'THAN_SCOPE_MENH_COMMA_THAN' }).primaryDecisionPackage,
    'OD-SUP-THAN-01',
  );
  assert.equal(
    classifyUnresolvedLeaf({ key: 'SHOU_MING_SHEN_SCOPE' }).primaryDecisionPackage,
    'OD-SUP-THAN-01',
  );
  assert.equal(
    classifyUnresolvedLeaf({ key: 'BLOCKED_D7_TEMPORAL_SCOPE' }).primaryDecisionPackage,
    'MDC-D7/1',
  );

  // Verify all 8 extended scope classifiers are reachable across synthetic/prepared inputs
  assert.equal(
    classifyExtendedScopeOfUnit({
      starId: 'van_xuong',
      palace: 'menh',
      sourceProvenance: {
        path: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        line: 394,
      },
    }).scopeId,
    'PRE_J2_553_STAR_ESSAY',
  );
  assert.equal(
    classifyExtendedScopeOfUnit({
      starId: 'thien_ma',
      palace: 'phu_the',
      sourceProvenance: { sourceKind: 'W1', path: 'w1_juan4_restorations' },
    }).scopeId,
    'W1_PRIMARY_RESTORATION',
  );
  assert.equal(
    classifyExtendedScopeOfUnit({
      starId: 'thien_khoc',
      palace: 'menh',
      sourceProvenance: { path: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt' },
    }).scopeId,
    'J3_LOCATOR_VERSE',
  );
  assert.equal(
    classifyExtendedScopeOfUnit({
      starId: 'thien_hinh',
      palace: 'menh',
      sourceProvenance: { path: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-hinh.txt' },
    }).scopeId,
    'TOAN_THU_QA_SHEN_MING',
  );
  assert.equal(
    classifyExtendedScopeOfUnit({
      starId: 'tue_pha',
      palace: 'menh',
      sourceProvenance: { sourceKind: 'TAN_BIEN', path: 'tue-pha-tanbien' },
      p2Unit: {
        predicate: { op: 'unresolved', key: 'THAN_SCOPE_MENH_COMMA_THAN' },
      },
    }).scopeId,
    'TAN_BIEN_MENH_COMMA_THAN',
  );
  assert.equal(
    classifyExtendedScopeOfUnit({
      starId: 'phuc_binh',
      palace: 'phu_the',
      sourceProvenance: { path: 'phuc-binh-phu-the' },
    }).scopeId,
    'TAN_BIEN_CHAPTER_INTRO_CAUTION',
  );
  assert.equal(
    classifyExtendedScopeOfUnit({
      starId: 'dau_quan',
      palace: 'quan_loc',
      p2Unit: {
        unitId: 'P2:dau_quan:quan_loc:1',
        starId: 'dau_quan',
        palace: 'quan_loc',
        requiredDecisions: [],
        predicate: {
          op: 'and',
          items: [
            { op: 'star_present', starId: 'dau_quan', target: 'quan_loc' },
            { op: 'unresolved', key: 'BLOCKED_D7_TEMPORAL_SCOPE' },
          ],
        },
      },
    }).scopeId,
    'TEMPORAL_D7_ANNUAL_POINTER',
  );
});

test('SA-12 Wave 6 semantic predicates: Kleene three-valued truth tables (or/and with MATCH, DOES_NOT_APPLY, UNRESOLVED, EXCLUDED)', () => {
  const baseChart = {
    input: { gender: 'nam' },
    palaces: [
      {
        functionId: 'menh',
        branchId: 1,
        stars: [{ starId: 'van_khuc' }, { starId: 'van_xuong' }, { starId: 'ta_phu' }],
      },
      { functionId: 'phu_mau', branchId: 2, stars: [] },
      { functionId: 'phuc_duc', branchId: 3, stars: [] },
      { functionId: 'dien_trach', branchId: 4, stars: [] },
      { functionId: 'quan_loc', branchId: 5, stars: [] },
      { functionId: 'no_boc', branchId: 6, stars: [] },
      { functionId: 'thien_di', branchId: 7, stars: [] },
      { functionId: 'tat_ach', branchId: 8, stars: [] },
      { functionId: 'tai_bach', branchId: 9, stars: [] },
      { functionId: 'tu_tuc', branchId: 10, stars: [] },
      { functionId: 'phu_the', branchId: 11, stars: [] },
      { functionId: 'huynh_de', branchId: 12, stars: [] },
    ],
  };

  // 1. or(MATCH, UNRESOLVED) === MATCH
  const orMatchUnresolvedUnit = {
    unitId: 'P2:van_khuc:menh:kleene_or_match_unresolved',
    starId: 'van_khuc',
    palace: 'menh',
    requiredDecisions: [],
    predicate: {
      op: 'or',
      items: [
        { op: 'star_present', starId: 'van_khuc', target: 'menh' },
        { op: 'unresolved', key: 'HAO_KY_IDENTITY', reason: 'UNRESOLVED_OPERAND:HAO_KY_IDENTITY' },
      ],
    },
  };
  const resOrMatchUnresolved = evaluateWave6SupportingUnitWithTrace(
    orMatchUnresolvedUnit,
    baseChart,
    { active: new Set() },
  );
  assert.equal(resOrMatchUnresolved.kleeneStatus, 'MATCH');
  assert.equal(resOrMatchUnresolved.rawStatus, 'MATCH');
  assert.equal(resOrMatchUnresolved.invariants.delegatedParityVerified, true);
  assert.equal(resOrMatchUnresolved.invariants.unresolvedNeverReinterpretedAsFalse, true);

  // 2. or(DOES_NOT_APPLY, UNRESOLVED) === UNRESOLVED
  const orFalseUnresolvedUnit = {
    unitId: 'P2:van_khuc:menh:kleene_or_false_unresolved',
    starId: 'van_khuc',
    palace: 'menh',
    requiredDecisions: [],
    predicate: {
      op: 'or',
      items: [
        { op: 'native_sex', sex: 'female' },
        { op: 'unresolved', key: 'HAO_KY_IDENTITY', reason: 'UNRESOLVED_OPERAND:HAO_KY_IDENTITY' },
      ],
    },
  };
  const resOrFalseUnresolved = evaluateWave6SupportingUnitWithTrace(
    orFalseUnresolvedUnit,
    baseChart,
    { active: new Set() },
  );
  assert.equal(resOrFalseUnresolved.kleeneStatus, 'UNRESOLVED');
  assert.equal(resOrFalseUnresolved.rawStatus, 'UNRESOLVED');
  assert.equal(resOrFalseUnresolved.reasons.includes('UNRESOLVED_OPERAND:HAO_KY_IDENTITY'), true);
  assert.equal(resOrFalseUnresolved.invariants.delegatedParityVerified, true);
  assert.equal(resOrFalseUnresolved.invariants.unresolvedNeverReinterpretedAsFalse, true);

  // 3. and(DOES_NOT_APPLY, UNRESOLVED) === DOES_NOT_APPLY
  const andFalseUnresolvedUnit = {
    unitId: 'P2:van_khuc:menh:kleene_and_false_unresolved',
    starId: 'van_khuc',
    palace: 'menh',
    requiredDecisions: [],
    predicate: {
      op: 'and',
      items: [
        { op: 'native_sex', sex: 'female' },
        { op: 'unresolved', key: 'HAO_KY_IDENTITY', reason: 'UNRESOLVED_OPERAND:HAO_KY_IDENTITY' },
      ],
    },
  };
  const resAndFalseUnresolved = evaluateWave6SupportingUnitWithTrace(
    andFalseUnresolvedUnit,
    baseChart,
    { active: new Set() },
  );
  assert.equal(resAndFalseUnresolved.kleeneStatus, 'DOES_NOT_APPLY');
  assert.equal(resAndFalseUnresolved.rawStatus, 'NO_MATCH');
  assert.equal(resAndFalseUnresolved.invariants.delegatedParityVerified, true);
  assert.equal(resAndFalseUnresolved.invariants.unresolvedNeverReinterpretedAsFalse, true);

  // 4. and(MATCH, UNRESOLVED) === UNRESOLVED
  const andMatchUnresolvedUnit = {
    unitId: 'P2:van_khuc:menh:kleene_and_match_unresolved',
    starId: 'van_khuc',
    palace: 'menh',
    requiredDecisions: [],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', starId: 'van_khuc', target: 'menh' },
        { op: 'unresolved', key: 'HAO_KY_IDENTITY', reason: 'UNRESOLVED_OPERAND:HAO_KY_IDENTITY' },
      ],
    },
  };
  const resAndMatchUnresolved = evaluateWave6SupportingUnitWithTrace(
    andMatchUnresolvedUnit,
    baseChart,
    { active: new Set() },
  );
  assert.equal(resAndMatchUnresolved.kleeneStatus, 'UNRESOLVED');
  assert.equal(resAndMatchUnresolved.rawStatus, 'UNRESOLVED');
  assert.equal(resAndMatchUnresolved.reasons.includes('UNRESOLVED_OPERAND:HAO_KY_IDENTITY'), true);
  assert.equal(resAndMatchUnresolved.invariants.delegatedParityVerified, true);
  assert.equal(resAndMatchUnresolved.invariants.unresolvedNeverReinterpretedAsFalse, true);

  // 5. EXCLUDED propagation when exclusion-mode supset_ji encounters a non-host auspicious star (ta_phu) in host palace
  const excludedUnit = {
    unitId: 'P2:van_xuong:menh:kleene_excluded',
    starId: 'van_xuong',
    palace: 'menh',
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', starId: 'van_xuong', target: 'menh' },
        {
          op: 'supset_ji',
          target: 'menh',
          hostStarId: 'van_xuong',
          cohostStarIds: [],
          mode: 'exclusion',
        },
      ],
    },
  };
  const resExcluded = evaluateWave6SupportingUnitWithTrace(excludedUnit, baseChart, {
    active: new Set(SUPPORTING_REACHABLE_DECISION_KEYS),
  });
  assert.equal(resExcluded.kleeneStatus, 'EXCLUDED');
  assert.equal(resExcluded.rawStatus, 'EXCLUDED');
  assert.equal(resExcluded.invariants.delegatedParityVerified, true);
});

test('SA-12 Wave 6 semantic predicates: evaluateWave6SupportingUnitWithTrace verifies all 105 prepared cohorts and ~368 witness controls', () => {
  const allSupportingDecisions = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  let totalWitnessControlsChecked = 0;

  const liveActive = activeDecisions(loadPublishedDomainAuthority(REPO_ROOT));
  const POST_1027_ACTIVE = new Set([
    DK.SUP_EX1,
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    DK.SUP_BR,
    DK.SUP_GRP,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
  ]);
  const liveSupportingActiveCount = SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) =>
    liveActive.has(k),
  ).length;
  assert.equal(liveSupportingActiveCount, 8);
  assert.equal(liveActive.has(DK.SUP_XIANGSHENG), false, 'MDC-SUPCTX/1#SUP-XIANGSHENG must stay INERT');
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(liveActive.has(k), POST_1027_ACTIVE.has(k), `${k} live AUTHORITY_V2 mismatch`);
  }

  for (const { dirName, candidate } of ALL_105_CANDIDATES) {
    const p2Unit = candidate.conditionsAndExceptions?.p2Unit ?? candidate.p2Unit;
    const { witnesses } = candidate;
    const controls = witnesses.engineCastControls || witnesses.controls;
    const expectedMap =
      witnesses.expectedStatusesUnderRequiredDecisions || witnesses.expectedStatuses;

    assert.ok(p2Unit, `Missing p2Unit in ${dirName} ${candidate.unitId}`);
    assert.ok(controls, `Missing controls in ${dirName} ${candidate.unitId}`);
    assert.ok(expectedMap, `Missing expectedStatuses in ${dirName} ${candidate.unitId}`);

    const firstControlKey = Object.keys(controls)[0];
    const firstControlEntry = controls[firstControlKey];
    const firstControlChart = firstControlEntry.chart ?? castControlChart(firstControlEntry.input);

    // Live AUTHORITY_V2 unlocks MDC-SUPCTX/1 (S1-S3) only; unadopted cohorts fail closed UNRESOLVED
    const unlocked = (p2Unit.requiredDecisions ?? []).every((d) => liveActive.has(d));
    const liveTrace = evaluateWave6SupportingUnitWithTrace(p2Unit, firstControlChart, {
      active: liveActive,
    });
    if (unlocked) {
      const expectedFirstRaw = expectedMap[firstControlKey];
      assert.equal(liveTrace.rawStatus, expectedFirstRaw);
      assert.equal(liveTrace.kleeneStatus, expectedFirstRaw === 'NO_MATCH' ? 'DOES_NOT_APPLY' : expectedFirstRaw);
    } else {
      assert.equal(liveTrace.kleeneStatus, 'UNRESOLVED');
      assert.equal(liveTrace.rawStatus, 'UNRESOLVED');
    }
    assert.equal(liveTrace.invariants.delegatedParityVerified, true);
    assert.equal(liveTrace.invariants.unresolvedNeverReinterpretedAsFalse, true);
    assert.equal(liveTrace.invariants.schoolConventionAutoSelected, false);
    assert.equal(liveTrace.invariants.chartMutated, false);

    // Simulated active decisions for the unit's closed required decisions
    const closedUnitDecisions = closeDecisions(
      new Set([
        ...(p2Unit.requiredDecisions ?? []),
        ...(candidate.requiredDecisionKeys ?? []),
        ...(candidate.effectiveMinimalDecisionKeys ?? []),
        ...(candidate.releaseEligibility?.requiredDecisions ?? []),
      ]),
    );

    for (const [controlKey, expectedRawStatus] of Object.entries(expectedMap)) {
      const controlEntry = controls[controlKey];
      if (!controlEntry) continue;

      const controlChart = controlEntry.chart ?? castControlChart(controlEntry.input);
      const expectedKleeneStatus =
        expectedRawStatus === 'NO_MATCH' ? 'DOES_NOT_APPLY' : expectedRawStatus;

      const snapshotBefore = JSON.stringify(controlChart);
      const traceResult = evaluateWave6SupportingUnitWithTrace(p2Unit, controlChart, {
        active: closedUnitDecisions,
      });
      const snapshotAfter = JSON.stringify(controlChart);
      assert.equal(snapshotBefore, snapshotAfter, 'Input chart must never be mutated');

      assert.equal(
        traceResult.rawStatus,
        expectedRawStatus,
        `Mismatch in ${dirName} ${candidate.unitId} control ${controlKey}: expected raw ${expectedRawStatus}, got ${traceResult.rawStatus} (reasons: ${JSON.stringify(traceResult.reasons)})`,
      );
      assert.equal(traceResult.kleeneStatus, expectedKleeneStatus);
      assert.equal(traceResult.invariants.delegatedParityVerified, true);
      assert.equal(traceResult.invariants.unresolvedNeverReinterpretedAsFalse, true);
      assert.equal(traceResult.invariants.schoolConventionAutoSelected, false);
      assert.equal(traceResult.invariants.chartMutated, false);
      assert.equal(Object.isFrozen(traceResult), true);
      assert.equal(Object.isFrozen(traceResult.trace), true);

      // Also verify under full SUPPORTING_REACHABLE_DECISION_KEYS
      const fullTraceResult = evaluateWave6SupportingUnitWithTrace(p2Unit, controlChart, {
        active: allSupportingDecisions,
      });
      assert.equal(fullTraceResult.rawStatus, expectedRawStatus);
      assert.equal(fullTraceResult.kleeneStatus, expectedKleeneStatus);
      assert.equal(fullTraceResult.invariants.delegatedParityVerified, true);

      totalWitnessControlsChecked += 1;
    }
  }

  assert.equal(totalWitnessControlsChecked >= 300, true);
});

test('SA-12 Wave 6 semantic predicates: adversarial Proxy, getter trap, and prototype-pollution rejection', () => {
  const firstCandidate = ALL_105_CANDIDATES[0].candidate;
  const validUnit = firstCandidate.conditionsAndExceptions.p2Unit;
  const validChart = castControlChart(
    firstCandidate.witnesses.engineCastControls.positive.input,
  );

  // 1. Proxy rejection on p2Unit, chart, and options
  const proxiedUnit = new Proxy(validUnit, {});
  const proxyUnitVal = validateSupportingPredicateAst(proxiedUnit);
  assert.equal(proxyUnitVal.valid, false);
  assert.equal(
    proxyUnitVal.errors.some((e) => e.startsWith('PROXY_OBJECT_REJECTED:')),
    true,
  );

  const proxyUnitTrace = evaluateWave6SupportingUnitWithTrace(proxiedUnit, validChart);
  assert.equal(proxyUnitTrace.kleeneStatus, 'UNRESOLVED');
  assert.equal(
    proxyUnitTrace.reasons.some((r) => r.startsWith('PROXY_OBJECT_REJECTED:')),
    true,
  );

  const proxiedChart = new Proxy(validChart, {});
  const proxyChartTrace = evaluateWave6SupportingUnitWithTrace(validUnit, proxiedChart);
  assert.equal(proxyChartTrace.kleeneStatus, 'UNRESOLVED');
  assert.equal(
    proxyChartTrace.reasons.some((r) => r.startsWith('PROXY_OBJECT_REJECTED:')),
    true,
  );

  const proxiedOptions = new Proxy({}, {});
  const proxyOptVal = validateSupportingPredicateAst(validUnit, proxiedOptions);
  assert.equal(proxyOptVal.valid, false);
  assert.equal(
    proxyOptVal.errors.some((e) => e.startsWith('PROXY_OBJECT_REJECTED:')),
    true,
  );

  // 2. Getter / setter accessor trap rejection
  const getterTrapUnit = { ...validUnit };
  Object.defineProperty(getterTrapUnit, 'palace', {
    get() {
      return 'menh';
    },
    enumerable: true,
  });
  const getterTrapVal = validateSupportingPredicateAst(getterTrapUnit);
  assert.equal(getterTrapVal.valid, false);
  assert.equal(
    getterTrapVal.errors.some((e) => e.startsWith('ACCESSOR_TRAP_REJECTED:')),
    true,
  );

  // 3. Prototype-pollution key rejection (__proto__, constructor, prototype)
  const pollutedJsonUnit = JSON.parse(
    '{"unitId":"P2:van_xuong:menh:polluted","starId":"van_xuong","palace":"menh","requiredDecisions":[],"predicate":{"op":"star_present","starId":"van_xuong","target":"menh","constructor":{"evil":1}}}',
  );
  const pollutedVal = validateSupportingPredicateAst(pollutedJsonUnit);
  assert.equal(pollutedVal.valid, false);
  assert.equal(
    pollutedVal.errors.some((e) => e.startsWith('PROTOTYPE_POLLUTION_KEY:')),
    true,
  );

  const pollutedTrace = evaluateWave6SupportingUnitWithTrace(pollutedJsonUnit, validChart);
  assert.equal(pollutedTrace.kleeneStatus, 'UNRESOLVED');
  assert.equal(
    pollutedTrace.reasons.some((r) => r.startsWith('PROTOTYPE_POLLUTION_KEY:')),
    true,
  );
});

test('SA-12 Wave 6 semantic predicates: SEMANTIC_PREDICATE_EXPANSION_SPEC.md has zero broken links via checkMarkdownFile', () => {
  const specPath = path.join(
    REPO_ROOT,
    'docs/engineering/release-preparation/supporting-wave6-expansion/sa12-semantic-predicates/SEMANTIC_PREDICATE_EXPANSION_SPEC.md',
  );
  assert.equal(fs.existsSync(specPath), true);
  const brokenLinks = checkMarkdownFile(specPath, REPO_ROOT);
  assert.deepEqual(brokenLinks, []);
});

