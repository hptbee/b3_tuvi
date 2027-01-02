#!/usr/bin/env node
/**
 * Deterministic INERT builder & verifier (`--write` / `--check`) for the
 * `S4: SUP-XIANGSHENG` `AUTHORITY_V2.scope-002` duplicate-contract deadlock.
 *
 * Strictly DRAFT_PENDING_OWNER_DECISION_INERT / WITHHELD:
 * - Never mutates `docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json`,
 *   `SUPCTX.adoption.v2.json`, or frozen Wave 5-9 manifests.
 * - Never activates unadopted contracts or fabricates Owner approval.
 * - Writes LF-only UTF-8 files with canonical self-digest (`packageSha256`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { activeDecisions } from '../../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import {
  V2_GENESIS_SHA256,
  V2_SCOPE_EXTENSIONS,
} from '../../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js';
import { DK } from '../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../../../../../backend/src/knowledge/stars/starContent.js';
import {
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../../../../scripts/check-doc-links.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../../../../..');
export const S4_REL_DIR = 'docs/planning/adoption/pending/MDC-SUPCTX-S4';
export const S4_SPEC_PATH = `${S4_REL_DIR}/supctx-s4-deadlock-resolution.spec.v1.json`;
export const S4_MEMO_PATH = `${S4_REL_DIR}/DECISION_MEMO.md`;

const SCOPE_002_REL_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json';
const SUPCTX_ADOPTION_V2_REL_PATH = 'docs/planning/adoption/v2/SUPCTX.adoption.v2.json';
const SUPCTX_CONTRACT_REL_PATH =
  'docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md';
const SUPCTX_SPEC_REL_PATH =
  'docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json';
const AUTHORITY_V2_JS_REL_PATH = 'backend/src/knowledge/semantics/domainContracts/authorityV2.js';
const V3_INPUTS_JS_REL_PATH = 'backend/src/knowledge/v3Release/v3Inputs.js';
const ROADMAP_REL_PATH =
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/supporting-150-corrected-roadmap.v1.json';

const EXPECTED_SUPCTX_CONTRACT_SHA256 =
  'bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c';
const EXPECTED_SUPCTX_SPEC_SHA256 =
  '7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4';

// Preserve the exact Phase 13B historical spec/memo (b35aca445). The
// subsequent domain-governance PR adds a bounded delegated history callback to
// authorityV2.js outside BOTH audited anchors. Admit that exact whole-file
// successor only; no generic authority file hash or anchor normalization.
const S4_HISTORICAL_SPEC_SHA256 = 'fa00443048f1653412c8f2939abf419501e1f1beb0feffb819d17a809b720305';
const S4_HISTORICAL_MEMO_SHA256 = 'ccdd347739eaf33b10760e1c8648ed9dfe82dbf1385a9a219aba7e4c24d238c3';
const S4_HISTORICAL_AUTHORITY_SHA256 = '2be27f87866140ca06ec7c4696f4901744fa1df171f79f129b7383016eb6f946';
const S4_DOMAIN_HISTORY_CALLBACK_SUCCESSOR_SHA256 = 'ccd3e147e21c8247f1b94218ec1b7ae2b10326776de48cca42a0b6a3b63f1568';

const lfNormalize = (text) => String(text).replace(/\r\n/g, '\n');

export function sha256Lf(text) {
  return crypto.createHash('sha256').update(lfNormalize(text), 'utf8').digest('hex');
}

function readLfText(repoRoot, relPath) {
  return lfNormalize(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
}

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function findLineRange(text, needleStart, needleEnd) {
  const lines = lfNormalize(text).split('\n');
  const startIdx = lines.findIndex((line) => line.includes(needleStart));
  assertCondition(startIdx !== -1, `Could not find line anchor: ${needleStart}`);
  let endIdx = -1;
  for (let i = startIdx; i < lines.length; i += 1) {
    if (lines[i].includes(needleEnd)) {
      endIdx = i;
      break;
    }
  }
  assertCondition(endIdx !== -1, `Could not find closing line anchor: ${needleEnd}`);
  const sliceText = lines.slice(startIdx, endIdx + 1).join('\n');
  return {
    startLine: startIdx + 1,
    endLine: endIdx + 1,
    snippetLfSha256: sha256Lf(sliceText),
  };
}

function collectPreparedBatchFiles(repoRoot) {
  const roots = [
    { group: 'WAVE5_BATCHES', relDir: 'docs/engineering/release-preparation/supporting-wave5-batches' },
    { group: 'ANTI3_Q_BATCHES', relDir: 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches' },
    { group: 'THIRTY_CAMPAIGN', relDir: 'docs/engineering/release-preparation/supporting-thirty-campaign/batches' },
  ];
  const batchFiles = [];
  for (const r of roots) {
    const absRoot = path.join(repoRoot, r.relDir);
    if (!fs.existsSync(absRoot)) continue;
    const entries = fs.readdirSync(absRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      const candidatePath = path.join(absRoot, ent.name, 'batch.v1.json');
      if (fs.existsSync(candidatePath)) {
        batchFiles.push({
          group: r.group,
          batchDir: ent.name,
          relPath: `${r.relDir}/${ent.name}/batch.v1.json`,
        });
      }
    }
  }
  return batchFiles;
}

function referencesSupXiangSheng(value) {
  const serialized = JSON.stringify(value);
  return (
    serialized.includes('SUP-XIANGSHENG') ||
    serialized.includes('supctx_xiangsheng') ||
    serialized.includes('MDC-SUPCTX/1#SUP-XIANGSHENG')
  );
}

export function buildSupCtxS4Spec(repoRoot = DEFAULT_REPO_ROOT) {
  const scope002Raw = readLfText(repoRoot, SCOPE_002_REL_PATH);
  const scope002LfSha256 = sha256Lf(scope002Raw);
  const scope002 = JSON.parse(scope002Raw);
  assertCondition(
    scope002.extendsGenesisSha256 === V2_GENESIS_SHA256,
    `AUTHORITY_V2.scope-002 genesis mismatch: ${scope002.extendsGenesisSha256}`,
  );
  assertCondition(
    Array.isArray(scope002.contracts) &&
      scope002.contracts.length === 1 &&
      scope002.contracts[0].contractId === 'MDC-SUPCTX/1',
    'Expected AUTHORITY_V2.scope-002.json to declare exactly MDC-SUPCTX/1',
  );
  assertCondition(
    JSON.stringify(scope002.contracts[0].decisions) === JSON.stringify(['SUP-EX1', 'SUP-ZONE', 'SUP-SOLO']),
    `Unexpected scope-002 decisions: ${JSON.stringify(scope002.contracts[0].decisions)}`,
  );

  const pinnedScope002 = V2_SCOPE_EXTENSIONS.find((ext) => ext.path === SCOPE_002_REL_PATH);
  assertCondition(Boolean(pinnedScope002), 'Missing scope-002 entry in authorityV2.js V2_SCOPE_EXTENSIONS');
  assertCondition(
    pinnedScope002.sha256 === scope002LfSha256,
    `scope-002 sha256 drift between file (${scope002LfSha256}) and authorityV2.js (${pinnedScope002.sha256})`,
  );

  const supctxAdoptionRaw = readLfText(repoRoot, SUPCTX_ADOPTION_V2_REL_PATH);
  const supctxAdoptionLfSha256 = sha256Lf(supctxAdoptionRaw);
  const supctxAdoption = JSON.parse(supctxAdoptionRaw);

  const contractText = readLfText(repoRoot, SUPCTX_CONTRACT_REL_PATH);
  const contractLfSha256 = sha256Lf(contractText);
  assertCondition(
    contractLfSha256 === EXPECTED_SUPCTX_CONTRACT_SHA256,
    `SUPCTX contract SHA mismatch: ${contractLfSha256}`,
  );

  const draftSpecText = readLfText(repoRoot, SUPCTX_SPEC_REL_PATH);
  const draftSpecLfSha256 = sha256Lf(draftSpecText);
  assertCondition(
    draftSpecLfSha256 === EXPECTED_SUPCTX_SPEC_SHA256,
    `SUPCTX draft spec SHA mismatch: ${draftSpecLfSha256}`,
  );
  const draftSpec = JSON.parse(draftSpecText);
  const s4Statement = draftSpec.decisions?.[0]?.statements?.find((st) => st.decision === 'SUP-XIANGSHENG');
  assertCondition(Boolean(s4Statement), 'Missing S4 SUP-XIANGSHENG statement in supporting-context-decisions.v1.draft.json');

  const authorityV2JsText = readLfText(repoRoot, AUTHORITY_V2_JS_REL_PATH);
  const authorityV2JsLfSha256 = sha256Lf(authorityV2JsText);
  const parseScopeAnchor = findLineRange(
    authorityV2JsText,
    'export function parseV2ScopeExtension(',
    'prior.has(s.contractId)',
  );
  const resolverAnchor = findLineRange(
    authorityV2JsText,
    'export function resolveDomainContractAuthorityV2(',
    'v2AdoptionPathFor(c.id)',
  );

  const v3InputsJsText = readLfText(repoRoot, V3_INPUTS_JS_REL_PATH);
  const v3InputsJsLfSha256 = sha256Lf(v3InputsJsText);
  const v3ScopeCheckAnchor = findLineRange(
    v3InputsJsText,
    'export const V3_V2_SCOPE_EXTENSIONS',
    'out.some(s=>s.contractId===c.contractId)',
  );

  const roadmapLfSha256 = sha256Lf(readLfText(repoRoot, ROADMAP_REL_PATH));

  const liveCap = loadPublishedDomainAuthority(repoRoot);
  assertCondition(Boolean(liveCap), 'Failed to load published AUTHORITY_V2 capability');
  const activeV2 = activeDecisions(liveCap);
  assertCondition(activeV2.has(DK.SUP_EX1), 'Expected SUP-EX1 active on AUTHORITY_V2');
  assertCondition(activeV2.has(DK.SUP_ZONE), 'Expected SUP-ZONE active on AUTHORITY_V2');
  assertCondition(activeV2.has(DK.SUP_SOLO), 'Expected SUP-SOLO active on AUTHORITY_V2');
  assertCondition(!activeV2.has('MDC-SUPCTX/1#SUP-XIANGSHENG'), 'Expected legacy MDC-SUPCTX/1#SUP-XIANGSHENG INACTIVE on AUTHORITY_V2');
  assertCondition(activeV2.has(DK.SUP_XIANGSHENG), 'Expected Option-A MDC-SUPCTX-S4/1#SUP-XIANGSHENG active on AUTHORITY_V2 (Scope-005)');

  const batchFiles = collectPreparedBatchFiles(repoRoot);
  const affectedBatchHeaders = [];
  const affectedUnits = [];

  for (const bf of batchFiles) {
    const raw = readLfText(repoRoot, bf.relPath);
    const pkg = JSON.parse(raw);
    const headerHasKey =
      (Array.isArray(pkg.requiredDecisionKeys) && pkg.requiredDecisionKeys.includes(DK.SUP_XIANGSHENG)) ||
      (Array.isArray(pkg.requiredDecisions) && pkg.requiredDecisions.includes(DK.SUP_XIANGSHENG));
    if (headerHasKey) {
      affectedBatchHeaders.push({
        batchGroup: bf.group,
        batchId: pkg.batchId ?? bf.batchDir,
        batchFile: bf.relPath,
        requiredDecisionKeys: pkg.requiredDecisionKeys ?? [],
      });
    }
    for (const c of pkg.candidates || []) {
      if (referencesSupXiangSheng(c)) {
        const sp = c.sourceProvenance || {};
        affectedUnits.push({
          batchGroup: bf.group,
          batchId: pkg.batchId ?? bf.batchDir,
          batchFile: bf.relPath,
          unitId: c.unitId,
          starId: c.starId,
          palace: c.palace,
          cell: c.cell,
          publication: c.publication ?? pkg.publication ?? 'WITHHELD',
          registrationStatus: c.registrationStatus ?? 'NOT_REGISTERED',
          sourcePath: sp.path ?? sp.filePath ?? null,
          line: sp.line ?? null,
          clause: sp.clause ?? null,
          requiredDecisionsInP2Unit: c.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? c.p2Unit?.requiredDecisions ?? [],
          extraBlockedOperands: c.conditionsAndExceptions?.extraBlockedOperands ?? [],
        });
      }
    }
  }

  assertCondition(
    affectedUnits.length >= 3,
    `Expected at least 3 units referencing SUP-XIANGSHENG across batch-f/batch-i, found ${affectedUnits.length}`,
  );

  const body = {
    schema: 'b3.mdc-supctx-s4-deadlock-resolution-spec/1',
    decisionId: 'OD-SUPCTX-S4-01',
    targetDecisionKey: DK.SUP_XIANGSHENG,
    status: 'DRAFT_PENDING_OWNER_DECISION_INERT',
    liveAuthoritySnapshot: {
      authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      genesisSha256: V2_GENESIS_SHA256,
      supEx1Active: activeV2.has(DK.SUP_EX1),
      supZoneActive: activeV2.has(DK.SUP_ZONE),
      supSoloActive: activeV2.has(DK.SUP_SOLO),
      supXiangShengActive: activeV2.has(DK.SUP_XIANGSHENG),
    },
    governance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      registeredInV3Release: false,
      interpretationAllowed: false,
      runtimeAuthoritySimulated: false,
      note: 'Documents architectural deadlock and resolution options for S4 (SUP-XIANGSHENG). Grants zero adoption, release, or runtime change.',
    },
    deadlockRootCause: {
      summary:
        'AUTHORITY_V2.scope-002.json (authorized by OD-SUPCTX-W7-01) already claimed contractId "MDC-SUPCTX/1" with decisions ["SUP-EX1", "SUP-ZONE", "SUP-SOLO"] and deferred S4 (SUP-XIANGSHENG). Both runtime parseV2ScopeExtension() and build-time V3_V2_SCOPE_EXTENSIONS reject any subsequent scope extension declaring an already-seen contractId, and resolveDomainContractAuthorityV2() binds a single immutable adoption record path per contractId (docs/planning/adoption/v2/SUPCTX.adoption.v2.json). Consequently, S4 cannot be activated incrementally under MDC-SUPCTX/1 without either a dedicated versioned contractId (Option A) or an explicit Owner-authorized loader amendment (Option B).',
      pinnedArtifacts: {
        scope002: {
          path: SCOPE_002_REL_PATH,
          fileLfSha256: scope002LfSha256,
          ownerDecisionId: scope002.ownerInstruction?.decisionId ?? null,
          declaredContractId: scope002.contracts[0].contractId,
          declaredDecisions: scope002.contracts[0].decisions,
        },
        supctxAdoptionV2: {
          path: SUPCTX_ADOPTION_V2_REL_PATH,
          fileLfSha256: supctxAdoptionLfSha256,
          statementsAdopted: supctxAdoption.statementsAdopted ?? null,
        },
        supctxContractDoc: {
          path: SUPCTX_CONTRACT_REL_PATH,
          fileLfSha256: contractLfSha256,
        },
        supctxDraftSpec: {
          path: SUPCTX_SPEC_REL_PATH,
          fileLfSha256: draftSpecLfSha256,
          s4Statement,
        },
        correctedRoadmap: {
          path: ROADMAP_REL_PATH,
          fileLfSha256: roadmapLfSha256,
        },
      },
      enforcingCodeAnchors: {
        authorityV2Js: {
          path: AUTHORITY_V2_JS_REL_PATH,
          fileLfSha256: authorityV2JsLfSha256,
          parseV2ScopeExtensionDuplicateReject: parseScopeAnchor,
          resolveDomainContractAuthorityV2SingleRecord: resolverAnchor,
        },
        v3InputsJs: {
          path: V3_INPUTS_JS_REL_PATH,
          fileLfSha256: v3InputsJsLfSha256,
          v3V2ScopeExtensionsDuplicateCheck: v3ScopeCheckAnchor,
        },
      },
    },
    affectedCorpusInventory: {
      totalPreparedBatchFilesScanned: batchFiles.length,
      affectedBatchHeaders,
      affectedUnitsCount: affectedUnits.length,
      affectedUnits,
      stageNote:
        'Unblocks zero Tier-1 Wave 10 clean cells (33 -> 61 -> 63) and yields 0 positive Wave 3 cells; required only in Stage 5 (63 -> 127/948) extended supporting cohorts (currently alongside extended blockers such as OD-SUPBR-EXT-01).',
    },
    resolutionOptions: [
      {
        optionId: 'OPTION_A_RECOMMENDED_NEW_CONTRACT_ID',
        title: 'Clean Append-Only Versioned Contract ID (`MDC-SUPCTX-S4/1` / `SUPCTX-S4.adoption.v2.json`)',
        recommended: true,
        preserveImmutableScope002: true,
        preserveParseV2ScopeExtensionInvariant: true,
        contractProposal: {
          proposedContractId: 'MDC-SUPCTX-S4/1',
          proposedSpecId: 'SUP-CTX-S4-DFR/1',
          proposedDecisions: ['SUP-XIANGSHENG'],
          authoritativeSourceSpecPath: SUPCTX_CONTRACT_REL_PATH,
          authoritativeSourceSpecLfSha256: contractLfSha256,
        },
        requiredEngineeringStepsIfAdopted: [
          'Register MDC-SUPCTX-S4/1 in contracts.js binding S4 of SUPPORTING_DECISION_CONTRACT_SUPCTX.md (or a dedicated narrow S4 contract wrapper referencing its immutable SHA-256).',
          'Update affected extended units (starting with P2:linh_tinh:huynh_de:1, P2:loc_ton:phu_the:1, P2:loc_ton:huynh_de:1, and batch-f header) to reference the decision key authorized by Owner.',
          'Issue a clean append-only AUTHORITY_V2 scope extension + SUPCTX-S4.adoption.v2.json record + two-PR base move without modifying scope-002 or parseV2ScopeExtension().',
        ],
      },
      {
        optionId: 'OPTION_B_LOADER_WIDENING_AMENDMENT',
        title: 'Owner-Authorized `AUTHORITY_V2` Loader Amendment (Additive Decision-Key Widening + Versioned Successor Record)',
        recommended: false,
        preserveImmutableScope002: true,
        preserveParseV2ScopeExtensionInvariant: false,
        requiredEngineeringStepsIfAdopted: [
          'Amend authorityV2.js, v3Inputs.js, and scripts/trust/authority-v2-adapter.mjs under explicit Owner architecture authorization so later scope extensions may add new decision keys (union merge) to a previously scoped contractId while disallowing removals or mutation of already-adopted decisions.',
          'Support versioned successor adoption record path (e.g., SUPCTX.r1.adoption.v2.json) pinning existing S1-S3 bytes plus newly adopted S4 while preserving original OD-SUPCTX-W7-01 audit trail.',
          'Keep MDC-SUPCTX/1#SUP-XIANGSHENG unit keys unchanged across batch-f / batch-i.',
        ],
      },
      {
        optionId: 'OPTION_C_KEEP_S4_DEFERRED_INERT',
        title: 'Keep S4 (`SUP-XIANGSHENG`) Deferred & Strictly INERT',
        recommended: false,
        preserveImmutableScope002: true,
        preserveParseV2ScopeExtensionInvariant: true,
        requiredEngineeringStepsIfAdopted: [
          'No code or authority changes; dependent extended units (P2:linh_tinh:huynh_de:1, P2:loc_ton:phu_the:1, P2:loc_ton:huynh_de:1) remain UNRESOLVED / WITHHELD whenever evaluated.',
        ],
      },
    ],
  };

  return {
    ...body,
    packageSha256: sha256Lf(canonicalJson(body)),
  };
}

export function serializeDeterministicJson(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

export function writeSupCtxS4Spec(repoRoot = DEFAULT_REPO_ROOT) {
  const spec = buildSupCtxS4Spec(repoRoot);
  const absPath = path.join(repoRoot, S4_SPEC_PATH);
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  const serialized = serializeDeterministicJson(spec);
  assertCondition(sha256Lf(serialized) === S4_HISTORICAL_SPEC_SHA256, 'Historical S4 spec is immutable; a new version requires separate review.');
  fs.writeFileSync(absPath, serialized, 'utf8');
  return {
    path: S4_SPEC_PATH,
    lfSha256: sha256Lf(serialized),
    packageSha256: spec.packageSha256,
    affectedBatchHeaders: spec.affectedCorpusInventory.affectedBatchHeaders.length,
    affectedUnits: spec.affectedCorpusInventory.affectedUnitsCount,
  };
}

function normalizeSpecForLiveDrift(specBody) {
  const copy = structuredClone(specBody);
  const v3Anchor = copy?.deadlockRootCause?.enforcingCodeAnchors?.v3InputsJs;
  if (v3Anchor && typeof v3Anchor === 'object') {
    delete v3Anchor.fileLfSha256;
    if (v3Anchor.v3V2ScopeExtensionsDuplicateCheck && typeof v3Anchor.v3V2ScopeExtensionsDuplicateCheck === 'object') {
      delete v3Anchor.v3V2ScopeExtensionsDuplicateCheck.startLine;
      delete v3Anchor.v3V2ScopeExtensionsDuplicateCheck.endLine;
    }
  }
  return copy;
}

export function verifySupCtxS4Spec(repoRoot = DEFAULT_REPO_ROOT, options = {}) {
  const errors = [];
  const checkMemo = options.checkMemo !== false;
  const expectedSpec = buildSupCtxS4Spec(repoRoot);
  const absSpec = path.join(repoRoot, S4_SPEC_PATH);

  if (!fs.existsSync(absSpec)) {
    errors.push(`Missing JSON spec: ${S4_SPEC_PATH}`);
  } else {
    const raw = fs.readFileSync(absSpec, 'utf8');
    if (raw.includes('\r')) errors.push(`${S4_SPEC_PATH} contains CR (\\r)`);
    if (!raw.endsWith('\n') || raw.endsWith('\n\n')) {
      errors.push(`${S4_SPEC_PATH} must end with single LF`);
    }
    if (sha256Lf(raw) !== S4_HISTORICAL_SPEC_SHA256) errors.push(`${S4_SPEC_PATH} immutable historical bytes mismatch`);
    const parsed = JSON.parse(raw);
    if (raw !== serializeDeterministicJson(parsed)) {
      errors.push(`${S4_SPEC_PATH} formatting mismatch (must match deterministic 2-space LF JSON)`);
    }
    const { packageSha256, ...withoutHash } = parsed;
    const { packageSha256: _expectedSha, ...expectedWithoutHash } = expectedSpec;
    const recomputedHash = sha256Lf(canonicalJson(withoutHash));
    if (packageSha256 !== recomputedHash) {
      errors.push(`${S4_SPEC_PATH} packageSha256 mismatch`);
    }
    const pinnedSnippetSha =
      parsed?.deadlockRootCause?.enforcingCodeAnchors?.v3InputsJs?.v3V2ScopeExtensionsDuplicateCheck?.snippetLfSha256;
    const liveSnippetSha =
      expectedSpec?.deadlockRootCause?.enforcingCodeAnchors?.v3InputsJs?.v3V2ScopeExtensionsDuplicateCheck?.snippetLfSha256;
    if (!pinnedSnippetSha || pinnedSnippetSha !== liveSnippetSha) {
      errors.push(`${S4_SPEC_PATH} V3_V2_SCOPE_EXTENSIONS snippetLfSha256 mismatch vs live v3Inputs.js`);
    }
    const normalizedExpected = normalizeSpecForLiveDrift(expectedWithoutHash);
    const historicalAuthority = withoutHash.deadlockRootCause?.enforcingCodeAnchors?.authorityV2Js;
    const liveAuthority = normalizedExpected.deadlockRootCause?.enforcingCodeAnchors?.authorityV2Js;
    if (historicalAuthority?.fileLfSha256 === S4_HISTORICAL_AUTHORITY_SHA256
        && liveAuthority?.fileLfSha256 === S4_DOMAIN_HISTORY_CALLBACK_SUCCESSOR_SHA256) {
      // Still compare exact anchor objects (line ranges and snippet digests)
      // in the complete semantic comparison below.
      liveAuthority.fileLfSha256 = S4_HISTORICAL_AUTHORITY_SHA256;
    }
    if (canonicalJson(normalizeSpecForLiveDrift(withoutHash)) !== canonicalJson(normalizedExpected)) {
      errors.push(`${S4_SPEC_PATH} semantic mismatch vs live repository inputs`);
    }
    if (
      parsed.status !== 'DRAFT_PENDING_OWNER_DECISION_INERT' ||
      parsed.governance?.publication !== 'WITHHELD' ||
      parsed.governance?.registeredInV3Release !== false ||
      parsed.governance?.interpretationAllowed !== false
    ) {
      errors.push(`${S4_SPEC_PATH} violated strict INERT/WITHHELD governance markers`);
    }
  }

  if (checkMemo) {
    const absMemo = path.join(repoRoot, S4_MEMO_PATH);
    if (!fs.existsSync(absMemo)) {
      errors.push(`Missing decision memo: ${S4_MEMO_PATH}`);
    } else {
      const rawMemo = fs.readFileSync(absMemo, 'utf8');
      if (sha256Lf(rawMemo) !== S4_HISTORICAL_MEMO_SHA256) errors.push(`${S4_MEMO_PATH} immutable historical bytes mismatch`);
      if (rawMemo.includes('\r')) errors.push(`${S4_MEMO_PATH} contains CR (\\r)`);
      if (!rawMemo.endsWith('\n') || rawMemo.endsWith('\n\n')) {
        errors.push(`${S4_MEMO_PATH} must end with single LF`);
      }
      const brokenLinks = checkMarkdownFile(absMemo, repoRoot);
      if (brokenLinks.length > 0) {
        errors.push(`${S4_MEMO_PATH} has broken markdown links: ${JSON.stringify(brokenLinks)}`);
      }
    }
  }

  return Object.freeze({
    ok: errors.length === 0,
    errors: Object.freeze(errors),
    summary: Object.freeze({
      specPath: S4_SPEC_PATH,
      memoChecked: checkMemo,
      packageSha256: expectedSpec.packageSha256,
      affectedBatchHeaders: expectedSpec.affectedCorpusInventory.affectedBatchHeaders.length,
      affectedUnits: expectedSpec.affectedCorpusInventory.affectedUnitsCount,
      supXiangShengActiveOnMain: expectedSpec.liveAuthoritySnapshot.supXiangShengActive,
    }),
  });
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const mode = process.argv.includes('--write') ? 'write' : 'check';
  const checkMemo = !process.argv.includes('--skip-memo-check');
  if (mode === 'write') {
    const written = writeSupCtxS4Spec(DEFAULT_REPO_ROOT);
    console.log('WROTE MDC-SUPCTX-S4 deadlock spec:', JSON.stringify(written, null, 2));
  } else {
    const res = verifySupCtxS4Spec(DEFAULT_REPO_ROOT, { checkMemo });
    if (!res.ok) {
      console.error('FAIL S4 build-and-verify:', JSON.stringify(res.errors, null, 2));
      process.exit(1);
    }
    console.log('OK S4 build-and-verify:', JSON.stringify(res.summary));
  }
}
