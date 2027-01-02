#!/usr/bin/env node
// Development-only applicability inventory. No release builder, public interpreter,
// sealed evaluation, publication, reviewer evidence or candidate prose output.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { inspectTetReceipt, canonicalReceiptDigest } from './compareTet2027Phase13.mjs';
import { sha256 } from './phase13TetProtocol.mjs';

const OLD_TAI_LOC = '04cdbb2649440892720b08fcdf54470faf98d643a3e374c98c6f1d11199a9293';
const TAI_LOC = 'P3:formation:tai_loc_giap_ma:1';
const TARGETS = [
  ['P13G-02', 'tai_loc_giap_ma:1', 'W3-PURE-06-DINGFU-03'],
  ['P13G-02', 'combo_01', 'FD-01', 'UNDEFINED_BREAKING_SET'],
  ['P13G-02', 'combo_03', 'FD-06'],
  ['P13G-02', 'combo_19', 'FD-P3-19'],
  ['P13G-02', 'combo_27', 'FD-P3-27', 'UNDEFINED_MANY_BAD_COREQUISITE'],
  ['P13G-03', 'combo_05', 'FD-V05A'],
  ['P13G-03', 'combo_11', 'FD-V11A'],
  ['P13G-03', 'combo_15', 'W3-GATED-01-COMBO_15'],
  ['P13G-03', 'combo_38', 'FD-V38B'],
  ['P13G-04', 'combo_25', 'FD-P3-25', 'CONTESTED_BARE_LOC'],
  ['P13G-04', 'dinggui-01', 'W3-GATED-04-DINGGUI-01', 'UNDEFINED_PRIMARY_COREQUISITE'],
  ['P13G-04', 'dinggui-25', 'W3-DISP-23-DINGGUI_25'],
  ['P13G-04', 'dingfu-02', 'W3-DISP-24-DINGFU_02', 'CONTESTED_SCHOOLS'],
].map(([task, alias, definitionId, blocker]) => Object.freeze({task, alias, definitionId, blocker}));
const PALACES = ['menh', 'tai_bach', 'quan_loc', 'phu_the', 'phuc_duc', 'tu_tuc'];
const uniq = rows => new Set(rows).size;
const comparable = values => [...values].sort();
const candidateKey = unit => 'v3u-' + Buffer.from(unit).toString('base64url');

function exactIdentityMap(rows, key) {
  const result = new Map();
  for (const row of rows) {
    assert.ok(typeof row[key] === 'string' && !result.has(row[key]), 'duplicate/missing identity');
    result.set(row[key], row);
  }
  return result;
}
function cleanCheckout(root, expectedHead, expectedTree) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  assert.match(expectedHead, /^[a-f0-9]{40}$/);
  assert.match(expectedTree, /^[a-f0-9]{40}$/);
  assert.equal(git('rev-parse', 'HEAD'), expectedHead);
  assert.equal(git('rev-parse', 'HEAD^{tree}'), expectedTree);
  assert.equal(path.resolve(git('rev-parse', '--show-toplevel')), root);
  assert.equal(git('status', '--porcelain'), '', 'candidate checkout must be clean');
}
function appliedResult(raw, pin) {
  if (!raw) return 'UNKNOWN';
  if (raw.result === 'APPLIES_UNDER_CONVENTION') {
    assert.equal(raw.unitId, pin.unitId);
    assert.equal(raw.domainContracts?.adopted, true);
    assert.equal(raw.domainContracts.simulated, false);
    assert.deepEqual(comparable(raw.domainContracts.decisions), comparable(pin.requiredDecisions));
    assert.equal(raw.formationAttachment?.matchedAnchor, 'menh');
    assert.deepEqual(raw.formationAttachment.peerPolicy, {
      precedence: 'NONE', netting: false, suppression: false, polarityRead: false
    });
    return 'APPLIES';
  }
  assert.ok(['DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED'].includes(raw.result), 'unexpected formation status');
  return raw.result;
}

