// Checkpoint 2 (controlled knowledge integration) integrity checks. Research-only.
// Run from the repository root: node docs/knowledge/research/evidence-integration/validate-checkpoint2.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { validateDispositions } from '../knowledge-first-batch-7/validate.mjs';

const root = 'docs/knowledge/research';
const dir = `${root}/evidence-integration`;
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const lfHash = (p) => crypto.createHash('sha256').update(fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n')).digest('hex');
const RETAINED = `${root}/juan2-palace/foundational-single-star-packet/derived-juan2.txt`;
export const TOUCHED = ['B4D09', 'B4D10', 'B5D13', 'B8D17', 'B19D19', 'B19D20'];
export const OUTCOMES = new Set(['NO_NEW_EVIDENCE', 'DEPENDENT_WITNESS_ADDED', 'REQUIRES_FURTHER_EVIDENCE', 'STRUCTURALLY_CONSTRAINED',
  'LIKELY_ORIGIN_IDENTIFIED', 'TRANSCRIPTION_UNCERTAIN_RETAINED', 'NEW_WITNESS_READING_AI_ONLY', 'INTERPRETATION_UNRESOLVED']);

export function checkDispositions(current, prior) {
  validateDispositions(current, prior, 37);
  assert.equal(current.dispositions.length, 20);
  for (const d of current.dispositions) {
    const o = d.batch37Observation;
    assert.equal(o.resolutionClaim, false);
    assert.equal(o.assessment, 'CARRIED_OPEN');
    assert.equal(o.verifiedWitnessVariant, false);
    assert.equal(o.humanVerified, false);
    assert.equal(o.historicalTransmissionNarrowedThisRun, false);
    assert.ok(fs.existsSync(o.evidenceRef), `Missing evidenceRef ${o.evidenceRef}`);
    assert.doesNotMatch(o.observation, /(?<!un)resolved\b|\bresolves\b/i, `Observation implies resolution: ${d.dispositionId}`);
    for (const a of o.analyticalOutcome) assert.ok(OUTCOMES.has(a), `Unknown analytical outcome ${a}`);
    const touched = TOUCHED.includes(d.dispositionId);
    assert.equal(o.analyticalOutcome.includes('NO_NEW_EVIDENCE'), !touched, `Outcome class wrong for ${d.dispositionId}`);
  }
}

export function checkSupplements(s, index, sources, dispositions) {
  assert.equal(s.indexed, false);
  assert.equal(s.supplements.length, 8);
  const ids = new Set(index.records.map((r) => r.recordId));
  const sourceIds = new Set(sources.sources.map((x) => x.sourceId));
  const dispIds = new Set(dispositions.dispositions.map((x) => x.dispositionId));
  const lines = fs.readFileSync(RETAINED, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const seen = new Set();
  for (const x of s.supplements) {
    assert.match(x.comparisonId, /^EI37-S\d\d$/);
    assert.ok(!seen.has(x.comparisonId), `Duplicate supplement ${x.comparisonId}`); seen.add(x.comparisonId);
    assert.equal(x.indexed, false);
    assert.equal(x.resolutionClaim, false);
    assert.ok(['dependent_witness_collation', 'authored_comparison'].includes(x.kind));
    if (x.kind === 'authored_comparison') assert.notEqual(x.family, 'quanshu-transmission', 'Same-family witness is not independent authorship');
    for (const id of x.recordIds) assert.ok(ids.has(id), `Unknown record ${id} in ${x.comparisonId}`);
    for (const id of x.dispositionIds) assert.ok(dispIds.has(id), `Unknown disposition ${id} in ${x.comparisonId}`);
    assert.ok(sourceIds.has(x.sourceReference.sourceId), `Unknown source ${x.sourceReference.sourceId}`);
    if (x.sourceReference.sourceId === 'ziwei-quanshu-tradition') assert.equal(x.sourceReference.readerStatus, 'AI_READINGS_ONLY_NOT_HUMAN');
    for (const k of ['family', 'independence', 'rights', 'observationVi']) assert.ok(x[k]?.length > 5, `${x.comparisonId}:${k}`);
    const lineNo = s.expectedRetainedLines[x.comparisonId];
    if (x.retainedText !== undefined) {
      assert.ok(lineNo, `No expected line for ${x.comparisonId}`);
      const t = x.retainedText.replace(/。$/, '');
      assert.ok(t.length >= 15, `Retained text too short: ${x.comparisonId}`);
      assert.ok(lines[lineNo - 1].startsWith(t), `Retained text does not begin line ${lineNo}: ${x.comparisonId}`);
    }
  }
}

export function checkClaims(check, claimsDoc, b34) {
  assert.equal(check.count, 14);
  assert.equal(check.claims.length, 14);
  assert.equal(claimsDoc.claims.length, 14);
  assert.equal(check.registrySha256LF, b34.registry.sha256LF);
  assert.equal(lfHash('docs/knowledge/interpretation-claims.json'), b34.registry.sha256LF, 'Approved claim registry changed');
  assert.equal(check.predicatesAffected, 0);
  const recommended = check.claims.filter((x) => /^RECOMMENDED/.test(x.otherWitnessVariant?.reReview ?? '')).map((x) => x.claimId);
  assert.deepEqual(check.reReviewRecommended, recommended);
  assert.deepEqual(check.claimsWithVariantNotes, check.claims.filter((x) => x.otherWitnessVariant).map((x) => x.claimId));
  assert.equal(check.claimsWithVariantNotes.length, 6);
  check.claims.forEach((c, i) => {
    const live = claimsDoc.claims[i], pin = b34.claims[i];
    assert.equal(c.claimId, live.claimId);
    assert.equal(c.faithfulToPinnedSource, true);
    assert.equal(c.changeApplied, false);
    assert.equal(c.spanSha256LF, pin.approvedSourceSpan.sha256LF, `Span hash differs from pin: ${c.claimId}`);
    if (c.otherWitnessVariant) assert.equal(c.otherWitnessVariant.predicateAffected, false);
    assert.equal(live.approvedForInterpretation, true);
    assert.equal(live.releasePermission, 'withheld');
    assert.equal(live.expertVerified, false);
    assert.equal(lfHash(live.interpretationDecisionRef), pin.decision.sha256LF, `Decision changed: ${live.claimId}`);
  });
}

export function checkCanonical(evidence, current = read(`${root}/KNOWLEDGE_RECORD_INDEX.json`), proposal = read(`${dir}/edition-metadata-proposal.json`)) {
  assert.ok(isDeepStrictEqual(current, read(`${root}/knowledge-first-batch-36/index-snapshot.json`)), 'Canonical index changed without new records');
  assert.equal(lfHash('docs/knowledge/sources.json'), evidence.pinnedHistoricalInputs['docs/knowledge/sources.json'], 'Source registry changed');
  assert.equal(proposal.registryChangeApplied, false);
  const registered = new Set(read('docs/knowledge/sources.json').editions.map((e) => e.editionId));
  for (const p of proposal.proposals) {
    assert.ok(!registered.has(p.proposedEditionId), 'Review-only edition appears in the registry');
    assert.equal(p.authenticated, false);
  }
}

export function validateCheckpoint2() {
  const disp = read(`${dir}/dispositions.json`), supp = read(`${dir}/comparison-supplements.json`), check = read(`${dir}/claim-impact-check.json`);
  checkDispositions(disp, read(`${root}/knowledge-first-batch-36/dispositions.json`));
  checkSupplements(supp, read(`${root}/KNOWLEDGE_RECORD_INDEX.json`), read('docs/knowledge/sources.json'), disp);
  checkClaims(check, read('docs/knowledge/interpretation-claims.json'), read(`${root}/knowledge-first-batch-34/claim-impact.json`));
  checkCanonical(read(`${dir}/checkpoint1-evidence.json`));
  return {
    checkpoint: 2,
    openDispositions: disp.dispositions.filter((d) => d.batch37Observation.resolutionClaim === false).length,
    resolved: disp.dispositions.filter((d) => d.batch37Observation.resolutionClaim !== false).length,
    supplements: supp.supplements.length,
    claimsWithVariantNotes: check.claimsWithVariantNotes.length,
    claimsChanged: check.claims.filter((c) => c.changeApplied).length,
    indexChanged: false,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(validateCheckpoint2()));
