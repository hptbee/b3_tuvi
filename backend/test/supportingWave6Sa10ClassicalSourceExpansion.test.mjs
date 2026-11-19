import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { checkMarkdownFile } from "../../scripts/check-doc-links.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

const SA10_DIR = path.join(
  REPO_ROOT,
  "docs/engineering/release-preparation/supporting-wave6-expansion/sa10-classical-source-expansion"
);
const LEADS_JSON_PATH = path.join(
  SA10_DIR,
  "classical-source-expansion-leads.v1.json"
);
const REPORT_MD_PATH = path.join(
  SA10_DIR,
  "CLASSICAL_SOURCE_EXPANSION_REPORT.md"
);
const CENSUS_WAVE14_PATH = path.join(
  REPO_ROOT,
  "docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json"
);
const NAJ_W1_AUDIT_PATH = path.join(
  REPO_ROOT,
  "docs/planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json"
);

const MANDATORY_NINE_FIELDS = [
  "bibliographicMetadata",
  "pageFolioSectionLocator",
  "exactQuoteOrScopedTranscript",
  "sha256Digest",
  "rightsAndAuthenticationClassification",
  "starIdentityMapping",
  "palaceMapping",
  "conditionAndPredicateRequirements",
  "quarantineOrEligibilityStatus",
];

const EXPECTED_SET_A_CELLS = [
  "kinh_duong:huynh_de",
  "da_la:huynh_de",
  "hoa_tinh:phu_the",
  "linh_tinh:phu_the",
  "ta_phu:no_boc",
  "huu_bat:no_boc",
  "van_xuong:no_boc",
  "van_khuc:no_boc",
  "loc_ton:tat_ach",
  "kinh_duong:tat_ach",
  "da_la:tat_ach",
  "hoa_tinh:phu_mau",
];

const EXPECTED_SET_B_CELLS = [
  "van_khuc:phuc_duc",
  "thien_ma:phu_the",
  "van_xuong:phuc_duc",
  "ta_phu:phuc_duc",
  "huu_bat:phuc_duc",
  "kinh_duong:dien_trach",
  "da_la:dien_trach",
  "linh_tinh:phu_mau",
];

const EXPECTED_J1_CELLS = [
  "thien_khoc:menh",
  "thien_hu:menh",
  "thien_hinh:menh",
  "thien_dieu:menh",
];

const ALLOWED_ELIGIBILITY_STATUSES = new Set([
  "ELIGIBLE_FOR_CANDIDATE_PACKAGING",
  "ALREADY_PACKAGED_IN_BATCH_E_K_O",
  "BLOCKED_PENDING_PLATE_OR_DECISION",
]);

const EXPECTED_QUARANTINE_CODES = [
  "GR-01_THIEN_KHONG_VS_DIA_KHONG",
  "GR-02_LIANGCHONG_HUAGAI",
  "GR-03_WUQU_GUASU",
  "GR-04_TAIFU_SANTAI_BAZUO_HOMONYMS",
  "GR-05_AN_QUANG_THIEN_QUY_SILENCE",
  "GROUP-06_XIAOER_ID_HAO_RETRACTIONS_DZ1485_CLASS_D_IP",
];

function computeLfSha256(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(normalized, "utf8").digest("hex");
}

function readLfLines(absPath) {
  const raw = fs.readFileSync(absPath, "utf8").replace(/\r\n/g, "\n");
  return {
    rawLf: raw,
    lines: raw.split("\n"),
  };
}

