#!/usr/bin/env node
/**
 * Deterministic builder & verifier (`--write` / `--check`) for the 4 PR #1074
 * Trine-Disclosure Remediation Package (V3-QA-348..351 / REVISIONS-46 staged candidate):
 *   - P2:thai_duong:huynh_de:1 (hard)
 *   - P2:thai_duong:tu_tuc:1 (hard)
 *   - P2:thai_duong:tat_ach:2 (newOffender)
 *   - P2:thai_am:phu_the:1 (hard)
 *
 * Strictly INERT / WITHHELD / AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW:
 *   - Zero mutations to v3-release.v1.json, v3Revisions.js, ai-release-ledger.json,
 *     ai-reviews/, qa-findings/, or v3TrineDisclosureBaseline.json.
 *   - Zero fabricated b3.v3-qa-finding/1 or b3.ai-review-report/1 approvals.
 *   - Re-derives every staged candidate digest via recordOf(...), checks Rule G,
 *     rightsWordingIn, validPublicEditorial, validPublicContent, and proves
 *     in-memory that trineDisclosureFindings drops from 4 failures to 0 hard / 0 newOffenders.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import { readV3Inputs, V3_LIBRARY, V3_PATHS, readV3Text } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  V3_LIBRARY_ID,
  digestOf,
  recordOf,
  rightsWordingIn,
  validPublicContent,
  validPublicEditorial,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'trine-disclosure-pr1074-remediation.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const BASELINE_PATH = path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json');
const ADVERSE = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const HARD_DECISION = /^MDC-P2SETS\/1#P2-(KIAN|SISHA|SHA)$/;
const OPPOSITE = /đối cung|xung chiếu|cung đối diện/iu;
const TRINE = /tam hợp|tam phương/iu;
const NOT_EVALUATED = /không (?:được |tự động )?(?:xét|đánh giá|tính)|chưa (?:được )?(?:xét|đánh giá|tính)|không loại trừ|không thuộc điều kiện|nằm ngoài phạm vi/iu;

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const nodes = (n) => (
  !n || typeof n !== 'object'
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)]
);
const sentences = (s) => (typeof s === 'string' ? s.split(/(?<=[.;:!?])\s+/u) : []);

function trineDisclosureOf(record) {
  const d = record.definition;
  if (!/^P2:/.test(d?.unitId ?? '')) return null;
  const palace = d.anchors?.functionPalaceId;
  const all = nodes([d.condition, d.exclusion]);
  if (!all.some((n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId))) return null;
  const subjectStar = d.unitId.split(':')[1] ?? '';
  const exclAdverse = nodes([d.exclusion]).some(
    (n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId),
  );
  const condOtherAdverse = nodes([d.condition]).some(
    (n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId) && n.starId !== subjectStar,
  );
  if (ADVERSE.has(subjectStar) && !exclAdverse && !condOtherAdverse) return null;
  if (all.some((n) => n.op === 'tam_phuong_tu_chinh' && (n.starIds ?? []).some((s) => ADVERSE.has(s)))) return null;
  const text = [record.publicContent?.exclusionVi, record.publicContent?.conditionVi].flatMap(sentences);
  return {
    unitId: d.unitId,
    hard: (record.editorialDefinition?.servedUnder?.decisions ?? []).some((k) => HARD_DECISION.test(k)),
    opposite: text.some((s) => OPPOSITE.test(s)),
    trine: text.some((s) => TRINE.test(s) && NOT_EVALUATED.test(s)),
  };
}

function trineDisclosureFindings(records, baselineIds) {
  const base = new Set(baselineIds);
  const hard = [];
  const offenders = [];
  for (const r of records) {
    const v = trineDisclosureOf(r);
    if (!v || (v.opposite && v.trine)) continue;
    (v.hard ? hard : offenders).push(v.unitId);
  }
  return {
    hard: hard.sort(),
    offenders: offenders.sort(),
    newOffenders: offenders.filter((u) => !base.has(u)).sort(),
  };
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanForbiddenKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assert.equal(FORBIDDEN_EVALUATIVE_KEYS.has(k), false, `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

function assertLfAndPathHygiene(filePath) {
  const raw = fs.readFileSync(filePath);
  const rel = path.relative(REPO_ROOT, filePath).replaceAll('\\', '/');
  assert.equal(raw.includes(0x0d), false, `CRLF found in ${rel}`);
  assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${rel}`);
  const txt = raw.toString('utf8');
  assert.equal(
    /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/.test(txt),
    false,
    `Local path leak detected in ${rel}`,
  );
}

const REMEDIATION_SPECS = Object.freeze([
  {
    unitId: 'P2:thai_duong:huynh_de:1',
    proposedQaFindingId: 'V3-QA-348',
    defectKind: 'HARD_FAILURE_MISSING_TRINE_DISCLOSURE',
    appendSentenceVi:
      'Khi sáu sát tinh này chỉ nằm ở hai cung tam hợp với cung Huynh Đệ (ngoài bản cung và cung đối diện), ứng dụng không tự động đánh giá hay loại trừ lời luận trên phần tam hợp.',
    rationale:
      'V3-QA-348 text-only post_release_correction (staged): disclose tam hợp non-evaluation for six-malefic presence rule at huynh_de without altering AST condition/exclusion or servedUnder.',
  },
  {
    unitId: 'P2:thai_duong:tu_tuc:1',
    proposedQaFindingId: 'V3-QA-349',
    defectKind: 'HARD_FAILURE_MISSING_TRINE_DISCLOSURE',
    appendSentenceVi:
      'Khi sáu sát tinh này chỉ nằm ở hai cung tam hợp với cung Tử Tức (ngoài bản cung và cung đối diện), ứng dụng không tự động đánh giá hay loại trừ lời luận trên phần tam hợp.',
    rationale:
      'V3-QA-349 text-only post_release_correction (staged): disclose tam hợp non-evaluation for six-malefic presence rule at tu_tuc without altering AST condition/exclusion or servedUnder.',
  },
  {
    unitId: 'P2:thai_duong:tat_ach:2',
    proposedQaFindingId: 'V3-QA-350',
    defectKind: 'NEW_OFFENDER_MISSING_OPPOSITE_AND_TRINE_DISCLOSURE',
    appendSentenceVi:
      'Khi Kình Dương hoặc Đà La (cũng như các phụ tinh nêu trên) chỉ nằm ở cung đối diện hoặc ở hai cung tam hợp với cung Tật Ách (ngoài bản cung), ứng dụng không tự động xét hay đánh giá trên cung đối diện và phần tam hợp.',
    rationale:
      'V3-QA-350 text-only post_release_correction (staged): disclose both opposite-palace (Phụ Mẫu) and tam hợp non-evaluation for co-located Kình/Đà and auxiliary star guards at tat_ach without altering AST condition/exclusion or servedUnder.',
  },
  {
    unitId: 'P2:thai_am:phu_the:1',
    proposedQaFindingId: 'V3-QA-351',
    defectKind: 'HARD_FAILURE_MISSING_TRINE_DISCLOSURE',
    appendSentenceVi:
      'Khi sáu sát tinh trên (cũng như Đại Hao, Tiểu Hao hay Hóa Kỵ) chỉ nằm ở hai cung tam hợp với cung Phu Thê (ngoài bản cung và cung đối diện), ứng dụng không tự động đánh giá hay loại trừ lời luận trên phần tam hợp.',
    rationale:
      'V3-QA-351 text-only post_release_correction (staged): disclose tam hợp non-evaluation for six-malefic / Hao / Hóa Kỵ rule at phu_the without altering AST condition/exclusion or servedUnder.',
  },
]);

export function buildTrineRemediationPackage() {
  const inputs = readV3Inputs(V3_LIBRARY, `${REPO_ROOT}/`);
  assert.equal(inputs.revisionProblem, null, `Unexpected V3 revisionProblem: ${inputs.revisionProblem}`);
  const packet = JSON.parse(inputs.packet);
  const byUnitId = new Map(packet.records.map((r) => [r.definition.unitId, r]));
  const byStarId = new Map(packet.records.map((r) => [r.starId, r]));

  const artifact = JSON.parse(readV3Text(REPO_ROOT, V3_PATHS.artifact));
  const ledger = JSON.parse(readV3Text(REPO_ROOT, V3_PATHS.aiLedger));
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const currentCandidates = artifact.candidates.map((c) => byStarId.get(c.candidateId));

  const currentFindings = trineDisclosureFindings(currentCandidates, baseline.unitIds);
  assert.deepEqual(currentFindings, {
    hard: ['P2:thai_am:phu_the:1', 'P2:thai_duong:huynh_de:1', 'P2:thai_duong:tu_tuc:1'],
    offenders: ['P2:cu_mon:tu_tuc:1', 'P2:thai_duong:tat_ach:2'],
    newOffenders: ['P2:thai_duong:tat_ach:2'],
  });

  const ledgerByStar = new Map((ledger.entries ?? []).map((r) => [r.starId, r]));
  const stagedUnits = [];
  const stagedRevisions = [];
  const simulatedByStarId = new Map(byStarId);

  for (const spec of REMEDIATION_SPECS) {
    const rec = byUnitId.get(spec.unitId);
    assert.ok(rec, `Missing packet record for ${spec.unitId}`);
    const ledgerRec = ledgerByStar.get(rec.starId);
    const latestDecision = ledgerRec?.aiVerification?.at(-1) ?? null;
    assert.equal(latestDecision?.decision, 'approved', `${spec.unitId} must currently have an approved ledger decision`);
    assert.equal(latestDecision?.reviewedDigest, rec.contentDigest, `${spec.unitId} reviewedDigest must equal current contentDigest`);

    const nextEditorial = structuredClone(rec.editorialDefinition.editorial);
    nextEditorial.exclusionVi = `${nextEditorial.exclusionVi} ${spec.appendSentenceVi}`;

    assert.equal(validPublicEditorial(nextEditorial), true, `validPublicEditorial failed for ${spec.unitId}`);
    for (const txt of [
      ...(nextEditorial.paragraphs ?? []),
      nextEditorial.conditionVi,
      nextEditorial.exclusionVi,
      nextEditorial.cautionVi,
      nextEditorial.detailVi,
      nextEditorial.relationNoticeVi,
      nextEditorial.attributionVi,
      nextEditorial.sourceDisclosureVi,
    ]) {
      assert.deepEqual(personalPredictionHits(txt), [], `Rule G personalPredictionHits non-empty for ${spec.unitId}`);
    }

    const nextSentenceMap = rec.editorialDefinition.sentenceMap.map((m) => (
      m.field === 'exclusionVi'
        ? { ...m, sha256: digestOf(nextEditorial.exclusionVi) }
        : { ...m, sourceIds: [...m.sourceIds] }
    ));

    const nextRevisionNumber = (rec.editorialDefinition.revision?.revision ?? 0) + 1;
    const motivatedBy = {
      kind: 'post_release_correction',
      findingId: spec.proposedQaFindingId,
    };

    const nextRecord = recordOf(rec.definition, {
      candidateVersion: `${rec.editorialDefinition.candidateVersion}+r${nextRevisionNumber}`,
      editorial: nextEditorial,
      sentenceMap: nextSentenceMap,
      revision: {
        revision: nextRevisionNumber,
        baseDigest: rec.contentDigest,
        motivatedBy,
        rationale: spec.rationale,
      },
      ...(rec.editorialDefinition.servedUnder ? { servedUnder: rec.editorialDefinition.servedUnder } : {}),
    });

    assert.equal(validPublicContent(nextRecord.publicContent, spec.unitId), true, `validPublicContent failed for ${spec.unitId}`);
    assert.equal(rightsWordingIn(nextRecord.publicContent), false, `rightsWordingIn detected for ${spec.unitId}`);
    assert.equal(nextRecord.sourceRevision, rec.sourceRevision, `sourceRevision drifted for ${spec.unitId}`);
    assert.notEqual(nextRecord.contentDigest, rec.contentDigest, `contentDigest must advance for ${spec.unitId}`);

    const trineVerdict = trineDisclosureOf(nextRecord);
    assert.ok(trineVerdict && trineVerdict.opposite && trineVerdict.trine, `Staged fix failed trine check for ${spec.unitId}`);

    simulatedByStarId.set(rec.starId, nextRecord);

    stagedRevisions.push({
      starId: rec.starId,
      baseDigest: rec.contentDigest,
      revision: nextRevisionNumber,
      motivatedBy,
      editorial: nextEditorial,
      sentenceMap: nextSentenceMap,
      rationale: spec.rationale,
    });

    stagedUnits.push({
      unitId: spec.unitId,
      starId: rec.starId,
      defectKind: spec.defectKind,
      proposedQaFindingId: spec.proposedQaFindingId,
      proposedQaReportPath: `docs/knowledge/releases/v3-interpretation-units/qa-findings/${rec.starId}-${rec.contentDigest.slice(0, 12)}-qa1.json`,
      currentRevision: rec.editorialDefinition.revision?.revision ?? 0,
      nextRevision: nextRevisionNumber,
      predecessorDigest: rec.contentDigest,
      predecessorApproval: {
        decision: latestDecision.decision,
        profileId: latestDecision.profileId,
        model: latestDecision.model,
        reviewedAt: latestDecision.reviewedAt,
        reviewedDigest: latestDecision.reviewedDigest,
        reportPath: latestDecision.reportPath,
      },
      candidateContentDigest: nextRecord.contentDigest,
      candidateEditorialVersion: nextRecord.editorialVersion,
      sourceRevision: rec.sourceRevision,
      servedUnderDecisions: [...(rec.editorialDefinition.servedUnder?.decisions ?? [])],
      appendedSentenceVi: spec.appendSentenceVi,
      proposedExclusionVi: nextEditorial.exclusionVi,
      proposedExclusionSha256: digestOf(nextEditorial.exclusionVi),
      proposedAiReviewReportPath: `docs/knowledge/releases/v3-interpretation-units/ai-reviews/${rec.starId}-${nextRecord.contentDigest.slice(0, 12)}.json`,
    });
  }

  const simulatedCandidates = artifact.candidates.map((c) => simulatedByStarId.get(c.candidateId));
  const simulatedFindings = trineDisclosureFindings(simulatedCandidates, baseline.unitIds);
  assert.deepEqual(simulatedFindings, {
    hard: [],
    offenders: ['P2:cu_mon:tu_tuc:1'],
    newOffenders: [],
  });

  const stagedRevisions46Payload = {
    schema: 'b3.v3-editorial-revisions/1',
    libraryId: V3_LIBRARY_ID,
    policy: RELEASE_POLICY,
    revisions: stagedRevisions,
  };

  const body = {
    schema: 'b3.trine-disclosure-pr1074-remediation/1',
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    publicExposure: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
    editorialReviewStatus: 'AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW',
    definiteFutureEventPredictionsAllowed: false,
    scoring: 'NONE',
    netting: false,
    governance: {
      policyId: RELEASE_POLICY,
      rubricVersion: 'b3-ai-editorial-rubric/1',
      requiredQaModel: 'gemini-4-carbon-high',
      requiredEditorialProfileId: 'carbon-high-editorial',
      requiredEditorialModel: 'gemini-4-carbon-high',
      delegationBasis: 'OD-REV-DEFAULT-AGY-01',
      postReleaseBasis: 'AI-QA-POST-RELEASE-01',
      postReleaseMotivationKind: 'post_release_correction',
      targetRevisionFile: 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-46.json',
      targetQaFindingIds: REMEDIATION_SPECS.map((s) => s.proposedQaFindingId),
      zeroFabricatedReviewsVerified: true,
      zeroCommittedReleaseMutationVerified: true,
    },
    currentLiveBaseline: {
      totalCandidates: artifact.candidates.length,
      releasedCount: artifact.candidates.filter((c) => c.publication === 'released').length,
      withheldCount: artifact.candidates.filter((c) => c.publication !== 'released').length,
      trineDisclosureFindings: currentFindings,
    },
    simulatedPostRemediation: {
      trineDisclosureFindings: simulatedFindings,
      remainingGrandfatheredBaselineCount: baseline.unitIds.length,
    },
    stagedRevisions46Payload,
    units: stagedUnits,
  };

  scanForbiddenKeys(body);
  const packageSha256 = sha256Lf(canonicalJson(body));
  return { ...body, packageSha256 };
}

export function verifyTrineRemediationPackage() {
  assertLfAndPathHygiene(__filename);
  assertLfAndPathHygiene(PACKAGE_JSON_PATH);
  assertLfAndPathHygiene(README_PATH);

  const brokenLinks = checkMarkdownFile(README_PATH, REPO_ROOT);
  assert.deepEqual(brokenLinks, [], `Broken markdown links in README.md: ${JSON.stringify(brokenLinks)}`);

  const onDisk = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  const { packageSha256: recordedSha, ...withoutSha } = onDisk;
  assert.equal(typeof recordedSha, 'string');
  assert.equal(recordedSha, sha256Lf(canonicalJson(withoutSha)), 'packageSha256 mismatch');

  const recomputed = buildTrineRemediationPackage();
  assert.deepEqual(onDisk, recomputed, 'Staged remediation package drifted from recomputed output');

  const readmeText = fs.readFileSync(README_PATH, 'utf8');
  assert.equal(readmeText.includes(recordedSha), true, 'README.md must pin exact packageSha256');

  // Verify zero staged REVISIONS-46 or V3-QA-348..351 fabrication in live tree
  assert.equal(
    fs.existsSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-46.json')),
    false,
    'REVISIONS-46.json must not be pre-committed without genuine V3-QA-348..351 reports',
  );
  for (const unit of onDisk.units) {
    assert.equal(fs.existsSync(path.join(REPO_ROOT, unit.proposedQaReportPath)), false, `Must not fabricate ${unit.proposedQaReportPath}`);
    assert.equal(fs.existsSync(path.join(REPO_ROOT, unit.proposedAiReviewReportPath)), false, `Must not fabricate ${unit.proposedAiReviewReportPath}`);
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    unitsCount: onDisk.units.length,
    currentHardCount: onDisk.currentLiveBaseline.trineDisclosureFindings.hard.length,
    currentNewOffendersCount: onDisk.currentLiveBaseline.trineDisclosureFindings.newOffenders.length,
    simulatedHardCount: onDisk.simulatedPostRemediation.trineDisclosureFindings.hard.length,
    simulatedNewOffendersCount: onDisk.simulatedPostRemediation.trineDisclosureFindings.newOffenders.length,
    editorialReviewStatus: onDisk.editorialReviewStatus,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = new Set(process.argv.slice(2));
  if (args.has('--write')) {
    const pkg = buildTrineRemediationPackage();
    fs.writeFileSync(PACKAGE_JSON_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify({ written: path.relative(REPO_ROOT, PACKAGE_JSON_PATH), packageSha256: pkg.packageSha256, units: pkg.units.length }, null, 2));
  } else {
    console.log(JSON.stringify(verifyTrineRemediationPackage(), null, 2));
  }
}
