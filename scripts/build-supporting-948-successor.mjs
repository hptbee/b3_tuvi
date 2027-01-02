#!/usr/bin/env node
// Accounting successor to the frozen Wave 19 census. This is not release authority.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../backend/src/knowledge/stars/starContent.js';
import { SUPPORTING_LEVELC_COHORTS } from '../backend/src/knowledge/v3Release/supportingLevelCCohorts.js';
import {
  SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,
  tokenOf,
} from '../backend/src/knowledge/v3Release/v3Content.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const INPUT_PINS = Object.freeze({
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json': 'd71acd2dce7ab87fe0d4c4c07fbba687dc7b1f27887ae186e3b747daca1237fa',
  'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json': '05778b872efe3bb61254892e8b678f711f36df65b63f00e36ee673c2eaabfa9f',
  'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json': 'dd1976f27255d661164c927926c322d74a785743fbdd9e70b684e337912f1714',
  'backend/src/knowledge/v3Release/v3-release.v1.json': 'ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421',
});
export const OUTPUT_REL = 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v1.json';
const [W19, W20, GRID, RELEASE] = Object.keys(INPUT_PINS);
// Independently fixed canonical-content pins also protect the exported pure
// builder from callers who alter an object and recompute its self-hash.
const CONTENT_PINS = Object.freeze({
  wave19: 'eb7e3dfcfefd6b242cea619273ecfec47f42fb3d26b9838d4d3aa4df5a9cc56d',
  wave20: '9fc0e39de1dbb066591949061928a8767fa77ecbeb2db5558afd845d8c2ba76e',
  grid: '1f7559fcc609ce7d8fc6464f21f52ca36d0fac4ab9a6c3e01f4ed73c13ecca9a',
  release: '15def63bbf3a56721359a5d0e80086f616312103db5fde5253de598ef88961d0',
});
const PALACES = Object.freeze(['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de']);
const CATEGORIES = Object.freeze(['RELEASED', 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE', 'AUTHORED_CANDIDATE_BLOCKED_OR_GATED', 'SOURCE_READY_CANDIDATE', 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE', 'BARRED_TAN_BIEN_OD_SRC_TB_01', 'BARRED_KV_POINT2_OD_SUP_KV_01', 'QUARANTINED', 'MATHEMATICALLY_UNREACHABLE', 'NO_SOURCE', 'SCHOOL_RECONCILIATION_REQUIRED', 'SOURCE_REVIEW_REQUIRED']);
const WANLI = 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607';
const QUANSHU = new Set(['EXT_ZWDSS_QUANSHU_JUAN1', 'EXT_ZWDSS_QUANSHU_JUAN2', 'EXT_ZWDSS_QUANSHU_JUAN3']);
const sha = (value) => createHash('sha256').update(value, 'utf8').digest('hex');
const lf = (value) => value.replaceAll('\r\n', '\n');
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
function requireThat(condition, message) { if (!condition) throw new Error(`SUPPORTING_948_SUCCESSOR: ${message}`); }
function checkPackage(pkg, schema) {
  requireThat(pkg && pkg.schema === schema, `invalid schema ${schema}`);
  const { packageSha256, ...body } = pkg;
  requireThat(typeof packageSha256 === 'string' && packageSha256 === sha(canonicalJson(body)), `package digest mismatch ${schema}`);
  for (const key of ['registeredInV3Release', 'interpretationAllowed', 'ownerAuthorized', 'releaseAuthorized', 'isPermissionToPublish']) requireThat(pkg[key] === false, `invalid ${schema} lock ${key}`);
  requireThat(pkg.publication === 'WITHHELD' && pkg.sourceAuthentication === 'UNRESOLVED' && pkg.rights === 'UNRESOLVED' && pkg.claimedReleasedDelta === 0, `invalid ${schema} governance`);
}
const HISTORICAL_RELEASE_COMMIT = 'e02ca4543637cc57758122b29a256523baffa1df';
export function supportingReleaseSummary(release, gridStars) {
  const cells = [];
  let units = 0;
  for (const item of release?.candidates ?? []) {
    if (item?.publication !== 'released') continue;
    requireThat(item.publicContent && typeof item.publicContent.starId === 'string', 'released record missing identity');
    if (!gridStars.has(item.publicContent.starId)) continue;
    cells.push(`${item.publicContent.starId}:${item.publicContent.palace}`);
    units += 1;
  }
  return { cells: [...new Set(cells)].sort(), units };
}
export function reconcileLiveSupportingRelease(liveRelease, { wave19, wave20, grid, histRelease }) {
  const gridStars = new Set((grid?.cells ?? []).map((c) => c.starId));
  const histSum = supportingReleaseSummary(histRelease, gridStars);
  const liveSum = supportingReleaseSummary(liveRelease, gridStars);
  if (liveSum.units === histSum.units && JSON.stringify(liveSum.cells) === JSON.stringify(histSum.cells)) {
    return { mode: 'HISTORICAL_PARITY', historical: histSum, live: liveSum, tier1AddedCells: [] };
  }
  requireThat(
    histSum.cells.every((c) => liveSum.cells.includes(c)),
    'current release differs from historical census; explicit reconciliation required',
  );
  const histSet = new Set(histSum.cells);
  const addedCells = liveSum.cells.filter((c) => !histSet.has(c));
  const expectedTier1Cells = (wave19?.cells948 ?? [])
    .filter((c) => c.canonicalCategory === 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE')
    .map((c) => c.cell)
    .sort();
  const wave20Cells = new Set((wave20?.records ?? []).map((r) => r.cell));
  if (
    liveSum.units === histSum.units + 33
    && liveSum.cells.length === histSum.cells.length + expectedTier1Cells.length
    && JSON.stringify(addedCells) === JSON.stringify(expectedTier1Cells)
    && liveSum.cells.every((c) => !wave20Cells.has(c))
  ) {
    return { mode: 'RECONCILED_POST_TIER1_PR1044', historical: histSum, live: liveSum, tier1AddedCells: addedCells };
  }
  const explicitS004Doc = JSON.parse(readFileSync(path.join(ROOT, 'docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-s004/explicit-units.json'), 'utf8'));
  const explicitS004Cells = [...new Set((explicitS004Doc.units ?? []).map((u) => `${u.starId}:${u.palace}`))].sort();
  const expectedPostS004AddedCells = [...new Set([...expectedTier1Cells, ...explicitS004Cells])].sort();
  if (
    liveSum.units === histSum.units + 33 + 41
    && liveSum.cells.length === histSum.cells.length + expectedPostS004AddedCells.length
    && JSON.stringify(addedCells) === JSON.stringify(expectedPostS004AddedCells)
    && liveSum.cells.every((c) => !wave20Cells.has(c))
  ) {
    return { mode: 'RECONCILED_POST_EXPLICIT_S004', historical: histSum, live: liveSum, tier1AddedCells: expectedTier1Cells, explicitS004AddedCells: explicitS004Cells };
  }
  const levelCCells = [...new Set(SUPPORTING_LEVELC_COHORTS.flatMap((c) => Object.values(c.publicIdentities).map(([starId, palace]) => `${starId}:${palace}`)))].sort();
  const levelCSet = new Set(levelCCells);
  const levelCUnitsCount = SUPPORTING_LEVELC_COHORTS.reduce((sum, c) => sum + c.unitIds.length, 0);
  const expectedPostLevelCAddedCells = [...new Set([...expectedPostS004AddedCells, ...levelCCells])].sort();
  if (
    liveSum.units === histSum.units + 33 + 41 + levelCUnitsCount
      && liveSum.cells.length === histSum.cells.length + expectedPostLevelCAddedCells.length
      && JSON.stringify(addedCells) === JSON.stringify(expectedPostLevelCAddedCells)
      && liveSum.cells.filter((c) => !levelCSet.has(c)).every((c) => !wave20Cells.has(c))
  ) {
    return { mode: 'RECONCILED_POST_LEVELC', historical: histSum, live: liveSum, tier1AddedCells: expectedTier1Cells, explicitS004AddedCells: explicitS004Cells, levelCAddedCells: levelCCells };
  }
  const postLevelCSupportingUnits = [
    ...SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,
    ...SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,
    'P2:huu_bat:menh:2',
    'P2:huu_bat:menh:3',
    'P2:ta_phu:no_boc:2',
    'P3:formation:phu_bat_giap_menh:1',
    'P3:formation:xuong_khuc_giap_menh:1',
    'P3:formation:luong_trung_hoa_cai:1',
    'P3:formation:khoi_viet_giap_menh:1',
    'P3:formation:hoa_linh_giap_menh:1',
    'P3:formation:loc_ma_boi_an:1',
  ];
  const liveReleasedGridCandidates = new Map(
    (liveRelease?.candidates ?? [])
      .filter((item) => item?.publication === 'released' && gridStars.has(item.publicContent?.starId))
      .map((item) => [item.candidateId, item]),
  );
  const postLevelCPresent = postLevelCSupportingUnits.every((unitId) => liveReleasedGridCandidates.has(tokenOf(unitId)));
  // Accepted main 0f96d3ff (full artifact LF byte SHA256
  // 1f1dde39029863b85e0c2e52deff1a43a78d00915bd3d85cd879e8dcc2503840).
  // The fd2e436a 1017-unit census has 58 explicit P2 and 3 supporting-keyed P3
  // additions, no removed supporting IDs and no new cells. The full canonical
  // artifact pin binds existing revised texts as well as the additions; this is
  // accounting evidence only, never a release-authority grant.
  const liveCanonicalSha256 = sha(canonicalJson(liveRelease));
  const acceptedPostP12C = liveCanonicalSha256 === '3e6d26cf3d35a245e13fa778f550e94c03dd8ca9869ae7b603c11e681b5912a2';
  // Draft-only Phase13 accounting snapshot at 42bfab29 (LF SHA256
  // db99224699b9870ed966fb02b439f5267e823c68849a6e7638fc989e989e81a2).
  // All 1,616 prior WIP rows from bc00046f are retained exactly, with 224
  // identity-only withheld additions; no released IDs or cells are added.
  // The 60 existing revised texts are WIP, not a publication/authority grant.
  // Bind the complete artifact, never just its unchanged supporting census.
  const phase13Draft = liveCanonicalSha256 === '244c130722fc8319613aa9af4c4e2011d3ff87c40ea2a4e27280965b1299acb0';
  const phase13Release = liveCanonicalSha256 === 'c16d9e8b930894fba08e6da12756216cdc026202ccc88cc7e1c30a52be4fbfd3';
  const phase14B1Release = liveCanonicalSha256 === '4c253606689ab40aaa1af80824317b72e16c7a1ccb93478476ff40901bd3b150';
  const phase14B2Release = liveCanonicalSha256 === 'e8ddc4effb75888895479fefb5ab68e5aa77317eb86cb73233cafd0ff9337d7f';
  const phase14C1Release = liveCanonicalSha256 === '4c998c668e7132fb2417a12d5ebf4a4aad803e641bb9aacf0ae6d089af42ee85';
  if (acceptedPostP12C || phase13Draft || phase13Release || phase14B1Release || phase14B2Release || phase14C1Release) {
    const held = new Set(['P2:loc_ton:tu_tuc:2', 'P2:linh_tinh:phuc_duc:3', 'P2:van_khuc:tai_bach:3', 'P2:van_khuc:tai_bach:4']);
    const phase13AddedSupportingUnits = (phase13Release || phase14B1Release || phase14B2Release || phase14C1Release) ? [
      'P2:hoa_tinh:thien_di:4',
      'P2:huu_bat:menh:4',
      'P2:huu_bat:menh:5',
      'P2:linh_tinh:thien_di:3',
      'P2:ta_phu:menh:5',
      'P3:formation:loc_ma_giao_tri:1',
      'P3:formation:minh_loc_am_loc_w1:1',
      'P3:formation:tai_loc_giap_ma:1',
    ] : [];
    const laterUnits = [
      ...SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,
      ...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,
      ...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.filter(id => !held.has(id)),
      ...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS.filter(id => !held.has(id)),
      'P3:formation:ta_huu_dong_cung:1',
      'P3:formation:kinh_da_giap_menh:1',
      'P3:formation:am_loc:1',
      ...phase13AddedSupportingUnits,
    ];
    const expectedLaterCount = 61 + phase13AddedSupportingUnits.length;
    requireThat(
      laterUnits.length === expectedLaterCount && new Set(laterUnits).size === expectedLaterCount
        && laterUnits.every(id => liveReleasedGridCandidates.has(tokenOf(id)))
        && [...held].every(id => !liveReleasedGridCandidates.has(tokenOf(id)))
        && postLevelCPresent
        && liveSum.units === histSum.units + 33 + 41 + levelCUnitsCount + postLevelCSupportingUnits.length + laterUnits.length
        && liveSum.cells.length === histSum.cells.length + expectedPostLevelCAddedCells.length
        && JSON.stringify(addedCells) === JSON.stringify(expectedPostLevelCAddedCells)
        && liveSum.cells.filter(c => !levelCSet.has(c)).every(c => !wave20Cells.has(c)),
      'current release differs from historical census; explicit reconciliation required',
    );
    const mode = phase14C1Release
      ? 'RECONCILED_PHASE14C1_RELEASE_EXACT'
      : phase14B2Release
        ? 'RECONCILED_PHASE14B2_RELEASE_EXACT'
        : phase14B1Release
          ? 'RECONCILED_PHASE14B1_RELEASE_EXACT'
          : phase13Release
            ? 'RECONCILED_PHASE13_RELEASE_EXACT'
            : phase13Draft ? 'RECONCILED_PHASE13_DRAFT_EXACT' : 'RECONCILED_POST_P12C_EXACT';
    return { mode, historical: histSum, live: liveSum, tier1AddedCells: expectedTier1Cells, explicitS004AddedCells: explicitS004Cells, levelCAddedCells: levelCCells, expAddedUnitsCount: postLevelCSupportingUnits.length, laterAddedUnitsCount: laterUnits.length };
  }
  requireThat(
    postLevelCPresent
      && liveSum.units === histSum.units + 33 + 41 + levelCUnitsCount + postLevelCSupportingUnits.length
      && liveSum.cells.length === histSum.cells.length + expectedPostLevelCAddedCells.length
      && JSON.stringify(addedCells) === JSON.stringify(expectedPostLevelCAddedCells)
      && liveSum.cells.filter((c) => !levelCSet.has(c)).every((c) => !wave20Cells.has(c)),
    'current release differs from historical census; explicit reconciliation required',
  );
  return { mode: 'RECONCILED_POST_LEVELC_AND_EXP', historical: histSum, live: liveSum, tier1AddedCells: expectedTier1Cells, explicitS004AddedCells: explicitS004Cells, levelCAddedCells: levelCCells, expAddedUnitsCount: postLevelCSupportingUnits.length };
}
export function readPinnedInputs(root = ROOT) {
  const docs = {};
  for (const [file, expected] of Object.entries(INPUT_PINS)) {
    const text = readFileSync(path.join(root, file), 'utf8');
    if (file === RELEASE && path.resolve(root) === ROOT && sha(text) !== expected) {
      const histText = execFileSync('git', ['show', `${HISTORICAL_RELEASE_COMMIT}:${RELEASE}`], {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      });
      requireThat(sha(histText) === expected, `input pin mismatch ${file}`);
      const histRelease = JSON.parse(histText);
      const liveRelease = JSON.parse(text);
      reconcileLiveSupportingRelease(liveRelease, {
        wave19: docs[W19],
        wave20: docs[W20],
        grid: docs[GRID],
        histRelease,
      });
      docs[file] = histRelease;
      continue;
    }
    requireThat(sha(text) === expected, `input pin mismatch ${file}`);
    docs[file] = JSON.parse(text);
  }
  return { wave19: docs[W19], wave20: docs[W20], grid: docs[GRID], release: docs[RELEASE] };
}

export function buildSuccessor(inputs) {
  const { wave19, wave20, grid, release } = inputs;
  for (const [name, value] of Object.entries({ wave19, wave20, grid, release })) {
    requireThat(value && sha(canonicalJson(value)) === CONTENT_PINS[name], `input content pin mismatch ${name}`);
  }
  return buildFromStructurallyValidatedInputs(inputs);
}

// Non-authoritative validation hook for adversarial tests. It returns no census,
// bypasses independent pins, and must never be used as provenance evidence.
export function testOnlyValidateStructuralInputs(inputs) {
  buildFromStructurallyValidatedInputs(inputs);
}

function buildFromStructurallyValidatedInputs({ wave19, wave20, grid, release }) {
  checkPackage(wave19, 'b3.supporting-wave19-canonical-948-census/1');
  checkPackage(wave20, 'b3.supporting-wave20-external-classical-acquisition/1');
  requireThat(wave20.status === 'INERT', 'Wave20 status must remain inert');
  requireThat(Array.isArray(wave20.inputArtifactPins) && wave20.inputArtifactPins.some((p) => p.path === W19 && p.lfSha256 === INPUT_PINS[W19]), 'Wave20 census pin mismatch');
  requireThat(Array.isArray(grid?.cells) && grid.cells.length === 948 && Array.isArray(wave19.cells948) && wave19.cells948.length === 948, 'invalid grid size');
  const stars = new Set(grid.cells.map((c) => c.starId));
  requireThat(stars.size === 79 && [...stars].every((s) => typeof s === 'string' && s.length > 0), 'invalid star identities');
  const expected = new Set();
  for (const star of stars) for (const palace of PALACES) expected.add(`${star}:${palace}`);
  const gridSeen = new Set();
  for (const cell of grid.cells) {
    requireThat(cell.cell === `${cell.starId}:${cell.palaceId}` && expected.has(cell.cell) && !gridSeen.has(cell.cell), `invalid grid cell ${cell.cell}`);
    gridSeen.add(cell.cell);
  }
  requireThat(gridSeen.size === expected.size, 'grid omission');
  const oldByCell = new Map();
  for (const cell of wave19.cells948) {
    requireThat(cell.cell === `${cell.starId}:${cell.palaceId}` && expected.has(cell.cell) && !oldByCell.has(cell.cell), `invalid historical cell ${cell.cell}`);
    requireThat(CATEGORIES.includes(cell.canonicalCategory) && !['SCHOOL_RECONCILIATION_REQUIRED', 'SOURCE_REVIEW_REQUIRED'].includes(cell.canonicalCategory), `invalid historical category ${cell.cell}`);
    oldByCell.set(cell.cell, cell);
  }
  requireThat(oldByCell.size === 948 && Array.isArray(release?.candidates), 'historical omission or invalid release');
  const released = new Set();
  let releasedUnits = 0;
  for (const item of release.candidates) {
    if (item.publication !== 'released') continue;
    requireThat(item.publicContent && typeof item.publicContent.starId === 'string', 'released record missing identity');
    if (!stars.has(item.publicContent.starId)) continue;
    const cell = `${item.publicContent.starId}:${item.publicContent.palace}`;
    requireThat(expected.has(cell), `released cell outside grid ${cell}`);
    released.add(cell); releasedUnits += 1;
  }
  const historicReleased = new Set([...oldByCell.values()].filter((c) => c.canonicalCategory === 'RELEASED').map((c) => c.cell));
  requireThat(released.size === historicReleased.size && [...released].every((c) => historicReleased.has(c)), 'current release differs from historical census; explicit reconciliation required');
  for (const cell of oldByCell.values()) requireThat(cell.inV3Released === released.has(cell.cell), `historical release flag mismatch ${cell.cell}`);
  requireThat(Array.isArray(wave20.records) && wave20.records.length === 30, 'invalid Wave20 record count');
  requireThat(Array.isArray(wave20.sourcesAcquired) && wave20.sourcesAcquired.length === 4, 'invalid source registry');
  const sourceMap = new Map();
  for (const source of wave20.sourcesAcquired) {
    requireThat(source && (source.sourceId === WANLI || QUANSHU.has(source.sourceId)) && !sourceMap.has(source.sourceId), 'unknown or duplicate source');
    requireThat(source.schoolAttribution === (source.sourceId === WANLI ? 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607' : 'CLASSICAL_ZWDSS_QUANSHU_NANBEIDOU'), 'source school mismatch');
    sourceMap.set(source.sourceId, source);
  }
  const acquisition = new Map();
  let newFromNoSource = 0;
  let upgradesFromLocator = 0;
  for (const rec of wave20.records) {
    const previous = oldByCell.get(rec.cell);
    requireThat(previous && !acquisition.has(rec.cell) && rec.cell === `${rec.starId}:${rec.palaceId}`, `duplicate or unknown acquisition ${rec.cell}`);
    requireThat(['NO_SOURCE', 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE'].includes(previous.canonicalCategory) && !previous.inLedger241 && !previous.inV3Released && !released.has(rec.cell), `prohibited transition ${rec.cell}`);
    requireThat(rec.previousWave19Category === previous.canonicalCategory && rec.previousWave19SubBucket === previous.subBucket, `historical category mismatch ${rec.cell}`);
    requireThat(rec.publication === 'WITHHELD' && rec.ownerAuthorized === false && rec.releaseAuthorized === false && rec.isPermissionToPublish === false && rec.sourceAuthentication === 'UNRESOLVED' && rec.rights === 'UNRESOLVED', `invalid record locks ${rec.cell}`);
    requireThat(typeof rec.classicalText === 'string' && rec.classicalTextSha256 === sha(lf(rec.classicalText)), `record text digest mismatch ${rec.cell}`);
    requireThat(rec.conditions && rec.conditions.palaceScope === rec.palaceId, `record palace mismatch ${rec.cell}`);
    const source = sourceMap.get(rec.sourceId);
    requireThat(source && ['sourceTitle', 'edition', 'sourceUrl', 'schoolAttribution'].every((key) => typeof rec[key] === 'string' && rec[key].length > 0 && rec[key] === source[key]), `source metadata mismatch ${rec.cell}`);
    const schoolRequired = rec.sourceId === WANLI;
    requireThat(schoolRequired ? rec.conditions.requiresSchoolReconciliationRuling === true : QUANSHU.has(rec.sourceId), `unknown or unflagged source ${rec.cell}`);
    if (previous.canonicalCategory === 'NO_SOURCE') newFromNoSource += 1;
    else upgradesFromLocator += 1;
    acquisition.set(rec.cell, { category: schoolRequired ? 'SCHOOL_RECONCILIATION_REQUIRED' : 'SOURCE_REVIEW_REQUIRED', sourceId: rec.sourceId, recordDigest: sha(canonicalJson(rec)) });
  }
  const counts = Object.fromEntries(CATEGORIES.map((key) => [key, 0]));
  const cells = [...oldByCell.values()].sort((a, b) => compare(a.cell, b.cell)).map((old) => {
    const added = acquisition.get(old.cell);
    const category = added?.category ?? old.canonicalCategory;
    counts[category] += 1;
    return { cell: old.cell, starId: old.starId, palaceId: old.palaceId, category, historicalCategory: old.canonicalCategory,
      ...(added ? { sourceId: added.sourceId, acquisitionRecordDigest: added.recordDigest,
        publication: 'WITHHELD', registeredInV3Release: false, interpretationAllowed: false, ownerAuthorized: false, releaseAuthorized: false, isPermissionToPublish: false,
        blockers: {
        sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED', originalPassageAndLocator: 'UNRESOLVED',
        semanticApplicability: 'UNRESOLVED', schoolCompatibility: 'UNRESOLVED', starIdentity: 'UNRESOLVED', functionPalaceEquivalence: 'UNRESOLVED',
      } } : {}) };
  });
  requireThat(cells.length === 948 && Object.values(counts).reduce((a, b) => a + b, 0) === 948, 'partition mismatch');
  requireThat(counts.SCHOOL_RECONCILIATION_REQUIRED === 25 && counts.SOURCE_REVIEW_REQUIRED === 5, 'unexpected source partition');
  requireThat(newFromNoSource === 26 && upgradesFromLocator === 4, 'unexpected historical transition counts');
  const historicalPipelineCategories = new Set(['RELEASED', 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE', 'AUTHORED_CANDIDATE_BLOCKED_OR_GATED', 'SOURCE_READY_CANDIDATE', 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE']);
  const historicalPipeline = [...oldByCell.values()].filter((cell) => historicalPipelineCategories.has(cell.canonicalCategory)).length;
  const researchScopePipeline = historicalPipeline + newFromNoSource;
  const body = {
    schema: 'b3.supporting-948-census-successor/1', status: 'INERT_ACCOUNTING',
    disclaimer: 'Historical accounting only; no source authentication, rights clearance, editorial approval, adoption, or release authorization is granted. Existing released cells retain their actual release state.',
    inputPins: INPUT_PINS, accounting: { total: cells.length, categoryCounts: counts, releasedSupportingCells: released.size, releasedSupportingUnits: releasedUnits,
      historicalResearchScopePipeline: historicalPipeline, additionsFromNoSource: newFromNoSource, locatorUpgrades: upgradesFromLocator, researchScopePipeline,
      researchScopeNote: 'Historical structured scope plus newly researched NO_SOURCE cells; includes unresolved records and is not an eligibility count.' },
    cells,
  };
  return { ...body, packageSha256: sha(canonicalJson(body)) };
}

export function renderSuccessor(inputs) { return `${JSON.stringify(buildSuccessor(inputs), null, 2)}\n`; }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  requireThat(args.length === 1 && (args[0] === '--check' || args[0] === '--write'), 'choose --check or --write');
  const text = renderSuccessor(readPinnedInputs());
  const output = path.join(ROOT, OUTPUT_REL);
  if (args[0] === '--check') requireThat(readFileSync(output, 'utf8') === text, 'successor output drift');
  else writeFileSync(output, text, { encoding: 'utf8', flag: 'wx' });
  process.stdout.write('SUPPORTING_948_SUCCESSOR_OK\n');
}
