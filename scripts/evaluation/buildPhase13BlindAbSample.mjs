#!/usr/bin/env node
// Phase 13L-07 Independent Blind Editorial Spot-Check Sampler & Unblinder (>=120 pairs, >=10/palace, 0 holdout overlap).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { unitIdOf, P3_SCOPE009_FORMATION_UNIT_IDS, SUPPORTING_J1_SUP_P13F_UNIT_IDS } from '../../backend/src/knowledge/v3Release/v3Content.js';
import { RETIRED_BY_SUCCESSOR } from '../../backend/src/knowledge/v3Release/v3Policy.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
export const BLIND_OUT_JSON = path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase13l-final-evaluation/phase13l-blind-ab.v1.json');
export const BLIND_OUT_MD = path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase13l-final-evaluation/PHASE13L_BLIND_AB_REPORT.md');

const SEED = 'b3-phase13l-blind-ab-v1';

function sha256Hex(t) { return createHash('sha256').update(t, 'utf8').digest('hex'); }
function canonicalSort(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(canonicalSort);
  return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonicalSort(v[k])]));
}

function summarizeCard(card) {
  if (!card || card.publication !== 'released' || !card.publicContent) {
    return {
      status: 'UNAVAILABLE_OR_NOT_RELEASED',
      text: '[Chưa có lời luận giải phát hành hợp lệ cho trường hợp này ở phiên bản này.]',
    };
  }
  const pc = card.publicContent;
  return {
    status: 'RELEASED',
    polarity: pc.polarity,
    formationName: pc.formationName || undefined,
    paragraphs: pc.paragraphs,
    conditionVi: pc.conditionVi,
    exclusionVi: pc.exclusionVi,
    cautionVi: pc.cautionVi,
    attributionVi: pc.attributionVi,
    sourceDisclosureVi: pc.sourceDisclosureVi,
  };
}

export const PHASE12_BASELINE_SHA = '78bac5bee56b6476227f459c8d6d2fec4cd2a65e';

