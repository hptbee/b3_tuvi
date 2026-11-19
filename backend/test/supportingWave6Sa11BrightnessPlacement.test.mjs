import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { checkMarkdownFile } from "../../scripts/check-doc-links.mjs";
import {
  buildFourPalaceSupportingEvidence,
  evaluateSupportingTrungChauContext,
  loadBridgePublishedAuthority,
  projectSupportingUnitToFormationSignals,
  resolveBridgeAuthority,
  runOfflineSupportingCrossEngineComparison as evaluateSupportingStarBridge,
  SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
} from "../private/supportingBridge/index.js";
import { convertB3 } from "../src/calendar/b3Calendar.js";
import { hourBranchIndex } from "../src/engine/hourBranch.js";
import { normalizeChart } from "../src/engine/normalizeChart.js";
import { calculateTuVi } from "../src/engine/tuviRules.mjs";
import { DK } from "../src/knowledge/semantics/domainContracts/contracts.js";
import {
  DA_LA_IMPOSSIBLE_BRANCHES,
  evaluateSupBrLeaf,
  KINH_DUONG_IMPOSSIBLE_BRANCHES,
  loadSupportingBrightnessProfile,
  SUPBR_CONTRACT_STARS,
} from "../src/knowledge/semantics/domainContracts/supBr.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

const SA11_DIR = path.join(
  REPO_ROOT,
  "docs/engineering/release-preparation/supporting-wave6-expansion/sa11-brightness-placement-audit",
);
const SA11_JSON_PATH = path.join(SA11_DIR, "supporting-brightness-placement-dossiers.v1.json");
const SA11_MD_PATH = path.join(SA11_DIR, "BRIGHTNESS_AND_PLACEMENT_DISPUTE_DOSSIER.md");

const IDENTITY_AUDIT_PATH = path.join(
  REPO_ROOT,
  "docs/engineering/supporting-campaign/supporting-identity-placement-audit-v1/identity-placement-audit.json",
);
const CROSS_SCHOOL_WITNESSES_PATH = path.join(
  REPO_ROOT,
  "docs/engineering/supporting-campaign/supporting-identity-placement-audit-v1/cross-school-and-witnesses.json",
);
const WITNESS_MATRIX_PATH = path.join(
  REPO_ROOT,
  "docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json",
);
const STAR_STATUS_PATH = path.join(REPO_ROOT, "backend/src/data/starStatus.json");
const KHOI_MAP_PATH = path.join(REPO_ROOT, "backend/src/data/khoiMap.json");
const VIET_MAP_PATH = path.join(REPO_ROOT, "backend/src/data/vietMap.json");
const LOC_MAP_PATH = path.join(REPO_ROOT, "backend/src/data/locMap.json");

const REQUIRED_FOCUS_STARS = [
  "van_xuong",
  "van_khuc",
  "kinh_duong",
  "da_la",
  "hoa_tinh",
  "linh_tinh",
  "loc_ton",
  "thien_khoi",
  "thien_viet",
];

const REQUIRED_QUARANTINE_IDS = [
  "Q-734-01",
  "Q-734-02",
  "Q-734-03",
  "Q-734-04",
  "Q-734-05",
  "Q-734-06",
];

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function fixChi(n) {
  return ((((n - 1) % 12) + 12) % 12) + 1;
}

function castEngineChart(input) {
  const { name, day, month, year, hour, gender } = input;
  const conversion = convertB3({ day, month, year });
  assert.equal(conversion.ok, true);
  const ld = conversion.lunar;
  const tvInfo = calculateTuVi(
    ld.canIndex,
    ld.chiIndex,
    ld.lunarDay,
    ld.lunarMonth,
    hourBranchIndex(hour),
    gender,
    ld.isLeapMonth,
  );
  const chart = normalizeChart({
    tuviInfo: tvInfo,
    lunarInfo: ld,
    input: { name, day, month, year, hour, gender },
  });
  assert.equal(chart.ok, true);
  return chart;
}

