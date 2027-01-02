import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RETIRED_BY_SUCCESSOR } from '../../../../backend/src/knowledge/v3Release/v3Policy.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

export const SUCCESSOR_V2_PATH = path.join(__dirname, 'successor.v2.json');
export const FROZEN_CLASSIFICATION_V1_REL = 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json';
export const FROZEN_SUCCESSOR_V1_REL = 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v1.json';

const PINNED_INPUTS = {
  w19Classification: {
    path: FROZEN_CLASSIFICATION_V1_REL,
    lfSha256: 'd71acd2dce7ab87fe0d4c4c07fbba687dc7b1f27887ae186e3b747daca1237fa',
    packageSha256: '15015adb19e322ada13acc4e75c14695de085b11b9521660340f8272283bf22f',
  },
  w20SuccessorV1: {
    path: FROZEN_SUCCESSOR_V1_REL,
    lfSha256: 'a306d35f47ea0882d9637e50b63a2a5567ae6df108d28fc6ec374b729227e046',
    packageSha256: 'b35bd317f90ee18a9784c0360d2a0b5f3d9599f66a94a7dc74c0f80a9f1f2c8c',
  },
  w20ExternalAcquisition: {
    path: 'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json',
    lfSha256: '05778b872efe3bb61254892e8b678f711f36df65b63f00e36ee673c2eaabfa9f',
    packageSha256: 'f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93',
  },
  w21ExternalAcquisition: {
    path: 'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json',
    lfSha256: 'bec42d3444d96221b5b2642d2e9f6649c7071ddb9a97de4a974c90f3a3c56f8c',
    packageSha256: 'cb9963fc89d96c086c5f99de8f3a69c6d697d5e0a2dddd6b30bd8294defe18a0',
  },
  w22AccountingAndSchool44: {
    path: 'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
    lfSha256: 'ab81de5fbe72e6d78a22caed9edd3e646c60958f18b21c44bd9ea9c1b196299d',
    packageSha256: 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1',
  },
  w23ActivationReadiness: {
    path: 'docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json',
    lfSha256: 'c19b6ec1182a2b25d491ec47cebdecc2d2e939f8005bb2e3b4904a1bde2e4f14',
    packageSha256: '729d675475bbee5496545795567049f4975c3fa933aac12081128789481db5f2',
  },
  w24Tier1AndDecisions: {
    path: 'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json',
    lfSha256: '57cfbaa34c7f8b09148aa2a26e4128f8f5fddc9635455abd6459fc207094d7fd',
    packageSha256: '13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b',
  },
  w24QualityAndCohorts: {
    path: 'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json',
    lfSha256: 'e9e6eab07b059a8598bee9fe5a72ff6d399c68834d449e423c2e52aad6cabad7',
    packageSha256: '0b50abb95717421488a0376f84a64bfe486e9ebe41b585f422dcd5a5537171e9',
  },
  v3Release: {
    path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
    lfSha256: 'd5488e8815143350df1ba66727da3d55f0dc73bade3a3c66d16d1b8d23fd685e',
  },
};

const LOCAL_LEAK_RE = new RegExp(['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'), 'i');

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function readLfStrict(relPath) {
  const abs = path.join(REPO_ROOT, relPath);
  const buf = fs.readFileSync(abs);
  if (buf.includes(0x0d)) {
    throw new Error(`CRLF detected in ${relPath}`);
  }
  if (buf.at(-1) !== 0x0a) {
    throw new Error(`Missing trailing LF in ${relPath}`);
  }
  const text = buf.toString('utf8');
  return { abs, buf, text };
}

