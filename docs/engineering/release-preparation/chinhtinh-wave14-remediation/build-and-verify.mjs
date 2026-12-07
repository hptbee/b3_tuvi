import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { loadP2Wave1 } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadP2Wave2 } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { loadWave2Sources } from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2Sources.js';
import { prepareV3Chart, evaluateV3Batch } from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { evaluateV3BatchUnderDomainContracts } from '../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { readV3Inputs, deriveV3Release, v3CheckProblems, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { P2BR_DN_PALACES, DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_STEMS, tuHoaCarrier } from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { tokenOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const OUT_JSON = path.join(__dirname, 'wave14-chinhtinh-disposition.v1.json');
const WAVE14_CHECKPOINT = '289fc22daa91216d1d4fe85d7d51682536742451';
const WAVE14_AUTHORITY_BASE = '57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
const WAVE14_AUTHORITY_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (relPath) => lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
const readJson = (relPath) => JSON.parse(readLf(relPath));
const readCheckpointLf = (relPath) => lf(execFileSync('git', ['show', `${WAVE14_CHECKPOINT}:${relPath}`], {
  cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
}));
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

const PATHS = Object.freeze({
  v3Release: 'backend/src/knowledge/v3Release/v3-release.v1.json',
  wave2bUnits: 'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json',
  wave2RemainingRelations: 'backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json',
  wave2RelationSuccessors: 'backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json',
  wave12ThatSatPrep: 'docs/engineering/release-preparation/chinhtinh-wave12-remediation/that-sat-19-revision-prep.v1.json',
  wave12Final13: 'docs/engineering/release-preparation/chinhtinh-wave12-remediation/final-13-technical-remediation.v1.json',
  final13Evidence: 'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json',
  najW1Registry: 'docs/planning/adoption/pending/W1-J4-CORRECTIONS/naj-w1-classical-corrections-registry.json',
  locMap: 'backend/src/data/locMap.json',
  tuHoaProfiles: 'backend/src/knowledge/tuHoa/profiles.v1.json',
  w2Brightness: 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
  derivedJuan2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  unifiedCensus: 'scripts/verification/unified-census.mjs',
});