test("SA-11 dossier JSON and Markdown exist, are LF-only, and have zero broken doc links", () => {
  for (const filePath of [SA11_JSON_PATH, SA11_MD_PATH]) {
    assert.equal(fs.existsSync(filePath), true, `Missing file: ${filePath}`);
    const raw = fs.readFileSync(filePath, "utf8");
    assert.equal(raw.includes("\r"), false, `CR character found in ${filePath}`);
    assert.equal(raw.endsWith("\n"), true, `Missing trailing newline in ${filePath}`);
  }

  const dossier = readJson(SA11_JSON_PATH);
  assert.equal(dossier.schema, "b3.wave6-sa11-brightness-placement-dossiers/1");
  assert.equal(dossier.status, "PRIVATE_SA11_DISPUTE_DOSSIER_INERT");
  assert.equal(dossier.governance.publication, "WITHHELD");
  assert.equal(dossier.governance.editorialRelease, "WITHHELD");
  assert.equal(dossier.governance.expertVerified, false);
  assert.equal(dossier.governance.interpretationAllowed, false);
  assert.equal(dossier.governance.publicServingAllowed, false);
  assert.equal(dossier.governance.registeredInV3Release, false);
  assert.equal(dossier.governance.vnTamHopDefaultPreserved, true);
  assert.equal(dossier.governance.starStatusJsonReadInEvaluator, false);
  assert.equal(dossier.governance.supBrContractUnmodified, true);

  const linkIssues = checkMarkdownFile(SA11_MD_PATH, REPO_ROOT);
  assert.deepEqual(linkIssues, [], `Broken markdown links: ${JSON.stringify(linkIssues)}`);
});

