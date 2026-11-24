import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../..');
const OUT_PATH = path.join(__dirname, 'chinh-tinh-final-13-evidence.v1.json');

const EVIDENCE_STATES = Object.freeze([
  'VERIFIED',
  'PARTIALLY_VERIFIED',
  'CONFLICTED',
  'SOURCE_INACCESSIBLE',
  'INSUFFICIENT_EVIDENCE',
  'HUMAN_VERIFICATION_REQUIRED',
  'OWNER_DECISION_REQUIRED',
]);

const PALACE_IDS = Object.freeze([
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);

const MAJOR_STAR_IDS = Object.freeze([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
  'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong',
  'that_sat', 'pha_quan',
]);

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (relPath) => lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const W2_PATH = 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json';
const V3_RELEASE_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const BASELINE_MAIN_SHA = '7dea1dd038c2711251d2290be3a28f4d4aacaf05';

function extractBaseline(v3, j2Lines, w2Data) {
  const releasedMajorCells = new Set();
  const releasedCoHostPairs = [];
  const releasedSupCells = new Set();
  let releasedTotal = 0;
  let withheldTotal = 0;
  let releasedSupUnits = 0;

  for (const c of v3.candidates) {
    if (c.publication === 'released') {
      releasedTotal++;
      const uid = Buffer.from(c.candidateId.slice(4), 'base64url').toString('utf8');
      const { starId, palace, cohostStarIds } = c.publicContent;
      if (MAJOR_STAR_IDS.includes(starId)) {
        releasedMajorCells.add(`${palace}:${starId}`);
      } else {
        releasedSupCells.add(`${palace}:${starId}`);
        releasedSupUnits++;
      }
      if (Array.isArray(cohostStarIds) && cohostStarIds.length > 0) {
        releasedCoHostPairs.push({ unitId: uid, starId, palace, cohostStarIds });
      }
    } else {
      withheldTotal++;
    }
  }

  const missingMajorCells = [];
  for (const p of PALACE_IDS) {
    for (const s of MAJOR_STAR_IDS) {
      const cell = `${p}:${s}`;
      if (!releasedMajorCells.has(cell)) missingMajorCells.push(cell);
    }
  }

  if (v3.candidates.length !== 229 || releasedTotal !== 218 || withheldTotal !== 11) {
    throw new Error(`Unexpected V3 baseline counts: ${releasedTotal}/${v3.candidates.length} released, ${withheldTotal} withheld`);
  }
  if (releasedMajorCells.size !== 155 || missingMajorCells.length !== 13) {
    throw new Error(`Unexpected Chinh Tinh cell counts: ${releasedMajorCells.size} released, ${missingMajorCells.length} missing`);
  }
  if (j2Lines.length !== 850) {
    throw new Error(`Expected derived-juan2.txt to have 850 lines, got ${j2Lines.length}`);
  }

  const extractGrades = (starId) => Object.fromEntries(
    Object.entries(w2Data.cells[starId]).map(([branch, info]) => [
      branch,
      info.foldedGrade ? `${info.rawLabel} -> ${info.foldedGrade}` : info.rawLabel,
    ])
  );

  return {
    v3,
    releasedTotal,
    withheldTotal,
    releasedMajorCount: releasedMajorCells.size,
    missingMajorCells,
    releasedSupUnits,
    releasedSupCellsCount: releasedSupCells.size,
    releasedCoHostPairs,
    w2Grades: {
      thai_duong: extractGrades('thai_duong'),
      thai_am: extractGrades('thai_am'),
      thien_dong: extractGrades('thien_dong'),
    },
  };
}

function j2Ref(j2Lines, lineNum, role) {
  const verbatim = j2Lines[lineNum - 1];
  if (typeof verbatim !== 'string' || !verbatim.trim()) {
    throw new Error(`Missing J2 line ${lineNum}`);
  }
  return {
    source: 'J2',
    path: J2_PATH,
    line: lineNum,
    lfLineSha256: sha256Lf(verbatim),
    hashMethod: 'LF_SPAN_NO_TERMINAL_LF',
    verbatim,
    role,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
  };
}

function auditCorpusFiles() {
  const specs = [
    { path: J2_PATH, edition: 'Qing/modern digital mirror (Wikisource rev1963110 / iztro-docs -> OpenCC s2tw)', kind: 'J2_PALACE_SECTION' },
    { path: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', edition: 'Qing/modern digital mirror (Juan 3)', kind: 'J3_LIMIT_AND_VERSE_CORPUS' },
    { path: 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt', edition: 'Wikisource rev1963110 excerpt', kind: 'QING_DIGITAL_EXCERPT' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt', edition: 'Ming Baohetang print (NAJ 子060-0001 W1)', kind: 'W1_TRANSCRIPTION' },
    { path: 'docs/knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt', edition: 'Quanshu Juan 1 Q&A (digital excerpt)', kind: 'J1_QA_EXCERPT' },
    { path: 'docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt', edition: 'Quanshu Juan 1 Q&A (digital excerpt)', kind: 'J1_QA_EXCERPT' },
    { path: 'docs/engineering/release-preparation/thien-luong-tat-ach-j1/README.md', edition: 'Wikisource Juan 1 locator note', kind: 'RESEARCH_LOCATOR_ONLY' },
  ];

  return specs.map((s) => {
    const text = readLf(s.path);
    return {
      path: s.path,
      edition: s.edition,
      kind: s.kind,
      lfSha256: sha256Lf(text),
      lineCount: text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    };
  });
}

function pinRef(relPath) {
  return {
    path: relPath,
    lfSha256: sha256Lf(readLf(relPath)),
  };
}

function findReleasedHosts(releasedCoHostPairs, palace, cohostStar, hosts) {
  return hosts.map((hostStar) => ({
    hostStarId: hostStar,
    releasedHostUnits: releasedCoHostPairs
      .filter((x) => x.palace === palace && x.starId === hostStar && x.cohostStarIds.includes(cohostStar))
      .map((x) => x.unitId),
  }));
}

function buildPayload() {
  const j2Text = readLf(J2_PATH);
  const j2Lines = j2Text.split('\n');
  const w2Data = JSON.parse(readLf(W2_PATH));
  // Later V3 releases do not change the counts or digest of the historical evidence.
  const baselineRelease = execFileSync('git', ['--no-replace-objects', 'show', `${BASELINE_MAIN_SHA}:${V3_RELEASE_PATH}`], {
    cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
  });
  const base = extractBaseline(JSON.parse(baselineRelease), j2Lines, w2Data);

  const cells = [
    {
      cell: 'huynh_de:thai_duong',
      starId: 'thai_duong',
      palace: 'huynh_de',
      matrixClass: 'BD1',
      decisionGroupId: 'OD-CT13-01',
      evidenceStatus: 'OWNER_DECISION_REQUIRED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 556, 'Primary J2 Huynh Đệ Thái Dương entry (太陽廟旺三人…與巨門同無殺加有三人，太陰同五人，陷地，不和欠力，加羊陀火鈴空劫更克減半)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        status: 'PLATE_SCOPE_NOT_CONTROLLING_ON_BLOCKER',
        note: 'Even if J2:556 matches W1 wording, the blocker is OD-D1D6-P2-01 Q3 restricting P2-BR-DN to no_boc and tai_bach.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 561, 'Reciprocal Thái Âm entry at Huynh Đệ (太陽同亦五六人…)'),
        j2Ref(j2Lines, 563, 'Reciprocal Cự Môn entry at Huynh Đệ (太陽同加左右昌曲有三人 — adds 左右昌曲 condition absent from J2:556 無殺)'),
      ],
      existingEvidence: [
        'Primary J2:556 verified verbatim with full W2 brightness table for Thái Dương (Dần=旺, Thân=得地, Sửu=陷, Mùi=得地).',
        'Non-DN operands cleared: MDC-P2BR/1#P2-BR and MDC-P2SETS/1#P2-SHA/#P2-SISHA/#P2-KONG/#P2-KIAN are already active.',
      ],
      missingEvidence: [
        'Owner widening of MDC-P2BR/1#P2-BR-DN beyond no_boc/tai_bach (or explicit rule for co-host limbs against unguarded 陷地 tails).',
      ],
      conflictingEvidence: [
        'J2:556 與巨門同無殺加有三人 requires only absence of 殺, whereas reciprocal J2:563 (Cự Môn) requires 加左右昌曲有三人.',
        'J2:556 太陰同五人 sits at Sửu/Mùi, where W2 grades Thái Dương 陷 at Sửu, directly invoking the adverse tail 陷地，不和欠力.',
      ],
      sourceReliability: 'PARTIAL_TRANSMISSION: derived-juan2.txt (Qing/Wikisource line), sourceAuthentication: UNRESOLVED, rights: UNRESOLVED.',
      historicalLimitations: 'Classical sibling-count wording; OD-INTERP-01 forbids weakening adverse 陷地，不和欠力 tails or turning counts into certainty.',
      humanVerificationRequired: 'None for opening blocker; standard independent editorial review required once unblocked.',
      currentAuthorizationStatus: 'MDC-P2BR/1#P2-BR-DN excludes huynh_de per OD-D1D6-P2-01 Q3; runtime emits DN_GRADE_OPEN -> UNRESOLVED.',
      activeBlockers: ['OPEN:TD-DN-GRADE-P2'],
      smallestNextResearchAction: 'Owner selection on OD-CT13-01 (Q-TD-DN-P2) before authoring/submitting any unit.',
    },
    {
      cell: 'tu_tuc:thai_duong',
      starId: 'thai_duong',
      palace: 'tu_tuc',
      matrixClass: 'BOD',
      decisionGroupId: 'OD-CT13-01',
      evidenceStatus: 'OWNER_DECISION_REQUIRED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 608, 'Primary J2 Tử Tức Thái Dương entry (太陽入廟男三女二晚子貴，巨門同三人，太陰同五人，陷地有三子不成蓋，再加羊陀火鈴空劫止留一子送終)'),
        j2Ref(j2Lines, 604, 'Mandatory Tử Tức section notice & luminary rule (日生最怕太陰臨，夜生最怕太陽照，此星若在兒女宮方恐無兒)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        status: 'GENERAL_CORROBORATION_STATED_NO_BYPASS',
        note: 'Section rule J2:604 and J2:608 adverse brightness/mortality clauses require Owner domain rulings regardless of W1 variants.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 615, 'Reciprocal Thái Âm entry at Tử Tức (太陽同五人…)'),
        j2Ref(j2Lines, 617, 'Reciprocal Cự Môn entry at Tử Tức (太陽同居一二子易養 — differs from J2:608 三人)'),
      ],
      existingEvidence: [
        'Primary J2:604 and J2:608 verified verbatim; P2-J2-604 (H5 attribution notice) and P2-BR are active; CSI-D-029 is already in p2Palaces.js.',
      ],
      missingEvidence: [
        'Owner ruling on OPEN:TD-DN-GRADE-P2 (Q-TD-DN-P2) for 入廟/陷地有三子不成蓋.',
        'Owner ruling on OPEN:J2-604-LEFT + OPEN:SET-OUTSIDE-PALACE (日生/夜生 boundary, 臨 vs 照 zone, and 無製化相生 in J2:604).',
      ],
      conflictingEvidence: [
        'Internal child-count divergence: J2:608 gives 巨門同三人 whereas reciprocal J2:617 gives 太陽同居一二子易養 (CSI-D-029).',
        'J2:604 states 夜生最怕太陽照，此星若在兒女宮方恐無兒, creating direct luminary-polarity tension with J2:608 favourable openings.',
      ],
      sourceReliability: 'PARTIAL_TRANSMISSION: derived-juan2.txt, sourceAuthentication: UNRESOLVED, rights: UNRESOLVED.',
      historicalLimitations: 'FERTILITY / child-survival domain (無兒, 不成蓋, 止留一子送終); OD-INTERP-01 strictly prohibits certain fertility/mortality predictions while OD-INTERP-02 forbids euphemising unfavourable text.',
      humanVerificationRequired: 'Editorial verification after Owner resolves OD-CT13-01 and J2:604 predicate operands.',
      currentAuthorizationStatus: 'Double-gated: OPEN:TD-DN-GRADE-P2 (OD-D1D6-P2-01 Q3) and OPEN:J2-604-LEFT / OPEN:SET-OUTSIDE-PALACE.',
      activeBlockers: ['OPEN:TD-DN-GRADE-P2', 'OPEN:J2-604-LEFT', 'OPEN:SET-OUTSIDE-PALACE'],
      smallestNextResearchAction: 'Owner selection on OD-CT13-01; if widening DN is approved, pair with narrow J2:604 luminary-operand spec (shared with tu_tuc:thai_am).',
    },
    {
      cell: 'tat_ach:thai_duong',
      starId: 'thai_duong',
      palace: 'tat_ach',
      matrixClass: 'BD3',
      decisionGroupId: 'OD-CT13-01',
      evidenceStatus: 'CONFLICTED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 667, 'Primary J2 Tật Ách Thái Dương entry (太陽頭風，太陰同加化忌，羊陀主眼目有傷，陷宮亦主目疾欠光明)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        status: 'PLATE_REFERENCE_IDENTIFIED_DETAIL_PENDING',
        note: 'NAJ_W1 v2_f0012 covers 卷之四 疾厄宮 (deduplicationNote in w1-wave3-folios-and-provenance-matrix.json); local full plate transcription for line 667 punctuation is not yet committed.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 673, 'Reciprocal Thái Âm entry at Tật Ách (若太陽同加吉美一生災少，羊陀火鈴眼目疾 — differs on Hỏa/Linh and lacks 化忌)'),
      ],
      existingEvidence: [
        'Primary J2:667 and reciprocal J2:673 verified verbatim.',
        'Draft REF001 units already compiled in star-specs.json (P2:thai_duong:tat_ach:1 solo opening rejected in P6 due to D-8a/co-host omission; :2 陷宮 gated on D-1/DN; :3 太陰同加化忌 gated on D-3 and RU.READING_OPEN).',
      ],
      missingEvidence: [
        'Owner decision on OPEN:TD-DN-GRADE-P2 (for :2 陷宮亦主目疾欠光明).',
        'Owner decision on MDC-D3/1#D3-HUA-AGREE (or explicit D3-HUA-UNDECIDED exclusion preserving 化忌) plus punctuation split between 太陰同加化忌 and 羊陀主眼目有傷.',
      ],
      conflictingEvidence: [
        'J2:667 attaches 化忌 (太陰同加化忌，羊陀主眼目有傷), whereas reciprocal J2:673 lists 羊陀火鈴眼目疾 without 化忌.',
        'P6 REJECTED_CANDIDATES.md already rejected solo opening P2:thai_duong:tat_ach:1 under Ref001 because solo status cannot override unresolved wider opening/adverse-limb scope.',
      ],
      sourceReliability: 'PARTIAL_TRANSMISSION + PUNCTUATION_AMBIGUITY on 太陰同加化忌，羊陀主眼目有傷.',
      historicalLimitations: 'HEALTH domain (頭風, 眼目有傷, 欠光明); OD-INTERP-01 forbids medical certainty while OD-INTERP-02 forbids hiding unfavourable ocular/head risk symbols.',
      humanVerificationRequired: 'Inspect committed W1 v2_f0012 punctuation for J2:667; independent AI review after domain resolution.',
      currentAuthorizationStatus: 'Blocked by OPEN:TD-DN-GRADE-P2 and MDC-D3/1#D3-HUA-AGREE; P2:thai_duong:tat_ach:1 previously rejected in P6.',
      activeBlockers: ['OPEN:TD-DN-GRADE-P2', 'MDC-D3/1#D3-HUA-AGREE'],
      smallestNextResearchAction: 'Owner decision on OD-CT13-01 (Q-TD-DN-P2) and D3-HUA-AGREE (or keep D-8/P2-BR scope unchanged and retain WITHHELD/blocked).',
    },
    {
      cell: 'phu_the:thai_am',
      starId: 'thai_am',
      palace: 'phu_the',
      matrixClass: 'BOD',
      decisionGroupId: 'OD-CT13-02',
      evidenceStatus: 'CONFLICTED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 585, 'Primary J2 Phu Thê Thái Âm entry (太陰入廟男女皆貴美夫婦，加昌曲極美，加羊陀火鈴空劫耗忌，不克主生離，太陽同諧老，夫同同內助，天機同美好宜少年)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        status: 'PLATE_REFERENCE_CHECKABLE_NOT_YET_TRANSCRIBED',
        note: 'TRACK_D inspected frames 5-6 for 天府/天相/天梁; J2:585 夫同同內助 appears corrupt vs 天同同內助 (compare J2:582 天同 太陰同助美容) and J2:585 has 耗忌 in the adverse tail.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 578, 'Reciprocal Thiên Cơ entry at Phu Thê (太陰同內助美容 — vs J2:585 天機同美好宜少年)'),
        j2Ref(j2Lines, 580, 'Reciprocal Thái Dương entry at Phu Thê (太陰同內助)'),
        j2Ref(j2Lines, 582, 'Reciprocal Thiên Đồng entry at Phu Thê (太陰同助美容 — confirms J2:585 夫同同 is scribal typo for 天同同)'),
      ],
      existingEvidence: [
        'Primary J2:585 and all 3 reciprocal entries (J2:578, 580, 582) verified verbatim.',
        'Cross-references of 耗忌/家忌 verified in J2:648, J2:654, J2:655; M3-D3.ai-delegated.v2.json explicitly places "耗忌 and 家忌 compounds" in scope.leftUnresolved.',
        'P2-BR (for 入廟) and P2-HAO / P2-KONG / P2-SISHA / L-10 are already active.',
      ],
      missingEvidence: [
        'Owner/domain ruling on OPEN:HAOJI-COMPOUND: does 加…耗忌 unpack to {HAO member (P2-HAO), 化忌 (L-10)}, or remain an undivided compound?',
        'Owner decision on MDC-D3/1#D3-HUA-AGREE (or explicit resolution of 忌 inside 加…耗忌).',
        'Visual check of W1 frame 5-6 for 夫同同 vs 天同同 and 耗忌 characters.',
      ],
      conflictingEvidence: [
        'Scribal typo in J2:585: 夫同同內助 (graphically 天 -> 夫), established by reciprocal J2:582 太陰同助美容 and W1 R5 general observation.',
        'J2:585 adverse tail 加羊陀火鈴空劫耗忌 combines malefics + 耗 (HAO-A/B) + 忌 (D-3), blocked by BOTH M3-D3 leftUnresolved ("耗忌 and 家忌 compounds") and inactive D3-HUA-AGREE.',
      ],
      sourceReliability: 'CONFIRMED_SCRIBAL_TYPO (夫同同) + UNRESOLVED_COMPOUND (耗忌), sourceAuthentication: UNRESOLVED.',
      historicalLimitations: 'Classical marriage gender framing and separation term (不克主生離) must be preserved neutrally per OD-INTERP-01/02.',
      humanVerificationRequired: 'Inspect W1 frame 5-6 to verify 夫同同 vs 天同同 and confirm 耗忌 in the Ming woodblock.',
      currentAuthorizationStatus: 'Blocked by MDC-D3/1#D3-HUA-AGREE and OPEN:HAOJI-COMPOUND.',
      activeBlockers: ['MDC-D3/1#D3-HUA-AGREE', 'OPEN:HAOJI-COMPOUND'],
      smallestNextResearchAction: 'Owner ruling on OD-CT13-02 (HAOJI two-member split + D3-HUA-AGREE), then verify W1 frame 5-6 and author pair unit (太陽同 or 天機同) disclosing 夫同同 typo and EX-1 tail.',
    },
    {
      cell: 'phu_the:thien_phu',
      starId: 'thien_phu',
      palace: 'phu_the',
      matrixClass: 'BOD',
      decisionGroupId: 'OD-CT13-03',
      evidenceStatus: 'CONFLICTED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 584, 'Primary B3 J2 Phu Thê Thiên Phủ entry (天府相生寵愛夫主貴，見羊陀火鈴空劫遲娶免刑，晚娶得諧老)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        regionIds: ['W1-R09', 'W1-R10'],
        status: 'VERIFIED_SUBSTANTIVE_WITNESS_CONFLICT',
        verbatim: '天府相生寵愛夫主貴見羊陀火鈴空劫遲娶免刑紫微同諧老',
        note: 'FR collated in TRACK_D_PRINT_COLLATION.md Target 1: W1 reads 紫微同諧老 (matching reciprocal J2:577 紫微 天府同諧老), whereas B3 reads 晚娶得諧老 (lacks 紫微同). Also 天府 (Earth) with branch element at 寅 (Wood) yields 0 matches under active P2-XIANGSHENG-ZHI.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 577, 'Reciprocal Tử Vi entry at Phu Thê (天府同諧老 — corroborates W1 紫微同諧老 against B3 晚娶得諧老)'),
      ],
      existingEvidence: [
        'Full FR W1 collation already completed in TRACK_D_PRINT_COLLATION.md (W1-R09/R10) and EVIDENCE_GAIN.md R4.',
        'Active P2-SETS records P2-XIANGSHENG-ZHI (SZ-A′: 寅 only), P2-KIAN, P2-KONG, P2-SISHA.',
      ],
      missingEvidence: [
        'Owner ruling on Q-SZ-EXT (OPEN:XIANGSHENG-LEFT): element generation rule for 相生 at non-寅 branches for Earth star Thiên Phủ.',
        'Owner witness/choice ruling on W1 紫微同諧老 vs B3 晚娶得諧老 (if Fast Path is skipped or co-host pair is authored).',
      ],
      conflictingEvidence: [
        'Direct print-vs-digital conflict (R4): W1 reads 見羊陀火鈴空劫遲娶免刑紫微同諧老 (narrowing "late marriage avoids 刑" to malefic-seen charts and restoring reciprocal 紫微同), whereas B3 reads 晚娶得諧老.',
        'Under active P2-XIANGSHENG-ZHI (寅 only), 木 does not generate 土 (Thiên Phủ), so opening 天府相生寵愛夫主貴 never matches positively at 寅.',
      ],
      sourceReliability: 'FR_COLLATED_WITNESS_DIVERGENCE (B3 WS2/iztro vs NAJ W1 Ming print 冊2 frame 5).',
      historicalLimitations: 'Traditional marriage role wording (寵愛夫主貴); OD-INTERP-01 forbids inventing marriage age thresholds or silently picking B3 over W1.',
      humanVerificationRequired: 'Human sign-off on W1-R09/R10 if authoring 紫微同諧老; Fast Path already clearable only for 寅 negative control without new reading.',
      currentAuthorizationStatus: 'Blocked on general 相生 by OPEN:XIANGSHENG-LEFT; witness conflict between B3 and W1 must stay disclosed.',
      activeBlockers: ['OPEN:XIANGSHENG-LEFT'],
      smallestNextResearchAction: 'Owner selection on OD-CT13-03 (extend SZ beyond 寅 + preserve W1 vs B3 divergence, OR accept Fast Path with W1 disclosure).',
    },
    {
      cell: 'thien_di:liem_trinh',
      starId: 'liem_trinh',
      palace: 'thien_di',
      matrixClass: 'BOD',
      decisionGroupId: 'OD-CT13-04',
      evidenceStatus: 'OWNER_DECISION_REQUIRED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 693, 'Primary J2 Thiên Di Liêm Trinh entry (廉貞出外通達近貴，在家日少，貪狼同鬧中立腳，七殺同在外廣招財，天相同動中則吉，加羊陀並三方有兇殺死於外道)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        status: 'PLATE_REFERENCE_CHECKABLE_NOT_OWNED_ON_BLOCKER',
        note: 'TRACING_FRAME_15_IN_PROGRESS: NAJ v2_f0015 covers Thiên Di; primary blockers here are undefined domain predicates 三方 and 兇殺 and mortality-grade safety.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 696, 'Reciprocal Tham Lang entry at Thiên Di (廉貞同加四殺，在外艱難)'),
        j2Ref(j2Lines, 698, 'Reciprocal Thiên Tướng entry at Thiên Di (廉貞同加羊陀火鈴招是非小人不足)'),
        j2Ref(j2Lines, 700, 'Reciprocal Thất Sát entry at Thiên Di (廉貞同在外生財)'),
      ],
      existingEvidence: [
        'Primary J2:693 and all 3 reciprocal entries (J2:696, 698, 700) verified verbatim.',
        'P2-KIAN is active; P2-SETS leftUnresolved explicitly holds 兇殺 / 惡殺 / 諸殺 / 耗殺 and 三方 outside-palace set unresolved.',
      ],
      missingEvidence: [
        'Owner domain ruling OPEN:SET-OUTSIDE-PALACE (whether P2 allows encoding 三方 = host + +/-4 trine palaces; also blocks tu_tuc:thai_duong J2:604).',
        'Owner domain ruling OPEN:SHA-UNDEFINED on bare 兇殺 (fixed closed set vs permanent UNRESOLVED disclosure).',
      ],
      conflictingEvidence: [
        'Polarity conflict across reciprocal co-hosts: J2:693 gives 天相同動中則吉 without malefic tail, while J2:698 adds 加羊陀火鈴招是非小人不足.',
        'Mortality-grade tail 死於外道 directly triggers OD-INTERP-01 (never make a certain mortality prediction) AND OD-INTERP-02 (never hide/euphemise unfavourable fate readings).',
      ],
      sourceReliability: 'PARTIAL_TRANSMISSION: derived-juan2.txt, sourceAuthentication: UNRESOLVED, rights: UNRESOLVED.',
      historicalLimitations: 'Classical mortality idiom ("die on an outside road"); requires strict OD-INTERP-01 hedging plus mandatory exclusion against adverse tail.',
      humanVerificationRequired: 'Inspect NAJ W1 v2_f0015 for J2:693 Liêm Trinh exact woodblock characters before authoring.',
      currentAuthorizationStatus: 'Blocked by OPEN:SET-OUTSIDE-PALACE, OPEN:SHA-LEFT, and OPEN:SHA-UNDEFINED.',
      activeBlockers: ['OPEN:SET-OUTSIDE-PALACE', 'OPEN:SHA-LEFT', 'OPEN:SHA-UNDEFINED'],
      smallestNextResearchAction: 'Owner decision on OD-CT13-04 (兇殺 + 三方 + mortality-hedged scope), then check W1 v2_f0015 Liêm Trinh columns.',
    },
    {
      cell: 'quan_loc:thien_dong',
      starId: 'thien_dong',
      palace: 'quan_loc',
      matrixClass: 'SL',
      decisionGroupId: 'OD-CT13-05',
      evidenceStatus: 'HUMAN_VERIFICATION_REQUIRED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 743, 'B3 J2 Quan Lộc Thiên Đồng entry (天同入廟文武皆宜，無羊陀火鈴吉，巨門同先小後大，太陽昌曲科權祿吉美天姿，同權貴太陰同，陷宮胥更論)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        regionIds: ['W1-R12', 'W1-R13', 'W1-R14', 'W1-R15', 'W1-R16', 'W1-R17', 'W1-R18'],
        platePath: 'stream-b/naj_w1/v2_f0019.jpg',
        status: 'VERIFIED_SUBSTANTIVE_WITNESS_REPAIR_PENDING_HUMAN_SIGNOFF',
        verbatim: '天同入廟文武皆宜無羊陀火鈴吉巨門同先小後太太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論',
        note: 'FR glyph-controlled in QUAN_743_ANALYSIS.md: W1 eliminates orphan-同, 太陽, 昌曲, 科, 天姿, and 胥更; restores 天梁同權貴 (matching J2:752 天同同權貴不小) and 胥吏 (clerk). Requires HQ-01 human paleographic sign-off (expertVerified: false) + CSI-D-055 closure in p2Palaces.js.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 752, 'Reciprocal Thiên Lương entry at Quan Lộc (天同同權貴不小 — corroborates W1 天梁同權貴 against B3 天姿，同權貴)'),
      ],
      existingEvidence: [
        'Full glyph-controlled FR analysis in QUAN_743_ANALYSIS.md (controls W1-R16 吏, W1-R17 更, W1-R18 梁) and NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md.',
        'Reciprocal J2:752 corroborates 天梁同權貴.',
        'P2-BR (for 入廟) and P2-SISHA (for 無羊陀火鈴) are already active.',
      ],
      missingEvidence: [
        'Human paleographic sign-off HQ-01 / W1-J4-QUANLOC-THIENDONG on v2_f0019.jpg (since expertVerified is currently false).',
        'Domain/engineering closure of CSI-D-055 in p2Palaces.js plus formal witness-precedence / solo-opening boundary ruling against remaining W1 repeated 太陰同 and 陷宮胥吏論.',
      ],
      conflictingEvidence: [
        'Major witness divergence between B3 (太陽昌曲科權祿吉美天姿，同權貴太陰同，陷宮胥更論) and W1 (太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論).',
        'Even within W1, 太陰同 occurs twice and the second 太陰同陷宮胥吏論 remains structurally ambiguous.',
      ],
      sourceReliability: 'FR_COLLATED_WITNESS_REPAIR: strong glyph controls on W1, but two competing transmissions exist (W1 vs WS2/B3) and expertVerified === false.',
      historicalLimitations: 'Classical bureaucratic rank terms (文武皆宜, 胥吏); OD-INTERP-01 requires preserving adverse/lower-rank tail 陷宮胥吏論 without modern career guarantees.',
      humanVerificationRequired: 'REQUIRED BEFORE USE: HQ-01 human paleographic review of NAJ W1 v2_f0019.jpg (吏/梁/太陰同).',
      currentAuthorizationStatus: 'Blocked by SOURCE:MID_ENTRY_TAIL + missing CSI-D-055 in p2Palaces.js + unverified HQ-01 plate.',
      activeBlockers: ['SOURCE:MID_ENTRY_TAIL'],
      smallestNextResearchAction: 'Obtain HQ-01 human sign-off on v2_f0019.jpg and Owner adoption of OD-CT13-05 Option A (W1 witness + CSI-D-055, disclosing B3 variant).',
    },
    {
      cell: 'thien_di:thien_phu',
      starId: 'thien_phu',
      palace: 'thien_di',
      matrixClass: 'SL',
      decisionGroupId: 'OD-CT13-05',
      evidenceStatus: 'HUMAN_VERIFICATION_REQUIRED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 694, 'B3 J2 Thiên Di Thiên Phủ entry (天府出外遇貴人扶，持同紫微發福，廉貞武曲鬧中取財作巨商)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        platePath: 'stream-b/naj_w1/v2_f0015.jpg',
        cropPath: 'stream-b/naj_w1/crop_v2_f0015_thienphu.jpg',
        status: 'VERIFIED_PUNCTUATION_CORRECTION_PENDING_HUMAN_SIGNOFF',
        verbatim: '天府出外遇貴人扶持同紫微發福',
        secondaryVerse: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:115 — 天府若居遷動位 平生定是作奇工 (詩)',
        note: 'Internal J2 controls (J2:688, J2:692, J2:704, J2:705) ALL use 貴人扶持; released P2:tu_vi:thien_di:1 already translates J2:694 reciprocally as đồng Tử Vi phát phúc (同紫微發福). Requires human sign-off W1-J4-THIENDI-HUYNHDE on v2_f0015.jpg + Owner/text ruling OD-TEXT-J2-694-FUCHI.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 688, 'Reciprocal Tử Vi entry + J2 扶持 control (紫微同左右出外貴人扶持發福 — proves 貴人扶持 compound; notice J2:688 has 天府同出入通達)'),
        j2Ref(j2Lines, 692, 'J2 Thiên Di 扶持 control (天同出外遇貴人扶持)'),
        j2Ref(j2Lines, 704, 'J2 Thiên Di 扶持 control (左輔動中貴人扶持發福)'),
        j2Ref(j2Lines, 705, 'J2 Thiên Di 扶持 control (右弼出外遇貴人扶持發達)'),
      ],
      existingEvidence: [
        '4 internal J2 Thiên Di occurrences confirm 貴人扶持 as an unbroken 4-character phrase (J2:688, 692, 704, 705).',
        'NAJ W1 v2_f0015.jpg (recorded sha256 2bb7f6e5b4656bae... in naj-w1-classical-corrections-registry.json) shows unpunctuated 天府出外遇貴人扶持同紫微發福.',
        'Already released P2:tu_vi:thien_di:1 relationNoticeVi cites 同紫微發福.',
        'Secondary W1 verse w1_shisi_A.txt:115 provides 天府若居遷動位 平生定是作奇工.',
      ],
      missingEvidence: [
        'Human paleographic sign-off W1-J4-THIENDI-HUYNHDE on v2_f0015.jpg (expertVerified: false).',
        'Formal text ruling OD-TEXT-J2-694-FUCHI authorizing reading 天府出外遇貴人扶持 / 同紫微發福 (and/or OD-LEX-QIANDONGWEI-01 for 遷動位).',
      ],
      conflictingEvidence: [
        'Modern comma in B3 (derived-juan2.txt#L694: 扶，持) splits the 2-char verb 扶持.',
        'W1 verse w1_shisi_A.txt:115 uses 遷動位 rather than explicit 遷移宮, requiring lexical equivalence approval if used independently.',
      ],
      sourceReliability: 'HIGH_CONVERGENCE_PENDING_HUMAN_SIGN_OFF: 4 J2 internal controls + W1 plate + released reciprocal P2:tu_vi:thien_di:1 agree, but human sign-off and formal text ruling remain open.',
      historicalLimitations: 'Classical patronage/artisan idioms (貴人扶持, 作奇工) require non-guaranteed travel/career hedging under OD-INTERP-01.',
      humanVerificationRequired: 'REQUIRED BEFORE USE: Human sign-off on v2_f0015.jpg (W1-J4-THIENDI-HUYNHDE) and w1_shisi_A:115.',
      currentAuthorizationStatus: 'Blocked by SOURCE:OTHER:CLAUSE_BOUNDARY until W1-J4-THIENDI-HUYNHDE sign-off + OD-TEXT-J2-694-FUCHI ruling.',
      activeBlockers: ['SOURCE:OTHER:CLAUSE_BOUNDARY'],
      smallestNextResearchAction: 'Obtain W1-J4-THIENDI-HUYNHDE human sign-off on v2_f0015.jpg and approve OD-CT13-05 Option A (Track 1 punctuation repair for P2:thien_phu:thien_di:1).',
    },
    {
      cell: 'tai_bach:that_sat',
      starId: 'that_sat',
      palace: 'tai_bach',
      matrixClass: 'SL',
      decisionGroupId: 'OD-CT13-06',
      evidenceStatus: 'VERIFIED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 635, 'J2 Tài Bạch Tử Vi entry reciprocal mention (七殺同加吉財帛橫發)'),
        j2Ref(j2Lines, 639, 'J2 Tài Bạch Vũ Khúc entry reciprocal mention (七殺同白手生財成家)'),
        j2Ref(j2Lines, 642, 'J2 Tài Bạch Liêm Trinh entry reciprocal mention (七殺同鬧中取…如耗劫天空常在官府中破財)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        platePath: 'stream-b/naj_w1/v2_f0011.jpg',
        status: 'VERIFIED_ABSENT_IN_OWN_ENTRY',
        note: 'NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md §3.4 confirms standalone Thất Sát entry is absent in both W1 卷之四 (v2_f0011) and J2:633-662 (also checked qa-that_sat-excerpt.txt: no Tài Bạch clause).',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 635, 'Tử Vi host line for Tử Vi + Thất Sát (巳/亥)'),
        j2Ref(j2Lines, 639, 'Vũ Khúc host line for Vũ Khúc + Thất Sát (卯/酉) — ALREADY RELEASED as P2:vu_khuc:tai_bach:1'),
        j2Ref(j2Lines, 642, 'Liêm Trinh host line for Liêm Trinh + Thất Sát (丑/未)'),
      ],
      existingEvidence: [
        'Verified 0 standalone Thất Sát own-entries across all 11 audited committed corpus files and qa-that_sat-excerpt.txt.',
        'Verified 1 of 3 J2 reciprocal pairs is ALREADY RELEASED on the host star: P2:vu_khuc:tai_bach:1 (covers Vũ Khúc + Thất Sát in Tài Bạch).',
      ],
      missingEvidence: [
        'Any classical standalone Thất Sát × Tài Bạch own-entry in J1, J2, or W1.',
        'Owner policy ruling (OD-CT13-06) if reciprocal co-host clauses were ever allowed to populate a star cell lacking its own entry.',
      ],
      conflictingEvidence: [
        'J2:635 / 639 favour sudden/self-made wealth with Tử Vi or Vũ Khúc, whereas J2:642 carries an adverse officialdom/wealth-loss tail (耗劫天空常在官府中破財) with Liêm Trinh.',
      ],
      sourceReliability: 'VERIFIED_NEGATIVE_FOR_SOLO + VERIFIED_RECIPROCAL_COHOST_ONLY (J2:635, 639, 642).',
      historicalLimitations: 'No standalone J2/W1/J1 text exists for Thất Sát solo or Thất Sát-as-primary in Tài Bạch; OD-UX-01 prohibits inventing general prose.',
      humanVerificationRequired: 'Already checked on NAJ W1 v2_f0011 in #722; optional final sign-off confirms printed absence.',
      currentAuthorizationStatus: 'SOURCE:OTHER:SOURCE_LIMITED; neutral-unavailable on solo Thất Sát × Tài Bạch under OD-UX-01.',
      activeBlockers: ['SOURCE:OTHER:SOURCE_LIMITED'],
      smallestNextResearchAction: 'Confirm OD-CT13-06 Option A (keep SOURCE_LIMITED / neutral-unavailable on solo Thất Sát × Tài Bạch; reciprocal Vũ Khúc pair already served via P2:vu_khuc:tai_bach:1).',
    },
    {
      cell: 'phuc_duc:thien_luong',
      starId: 'thien_luong',
      palace: 'phuc_duc',
      matrixClass: 'NS',
      decisionGroupId: 'OD-CT13-06',
      evidenceStatus: 'VERIFIED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 791, 'J2 Phúc Đức Thiên Cơ entry reciprocal mention (天梁同享福)'),
        j2Ref(j2Lines, 792, 'J2 Phúc Đức Thái Dương entry reciprocal mention (天梁同快樂)'),
        j2Ref(j2Lines, 796, 'J2 Phúc Đức Thiên Đồng entry reciprocal mention (天梁同清閑快樂)'),
      ],
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        platePath: 'stream-b/naj_w1/v2_f0025.jpg',
        status: 'VERIFIED_ABSENT_IN_OWN_ENTRY',
        note: 'NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md §3.4 & w1-wave3 matrix confirm standalone 天梁 entry is absent in both W1 卷之四 (v2_f0025) and J2:789-816. Hits in derived-juan3.txt / w1_tongyuan_D.txt:73 (天梁守照吉相逢平生福壽〔在午位極佳〕) are general star-verse / decadal lines, not a natal Phúc Đức palace entry.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 791, 'Thiên Cơ + Thiên Lương (Thìn/Tuất) — ALREADY RELEASED as P2:thien_co:phuc_duc:1'),
        j2Ref(j2Lines, 792, 'Thái Dương + Thiên Lương (Mão/Dậu)'),
        j2Ref(j2Lines, 796, 'Thiên Đồng + Thiên Lương (Dần/Thân) — ALREADY RELEASED as P2:thien_dong:phuc_duc:1'),
      ],
      existingEvidence: [
        'Verified 0 standalone Thiên Lương × Phúc Đức entries across J2:789-816 and NAJ W1 v2_f0025.',
        'Verified 2 of 3 J2 reciprocal pairs are ALREADY RELEASED on host stars: P2:thien_co:phuc_duc:1 and P2:thien_dong:phuc_duc:1 (with P2:thai_duong:phuc_duc:1 released for solo/opening Thái Dương).',
      ],
      missingEvidence: [
        'Any classical natal Phúc Đức Thiên Lương own-entry.',
      ],
      conflictingEvidence: [
        'None among the 3 favourable co-host clauses (享福 / 快樂 / 清閑快樂), except J2:793 attaches a gender-gated tail to Thái Dương (女人會吉星…終身不美之論).',
      ],
      sourceReliability: 'VERIFIED_NEGATIVE_FOR_OWN_ENTRY; 2/3 reciprocal co-host pairs already released on host stars.',
      historicalLimitations: 'General 福壽 verses in 通玄賦/太微賦 do not specify natal Phúc Đức palace hosting.',
      humanVerificationRequired: 'Done for J2/W1 v2_f0025 absence; none unless Owner widens co-host indexing.',
      currentAuthorizationStatus: 'SOURCE:NO_ENTRY; neutral-unavailable under OD-UX-01.',
      activeBlockers: ['SOURCE:NO_ENTRY'],
      smallestNextResearchAction: 'Confirm OD-CT13-06 Option A (keep SOURCE:NO_ENTRY; 2/3 co-host clauses already served on Thiên Cơ & Thiên Đồng).',
    },
    {
      cell: 'dien_trach:that_sat',
      starId: 'that_sat',
      palace: 'dien_trach',
      matrixClass: 'NS',
      decisionGroupId: 'OD-CT13-06',
      evidenceStatus: 'PARTIALLY_VERIFIED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 770, 'J2 Điền Trạch Vũ Khúc entry reciprocal mention (七殺同心不欲)'),
        j2Ref(j2Lines, 772, 'J2 Điền Trạch Liêm Trinh entry reciprocal mention (七殺同自置)'),
      ],
      juan1QaLead: {
        path: 'docs/knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt',
        line: 3,
        verbatimFragment: '會刑囚於田宅、父母，刑傷父母，產業難留。',
        note: 'Surfaced in KRB37 / w1-wave3 matrix: names 田宅 alongside 父母 with 刑囚 + 會 operands; absent from J2 and requires 卷一 Q&A domain contract + W1 卷一 folio check + 刑/囚 operand definitions.',
      },
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        platePath: 'stream-b/naj_w1/v2_f0023.jpg',
        status: 'VERIFIED_ABSENT_IN_J2_W1_J4_WAIT_J1',
        note: 'Verified absent in W1 卷之四 (v2_f0023) and J2:765-788; W1 卷一 Q&A folio corresponding to qa-that_sat-excerpt.txt:3 is not yet inspected.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 770, 'Vũ Khúc + Thất Sát (Mão/酉) — ALREADY RELEASED as P2:vu_khuc:dien_trach:1'),
        j2Ref(j2Lines, 772, 'Liêm Trinh + Thất Sát (Sửu/Mùi) — ALREADY RELEASED as P2:liem_trinh:dien_trach:1'),
      ],
      existingEvidence: [
        '100% of J2 Điền Trạch Thất Sát reciprocal pairs (2/2: J2:770, J2:772) are ALREADY RELEASED on host stars (P2:vu_khuc:dien_trach:1, P2:liem_trinh:dien_trach:1).',
        'Digital 卷一 Q&A excerpt exists in qa-that_sat-excerpt.txt:3 (會刑囚於田宅、父母…).',
      ],
      missingEvidence: [
        'NAJ W1 卷一 plate verification of qa-that_sat-excerpt.txt:3.',
        'Domain contract for 卷一 Q&A (会/刑/囚 operand set + multi-palace 于田宅、父母 scope).',
      ],
      conflictingEvidence: [
        'qa-that_sat-excerpt.txt:3 couples 田宅 with 父母 (刑傷父母，產業難留) conditional on 會刑囚 (Kình Dương + Liêm Trinh?).',
      ],
      sourceReliability: 'VERIFIED_ABSENT_IN_J2 + UNCOLLATED_DIGITAL_J1_QA_LEAD.',
      historicalLimitations: 'Classical kin-harm phrasing (刑傷父母); requires OD-INTERP-01/02 fidelity if ever authored.',
      humanVerificationRequired: 'Verify W1 卷一 Q&A folio if pursuing the J1 track (non-blocking if keeping J2-only boundary).',
      currentAuthorizationStatus: 'SOURCE:NO_ENTRY in J2; J1 track requires Q&A contract + 刑囚 operand rulings.',
      activeBlockers: ['SOURCE:NO_ENTRY'],
      smallestNextResearchAction: 'Owner choice in OD-CT13-06: retain J2 SOURCE:NO_ENTRY (2/2 reciprocal pairs already released) vs open J1 Q&A research track.',
    },
    {
      cell: 'tat_ach:tham_lang',
      starId: 'tham_lang',
      palace: 'tat_ach',
      matrixClass: 'NS',
      decisionGroupId: 'OD-CT13-06',
      evidenceStatus: 'PARTIALLY_VERIFIED',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 668, 'J2 Tật Ách Vũ Khúc entry reciprocal mention (貪狼同廟旺無疾，陷地加四殺，眼手足疾痔疾瘋瘡)'),
        j2Ref(j2Lines, 670, 'J2 Tật Ách Liêm Trinh entry reciprocal mention (遇貪狼同，陷地眼疾災多)'),
      ],
      juan1QaLead: {
        path: 'docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt',
        line: 3,
        verbatimFragment: '疾厄與羊陀暗殺交並，酒色之病。',
        note: 'Digital 卷一 Q&A excerpt exists in KRB37 / w1-wave3 matrix; requires W1 卷一 plate check + 暗殺 operand set + 交並 conjunction ruling + OD-INTERP-01 medical hedging.',
      },
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        platePath: 'stream-b/naj_w1/v2_f0013.jpg',
        status: 'VERIFIED_ABSENT_IN_J2_W1_J4_WAIT_J1',
        note: 'NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md §3.4 confirms standalone 貪狼 entry absent in W1 卷之四 (v2_f0013) and J2:663-686; J1 Q&A W1 plate not yet verified.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 668, 'Vũ Khúc + Tham Lang (Sửu/Mùi) — note P2:vu_khuc:tat_ach:1 is RELEASED for solo opening (but overlay-gated on Q-BR-01A at Thân); Tham Lang limb sits in $.items[1]'),
        j2Ref(j2Lines, 670, 'Liêm Trinh + Tham Lang (Tỵ/Hợi) — ALREADY RELEASED as P2:liem_trinh:tat_ach:1'),
      ],
      existingEvidence: [
        '1 of 2 J2 reciprocal pairs ALREADY RELEASED on host star: P2:liem_trinh:tat_ach:1 (covers Liêm Trinh + Tham Lang in Tật Ách).',
        'Digital 卷一 Q&A excerpt exists in qa-tham_lang-excerpt.txt:3.',
      ],
      missingEvidence: [
        'NAJ W1 卷一 plate verification for qa-tham_lang-excerpt.txt:3.',
        'Domain ruling for 暗殺 member set and 交並 semantics under J1 Q&A scope.',
      ],
      conflictingEvidence: [
        'None on absence in J2; J1 clause requires defining obscure operand 暗殺 (OPEN:AN_SHA_OPERAND_SET).',
      ],
      sourceReliability: 'VERIFIED_ABSENT_IN_J2 + UNCOLLATED_DIGITAL_J1_QA_LEAD.',
      historicalLimitations: 'HEALTH / morality-adjacent classical idiom (酒色之病); OD-INTERP-01/02 requires neutral Tendency wording without diagnosis.',
      humanVerificationRequired: 'Inspect W1 卷一 Tham Lang Q&A plate if J1 track is opened.',
      currentAuthorizationStatus: 'SOURCE:NO_ENTRY in J2; J1 track requires Q&A contract + 暗殺 operand ruling.',
      activeBlockers: ['SOURCE:NO_ENTRY'],
      smallestNextResearchAction: 'Owner choice in OD-CT13-06: retain J2 SOURCE:NO_ENTRY vs authorize J1 Q&A + 暗殺 research track.',
    },
    {
      cell: 'tat_ach:thien_luong',
      starId: 'thien_luong',
      palace: 'tat_ach',
      matrixClass: 'NS',
      decisionGroupId: 'OD-CT13-06',
      evidenceStatus: 'INSUFFICIENT_EVIDENCE',
      releaseReadiness: 'NOT_READY',
      primarySources: [
        j2Ref(j2Lines, 666, 'J2 Tật Ách Thiên Cơ entry reciprocal mention (天梁同下部疾)'),
        j2Ref(j2Lines, 669, 'J2 Tật Ách Thiên Đồng entry reciprocal mention (天梁同加四殺心氣疾)'),
      ],
      juan1QaLead: {
        path: 'docs/engineering/release-preparation/thien-luong-tat-ach-j1/README.md',
        verbatimFragment: '居奴僕、疾厄、相貌作豐餘之論 / 在奴僕疾厄作豐餘之論',
        note: 'External Wikisource locator only (NOT captured into committed corpus); semantics of 豐餘 in Tật Ách remain disputed without full context.',
      },
      independentWitnessCollation: {
        witnessId: 'NAJ_子060-0001_W1',
        platePath: 'stream-b/naj_w1/v2_f0013.jpg',
        status: 'VERIFIED_ABSENT_IN_J2_W1_J4_EXTERNAL_J1_ONLY',
        note: 'Verified absent in W1 卷之四 (v2_f0013) and J2:663-686; J1 問天梁 full section is NOT yet captured in committed corpus.',
      },
      reciprocalCoHostLines: [
        j2Ref(j2Lines, 666, 'Thiên Cơ + Thiên Lương (Thìn/Tuất) — not yet released as a separate co-host unit'),
        j2Ref(j2Lines, 669, 'Thiên Đồng + Thiên Lương (Dần/Thân) — not yet released as a separate co-host unit'),
      ],
      existingEvidence: [
        'Verified absent in J2:663-686 and NAJ W1 v2_f0013.',
        '2 reciprocal J2 lines exist under Thiên Cơ (J2:666) and Thiên Đồng (J2:669), neither currently released as a pair unit.',
        'External Wikisource 卷一 locator note recorded in thien-luong-tat-ach-j1/README.md.',
      ],
      missingEvidence: [
        'Lawful full-text capture and hash pinning of 問天梁星所主若何 in 卷一 plus W1 卷一 plate check.',
        'Domain sense of 豐餘 in Tật Ách and scope of adjacent 刑/忌/火/鈴 operands.',
      ],
      conflictingEvidence: [
        'J1 豐餘之論 sounds favourable/abundant, whereas both J2 reciprocal lines (J2:666 下部疾, J2:669 加四殺心氣疾) are health-risk statements.',
      ],
      sourceReliability: 'INSUFFICIENT_EVIDENCE for solo/J1 (uncaptured locator only); J2 own-entry verified absent.',
      historicalLimitations: 'Cannot imply health immunity/longevity from 豐餘 (OD-INTERP-01).',
      humanVerificationRequired: 'Source capture + W1 卷一 folio check + domain adjudication of 豐餘 before authoring.',
      currentAuthorizationStatus: 'SOURCE:NO_ENTRY; external J1 lead uncaptured and unapproved.',
      activeBlockers: ['SOURCE:NO_ENTRY'],
      smallestNextResearchAction: 'Follow OD-CT13-06: retain SOURCE:NO_ENTRY unless J1 問天梁 full capture + W1 卷一 inspection are prioritized.',
    },
  ];

  const decisionGroups = [
    {
      id: 'OD-CT13-01',
      title: 'Thái Dương P2 Day/Night Brightness Scope Outside Nô Bộc / Tài Bạch (Q-TD-DN-P2)',
      cells: ['huynh_de:thai_duong', 'tu_tuc:thai_duong', 'tat_ach:thai_duong'],
      question: 'Should MDC-P2BR/1#P2-BR-DN (currently restricted by OD-D1D6-P2-01 Q3 to no_boc and tai_bach, Ty/Ngo hours only) be extended to huynh_de, tu_tuc, and tat_ach (or all remaining P2 palaces), or remain restricted?',
      options: ['A (Keep Q3 restricted — zero widening)', 'B (Recommended if unlocking: widen P2-BR-DN to Ty/Ngo hours across P2, plus J2:604 & D3-HUA-AGREE where needed)', 'C (Defer P2:thai_duong grade units and permit co-host only where no conflicting adverse grade limb applies)'],
      recommendedOption: 'A_OR_B_EXPLICIT_OWNER_CHOICE',
      whyWave72DidNotBypass: 'Wave 7.2 released P2:thai_duong:dien_trach:1, phu_mau:1, phu_the:1 ONLY by selecting co-host clauses whose AST contained zero brightness leaves (astHasBrightness: false); none of the remaining 3 cells has a clean conflict-free non-brightness opening.',
      maxPostDecisionCellGain: 3,
      remainingSecondaryGates: ['tu_tuc:thai_duong also needs OPEN:J2-604-LEFT + OPEN:SET-OUTSIDE-PALACE', 'tat_ach:thai_duong also needs MDC-D3/1#D3-HUA-AGREE + W1 v2_f0012 check'],
    },
    {
      id: 'OD-CT13-02',
      title: 'Compound Token 耗忌 & Thái Âm × Phu Thê Scribal Variant (Q-HAOJI)',
      cells: ['phu_the:thai_am'],
      question: 'Should 加羊陀火鈴空劫耗忌 in J2:585 be decomposed into [P2-HAO (Dai/Tieu Hao), 化忌 (L-10)] alongside D3-HUA-AGREE adoption (or disclosure), and should 天機同美好宜少年 be authored with explicit disclosure of 夫同同 -> 天同同 (J2:582)?',
      options: ['A (Defer — keep phu_the:thai_am blocked)', 'B (Recommended: rule 耗忌 = P2-HAO + 化忌 under D3-HUA-AGREE, verify W1 frame 5-6 for 夫同同/耗忌, author co-host/opening)'],
      recommendedOption: 'B',
      maxPostDecisionCellGain: 1,
      remainingSecondaryGates: ['MDC-D3/1#D3-HUA-AGREE', 'W1 frame 5-6 inspection'],
    },
    {
      id: 'OD-CT13-03',
      title: 'Thiên Phủ × Phu Thê 相生 Beyond 寅 & W1 紫微同諧老 Divergence (Q-SZ-EXT)',
      cells: ['phu_the:thien_phu'],
      question: 'Should P2-XIANGSHENG-ZHI be extended beyond branch 寅 for Thiên Phủ (Earth star) in J2:584, and how should W1 (v2_f0005 FR: 紫微同諧老) vs B3 (晚娶得諧老) be attributed?',
      options: ['A (Keep SZ-A 寅-only — Fast Path leaves opening non-matching at 寅, or authors W1 紫微同諧老 on malefic-seen condition after W1 human sign-off)', 'B (Recommended: clarify non-寅 element generation rule + preserve both W1 紫微同諧老 and B3 晚娶得諧老 without inventing age cutoffs)'],
      recommendedOption: 'B',
      maxPostDecisionCellGain: 1,
      remainingSecondaryGates: ['Human sign-off on W1-R09/R10 if authoring 紫微同諧老'],
    },
    {
      id: 'OD-CT13-04',
      title: 'Liêm Trinh × Thiên Di 兇殺 Set, 三方 Outside Zone & Mortality Tail Safety (Q-XIONG)',
      cells: ['thien_di:liem_trinh'],
      question: 'What closed member set (if any) defines bare 兇殺 in J2:693 加羊陀並三方有兇殺死於外道, should OPEN:SET-OUTSIDE-PALACE allow 三方 matching, and what OD-INTERP-01/02 safeguards govern the mortality-grade tail?',
      options: ['A (Keep 兇殺 & 三方 permanently UNRESOLVED -> cell stays blocked)', 'B (Adopt closed P2-SANFANG rule + keep bare 兇殺 conservative UNRESOLVED unless specified -> non-matching/partial)', 'C (Recommended for classical completeness only if strictly hedged: define P2-SANFANG, adopt conservative closed 兇殺 set, and require explicit OD-INTERP-01 anti-fatalism disclaimer beside 死於外道)'],
      recommendedOption: 'C',
      maxPostDecisionCellGain: 1,
      remainingSecondaryGates: ['Inspect W1 v2_f0015 Liêm Trinh lines'],
    },
    {
      id: 'OD-CT13-05',
      title: 'NAJ W1 Textual Repairs for SOURCE_LIMITED Cells (Thiên Đồng × Quan Lộc & Thiên Phủ × Thiên Di)',
      cells: ['quan_loc:thien_dong', 'thien_di:thien_phu'],
      question: 'Following human paleographic sign-off (HQ-01 on v2_f0019.jpg; W1-J4-THIENDI-HUYNHDE on v2_f0015.jpg), may candidate units adopt W1 readings (J2:743 天同 without 太陽 + 天梁同權貴/胥吏 via CSI-D-055; J2:694 貴人扶持 / 同紫微發福 via OD-TEXT-J2-694-FUCHI) while visibly disclosing B3 digital text variants?',
      options: ['A (Recommended once human HQ-01/W1-J4 sign-off completes: accept W1 witness repairs with mandatory B3 variant disclosure and CSI-D-055 closure)', 'B (Keep strict B3 WS2/derived-juan2.txt only -> both cells stay SOURCE_LIMITED)'],
      recommendedOption: 'A',
      maxPostDecisionCellGain: 2,
      remainingSecondaryGates: ['Human paleographic sign-off (expertVerified: false)', 'Add CSI-D-055 to p2Palaces.js'],
    },
    {
      id: 'OD-CT13-06',
      title: 'Cross-Entry Absent Own-Entries (5 Cells): Bounded Hold vs Juan 1 Q&A / Co-Host Lookup',
      cells: ['tai_bach:that_sat', 'phuc_duc:thien_luong', 'dien_trach:that_sat', 'tat_ach:tham_lang', 'tat_ach:thien_luong'],
      question: 'Across the 5 cells with 0 J2/W1 own-entries (yet 12 reciprocal co-host lines in J2 — 5 ALREADY RELEASED on host stars — plus 3 Juan 1 Q&A leads), should the catalog maintain strict own-entry neutral-unavailable (OD-UX-01), open a J1 Q&A domain contract, or authorize reciprocal co-host display?',
      options: ['A (Recommended now: maintain J2/W1 own-entry boundary -> 5 cells stay neutral-unavailable while reciprocal host readings remain served on their host stars)', 'B (Open J1 Q&A track for dien_trach:that_sat & tat_ach:tham_lang + capture thien_luong J1)', 'C (Authorize reciprocal co-host index under D-8 — explicitly prohibited without Owner rule because J2 omits solo/other-pair coverage for that star in that palace)'],
      recommendedOption: 'A',
      maxPostDecisionCellGain: 0,
      maxConditionalIfOptionB: 3,
      remainingSecondaryGates: ['Option A adds 0 cell count (100% honest coverage ceiling without J1 = 163/168)'],
    },
  ];

  // Cross-check exact 13-cell partition across decision groups
  const grouped = decisionGroups.flatMap((g) => g.cells).sort();
  const expected = [...base.missingMajorCells].sort();
  if (JSON.stringify(grouped) !== JSON.stringify(expected)) {
    throw new Error(`Decision group partition mismatch! grouped=${grouped.length}, expected=${expected.length}`);
  }
  const cellSet = cells.map((c) => c.cell).sort();
  if (JSON.stringify(cellSet) !== JSON.stringify(expected)) {
    throw new Error('Cells array does not exactly equal the 13 missing major cells!');
  }
  for (const c of cells) {
    if (!EVIDENCE_STATES.includes(c.evidenceStatus)) {
      throw new Error(`Invalid evidenceStatus on ${c.cell}: ${c.evidenceStatus}`);
    }
    if (c.releaseReadiness !== 'NOT_READY') {
      throw new Error(`Expected NOT_READY on ${c.cell}`);
    }
  }

  return {
    schema: 'b3.chinhtinh-final-13-evidence/1',
    status: 'RESEARCH_AND_DECISION_PACKAGE_INERT',
    activationAuthorized: false,
    selectedOption: null,
    releasedCountDelta: 0,
    baselineMainSha: BASELINE_MAIN_SHA,
    openPrNote: 'PR #854 (OD-SUPCTX-W7-01 MDC-SUPCTX/1 adoption PR 1) and PR #853 remain OPEN/unmerged and do not affect origin/main.',
    baselineCounts: {
      v3TotalCandidates: base.v3.candidates.length,
      v3ReleasedUnits: base.releasedTotal,
      v3WithheldUnits: base.withheldTotal,
      majorReleasedCells: base.releasedMajorCount,
      majorTotalCells: 168,
      majorUnreleasedCells: base.missingMajorCells.length,
      supportingReleasedUnits: base.releasedSupUnits,
      supportingReleasedCells: base.releasedSupCellsCount,
    },
    coverageCeilingsProjectionNote: {
      verifiedCurrent: '155 / 168 Chinh Tinh cells RELEASED',
      withWitnessRepairsOnly_OD_CT13_05: '157 / 168 (adds quan_loc:thien_dong, thien_di:thien_phu after HQ-01/W1-J4 human sign-off + CSI-D-055 + review)',
      withAllJ2DomainDecisionsAndRepairs_OD_CT13_01_to_05: '163 / 168 (all 8 non-absent J2 cells unblocked at domain level, still requiring authoring/compilation/review/release)',
      ifKeepingStrictJ2Boundary_OD_CT13_06_A: '163 / 168 practical J2 ceiling; remaining 5 cells hold neutral-unavailable (already serving 5/12 reciprocal pairs on host stars)',
      withAdditionalJ1QaContract_OD_CT13_06_B: '166 / 168 max across J2 + captured J1 excerpts/leads (tai_bach:that_sat has 0 own-entries in J2, W1, and committed J1 qa-that_sat-excerpt.txt; phuc_duc:thien_luong has 0 own-entries in J2 and W1, with full J1 問天梁 uncaptured in committed repo)',
    },
    sourcePins: {
      j2FullFileLfSha256: sha256Lf(j2Text),
      w2BrightnessProfileLfSha256: sha256Lf(readLf(W2_PATH)),
      v3ReleaseLfSha256: sha256Lf(baselineRelease),
      w2GradesForUnblockedStars: base.w2Grades,
      activeV2AuthorityFiles: [
        pinRef('docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json'),
        pinRef('docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json'),
        pinRef('docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json'),
        pinRef('docs/planning/adoption/v2/P2-BR.adoption.v2.json'),
        pinRef('docs/planning/adoption/OD-D1D6-P2-01.decision.md'),
      ],
      w1WitnessResearchArtifacts: [
        pinRef('docs/knowledge/research/independent-source-research-claude/SOURCE_INVENTORY.md'),
        pinRef('docs/knowledge/research/independent-source-research-claude/EVIDENCE_GAIN.md'),
        pinRef('docs/knowledge/research/independent-source-research-claude/QUAN_743_ANALYSIS.md'),
        pinRef('docs/knowledge/research/independent-source-research-claude/TRACK_D_PRINT_COLLATION.md'),
        pinRef('docs/planning/adoption/pending/W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md'),
        pinRef('docs/engineering/classical-source-research/w1-folios-provenance-and-handoffs-v3/w1-wave3-folios-and-provenance-matrix.json'),
      ],
      auditedClassicalCorpora: auditCorpusFiles(),
    },
    releasedHostUnitsForAbsent5Cells: {
      tai_bach_that_sat: findReleasedHosts(base.releasedCoHostPairs, 'tai_bach', 'that_sat', ['tu_vi', 'vu_khuc', 'liem_trinh']),
      phuc_duc_thien_luong: findReleasedHosts(base.releasedCoHostPairs, 'phuc_duc', 'thien_luong', ['thien_co', 'thai_duong', 'thien_dong']),
      dien_trach_that_sat: findReleasedHosts(base.releasedCoHostPairs, 'dien_trach', 'that_sat', ['vu_khuc', 'liem_trinh']),
      tat_ach_tham_lang: findReleasedHosts(base.releasedCoHostPairs, 'tat_ach', 'tham_lang', ['vu_khuc', 'liem_trinh']),
      tat_ach_thien_luong: findReleasedHosts(base.releasedCoHostPairs, 'tat_ach', 'thien_luong', ['thien_co', 'thien_dong']),
    },
    cells,
    decisionGroups,
  };
}

