import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contractById, specOf, DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const lfSha = (rel) => createHash('sha256').update(readFileSync(path.join(root, rel), 'utf8').replaceAll('\r\n', '\n')).digest('hex');

test('MDC-SUPCTX/1 (S1-S3), Tier-1, and Scope-005 MDC-SUPCTX-S4/1#SUP-XIANGSHENG are active on live authority while legacy MDC-SUPCTX/1#SUP-XIANGSHENG remains INERT', () => {
  const cap = loadPublishedDomainAuthority(root);
  const active = activeDecisions(cap);
  for (const k of [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG, DK.SUP_BR, DK.SUP_GRP, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA]) {
    assert.equal(active.has(k), true, `expected active under V3_DOMAIN_AUTHORITY_V2_BASE: ${k}`);
  }
  for (const k of ['MDC-SUPCTX/1#SUP-XIANGSHENG']) {
    assert.equal(active.has(k), false, `must stay inert: ${k}`);
  }

  for (const [contractId, draftPath, adoptionPath, scopePath, expectedScopeSchemas] of [
    [
      'MDC-SUPCTX/1',
      'docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.ai-delegated.draft.json',
      'docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.adoption.v2.staged.json',
      'docs/planning/adoption/pending/MDC-SUPCTX/AUTHORITY_V2.scope-supctx.staged.json',
      ['b3.domain-authority-v2-scope-extension/1'],
    ],
    [
      'MDC-SUPBR/1',
      'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.ai-delegated.draft.json',
      'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json',
      'docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json',
      ['b3.domain-authority-v2-scope-extension/1'],
    ],
    [
      'MDC-SUPGRP/1',
      'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.ai-delegated.draft.json',
      'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json',
      'docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp.staged.json',
      ['b3.authority-v2-scope-staged/1'],
    ],
    [
      'MDC-SUPSET/1',
      'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.ai-delegated.draft.json',
      'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json',
      'docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset.staged.json',
      ['b3.authority-v2-scope-staged/1'],
    ],
  ]) {
    const c = contractById(contractId);
    const spec = specOf(c);
    assert.equal(lfSha(c.docPath), c.docSha256);
    assert.equal(lfSha(spec.path), spec.sha256);

    const draft = JSON.parse(readFileSync(path.join(root, draftPath), 'utf8'));
    assert.equal(draft.status, 'DRAFT_PENDING_LEAD_SELECTION');
    assert.deepEqual(draft.statementsSelected, []);
    assert.equal(draft.leadSelection, null);
    assert.equal(draft.recordedAt, null);
    assert.equal(draft.decisionRef.decisionId, c.decisionId);
    assert.equal(draft.decisionRef.spec, spec.path);
    assert.equal(draft.decisionRef.specSha256, spec.sha256);
    assert.equal(draft.decisionRef.reviewedContract, c.docPath);

    const stagedAdopt = JSON.parse(readFileSync(path.join(root, adoptionPath), 'utf8'));
    assert.equal(stagedAdopt.schema, 'b3.owner-adoption/1');
    assert.equal(stagedAdopt.decisionRef.decisionId, c.decisionId);
    assert.equal(stagedAdopt.decisionRef.specSha256, spec.sha256);
    assert.ok(stagedAdopt.ownerStatement.url.includes('<OWNER_COMMENT_URL'));

    const stagedScope = JSON.parse(readFileSync(path.join(root, scopePath), 'utf8'));
    assert.ok(expectedScopeSchemas.includes(stagedScope.schema));
    assert.ok(stagedScope.ownerInstruction.url.includes('<OWNER_COMMENT_URL'));
  }
});
