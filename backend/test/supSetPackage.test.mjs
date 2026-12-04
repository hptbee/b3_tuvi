import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { contractById } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { SUPSET_JI_WIDER_ARM_UNRESOLVED, SUPSET_SHA_WIDER_ARM_UNRESOLVED } from '../src/knowledge/semantics/domainContracts/supSet.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('MDC-SUPSET/1 decision package is complete, INERT, enforces self-exclusion, and covers J2:783 loc_ton:dien_trach', () => {
  const draft = readJson('docs/planning/adoption/pending/MDC-SUPSET/SUPSET.ai-delegated.draft.json');
  const staged = readJson('docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset.staged.json');

  assert.equal(draft.status, 'DRAFT_PENDING_LEAD_SELECTION');
  assert.equal(draft.contractId, 'MDC-SUPSET/1');
  assert.deepEqual(draft.decisionKeys, [
    'MDC-SUPSET/1#SUP-JI',
    'MDC-SUPSET/1#SUP-SISHA',
    'MDC-SUPSET/1#SUP-SHA',
  ]);
  assert.equal(draft.selfExclusionRule, 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH');
  assert.deepEqual(draft.jiXingDisclosedUnresolvedWiderArm, ['loc_ton', 'tu_vi', 'thien_phu', 'thai_duong', 'thai_am']);
  assert.deepEqual(draft.jiXingDisclosedUnresolvedWiderArm, SUPSET_JI_WIDER_ARM_UNRESOLVED);
  assert.deepEqual(draft.shaWiderArmUnresolved, ['that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']);
  assert.deepEqual(draft.shaWiderArmUnresolved, SUPSET_SHA_WIDER_ARM_UNRESOLVED);
  assert.ok(draft.hardExclusions.includes('HOST_STAR_SELF_MATCH'));
  assert.ok(draft.coveredCells.includes('loc_ton:dien_trach'));
  assert.equal(draft.coveredCells.length, 17);

  assert.equal(staged.status, 'INERT_STAGED_NOT_ADOPTED');
  assert.equal(staged.contractId, 'MDC-SUPSET/1');
  assert.equal(contractById('MDC-SUPSET/1')?.status, 'AI_DECISION_PENDING_OWNER_ADOPTION', 'MDC-SUPSET/1 stays pending owner adoption in contracts.js');

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  for (const key of draft.decisionKeys) {
    assert.equal(liveActive.has(key), true, `${key} active under OD-SUP-TIER1-01 PR 2 base move`);
  }
});