// Group-level potential is an OR over exact witnessed inputs, not a projected
// public outcome. Agreement is required for the two hours of each reporting key.
// We deliberately do not estimate a star-slot or palace gain from an anchor match.
export function summarizePotential(rows) {
  const byInput = exactIdentityMap(rows, 'inputId');
  assert.equal(byInput.size, rows.length);
  const byGroup = new Map();
  for (const r of rows) {
    assert.match(r.groupKey, /^[a-f0-9]{64}\|lateTy:[01]$/);
    assert.equal(r.groupKey.endsWith('|lateTy:1'), r.hour === 23);
    assert.ok(['APPLIES', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED', 'UNKNOWN'].includes(r.status), 'unexpected status');
    const proof = [r.gender, r.iso, r.status, r.emptyMajor, r.emptyTier1, r.thanCuFunctionId, r.anchorHasThan,
      r.notEvaluableSlots, ...PALACES.map(p => r.baselineTier1[p])];
    const prev = byGroup.get(r.groupKey);
    if (prev) assert.deepEqual(proof, prev, 'same reporting group disagrees');
    else byGroup.set(r.groupKey, proof);
  }
  function counts(items) {
    const yes = items.filter(r => r.status === 'APPLIES');
    const major = yes.filter(r => r.emptyMajor), tier = yes.filter(r => r.emptyTier1);
    return {
      inputs: items.length,
      reportingGroups: uniq(items.map(r => r.groupKey)),
      statuses: Object.fromEntries(['APPLIES', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED', 'UNKNOWN'].map(s => [s, items.filter(r => r.status === s).length])),
      applicableInputs: yes.length,
      applicableReportingGroups: uniq(yes.map(r => r.groupKey)),
      applicableCanonicalKeys: uniq(yes.map(r => r.groupKey.replace(/\|lateTy:[01]$/, ''))),
      majorEmptyPotentialInputs: major.length,
      majorEmptyPotentialReportingGroups: uniq(major.map(r => r.groupKey)),
      tier1EmptyPotentialInputs: tier.length,
      tier1EmptyPotentialReportingGroups: uniq(tier.map(r => r.groupKey)),
      // Total baseline slots, not a candidate-specific not-evaluable reduction.
      baselineNotEvaluableSlotsAmongApplicable: yes.reduce((sum, r) => sum + r.notEvaluableSlots, 0),
      baselineMajorSlotsAmongApplicable: yes.length * 14
    };
  }
  const by = (keys, predicate) => Object.fromEntries(keys.map(k => [k, counts(rows.filter(r => predicate(r, k)))]));
  return {
    ...counts(rows),
    byGender: by(['female', 'male'], (r, k) => r.gender === (k === 'female' ? -1 : 1)),
    byDate: by(comparable(new Set(rows.map(r => r.iso))), (r, k) => r.iso === k),
    // Hour partitions intentionally count their own raw inputs, not additive distinct keys.
    byHourUtc7: by(Array.from({length: 24}, (_, i) => i), (r, k) => r.hour === k),
    byThanHost: by(comparable(new Set(rows.map(r => r.thanCuFunctionId))), (r, k) => r.thanCuFunctionId === k),
    thanOverlayAtAnchor: counts(rows.filter(r => r.anchorHasThan)),
    baselineTier1AbsentByPalaceAmongAnchorMatches: Object.fromEntries(PALACES.map(p => [p, counts(rows.filter(r => !r.baselineTier1[p]))])),
    // Requires separate before/after full-receipt comparison, not a witness probe.
    actualPublishedGain: null, actualPublishedLoss: null, actualNetPublishedChange: null, actualUniqueChartGains: null
  };
}

export async function rankFormationDrafts({baselineRaw, baselinePins, candidateRoot, expectedHead, expectedTree}) {
  const root = fs.realpathSync(candidateRoot);
  cleanCheckout(root, expectedHead, expectedTree);
  const evidence = inspectTetReceipt(baselineRaw, baselinePins);
  const imp = rel => import(pathToFileURL(path.join(root, rel)).href);
  const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
  const [inputs, execution, authority, d2, catV1, catW1, catW1Ext, routes, corpus, calendar] = await Promise.all([
    imp('backend/src/knowledge/v3Release/v3Inputs.js'), imp('backend/src/knowledge/v3Release/v3Execution.js'),
    imp('backend/src/knowledge/semantics/domainContracts/publishedAuthority.js'), imp('backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js'),
    imp('backend/src/knowledge/semantics/formationsV3/catalogV1.js'), imp('backend/src/knowledge/semantics/formationsV3/catalogW1.js'),
    imp('backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js'), imp('backend/src/routes/contextualRoutes.js'),
    imp('scripts/evaluation/phase8Corpus.mjs'), imp('backend/src/calendar/b3Calendar.js')
  ]);
  const pins = exactIdentityMap(inputs.V3_P3_SCOPE009_FORMATION_CANDIDATES, 'definitionId');
  const drafts = exactIdentityMap(inputs.deriveScope009FormationCandidateRecords(read).map(r => ({
    record: r, definitionId: r.definition.definitionId
  })), 'definitionId');
  const registered = exactIdentityMap(JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json')).entries, 'starId');
  const cards = exactIdentityMap(JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json')).candidates, 'candidateId');
  const formationReleaseCount = [...cards.values()].filter(c => c.publication === 'released' &&
    Buffer.from(c.candidateId.slice(4), 'base64url').toString('utf8').startsWith('P3:formation:')).length;
  const oldDrafts = exactIdentityMap(inputs.deriveP3FormationRecords(read).map(record => ({record, unitId: record.definition.unitId})), 'unitId');
  const defs = exactIdentityMap([...catV1.TRUSTED_FORMATION_DEFINITIONS, ...catW1.FORMATION_DEFINITIONS_W1_PURE_7,
    ...catW1Ext.FORMATION_DEFINITIONS_W1_EXT_33], 'definitionId');
  const cap = authority.getCachedPublishedDomainAuthority();
  assert.ok(cap, 'published authority missing');
  const granted = authority.grantedAuthorityKeys(cap);
  assert.equal(granted.size, evidence.metadata.activeAuthorityKeys, 'authority scope differs from baseline');
  assert.equal(authority.PUBLISHED_DOMAIN_AUTHORITY_BASE, evidence.metadata.authorityV1Base);
  assert.equal(authority.PUBLISHED_DOMAIN_AUTHORITY_V2_BASE, evidence.metadata.authorityV2Base);
  assert.equal(pins.size, 8);
  assert.equal(drafts.size, 8);
  assert.deepEqual(comparable(Object.keys(d2.SCOPE009_DEFINITION_PROFILES)), comparable([...pins.keys()]));
  assert.deepEqual(comparable(d2.SCOPE009_FAIL_CLOSED_HELD_IDS), comparable(TARGETS.filter(t => t.blocker).map(t => t.definitionId)));
  const execute = execution.createPublishedP2Executor(root, {capability: cap});
  const taiLocPin = pins.get('W3-PURE-06-DINGFU-03');
  const taiLocRecord = drafts.get('W3-PURE-06-DINGFU-03').record;
  const taiLocExecute = await execution.createScope009TaiLocDraftExecutor(root, {capability: cap, draftRecord: taiLocRecord});
  assert.equal(typeof taiLocExecute, 'function', 'exact same-ID successor witness executor unavailable');
  assert.equal(taiLocPin.unitId, TAI_LOC);
  assert.equal(oldDrafts.get(TAI_LOC).record.contentDigest, OLD_TAI_LOC);
  assert.equal(taiLocRecord.definition.lineage.candidateId, 'RF-P13G-W1-dingfu-03');
  assert.notEqual(taiLocRecord.contentDigest, OLD_TAI_LOC);

  const cohortRows = new Map();
  for (const [label, cohort] of [['priority', evidence.priority], ['controls', evidence.controls]]) {
    const current = [];
    // Per-chart rows were normalized to the manifest by receipt validation.
    // The receipt exposes baseline semantic row separately to avoid using self-comparison.
    const byGroup = new Map(cohort.census.census.map(r => [r.groupKey, r]));
    for (const [i, row] of cohort.rows.entries()) {
      const cast = routes.normalizedChartCastOf({ name: '', ...row.input });
      assert.ok(cast?.chart?.ok, 'cast error');
      const conv = calendar.convertB3(row.input);
      assert.equal(conv.calendar.certainty, 'COMPUTED');
      const key = corpus.natalFactGroupKeyOf(cast) + '|lateTy:' + (row.input.hour === 23 ? 1 : 0);
      assert.equal(key, cohort.assignments[row.representativeId], 'candidate chart drift');
      const group = byGroup.get(key);
      const baseline = cohort.semanticRows[i];
      const thanHost = cast.chart.palaces.find(p => p.id === cast.chart.thanPalaceId)?.functionId;
      assert.equal(thanHost, baseline.thanCuFunctionId, 'Thân host drift');
      assert.equal(typeof thanHost, 'string');
      const anchorHasThan = thanHost === 'menh';
      const statuses = {};
      for (const pin of pins.values()) {
        const result = appliedResult((pin.unitId === TAI_LOC ? taiLocExecute : execute)(
          cast.chart, pin.unitId, 'COMPUTED', {underDecision: true}), pin);
        statuses[pin.definitionId] = result;
      }
      current.push({ inputId: row.inputId, groupKey: key, iso: row.inputId.split('|')[0], hour: row.input.hour,
        gender: row.input.gender, emptyMajor: group.majorClean === 0, emptyTier1: group.tier1Palaces === 0,
        thanCuFunctionId: baseline.thanCuFunctionId, anchorHasThan, statuses,
        notEvaluableSlots: [...cohort.outcome.subarray(i * 14, (i + 1) * 14)].filter(c => c === 6).length,
        baselineTier1: Object.fromEntries(PALACES.map(p => [p, baseline.palaceTiers[p].startsWith('TIER_1')]))
      });
    }
    cohortRows.set(label, current);
  }
  const inventory = TARGETS.map(t => {
    const def = defs.get(t.definitionId), scope6 = d2.SCOPE006_DEFINITION_PROFILES[t.definitionId];
    assert.ok(def && scope6, 'missing definition');
    assert.equal(d2.definitionDigestV1(def), scope6.definitionDigestV1);
    assert.equal(def.formationId, scope6.formationId);
    const pin = pins.get(t.definitionId);
    if (t.blocker) {
      assert.ok(!pin && !drafts.has(t.definitionId));
      assert.equal([...oldDrafts.values()].some(r => r.record.definition.definitionId === t.definitionId), false);
      assert.equal(Object.values(execution.P3_FORMATION_BINDINGS).some(b => b.definitionId === t.definitionId), false);
      return {...t, formationId: def.formationId, definitionDigestV1: scope6.definitionDigestV1,
        implemented: 'DEFINITION_PRESENT_NO_SCOPE009_BINDING', domainDisposition: 'HELD_FAIL_CLOSED',
        unitId: null, registered: false, approved: false, released: false, reachable: false, visible: false,
        draftWitness: 'UNKNOWN_NOT_EVALUATED', actualPublishedGain: null};
    }
    assert.ok(pin && def.formationId === pin.formationId);
    const record = drafts.get(t.definitionId).record, id = candidateKey(pin.unitId);
    assert.equal(record.starId, id);
    assert.equal(record.definition.lineage.candidateId, pin.candidateId);
    const binding = execution.P3_FORMATION_BINDINGS[pin.unitId];
    assert.equal(binding.definitionId, pin.definitionId);
    assert.equal(binding.anchorPalaceId, 'menh');
    assert.ok(pin.requiredDecisions.every(k => granted.has(k)));
    const ledger = registered.get(id), card = cards.get(id);
    const exactRegistered = ledger?.contentDigest === record.contentDigest;
    // Do not quietly reinterpret a historical same-ID record or any released candidate.
    if (pin.unitId === TAI_LOC) assert.equal(ledger?.contentDigest, OLD_TAI_LOC);
    else assert.ok(!ledger || exactRegistered, 'other same-ID lineage conflict');
    assert.ok(!card || card.publication === 'withheld', 'this diagnostic is for non-public candidates only');
    assert.ok(!card || !Object.hasOwn(card, 'publicContent'), 'withheld content leak');
    const approved = exactRegistered && ledger.aiVerification.some(v => v.reviewedDigest === record.contentDigest && v.decision === 'approved');
    assert.equal(approved, false, 'unexpected approval; re-evaluate diagnostic scope');
    const per = (label) => summarizePotential(cohortRows.get(label).map(row => ({...row, status: row.statuses[t.definitionId]})));
    return { ...t, formationId: def.formationId, definitionDigestV1: pin.definitionDigestV1, unitId: pin.unitId,
      candidateId: pin.candidateId, contentDigest: record.contentDigest, domainDisposition: 'EXACT_DRAFT_WITNESS_ONLY',
      implemented: pin.unitId === TAI_LOC ? 'PRIVATE_SAME_ID_EXECUTOR' : 'BOUND_DRAFT',
      registered: exactRegistered, historicalRegistration: pin.unitId === TAI_LOC ? {contentDigest: OLD_TAI_LOC, publication: 'withheld'} : null,
      approved, released: false, reachable: false, visible: false, anchorPalaceId: 'menh',
      priority: per('priority'), controls: per('controls'), actualPublishedGain: null
    };
  });
  const union = label => {
    const rows = cohortRows.get(label).map(r => ({...r, status: Object.values(r.statuses).includes('APPLIES') ? 'APPLIES'
      : Object.values(r.statuses).some(s => ['UNKNOWN', 'UNRESOLVED'].includes(s)) ? 'UNKNOWN' : 'DOES_NOT_APPLY'}));
    return summarizePotential(rows);
  };
  cleanCheckout(root, expectedHead, expectedTree);
  const body = {
    schema: 'b3.phase13d-formation-draft-applicability/1', status: 'DEVELOPMENT_POTENTIAL_ONLY_NOT_RELEASE_OR_GATE',
    inputManifestDigest: evidence.manifest.inputManifestDigest, baseline: evidence.metadata,
    candidate: {head: expectedHead, tree: expectedTree, authorityKeys: granted.size,
      releaseSha256Raw: sha256(fs.readFileSync(path.join(root,'backend/src/knowledge/v3Release/v3-release.v1.json'))),
      ledgerSha256Raw: sha256(fs.readFileSync(path.join(root,'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json')))},
    targetCounts: {roadmap: 13, draft: 8, held: 5, artifactReleasedFormations: formationReleaseCount},
    coverageLimit: 'Only eight exact Scope009 formation drafts measured; five held plus other draft families unknown. Public reachability/visibility false means not eligible under current release, not a canonical API test.',
    potentialDefinition: 'Anchor applicability on baseline-empty groups; not evidence of a major cell, Tier1, published chart or released formation gain.',
    // Female major-empty reporting groups first; no count of a real release gain.
    ranking: inventory.filter(x => x.priority).sort((a,b) =>
      b.priority.byGender.female.majorEmptyPotentialReportingGroups - a.priority.byGender.female.majorEmptyPotentialReportingGroups ||
      b.priority.majorEmptyPotentialReportingGroups - a.priority.majorEmptyPotentialReportingGroups ||
      b.priority.applicableReportingGroups - a.priority.applicableReportingGroups || a.alias.localeCompare(b.alias)
    ).map(({alias}) => alias),
    union: { priority: union('priority'), controls: union('controls') }, inventory
  };
  return {...body, deterministicDigest: canonicalReceiptDigest(body)};
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const argv = process.argv.slice(2), opts = {};
  const required = ['baseline','baseline-sha256','baseline-head','baseline-tree','candidate-root','candidate-head','candidate-tree'];
  try {
    for (let i=0; i<argv.length; i+=2) {
      const key = argv[i].slice(2);
      assert.ok(argv[i].startsWith('--') && required.includes(key) && !Object.hasOwn(opts,key) && argv[i+1], 'unknown/missing/duplicate argument');
      opts[key]=argv[i+1];
    }
    assert.deepEqual(Object.keys(opts).sort(), required.sort(), 'explicit receipt/head/tree/candidate checkout required');
    const report = await rankFormationDrafts({baselineRaw: fs.readFileSync(opts.baseline),
      baselinePins: {sha256: opts['baseline-sha256'],head:opts['baseline-head'],tree:opts['baseline-tree']},
      candidateRoot: opts['candidate-root'], expectedHead: opts['candidate-head'], expectedTree: opts['candidate-tree']});
    console.log(JSON.stringify(report, null, 2));
  } catch (err) { console.error(err.message); process.exitCode = 2; }
}
