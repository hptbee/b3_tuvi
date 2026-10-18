import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateWave2Data, WAVE2_DIR, WAVE2_INDEX_SNAPSHOT } from './wave2-integrity.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (ref) => fs.readFileSync(path.join(root, ref), 'utf8');
const replaceJson = (name, mutate) => {
  const data = JSON.parse(read(`${WAVE2_DIR}/${name}`));
  mutate(data);
  return JSON.stringify(data);
};
const checkMutation = (name, value, expected) => {
  const result = validateWave2Data({ readText: (ref) => ref === `${WAVE2_DIR}/${name}` ? value : read(ref) });
  assert.ok(result.problems.some((problem) => expected.test(problem)), result.problems.join('\n'));
};

test('real frozen packet passes without changing any file', () => {
  const before = read(`${WAVE2_DIR}/FORMATION_EVIDENCE_DELTA.json`);
  const result = validateWave2Data();
  assert.deepEqual(result.problems, []);
  assert.equal(result.counts.D.formations, 63);
  assert.equal(result.counts.G.gaps, 94);
  assert.equal(result.counts.A.w1TranscriptionFiles, 11);
  assert.equal(result.counts.A.w1DistinctTranscribedTextCjk, 23420);
  assert.equal(read(`${WAVE2_DIR}/FORMATION_EVIDENCE_DELTA.json`), before);
});

test('later canonical coverage does not invalidate the historical Wave2 report', () => {
  const currentRef = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  const future = JSON.parse(read(currentRef));
  future.metrics.contextualCells = 168;
  future.metrics.locatedOnlyCells = 0;
  future.metrics.persistedRecords += 1;
  const result = validateWave2Data({ readText: (ref) => ref === currentRef ? JSON.stringify(future) : read(ref) });
  assert.deepEqual(result.problems, []);
  assert.equal(result.counts.B.contextualCells, '167/168');
  assert.equal(result.counts.B.locatorOnly, 1);
});

test('historical Batch37 coverage corruption still fails against the frozen report', () => {
  const changed = JSON.parse(read(WAVE2_INDEX_SNAPSHOT));
  changed.metrics.contextualCells = 168;
  changed.metrics.locatedOnlyCells = 0;
  const result = validateWave2Data({ readText: (ref) => ref === WAVE2_INDEX_SNAPSHOT ? JSON.stringify(changed) : read(ref) });
  assert.ok(result.problems.some((problem) => /Maturity report mismatch: Canonical coverage/.test(problem)));
});

test('historical baseline metrics are required and typed', () => {
  const changed = JSON.parse(read(WAVE2_INDEX_SNAPSHOT));
  changed.metrics.contextualCells = '167';
  const result = validateWave2Data({ readText: (ref) => ref === WAVE2_INDEX_SNAPSHOT ? JSON.stringify(changed) : read(ref) });
  assert.ok(result.problems.includes('Historical Wave2 baseline metrics missing/invalid'));
});

test('every packet JSON is parsed, including a secondary matrix', () => {
  checkMutation('TU_HOA_STEM_TABLE.json', '{broken', /Invalid JSON/);
});

test('README relative file references must exist', () => {
  checkMutation('README.md', read(`${WAVE2_DIR}/README.md`) + '\n[missing](missing-file.json)\n', /README link missing/);
});

test('formation identity set rejects duplicate and coherent replacement IDs', () => {
  for (const id of ['combo_02', 'combo_99']) {
    checkMutation('FORMATION_EVIDENCE_DELTA.json', replaceJson('FORMATION_EVIDENCE_DELTA.json', (data) => {
      data.entries[0].combinationId = id;
    }), /63 canonical identities/);
  }
});

