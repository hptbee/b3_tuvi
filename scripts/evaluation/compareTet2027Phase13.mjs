#!/usr/bin/env node
// Pure paired audit of two independently collected, non-holdout Tet diagnostic files.
// No runtime evaluator, holdout generator, worker or repository write is imported.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';
import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { MAJOR_STAR_ORDER } from './phase13MeaningfulCoverage.mjs';
import { verifyTetArchiveAndPrepare, summarizeTetReportingGroups, sha256 } from './phase13TetProtocol.mjs';

const SCHEMA = 'b3.phase13d-tet-only-diagnostic-draft/1';
const STATUS = 'NON_HOLDOUT_DIAGNOSTIC_ONLY_NOT_POST13C_GATE';
const STARS = MAJOR_STAR_ORDER.length;
const CODES = ['clean_explicit', 'clean_derived_rule', 'clean_derived_fallback',
  'clean_formation_only', 'released_with_undetermined_peers', 'no_applicable', 'not_evaluable', 'none_released'];
const clean = code => code >= 0 && code <= 3;
const hashPattern = n => new RegExp('^[a-f0-9]{' + n + '}$');
const canonical = v => Array.isArray(v) ? v.map(canonical)
  : v !== null && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
export const canonicalReceiptDigest = body => sha256(JSON.stringify(canonical(body)));
const archiveFile = new URL('../../docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json', import.meta.url);
const sortByKey = rows => [...rows].sort((a, b) => a.groupKey.localeCompare(b.groupKey));

function decodeVector(encoded, expectedLength, maxCode, label) {
  assert.equal(typeof encoded, 'string', label);
  const bytes = Buffer.from(encoded, 'base64');
  assert.equal(bytes.toString('base64'), encoded, label + ': noncanonical base64');
  assert.equal(bytes.length, expectedLength, label + ': length mismatch');
  assert.ok(bytes.every(c => c <= maxCode), label + ': illegal byte');
  return bytes;
}

function validateSummary(summary, outcomes, rows, cohort, census) {
  assert.equal(summary.charts, rows.length, cohort + ': wrong chart denominator');
  assert.equal(summary.majorSlots, outcomes.length, cohort + ': wrong placement denominator');
  assert.equal(summary.outcomeVectorSha256, sha256(deflateSync(outcomes, { level: 9 }).toString('base64')), cohort + ': outcome vector digest mismatch');
  const observed = Array(CODES.length).fill(0);
  for (const code of outcomes) observed[code]++;
  for (let i = 0; i < CODES.length; i++) assert.equal(summary.majorOverall[CODES[i]], observed[i], cohort + ': outcome count mismatch: ' + CODES[i]);
  assert.equal(summary.majorOverall.clean_released, observed.slice(0, 4).reduce((a, b) => a + b, 0));
  assert.equal(summary.majorOverall.attempted, outcomes.length);
  assert.equal(summary.majorOverall.error, 0, cohort + ': major errors');
  assert.equal(summary.supporting.errorSelections, 0, cohort + ': supporting errors');
  assert.deepEqual(summary.traceStatusCounts, { COMPLETE: outcomes.length }, cohort + ': incomplete trace status census');
  assert.equal(summary.majorChartsSummary.emptyMajorCharts, census.emptyMajorInputs);
  assert.equal(summary.majorChartsSummary.emptyTier1Charts, census.emptyTier1Inputs);
  assert.equal(summary.majorChartsSummary.chartsWithAtLeastOneCleanHit, rows.length - census.emptyMajorInputs);
}

