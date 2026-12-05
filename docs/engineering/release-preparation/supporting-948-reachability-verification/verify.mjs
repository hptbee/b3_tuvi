#!/usr/bin/env node
/**
 * Fail-closed Phase F3 verifier & deterministic generator (`--write` / `--check` [--full-sweep]):
 *   docs/engineering/release-preparation/supporting-948-reachability-verification/
 *
 * Independently proves exact mathematical reachability across all 79 supporting stars x 12
 * functional palaces = 948 canonical cells against:
 *   1. Algebraic & source invariants in backend/src/engine/tuviRules.mjs & schoolProfile.js,
 *   2. Exhaustive calculateTuVi finite parameter-space sweep (60 Jiazi x 12m x 12d x 12h x 2g),
 *   3. Real COMPUTED Gregorian calendar witnesses via normalizedChartCastOf & castLocalChart,
 *   4. Cross-artifact reconciliation with Wave 19, Wave 20 successor.v1, Wave 22, Wave 23, and
 *      Wave 25 successor.v2.json (without modifying any frozen Wave 5/7/19/22/23/25 artifact).
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { CUNG_CHUC } from '../../../../backend/src/engine/constants.js';
import { PALACE_FUNCTION_ORDER, FUNCTION_ID_BY_CHART_LABEL } from '../../../../backend/src/engine/palaceCatalog.js';
import { DEFAULT_SCHOOL } from '../../../../backend/src/engine/schoolProfile.js';
import { listCatalogStars, resolveStar } from '../../../../backend/src/engine/starCatalog.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'supporting-948-reachability-verification.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(PKG_DIR, 'reachability.test.mjs');

const PINNED_INPUT_PATHS = [
  'backend/src/knowledge/stars/supporting-star-release.v1.json',
  'backend/src/engine/tuviRules.mjs',
  'backend/src/engine/schoolProfile.js',
  'backend/src/engine/palaceCatalog.js',
  'backend/src/engine/starCatalog.js',
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json',
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v1.json',
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json',
  'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
  'docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json',
];

const PLACEMENT_DEPENDENCY_BY_STAR = Object.freeze({
  loc_ton: 'year_stem',
  kinh_duong: 'year_stem_loc_offset',
  da_la: 'year_stem_loc_offset',
  quoc_an: 'year_stem_loc_offset',
  duong_phu: 'year_stem_loc_offset',
  thien_khoi: 'year_stem',
  thien_viet: 'year_stem',
  thien_tru: 'year_stem',
  van_tinh: 'year_stem',
  thien_quan: 'year_stem',
  thien_phuc: 'year_stem',
  luu_ha: 'year_stem',
  bac_si: 'bac_si_ring_year_stem_gender',
  luc_si: 'bac_si_ring_year_stem_gender',
  thanh_long: 'bac_si_ring_year_stem_gender',
  tieu_hao: 'bac_si_ring_year_stem_gender',
  tuong_quan: 'bac_si_ring_year_stem_gender',
  tau_thu: 'bac_si_ring_year_stem_gender',
  phi_liem: 'bac_si_ring_year_stem_gender',
  hi_than: 'bac_si_ring_year_stem_gender',
  benh_phu: 'bac_si_ring_year_stem_gender',
  dai_hao: 'bac_si_ring_year_stem_gender',
  phuc_binh: 'bac_si_ring_year_stem_gender',
  quan_phu_1ee7: 'bac_si_ring_year_stem_gender',
  thai_tue: 'thai_tue_ring_year_branch',
  thieu_duong: 'thai_tue_ring_year_branch',
  tang_mon: 'thai_tue_ring_year_branch',
  thieu_am: 'thai_tue_ring_year_branch',
  quan_phu_f9: 'thai_tue_ring_year_branch',
  tu_phu: 'thai_tue_ring_year_branch',
  tue_pha: 'thai_tue_ring_year_branch',
  long_duc: 'thai_tue_ring_year_branch',
  bach_ho: 'thai_tue_ring_year_branch',
  phuc_duc: 'thai_tue_ring_year_branch',
  dieu_khach: 'thai_tue_ring_year_branch',
  truc_phu: 'thai_tue_ring_year_branch',
  long_tri: 'year_branch',
  phuong_cac: 'year_branch',
  giai_than: 'year_branch',
  hong_loan: 'year_branch',
  thien_hy: 'year_branch',
  thien_khoc: 'year_branch',
  thien_hu: 'year_branch',
  co_than: 'year_branch',
  qua_tu: 'year_branch',
  dao_hoa: 'year_branch',
  hoa_cai: 'year_branch',
  kiep_sat: 'year_branch',
  pha_toai: 'year_branch',
  thien_duc: 'year_branch',
  nguyet_duc: 'year_branch',
  thien_khong: 'year_branch',
  thien_ma: 'year_branch',
  ta_phu: 'an_sao_month',
  huu_bat: 'an_sao_month',
  thien_hinh: 'an_sao_month',
  thien_dieu: 'an_sao_month',
  thien_y: 'an_sao_month',
  thien_giai: 'an_sao_month',
  dia_giai: 'an_sao_month',
  van_xuong: 'birth_hour',
  van_khuc: 'birth_hour',
  dia_khong: 'birth_hour',
  dia_kiep: 'birth_hour',
  thai_phu: 'birth_hour',
  phong_cao: 'birth_hour',
  tam_thai: 'an_sao_month_and_day',
  bat_toa: 'an_sao_month_and_day',
  an_quang: 'birth_hour_and_day',
  thien_quy: 'birth_hour_and_day',
  hoa_tinh: 'year_branch_stem_gender_hour',
  linh_tinh: 'year_branch_stem_gender_hour',
  dau_quan: 'year_branch_month_hour',
  thien_tai: 'menh_and_year_branch',
  thien_tho: 'than_and_year_branch',
  thien_la: 'fixed_branch',
  dia_vong: 'fixed_branch',
  thien_thuong: 'fixed_palace_offset',
  thien_su: 'fixed_palace_offset',
});

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_EVAL_TOKENS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

function assert(cond, msg) {
  if (!cond) throw new Error(`verifySupporting948Reachability: ${msg}`);
}

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function readLfStrict(absPath, checkPathLeak = true) {
  const buf = fs.readFileSync(absPath);
  const rel = path.relative(REPO_ROOT, absPath).replaceAll('\\', '/');
  assert(!buf.includes(0x0d), `CRLF detected in ${rel}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${rel}`);
  assert(buf.at(-2) !== 0x0a, `Extra trailing blank line in ${rel}`);
  const text = buf.toString('utf8');
  if (checkPathLeak) {
    assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak detected in ${rel}`);
  }
  return text;
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => scanForbiddenKeys(v, `${prefix}[${i}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    const tokens = k.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const bad = tokens.filter((t) => FORBIDDEN_EVAL_TOKENS.has(t));
    assert(bad.length === 0, `Forbidden evaluative token "${bad.join(',')}" in key ${prefix}.${k}`);
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

function setsEqual(a, b) {
  return a.size === b.size && [...a].every((x) => b.has(x));
}

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
}

function assertAlgebraicEngineInvariants() {
  const rulesText = fs.readFileSync(path.join(REPO_ROOT, 'backend/src/engine/tuviRules.mjs'), 'utf8');
  assert(
    rulesText.includes('for (let i = 0; i < 12; i++) boxes[fixChi(menh + i)].cungName = CUNG_CHUC[i];'),
    'tuviRules.mjs functional palace assignment formula changed',
  );
  assert(
    rulesText.includes('addBad(fixChi(menh + 5), "Thiên Thương"); addBad(fixChi(menh + 7), "Thiên Sứ");'),
    'tuviRules.mjs fixed-palace-offset placement for Thien Thuong / Thien Su changed',
  );
  assert(
    rulesText.includes('addBad(5, "Thiên La"); addBad(11, "Địa Võng");'),
    'tuviRules.mjs fixed-branch placement for Thien La / Dia Vong changed',
  );
  assert(CUNG_CHUC[5] === 'NÔ BỘC', 'CUNG_CHUC[5] must be NO BOC');
  assert(CUNG_CHUC[7] === 'TẬT ÁCH', 'CUNG_CHUC[7] must be TAT ACH');
  assert(FUNCTION_ID_BY_CHART_LABEL[CUNG_CHUC[5]] === 'no_boc', 'CUNG_CHUC[5] must map to no_boc');
  assert(FUNCTION_ID_BY_CHART_LABEL[CUNG_CHUC[7]] === 'tat_ach', 'CUNG_CHUC[7] must map to tat_ach');
  assert(DEFAULT_SCHOOL.thienThuongSwap === false, 'DEFAULT_SCHOOL.thienThuongSwap must be false');
}

function runEngineSweep(stars79, { fullDaySweep = false } = {}) {
  const starSet = new Set(stars79);
  const rawStarCache = new Map();
  const starIdOf = (raw) => {
    let id = rawStarCache.get(raw);
    if (id === undefined) {
      const r = resolveStar(raw);
      id = r.starId && starSet.has(r.starId) ? r.starId : null;
      rawStarCache.set(raw, id);
    }
    return id;
  };
  const fnCache = new Map();
  const fnOf = (cungName) => {
    let fn = fnCache.get(cungName);
    if (fn === undefined) {
      const parts = String(cungName || '').split('/').map((s) => s.trim()).filter(Boolean);
      const label = parts.find((p) => p !== 'THÂN');
      fn = FUNCTION_ID_BY_CHART_LABEL[label] || null;
      fnCache.set(cungName, fn);
    }
    return fn;
  };

  const branchesByStar = Object.fromEntries(stars79.map((s) => [s, new Set()]));
  const palacesByStar = Object.fromEntries(stars79.map((s) => [s, new Set()]));
  const reachedCells = new Set();

  let casts = 0;
  const recordChart = (tv) => {
    casts += 1;
    for (let b = 1; b <= 12; b += 1) {
      const box = tv.boxes[b];
      const fn = fnOf(box.cungName);
      for (const listKey of ['goodStars', 'badStars']) {
        for (const raw of box[listKey]) {
          const sid = starIdOf(raw);
          if (sid) {
            branchesByStar[sid].add(b);
            palacesByStar[sid].add(fn);
            reachedCells.add(`${sid}:${fn}`);
          }
        }
      }
    }
  };

  const days = fullDaySweep ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [1];
  for (let can = 0; can < 10; can += 1) {
    for (let chi = 1; chi <= 12; chi += 1) {
      if ((can % 2) !== ((chi - 1) % 2)) continue;
      for (let month = 1; month <= 12; month += 1) {
        for (let hour = 1; hour <= 12; hour += 1) {
          for (const gender of [1, -1]) {
            for (const day of days) {
              recordChart(calculateTuVi(can, chi, day, month, hour, gender, false));
            }
          }
        }
      }
    }
  }

  // Exercise all 30 days + leap month transitions independently of 60-Jiazi outer loop
  for (let day = 1; day <= 30; day += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let hour = 1; hour <= 12; hour += 1) {
        recordChart(calculateTuVi(0, 1, day, month, hour, 1, false));
        recordChart(calculateTuVi(1, 2, day, month, hour, -1, true));
      }
    }
  }

  return { casts, branchesByStar, palacesByStar, reachedCells };
}

function discoverComputedWitnesses(stars79) {
  const starSet = new Set(stars79);
  const cellToInput = new Map();

  for (let year = 1960; year <= 2019 && cellToInput.size < 926; year += 1) {
    for (let month = 1; month <= 12 && cellToInput.size < 926; month += 1) {
      for (let day = 1; day <= 28 && cellToInput.size < 926; day += 3) {
        const conv = convertB3({ day, month, year });
        if (!conv.ok || conv.calendar.certainty !== 'COMPUTED' || isB3LunarYearUncertain({ day, month, year })) {
          continue;
        }
        for (let hour = 0; hour < 24 && cellToInput.size < 926; hour += 2) {
          const input = { name: 'f3-witness', day, month, year, hour, gender: 1 };
          const cast = normalizedChartCastOf(input);
          if (!cast) continue;
          for (const pal of cast.chart.palaces) {
            for (const s of pal.stars) {
              if (starSet.has(s.starId)) {
                const cell = `${s.starId}:${pal.functionId}`;
                if (!cellToInput.has(cell)) {
                  cellToInput.set(cell, { day, month, year, hour, gender: 1 });
                }
              }
            }
          }
        }
      }
    }
  }

  const witnessCharts = [];
  const witnessIdByKey = new Map();
  const cellToWitnessId = new Map();
  for (const [cell, inp] of [...cellToInput.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const key = `${inp.year}-${inp.month}-${inp.day}-${inp.hour}-${inp.gender}`;
    let wid = witnessIdByKey.get(key);
    if (!wid) {
      wid = `W-${String(witnessCharts.length + 1).padStart(2, '0')}`;
      witnessIdByKey.set(key, wid);
      witnessCharts.push({
        witnessId: wid,
        mode: 'ENGINE_CAST',
        calendarCertainty: 'COMPUTED',
        lunarYearUncertain: false,
        input: inp,
      });
    }
    cellToWitnessId.set(cell, wid);
  }

  return { witnessCharts, cellToWitnessId };
}

function verifyWitnessChartsOnBothEngines(witnessCharts, starSet) {
  const witnessedCells = new Set();
  const cellsByWitnessId = new Map();

  for (const w of witnessCharts) {
    const { day, month, year, hour, gender } = w.input;
    const conv = convertB3({ day, month, year });
    assert(conv.ok && conv.calendar.certainty === 'COMPUTED', `${w.witnessId} not COMPUTED`);
    assert(!isB3LunarYearUncertain({ day, month, year }), `${w.witnessId} lunar year uncertain`);

    const normCast = normalizedChartCastOf({ name: 'f3-verify', day, month, year, hour, gender });
    assert(normCast?.chart?.ok === true, `${w.witnessId} normalizedChartCastOf failed`);

    const localCast = castLocalChart({
      day,
      month,
      year,
      hour,
      gender,
    });
    assert(localCast?.normalizedChart?.ok === true, `${w.witnessId} castLocalChart failed`);

    const normCells = new Set();
    for (const pal of normCast.chart.palaces) {
      for (const s of pal.stars) {
        if (starSet.has(s.starId)) normCells.add(`${s.starId}:${pal.functionId}`);
      }
    }
    const localCells = new Set();
    for (const pal of localCast.normalizedChart.palaces) {
      for (const s of pal.stars) {
        if (starSet.has(s.starId)) localCells.add(`${s.starId}:${pal.functionId}`);
      }
    }
    assert(setsEqual(normCells, localCells), `${w.witnessId} normalizedChartCastOf vs castLocalChart mismatch`);
    cellsByWitnessId.set(w.witnessId, normCells);
    for (const c of normCells) witnessedCells.add(c);
  }

  return { witnessedCells, cellsByWitnessId };
}

export function buildPayload() {
  assertAlgebraicEngineInvariants();

  const inputArtifactPins = PINNED_INPUT_PATHS.map((relPath) => {
    const raw = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    const pin = { path: relPath, lfSha256: sha256Lf(raw) };
    if (relPath.endsWith('.json')) {
      const parsed = JSON.parse(raw);
      if (parsed.packageSha256) pin.packageSha256 = parsed.packageSha256;
    }
    return pin;
  });

  const supRel = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
  const stars79 = supRel.stars.map((s) => s.starId).sort();
  assert(stars79.length === 79, `Expected 79 supporting stars, got ${stars79.length}`);

  const catalogById = new Map(listCatalogStars().map((s) => [s.starId, s]));
  for (const sid of stars79) {
    assert(catalogById.has(sid), `Missing ${sid} in starCatalog.js`);
    assert(PLACEMENT_DEPENDENCY_BY_STAR[sid], `Missing placement dependency classification for ${sid}`);
  }

  const sweep = runEngineSweep(stars79, { fullDaySweep: true });
  assert(sweep.casts === 207360 + 30 * 12 * 12 * 2, `Unexpected full sweep cast count ${sweep.casts}`);

  const { witnessCharts, cellToWitnessId } = discoverComputedWitnesses(stars79);
  const { witnessedCells } = verifyWitnessChartsOnBothEngines(witnessCharts, new Set(stars79));
  assert(witnessedCells.size === 926, `Expected 926 witnessed cells, got ${witnessedCells.size}`);
  assert(setsEqual(sweep.reachedCells, witnessedCells), 'Engine sweep reached set differs from COMPUTED witness set');

  const w19 = readJson('docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json');
  const suc1 = readJson('docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v1.json');
  const suc2 = readJson('docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json');
  const w22 = readJson('docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json');
  const w23 = readJson('docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json');

  const suc2Map = new Map(suc2.cells948.map((c) => [c.cell, c]));
  const suc2Unreach = new Set(suc2.cells948.filter((c) => c.category === 'MATHEMATICALLY_UNREACHABLE').map((c) => c.cell));
  const w22Unreach = new Set(w22.accountingCorrection.mutuallyExclusivePartition948.cells948.filter((c) => c.correctedCategory === 'MATHEMATICALLY_UNREACHABLE').map((c) => c.cell));
  const w23Unreach = new Set(w23.b01Canonical948ReadinessAudit.mutuallyExclusivePartition948.cells948.filter((c) => c.readinessCategory === 'MATHEMATICALLY_UNREACHABLE').map((c) => c.cell));
  const w19Unreach = new Set(w19.cells948.filter((c) => c.canonicalCategory === 'MATHEMATICALLY_UNREACHABLE').map((c) => c.cell));
  const suc1Unreach = new Set(suc1.cells.filter((c) => c.category === 'MATHEMATICALLY_UNREACHABLE').map((c) => c.cell));

  assert(suc2Unreach.size === 22, `Expected 22 unreachable in successor.v2.json, got ${suc2Unreach.size}`);
  assert(setsEqual(suc2Unreach, w22Unreach) && setsEqual(suc2Unreach, w23Unreach), 'W22/W23/successor.v2 unreachable drift');
  assert(w19Unreach.size === 2 && setsEqual(w19Unreach, suc1Unreach), 'Expected 2 unreachable in W19/successor.v1');
  assert([...w19Unreach].every((c) => suc2Unreach.has(c)), 'W19 unreachable must be subset of 22');

  const palacesSorted = [...PALACE_FUNCTION_ORDER];
  const cells948 = [];
  const unreachableList = [];

  for (const starId of stars79) {
    for (const palaceId of palacesSorted) {
      const cell = `${starId}:${palaceId}`;
      const suc2Row = suc2Map.get(cell);
      assert(suc2Row, `Missing ${cell} in successor.v2.json`);
      const reachable = witnessedCells.has(cell);
      const witnessId = reachable ? cellToWitnessId.get(cell) : null;
      if (reachable) {
        assert(witnessId, `Missing witnessId for reachable cell ${cell}`);
        assert(!suc2Unreach.has(cell), `Claimed unreachable cell ${cell} is actually reachable!`);
      } else {
        assert(suc2Unreach.has(cell), `Newly discovered unreachable cell ${cell} not in successor.v2.json`);
        unreachableList.push({
          cell,
          starId,
          palaceId,
          successorV2Category: suc2Row.category,
          wave19Classification: suc2Row.v1Category,
          proofBasis: starId === 'thien_thuong'
            ? 'tuviRules.mjs fixed offset menh+5 -> CUNG_CHUC[5] (no_boc) only; DEFAULT_SCHOOL.thienThuongSwap=false'
            : 'tuviRules.mjs fixed offset menh+7 -> CUNG_CHUC[7] (tat_ach) only; DEFAULT_SCHOOL.thienThuongSwap=false',
        });
      }
      cells948.push({
        cell,
        starId,
        palaceId,
        reachable,
        witnessId,
        successorV2Category: suc2Row.category,
      });
    }
  }

  cells948.sort((a, b) => a.cell.localeCompare(b.cell));
  unreachableList.sort((a, b) => a.cell.localeCompare(b.cell));
  assert(cells948.length === 948, `Expected 948 cells, got ${cells948.length}`);
  assert(unreachableList.length === 22, `Expected 22 unreachable cells, got ${unreachableList.length}`);

  const stars79Geometry = stars79.map((starId) => {
    const branches = [...sweep.branchesByStar[starId]].sort((a, b) => a - b);
    const reachablePalaces = palacesSorted.filter((p) => sweep.palacesByStar[starId].has(p));
    const unreachablePalaces = palacesSorted.filter((p) => !sweep.palacesByStar[starId].has(p));
    const unreachableBranches = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((b) => !sweep.branchesByStar[starId].has(b));
    return {
      starId,
      canonicalName: catalogById.get(starId).displayName,
      placementDependency: PLACEMENT_DEPENDENCY_BY_STAR[starId],
      reachableBranchCount: branches.length,
      reachableBranches: branches,
      unreachableBranches,
      reachablePalaceCount: reachablePalaces.length,
      reachablePalaces,
      unreachablePalaceCount: unreachablePalaces.length,
      unreachablePalaces,
    };
  });

  const all12Both = stars79Geometry.filter((s) => s.reachableBranchCount === 12 && s.reachablePalaceCount === 12).length;
  const all12PalacesRestrictedBranches = stars79Geometry.filter((s) => s.reachableBranchCount < 12 && s.reachablePalaceCount === 12).length;
  const restrictedPalaces = stars79Geometry.filter((s) => s.reachablePalaceCount < 12).length;
  assert(all12Both + all12PalacesRestrictedBranches + restrictedPalaces === 79, '79-star geometry partition failed');

  const body = {
    schema: 'b3.supporting-948-reachability-verification/1',
    phase: 'ANTI1_SUPPORTING_CAMPAIGN_PHASE_F3',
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
      'INERT MATHEMATICAL REACHABILITY AUDIT OVER CANONICAL 948 SUPPORTING CELLS. Zero interpretations, zero source authentication, zero rights clearance, zero mutations to frozen Wave 5/7/19/22/23/25 or V3 release files.',
    inputArtifactPins,
    summary: {
      canonicalDenominator: 948,
      supportingStarsTotal: 79,
      functionalPalacesTotal: 12,
      reachableCellsCount: 926,
      mathematicallyUnreachableCellsCount: 22,
      successorV2UnreachableCellsCount: suc2Unreach.size,
      wave22UnreachableCellsCount: w22Unreach.size,
      wave23UnreachableCellsCount: w23Unreach.size,
      wave19AndSuccessorV1UnreachableCellsCount: w19Unreach.size,
      reclassifiedFromSuccessorV2Count: 0,
      newlyDiscoveredUnreachableCount: 0,
      falselyClaimedUnreachableCount: 0,
      exactMatchWithSuccessorV2: true,
      exhaustiveEngineSweepCasts: sweep.casts,
      realComputedWitnessChartsCount: witnessCharts.length,
      starsWithAll12PalacesAndAll12Branches: all12Both,
      starsWithAll12PalacesAndRestrictedBranches: all12PalacesRestrictedBranches,
      starsWithRestrictedPalacesAndAll12Branches: restrictedPalaces,
    },
    unreachableFamilies2: [
      {
        starId: 'thien_thuong',
        canonicalName: 'Thiên Thương',
        reachablePalace: 'no_boc',
        unreachablePalacesCount: 11,
        unreachablePalaces: unreachableList.filter((u) => u.starId === 'thien_thuong').map((u) => u.palaceId),
        engineRule: 'addBad(fixChi(menh + 5), "Thiên Thương") with CUNG_CHUC[5] = "NÔ BỘC" (no_boc)',
        schoolProfileNote: 'DEFAULT_SCHOOL.thienThuongSwap = false; tuviRules.mjs implements fixed no_boc seat unconditionally. Even under a hypothetical Am Nam / Duong Nu swap school, only no_boc and tat_ach could host thien_thuong, leaving the other 10 non-seat palaces unconditionally unreachable.',
      },
      {
        starId: 'thien_su',
        canonicalName: 'Thiên Sứ',
        reachablePalace: 'tat_ach',
        unreachablePalacesCount: 11,
        unreachablePalaces: unreachableList.filter((u) => u.starId === 'thien_su').map((u) => u.palaceId),
        engineRule: 'addBad(fixChi(menh + 7), "Thiên Sứ") with CUNG_CHUC[7] = "TẬT ÁCH" (tat_ach)',
        schoolProfileNote: 'DEFAULT_SCHOOL.thienThuongSwap = false; tuviRules.mjs implements fixed tat_ach seat unconditionally. Even under a hypothetical Am Nam / Duong Nu swap school, only tat_ach and no_boc could host thien_su, leaving the other 10 non-seat palaces unconditionally unreachable.',
      },
    ],
    mathematicallyUnreachableCells22: unreachableList,
    subCellBoundaryReconciliation: {
      note: 'All 5 sub-cell / co-host / branch / temporal impossibilities documented in the repository constrain multi-star co-residence, branch subsets, or natal-vs-annual coincidence INSIDE cell-reachable stars; zero of them render any additional starId:palaceId cell unreachable out of 948.',
      families: [
        {
          id: 'SUPGRP_COHOST_PAIRS',
          reference: 'backend/src/knowledge/semantics/domainContracts/supGrp.js + backend/test/supGrpGeometry.test.mjs',
          invariant: 'kinh_duong:da_la (delta 10), thien_khoi:thien_viet (deltas 2,6,8,10), thai_phu:phong_cao (delta 8), and co_than:qua_tu (delta 8) never co-host; hoa_tinh:linh_tinh co-host only on [1,3,7,9]. Each individual star still reaches 12/12 functional palaces.',
        },
        {
          id: 'VX_KHONG_KIEP_COHOST',
          reference: 'docs/engineering/release-preparation/phu-the-d2-source-successor/vx-khong-kiep-reachability.test.mjs',
          invariant: 'van_xuong (12-h) never co-hosts with dia_khong (13-h) or dia_kiep (11+h) in any palace. Each individual star reaches 12/12 functional palaces.',
        },
        {
          id: 'D7_NATAL_VS_ANNUAL_DAU_QUAN',
          reference: 'backend/test/supportingWave8BlockerBoundaries.test.mjs',
          invariant: 'Natal dau_quan coincides with annual dau_quan in 1/12 viewing years and diverges in 11/12. dau_quan still reaches 12/12 functional palaces.',
        },
        {
          id: 'WAVE24_HAO_IMPOSSIBLE_CLAUSES_11',
          reference: 'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json',
          invariant: '11 dai_hao/tieu_hao cells carry GATE-P2-HAO-IDENTITY-05 (MATHEMATICALLY_UNREACHABLE_CLAUSE) because specific co-host clauses (e.g. dist(kinh, hao) in {2,4} or dist(dai_hao, tieu_hao)=6) cannot hold, while all 24/24 dai_hao & tieu_hao star-palace cells remain cell-reachable.',
        },
        {
          id: 'BRANCH_RESTRICTED_STARS_25',
          reference: 'stars79Geometry in this artifact',
          invariant: '25 supporting stars occupy fewer than 12 Earthly Branches (e.g., thien_la=[5], dia_vong=[11], pha_toai=[2,6,10], kinh_duong excludes [3,6,9,12], da_la excludes [1,4,7,10], loc_ton/bac_si/tieu_hao/phi_liem/dai_hao exclude [2,5,8,11]), yet because menh ranges independently across all 12 branches, all 25 x 12 = 300 star-palace cells are reachable.',
        },
      ],
    },
    stars79Geometry,
    witnessCharts,
    cells948,
  };

  scanForbiddenKeys(body);
  const packageSha256 = sha256Lf(canonicalJson(body));
  return { ...body, packageSha256 };
}

export function verifySupporting948Reachability({ write = false, fullSweep = false } = {}) {
  if (write) {
    const payload = buildPayload();
    const outText = `${JSON.stringify(payload, null, 2)}\n`;
    assert(!LOCAL_PATH_LEAK_RE.test(outText), 'Local path leak in generated payload');
    fs.mkdirSync(PKG_DIR, { recursive: true });
    fs.writeFileSync(PKG_JSON_PATH, outText, 'utf8');
  }

  const jsonText = readLfStrict(PKG_JSON_PATH, true);
  readLfStrict(__filename, false);
  if (fs.existsSync(TEST_PATH)) readLfStrict(TEST_PATH, true);

  const pkg = JSON.parse(jsonText);
  scanForbiddenKeys(pkg);

  assert(pkg.schema === 'b3.supporting-948-reachability-verification/1', 'Unexpected schema');
  assert(pkg.status === 'INERT', 'status must be INERT');
  assert(pkg.publication === 'WITHHELD', 'publication must be WITHHELD');
  assert(pkg.registeredInV3Release === false, 'registeredInV3Release must be false');
  assert(pkg.interpretationAllowed === false, 'interpretationAllowed must be false');
  assert(pkg.ownerAuthorized === false, 'ownerAuthorized must be false');
  assert(pkg.releaseAuthorized === false, 'releaseAuthorized must be false');
  assert(pkg.isPermissionToPublish === false, 'isPermissionToPublish must be false');
  assert(pkg.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assert(pkg.sourceAuthentication === 'UNRESOLVED', 'sourceAuthentication must be UNRESOLVED');
  assert(pkg.rights === 'UNRESOLVED', 'rights must be UNRESOLVED');
  assert(pkg.expertVerified === false, 'expertVerified must be false');

  const { packageSha256, ...rest } = pkg;
  const computedSha = sha256Lf(canonicalJson(rest));
  assert(packageSha256 === computedSha, `packageSha256 mismatch: recorded=${packageSha256}, computed=${computedSha}`);
  if (!write) {
    const readmeText = readLfStrict(README_PATH, true);
    const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
    assert(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);
    assert(readmeText.includes(packageSha256), 'README.md must pin exact packageSha256');
  }

  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === PINNED_INPUT_PATHS.length, 'inputArtifactPins count mismatch');
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input ${pin.path}`);
    const raw = fs.readFileSync(abs, 'utf8');
    assert(sha256Lf(raw) === pin.lfSha256, `Input lfSha256 mismatch for ${pin.path}`);
    if (pin.packageSha256) {
      assert(JSON.parse(raw).packageSha256 === pin.packageSha256, `Input packageSha256 mismatch for ${pin.path}`);
    }
  }

  assertAlgebraicEngineInvariants();

  const supRel = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
  const stars79 = supRel.stars.map((s) => s.starId).sort();
  const starSet = new Set(stars79);

  const sweep = runEngineSweep(stars79, { fullDaySweep: fullSweep });
  const { witnessedCells, cellsByWitnessId } = verifyWitnessChartsOnBothEngines(pkg.witnessCharts, starSet);
  assert(witnessedCells.size === 926, `Expected 926 witnessed cells, got ${witnessedCells.size}`);
  assert(setsEqual(sweep.reachedCells, witnessedCells), 'Sweep reached cells do not match 926 witnessed cells');

  const suc2 = readJson('docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json');
  const suc2Map = new Map(suc2.cells948.map((c) => [c.cell, c]));

  let reachCount = 0;
  let unreachCount = 0;
  const seen = new Set();
  for (const row of pkg.cells948) {
    assert(!seen.has(row.cell), `Duplicate cell ${row.cell}`);
    seen.add(row.cell);
    assert(row.cell === `${row.starId}:${row.palaceId}`, `Malformed cell key ${row.cell}`);
    const s2 = suc2Map.get(row.cell);
    assert(s2, `Missing ${row.cell} in successor.v2.json`);
    assert(row.successorV2Category === s2.category, `Category drift on ${row.cell}`);
    if (row.reachable) {
      reachCount += 1;
      assert(row.witnessId && cellsByWitnessId.get(row.witnessId)?.has(row.cell), `Witness ${row.witnessId} does not contain ${row.cell}`);
      assert(s2.category !== 'MATHEMATICALLY_UNREACHABLE', `Reachable cell ${row.cell} marked unreachable in successor.v2.json`);
    } else {
      unreachCount += 1;
      assert(row.witnessId === null, `Unreachable cell ${row.cell} has non-null witnessId`);
      assert(!witnessedCells.has(row.cell) && !sweep.reachedCells.has(row.cell), `Unreachable cell ${row.cell} was reached!`);
      assert(s2.category === 'MATHEMATICALLY_UNREACHABLE', `Unreachable cell ${row.cell} not marked unreachable in successor.v2.json`);
    }
  }
  assert(seen.size === 948 && reachCount === 926 && unreachCount === 22, '948 = 926 + 22 partition failed');
  assert(Array.isArray(pkg.mathematicallyUnreachableCells22) && pkg.mathematicallyUnreachableCells22.length === 22, 'Expected 22 mathematicallyUnreachableCells22');
  const pkgUnreachSet = new Set(pkg.mathematicallyUnreachableCells22.map((u) => u.cell));
  const rowUnreachSet = new Set(pkg.cells948.filter((c) => !c.reachable).map((c) => c.cell));
  assert(setsEqual(pkgUnreachSet, rowUnreachSet), 'mathematicallyUnreachableCells22 mismatch with cells948');

  assert(Array.isArray(pkg.stars79Geometry) && pkg.stars79Geometry.length === 79, 'Expected 79 stars79Geometry entries');
  for (const g of pkg.stars79Geometry) {
    const obsBranches = [...sweep.branchesByStar[g.starId]].sort((a, b) => a - b);
    const obsPalaces = [...PALACE_FUNCTION_ORDER].filter((p) => sweep.palacesByStar[g.starId].has(p));
    assert(JSON.stringify(obsBranches) === JSON.stringify(g.reachableBranches), `Branch reachability mismatch for ${g.starId}`);
    assert(JSON.stringify(obsPalaces) === JSON.stringify(g.reachablePalaces), `Palace reachability mismatch for ${g.starId}`);
  }
  assert(pkg.summary.canonicalDenominator === 948 && pkg.summary.reachableCellsCount === 926 && pkg.summary.mathematicallyUnreachableCellsCount === 22, 'Summary count mismatch');
  assert(pkg.summary.reclassifiedFromSuccessorV2Count === 0 && pkg.summary.exactMatchWithSuccessorV2 === true, 'Summary reconciliation flags mismatch');

  return {
    ok: true,
    packageSha256,
    canonicalDenominator: 948,
    reachableCellsCount: reachCount,
    mathematicallyUnreachableCellsCount: unreachCount,
    exactMatchWithSuccessorV2: true,
    witnessChartsVerified: pkg.witnessCharts.length,
    engineSweepCastsVerified: sweep.casts,
    fullSweep,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = new Set(process.argv.slice(2));
  const write = args.has('--write');
  const fullSweep = args.has('--full-sweep');
  if (!write && !args.has('--check') && args.size > 0 && !fullSweep) {
    console.error('Usage: node verify.mjs [--write | --check] [--full-sweep]');
    process.exit(2);
  }
  const res = verifySupporting948Reachability({ write, fullSweep });
  process.stdout.write(`${JSON.stringify(res, null, 2)}\n`);
}