test("SA-10 classical-source-expansion-leads.v1.json matches Wave 14 census arithmetic and governance locks", () => {
  assert.ok(fs.existsSync(LEADS_JSON_PATH), "Missing SA-10 leads JSON");
  const artifact = JSON.parse(fs.readFileSync(LEADS_JSON_PATH, "utf8"));
  const census = JSON.parse(fs.readFileSync(CENSUS_WAVE14_PATH, "utf8"));
  const najAudit = JSON.parse(fs.readFileSync(NAJ_W1_AUDIT_PATH, "utf8"));

  assert.equal(artifact.schema, "b3.wave6-sa10-classical-source-expansion/1");
  assert.equal(artifact.subAgent, "SA-10");

  // Governance locks
  assert.equal(artifact.governanceLocks.sourceAuthentication, "UNRESOLVED");
  assert.equal(artifact.governanceLocks.rights, "UNRESOLVED");
  assert.equal(artifact.governanceLocks.editorialRelease, "WITHHELD");
  assert.equal(artifact.governanceLocks.interpretationAllowed, false);
  assert.equal(artifact.governanceLocks.registeredInV3Release, false);
  assert.equal(artifact.governanceLocks.modernCopyrightedTextExcluded, true);
  assert.equal(artifact.governanceLocks.odSrcTb01RawTanBienProseExcluded, true);
  assert.equal(
    artifact.governanceLocks.pr734SixQuarantinedSourcesAndCollisionsExcluded,
    true
  );

  // Census arithmetic against census-wave14.generated.json
  const cb = artifact.censusBaseline;
  assert.equal(cb.totalSupportingStars, 79);
  assert.equal(cb.totalFunctionalPalaces, 12);
  assert.equal(cb.totalCells, 948);
  assert.equal(cb.totalSupportingStars * cb.totalFunctionalPalaces, 948);
  assert.equal(cb.sourceResearchedCells, 473);
  assert.equal(cb.noSourceCells, 475);
  assert.equal(cb.sourceResearchedCells + cb.noSourceCells, 948);
  assert.equal(cb.corpusExhaustedAtCurrentBaseline, true);

  assert.equal(cb.totalCells, census.totalCells);
  assert.equal(cb.sourceResearchedCells, census.counts.SOURCE_RESEARCHED);
  assert.equal(cb.noSourceCells, census.noSourceCells);
  assert.equal(
    cb.corpusExhaustedAtCurrentBaseline,
    census.corpusExhaustedAtCurrentBaseline
  );

  const srb = cb.sourceResearchedBreakdown;
  assert.equal(srb.registeredInV3Cells, 15);
  assert.equal(srb.registeredInV3Units, 16);
  assert.equal(srb.releasedInV3Cells, 14);
  assert.equal(srb.releasedInV3Units, 15);
  assert.equal(srb.withheldInV3Cells, 1);
  assert.equal(srb.withheldInV3Units, 1);
  assert.deepEqual(srb.withheldInV3CellKeys, ["loc_ton:dien_trach"]);
  assert.equal(srb.releasedInV3Cells + srb.withheldInV3Cells, 15);
  assert.equal(srb.sourceReadyCells, 99);
  assert.equal(srb.blockedWithEvidenceCells, 359);
  assert.equal(
    srb.registeredInV3Cells +
      srb.sourceReadyCells +
      srb.blockedWithEvidenceCells,
    473
  );

  // 16 verified NAJ W1 folios
  assert.equal(cb.verifiedNajW1Folios.count, 16);
  assert.equal(cb.verifiedNajW1Folios.folioIds.length, 16);
  assert.equal(najAudit.pr734NajW1Plates.acquisitionCount, 16);
  assert.equal(najAudit.pr734NajW1Plates.folios.length, 16);

  // Lead counts summary
  assert.equal(cb.leadCountsSummary.totalLeads, 24);
  assert.equal(cb.leadCountsSummary.setAPromotionLeadsCount, 12);
  assert.equal(cb.leadCountsSummary.setBEnrichmentLeadsCount, 8);
  assert.equal(cb.leadCountsSummary.toanThuJ1LeadsCount, 4);
  assert.equal(
    cb.leadCountsSummary.setAPromotionLeadsCount +
      cb.leadCountsSummary.setBEnrichmentLeadsCount +
      cb.leadCountsSummary.toanThuJ1LeadsCount,
    24
  );
  assert.equal(
    cb.noSourceCells - cb.leadCountsSummary.setAPromotionLeadsCount,
    463
  );
  assert.equal(cb.leadCountsSummary.remainingNoSourceCellsAfterSetA, 463);
});