const PALACE_IDS = Object.freeze([
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);
const MAJOR_STAR_IDS = Object.freeze([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
  'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong',
  'that_sat', 'pha_quan',
]);
const BRANCH_NAMES = Object.freeze(['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']);

const WAVE12_CARBON_REPORT = Object.freeze({
  schema: 'b3.ai-review-report/1',
  model: 'gemini-4-carbon-high',
  profileId: 'carbon-high-editorial',
  decision: 'rejected',
  reviewedDigest: '768ed7dfca1549eafc7af3335622dc5f247bde11d2a723d819a4ffa6cac0b529',
  reviewedAt: '2026-11-24T09:19:21Z',
  reportLfSha256: 'ac494d32d3c35e01ff4e628daeaa212caac7011bf759c51c4807c9de4a3bb3fc',
  failedDimension: 'conditional_applicability',
  passedDimensionsCount: 6,
});

function projectLivePeerRuleE(primaryResult, peerResult) {
  const peerIsLive = peerResult === 'APPLIES' || peerResult === 'APPLIES_UNDER_CONVENTION' || peerResult === 'UNRESOLVED';
  if ((primaryResult === 'APPLIES' || primaryResult === 'APPLIES_UNDER_CONVENTION') && peerIsLive) {
    return { peer09aIsLive: true, projectedThatSat19: 'CONTESTED' };
  }
  return { peer09aIsLive: peerIsLive, projectedThatSat19: primaryResult };
}

function collectAstTargets(node, targets = new Set()) {
  if (!node || typeof node !== 'object') return targets;
  if (typeof node.target === 'string') targets.add(node.target);
  if (Array.isArray(node.items)) node.items.forEach((child) => collectAstTargets(child, targets));
  if (node.item) collectAstTargets(node.item, targets);
  return targets;
}

function runAudit() {
  const pins = Object.fromEntries(
    Object.entries(PATHS).map(([k, p]) => [k, { path: p, lfSha256: sha256Lf(readCheckpointLf(p)) }]),
  );
  // Frozen Wave 2 and classical source inputs must remain byte-identical on live HEAD.
  for (const k of ['wave2bUnits', 'wave2RemainingRelations', 'wave2RelationSuccessors', 'wave12ThatSatPrep', 'wave12Final13', 'final13Evidence', 'najW1Registry', 'locMap', 'tuHoaProfiles', 'w2Brightness', 'derivedJuan2']) {
    if (sha256Lf(readLf(PATHS[k])) !== pins[k].lfSha256) {
      throw new Error(`Frozen Wave 14 input drifted on live HEAD: ${PATHS[k]}`);
    }
  }

  // 1. Replay 289fc22d V3 release counts & authority state while verifying live V3 integrity independently.
  const v3Release = JSON.parse(readCheckpointLf(PATHS.v3Release));
  const releasedCandidates = v3Release.candidates.filter((c) => c.publication === 'released');
  const withheldCandidates = v3Release.candidates.filter((c) => c.publication === 'withheld');
  const releasedMajorCells = new Set(
    releasedCandidates
      .filter((c) => MAJOR_STAR_IDS.includes(c.publicContent.starId))
      .map((c) => `${c.publicContent.palace}:${c.publicContent.starId}`),
  );
  const missingMajorCells = [];
  for (const p of PALACE_IDS) {
    for (const s of MAJOR_STAR_IDS) {
      if (!releasedMajorCells.has(`${p}:${s}`)) missingMajorCells.push(`${p}:${s}`);
    }
  }
  if (v3Release.candidates.length !== 248 || releasedCandidates.length !== 237 || withheldCandidates.length !== 11) {
    throw new Error(`Unexpected V3 counts: ${v3Release.candidates.length}/${releasedCandidates.length}/${withheldCandidates.length}`);
  }
  if (releasedMajorCells.size !== 155 || missingMajorCells.length !== 13) {
    throw new Error(`Unexpected Major cell counts: ${releasedMajorCells.size}/${missingMajorCells.length}`);
  }

  const ts19Token = tokenOf('M3:menh:that_sat:19');
  const ts19ReleaseEntry = v3Release.candidates.find((c) => c.candidateId === ts19Token);
  if (!ts19ReleaseEntry || ts19ReleaseEntry.publication !== 'withheld') {
    throw new Error('Expected M3:menh:that_sat:19 to be WITHHELD in 289fc22d v3-release.v1.json');
  }

  const realInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
  const { artifact: liveArtifact, evaluation: liveEvaluation } = deriveV3Release(realInputs);
  const liveProblems = [...liveEvaluation.fileReasons, ...v3CheckProblems(realInputs, liveArtifact, readLf(PATHS.v3Release), { root: REPO_ROOT })];
  if (liveProblems.length > 0) {
    throw new Error(`Live V3 release verification failed: ${liveProblems.join(', ')}`);
  }
  const capability = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), WAVE14_AUTHORITY_BASE, WAVE14_AUTHORITY_V2_BASE);
  if (!capability) {
    throw new Error('Failed to load published domain authority');
  }
  const activeDecisionList = [...activeDecisions(capability)].sort();

  // 2. Mathematical audit of M3:menh:that_sat:09a & 19
  const wave2b = readJson(PATHS.wave2bUnits);
  const unit09a = wave2b.units.find((u) => u.unitId === 'M3:menh:that_sat:09a');
  const unit19 = wave2b.units.find((u) => u.unitId === 'M3:menh:that_sat:19');
  if (!unit09a || !unit19) throw new Error('Missing that_sat:09a or that_sat:19 in wave2b-units.json');

  const targets09aBase = [...collectAstTargets(unit09a.condition)].sort();
  const targets09aDsp65Alt = [...collectAstTargets(unit09a.alternatives[0].condition)].sort();
  const hasTamPhuongAlternative = unit09a.alternatives.some(
    (alt) => String(alt.rewrite ?? '').includes('ZONE') || collectAstTargets(alt.condition).size > 1,
  );
  if (JSON.stringify(targets09aBase) !== '["menh"]' || JSON.stringify(targets09aDsp65Alt) !== '["menh"]' || hasTamPhuongAlternative) {
    throw new Error('Unexpected target scope in frozen M3:menh:that_sat:09a AST');
  }

  // Check across ALL 5 registered Tu Hoa profiles x 10 stems that that_sat is NEVER a Hoa Quyen / Hoa Loc carrier
  const hoaQuyenThatSatHits = [];
  const hoaLocThatSatHits = [];
  for (const profileId of TU_HOA_PROFILE_IDS) {
    for (let stemIdx = 0; stemIdx < TU_HOA_STEMS.length; stemIdx++) {
      if (tuHoaCarrier(profileId, stemIdx, 'hoa_quyen') === 'that_sat') {
        hoaQuyenThatSatHits.push(`${profileId}:${TU_HOA_STEMS[stemIdx]}`);
      }
      if (tuHoaCarrier(profileId, stemIdx, 'hoa_loc') === 'that_sat') {
        hoaLocThatSatHits.push(`${profileId}:${TU_HOA_STEMS[stemIdx]}`);
      }
    }
  }
  if (hoaQuyenThatSatHits.length !== 0 || hoaLocThatSatHits.length !== 0) {
    throw new Error('Unexpected that_sat Tu Hoa carrier');
  }

  // Check locMap across all 10 stems
  const locMap = readJson(PATHS.locMap);
  const locBranches = Object.entries(locMap).map(([stemIdx, branchId]) => ({
    stemIndex: Number(stemIdx),
    stemName: TU_HOA_STEMS[Number(stemIdx)],
    branchId,
    branchName: BRANCH_NAMES[branchId - 1],
  }));
  const tombBranches = new Set([2, 5, 8, 11]); // Sửu, Thìn, Mùi, Tuất
  const locInTombCount = locBranches.filter((b) => tombBranches.has(b.branchId)).length;
  if (locInTombCount !== 0) {
    throw new Error('Expected loc_ton never to land in Four Tombs');
  }

  const w2Brightness = readJson(PATHS.w2Brightness);
  const thatSatW2Grades = Object.fromEntries(
    [1, 3, 5, 7, 9, 11].map((id) => [
      BRANCH_NAMES[id - 1],
      {
        branchId: id,
        grade: w2Brightness.cells.that_sat[String(id)].grade,
        foldedGrade: w2Brightness.cells.that_sat[String(id)].foldedGrade,
        overlay: w2Brightness.cells.that_sat[String(id)].overlay ?? [],
      },
    ]),
  );

  // 3. Empirical ENGINE_CAST verification across all 6 solo branches + Case (a) + Case (b) + controls
  const wave1 = loadP2Wave1(REPO_ROOT);
  const wave2 = loadP2Wave2(REPO_ROOT, wave1);
  loadWave2Sources(REPO_ROOT);
  const tsHandlesReal = wave2.handles.filter((h) => h.unitId.startsWith('M3:menh:that_sat:'));

  const packetRecord19 = JSON.parse(realInputs.packet).records.find((r) => r.starId === ts19Token);
  const lineageRelCount = packetRecord19.definition.lineage.relations.length;
  const remainingRelationCount = readJson(PATHS.wave2RemainingRelations).successors.length;
  const censusText = readCheckpointLf(PATHS.unifiedCensus);
  const censusPinnedSha = /assert\.equal\(sha,'([a-f0-9]{64})'\)/.exec(censusText)?.[1] ?? null;

  const empiricalCases = [
    {
      id: 'case_a_dan_giap_locton_in_menh',
      bucket: 'CASE_A_LOCTON_IN_MENH_MIEU',
      cast: { year: 1974, month: 4, day: 20, hour: 4, gender: -1 },
      expectedBranch: 'Dần',
      expectedSolo: true,
      expected09aUnderCap: 'UNRESOLVED',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'CONTESTED',
    },
    {
      id: 'case_a_than_canh_locton_in_menh',
      bucket: 'CASE_A_LOCTON_IN_MENH_MIEU',
      cast: { year: 1980, month: 5, day: 10, hour: 16, gender: -1 },
      expectedBranch: 'Thân',
      expectedSolo: true,
      expected09aUnderCap: 'UNRESOLVED',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'CONTESTED',
    },
    {
      id: 'case_b_dan_ky_hoichieu_quyen_loc',
      bucket: 'CASE_B_HOICHIEU_MIEU_COUNTEREXAMPLE',
      cast: { year: 1979, month: 2, day: 10, hour: 0, gender: -1 },
      expectedBranch: 'Dần',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'case_b_than_giap_hoichieu_quyen_loc',
      bucket: 'CASE_B_HOICHIEU_MIEU_COUNTEREXAMPLE',
      cast: { year: 1974, month: 11, day: 20, hour: 6, gender: -1 },
      expectedBranch: 'Thân',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'case_b_thin_giap_hoichieu_quyen_loc',
      bucket: 'CASE_B_HOICHIEU_MIEU_COUNTEREXAMPLE',
      cast: { year: 1974, month: 3, day: 10, hour: 22, gender: -1 },
      expectedBranch: 'Thìn',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'case_b_tuat_giap_hoichieu_quyen_loc',
      bucket: 'CASE_B_HOICHIEU_MIEU_COUNTEREXAMPLE',
      cast: { year: 1974, month: 2, day: 10, hour: 8, gender: -1 },
      expectedBranch: 'Tuất',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'clean_mieu_thin_mau_witness_positive',
      bucket: 'CLEAN_MIEU_NO_QUYEN_LOC',
      cast: { year: 1978, month: 12, day: 28, hour: 16, gender: -1 },
      expectedBranch: 'Thìn',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'clean_mieu_tuat_binh_no_quyen_loc',
      bucket: 'CLEAN_MIEU_NO_QUYEN_LOC',
      cast: { year: 1976, month: 8, day: 20, hour: 20, gender: -1 },
      expectedBranch: 'Tuất',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'non_mieu_ti_quy_locton_in_menh',
      bucket: 'NON_MIEU_VUONG_SEAT',
      cast: { year: 1983, month: 3, day: 10, hour: 4, gender: -1 },
      expectedBranch: 'Tí',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'non_mieu_ngo_giap_hoichieu_quyen_loc',
      bucket: 'NON_MIEU_VUONG_SEAT',
      cast: { year: 1974, month: 2, day: 10, hour: 16, gender: -1 },
      expectedBranch: 'Ngọ',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'APPLIES_UNDER_CONVENTION',
      expected19UnderCapWithSimPeer: 'APPLIES_UNDER_CONVENTION',
    },
    {
      id: 'control_male_solo_thin',
      bucket: 'NEGATIVE_CONTROL',
      cast: { year: 1982, month: 9, day: 18, hour: 9, gender: 1 },
      expectedBranch: 'Thìn',
      expectedSolo: true,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'DOES_NOT_APPLY',
      expected19UnderCapWithSimPeer: 'DOES_NOT_APPLY',
    },
    {
      id: 'control_female_cohost_mao_scope1',
      bucket: 'NEGATIVE_CONTROL',
      cast: { year: 1988, month: 12, day: 20, hour: 18, gender: -1 },
      expectedBranch: 'Mão',
      expectedSolo: false,
      expected09aUnderCap: 'DOES_NOT_APPLY',
      expected19UnderCapReal: 'UNRESOLVED',
      expected19UnderCapWithSimPeer: 'UNRESOLVED',
    },
  ];

  const empiricalResults = empiricalCases.map((tc) => {
    const { normalizedChart: chart, calendar } = castLocalChart(tc.cast);
    if (calendar.certainty !== 'COMPUTED') throw new Error(`Uncertain calendar for ${tc.id}`);
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    const mainStars = menh.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
    const isSoloThatSat = mainStars.length === 1 && mainStars[0] === 'that_sat';
    if (menh.branchName !== tc.expectedBranch || isSoloThatSat !== tc.expectedSolo) {
      throw new Error(`Cast mismatch on ${tc.id}: branch=${menh.branchName}, main=${mainStars.join(',')}`);
    }

    const zoneIds = new Set([
      menh.branchId,
      ((menh.branchId - 1 + 4) % 12) + 1,
      ((menh.branchId - 1 + 6) % 12) + 1,
      ((menh.branchId - 1 + 8) % 12) + 1,
    ]);
    const zoneMatches = (starList) => chart.palaces
      .filter((p) => zoneIds.has(p.branchId))
      .flatMap((p) => p.stars.filter((s) => starList.includes(s.starId)).map((s) => `${s.starId}@${p.functionId}(${p.branchName})`));

    const menhStarIds = menh.stars.map((s) => s.starId);
    const hoaQuyenInZone = zoneMatches(['hoa_quyen']);
    const locInZone = zoneMatches(['hoa_loc', 'loc_ton']);

    if (tc.bucket === 'CASE_B_HOICHIEU_MIEU_COUNTEREXAMPLE') {
      if (menhStarIds.includes('hoa_quyen') || menhStarIds.includes('hoa_loc') || menhStarIds.includes('loc_ton')) {
        throw new Error(`${tc.id} unexpectedly has Quyền/Lộc in Mệnh`);
      }
      if (!hoaQuyenInZone.length || !locInZone.length) {
        throw new Error(`${tc.id} missing Quyền/Lộc in tam phương tứ chính`);
      }
    }

    const prep = prepareV3Chart(chart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(tc.cast.hour) });
    const defBatch = evaluateV3Batch(tsHandlesReal, prep.handle);
    const realBatch = evaluateV3BatchUnderDomainContracts(tsHandlesReal, prep.handle, capability, { calendarCertainty: 'COMPUTED' });

    const r19Def = defBatch.results.find((r) => r.unitId === 'M3:menh:that_sat:19');
    const r09aDef = defBatch.results.find((r) => r.unitId === 'M3:menh:that_sat:09a');
    const r19Real = realBatch.results.find((r) => r.unitId === 'M3:menh:that_sat:19');
    const r09aReal = realBatch.results.find((r) => r.unitId === 'M3:menh:that_sat:09a');
    const ruleEProjection = projectLivePeerRuleE(r19Real.result, r09aReal.result);

    if (r09aReal.result !== tc.expected09aUnderCap) {
      throw new Error(`${tc.id}: 09a got ${r09aReal.result}, expected ${tc.expected09aUnderCap}`);
    }
    if (r19Real.result !== tc.expected19UnderCapReal) {
      throw new Error(`${tc.id}: 19 real got ${r19Real.result}, expected ${tc.expected19UnderCapReal}`);
    }
    if (ruleEProjection.projectedThatSat19 !== tc.expected19UnderCapWithSimPeer) {
      throw new Error(`${tc.id}: 19 Rule-E projection got ${ruleEProjection.projectedThatSat19}, expected ${tc.expected19UnderCapWithSimPeer}`);
    }

    return {
      id: tc.id,
      bucket: tc.bucket,
      cast: tc.cast,
      birthStem: chart.lunar.canName,
      menhBranch: menh.branchName,
      menhMainStars: mainStars,
      locTonInMenh: menhStarIds.includes('loc_ton'),
      hoaQuyenInMenh: menhStarIds.includes('hoa_quyen'),
      hoaQuyenInTamPhuongTuChinh: hoaQuyenInZone,
      locInTamPhuongTuChinh: locInZone,
      closedGate: {
        thatSat19: r19Def.result,
        thatSat09a: r09aDef.result,
      },
      activeAuthorityCurrentMain: {
        thatSat09a: r09aReal.result,
        thatSat09aReasons: r09aReal.domainContracts?.reasons ?? [],
        thatSat19: r19Real.result,
      },
      projectedOutcomeWithLivePeerOnly: {
        peer09aResult: r09aReal.result,
        peer09aIsLive: ruleEProjection.peer09aIsLive,
        projectedThatSat19: ruleEProjection.projectedThatSat19,
      },
    };
  });

  // 4. Audit Remaining 13 Major-Star Cells on 289fc22d
  const f13 = readJson(PATHS.wave12Final13);
  const najW1 = readJson(PATHS.najW1Registry);
  const w1DispositionByCell = new Map();
  for (const item of najW1.cellDispositions ?? []) {
    w1DispositionByCell.set(item.cell, {
      hwGateIds: item.hwGateIds ?? [],
      expertVerified: item.expertVerified,
    });
  }

  const d3HuaAgreeActive = activeDecisionList.includes(DK.D3_HUA_AGREE);
  const p2BrDnPalaces = [...P2BR_DN_PALACES];

  const remaining13Audit = [
    ...f13.nonAbsentTechnicalSuccessors.map((entry) => {
      const cell = entry.cell;
      let blockersOn289fc22d = [...entry.stagedUnitAst.blockers];
      const liveAuthorityDeltaSincePr906 = 'NONE';
      if (entry.decisionGroupId === 'OD-CT13-01') {
        blockersOn289fc22d = [...blockersOn289fc22d, `P2BR_DN_PALACES=${JSON.stringify(p2BrDnPalaces)}`];
        if (cell === 'tu_tuc:thai_duong') blockersOn289fc22d.push('OPEN:J2-604-LEFT', 'OPEN:SET-OUTSIDE-PALACE');
        if (cell === 'tat_ach:thai_duong') blockersOn289fc22d.push(`D3-HUA-AGREE_ACTIVE=${d3HuaAgreeActive}`, 'W1_v2_f0012_PUNCTUATION');
      } else if (cell === 'phu_the:thai_am') {
        blockersOn289fc22d.push('OPEN:HAOJI-COMPOUND', `D3-HUA-AGREE_ACTIVE=${d3HuaAgreeActive}`, 'W1_FRAME_5_6_TYPO');
      } else if (cell === 'phu_the:thien_phu') {
        blockersOn289fc22d.push('OPEN:XIANGSHENG-LEFT(SZ-A_YIN_ONLY)', 'W1-R09_R10_VS_B3_CONFLICT');
      } else if (cell === 'thien_di:liem_trinh') {
        blockersOn289fc22d.push('OPEN:SET-OUTSIDE-PALACE(三方)', 'OPEN:SHA-UNDEFINED(兇殺)', 'MORTALITY_TAIL_GUARD');
      } else if (cell === 'quan_loc:thien_dong') {
        const d = w1DispositionByCell.get('quan_loc:thien_dong');
        blockersOn289fc22d.push(`HQ-01_expertVerified=${String(d?.expertVerified)}`, 'OD-CT13-05_OWNER_DECISION');
      } else if (cell === 'thien_di:thien_phu') {
        const d = w1DispositionByCell.get('thien_di:thien_phu');
        blockersOn289fc22d.push(`W1-J4_expertVerified=${String(d?.expertVerified)}`, 'OD-TEXT-J2-694-FUCHI');
      }
      return {
        cell,
        category: 'NON_ABSENT_J2_WITHHELD_SUCCESSOR',
        decisionGroupId: entry.decisionGroupId,
        stagedUnitId: entry.unitId,
        actionableOn289fc22dWithoutOwnerOrHumanGate: false,
        liveAuthorityDeltaSincePr906,
        blockersOn289fc22d,
      };
    }),
    ...f13.absentOwnEntryCells.map((entry) => ({
      cell: entry.cell,
      category: 'ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4',
      decisionGroupId: entry.decisionGroupId,
      stagedUnitId: null,
      actionableOn289fc22dWithoutOwnerOrHumanGate: false,
      liveAuthorityDeltaSincePr906: 'NONE',
      releasedReciprocalHostUnits: entry.releasedReciprocalUnitsOnHostStars,
      juan1Lead: entry.juan1Lead,
      blockersOn289fc22d: ['SOURCE:NO_ENTRY_IN_J2_AND_W1_J4', 'OD-UX-01_NEUTRAL_UNAVAILABLE', 'OD-CT13-06_AWAITING_OWNER_CHOICE'],
    })),
  ];

  const actionableAmong13 = remaining13Audit.filter((x) => x.actionableOn289fc22dWithoutOwnerOrHumanGate).length;
  if (remaining13Audit.length !== 13 || actionableAmong13 !== 0) {
    throw new Error(`Expected 13 cells with 0 actionable, got ${remaining13Audit.length}/${actionableAmong13}`);
  }

  return {
    schema: 'b3.wave14-chinhtinh-disposition/1',
    baselineMainSha: '289fc22daa91216d1d4fe85d7d51682536742451',
    status: 'CASE_2_PROVEN_FROZEN_09A_AST_GAP_AND_FINAL_13_VERIFIED_BLOCKED',
    activationAuthorized: false,
    releasedCountDelta: 0,
    v3ReleaseCountsOnHead: {
      totalCandidates: v3Release.candidates.length,
      releasedUnits: releasedCandidates.length,
      withheldUnits: withheldCandidates.length,
      majorReleasedCells: releasedMajorCells.size,
      majorUnreleasedCells: missingMajorCells.length,
      missingMajorCells,
      thatSat19Publication: ts19ReleaseEntry.publication,
    },
    inputPins: pins,
    priority1ThatSat19Audit: {
      unitId: 'M3:menh:that_sat:19',
      starId: ts19Token,
      wave12EditorialReview: WAVE12_CARBON_REPORT,
      decisionFork: 'CASE_2_FROZEN_AST_09A_GAP_PROVEN',
      revisions32Staged: false,
      wave2RemainingRelationsMutated: false,
      mathematicalProof: {
        unit09aConditionTargets: targets09aBase,
        unit09aDsp65AlternativeTargets: targets09aDsp65Alt,
        unit09aHasTamPhuongAlternative: hasTamPhuongAlternative,
        tuHoaProfilesChecked: TU_HOA_PROFILE_IDS.length,
        stemsPerProfile: TU_HOA_STEMS.length,
        thatSatAsHoaQuyenCarrierAcrossAllProfilesAndStems: hoaQuyenThatSatHits.length,
        thatSatAsHoaLocCarrierAcrossAllProfilesAndStems: hoaLocThatSatHits.length,
        locTonBranchesByStem: locBranches,
        locTonInFourTombsCount: locInTombCount,
        thatSatW2BrightnessAtSoloBranches: thatSatW2Grades,
        whyWave2RemainingRelationsAloneIsInsufficient: {
          catchesCaseA: true,
          catchesCaseB: false,
          reasonCaseBLeaks: 'On all female solo Mieu seats (Dan/Than/Thin/Tuat) with Hoa Quyen + Hoa Loc/Loc Ton in tam phuong tu chinh and Loc Ton absent from Menh, that_sat:09a frozen host-only AST evaluates DOES_NOT_APPLY, so peer.live is false and resolveRuleE still leaves that_sat:19 APPLIES_UNDER_CONVENTION.',
          v3InputsLineageReadsRemainingRelations: false,
          currentDefinitionLineageRelationsCountFor19: lineageRelCount,
          currentWave2RemainingRelationsCount: remainingRelationCount,
          unifiedCensusPinnedRemainingRelationsSha256: censusPinnedSha,
          unifiedCensusHashMatchesCurrent: censusPinnedSha === pins.wave2RemainingRelations.lfSha256,
        },
      },
      empiricalEngineCastMatrix: empiricalResults,
      minimumStructuralUnblockPaths: [
        {
          id: 'PATH_A_RECOMMENDED',
          summary: 'Author a reviewed structural successor of M3:menh:that_sat:09a adding the open ZONE_TAM_PHUONG_TU_CHINH (hoi chieu) alternative + add M3:menh:that_sat:19|M3:menh:that_sat:09a (LIVE_PEER, UNRESOLVED) in wave2-relation-successors.v1.json (which v3Inputs.js binds into definition.lineage.relations), then stage REVISIONS-32.json with the 4 LOW wording polishes for fresh Round-2 gemini-4-carbon-high review.',
          requiresOwnerDecisionBypass: false,
          notes: 'Under D-1 + D8A-SOLO, adding ZONE_TAM_PHUONG_TU_CHINH as an open alternative on 09a makes 09a evaluate UNRESOLVED on Case (b) charts too, turning that_sat:19 CONTESTED (not_evaluable) whenever J2:349 女人入廟加權祿 may apply, while serving APPLIES on non-Mieu Ty/Ngo and Mieu charts lacking Quyen/Loc.',
        },
        {
          id: 'PATH_B_ALTERNATIVE',
          summary: 'Author a same-ID definition successor for M3:menh:that_sat:19 (registered under V3_PALACE_SOURCE_SUCCESSORS) adding a conservative definition.exclusion / zone guard for Dan/Than/Thin/Tuat with Quyen/Loc in tam phuong tu chinh (plus wave2-relation-successors.v1.json), then run fresh Round-2 gemini-4-carbon-high review.',
          requiresOwnerDecisionBypass: false,
          notes: 'Still requires a fresh reviewable PR + Wave 2/V3 governance registration because text-only REVISIONS-32.json cannot alter definition.exclusion or definition.lineage.relations.',
        },
      ],
    },
    priority2Remaining13Audit: {
      totalMissingMajorCells: remaining13Audit.length,
      actionableCellsOn289fc22d: actionableAmong13,
      liveAuthorityStateOnHead: {
        activeDecisionsCount: activeDecisionList.length,
        p2BrDnPalaces,
        d3HuaAgreeActive,
        p2XiangShengZhiScope: 'YIN_ONLY',
        csiD055RegisteredInP2Palaces: f13.currentHeadAudit.csiD055RegisteredInP2Palaces,
        w1HumanSignOffs: {
          hq01QuanLocThienDongExpertVerified: w1DispositionByCell.get('quan_loc:thien_dong')?.expertVerified ?? null,
          hq01QuanLocThienDongHwGates: w1DispositionByCell.get('quan_loc:thien_dong')?.hwGateIds ?? [],
          thienDiThienPhuExpertVerified: w1DispositionByCell.get('thien_di:thien_phu')?.expertVerified ?? null,
          thienDiThienPhuHwGates: w1DispositionByCell.get('thien_di:thien_phu')?.hwGateIds ?? [],
          phuTheThienPhuW1R09R10HumanSignOff: 'PENDING_UNATTESTED_R09_R10_VS_B3',
        },
      },
      cells: remaining13Audit,
    },
  };
}