test('formation names and stored baseline decisions remain bound', () => {
  for (const field of ['name', 'baseline']) {
    checkMutation('FORMATION_EVIDENCE_DELTA.json', replaceJson('FORMATION_EVIDENCE_DELTA.json', (data) => {
      if (field === 'name') data.entries[0].name = 'Another identity';
      else data.entries[0].baseline.combinationResearchDecision = 'PASSAGE_NOT_LOCATED';
    }), /historical identity\/decision/);
  }
});

test('gap identity set rejects duplicate and coherent replacement IDs', () => {
  for (const id of ['FKA-MAJ-002', 'FKA-FAKE-999']) {
    checkMutation('GAP_CLOSURE_DELTA.json', replaceJson('GAP_CLOSURE_DELTA.json', (data) => {
      data.gaps[0].gapId = id;
    }), /94 PR83 identities/);
  }
});

test('research classifications and shapes fail closed without throwing', () => {
  for (const [file, mutate, expected] of [
    ['FORMATION_EVIDENCE_DELTA.json', (d) => { d.entries[0].identityClass = 'AI_ACCEPTED'; }, /classification/],
    ['FORMATION_EVIDENCE_DELTA.json', (d) => { d.entries[0].governingPassages = {}; }, /must be an array/],
    ['FORMATION_EVIDENCE_DELTA.json', (d) => { d.entries[0] = null; }, /rows must be objects/],
    ['GAP_CLOSURE_DELTA.json', (d) => { d.gaps[0].deltaState = 'APPROVED'; }, /classification/],
    ['SUPPORTING_STAR_INVENTORY.json', (d) => { d.stars[0].rules = {}; }, /rule arrays/]
  ]) checkMutation(file, replaceJson(file, mutate), expected);
});

test('research records cannot acquire expert or public approval flags', () => {
  for (const [key, value] of [['expertVerified', true], ['authenticated', true], ['approvedForInterpretation', true], ['releasePermission', 'public']]) {
    checkMutation('FORMATION_EVIDENCE_DELTA.json', replaceJson('FORMATION_EVIDENCE_DELTA.json', (data) => {
      data.entries[0][key] = value;
    }), /research cannot grant|remain withheld/);
  }
});

test('all eleven hashes are required and checked with LF normalization', () => {
  checkMutation('w1-transcriptions/w1_shisi_A.txt', read(`${WAVE2_DIR}/w1-transcriptions/w1_shisi_A.txt`) + 'changed', /LF hash mismatch/);
  checkMutation('VALIDATION.md', read(`${WAVE2_DIR}/VALIDATION.md`).replace('w1_shisi_A.txt', 'w1_fake.txt'), /11 transcription hash identities/);
  const result = validateWave2Data({ readText: (ref) => read(ref).replace(/\r?\n/g, '\r\n') });
  assert.deepEqual(result.problems, []);
});

test('declared counts and maturity report agree with source records', () => {
  checkMutation('FORMATION_EVIDENCE_DELTA.json', replaceJson('FORMATION_EVIDENCE_DELTA.json', (d) => { d.counts.observationsTotal += 1; }), /observation count mismatch/);
  checkMutation('GAP_CLOSURE_DELTA.json', replaceJson('GAP_CLOSURE_DELTA.json', (d) => { d.counts.byDeltaState.STILL_OPEN += 1; }), /gap state counts mismatch/);
  for (const [before, after] of [['281 |', '282 |'], ['33 |', '330 |'], ['23,420 distinct', '23,421 distinct']]) {
    checkMutation('FINAL_KNOWLEDGE_MATURITY.md', read(`${WAVE2_DIR}/FINAL_KNOWLEDGE_MATURITY.md`).replace(before, after), /Maturity report mismatch/);
  }
});

test('unreadable required files are explicit failures', () => {
  const result = validateWave2Data({ readText: (ref) => {
    if (ref.endsWith('/FORMATION_EVIDENCE_DELTA.json')) throw new Error('missing');
    return read(ref);
  } });
  assert.ok(result.problems.some((problem) => /Missing\/unreadable file/.test(problem)));
});