test("SA-10 all 24 leads (12 Set A + 8 Set B + 4 Toan Thu J1) contain all 9 mandatory fields and verified SHA-256 digests", () => {
  const artifact = JSON.parse(fs.readFileSync(LEADS_JSON_PATH, "utf8"));
  assert.equal(artifact.leads.length, 24);

  assert.deepEqual(artifact.leadSets.setAPromotionCellKeys, EXPECTED_SET_A_CELLS);
  assert.deepEqual(artifact.leadSets.setBEnrichmentCellKeys, EXPECTED_SET_B_CELLS);
  assert.deepEqual(artifact.leadSets.toanThuJ1CellKeys, EXPECTED_J1_CELLS);

  const setALeads = artifact.leads.filter(
    (l) => l.leadSet === "SET_A_W1_PROMOTION"
  );
  const setBLeads = artifact.leads.filter(
    (l) => l.leadSet === "SET_B_W1_ENRICHMENT"
  );
  const j1Leads = artifact.leads.filter(
    (l) => l.leadSet === "TOAN_THU_J1_ZHU_XING_WEN_DA"
  );

  assert.equal(setALeads.length, 12);
  assert.equal(setBLeads.length, 8);
  assert.equal(j1Leads.length, 4);

  assert.deepEqual(
    setALeads.map((l) => l.cellKey),
    EXPECTED_SET_A_CELLS
  );
  assert.deepEqual(
    setBLeads.map((l) => l.cellKey),
    EXPECTED_SET_B_CELLS
  );
  assert.deepEqual(
    j1Leads.map((l) => l.cellKey),
    EXPECTED_J1_CELLS
  );

  for (const lead of artifact.leads) {
    for (const field of MANDATORY_NINE_FIELDS) {
      assert.ok(
        lead[field] && typeof lead[field] === "object",
        `Lead ${lead.leadId} (${lead.cellKey}) missing mandatory field: ${field}`
      );
    }

    // 1. bibliographicMetadata
    assert.ok(lead.bibliographicMetadata.title.length > 0);
    assert.ok(lead.bibliographicMetadata.editionOrShelfmark.length > 0);
    assert.ok(lead.bibliographicMetadata.holdingInstitution.length > 0);
    assert.ok(lead.bibliographicMetadata.volumeOrFolio.length > 0);

    // 2. pageFolioSectionLocator
    assert.ok(lead.pageFolioSectionLocator.section.length > 0);
    assert.ok(lead.pageFolioSectionLocator.folioOrPage.length > 0);
    assert.ok(lead.pageFolioSectionLocator.lineRange.length > 0);
    assert.ok(lead.pageFolioSectionLocator.repoFile.length > 0);
    assert.ok(lead.pageFolioSectionLocator.primaryLocator.length > 0);

    // 3. exactQuoteOrScopedTranscript & OD-SRC-TB-01 compliance
    assert.ok(lead.exactQuoteOrScopedTranscript.quoteHan.length > 0);
    assert.ok(
      lead.exactQuoteOrScopedTranscript.scopedTranscriptNote.length > 0
    );
    assert.equal(
      lead.exactQuoteOrScopedTranscript.rawTanBienProseReproduced,
      false,
      `OD-SRC-TB-01 violation on ${lead.cellKey}`
    );
    assert.equal(lead.exactQuoteOrScopedTranscript.odSrcTb01Compliant, true);

    // 4. sha256Digest against real repo file and passage lines
    const digestInfo = lead.sha256Digest;
    const repoAbsPath = path.join(REPO_ROOT, digestInfo.repoFile);
    assert.ok(
      fs.existsSync(repoAbsPath),
      `Missing backing repo file ${digestInfo.repoFile} for ${lead.cellKey}`
    );
    const { rawLf, lines } = readLfLines(repoAbsPath);
    const actualFileSha = computeLfSha256(rawLf);
    assert.equal(
      digestInfo.fileLfSha256,
      actualFileSha,
      `File SHA-256 mismatch for ${lead.cellKey} (${digestInfo.repoFile})`
    );

    const passageText = lines
      .slice(digestInfo.lineStart - 1, digestInfo.lineEnd)
      .join("\n");
    const actualPassageSha = computeLfSha256(passageText);
    assert.equal(
      digestInfo.passageLfSha256,
      actualPassageSha,
      `Passage SHA-256 mismatch for ${lead.cellKey} (${digestInfo.repoFile}:${digestInfo.lineStart}-${digestInfo.lineEnd})`
    );
    assert.equal(
      lead.exactQuoteOrScopedTranscript.quoteHan,
      passageText,
      `Exact quoteHan must match backing passage verbatim for ${lead.cellKey}`
    );

    const secAbsPath = path.join(REPO_ROOT, digestInfo.secondaryAuditFile);
    assert.ok(
      fs.existsSync(secAbsPath),
      `Missing secondaryAuditFile ${digestInfo.secondaryAuditFile} for ${lead.cellKey}`
    );
    const { rawLf: secRawLf } = readLfLines(secAbsPath);
    assert.equal(
      digestInfo.secondaryAuditFileLfSha256,
      computeLfSha256(secRawLf),
      `Secondary audit file SHA-256 mismatch for ${lead.cellKey}`
    );

    // 5. rightsAndAuthenticationClassification
    assert.equal(
      lead.rightsAndAuthenticationClassification.sourceAuthentication,
      "UNRESOLVED"
    );
    assert.equal(
      lead.rightsAndAuthenticationClassification.rights,
      "UNRESOLVED"
    );
    assert.ok(
      lead.rightsAndAuthenticationClassification.sourceFamily.length > 0
    );
    assert.ok(
      lead.rightsAndAuthenticationClassification.sourceFamilyStatus.length > 0
    );

    // 6. starIdentityMapping & #734 quarantine check
    const [expectedStarId, expectedPalaceId] = lead.cellKey.split(":");
    assert.equal(lead.starIdentityMapping.starId, expectedStarId);
    assert.ok(lead.starIdentityMapping.canonicalVietnameseName.length > 0);
    assert.ok(lead.starIdentityMapping.traditionalHanToken.length > 0);
    assert.equal(
      lead.starIdentityMapping.pr734QuarantineCheck.passed,
      true
    );
    assert.equal(
      lead.starIdentityMapping.pr734QuarantineCheck.collisionDetected,
      false
    );
    assert.deepEqual(
      lead.starIdentityMapping.pr734QuarantineCheck.checkedQuarantineGroups,
      ["GR-01", "GR-02", "GR-03", "GR-04", "GR-05", "GROUP-06"]
    );

    // 7. palaceMapping
    assert.equal(lead.palaceMapping.palaceId, expectedPalaceId);
    assert.ok(lead.palaceMapping.canonicalVietnameseName.length > 0);
    assert.ok(lead.palaceMapping.traditionalHanPalaceHeading.length > 0);

    // 8. conditionAndPredicateRequirements
    assert.ok(
      Array.isArray(
        lead.conditionAndPredicateRequirements.requiredDomainContracts
      )
    );
    assert.ok(
      Array.isArray(lead.conditionAndPredicateRequirements.requiredDecisionKeys)
    );
    assert.ok(
      lead.conditionAndPredicateRequirements.predicateSummary.length > 0
    );
    assert.ok(
      Array.isArray(
        lead.conditionAndPredicateRequirements.cohostOrGroupPredicates
      )
    );
    assert.ok(
      Array.isArray(
        lead.conditionAndPredicateRequirements.brightnessPredicates
      )
    );
    assert.ok(
      Array.isArray(lead.conditionAndPredicateRequirements.setPredicates)
    );
    assert.ok(
      Array.isArray(
        lead.conditionAndPredicateRequirements.unresolvedBlockerTags
      )
    );

    // 9. quarantineOrEligibilityStatus
    assert.ok(
      ALLOWED_ELIGIBILITY_STATUSES.has(
        lead.quarantineOrEligibilityStatus.status
      ),
      `Unexpected eligibility status on ${lead.cellKey}: ${lead.quarantineOrEligibilityStatus.status}`
    );
    assert.ok(
      lead.quarantineOrEligibilityStatus.wave5Or6PackagingRef.length > 0
    );
    assert.equal(
      lead.quarantineOrEligibilityStatus
        .pr734SixQuarantinedSourcesAndCollisionsExcluded,
      true
    );
    assert.deepEqual(
      lead.quarantineOrEligibilityStatus.excludedQuarantineGroups,
      EXPECTED_QUARANTINE_CODES
    );
  }
});

