import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  activeDecisions,
  adoptionRecordProblems,
} from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  V2_GENESIS_PATH,
  parseV2Genesis,
  parseV2ScopeExtension,
} from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import {
  DK,
  contractById,
  specOf,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  evaluateSupBrLeaf,
  loadSupportingBrightnessProfile,
} from '../src/knowledge/semantics/domainContracts/supBr.js';
import {
  createSupBrHook,
  p2PendingOutcome,
} from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import {
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const lfSha = (text) => createHash('sha256').update(text.replace(/\r\n?/g, '\n'), 'utf8').digest('hex');

const GENESIS = parseV2Genesis(read(V2_GENESIS_PATH));
const PRIOR_CONTRACTS = [
  ...GENESIS.contracts.map((c) => c.contractId),
  'MDC-P2BR/1',
  'MDC-SUPCTX/1',
];

const PENDING = (keys) => ({ code: `P2_DECISION_PENDING:${keys.join(',')}`, path: '/provenance/blockers' });
const baseRow = (result, keys, extra = {}) => ({
  unitId: 'P2:da_la:menh:1',
  result,
  conventions: [],
  errors: [],
  determiningNodes: [],
  unresolved: [],
  maskedUnresolved: [],
  domainOverlay: {
    interpretationAllowed: false,
    downgradeWouldApply: true,
    wave: 5,
    encodeStatus: 'READY_PENDING_DECISION',
    authorityError: keys ? PENDING(keys) : null,
  },
  ...extra,
});
const baselineClosedRow = (keys) => ({ ...baseRow('UNRESOLVED', null), domainOverlay: undefined, errors: [PENDING(keys)] });

test('canonical staged scope-extension templates fail closed with placeholders and parse cleanly once Owner fields are filled', () => {
  for (const [relPath, expectedContracts] of [
    [
      'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json',
      ['MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1'],
    ],
    [
      'docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json',
      ['MDC-SUPBR/1'],
    ],
    [
      'docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json',
      ['MDC-SUPSET/1'],
    ],
    [
      'docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json',
      ['MDC-SUPGRP/1'],
    ],
  ]) {
    const rawText = read(relPath);
    assert.equal(rawText.includes('\r\n'), false, `${relPath} must use LF-only line endings`);
    assert.equal(
      parseV2ScopeExtension(rawText, lfSha(rawText), PRIOR_CONTRACTS),
      null,
      `${relPath} must fail closed while placeholders exist`,
    );

    const filled = JSON.parse(rawText);
    filled.ownerInstruction.decisionId = 'SYNTHETIC-OD-TEST';
    filled.ownerInstruction.url = 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1';
    filled.ownerInstruction.verbatim = 'SYNTHETIC test adoption instruction';
    const filledText = `${JSON.stringify(filled, null, 2)}\n`;
    const parsed = parseV2ScopeExtension(filledText, lfSha(filledText), PRIOR_CONTRACTS);
    assert.ok(parsed, `${relPath} must parse with parseV2ScopeExtension once Owner fields are populated`);
    assert.deepEqual(
      parsed.contracts.map((c) => c.contractId),
      expectedContracts,
    );
  }
});

test('staged SUPBR/SUPSET/SUPGRP Owner adoption templates pass adoptionRecordProblems once Owner fields are populated', () => {
  for (const [contractId, relPath] of [
    ['MDC-SUPBR/1', 'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json'],
    ['MDC-SUPSET/1', 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json'],
    ['MDC-SUPGRP/1', 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json'],
  ]) {
    const contract = contractById(contractId);
    const docText = read(contract.docPath);
    const specText = read(specOf(contract).path);
    const rawText = read(relPath);

    const unpopulated = adoptionRecordProblems(contract, rawText, {
      docText,
      specText,
      now: Date.now(),
      trusted: [lfSha(rawText)],
    });
    assert.ok(
      unpopulated.problems.some((p) => p.code === 'ADOPTION_MALFORMED'),
      `${relPath} raw template must reject malformed adoptedAt placeholder`,
    );
    assert.equal(unpopulated.decisions.length, 0);

    const urlPlaceholderOnly = JSON.parse(rawText);
    urlPlaceholderOnly.adoptedAt = '2026-11-23T00:00:00Z';
    urlPlaceholderOnly.reviewedCommit = V3_DOMAIN_AUTHORITY_V2_BASE;
    const urlPlaceholderText = `${JSON.stringify(urlPlaceholderOnly, null, 2)}\n`;
    const placeholderCheck = adoptionRecordProblems(contract, urlPlaceholderText, {
      docText,
      specText,
      now: Date.now(),
      trusted: [lfSha(urlPlaceholderText)],
    });
    assert.ok(
      placeholderCheck.problems.some((p) => p.code === 'ADOPTION_PLACEHOLDER'),
      `${relPath} must reject placeholder ownerStatement.url`,
    );
    assert.equal(placeholderCheck.decisions.length, 0);

    const filled = JSON.parse(rawText);
    filled.adoptedAt = '2026-11-23T00:00:00Z';
    filled.reviewedCommit = V3_DOMAIN_AUTHORITY_V2_BASE;
    filled.ownerStatement.url = 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1';
    const filledText = `${JSON.stringify(filled, null, 2)}\n`;

    const validated = adoptionRecordProblems(contract, filledText, {
      docText,
      specText,
      now: Date.now(),
      trusted: [lfSha(filledText)],
    });
    assert.deepEqual(validated.problems, [], `${relPath} unexpected problems: ${JSON.stringify(validated.problems)}`);
    assert.deepEqual(validated.decisions, contract.decisions.map((d) => d.id).sort());
  }
});

test('live AUTHORITY_V2 activates SUPCTX (S1-S3), Tier-1, Scope-004, and Scope-005 decision keys while keeping legacy/broad keys INACTIVE', () => {
  const cap = loadPublishedDomainAuthority(ROOT);
  const live = activeDecisions(cap);
  for (const key of [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP, DK.D2_STRUCT, DK.D4_A, DK.D5_1A, DK.D7_LN1]) {
    assert.equal(live.has(key), true, `Expected active: ${key}`);
  }
  for (const key of ['MDC-SUPCTX/1#SUP-XIANGSHENG', 'MDC-D5/1#D5-VCD']) {
    assert.equal(live.has(key), false, `Expected strictly inactive on live base: ${key}`);
  }
});

test('p2PendingOutcome enforces fail-closed DK.SUP_BR gates and createSupBrHook matches supBr.js leaf semantics', () => {
  const profile = loadSupportingBrightnessProfile();
  const brightCond = {
    op: 'and',
    items: [
      { op: 'star_present', target: 'menh', starId: 'da_la' },
      { op: 'brightness', target: 'menh', star: 'da_la', grades: ['陷地'] },
    ],
  };
  const unitJ2 = { source: 'J2', condition: brightCond, exclusion: null, statement: { clause: '陀羅在陷' } };
  const ctxOf = (active) => ({
    active: new Set(active),
    mode: 'SIMULATED_ADOPTION_TEST_ONLY',
    calendarCertainty: 'COMPUTED',
    inventory: { complete: true },
    castingProblem: () => null,
    d1Hook: null,
    natalStem: 0,
  });

  // 1. Live authority carries DK.SUP_BR; missing DK.SUP_BR negative control stays UNRESOLVED and never runs overlay
  const cap = loadPublishedDomainAuthority(ROOT);
  const activeWithoutSupBr = [...activeDecisions(cap)].filter((k) => k !== DK.SUP_BR);
  assert.equal(activeDecisions(cap).has(DK.SUP_BR), true);
  const liveOut = p2PendingOutcome(
    { unit: unitJ2, pendingDecisions: [DK.SUP_BR] },
    ctxOf(activeWithoutSupBr),
    { baseline: () => baselineClosedRow([DK.SUP_BR]), overlay: () => assert.fail('must stay closed when DK.SUP_BR is inactive') },
  );
  assert.equal(liveOut.result, 'UNRESOLVED');
  assert.deepEqual(liveOut.domainContracts.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`]);

  // 2. Unused DK.SUP_BR (no brightness leaf) is refused
  const unusedOut = p2PendingOutcome(
    { unit: { ...unitJ2, condition: { op: 'star_present', target: 'menh', starId: 'da_la' } }, pendingDecisions: [DK.SUP_BR] },
    ctxOf([DK.SUP_BR]),
    { baseline: null, overlay: () => baseRow('APPLIES', [DK.SUP_BR]) },
  );
  assert.equal(unusedOut.result, 'UNRESOLVED');
  assert.ok(unusedOut.domainContracts.reasons.includes(`P2_DECISION_NOT_USED:${DK.SUP_BR}`));

  // 3. Combining DK.P2_BR + DK.SUP_BR on the same unit is refused
  const conflictOut = p2PendingOutcome(
    { unit: unitJ2, pendingDecisions: [DK.P2_BR, DK.SUP_BR] },
    ctxOf([DK.P2_BR, DK.SUP_BR]),
    { baseline: null, overlay: () => baseRow('APPLIES', [DK.P2_BR, DK.SUP_BR]) },
  );
  assert.equal(conflictOut.result, 'UNRESOLVED');
  assert.ok(conflictOut.domainContracts.reasons.includes(`P2_DECISION_CONFLICT:${DK.P2_BR}+${DK.SUP_BR}`));

  // 4. createSupBrHook parity with evaluateSupBrLeaf (MATCH at Dần branch 3, NO_MATCH at Thìn branch 5, UNRESOLVED at Tí branch 1 / non-J2 unit)
  const hook = createSupBrHook({ unit: unitJ2, active: new Set([DK.SUP_BR]), profile });
  const envAt = (branchId, stars = [{ starId: 'da_la' }]) => ({
    normalized: { palaces: [{ functionId: 'menh', branchId, stars }] },
  });
  const leaf = brightCond.items[1];

  const matchRes = hook(leaf, 'condition', 'root.items[1]', envAt(3));
  assert.equal(matchRes.status, 'MATCH');
  assert.equal(matchRes.detail.contract, 'MDC-SUPBR/1');
  assert.equal(matchRes.detail.attribution.starId, 'da_la');

  const noMatchRes = hook(leaf, 'condition', 'root.items[1]', envAt(5));
  assert.equal(noMatchRes.status, 'NO_MATCH');
  assert.equal(noMatchRes.detail.state, 'NO_MATCH');

  const directZero = evaluateSupBrLeaf({ starId: 'da_la', branchId: 1, grades: ['陷地'], profile, active: new Set([DK.SUP_BR]), unit: unitJ2, starPresentAtTarget: true });
  const unresBranch = hook(leaf, 'condition', 'root.items[1]', envAt(1));
  assert.equal(unresBranch.status, 'UNRESOLVED');
  assert.deepEqual(unresBranch.detail.reasons, directZero.detail.reasons);

  const nonJ2Hook = createSupBrHook({ unit: { source: 'W1_NAJ' }, active: new Set([DK.SUP_BR]), profile });
  const unresUnit = nonJ2Hook(leaf, 'condition', 'root.items[1]', envAt(3));
  assert.equal(unresUnit.status, 'UNRESOLVED');
  assert.deepEqual(unresUnit.detail.reasons, ['PROFILE_NOT_BOUND']);
});
