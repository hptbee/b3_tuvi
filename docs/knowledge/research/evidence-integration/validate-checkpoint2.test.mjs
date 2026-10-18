// Mutation tests for Checkpoint 2. In-memory copies only; research files are never modified.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkDispositions, checkSupplements, checkClaims, checkCanonical, validateCheckpoint2 } from './validate-checkpoint2.mjs';

const root = 'docs/knowledge/research';
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const disp = () => structuredClone(read(`${root}/evidence-integration/dispositions.json`));
const prior = read(`${root}/knowledge-first-batch-36/dispositions.json`);
const index = read(`${root}/KNOWLEDGE_RECORD_INDEX.json`), sources = read('docs/knowledge/sources.json');
const supp = () => structuredClone(read(`${root}/evidence-integration/comparison-supplements.json`));
const claims = () => structuredClone(read('docs/knowledge/interpretation-claims.json'));
const check = () => structuredClone(read(`${root}/evidence-integration/claim-impact-check.json`));
const b34 = read(`${root}/knowledge-first-batch-34/claim-impact.json`);
const evidence = read(`${root}/evidence-integration/checkpoint1-evidence.json`);
const proposal = () => structuredClone(read(`${root}/evidence-integration/edition-metadata-proposal.json`));

test('current checkpoint 2 data validates', () => assert.equal(validateCheckpoint2().openDispositions, 20));

test('dispositions: rejects resolution claims, removals, historical edits, missing observations, unknown outcomes and resolution wording', () => {
  const muts = [
    (d) => { d.dispositions[0].batch37Observation.resolutionClaim = true; },
    (d) => { d.dispositions.pop(); },
    (d) => { d.dispositions[3].basis += ' (edited)'; },
    (d) => { delete d.dispositions[5].batch37Observation; },
    (d) => { d.dispositions[18].batch37Observation.analyticalOutcome = ['RESOLVED_BY_W1']; },
    (d) => { d.dispositions[19].batch37Observation.observation = 'Resolved by the Ming print.'; },
    (d) => { d.dispositions[2].batch37Observation.humanVerified = true; },
  ];
  for (const m of muts) { const d = disp(); m(d); assert.throws(() => checkDispositions(d, prior)); }
});

test('supplements: rejects unknown records or dispositions, duplicates, truncated or swapped retained text, human-verified status, emptiness', () => {
  const D = disp();
  const muts = [
    (s) => { s.supplements[0].recordIds.push('KRB99-NOPE'); },
    (s) => { s.supplements[0].dispositionIds.push('B99D99'); },
    (s) => { s.supplements[1].comparisonId = s.supplements[0].comparisonId; },
    (s) => { s.supplements[0].retainedText = '天同'; },
    (s) => { s.supplements[0].retainedText = s.supplements[1].retainedText; },
    (s) => { s.supplements[0].sourceReference.readerStatus = 'HUMAN_VERIFIED'; },
    (s) => { s.supplements = []; },
    (s) => { s.supplements[2].indexed = true; },
  ];
  for (const m of muts) { const s = supp(); m(s); assert.throws(() => checkSupplements(s, index, sources, D)); }
});

test('claims: rejects approval changes, unfaithful claims, emptied lists, wrong span hashes and affected predicates', () => {
  const muts = [
    [(c) => c, (x) => { x.claims[2].approvedForInterpretation = false; }],
    [(c) => c, (x) => { x.claims[0].releasePermission = 'public'; }],
  ];
  for (const [, m] of muts) { const x = claims(); m(x); assert.throws(() => checkClaims(check(), x, b34)); }
  const checkMuts = [
    (c) => { c.claims[4].faithfulToPinnedSource = false; },
    (c) => { c.claims = []; },
    (c) => { c.claims[3].spanSha256LF = '0'.repeat(64); },
    (c) => { c.claims.find((x) => x.otherWitnessVariant).otherWitnessVariant.predicateAffected = true; },
    (c) => { c.reReviewRecommended = []; },
    (c) => { c.predicatesAffected = 1; },
  ];
  for (const m of checkMuts) { const c = check(); m(c); assert.throws(() => checkClaims(c, claims(), b34)); }
});

test('canonical: rejects an altered index or a proposal marked as applied or authenticated', () => {
  const idx = structuredClone(index); idx.metrics.contextualCells = 166;
  assert.throws(() => checkCanonical(evidence, idx));
  const p1 = proposal(); p1.registryChangeApplied = true; assert.throws(() => checkCanonical(evidence, index, p1));
  const p2 = proposal(); p2.proposals[0].authenticated = true; assert.throws(() => checkCanonical(evidence, index, p2));
});