test("SA-10 enforces #734 6-group quarantine registry and exact 463/475 NO_SOURCE star-group breakdown", () => {
  const artifact = JSON.parse(fs.readFileSync(LEADS_JSON_PATH, "utf8"));
  const census = JSON.parse(fs.readFileSync(CENSUS_WAVE14_PATH, "utf8"));

  // #734 quarantine registry
  assert.equal(artifact.pr734QuarantineRegistry.quarantineCount, 6);
  assert.equal(artifact.pr734QuarantineRegistry.allSixExcludedFromLeads, true);
  assert.equal(
    artifact.pr734QuarantineRegistry.quarantineGroups.length,
    6
  );

  // Remaining NO_SOURCE breakdown
  const breakdown = artifact.remainingNoSourceStarGroupBreakdown;
  assert.equal(breakdown.wave14TotalNoSourceCells, 475);
  assert.equal(breakdown.setAPromotionLeadsCount, 12);
  assert.equal(
    breakdown.wave14TotalNoSourceCells - breakdown.setAPromotionLeadsCount,
    463
  );
  assert.equal(breakdown.netRemainingNoSourceAfterSetAPromotion, 463);

  const groupsById = new Map(breakdown.groups.map((g) => [g.groupId, g]));
  assert.ok(groupsById.has("RING_3_BAC_SI_12_STARS"));
  assert.ok(groupsById.has("RING_THAI_TUE_12_STARS"));
  assert.ok(groupsById.has("RING_TRUONG_SINH_12_STAGES"));
  assert.ok(groupsById.has("CORE_14_LUC_CAT_LUC_SAT_LOC_MA"));
  assert.ok(
    groupsById.has("MINOR_MONTH_HOUR_SEASONAL_AND_FIXED_SEAT_41_STARS")
  );

  const bacSi = groupsById.get("RING_3_BAC_SI_12_STARS");
  assert.equal(bacSi.starCount, 12);
  assert.equal(bacSi.stars.length, 12);
  assert.equal(bacSi.noSourceCellsInWave14, 71);
  assert.equal(
    bacSi.stars.reduce((acc, s) => acc + s.noSourceCells, 0),
    71
  );

  const thaiTue = groupsById.get("RING_THAI_TUE_12_STARS");
  assert.equal(thaiTue.starCount, 12);
  assert.equal(thaiTue.stars.length, 12);
  assert.equal(thaiTue.noSourceCellsInWave14, 98);
  assert.equal(
    thaiTue.stars.reduce((acc, s) => acc + s.noSourceCells, 0),
    98
  );

  const truongSinh = groupsById.get("RING_TRUONG_SINH_12_STAGES");
  assert.equal(truongSinh.starCount, 12);
  assert.equal(truongSinh.stages.length, 12);

  const core14 = groupsById.get("CORE_14_LUC_CAT_LUC_SAT_LOC_MA");
  assert.equal(core14.starCount, 14);
  assert.equal(core14.noSourceCellsInWave14, 2);
  assert.equal(core14.setALeadsInGroup, 12);

  const minor41 = groupsById.get(
    "MINOR_MONTH_HOUR_SEASONAL_AND_FIXED_SEAT_41_STARS"
  );
  assert.equal(minor41.starCount, 41);
  assert.equal(minor41.noSourceCellsInWave14, 304);
  assert.equal(
    minor41.subcategories.reduce((acc, sc) => acc + sc.starCount, 0),
    41
  );
  assert.equal(
    minor41.subcategories.reduce((acc, sc) => acc + sc.noSourceCells, 0),
    304
  );

  // Sum of catalog stars across the 4 catalog groups = 12 + 12 + 14 + 41 = 79
  assert.equal(
    bacSi.starCount + thaiTue.starCount + core14.starCount + minor41.starCount,
    79
  );
  // Sum of Wave 14 NO_SOURCE cells across the 4 catalog groups = 71 + 98 + 2 + 304 = 475
  assert.equal(
    bacSi.noSourceCellsInWave14 +
      thaiTue.noSourceCellsInWave14 +
      core14.noSourceCellsInWave14 +
      minor41.noSourceCellsInWave14,
    census.noSourceCells
  );
  // Net remaining after 12 Set A leads = 71 + 98 + (-10) + 304 = 463
  assert.equal(
    bacSi.netRemainingNoSourceCells +
      thaiTue.netRemainingNoSourceCells +
      core14.netRemainingNoSourceCells +
      minor41.netRemainingNoSourceCells,
    463
  );
});

test("SA-10 CLASSICAL_SOURCE_EXPANSION_REPORT.md passes checkMarkdownFile with zero broken links", () => {
  assert.ok(fs.existsSync(REPORT_MD_PATH), "Missing SA-10 Markdown report");
  const broken = checkMarkdownFile(REPORT_MD_PATH, REPO_ROOT);
  assert.deepEqual(broken, []);
});
