import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateChartInput } from '../src/engine/chartInput.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { V2_SCOPE_EXTENSIONS } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import {
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
  buildQ1CostarSpec,
  Q1_MEMO_PATH,
  Q1_SPEC_PATH,
  verifyQ1CostarSpec,
} from '../../docs/planning/adoption/pending/Q1-COSTAR-MAJOR-TAIL/build-and-verify.mjs';
import {
  buildSupCtxS4Spec,
  S4_MEMO_PATH,
  S4_SPEC_PATH,
  verifySupCtxS4Spec,
} from '../../docs/planning/adoption/pending/MDC-SUPCTX-S4/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (text) => String(text).replace(/\r\n/g, '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

test('Q1 COSTAR_MAJOR_AND_TAIL_SCOPE spec & memo verify deterministically, LF-only, and strictly INERT', () => {
  const res = verifyQ1CostarSpec(ROOT);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  assert.deepEqual(res.errors, []);

  for (const relPath of [Q1_SPEC_PATH, Q1_MEMO_PATH]) {
    const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must use LF line endings`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${relPath} must end with single LF`);
  }

  const spec = JSON.parse(fs.readFileSync(path.join(ROOT, Q1_SPEC_PATH), 'utf8'));
  const { packageSha256, ...body } = spec;
  assert.equal(sha256Lf(canonicalJson(body)), packageSha256);
  assert.equal(spec.status, 'DRAFT_PENDING_OWNER_DECISION_INERT');
  assert.equal(spec.governance.publication, 'WITHHELD');
  assert.equal(spec.governance.registeredInV3Release, false);
  assert.equal(spec.governance.interpretationAllowed, false);
  assert.equal(spec.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(spec.governance.rights, 'UNRESOLVED');
});

test('Q1 empirical ENGINE_CAST witnesses prove all 6 entryHeadMajor + dia_khong + dia_kiep cells reachable at Ti/Hoi (6 pure vs 6 compound)', () => {
  const spec = buildQ1CostarSpec(ROOT);
  assert.equal(spec.structuralSplitSummary.pureKongJieSubgroupQ1a.unitCount, 6);
  assert.equal(spec.structuralSplitSummary.compoundSixMaleficsSubgroupQ1b.unitCount, 6);
  assert.equal(spec.clauseAndWitnessAudits.length, 6);

  for (const audit of spec.clauseAndWitnessAudits) {
    const emp = audit.empiricalEntryHeadWitness.chart;
    const valid = validateChartInput(emp.input);
    assert.equal(valid.ok, true, `Invalid input for ${audit.palace}`);
    const cast = normalizedChartCastOf(emp.input);
    assert.ok(cast?.chart?.palaces, `Cast failed for ${audit.palace}`);
    const palaceObj = cast.chart.palaces.find((p) => p.functionId === audit.palace);
    assert.ok(palaceObj, `Palace ${audit.palace} missing`);
    assert.equal([6, 12].includes(palaceObj.branchId), true, `${audit.palace} expected at Ti(6) or Hoi(12)`);

    const starIds = palaceObj.stars.map((s) => s.starId).filter(Boolean);
    assert.equal(starIds.includes('dia_khong'), true, `${audit.palace} missing dia_khong`);
    assert.equal(starIds.includes('dia_kiep'), true, `${audit.palace} missing dia_kiep`);
    assert.equal(
      starIds.includes(audit.tailClassification.entryHeadMajorStarId),
      true,
      `${audit.palace} missing entryHeadMajor ${audit.tailClassification.entryHeadMajorStarId}`,
    );
    assert.deepEqual(emp.sishaInHost, []);
  }
});

test('MDC-SUPCTX-S4 deadlock spec & memo verify deterministically, preserve AUTHORITY_V2 parity, and keep legacy MDC-SUPCTX/1#SUP-XIANGSHENG INACTIVE', () => {
  const res = verifySupCtxS4Spec(ROOT);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  assert.deepEqual(res.errors, []);

  for (const relPath of [S4_SPEC_PATH, S4_MEMO_PATH]) {
    const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must use LF line endings`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${relPath} must end with single LF`);
  }

  const spec = buildSupCtxS4Spec(ROOT);
  const committedSpec = JSON.parse(fs.readFileSync(path.join(ROOT, S4_SPEC_PATH), 'utf8'));
  const { packageSha256, ...committedBody } = committedSpec;
  assert.equal(sha256Lf(canonicalJson(committedBody)), packageSha256);
  assert.equal(
    spec.deadlockRootCause.enforcingCodeAnchors.v3InputsJs.v3V2ScopeExtensionsDuplicateCheck.snippetLfSha256,
    committedSpec.deadlockRootCause.enforcingCodeAnchors.v3InputsJs.v3V2ScopeExtensionsDuplicateCheck.snippetLfSha256,
  );
  assert.equal(spec.status, 'DRAFT_PENDING_OWNER_DECISION_INERT');
  assert.equal(spec.governance.publication, 'WITHHELD');
  assert.equal(spec.governance.registeredInV3Release, false);
  assert.equal(spec.governance.interpretationAllowed, false);

  const scope002Pin = V2_SCOPE_EXTENSIONS.find((e) => e.path === 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json');
  assert.ok(scope002Pin, 'Expected scope-002 entry in V2_SCOPE_EXTENSIONS');
  const scope002FileSha = sha256Lf(
    fs.readFileSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json'), 'utf8'),
  );
  assert.equal(scope002FileSha, scope002Pin.sha256);
  assert.equal(spec.deadlockRootCause.pinnedArtifacts.scope002.fileLfSha256, scope002Pin.sha256);

  const liveCap = loadPublishedDomainAuthority(ROOT);
  const activeV2 = activeDecisions(liveCap);
  assert.equal(activeV2.has(DK.SUP_EX1), true);
  assert.equal(activeV2.has(DK.SUP_ZONE), true);
  assert.equal(activeV2.has(DK.SUP_SOLO), true);
  assert.equal(activeV2.has('MDC-SUPCTX/1#SUP-XIANGSHENG'), false);
  assert.equal(activeV2.has(DK.SUP_XIANGSHENG), true);
  assert.equal(spec.liveAuthoritySnapshot.authorityV2Base, V3_DOMAIN_AUTHORITY_V2_BASE);

  const discoveredIds = new Set(spec.affectedCorpusInventory.affectedUnits.map((u) => u.unitId));
  assert.equal(spec.affectedCorpusInventory.affectedUnitsCount >= 3, true);
  assert.equal(discoveredIds.has('P2:linh_tinh:huynh_de:1'), true);
  assert.equal(discoveredIds.has('P2:loc_ton:phu_the:1'), true);
  assert.equal(discoveredIds.has('P2:loc_ton:huynh_de:1'), true);
});
