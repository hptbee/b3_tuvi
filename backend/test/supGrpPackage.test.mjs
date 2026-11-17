import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('MDC-SUPGRP/1 decision package is complete, INERT, and hard-excludes DZ1485 & OD-SUP-KV-01', () => {
  const draft = readJson('docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.ai-delegated.draft.json');
  const staged = readJson('docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp.staged.json');

  assert.equal(draft.status, 'DRAFT_PENDING_LEAD_SELECTION');
  assert.equal(draft.contractId, 'MDC-SUPGRP/1');
  assert.equal(draft.decisionKey, 'MDC-SUPGRP/1#SUP-GRP');
  assert.ok(draft.hardExclusions.includes('DZ1485_SHIBA_FEIXING_SYSTEM'));
  assert.ok(draft.hardExclusions.includes('OD_SUP_KV_01_POINT_2_KHOI_VIET'));
  assert.deepEqual(draft.standaloneUnlockCells, [
    'thien_khoc:menh',
    'thien_khoc:phu_mau',
    'thien_hu:menh',
    'thien_hu:phu_mau',
  ]);

  assert.equal(staged.status, 'INERT_STAGED_NOT_ADOPTED');
  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  assert.equal(liveActive.has('MDC-SUPGRP/1#SUP-GRP'), false);
});