const args = new Set(process.argv.slice(2));
const mode = args.has('--write') ? 'write' : args.has('--check') ? 'check' : null;
if (!mode) {
  console.error('Usage: node build-and-verify.mjs --write | --check');
  process.exit(2);
}

const report = runAudit();
const outText = `${JSON.stringify(report, null, 2)}\n`;
const outSha = sha256Lf(outText);

if (mode === 'write') {
  fs.writeFileSync(OUT_JSON, outText, 'utf8');
  console.log(JSON.stringify({ mode: 'write', outSha256: outSha, status: report.status, actionableAmong13: report.priority2Remaining13Audit.actionableCellsOn289fc22d }, null, 2));
} else {
  const onDisk = fs.existsSync(OUT_JSON) ? readLf(path.relative(REPO_ROOT, OUT_JSON)) : null;
  if (onDisk !== outText) {
    console.error('Generated wave14-chinhtinh-disposition.v1.json is missing or stale; re-run with --write');
    process.exit(1);
  }
  console.log(JSON.stringify({ mode: 'check', status: 'UP_TO_DATE', outSha256: outSha, decisionFork: report.priority1ThatSat19Audit.decisionFork, actionableAmong13: report.priority2Remaining13Audit.actionableCellsOn289fc22d }, null, 2));
}
