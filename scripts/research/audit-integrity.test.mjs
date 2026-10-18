import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { AUDIT_DIR, checkAuditData, validateAuditData } from './audit-integrity.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (ref) => JSON.parse(fs.readFileSync(path.join(root, ref), 'utf8'));
const data = {
  register: read(`${AUDIT_DIR}/KNOWLEDGE_GAP_REGISTER.json`),
  supplement: read(`${AUDIT_DIR}/formation-evidence-supplement.json`),
  catalog: read('backend/src/data/combinations.json'), research: read('docs/knowledge/combination-research.json'),
  sources: read('docs/knowledge/sources.json'),
};
const cache = new Map();
const readReference = (ref) => {
  if (!cache.has(ref)) {
    const file = path.join(root, ref);
    cache.set(ref, fs.statSync(file).isDirectory() ? { directory: true } : fs.readFileSync(file, 'utf8'));
  }
  return cache.get(ref);
};
const check = (input) => checkAuditData({ ...input, readReference });
const bad = (mutate, pattern) => {
  const copy = structuredClone(data);
  mutate(copy);
  let problems;
  assert.doesNotThrow(() => { problems = check(copy); });
  assert.ok(problems.length > 0, 'corruption must fail');
  if (pattern) assert.ok(problems.some((p) => pattern.test(p)), problems.join('\n'));
};

test('current frozen packet validates without mutation and grants no approval', () => {
  const before = structuredClone(data);
  assert.deepEqual(check(data), []);
  assert.deepEqual(data, before);
  const result = validateAuditData({ root });
  assert.equal(result.ok, true);
  assert.deepEqual(result.counts, { gaps: 94, formations: 39 });
  assert.equal(Object.hasOwn(result, 'approvedForInterpretation'), false);
});

test('provisional V1 and COMPLETE_NOW locating evidence stay valid without invented approvals', () => {
  assert.equal(data.supplement.witnesses.V1.editionId, null);
  assert.equal(data.supplement.witnesses.V1.level, 'DEPENDENT_TEXT');
  const mixed = data.supplement.entries.find((e) => e.combinationId === 'combo_39');
  assert.equal(mixed.formationAuditClass, 'DEPENDENT_SOURCE_ONLY');
  assert.ok(mixed.passages.some((p) => p.witness === 'T1')); // an epithet, not defining independent evidence
  assert.ok(data.supplement.entries.some((e) => e.gapClassification === 'COMPLETE_NOW'));
  assert.deepEqual(check(data), []);
});

test('gap cardinality, unique identities and declared counts are independently checked', () => {
  bad((d) => d.register.gaps.pop(), /expected 94/);
  bad((d) => { d.register.gaps[1].id = d.register.gaps[0].id; }, /duplicate/);
  for (const key of ['total', 'byDomain', 'byClassification', 'byOwner', 'byCompletionStatus', 'byFormationAuditClass']) {
    bad((d) => { d.register.counts[key] = null; }, /register.counts/);
  }
  bad((d) => { d.register.counts.unexpected = 1; }, /register.counts/);
});

test('taxonomy declarations cannot authorize invented classes; required gap fields are checked', () => {
  for (const [key, value] of [['classification', 'AI_ACCEPTED'], ['domain', 'unknown'], ['owner', 'nobody'], ['severity', 'CRITICAL'], ['completionStatus', 'APPROVED']]) {
    bad((d) => { d.register.gaps[0][key] = value; }, /unsupported/);
  }
  bad((d) => { d.register.classificationValues.push('AI_ACCEPTED'); }, /taxonomy/);
  bad((d) => { d.register.formationAuditClassValues.push('APPROVED'); }, /taxonomy/);
  bad((d) => { d.register.classificationValues[0] = d.register.classificationValues[1]; }, /taxonomy/);
  for (const key of ['target', 'currentEvidence', 'nextAction', 'dependency', 'description']) {
    bad((d) => { delete d.register.gaps[0][key]; }, /missing/);
  }
  bad((d) => { d.register.gaps[0].locators = []; }, /locators/);
  bad((d) => { d.register.gaps[0].relatedDecisions = [null]; }, /relatedDecisions/);
});