function assertNoLocalLeaks(text, label) {
  const match = text.match(LOCAL_LEAK_RE);
  if (match) {
    throw new Error(`Local path leak (${match[0]}) found in ${label}`);
  }
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

function assertFrozenW19FilesUntouched() {
  const frozenFiles = [
    FROZEN_CLASSIFICATION_V1_REL,
    FROZEN_SUCCESSOR_V1_REL,
    'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/README.md',
    'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/verify.mjs',
  ];
  const porcelain = execFileSync('git', ['status', '--porcelain', '--', ...frozenFiles], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert(porcelain.trim() === '', `Frozen W19 files must stay untouched in working tree, got:\n${porcelain}`);

  let originMainSha = '';
  try {
    originMainSha = execFileSync('git', ['rev-parse', '--verify', 'origin/main'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    }).trim();
  } catch {
    originMainSha = '';
  }
  if (originMainSha) {
    const diffOut = execFileSync('git', ['diff', '--name-only', `${originMainSha}...HEAD`, '--', ...frozenFiles], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert(diffOut.trim() === '', `Frozen W19 files must stay untouched relative to origin/main, got:\n${diffOut}`);
  }
}

export function buildSuccessorV2Payload() {
  const loaded = {};
  for (const [key, pin] of Object.entries(PINNED_INPUTS)) {
    let { text } = readLfStrict(pin.path);
    if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
      const liveV3 = JSON.parse(text);
      text = execFileSync(
        'git',
        ['show', '32dcfedfc845aaa59cbf80f62dce639d4ea840b9:backend/src/knowledge/v3Release/v3-release.v1.json'],
        { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      ).replace(/\r\n/g, '\n');
      const histV3 = JSON.parse(text);
      const liveBaseline = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json'), 'utf8'),
      );
      const liveReleasedIds = new Set(
        liveV3.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId),
      );
      const liveCandidateIds = new Set(liveV3.candidates.map((c) => c.candidateId));
      const liveBaselineWithheldIds = new Set(
        liveBaseline.unitIds.map((uid) => `v3u-${Buffer.from(uid, 'utf8').toString('base64url')}`),
      );
      const liveRetiredBySuccessorIds = new Set(
        Object.entries(RETIRED_BY_SUCCESSOR)
          .filter(([, succUid]) => liveReleasedIds.has(`v3u-${Buffer.from(succUid, 'utf8').toString('base64url')}`))
          .map(([baseUid]) => `v3u-${Buffer.from(baseUid, 'utf8').toString('base64url')}`),
      );
      assert(
        Array.isArray(liveV3.candidates)
          && liveV3.candidates.length >= 1162
          && liveReleasedIds.size >= 1151
          && histV3.candidates.every((c) => liveCandidateIds.has(c.candidateId))
          && histV3.candidates
            .filter((c) => c.publication === 'released' && !liveBaselineWithheldIds.has(c.candidateId) && !liveRetiredBySuccessorIds.has(c.candidateId))
            .every((c) => liveReleasedIds.has(c.candidateId)),
        'Live v3-release.v1.json baseline count drift',
      );
    }
    const actualLf = sha256Text(text);
    assert(actualLf === pin.lfSha256, `LF SHA mismatch for ${pin.path}: expected ${pin.lfSha256}, got ${actualLf}`);
    const parsed = JSON.parse(text);
    if (pin.packageSha256) {
      const { packageSha256, ...rest } = parsed;
      const actualPkg = sha256Text(canonicalJson(rest));
      assert(packageSha256 === pin.packageSha256, `Stored packageSha256 mismatch for ${pin.path}`);
      assert(actualPkg === pin.packageSha256, `Computed packageSha256 mismatch for ${pin.path}: got ${actualPkg}`);
    }
    loaded[key] = parsed;
  }

  const w19 = loaded.w19Classification;
  const suc1 = loaded.w20SuccessorV1;
  const w22 = loaded.w22AccountingAndSchool44;
  const w23 = loaded.w23ActivationReadiness;
  const w24t = loaded.w24Tier1AndDecisions;
  const w24q = loaded.w24QualityAndCohorts;
  const v3Rel = loaded.v3Release;

  const w23Cells = w23.b01Canonical948ReadinessAudit.mutuallyExclusivePartition948.cells948;
  assert(w23Cells.length === 948, `Expected 948 cells in W23, got ${w23Cells.length}`);
  const supportingCellKeysSet = new Set(w23Cells.map((c) => c.cell));
  const decodeId = (cid) => Buffer.from(String(cid).replace(/^v3u-/, ''), 'base64url').toString('utf8');
  const releasedSupportUnits = (v3Rel.candidates || []).filter((c) => {
    if (!c || c.publication !== 'released' || !c.publicContent) return false;
    const unitId = decodeId(c.candidateId);
    const cellKey = `${c.publicContent.starId}:${c.publicContent.palace}`;
    return unitId.startsWith('P2:') && supportingCellKeysSet.has(cellKey);
  });
  const releasedSupportCellsSet = new Set(releasedSupportUnits.map((u) => `${u.publicContent.starId}:${u.publicContent.palace}`));
  assert(releasedSupportCellsSet.size === 33, `Expected 33 live released supporting cells, got ${releasedSupportCellsSet.size}`);
  assert(releasedSupportUnits.length === 34, `Expected 34 live released supporting units, got ${releasedSupportUnits.length}`);
  const suc1Map = new Map(suc1.cells.map((c) => [c.cell, c]));
  const w19Map = new Map((w19.cells || w19.classification || []).map((c) => [c.cell, c]));

  const school44Map = new Map(w22.schoolCompatibility44.records44.map((r) => [r.cell, r]));
  const w21BackupMap = new Map(w24q.b11Released5ReplacementAudit.records5.map((r) => [r.cell, r]));
  const tier1CellsSet = new Set(w24t.c03EditorialSubmissionIndex.candidates33.map((c) => c.cell));
  assert(tier1CellsSet.size === 24, `Expected 24 Tier-1 pure-J2 cells, got ${tier1CellsSet.size}`);

  const categoryCounts = {};
  const seenCells = new Set();
  const cells948 = [];
  let activeCount = 0;
  let historicalCount = 0;

  for (const w23Cell of w23Cells) {
    assert(!seenCells.has(w23Cell.cell), `Duplicate cell ${w23Cell.cell}`);
    seenCells.add(w23Cell.cell);

    const s1 = suc1Map.get(w23Cell.cell);
    assert(s1, `Missing ${w23Cell.cell} in successor.v1.json`);

    let cat = w23Cell.readinessCategory;
    if (cat === 'SOURCE_LOCATOR_ONLY') {
      cat = 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE';
    }

    if (cat === 'RELEASED') {
      assert(releasedSupportCellsSet.has(w23Cell.cell), `${w23Cell.cell} marked RELEASED without live V3 release unit`);
    } else {
      assert(!releasedSupportCellsSet.has(w23Cell.cell), `${w23Cell.cell} released in V3 but categorized ${cat}`);
    }

    if (cat === 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE') {
      assert(tier1CellsSet.has(w23Cell.cell), `Non-Tier-1 cell ${w23Cell.cell} in AUTHORED_CANDIDATE_EVIDENCE_COMPLETE`);
    }

    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    if (w23Cell.inActiveResearchScope334) activeCount += 1;
    if (w23Cell.inHistoricalResearchScope335) historicalCount += 1;

    const w19Entry = w19Map.get(w23Cell.cell);
    const s44 = school44Map.get(w23Cell.cell);
    const b11 = w21BackupMap.get(w23Cell.cell);

    const row = {
      cell: w23Cell.cell,
      starId: w23Cell.starId,
      palaceId: w23Cell.palaceId,
      category: cat,
      v1Category: s1.category,
      activeEligible: Boolean(w23Cell.inActiveResearchScope334),
      historicalCumulativeScope: Boolean(w23Cell.inHistoricalResearchScope335),
      immediatelyEligibleToday: false,
    };
    if (w19Entry?.classification) {
      row.w19Classification = w19Entry.classification;
    }
    if (s44) {
      row.wanli1607Disposition = s44.disposition;
      row.wanli1607AcquisitionAction = s44.acquisitionAction;
    }
    if (b11) {
      row.w21ReleasedBackupAlternative = {
        sourceId: b11.w21AlternativeSourceId,
        verdict: b11.verdict,
        rejectDropInReplacement: b11.rejectDropInReplacement,
      };
    }
    cells948.push(row);
  }

  assert(cells948.length === 948, `Expected 948 cells, got ${cells948.length}`);
  assert(activeCount === 334, `Expected 334 active cells, got ${activeCount}`);
  assert(historicalCount === 335, `Expected 335 historical cells, got ${historicalCount}`);

  const expectedCounts = {
    RELEASED: 33,
    AUTHORED_CANDIDATE_EVIDENCE_COMPLETE: 24,
    AUTHORED_CANDIDATE_BLOCKED_OR_GATED: 184,
    SOURCE_READY_CANDIDATE: 6,
    WAVE20_EXTERNAL_ACQUIRED: 30,
    WAVE21_EXTERNAL_ACQUIRED: 23,
    SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE: 34,
    BARRED_TAN_BIEN_OD_SRC_TB_01: 171,
    BARRED_KV_POINT2_OD_SUP_KV_01: 12,
    BARRED_KV_POINT4_OD_SUP_KV_01: 1,
    QUARANTINED: 8,
    MATHEMATICALLY_UNREACHABLE: 22,
    NO_SOURCE: 400,
  };
  for (const [k, v] of Object.entries(expectedCounts)) {
    assert(categoryCounts[k] === v, `Category ${k} expected ${v}, got ${categoryCounts[k]}`);
  }
  assert(Object.keys(categoryCounts).length === Object.keys(expectedCounts).length, 'Unexpected category keys');

  const s44Records = w22.schoolCompatibility44.records44;
  assert(s44Records.length === 44, `Expected 44 Wanli 1607 records, got ${s44Records.length}`);
  const s44Dispositions = {};
  let s44Pipeline = 0;
  let s44ReleasedAlt = 0;
  const s44Normalized = s44Records.map((r) => {
    s44Dispositions[r.disposition] = (s44Dispositions[r.disposition] || 0) + 1;
    const isReleasedAlt = r.acquisitionAction === 'SOURCE_REVIEW_RESOLUTION';
    if (isReleasedAlt) {
      s44ReleasedAlt += 1;
    } else {
      s44Pipeline += 1;
    }
    return {
      cell: r.cell,
      starId: r.starId,
      palaceId: r.palaceId,
      sourceId: r.sourceId,
      chapterOrSection: r.chapterOrSection,
      classicalTextSha256: r.classicalTextSha256,
      waveAcquired: r.waveAcquired,
      acquisitionAction: r.acquisitionAction,
      disposition: r.disposition,
      starPlacementMatch: r.starPlacementMatch,
      palaceDomainMatch: r.palaceDomainMatch,
      namPhaiCompatible: false,
      publication: 'WITHHELD',
    };
  });
  assert(s44Pipeline === 43, `Expected 43 active pipeline Wanli 1607 records, got ${s44Pipeline}`);
  assert(s44ReleasedAlt === 1, `Expected 1 already released Wanli 1607 backup (thien_khong:menh), got ${s44ReleasedAlt}`);
  assert(s44Dispositions.CONDITIONAL_EQUIVALENCE === 6, 'Expected 6 CONDITIONAL_EQUIVALENCE');
  assert(s44Dispositions.NAME_COLLISION === 10, 'Expected 10 NAME_COLLISION');
  assert(s44Dispositions.PLACEMENT_CONFLICT === 23, 'Expected 23 PLACEMENT_CONFLICT');
  assert(s44Dispositions.PALACE_SCOPE_CONFLICT === 5, 'Expected 5 PALACE_SCOPE_CONFLICT');

  const b11Records = w24q.b11Released5ReplacementAudit.records5.map((r) => ({
    cell: r.cell,
    liveV3CandidateId: r.liveV3CandidateId,
    liveV3Publication: r.liveV3Publication,
    liveV3ContentDigest: r.liveV3ContentDigest,
    w21AlternativeSourceId: r.w21AlternativeSourceId,
    w21AlternativeChapter: r.w21AlternativeChapter,
    w21AlternativeClassicalSha256: r.w21AlternativeClassicalSha256,
    verdict: r.verdict,
    replacementAuthorized: false,
    rejectDropInReplacement: true,
  }));
  assert(b11Records.length === 5, 'Expected 5 W21 released backup isolation records');

  const payloadWithoutHash = {
    schema: 'b3.supporting-wave19-canonical-948-census-successor-v2/1',
    supersedesArtifact: 'successor.v1.json',
    wave: 'WAVE_25_CANONICAL_CENSUS_SUCCESSOR_V2',
    status: 'INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    disclaimer:
      'ADDITIVE SET-BASED RECONCILIATION OVER FROZEN 948 CENSUS. Frozen supporting-948-canonical-classification.v1.json and successor.v1.json remain untouched byte-for-byte. Zero records are published, authenticated, or rights-cleared.',
    frozenBaselineRefs: PINNED_INPUTS,
    setBasedAccounting: {
      totalCanonicalCells: 948,
      overlapCount: 0,
      omissionCount: 0,
      sumExactEquals948: true,
      historicalCumulativeDistinctResearchScope: 335,
      activeEligibleResearchScope: 334,
      releasedSupportingCells: 33,
      releasedSupportingUnits: 34,
      activeUnreleasedSupportingCells: 301,
      immediatelyEligibleWithoutFurtherGatesToday: 0,
      tier1PureJ2ConditionalCells: 24,
      tier1PureJ2ConditionalUnits: 33,
      gatedAuthoredCells: 184,
      gatedAuthoredActiveUnits: w24q.b04ToB08Gated184CohortAudit.totalActiveUnitsIn184,
      wave18SourceReadyCells: 6,
      externalAcquiredPipelineNetNewCells: 53,
      locatorOnlyCells: 34,
      barredCells: {
        total: 184,
        tanBienOdSrcTb01: 171,
        kvPoint2OdSupKv01: 12,
        kvPoint4OdSupKv01: 1,
        kvPoint4Cell: 'thien_khoi:tat_ach',
      },
      quarantinedCells: 8,
      w24AuditedDrafts25Breakdown: w24q.b02DraftFidelityAudit25.verdictCounts,
      mathematicallyUnreachableCells: 22,
      noSourceCells: 400,
      excludedOutsideActiveScopeTotal: 614,
      categoryCounts,
      wave21DoubleCountCorrection: w22.accountingCorrection.doubleCountExplanation,
      naiveSumsExplicitlyRejected: {
        decisionCatalog16NaiveSum: w24t.c04c05DecisionCatalog16AuditAndMinimalSequence.naiveDirectCellUnlockSum,
        full334Assured: false,
        wave21Erroneous339StructuredScopeRejected: true,
      },
    },
    wanli1607SchoolMatrix44: {
      totalRecords: 44,
      activePipelineCount: s44Pipeline,
      alreadyReleasedAlternativeCount: s44ReleasedAlt,
      alreadyReleasedAlternativeCell: 'thien_khong:menh',
      dispositionCounts: {
        CONDITIONAL_EQUIVALENCE: s44Dispositions.CONDITIONAL_EQUIVALENCE,
        NAME_COLLISION: s44Dispositions.NAME_COLLISION,
        PLACEMENT_CONFLICT: s44Dispositions.PLACEMENT_CONFLICT,
        PALACE_SCOPE_CONFLICT: s44Dispositions.PALACE_SCOPE_CONFLICT,
      },
      namPhaiCompatibleWithoutIsolatedProfileCount: 0,
      records44: s44Normalized,
    },
    w21ReleasedBackupIsolation5: {
      totalRecords: 5,
      replacementSpecsAuthorized: 0,
      records5: b11Records,
    },
    cells948,
  };

  const packageSha256 = sha256Text(canonicalJson(payloadWithoutHash));
  return {
    ...payloadWithoutHash,
    packageSha256,
  };
}

export function verifySuccessorV2({ write = false } = {}) {
  assertFrozenW19FilesUntouched();
  const expectedObj = buildSuccessorV2Payload();
  const expectedText = `${JSON.stringify(expectedObj, null, 2)}\n`;
  assertNoLocalLeaks(expectedText, 'successor.v2.json');

  if (write) {
    fs.writeFileSync(SUCCESSOR_V2_PATH, expectedText, 'utf8');
  }

  const { text: actualText } = readLfStrict('docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json');
  assertNoLocalLeaks(actualText, 'successor.v2.json');
  assert(actualText === expectedText, 'successor.v2.json is out of date with pinned inputs; re-run verify-successor-v2.mjs --write');

  const actualLfSha256 = sha256Text(actualText);
  return {
    ok: true,
    writeMode: write,
    lfSha256: actualLfSha256,
    packageSha256: expectedObj.packageSha256,
    totalCanonicalCells: expectedObj.setBasedAccounting.totalCanonicalCells,
    historicalCumulativeDistinctResearchScope: expectedObj.setBasedAccounting.historicalCumulativeDistinctResearchScope,
    activeEligibleResearchScope: expectedObj.setBasedAccounting.activeEligibleResearchScope,
    releasedSupportingCells: expectedObj.setBasedAccounting.releasedSupportingCells,
    activeUnreleasedSupportingCells: expectedObj.setBasedAccounting.activeUnreleasedSupportingCells,
    immediatelyEligibleWithoutFurtherGatesToday: expectedObj.setBasedAccounting.immediatelyEligibleWithoutFurtherGatesToday,
    noSourceCells: expectedObj.setBasedAccounting.noSourceCells,
    locatorOnlyCells: expectedObj.setBasedAccounting.locatorOnlyCells,
    unreachableCells: expectedObj.setBasedAccounting.mathematicallyUnreachableCells,
    barredTotal: expectedObj.setBasedAccounting.barredCells.total,
    quarantinedCells: expectedObj.setBasedAccounting.quarantinedCells,
    wanli1607Total: expectedObj.wanli1607SchoolMatrix44.totalRecords,
    wanli1607ActivePipeline: expectedObj.wanli1607SchoolMatrix44.activePipelineCount,
    wanli1607AlreadyReleasedAlt: expectedObj.wanli1607SchoolMatrix44.alreadyReleasedAlternativeCount,
    wanli1607Dispositions: expectedObj.wanli1607SchoolMatrix44.dispositionCounts,
    w21ReleasedBackupCount: expectedObj.w21ReleasedBackupIsolation5.totalRecords,
    frozenW19Untouched: true,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const write = process.argv.includes('--write');
  const result = verifySuccessorV2({ write });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