function inspectCohort(receipt, label, rows, groupField, expected) {
  const data = receipt[label], { inputIds, perChartRows } = data;
  assert.equal(inputIds.length, rows.length, label + ': missing/extra input IDs');
  assert.equal(new Set(inputIds).size, rows.length, label + ': duplicate input ID');
  assert.equal(perChartRows.length, rows.length, label + ': missing/extra chart rows');
  const idToIndex = new Map(inputIds.map((id, i) => [id, i]));
  const representativeIds = new Set(rows.map(r => r.representativeId));
  const assignments = receipt[groupField];
  assert.deepEqual(Object.keys(assignments).sort(), [...representativeIds].sort(), label + ': representative inventory mismatch');
  for (const [id, key] of Object.entries(assignments)) {
    assert.match(key, /^[a-f0-9]{64}\|lateTy:[01]$/, label + ': malformed reporting key: ' + id);
  }
  const outcomes = decodeVector(data.outcomeBytesBase64, rows.length * STARS, 7, label + ' outcome vector');
  const palaces = decodeVector(data.palaceIndexBytesBase64, rows.length * STARS, PALACE_FUNCTION_ORDER.length - 1, label + ' palace vector');

  // Normalize row order against the frozen manifest, not positional alignment between receipts.
  const orderedOutcomes = Buffer.alloc(outcomes.length), orderedPalaces = Buffer.alloc(palaces.length);
  const orderedRows = rows.map((row, i) => {
    const ix = idToIndex.get(row.inputId);
    assert.notEqual(ix, undefined, label + ': unexpected input inventory');
    outcomes.copy(orderedOutcomes, i * STARS, ix * STARS, (ix + 1) * STARS);
    palaces.copy(orderedPalaces, i * STARS, ix * STARS, (ix + 1) * STARS);
    return perChartRows[ix];
  });
  const census = summarizeTetReportingGroups(rows, assignments,
    { outcomeBytes: orderedOutcomes, palaceIndexBytes: orderedPalaces, perChartRows: orderedRows }, expected);
  assert.deepEqual({ ...data.reportingGroupSummary, census: sortByKey(data.reportingGroupSummary.census) },
    { ...census, census: sortByKey(census.census) }, label + ': reporting group census mismatch');
  validateSummary(data.summary, outcomes, rows, label, census);
  return { rows, assignments, census, outcome: orderedOutcomes, palace: orderedPalaces, semanticRows: orderedRows };
}

function inspectReceipt(raw, pins, manifest) {
  // Expected pins are supplied from an independently verified diagnostic run, not inferred
  // from the file itself. Even matching pins do not establish release or base acceptance.
  assert.ok(Buffer.isBuffer(raw), 'raw receipt bytes required');
  for (const [key, length] of [['sha256', 64], ['head', 40], ['tree', 40]]) assert.match(pins[key], hashPattern(length), 'expected receipt ' + key + ' required');
  assert.equal(sha256(raw), pins.sha256, 'receipt raw SHA-256 mismatch');
  const receipt = JSON.parse(raw);
  assert.equal(receipt.schema, SCHEMA);
  assert.equal(receipt.status, STATUS);
  const { deterministicDigest, ...body } = receipt;
  assert.equal(deterministicDigest, canonicalReceiptDigest(body), 'receipt canonical digest mismatch');
  const p = receipt.provenance;
  assert.equal(p.head, pins.head, 'receipt head mismatch');
  assert.equal(p.tree, pins.tree, 'receipt tree mismatch');
  for (const key of ['releaseSha256Raw', 'ledgerSha256Raw']) assert.match(p[key], hashPattern(64), 'invalid provenance ' + key);
  for (const key of ['authorityV1Base', 'authorityV2Base']) assert.match(p[key], hashPattern(40), 'invalid provenance ' + key);
  for (const key of ['registered', 'released', 'withheld', 'activeAuthorityKeys']) assert.ok(Number.isSafeInteger(p[key]) && p[key] >= 0, 'invalid provenance ' + key);
  assert.equal(p.registered, p.released + p.withheld, 'release inventory mismatch');
  assert.equal(receipt.inputManifestDigest, manifest.inputManifestDigest, 'wrong locked manifest');
  assert.deepEqual(receipt.dateMatrix, manifest.dateMatrix, 'date matrix drift');
  // Axes are ordered schema contracts. Reject reorder rather than silently misinterpret bytes.
  assert.deepEqual(receipt.majorStarOrder, MAJOR_STAR_ORDER, 'major star axis drift');
  assert.deepEqual(receipt.palaceFunctionOrder, PALACE_FUNCTION_ORDER, 'palace function axis drift');
  return {
    metadata: { ...p, sha256Raw: pins.sha256, deterministicDigest },
    priority: inspectCohort(receipt, 'tet624', manifest.priority, 'priorityReportingGroups', { reportingGroups: 338, canonicalKeys: 312 }),
    controls: inspectCohort(receipt, 'tet96Controls', manifest.controls, 'controlReportingGroups', { reportingGroups: 52, canonicalKeys: 48 })
  };
}