test("SA-11 9 focus stars reconcile against SUPBR_J2_PROFILES, supbr-ext-primary-witness-matrix, identity-placement-audit, and starStatus.json", () => {
  const dossier = readJson(SA11_JSON_PATH);
  const SUPBR_J2_PROFILES = loadSupportingBrightnessProfile();
  const witnessMatrix = readJson(WITNESS_MATRIX_PATH);
  const wmStars = Object.fromEntries(
    witnessMatrix.starCrossWitnessMatrix.map((s) => [s.starId, s]),
  );
  const identityAudit = readJson(IDENTITY_AUDIT_PATH);
  const starStatus = readJson(STAR_STATUS_PATH);
  const khoiMap = readJson(KHOI_MAP_PATH);
  const vietMap = readJson(VIET_MAP_PATH);
  const locMap = readJson(LOC_MAP_PATH);

  assert.equal(dossier.sourceReferences.supBrJ2Wave3Sha256, SUPBR_J2_PROFILES.contentSha256);
  assert.deepEqual(dossier.supBrContractStars, SUPBR_CONTRACT_STARS);
  assert.deepEqual(
    dossier.focusStars.map((s) => s.starId),
    REQUIRED_FOCUS_STARS,
  );

  const byId = Object.fromEntries(dossier.focusStars.map((s) => [s.starId, s]));
  const auditById = Object.fromEntries(
    identityAudit.identityAndHomonymRegistry.all79SupportingStars.map((e) => [e.starId, e]),
  );

  for (const starId of REQUIRED_FOCUS_STARS) {
    assert.ok(auditById[starId], `Missing ${starId} in identity-placement-audit.json`);
    const entry = byId[starId];
    assert.equal(entry.inSupBrContract, SUPBR_CONTRACT_STARS.includes(starId));
    assert.equal(
      entry.inStarStatusJson,
      Object.prototype.hasOwnProperty.call(starStatus, entry.displayName),
    );
  }

  // 1. van_xuong
  const vx = byId.van_xuong;
  assert.equal(vx.inForbiddenBrightness5, true);
  assert.deepEqual(
    vx.brightnessAudit.polarityConflictBranches,
    wmStars.van_xuong.polarityConflictBranches,
  );
  assert.deepEqual(vx.brightnessAudit.j2VsWqcW1PolarityFlipBranches, [3, 7, 11]);
  assert.deepEqual(vx.brightnessAudit.rtFlipBranchesVsChineseTables, [2, 6, 7, 11]);
  assert.equal(vx.brightnessAudit.targetedBlockedCells.length, 7);

  // 2. van_khuc
  const vk = byId.van_khuc;
  assert.equal(vk.inSupBrContract, true);
  for (let b = 1; b <= 12; b++) {
    const key = Object.keys(vk.brightnessAudit.witnessGradesByBranch)[b - 1];
    const row = vk.brightnessAudit.witnessGradesByBranch[key];
    const j2Cell = SUPBR_J2_PROFILES.cells.van_khuc[String(b)];
    assert.equal(row.J2, j2Cell.grade);
    assert.equal(row.foldedJ2, j2Cell.foldedGrade ?? j2Cell.grade);
    assert.equal(row.RT, starStatus["Văn Khúc"][String(b)]);
  }
  assert.equal(vk.brightnessAudit.witnessGradesByBranch["7_Ngo"].RT, "H");

  // 3. kinh_duong
  const kd = byId.kinh_duong;
  assert.deepEqual(kd.placementAudit.impossibleBranches, [...KINH_DUONG_IMPOSSIBLE_BRANCHES]);
  assert.deepEqual(kd.brightnessAudit.maskedUnresolvedBranches, [3, 6, 9, 12]);
  assert.deepEqual(kd.brightnessAudit.unmappedTokens, ["閑宮"]);
  for (const b of [2, 5, 8, 11]) {
    assert.equal(SUPBR_J2_PROFILES.cells.kinh_duong[String(b)].grade, "入廟");
  }
  for (const b of [1, 4, 7, 10]) {
    assert.equal(SUPBR_J2_PROFILES.cells.kinh_duong[String(b)].grade, "陷地");
  }
  for (const b of [3, 6, 9, 12]) {
    assert.equal(SUPBR_J2_PROFILES.cells.kinh_duong[String(b)].status, "UNRESOLVED");
  }
  const activeSupBr = new Set([DK.SUP_BR]);
  const xianGongEval = evaluateSupBrLeaf({
    starId: "kinh_duong",
    branchId: 2,
    grades: ["廟"],
    rawToken: "閑宮",
    profile: SUPBR_J2_PROFILES,
    active: activeSupBr,
  });
  assert.equal(xianGongEval.status, "UNRESOLVED");
  assert.equal(xianGongEval.detail.reasons.includes("UNMAPPED_BRIGHTNESS_TOKEN"), true);

  // 4. da_la
  const dl = byId.da_la;
  assert.deepEqual(dl.placementAudit.impossibleBranches, [...DA_LA_IMPOSSIBLE_BRANCHES]);
  assert.deepEqual(dl.brightnessAudit.maskedUnresolvedBranches, [1, 4, 7, 10]);
  for (const b of [2, 5, 8, 11]) {
    assert.equal(SUPBR_J2_PROFILES.cells.da_la[String(b)].grade, "入廟");
  }
  for (const b of [3, 6, 9, 12]) {
    assert.equal(SUPBR_J2_PROFILES.cells.da_la[String(b)].grade, "陷地");
  }
  for (const b of [1, 4, 7, 10]) {
    assert.equal(SUPBR_J2_PROFILES.cells.da_la[String(b)].status, "UNRESOLVED");
  }

  // 5. hoa_tinh & 6. linh_tinh
  const ht = byId.hoa_tinh;
  const lt = byId.linh_tinh;
  assert.equal(ht.inForbiddenBrightness5, true);
  assert.equal(lt.inForbiddenBrightness5, true);
  assert.deepEqual(
    ht.brightnessAudit.polarityConflictBranches,
    wmStars.hoa_tinh.polarityConflictBranches,
  );
  assert.deepEqual(
    lt.brightnessAudit.polarityConflictBranches,
    wmStars.linh_tinh.polarityConflictBranches,
  );
  assert.deepEqual(lt.brightnessAudit.hardPolarityReversal5Branches, [2, 5, 9, 10, 12]);
  const hlCounts =
    identityAudit.placementDivergencesAndWoodblockWitnesses.hoaTinhLinhTinh288And1440.verifiedCounts;
  assert.equal(hlCounts.hoaMatchVsBothFwd288, 168);
  assert.equal(hlCounts.linhMatchVsBothFwd288, 168);
  assert.equal(hlCounts.bothMatchVsBothFwd288, 48);

  // 7. loc_ton
  const ltStar = byId.loc_ton;
  assert.deepEqual(ltStar.placementAudit.impossibleBranches, [2, 5, 8, 11]);
  const reachableLocBranches = [...new Set(Object.values(locMap))].sort((a, b) => a - b);
  assert.deepEqual(reachableLocBranches, ltStar.placementAudit.reachableBranches);
  assert.deepEqual(wmStars.loc_ton.j2ProseLines, [436]);

  // 8. thien_khoi & 9. thien_viet
  const tk = byId.thien_khoi;
  const tv = byId.thien_viet;
  for (let stem = 0; stem < 10; stem++) {
    const kBranch = khoiMap[String(stem)];
    const vBranch = vietMap[String(stem)];
    assert.notEqual(kBranch, vBranch, `Khoi/Viet must never co-host on stem ${stem}`);
  }
  assert.equal(tk.placementAudit.disputedStems.Canh_6.vnTamHopDefault_W1_WS2_TrungChau, 2);
  assert.equal(tk.placementAudit.disputedStems.Canh_6.vnTanBien_T1, 7);
  assert.equal(tk.placementAudit.disputedStems.Tan_7.vnTamHopDefault_W1_WS2_T1, 7);
  assert.equal(tk.placementAudit.disputedStems.Tan_7.trungChau_qs1_XinFengHuMa, 3);
  assert.equal(tv.placementAudit.disputedStems.Canh_6.vnTamHopDefault_W1_WS2_TrungChau, 8);
  assert.equal(tv.placementAudit.disputedStems.Canh_6.vnTanBien_T1, 3);
  assert.equal(tv.placementAudit.disputedStems.Tan_7.vnTamHopDefault_W1_WS2_T1, 3);
  assert.equal(tv.placementAudit.disputedStems.Tan_7.trungChau_qs1_XinFengHuMa, 7);
});