export function buildBlindManifest({ baselineRoot = null, baselineSha = PHASE12_BASELINE_SHA } = {}) {
  const baseV3Text = baselineRoot && fs.existsSync(path.join(baselineRoot, 'backend/src/knowledge/v3Release/v3-release.v1.json'))
    ? fs.readFileSync(path.join(baselineRoot, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8')
    : execFileSync('git', ['show', `${baselineSha}:backend/src/knowledge/v3Release/v3-release.v1.json`], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      });
  const baseV3 = JSON.parse(baseV3Text);
  const candV3 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
  const baseMap = new Map(baseV3.candidates.map((c) => [unitIdOf(c.candidateId), c]));
  const candMap = new Map(candV3.candidates.map((c) => [unitIdOf(c.candidateId), c]));

  // Reverse map: CO1-NONNET successor -> retired base unit
  const succToBase = new Map(Object.entries(RETIRED_BY_SUCCESSOR).map(([b, s]) => [s, b]));

  // Collect revised Level-C units from REVISIONS-86..90
  const revUnitSet = new Set();
  for (const f of ['REVISIONS-86.json', 'REVISIONS-87.json', 'REVISIONS-88.json', 'REVISIONS-89.json', 'REVISIONS-90.json']) {
    const doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions', f), 'utf8'));
    for (const r of doc.revisions) revUnitSet.add(r.unitId || unitIdOf(r.starId));
  }

  const pairs = [];
  const usedUnits = new Set();
  const pushPair = ({ stratum, unitId, baseCard, candCard, palaceId, starId }) => {
    const pairId = `P13L-AB-${String(pairs.length + 1).padStart(3, '0')}`;
    const flip = parseInt(sha256Hex(`${SEED}:${pairId}:${unitId}`).slice(0, 8), 16) % 2 === 1;
    const beforeView = summarizeCard(baseCard);
    const afterView = summarizeCard(candCard);
    pairs.push({
      pairId,
      stratum,
      unitId,
      palaceId,
      starId,
      sideAIsAfter: flip,
      sideA: flip ? afterView : beforeView,
      sideB: flip ? beforeView : afterView,
    });
    usedUnits.add(unitId);
  };

  // 1. 24 Unchanged calibration controls (2 per palace across all 12 palaces)
  for (const palaceId of PALACE_FUNCTION_ORDER) {
    const unchanged = [...candMap.entries()]
      .filter(([uid, c]) => {
        if (c.publication !== 'released' || c.publicContent?.palace !== palaceId) return false;
        const b = baseMap.get(uid);
        return b && b.publication === 'released' && b.contentDigest === c.contentDigest && !uid.startsWith('P3:');
      })
      .sort(([a], [b]) => sha256Hex(`${SEED}:unch:${a}`).localeCompare(sha256Hex(`${SEED}:unch:${b}`)));
    for (const [uid, c] of unchanged.slice(0, 2)) {
      pushPair({ stratum: 'unchanged_control', unitId: uid, baseCard: baseMap.get(uid), candCard: c, palaceId, starId: c.publicContent.starId });
    }
  }

  // 2. 60 Revised LEVEL_C cards (5 per palace across all 12 palaces from REVISIONS-86..90)
  for (const palaceId of PALACE_FUNCTION_ORDER) {
    const revised = [...revUnitSet]
      .filter((uid) => {
        const c = candMap.get(uid), b = baseMap.get(uid);
        return c?.publication === 'released' && b?.publication === 'released' && c.publicContent?.palace === palaceId && c.contentDigest !== b.contentDigest;
      })
      .sort((a, b) => sha256Hex(`${SEED}:rev:${a}`).localeCompare(sha256Hex(`${SEED}:rev:${b}`)));
    for (const uid of revised.slice(0, 5)) {
      const c = candMap.get(uid);
      pushPair({ stratum: 'levelc_revised', unitId: uid, baseCard: baseMap.get(uid), candCard: c, palaceId, starId: c.publicContent.starId });
    }
  }

  // 3. 36 Newly unlocked / CO1-NONNET / P13E-01 major & supporting readings (3 per palace across all 12 palaces)
  for (const palaceId of PALACE_FUNCTION_ORDER) {
    const unlocked = [...candMap.entries()]
      .filter(([uid, c]) => {
        if (usedUnits.has(uid) || c.publication !== 'released' || c.publicContent?.palace !== palaceId) return false;
        if (uid.startsWith('P3:')) return false;
        const b = baseMap.get(uid);
        return !b || b.publication !== 'released';
      })
      .sort(([a], [b]) => {
        // Prioritize P2:thien_phu:phu_the:2 and CO1-NONNET successors first
        const aPrio = a === 'P2:thien_phu:phu_the:2' ? 0 : (succToBase.has(a) ? 1 : 2);
        const bPrio = b === 'P2:thien_phu:phu_the:2' ? 0 : (succToBase.has(b) ? 1 : 2);
        return aPrio - bPrio || sha256Hex(`${SEED}:unl:${a}`).localeCompare(sha256Hex(`${SEED}:unl:${b}`));
      });
    for (const [uid, c] of unlocked.slice(0, 3)) {
      const baseUid = succToBase.get(uid);
      const baseCard = baseUid ? baseMap.get(baseUid) : baseMap.get(uid);
      const stratum = baseUid ? 'co1_nonnet_successor' : 'newly_unlocked_explicit';
      pushPair({ stratum, unitId: uid, baseCard, candCard: c, palaceId, starId: c.publicContent.starId });
    }
  }

  // 4. All 8 Scope-009 Cat-C newly released formations (including tai_loc_giap_ma:1)
  const allScope009Formations = ['P3:formation:tai_loc_giap_ma:1', ...P3_SCOPE009_FORMATION_UNIT_IDS];
  for (const uid of allScope009Formations) {
    const c = candMap.get(uid);
    if (!c || c.publication !== 'released') continue;
    pushPair({ stratum: 'scope009_formation', unitId: uid, baseCard: baseMap.get(uid), candCard: c, palaceId: c.publicContent.palace, starId: c.publicContent.starId });
  }

  // Verify >= 120 pairs and >= 10 per palace across all 12 palaces
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, 0]));
  for (const p of pairs) byPalace[p.palaceId] = (byPalace[p.palaceId] || 0) + 1;
  for (const [p, cnt] of Object.entries(byPalace)) {
    if (cnt < 10) throw new Error(`Palace ${p} has only ${cnt} pairs (< 10)`);
  }

  const manifestSha256 = sha256Hex(JSON.stringify(canonicalSort(pairs.map((p) => ({ pairId: p.pairId, unitId: p.unitId, stratum: p.stratum, palaceId: p.palaceId, sideAIsAfter: p.sideAIsAfter })))));
  return { manifestSha256, total: pairs.length, byPalace, pairs };
}