// Single validated receipt for diagnostics that need baseline cells without
// manufacturing a before/after comparison. This grants no acceptance.
export function inspectTetReceipt(raw, pins) {
  const manifest = verifyTetArchiveAndPrepare();
  return { manifest, ...inspectReceipt(raw, pins, manifest) };
}

function compareCohort(before, after) {
  assert.deepEqual(before.assignments, after.assignments, 'reporting groups changed');
  const losses = [], gains = [], otherCodeChanges = [];
  const lostInputs = new Set(), gainedInputs = new Set();
  let cleanBefore = 0, cleanAfter = 0;
  for (let i = 0; i < before.rows.length; i++) {
    const { inputId, representativeId, input: { gender } } = before.rows[i];
    for (let s = 0; s < STARS; s++) {
      const j = i * STARS + s;
      assert.equal(before.palace[j], after.palace[j], 'unexplained palace drift: ' + inputId + ' ' + MAJOR_STAR_ORDER[s]);
      const oldCode = before.outcome[j], newCode = after.outcome[j];
      if (clean(oldCode)) cleanBefore++;
      if (clean(newCode)) cleanAfter++;
      if (oldCode === newCode) continue;
      const change = { inputId, groupKey: before.assignments[representativeId], gender,
        starId: MAJOR_STAR_ORDER[s], palaceId: PALACE_FUNCTION_ORDER[before.palace[j]], oldCode, newCode };
      if (clean(oldCode) && !clean(newCode)) { losses.push(change); lostInputs.add(inputId); }
      else if (!clean(oldCode) && clean(newCode)) { gains.push(change); gainedInputs.add(inputId); }
      else otherCodeChanges.push(change);
    }
  }
  assert.equal(cleanAfter - cleanBefore, gains.length - losses.length);
  const afterByKey = new Map(after.census.census.map(g => [g.groupKey, g]));
  const emptyGroupLifts = before.census.census.filter(g => g.majorClean === 0 && afterByKey.get(g.groupKey)?.majorClean > 0).map(g => ({
    groupKey: g.groupKey, representativeId: g.representativeId, gender: g.gender, memberCount: g.memberCount
  }));
  return {
    inputs: before.rows.length, slots: before.outcome.length, reportingGroups: before.census.reportingGroups,
    canonicalGroupKeys: before.census.canonicalGroupKeys, cleanBefore, cleanAfter, netCleanChange: cleanAfter - cleanBefore,
    lossCount: losses.length, gainCount: gains.length, lostInputCount: lostInputs.size, gainedInputCount: gainedInputs.size,
    zeroCleanLosses: losses.length === 0, losses, gains, otherCodeChanges,
    beforeEmptyMajorGroups: before.census.emptyMajorGroups, afterEmptyMajorGroups: after.census.emptyMajorGroups,
    beforeEmptyTier1Groups: before.census.emptyTier1Groups, afterEmptyTier1Groups: after.census.emptyTier1Groups,
    emptyGroupLifts,
    byGender: Object.fromEntries([[1, 'male'], [-1, 'female']].map(([gender, key]) => [key, {
      inputs: before.rows.filter(r => r.input.gender === gender).length,
      losses: losses.filter(r => r.gender === gender).length,
      gains: gains.filter(r => r.gender === gender).length,
      beforeEmptyMajorGroups: before.census.byGender[key].emptyMajorGroups,
      afterEmptyMajorGroups: after.census.byGender[key].emptyMajorGroups
    }]))
  };
}