test('local file, document section suffix, JSON/Markdown fragment, gap and disposition references', () => {
  // Existing §3/§4, :648–650, H-02 annotations and directory shorthands must resolve.
  assert.deepEqual(check(data), []);
  bad((d) => { d.register.gaps[0].locators = ['docs/does-not-exist.json']; }, /missing\/unreadable/);
  bad((d) => { d.register.gaps[0].locators = ['TERMINOLOGY_STANDARD.md §not-a-section']; }, /missing\/unreadable/);
});

test('bad reference targets and fragments cannot silently pass', () => {
  bad((d) => { d.register.gaps[0].locators = ['docs/knowledge/sources.json#not-an-edition']; }, /fragment/);
  bad((d) => { d.register.gaps[0].locators = ['EVIDENCE_COMPLETION_LOG.md#missing-anchor']; }, /fragment/);
  bad((d) => { d.register.gaps[0].locators = ['docs/knowledge/../outside.json']; }, /unsafe/);
  bad((d) => { d.register.gaps[0].dependency = 'FKA-SRC-999'; }, /unknown gap reference/);
  bad((d) => { d.register.gaps[0].relatedDecisions = ['B99D99']; }, /unknown disposition/);
  bad((d) => { d.register.gaps[0].relatedDecisions = ['combo_99']; }, /unknown catalog/);
  const missing = checkAuditData({ ...data, readReference: () => undefined });
  assert.ok(missing.some((p) => p.includes('missing/unreadable')));
});

test('formation count, unique IDs, catalog name/rule and historical decision remain bound', () => {
  bad((d) => d.supplement.entries.pop(), /expected 39/);
  bad((d) => { d.supplement.entries[1].combinationId = d.supplement.entries[0].combinationId; }, /duplicate/);
  for (const [key, value] of [['combinationId', 'combo_99'], ['combinationName', 'Invented name'], ['ruleId', 'invented_rule']]) {
    bad((d) => { d.supplement.entries[0][key] = value; }, /identity mismatch/);
  }
  bad((d) => { d.supplement.entries[0].baselineDecision = 'AI_ACCEPTED'; }, /never an approval/);
  bad((d) => { d.catalog[1].name = 'Repointed catalog name'; }, /identity mismatch/);
  bad((d) => { d.research.entries.find((e) => e.combinationId === 'combo_02').ruleId = 'other'; }, /identity mismatch/);
});

test('formation gaps, supplement classes, findings, completion and references agree', () => {
  const formation = (d) => d.register.gaps.find((g) => g.id === 'FKA-FOR-02');
  for (const [key, value] of [['formationAuditClass', 'EXACT_SOURCE_DEFINITION'], ['contentClass', 'SOURCE_VARIANT'], ['finding', 'Changed finding'], ['classification', 'COMPLETE_NOW']]) {
    bad((d) => { formation(d)[key] = value; }, /disagrees/);
  }
  bad((d) => { formation(d).locators = ['FORMATION_AUDIT.md#combo_02']; }, /missing supplement reference/);
  bad((d) => { formation(d).completionStatus = 'COMPLETED_IN_THIS_AUDIT'; }, /locating only/);
  bad((d) => { d.supplement.entries[0].formationAuditClass = 'AI_ACCEPTED'; }, /unsupported/);
  bad((d) => { d.supplement.entries[0].contentClass = 'APPROVED'; }, /unsupported/);
});

test('supplement totals and dependent-versus-defining counts are recomputed', () => {
  for (const key of Object.keys(data.supplement.counts)) {
    bad((d) => { d.supplement.counts[key] = null; }, /supplement.counts/);
  }
  bad((d) => { d.supplement.entries.find((e) => e.formationAuditClass === 'NO_DIRECT_PASSAGE').passages = [structuredClone(d.supplement.entries[0].passages[0])]; }, /NO_DIRECT_PASSAGE/);
  bad((d) => { d.supplement.entries[0].passages = []; }, /NO_DIRECT_PASSAGE/);
});