test("SA-11 6 mandatory #734 identity quarantines hold with combinatorial proofs", () => {
  const dossier = readJson(SA11_JSON_PATH);
  const identityAudit = readJson(IDENTITY_AUDIT_PATH);
  const crossSchool = readJson(CROSS_SCHOOL_WITNESSES_PATH);
  assert.deepEqual(
    dossier.quarantineDossiers.map((q) => q.quarantineId),
    REQUIRED_QUARANTINE_IDS,
  );
  for (const q of dossier.quarantineDossiers) {
    assert.equal(q.preserved, true);
  }

  // Q-734-01: dia_khong (hour-based) vs thien_khong (Thai Tue + 1) -> 12/144 co-location
  let coLocatedCount = 0;
  for (let yearChi = 1; yearChi <= 12; yearChi++) {
    for (let hour = 1; hour <= 12; hour++) {
      const diaKhong = fixChi(12 - hour + 1);
      const thienKhong = fixChi(yearChi + 1);
      if (diaKhong === thienKhong) coLocatedCount++;
    }
  }
  assert.equal(coLocatedCount, 12);

  // Q-734-03 & Q-734-04: co_than/qua_tu and thai_phu/phong_cao fixed distance 4 (0 co-host)
  const coMap = [3, 3, 6, 6, 6, 9, 9, 9, 12, 12, 12, 3];
  const quaMap = [11, 11, 2, 2, 2, 5, 5, 5, 8, 8, 8, 11];
  for (let i = 0; i < 12; i++) {
    assert.notEqual(coMap[i], quaMap[i]);
    assert.equal((coMap[i] - quaMap[i] + 12) % 12, 4);
  }
  for (let hour = 1; hour <= 12; hour++) {
    const vanKhuc = fixChi(5 + hour - 1);
    const thaiPhu = fixChi(vanKhuc + 2);
    const phongCao = fixChi(vanKhuc - 2);
    assert.notEqual(thaiPhu, phongCao);
  }

  // Q-734-05: an_quang / thien_quy Toan Thu silence + thien_quy 60/360 reverse vs forward match
  assert.equal(
    identityAudit.placementDivergencesAndWoodblockWitnesses.thienQuyAndAnQuang360.thienQuy
      .b3VsFwdMatchCount,
    60,
  );
  assert.deepEqual(
    identityAudit.placementDivergencesAndWoodblockWitnesses.thienQuyAndAnQuang360.thienQuy
      .b3VsFwdMatchDays,
    [2, 8, 14, 20, 26],
  );
  let thienQuyMatch = 0;
  for (let hour = 1; hour <= 12; hour++) {
    const vanKhuc = fixChi(5 + hour - 1);
    for (let day = 1; day <= 30; day++) {
      const rev = fixChi(vanKhuc - day + 2);
      const fwd = fixChi(vanKhuc + day - 2);
      if (rev === fwd) thienQuyMatch++;
    }
  }
  assert.equal(thienQuyMatch, 60);

  // Q-734-06: dai_hao (Bac Si ring index 9) vs tue_pha (Thai Tue + 6)
  const locMap = readJson(LOC_MAP_PATH);
  const reachableDaiHao = new Set();
  for (const locPos of Object.values(locMap)) {
    reachableDaiHao.add(fixChi(locPos + 9));
    reachableDaiHao.add(fixChi(locPos - 9));
  }
  assert.deepEqual([...reachableDaiHao].sort((a, b) => a - b), [1, 3, 4, 6, 7, 9, 10, 12]);
});