export function compareTetReceipts(referenceRaw, referencePins, candidateRaw, candidatePins) {
  const archive = fs.readFileSync(archiveFile);
  const manifest = verifyTetArchiveAndPrepare(archive);
  const historicalEmpty = JSON.parse(archive).all338NormalizedGroupSummaries.filter(g => g.isEmptyMajor === true);
  assert.equal(historicalEmpty.length, 15, 'archived major-empty group denominator drift');
  assert.ok(historicalEmpty.every(g => g.majorClean === 0));
  const reference = inspectReceipt(referenceRaw, referencePins, manifest);
  const candidate = inspectReceipt(candidateRaw, candidatePins, manifest);
  const priority = compareCohort(reference.priority, candidate.priority);
  const controls = compareCohort(reference.controls, candidate.controls);
  const beforeGroups = new Map(reference.priority.census.census.map(g => [g.groupKey, g]));
  const afterGroups = new Map(candidate.priority.census.census.map(g => [g.groupKey, g]));
  const historicallyEmptyMajorGroups = historicalEmpty.map(g => {
    const before = beforeGroups.get(g.groupKey), after = afterGroups.get(g.groupKey);
    assert.ok(before && after, 'historical group missing from verified census');
    return { groupKey: g.groupKey, representativeId: before.representativeId, gender: before.gender,
      memberCount: before.memberCount, cleanBefore: before.majorClean, cleanAfter: after.majorClean };
  });
  const referencePreviouslyLiftedCount = historicallyEmptyMajorGroups.filter(g => g.cleanBefore > 0).length;
  const liftedFromReferenceCount = historicallyEmptyMajorGroups.filter(g => g.cleanBefore === 0 && g.cleanAfter > 0).length;
  const historicalLiftCount = historicallyEmptyMajorGroups.filter(g => g.cleanAfter > 0).length;
  return {
    schema: 'b3.phase13d-tet-paired-diagnostic-comparison/1',
    status: 'NON_HOLDOUT_COMPARISON_ONLY_NOT_RELEASE_OR_POST13C_ACCEPTANCE',
    referenceEligibility: 'REQUIRES_SEPARATE_ACCEPTED_BASE_AND_EVIDENCE_VALIDATION',
    reference: reference.metadata, candidate: candidate.metadata, inputManifestDigest: manifest.inputManifestDigest,
    priority, controls, historicallyEmptyMajorGroups, referencePreviouslyLiftedCount, liftedFromReferenceCount,
    historicalLiftCount, historicalLiftTarget: 8, historicalLiftTargetMet: historicalLiftCount >= 8,
    zeroCleanLossesBothCohorts: priority.zeroCleanLosses && controls.zeroCleanLosses
  };
}

export function parseArgs(argv) {
  const args = {};
  const expected = ['reference', 'reference-sha256', 'reference-head', 'reference-tree',
    'candidate', 'candidate-sha256', 'candidate-head', 'candidate-tree'];
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i].slice(2);
    assert.ok(argv[i].startsWith('--') && expected.includes(key) && !(key in args), 'unknown or duplicate argument: ' + argv[i]);
    assert.ok(argv[i+1] && !argv[i+1].startsWith('--'), 'missing argument value: ' + key);
    args[key] = argv[i+1];
  }
  assert.deepEqual(Object.keys(args).sort(), expected.sort(), 'explicit reference/candidate paths and raw SHA-256/head/tree pins required');
  return args;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const pins = label => ({ sha256: args[label + '-sha256'], head: args[label + '-head'], tree: args[label + '-tree'] });
    const report = compareTetReceipts(fs.readFileSync(args.reference), pins('reference'), fs.readFileSync(args.candidate), pins('candidate'));
    console.log(JSON.stringify(report, null, 2));
    // A meaningful loss cannot be hidden behind a net gain or an exit-zero result.
    if (!report.zeroCleanLossesBothCohorts) process.exitCode = 1;
  } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}