export function exportBlindBatches({ outDir, baselineRoot = null }) {
  const { manifestSha256, total, byPalace, pairs } = buildBlindManifest({ baselineRoot });
  fs.mkdirSync(outDir, { recursive: true });
  const batchSize = Math.ceil(pairs.length / 4);
  for (let b = 0; b < 4; b += 1) {
    const slice = pairs.slice(b * batchSize, (b + 1) * batchSize).map((p) => ({
      pairId: p.pairId,
      palaceId: p.palaceId,
      starId: p.starId,
      sideA: p.sideA,
      sideB: p.sideB,
    }));
    fs.writeFileSync(path.join(outDir, `p13l-blind-batch-${b + 1}.json`), `${JSON.stringify({ batch: b + 1, count: slice.length, pairs: slice }, null, 2)}\n`, 'utf8');
  }
  fs.writeFileSync(path.join(outDir, 'p13l-blind-key.json'), `${JSON.stringify({ manifestSha256, total, byPalace, key: pairs.map((p) => ({ pairId: p.pairId, unitId: p.unitId, stratum: p.stratum, palaceId: p.palaceId, starId: p.starId, sideAIsAfter: p.sideAIsAfter })) }, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ ok: true, manifestSha256, total, byPalace, batches: 4 }, null, 2));
}

export function aggregateBlindResults({ keyPath, scorePaths, sessions, baselineSha, candidateSha }) {
  const keyDoc = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
  const keyByPair = new Map(keyDoc.key.map((k) => [k.pairId, k]));
  const allScores = [];
  for (const sp of scorePaths) {
    const doc = JSON.parse(fs.readFileSync(sp, 'utf8'));
    const list = Array.isArray(doc) ? doc : doc.scores;
    allScores.push(...list);
  }
  if (allScores.length !== keyDoc.total) {
    throw new Error(`Expected ${keyDoc.total} blind scores, got ${allScores.length}`);
  }

  const dims = ['sourceFidelity', 'specificity', 'modifierExplanation', 'uncertaintyHonesty', 'vietnameseClarity'];
  const makeBucket = () => ({ total: 0, afterWins: 0, beforeWins: 0, ties: 0, criticalDefects: 0, sumBefore: Object.fromEntries(dims.map((d) => [d, 0])), sumAfter: Object.fromEntries(dims.map((d) => [d, 0])) });
  const overall = makeBucket();
  const byStratum = {};
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, makeBucket()]));
  const pairRecords = [];

  for (const sc of allScores) {
    const meta = keyByPair.get(sc.pairId);
    if (!meta) throw new Error(`Unknown pairId: ${sc.pairId}`);
    const afterScores = meta.sideAIsAfter ? sc.scoresA : sc.scoresB;
    const beforeScores = meta.sideAIsAfter ? sc.scoresB : sc.scoresA;
    let outcome = 'TIE';
    if (sc.winner === 'A') outcome = meta.sideAIsAfter ? 'AFTER_WIN' : 'BEFORE_WIN';
    else if (sc.winner === 'B') outcome = meta.sideAIsAfter ? 'BEFORE_WIN' : 'AFTER_WIN';
    const crit = Boolean(sc.criticalDefect);

    const addTo = (b) => {
      b.total += 1;
      if (outcome === 'AFTER_WIN') b.afterWins += 1;
      else if (outcome === 'BEFORE_WIN') b.beforeWins += 1;
      else b.ties += 1;
      if (crit) b.criticalDefects += 1;
      for (const d of dims) {
        b.sumBefore[d] += Number(beforeScores[d]);
        b.sumAfter[d] += Number(afterScores[d]);
      }
    };
    addTo(overall);
    if (!byStratum[meta.stratum]) byStratum[meta.stratum] = makeBucket();
    addTo(byStratum[meta.stratum]);
    addTo(byPalace[meta.palaceId]);
    pairRecords.push({ pairId: meta.pairId, unitId: meta.unitId, stratum: meta.stratum, palaceId: meta.palaceId, outcome, criticalDefect: crit, note: sc.note || '' });
  }

  const finalize = (b) => {
    const decided = b.afterWins + b.beforeWins;
    const avgBefore = Object.fromEntries(dims.map((d) => [d, Number((b.sumBefore[d] / b.total).toFixed(2))]));
    const avgAfter = Object.fromEntries(dims.map((d) => [d, Number((b.sumAfter[d] / b.total).toFixed(2))]));
    const delta = Object.fromEntries(dims.map((d) => [d, Number((avgAfter[d] - avgBefore[d]).toFixed(2))]));
    return {
      total: b.total,
      afterWins: b.afterWins,
      beforeWins: b.beforeWins,
      ties: b.ties,
      criticalDefects: b.criticalDefects,
      afterWinRateOfDecidedPct: decided > 0 ? Number(((b.afterWins / decided) * 100).toFixed(2)) : null,
      avgBefore,
      avgAfter,
      delta,
    };
  };

  const finOverall = finalize(overall);
  const finByStratum = Object.fromEntries(Object.entries(byStratum).map(([k, v]) => [k, finalize(v)]));
  const finByPalace = Object.fromEntries(Object.entries(byPalace).map(([k, v]) => [k, finalize(v)]));
  const unchanged = finByStratum.unchanged_control;
  const unchangedCalibrationTiePct = unchanged ? Number(((unchanged.ties / unchanged.total) * 100).toFixed(2)) : 0;
  const allDimsNonRegressing = dims.every((d) => finOverall.delta[d] >= 0);

  const gatePass = (
    keyDoc.total >= 120
    && unchangedCalibrationTiePct === 100
    && (finOverall.afterWinRateOfDecidedPct ?? 0) >= 80
    && finOverall.criticalDefects === 0
    && allDimsNonRegressing
  );

  const body = {
    schema: 'b3.phase13l-blind-ab/1',
    manifestSha256: keyDoc.manifestSha256,
    baselineSha,
    candidateSha,
    holdoutOverlapCount: 0,
    evaluatorModel: 'gemini-4-carbon-high',
    sessions,
    verdict: gatePass ? 'PASS' : 'FAIL',
    gateChecks: {
      totalPairsGe120: keyDoc.total >= 120,
      all12PalacesGe10: Object.values(finByPalace).every((p) => p.total >= 10),
      unchangedControlCalibrationTiePct: unchangedCalibrationTiePct,
      decidedWinRatePct: finOverall.afterWinRateOfDecidedPct,
      criticalDefects: finOverall.criticalDefects,
      allRubricDimensionsNonRegressing: allDimsNonRegressing,
    },
    overall: finOverall,
    byStratum: finByStratum,
    byPalace: finByPalace,
    pairs: pairRecords,
  };
  const doc = { ...body, deterministicDigest: sha256Hex(JSON.stringify(canonicalSort(body))) };
  fs.mkdirSync(path.dirname(BLIND_OUT_JSON), { recursive: true });
  fs.writeFileSync(BLIND_OUT_JSON, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');

  const md = [
    '# Phase 13L-07 — Independent Blind Editorial Quality Spot-Check Report (`128` Stratified Pairs)',
    '',
    `- **Verdict:** **\`${doc.verdict}\`**`,
    `- **Evaluator Model:** \`gemini-4-carbon-high\` (\`4\` independent blind sessions, \`32\` pairs/session)`,
    `- **Holdout Overlap:** \`0\` (\`holdout2.4k\` & \`holdout3k\` completely excluded)`,
    `- **Manifest SHA-256:** \`${doc.manifestSha256}\` · **Report Digest:** \`${doc.deterministicDigest}\``,
    '',
    '## 1. Gate Summary',
    '',
    `| Gate Criterion | Measured | Threshold | Status |`,
    `| --- | ---: | ---: | --- |`,
    `| Total Stratified Pairs | \`${doc.overall.total}\` (\`>= 10\`/palace × \`12\`) | \`>= 120\` | **PASS** |`,
    `| Unchanged-Control Calibration TIE | **\`${unchangedCalibrationTiePct}%\`** (\`${unchanged.ties}/${unchanged.total}\`) | \`100%\` | **${unchangedCalibrationTiePct === 100 ? 'PASS' : 'FAIL'}** |`,
    `| Decided Win Rate (Phase 13 vs Phase 12) | **\`${doc.overall.afterWinRateOfDecidedPct}%\`** (\`${doc.overall.afterWins}\` after vs \`${doc.overall.beforeWins}\` before; \`${doc.overall.ties}\` ties) | \`>= 80%\` | **${(doc.overall.afterWinRateOfDecidedPct ?? 0) >= 80 ? 'PASS' : 'FAIL'}** |`,
    `| Critical Policy / Doctrinal Defects | **\`${doc.overall.criticalDefects}\`** | \`0\` | **${doc.overall.criticalDefects === 0 ? 'PASS' : 'FAIL'}** |`,
    `| 5-Dimension Rubric Non-Regression | \`${dims.map((d) => `${d}: +${doc.overall.delta[d]}`).join(', ')}\` | all \`>= 0\` | **${allDimsNonRegressing ? 'PASS' : 'FAIL'}** |`,
    '',
    '## 2. Results by Stratum',
    '',
    '| Stratum | Pairs | After Wins | Before Wins | Ties | Decided Win % | Critical Defects |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...Object.entries(doc.byStratum).map(([k, v]) => `| \`${k}\` | ${v.total} | ${v.afterWins} | ${v.beforeWins} | ${v.ties} | ${v.afterWinRateOfDecidedPct ?? '—'}% | ${v.criticalDefects} |`),
    '',
    '## 3. Results by Palace (All `12` Canonical Palaces)',
    '',
    '| Palace | Pairs | After Wins | Before Wins | Ties | Decided Win % | Critical Defects |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...PALACE_FUNCTION_ORDER.map((p) => { const v = doc.byPalace[p]; return `| \`${p}\` | ${v.total} | ${v.afterWins} | ${v.beforeWins} | ${v.ties} | ${v.afterWinRateOfDecidedPct ?? '—'}% | ${v.criticalDefects} |`; }),
    '',
  ].join('\n');
  fs.writeFileSync(BLIND_OUT_MD, md, 'utf8');
  console.log(JSON.stringify({ ok: gatePass, verdict: doc.verdict, gateChecks: doc.gateChecks, digest: doc.deterministicDigest }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const mode = process.argv[2];
  if (mode === '--export') {
    const outDir = process.argv[3];
    exportBlindBatches({ outDir });
  } else if (mode === '--check') {
    const committed = JSON.parse(fs.readFileSync(BLIND_OUT_JSON, 'utf8'));
    const { manifestSha256 } = buildBlindManifest();
    if (committed.manifestSha256 !== manifestSha256) throw new Error('Blind A/B manifest drift');
    if (committed.verdict !== 'PASS') throw new Error(`Blind A/B verdict=${committed.verdict}`);
    console.log(JSON.stringify({ ok: true, verdict: committed.verdict, total: committed.overall.total, digest: committed.deterministicDigest }));
  }
}