test("SA-11 real ENGINE_CAST charts evaluate through supportingBridge and supBr fail-closed", () => {
  const dossier = readJson(SA11_JSON_PATH);
  const SUPBR_J2_PROFILES = loadSupportingBrightnessProfile();
  const realCap = loadBridgePublishedAuthority(REPO_ROOT);
  const authority = resolveBridgeAuthority({ authorityCapability: realCap });

  assert.equal(authority.ok, true);
  assert.equal(SUPPORTING_BRIDGE_GOVERNANCE_LOCKS.publication, "WITHHELD");
  assert.equal(SUPPORTING_BRIDGE_GOVERNANCE_LOCKS.interpretationAllowed, false);

  const sampleChart = castEngineChart(dossier.focusStars[0].engineCastWitness.birthInput);
  const evidence = buildFourPalaceSupportingEvidence(sampleChart);
  assert.equal(evidence.ok, true);
  assert.equal(evidence.publication, "WITHHELD");
  assert.equal(/[\u4e00-\u9fff]/.test(JSON.stringify(evidence)), false);

  const tcCtx = evaluateSupportingTrungChauContext(sampleChart);
  assert.equal(tcCtx.ok, true);
  assert.equal(tcCtx.publication, "WITHHELD");

  for (const star of dossier.focusStars) {
    const chart = castEngineChart(star.engineCastWitness.birthInput);
    const placedBranches = [];
    for (const p of chart.palaces) {
      if ((p.stars || []).some((s) => s.starId === star.starId)) {
        placedBranches.push(p.branchId);
      }
    }
    assert.deepEqual(
      placedBranches,
      [star.engineCastWitness.expectedHostBranchId],
      `Unexpected host branch for ${star.starId}`,
    );

    const supBrDefault = evaluateSupBrLeaf({
      starId: star.starId,
      branchId: star.engineCastWitness.expectedHostBranchId,
      grades: ["廟"],
      profile: SUPBR_J2_PROFILES,
      active: new Set(authority.activeDecisionKeys),
    });
    assert.equal(supBrDefault.status, "UNRESOLVED");
    assert.equal(
      supBrDefault.detail.reasons.includes("P2_DECISION_NOT_ACTIVE:MDC-SUPBR/1#SUP-BR"),
      true,
    );

    const unitProj = projectSupportingUnitToFormationSignals(chart, {
      unitId: `P2:${star.starId}:menh:sa11_probe`,
      starId: star.starId,
      palace: "menh",
      requiredDecisions: [DK.SUP_ZONE],
      predicate: {
        op: "and",
        items: [{ op: "star_present", target: "menh", starId: star.starId }],
      },
    });
    assert.equal(unitProj.ok, true);
    assert.equal(unitProj.unit.liveStatusUnderAuthorityV2, star.engineCastWitness.expectedV3Status);
    assert.equal(unitProj.publication, "WITHHELD");
    assert.equal(/[\u4e00-\u9fff]/.test(JSON.stringify(unitProj)), false);
  }

  const bridgeComparison = evaluateSupportingStarBridge(sampleChart, []);
  assert.equal(bridgeComparison.ok, true);
  assert.equal(bridgeComparison.publication, "WITHHELD");
});