test('source/edition/witness references are checked without requiring a registered V1 edition', () => {
  bad((d) => { d.supplement.entries[0].passages[0].sourceId = 'unknown-source'; }, /mismatches witness/);
  bad((d) => { d.supplement.entries[0].passages[0].editionId = 'other-edition'; }, /mismatches witness/);
  bad((d) => { d.supplement.entries[0].passages[0].witness = 'V9'; }, /mismatches witness/);
  bad((d) => { d.supplement.entries[0].passages[0].locator = ''; }, /locator/);
  bad((d) => { d.supplement.witnesses.T1.artifactSha256 = '0'.repeat(64); }, /artifact hash/);
  bad((d) => { d.sources.sources = d.sources.sources.filter((s) => s.sourceId !== 'thai-thu-lang-tan-bien'); }, /unknown sourceId/);
  bad((d) => { d.sources.editions.find((e) => e.editionId === 'tan-bien-retypeset-277-cover-1956').sourceId = 'other'; }, /mismatched editionId/);
  bad((d) => { d.supplement.witnesses.V1.editionId = 'invented-edition'; }, /provisional/);
  bad((d) => { d.supplement.witnesses.V1.level = 'SOURCE_TEXT'; }, /dependent/);
  bad((d) => {
    d.supplement.entries.find((e) => e.passages.some((p) => p.witness === 'V1')).passages.find((p) => p.witness === 'V1').evidenceLevel = 'SOURCE_TEXT';
  }, /cannot be promoted/);
});

test('approval-bearing fields at every packet level are rejected', () => {
  for (const mutate of [
    (d) => { d.register.approvedForInterpretation = true; },
    (d) => { d.register.gaps[0].expertVerified = true; },
    (d) => { d.supplement.decision = 'AI_ACCEPTED'; },
    (d) => { d.supplement.entries[0].publicRelease = true; },
    (d) => { d.supplement.witnesses.V1.authenticated = true; },
    (d) => { d.supplement.entries[0].passages[0].formulaCheckedAgainstSource = true; },
  ]) bad(mutate, /unexpected field/);
});

test('malformed roots, sparse records and bad field types report problems rather than throw', () => {
  for (const key of ['register', 'supplement', 'catalog', 'research', 'sources']) bad((d) => { d[key] = null; });
  bad((d) => { d.register.gaps[0] = null; });
  bad((d) => { delete d.register.gaps[0]; });
  bad((d) => { d.register.gaps.find((g) => g.id === 'FKA-FOR-02').target = null; });
  bad((d) => { d.register.gaps.find((g) => g.id === 'FKA-FOR-02').locators = {}; });
  bad((d) => { d.supplement.entries[0].passages = [null]; });
  assert.ok(checkAuditData().length > 0);
});

test('standalone CLI works outside repository cwd and leaves frozen inputs untouched', () => {
  const paths = ['KNOWLEDGE_GAP_REGISTER.json', 'formation-evidence-supplement.json'].map((p) => path.join(root, AUDIT_DIR, p));
  const before = paths.map((p) => fs.readFileSync(p));
  const script = fileURLToPath(new URL('./audit-integrity.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [script], { cwd: os.tmpdir(), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /94 gaps, 39 formations/);
  assert.match(result.stdout, /no approval granted/);
  for (const [i, p] of paths.entries()) assert.deepEqual(fs.readFileSync(p), before[i]);
});

test('missing/malformed audit data fails the loader and CLI with nonzero exit', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-integrity-'));
  try {
    assert.equal(validateAuditData({ root: dir }).ok, false);
    const target = path.join(dir, 'scripts/research/audit-integrity.mjs');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(new URL('./audit-integrity.mjs', import.meta.url), target);
    const result = spawnSync(process.execPath, [target], { encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Audit data unreadable/);
    fs.mkdirSync(path.join(dir, AUDIT_DIR), { recursive: true });
    fs.writeFileSync(path.join(dir, AUDIT_DIR, 'KNOWLEDGE_GAP_REGISTER.json'), '{');
    assert.equal(validateAuditData({ root: dir }).ok, false);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});


test('coherent replacement by an already decided formation cannot preserve the historical 39 set', () => {
  bad(d => {
    const e=d.supplement.entries[0], original=d.research.entries.find(x=>x.combinationId==='combo_01');
    const old=e.combinationId;
    Object.assign(e,{combinationId:original.combinationId,combinationName:original.combinationName,ruleId:original.ruleId});
    for(const gap of d.register.gaps) {
      if(gap.target.startsWith(old+' ')) gap.target=gap.target.replace(old,original.combinationId);
      gap.locators=gap.locators.map(x=>x.replace('#'+old,'#'+original.combinationId));
    }
  }, /identity set|baselineDecision/);
});