const args = new Set(process.argv.slice(2));
const mode = args.has('--write') ? 'write' : args.has('--check') ? 'check' : null;
if (!mode) {
  console.error('Usage: node build-and-verify.mjs --write | --check');
  process.exit(2);
}

const payload = buildPayload();
const formatted = `${JSON.stringify(payload, null, 2)}\n`;
const digest = sha256Lf(formatted);

if (mode === 'write') {
  fs.writeFileSync(OUT_PATH, formatted, 'utf8');
  console.log(JSON.stringify({ mode: 'write', out: path.relative(REPO_ROOT, OUT_PATH).replaceAll('\\', '/'), lfSha256: digest, cells: payload.cells.length, decisionGroups: payload.decisionGroups.length }, null, 2));
} else {
  if (!fs.existsSync(OUT_PATH)) {
    console.error(`Missing generated evidence file: ${OUT_PATH}`);
    process.exit(1);
  }
  const onDisk = lf(fs.readFileSync(OUT_PATH, 'utf8'));
  if (onDisk !== formatted) {
    console.error('chinh-tinh-final-13-evidence.v1.json is out of date; re-run with --write');
    process.exit(1);
  }
  console.log(JSON.stringify({ mode: 'check', status: 'UP_TO_DATE', lfSha256: digest, cells: payload.cells.length, decisionGroups: payload.decisionGroups.length }, null, 2));
}
