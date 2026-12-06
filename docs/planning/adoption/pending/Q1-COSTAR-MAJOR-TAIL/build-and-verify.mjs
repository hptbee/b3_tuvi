#!/usr/bin/env node
/**
 * Deterministic INERT builder & verifier (`--write` / `--check`) for Batch Q1
 * `COSTAR_MAJOR_AND_TAIL_SCOPE` decision specification (`138 -> 150/948` threshold).
 *
 * Strictly DRAFT_PENDING_OWNER_DECISION_INERT / WITHHELD:
 * - Never activates unadopted contracts or fabricates Owner approval.
 * - Keeps publication: "WITHHELD", registeredInV3Release: false,
 *   interpretationAllowed: false, sourceAuthentication: "UNRESOLVED", rights: "UNRESOLVED".
 * - Writes LF-only UTF-8 files with canonical self-digest (`packageSha256`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateChartInput } from '../../../../../backend/src/engine/chartInput.js';
import { activeDecisions } from '../../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../../../../../backend/src/knowledge/stars/starContent.js';
import {
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../../../../../backend/src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../../../../scripts/check-doc-links.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../../..');
export const Q1_REL_DIR = 'docs/planning/adoption/pending/Q1-COSTAR-MAJOR-TAIL';
export const Q1_SPEC_PATH = `${Q1_REL_DIR}/COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json`;
export const Q1_MEMO_PATH = `${Q1_REL_DIR}/DECISION_MEMO.md`;

const J2_REL_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const EXPECTED_J2_LF_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const Q1_BATCH_REL_PATH =
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q1-khong-kiep-j2-cohost/batch.v1.json';
const ROADMAP_REL_PATH =
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/supporting-150-corrected-roadmap.v1.json';

const SISHA_STARS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);

const Q1_CLAUSE_DEFINITIONS = Object.freeze([
  {
    palace: 'huynh_de',
    palaceNameVi: 'Huynh Đệ',
    headingLine: 553,
    headingText: '兄弟宮 ​',
    line: 554,
    entryHeadMajorStarId: 'tu_vi',
    inlinePrecedingMajors: ['thien_phu', 'thien_tuong', 'pha_quan'],
    tailClass: 'COMPOUND_YANG_TUO_HUO_LING_KONG_JIE',
    verbHan: '加',
    clause: '加羊陀火鈴空劫克害有則欠和。',
    cohostStars: ['dia_khong', 'dia_kiep'],
    empiricalWitnessInput: { name: 'Q1', day: 1, month: 1, year: 1978, hour: 0, gender: 1 },
    expectedBranchId: 12,
    expectedBranchName: 'Hợi',
  },
  {
    palace: 'tat_ach',
    palaceNameVi: 'Tật Ách',
    headingLine: 663,
    headingText: '疾厄宮 ​',
    line: 665,
    entryHeadMajorStarId: 'tu_vi',
    inlinePrecedingMajors: ['thien_phu', 'thien_tuong', 'pha_quan'],
    tailClass: 'PURE_KONG_JIE',
    verbHan: '加',
    clause: '加空劫主疢疾心氣疾。',
    cohostStars: ['dia_khong', 'dia_kiep'],
    empiricalWitnessInput: { name: 'Q1', day: 14, month: 4, year: 1978, hour: 12, gender: 1 },
    expectedBranchId: 6,
    expectedBranchName: 'Tị',
  },
  {
    palace: 'thien_di',
    palaceNameVi: 'Thiên Di',
    headingLine: 687,
    headingText: '遷移宮 ​',
    line: 688,
    entryHeadMajorStarId: 'tu_vi',
    inlinePrecedingMajors: ['thien_phu', 'thien_tuong', 'pha_quan'],
    tailClass: 'COMPOUND_YANG_TUO_HUO_LING_KONG_JIE',
    verbHan: '加',
    clause: '加羊陀火鈴空劫在外不安靜。',
    cohostStars: ['dia_khong', 'dia_kiep'],
    empiricalWitnessInput: { name: 'Q1', day: 14, month: 5, year: 1978, hour: 12, gender: 1 },
    expectedBranchId: 6,
    expectedBranchName: 'Tị',
  },
  {
    palace: 'no_boc',
    palaceNameVi: 'Nô Bộc',
    headingLine: 712,
    headingText: '奴仆宮 ​',
    line: 713,
    entryHeadMajorStarId: 'tu_vi',
    inlinePrecedingMajors: ['pha_quan', 'thien_tuong'],
    tailClass: 'PURE_KONG_JIE',
    verbHan: '加',
    clause: '加空劫招怨逃走。',
    cohostStars: ['dia_khong', 'dia_kiep'],
    empiricalWitnessInput: { name: 'Q1', day: 18, month: 6, year: 1978, hour: 0, gender: 1 },
    expectedBranchId: 12,
    expectedBranchName: 'Hợi',
  },
  {
    palace: 'quan_loc',
    palaceNameVi: 'Quan Lộc',
    headingLine: 737,
    headingText: '官祿宮 ​',
    line: 745,
    entryHeadMajorStarId: 'thien_phu',
    inlinePrecedingMajors: ['tu_vi', 'liem_trinh', 'vu_khuc'],
    tailClass: 'PURE_KONG_JIE',
    verbHan: '見',
    clause: '見空劫平常。',
    cohostStars: ['dia_khong', 'dia_kiep'],
    empiricalWitnessInput: { name: 'Q1', day: 14, month: 7, year: 1978, hour: 0, gender: 1 },
    expectedBranchId: 12,
    expectedBranchName: 'Hợi',
  },
  {
    palace: 'dien_trach',
    palaceNameVi: 'Điền Trạch',
    headingLine: 765,
    headingText: '田宅宮 ​',
    line: 766,
    entryHeadMajorStarId: 'tu_vi',
    inlinePrecedingMajors: [],
    tailClass: 'COMPOUND_YANG_TUO_HUO_LING_KONG_JIE',
    verbHan: '加',
    clause: '加羊陀火鈴空劫，有置有去，',
    cohostStars: ['dia_khong', 'dia_kiep'],
    empiricalWitnessInput: { name: 'Q1', day: 22, month: 8, year: 1979, hour: 0, gender: 1 },
    expectedBranchId: 12,
    expectedBranchName: 'Hợi',
  },
]);

const lfNormalize = (text) => String(text).replace(/\r\n/g, '\n');

export function sha256Lf(text) {
  return crypto.createHash('sha256').update(lfNormalize(text), 'utf8').digest('hex');
}

function readLfText(repoRoot, relPath) {
  return lfNormalize(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
}

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function inspectPalaceCast(input, palaceFunctionId, expectedEntryHeadMajor) {
  const validation = validateChartInput(input);
  assertCondition(validation.ok === true, `Invalid witness input: ${JSON.stringify(input)}`);
  const cast = normalizedChartCastOf(input);
  assertCondition(Boolean(cast?.chart?.palaces), `Failed to cast chart for ${JSON.stringify(input)}`);
  const hostPalace = cast.chart.palaces.find((p) => p.functionId === palaceFunctionId);
  assertCondition(Boolean(hostPalace), `Missing function palace ${palaceFunctionId}`);

  const starIds = hostPalace.stars.map((s) => s.starId).filter(Boolean);
  const majorStarsInHost = hostPalace.stars
    .filter((s) => (s.category === 'chinh_tinh' || s.list === 'major') && s.starId)
    .map((s) => s.starId);
  const sishaInHost = SISHA_STARS.filter((id) => starIds.includes(id));

  return {
    input,
    branchId: hostPalace.branchId,
    branchName: hostPalace.branchName,
    hasDiaKhong: starIds.includes('dia_khong'),
    hasDiaKiep: starIds.includes('dia_kiep'),
    hasEntryHeadMajor: majorStarsInHost.includes(expectedEntryHeadMajor),
    majorStarsInHost,
    sishaInHost,
    supportingAndMinorInHost: hostPalace.stars
      .filter((s) => s.category !== 'chinh_tinh' && s.list !== 'major' && s.starId)
      .map((s) => s.starId),
  };
}

export function buildQ1CostarSpec(repoRoot = DEFAULT_REPO_ROOT) {
  const j2Text = readLfText(repoRoot, J2_REL_PATH);
  const j2FileLfSha256 = sha256Lf(j2Text);
  assertCondition(
    j2FileLfSha256 === EXPECTED_J2_LF_SHA256,
    `derived-juan2.txt SHA mismatch: expected ${EXPECTED_J2_LF_SHA256}, got ${j2FileLfSha256}`,
  );
  const j2Lines = j2Text.split('\n');
  assertCondition(j2Lines.length === 850, `Unexpected J2 line count: ${j2Lines.length}`);

  const batchRaw = readLfText(repoRoot, Q1_BATCH_REL_PATH);
  const batchLfSha256 = sha256Lf(batchRaw);
  const batch = JSON.parse(batchRaw);
  assertCondition(batch.batchId === 'batch-q1-khong-kiep-j2-cohost', `Unexpected batchId: ${batch.batchId}`);
  assertCondition(batch.candidateCount === 12 && batch.distinctCellCount === 12, 'Expected 12 Q1 candidates/cells');
  assertCondition(
    batch.publication === 'WITHHELD' &&
      batch.registeredInV3Release === false &&
      batch.interpretationAllowed === false,
    'Batch Q1 manifest must remain WITHHELD/unregistered/inert',
  );
  assertCondition(Array.isArray(batch.candidates) && batch.candidates.length === 12, 'Expected 12 Q1 candidate entries');

  const roadmapText = readLfText(repoRoot, ROADMAP_REL_PATH);
  const roadmapLfSha256 = sha256Lf(roadmapText);

  const liveCap = loadPublishedDomainAuthority(repoRoot);
  assertCondition(Boolean(liveCap), 'Failed to load published AUTHORITY_V2 capability');
  const activeV2Decisions = activeDecisions(liveCap);
  assertCondition(activeV2Decisions.has(DK.SUP_ZONE), 'Expected MDC-SUPCTX/1#SUP-ZONE active on main');
  assertCondition(activeV2Decisions.has(DK.SUP_GRP), 'Expected MDC-SUPGRP/1#SUP-GRP active on main');
  assertCondition(activeV2Decisions.has(DK.OD_Q1_COSTAR_01), 'Expected MDC-COSTAR/1#OD-Q1-COSTAR-01 active on main');

  const clauseAudits = [];
  let pureCount = 0;
  let compoundCount = 0;

  for (const def of Q1_CLAUSE_DEFINITIONS) {
    const headingActual = j2Lines[def.headingLine - 1];
    assertCondition(
      headingActual?.trim() === def.headingText.trim(),
      `J2:${def.headingLine} heading mismatch: got ${headingActual}`,
    );
    const fullLine = j2Lines[def.line - 1];
    assertCondition(fullLine && fullLine.includes(def.clause), `Clause missing at J2:${def.line}`);

    const lineLfSha256 = sha256Lf(fullLine);
    const clauseLfSha256 = sha256Lf(def.clause);

    const matchingCandidates = batch.candidates.filter(
      (c) => c.palace === def.palace && c.sourceProvenance?.line === def.line,
    );
    assertCondition(
      matchingCandidates.length === 2,
      `Expected 2 co-host candidates at ${def.palace} J2:${def.line}, got ${matchingCandidates.length}`,
    );

    const emp = inspectPalaceCast(def.empiricalWitnessInput, def.palace, def.entryHeadMajorStarId);
    assertCondition(
      emp.branchId === def.expectedBranchId && emp.branchName === def.expectedBranchName,
      `Empirical Q1 branch mismatch for ${def.palace}: got ${emp.branchId} (${emp.branchName})`,
    );
    assertCondition(emp.hasDiaKhong && emp.hasDiaKiep, `Empirical Q1 missing dia_khong/dia_kiep at ${def.palace}`);
    assertCondition(
      emp.hasEntryHeadMajor,
      `Empirical Q1 missing entryHeadMajor ${def.entryHeadMajorStarId} at ${def.palace}`,
    );
    assertCondition(
      emp.sishaInHost.length === 0,
      `Expected empty sishaInHost on clean entryHeadMajor empirical chart for ${def.palace}`,
    );

    const existingCohostWitness = matchingCandidates[0].witnesses?.engineCastControls?.cohostUnresolved;
    assertCondition(Boolean(existingCohostWitness?.input), `Missing existing cohostUnresolved in ${def.palace}`);
    const existingInspected = inspectPalaceCast(
      existingCohostWitness.input,
      def.palace,
      def.entryHeadMajorStarId,
    );
    assertCondition(
      existingInspected.hasDiaKhong && existingInspected.hasDiaKiep,
      `Existing cohostUnresolved missing dia_khong/dia_kiep at ${def.palace}`,
    );

    if (def.tailClass === 'PURE_KONG_JIE') pureCount += matchingCandidates.length;
    else compoundCount += matchingCandidates.length;

    const unitSummaries = matchingCandidates.map((c) => {
      const p2 = c.conditionsAndExceptions?.p2Unit;
      const hasPredicateSisha = Array.isArray(p2?.predicate?.items)
        ? p2.predicate.items.some((item) => item.op === 'supset_sisha' || item.op === 'supgrp_cohost_sisha')
        : false;
      const predicateUnresolvedKey = Array.isArray(p2?.predicate?.items)
        ? p2.predicate.items.find((item) => item.op === 'unresolved')?.key ?? null
        : null;
      return {
        unitId: c.unitId,
        starId: c.starId,
        cell: c.cell,
        publication: c.publication,
        registrationStatus: c.registrationStatus,
        requiredDecisionsInP2Unit: p2?.requiredDecisions ?? [],
        predicateUnresolvedKey,
        editorialVsPredicateGap:
          def.tailClass === 'COMPOUND_YANG_TUO_HUO_LING_KONG_JIE'
            ? {
                editorialMentionsSixMaleficsConjunctive: Boolean(
                  c.editorial?.paragraphs?.[0]?.includes('Kình Dương, Đà La, Hỏa Tinh, Linh Tinh'),
                ),
                p2PredicateEncodesSisha: hasPredicateSisha,
                note: 'Editorial paragraphs[0] explicitly translates all 6 malefic stars (Kình/Đà/Hỏa/Linh + Không/Kiếp), whereas p2Unit.predicate only checks star_present + supgrp_cohost + unresolved(COSTAR_MAJOR_AND_TAIL_SCOPE).',
              }
            : null,
        existingControlCount: Object.keys(c.witnesses?.engineCastControls || {}).length,
      };
    });

    clauseAudits.push({
      palace: def.palace,
      palaceNameVi: def.palaceNameVi,
      source: {
        path: J2_REL_PATH,
        headingLine: def.headingLine,
        headingText: headingActual,
        line: def.line,
        lineLfSha256,
        fullLineText: fullLine,
        clause: def.clause,
        clauseLfSha256,
      },
      tailClassification: {
        tailClass: def.tailClass,
        verbHan: def.verbHan,
        entryHeadMajorStarId: def.entryHeadMajorStarId,
        inlinePrecedingMajors: def.inlinePrecedingMajors,
      },
      empiricalEntryHeadWitness: {
        chart: emp,
        provesEntryHeadMajorPlusKongJieReachable: true,
        cleanFromSishaForCompoundSplitCheck: emp.sishaInHost.length === 0,
      },
      existingBatchCohostUnresolvedInspection: {
        chart: existingInspected,
        entryHeadMajorPresentOnExistingWitness: existingInspected.hasEntryHeadMajor,
      },
      units: unitSummaries,
    });
  }

  assertCondition(pureCount === 6 && compoundCount === 6, `Expected 6 pure + 6 compound units, got ${pureCount}/${compoundCount}`);

  const totalControls = batch.candidates.reduce(
    (sum, c) => sum + Object.keys(c.witnesses?.engineCastControls || {}).length,
    0,
  );
  assertCondition(totalControls === 36, `Expected 36 Q1 controls, got ${totalControls}`);

  const body = {
    schema: 'b3.q1-costar-major-and-tail-scope-spec/1',
    decisionId: 'OD-Q1-COSTAR-01',
    specKey: 'COSTAR_MAJOR_AND_TAIL_SCOPE',
    status: 'DRAFT_PENDING_OWNER_DECISION_INERT',
    generatedFromBaseline: {
      roadmapStage: 'Stage 7 (138 -> 150/948, +12 cells)',
      authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      supZoneActiveOnMain: activeV2Decisions.has(DK.SUP_ZONE),
      supGrpActiveOnMain: activeV2Decisions.has(DK.SUP_GRP),
      costarMajorAndTailScopeAdoptedOnMain: activeV2Decisions.has(DK.OD_Q1_COSTAR_01),
    },
    governance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      registeredInV3Release: false,
      interpretationAllowed: false,
      runtimeAuthoritySimulated: false,
      note: 'Purely analytical specification. Unlocks 0 units on its own and requires explicit Owner adoption plus MDC-SUPGRP/1 adoption and governed editorial/witness alignment.',
    },
    pinnedInputs: {
      derivedJuan2: {
        path: J2_REL_PATH,
        fileLfSha256: j2FileLfSha256,
        lineCount: 850,
      },
      batchQ1Manifest: {
        path: Q1_BATCH_REL_PATH,
        fileLfSha256: batchLfSha256,
        batchId: batch.batchId,
        candidateCount: batch.candidateCount,
        distinctCellCount: batch.distinctCellCount,
        controlCount: totalControls,
      },
      correctedRoadmap: {
        path: ROADMAP_REL_PATH,
        fileLfSha256: roadmapLfSha256,
      },
    },
    structuralSplitSummary: {
      totalQ1Units: 12,
      totalQ1Cells: 12,
      pureKongJieSubgroupQ1a: {
        unitCount: pureCount,
        cellCount: pureCount,
        palaces: ['tat_ach', 'no_boc', 'quan_loc'],
        lines: [665, 713, 745],
        clauses: ['J2:665 加空劫主疢疾心氣疾。', 'J2:713 加空劫招怨逃走。', 'J2:745 見空劫平常。'],
        requiresSupSisha: false,
        note: 'Only depends on MDC-SUPGRP/1#SUP-GRP + MDC-SUPCTX/1#SUP-ZONE (already active on main for 見/加) + Q1-C1 (major-star subject binding).',
      },
      compoundSixMaleficsSubgroupQ1b: {
        unitCount: compoundCount,
        cellCount: compoundCount,
        palaces: ['huynh_de', 'thien_di', 'dien_trach'],
        lines: [554, 688, 766],
        clauses: [
          'J2:554 加羊陀火鈴空劫克害有則欠和。',
          'J2:688 加羊陀火鈴空劫在外不安靜。',
          'J2:766 加羊陀火鈴空劫，有置有去，',
        ],
        requiresAdditionalTailRuleQ1C2: true,
        requiresEditorialAndPredicateAlignment: true,
        note: 'Classical tail explicitly lists all 6 malefic stars (羊陀火鈴空劫). Current batch-q1 p2Unit.predicate omits supset_sisha while editorial.paragraphs[0] translates all 6 malefics.',
      },
      empiricalReachability: {
        allSixPalacesReachableWithEntryHeadMajorPlusKongJie: true,
        testedPalaces: 6,
        allSixEmpiricalWitnessesCleanOfSisha: true,
      },
    },
    decisionComponents: {
      'Q1-C1': {
        title: 'Major-Star Subject Binding for J2 Co-Occurring Địa Không / Địa Kiếp Tails',
        question:
          'In derived-juan2.txt palace lines opening with an entry-head major star (紫微 on J2:554/665/688/713/766; 天府 on J2:745) and ending with an adverse 空劫 tail, which major-star host occupancy condition must be satisfied before emitting a P2 supporting reading for Địa Không / Địa Kiếp?',
        options: [
          {
            optionId: 'Q1-C1-A',
            label: 'Entry-Head Major Star Only (Strict Clause-Head Attribution)',
            rule: 'Bind strictly to the opening entry-head major star of the line (tu_vi on J2:554/665/688/713/766; thien_phu on J2:745). Co-occupying major stars named in middle sub-clauses (e.g. 天府同, 天相同, 破軍同) are NOT merged into the final tail host predicate.',
            engineeringImpact:
              'Requires updating batch-q1 predicates to encode the exact entryHeadMajorStarId check AND aligning Q1 editorial cohostMajorNote wording (removing Thiên Phủ/Thiên Tướng/Phá Quân/Liêm Trinh/Vũ Khúc disjunctions on lines where they were intermediate sub-clauses). Note: several existing Q1 cohostUnresolved fixtures (tat_ach, thien_di, no_boc, quan_loc, dien_trach) lack entryHeadMajorStarId and would evaluate NO_MATCH unless refreshed alongside empirical entryHeadMajor witnesses.',
          },
          {
            optionId: 'Q1-C1-B',
            label: 'Union of Entry-Head + Explicit Inline-Preceding Major Stars',
            rule: 'Bind to the union of the line opening entry-head major star and explicitly named inline co-occurring major stars on lines where inline sub-clauses list additional majors (requires per-line classical commentary verification for Điền Trạch J2:766 single-star tu_vi vs Huynh/Tật/Di/Nô/Quan multi-major lists).',
            engineeringImpact:
              'Requires per-line allowlisted major-star disjunction predicates (star_in_palace_any_of) verified line-by-line against primary Ming/Qing editions before editorial review.',
          },
          {
            optionId: 'Q1-C1-C',
            label: 'Recommended Safe Default (INERT / Fail-Closed UNRESOLVED Until Primary Edition Audit)',
            rule: 'Do not infer implicit major-star scoping in supporting-star single-host units without primary woodblock punctuation/indentation verification distinguishing verse-wide tails from single-subclause tails.',
            recommendedDefault: true,
            engineeringImpact:
              'Zero activation; keeps all 12 Batch Q1 units strictly WITHHELD/UNRESOLVED with exit code and live status unchanged.',
          },
        ],
      },
      'Q1-C2': {
        title: 'Pure 空劫 (Q1a) vs Compound 羊陀火鈴空劫 (Q1b) Tail Threshold',
        question:
          'How should compound J2 tails reading 加羊陀火鈴空劫 (lines 554, 688, 766; 6 cells) be evaluated relative to pure 加空劫 / 見空劫 lines (lines 665, 713, 745; 6 cells)?',
        options: [
          {
            optionId: 'Q1-C2-SPLIT-Q1A',
            label: 'Clean Split: Govern Only Pure 空劫 Q1a (6 Cells) First; Keep Compound Q1b Fail-Closed',
            rule: 'Exclude 6 compound 羊陀火鈴空劫 units (huynh_de, thien_di, dien_trach) from Batch Q1 initial activation so Q1a (tat_ach, no_boc, quan_loc = 6 cells) depends only on SUP-GRP + SUP-ZONE + Q1-C1, without inventing an unruled 6-star conjunction/disjunction semantics.',
            recommendedWhenActivating: true,
            engineeringImpact:
              'Requires splitting batch-q1-khong-kiep-j2-cohost into Q1a (6 cells, 3 lines) vs Q1b (6 cells, 3 lines) when an Owner decision activates Q1-C1.',
          },
          {
            optionId: 'Q1-C2-ALL-6',
            label: 'Conjunctive All-6-Malefic Match (SUP-GRP 空劫 + All 4 SUP-SISHA Stars Co-Present)',
            rule: 'Require dia_khong + dia_kiep AND all 4 Tứ Sát stars (kinh_duong, da_la, hoa_tinh, linh_tinh) in the host palace (or governed zone) matching current Q1 editorial "và" wording.',
            engineeringImpact:
              'Must verify chart reachability for all 6 malefic stars + entry-head major star simultaneously; adds supset_sisha conjunction to Q1b predicates.',
          },
          {
            optionId: 'Q1-C2-KONGJIE-PLUS-ANY-SISHA',
            label: 'Paired 空劫 + Any-One-Or-More Tứ Sát Intersection',
            rule: 'Require dia_khong + dia_kiep co-present plus >= 1 Tứ Sát member matching disjunctive readings of 加羊陀火鈴空劫.',
            engineeringImpact:
              'Requires explicit editorial rewrite of Q1b paragraphs/conditionVi to replace conjunctive "và" wording before fresh digest-bound review.',
          },
          {
            optionId: 'Q1-C2-HOLD',
            label: 'Fail-Closed Default (Keep Both Q1a and Q1b UNRESOLVED Until Q1-C1 + Q1-C2 Owner Ruling)',
            rule: 'Preserve full COSTAR_MAJOR_AND_TAIL_SCOPE hold across all 12 Batch Q1 units.',
            recommendedDefault: true,
            engineeringImpact: 'Zero runtime or batch mutation.',
          },
        ],
      },
    },
    clauseAndWitnessAudits: clauseAudits,
  };

  return {
    ...body,
    packageSha256: sha256Lf(canonicalJson(body)),
  };
}

export function serializeDeterministicJson(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

export function writeQ1CostarSpec(repoRoot = DEFAULT_REPO_ROOT) {
  const spec = buildQ1CostarSpec(repoRoot);
  const absPath = path.join(repoRoot, Q1_SPEC_PATH);
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  const serialized = serializeDeterministicJson(spec);
  fs.writeFileSync(absPath, serialized, 'utf8');
  return {
    path: Q1_SPEC_PATH,
    lfSha256: sha256Lf(serialized),
    packageSha256: spec.packageSha256,
    clauseCount: spec.clauseAndWitnessAudits.length,
    unitCount: spec.pinnedInputs.batchQ1Manifest.candidateCount,
    controlCount: spec.pinnedInputs.batchQ1Manifest.controlCount,
  };
}

export function verifyQ1CostarSpec(repoRoot = DEFAULT_REPO_ROOT, options = {}) {
  const errors = [];
  const checkMemo = options.checkMemo !== false;
  const expectedSpec = buildQ1CostarSpec(repoRoot);
  const absSpec = path.join(repoRoot, Q1_SPEC_PATH);

  if (!fs.existsSync(absSpec)) {
    errors.push(`Missing JSON spec: ${Q1_SPEC_PATH}`);
  } else {
    const raw = fs.readFileSync(absSpec, 'utf8');
    if (raw.includes('\r')) errors.push(`${Q1_SPEC_PATH} contains CR (\\r)`);
    if (!raw.endsWith('\n') || raw.endsWith('\n\n')) {
      errors.push(`${Q1_SPEC_PATH} must end with single LF`);
    }
    const expectedRaw = serializeDeterministicJson(expectedSpec);
    if (raw !== expectedRaw) {
      errors.push(`${Q1_SPEC_PATH} byte mismatch vs live repository inputs (run --write)`);
    }
    const parsed = JSON.parse(raw);
    const { packageSha256, ...withoutHash } = parsed;
    const recomputedHash = sha256Lf(canonicalJson(withoutHash));
    if (packageSha256 !== recomputedHash) {
      errors.push(`${Q1_SPEC_PATH} packageSha256 mismatch`);
    }
    if (
      parsed.status !== 'DRAFT_PENDING_OWNER_DECISION_INERT' ||
      parsed.governance?.publication !== 'WITHHELD' ||
      parsed.governance?.registeredInV3Release !== false ||
      parsed.governance?.interpretationAllowed !== false
    ) {
      errors.push(`${Q1_SPEC_PATH} violated strict INERT/WITHHELD governance markers`);
    }
  }

  if (checkMemo) {
    const absMemo = path.join(repoRoot, Q1_MEMO_PATH);
    if (!fs.existsSync(absMemo)) {
      errors.push(`Missing decision memo: ${Q1_MEMO_PATH}`);
    } else {
      const rawMemo = fs.readFileSync(absMemo, 'utf8');
      if (rawMemo.includes('\r')) errors.push(`${Q1_MEMO_PATH} contains CR (\\r)`);
      if (!rawMemo.endsWith('\n') || rawMemo.endsWith('\n\n')) {
        errors.push(`${Q1_MEMO_PATH} must end with single LF`);
      }
      const brokenLinks = checkMarkdownFile(absMemo, repoRoot);
      if (brokenLinks.length > 0) {
        errors.push(`${Q1_MEMO_PATH} has broken markdown links: ${JSON.stringify(brokenLinks)}`);
      }
    }
  }

  return Object.freeze({
    ok: errors.length === 0,
    errors: Object.freeze(errors),
    summary: Object.freeze({
      specPath: Q1_SPEC_PATH,
      memoChecked: checkMemo,
      packageSha256: expectedSpec.packageSha256,
      clausesAudited: expectedSpec.clauseAndWitnessAudits.length,
      pureUnits: expectedSpec.structuralSplitSummary.pureKongJieSubgroupQ1a.unitCount,
      compoundUnits: expectedSpec.structuralSplitSummary.compoundSixMaleficsSubgroupQ1b.unitCount,
      allEmpiricalWitnessesReachable:
        expectedSpec.structuralSplitSummary.empiricalReachability.allSixPalacesReachableWithEntryHeadMajorPlusKongJie,
    }),
  });
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const mode = process.argv.includes('--write') ? 'write' : 'check';
  const checkMemo = !process.argv.includes('--skip-memo-check');
  if (mode === 'write') {
    const written = writeQ1CostarSpec(DEFAULT_REPO_ROOT);
    console.log('WROTE Q1 blocker spec:', JSON.stringify(written, null, 2));
  } else {
    const res = verifyQ1CostarSpec(DEFAULT_REPO_ROOT, { checkMemo });
    if (!res.ok) {
      console.error('FAIL Q1 build-and-verify:', JSON.stringify(res.errors, null, 2));
      process.exit(1);
    }
    console.log('OK Q1 build-and-verify:', JSON.stringify(res.summary));
  }
}
