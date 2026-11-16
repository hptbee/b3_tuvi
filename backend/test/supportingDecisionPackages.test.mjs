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

test('pending MDC-SUPCTX/1 and MDC-SUPBR/1 decision packages match contracts.js pins and remain INERT', () => {
  const cap = loadPublishedDomainAuthority(root);
  const active = activeDecisions(cap);
  for (const k of [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG, DK.SUP_BR]) {
    assert.equal(active.has(k), false, `must stay inert: ${k}`);
  }

  for (const [contractId, draftPath, adoptionPath, scopePath] of [
    [
      'MDC-SUPCTX/1',
      'docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.ai-delegated.draft.json',
      'docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.adoption.v2.staged.json',
      'docs/planning/adoption/pending/MDC-SUPCTX/AUTHORITY_V2.scope-supctx.staged.json',
    ],
    [
      'MDC-SUPBR/1',
      'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.ai-delegated.draft.json',
      'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json',
      'docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json',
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
    assert.ok(stagedAdopt.ownerStatement.url.includes('<OWNER_COMMENT_URL'));

    const stagedScope = JSON.parse(readFileSync(path.join(root, scopePath), 'utf8'));
    assert.equal(stagedScope.schema, 'b3.domain-authority-v2-scope-extension/1');
    assert.ok(stagedScope.ownerInstruction.url.includes('<OWNER_COMMENT_URL'));
  }
});
