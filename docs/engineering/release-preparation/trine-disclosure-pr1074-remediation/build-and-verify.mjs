#!/usr/bin/env node
/**
 * Deterministic builder & verifier (`--write` / `--check`) for the activated
 * PR #1074 Trine-Disclosure Remediation Package:
 *   - V3-QA-348..351 (`b3.v3-qa-finding/1` verified by independent Carbon High QA)
 *   - REVISIONS-46 (`+r1` for all 4 units; 3 approved, `P2:thai_am:phu_the:1` Round-1 genuinely rejected)
 *   - REVISIONS-47 (`+r2` on `P2:thai_am:phu_the:1`, approved by fresh independent `carbon-high-editorial`)
 *   - Activated live in `v3-release.v1.json` (`1,236/1,247` released; `trineDisclosureFindings`: 0 hard / 0 newOffenders)
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import { readV3Inputs, V3_LIBRARY, V3_PATHS, readV3Text } from '../../../../backend/scripts/buildV3Release.mjs';
import { RECORDED_V3_QA_FINDINGS, qaFindingProblem } from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';
import {
  V3_LIBRARY_ID,
  digestOf,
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
const REVISIONS_46_REL = 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-46.json';
const REVISIONS_47_REL = 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-47.json';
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
    qaFindingId: 'V3-QA-348',
    defectKind: 'HARD_FAILURE_MISSING_TRINE_DISCLOSURE',
    expectedRevisionNumber: 1,
    revisionsApplied: ['REVISIONS-46.json'],
  },
  {
    unitId: 'P2:thai_duong:tu_tuc:1',
    qaFindingId: 'V3-QA-349',
    defectKind: 'HARD_FAILURE_MISSING_TRINE_DISCLOSURE',
    expectedRevisionNumber: 1,
    revisionsApplied: ['REVISIONS-46.json'],
  },
  {
    unitId: 'P2:thai_duong:tat_ach:2',
    qaFindingId: 'V3-QA-350',
    defectKind: 'NEW_OFFENDER_MISSING_OPPOSITE_AND_TRINE_DISCLOSURE',
    expectedRevisionNumber: 1,
    revisionsApplied: ['REVISIONS-46.json'],
  },
  {
    unitId: 'P2:thai_am:phu_the:1',
    qaFindingId: 'V3-QA-351',
    defectKind: 'HARD_FAILURE_MISSING_TRINE_DISCLOSURE',
    expectedRevisionNumber: 2,
    revisionsApplied: ['REVISIONS-46.json', 'REVISIONS-47.json'],
    expectedRound1RejectedDigest: 'b600cacbfdf2985e821509426333d99c2f08345605e447cf375a9be0f82199f6',
  },
]);

export function buildTrineRemediationPackage() {
  const inputs = readV3Inputs(V3_LIBRARY, `${REPO_ROOT}/`);
  assert.equal(inputs.revisionProblem, null, `Unexpected V3 revisionProblem: ${inputs.revisionProblem}`);
  const packet = JSON.parse(inputs.packet);
  const byUnitId = new Map(packet.records.map((r) => [r.definition.unitId, r]));
  const byStarId = new Map(packet.records.map((r) => [r.starId, r]));

  const rev46Text = readV3Text(REPO_ROOT, REVISIONS_46_REL);
  const rev47Text = readV3Text(REPO_ROOT, REVISIONS_47_REL);
  const rev46 = JSON.parse(rev46Text);
  const rev47 = JSON.parse(rev47Text);

  const artifactText = readV3Text(REPO_ROOT, V3_PATHS.artifact);
  const artifact = JSON.parse(artifactText);
  const artifactById = new Map(artifact.candidates.map((c) => [c.candidateId, c]));
  const ledger = JSON.parse(readV3Text(REPO_ROOT, V3_PATHS.aiLedger));
  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const currentCandidates = artifact.candidates.map((c) => byStarId.get(c.candidateId));

  const currentFindings = trineDisclosureFindings(currentCandidates, baseline.unitIds);
  assert.deepEqual(currentFindings, {
    hard: [],
    offenders: ['P2:cu_mon:tu_tuc:1'],
    newOffenders: [],
  });

  const ledgerByStar = new Map((ledger.entries ?? []).map((r) => [r.starId, r]));
  const activatedUnits = [];

  for (const spec of REMEDIATION_SPECS) {
    const rec = byUnitId.get(spec.unitId);
    assert.ok(rec, `Missing packet record for ${spec.unitId}`);
    assert.equal(rec.editorialDefinition.revision?.revision, spec.expectedRevisionNumber, `Unexpected revision on ${spec.unitId}`);

    const r46Entry = rev46.revisions.find((r) => r.starId === rec.starId);
    assert.ok(r46Entry, `Missing REVISIONS-46 entry for ${spec.unitId}`);
    assert.deepEqual(r46Entry.motivatedBy, { kind: 'post_release_correction', findingId: spec.qaFindingId });

    const qaReg = RECORDED_V3_QA_FINDINGS[spec.qaFindingId];
    assert.ok(qaReg, `Unregistered QA finding ${spec.qaFindingId}`);
    assert.equal(qaReg.starId, rec.starId);
    assert.equal(qaReg.reviewedDigest, r46Entry.baseDigest);
    const qaText = readV3Text(REPO_ROOT, qaReg.reportPath);
    assert.equal(qaFindingProblem(spec.qaFindingId, { [qaReg.reportPath]: qaText }), null, `QA finding invalid for ${spec.qaFindingId}`);

    const ledgerRec = ledgerByStar.get(rec.starId);
    assert.ok(ledgerRec, `Missing AI ledger entry for ${spec.unitId}`);
    const latestDecision = ledgerRec.aiVerification?.at(-1) ?? null;
    assert.equal(latestDecision?.decision, 'approved', `${spec.unitId} must currently hold an approved ledger decision`);
    assert.equal(latestDecision?.profileId, 'carbon-high-editorial', `${spec.unitId} must be reviewed by carbon-high-editorial`);
    assert.equal(latestDecision?.model, 'gemini-4-carbon-high', `${spec.unitId} must use gemini-4-carbon-high`);
    assert.equal(latestDecision?.reviewedDigest, rec.contentDigest, `${spec.unitId} reviewedDigest must equal live contentDigest`);
    const approvedReportText = readV3Text(REPO_ROOT, latestDecision.reportPath);
    assert.equal(sha256Lf(approvedReportText), latestDecision.reportSha256, `${spec.unitId} reportSha256 mismatch`);

    let r1RejectionReportPath = null;
    if (spec.expectedRound1RejectedDigest) {
      const r47Entry = rev47.revisions.find((r) => r.starId === rec.starId);
      assert.ok(r47Entry, `Missing REVISIONS-47 entry for ${spec.unitId}`);
      assert.equal(r47Entry.baseDigest, spec.expectedRound1RejectedDigest);
      const r1Decision = ledgerRec.aiVerification.find(
        (d) => d.reviewedDigest === spec.expectedRound1RejectedDigest && d.decision === 'rejected',
      );
      assert.ok(r1Decision, `${spec.unitId} must retain genuine Round-1 rejection record for ${spec.expectedRound1RejectedDigest}`);
      assert.equal(r47Entry.motivatedBy, r1Decision.reportPath);
      r1RejectionReportPath = r1Decision.reportPath;
      const r1ReportText = readV3Text(REPO_ROOT, r1Decision.reportPath);
      assert.equal(sha256Lf(r1ReportText), r1Decision.reportSha256, `Round-1 rejection reportSha256 mismatch for ${spec.unitId}`);
    }

    const artCand = artifactById.get(rec.starId);
    assert.equal(artCand?.publication, 'released', `${spec.unitId} must be released in v3-release.v1.json`);
    assert.equal(artCand?.contentDigest, rec.contentDigest, `${spec.unitId} artifact contentDigest mismatch`);

    const ed = rec.editorialDefinition.editorial;
    assert.equal(validPublicEditorial(ed), true, `validPublicEditorial failed for ${spec.unitId}`);
    for (const txt of [
      ...(ed.paragraphs ?? []),
      ed.conditionVi,
      ed.exclusionVi,
      ed.cautionVi,
      ed.detailVi,
      ed.relationNoticeVi,
      ed.attributionVi,
      ed.sourceDisclosureVi,
    ]) {
      assert.deepEqual(personalPredictionHits(txt), [], `Rule G hit on ${spec.unitId}`);
    }
    assert.equal(validPublicContent(rec.publicContent, spec.unitId), true, `validPublicContent failed for ${spec.unitId}`);
    assert.equal(rightsWordingIn(rec.publicContent), false, `rightsWordingIn detected for ${spec.unitId}`);

    const trineVerdict = trineDisclosureOf(rec);
    assert.ok(trineVerdict && trineVerdict.opposite && trineVerdict.trine, `Live trineDisclosureOf failed for ${spec.unitId}`);

    activatedUnits.push({
      unitId: spec.unitId,
      starId: rec.starId,
      defectKind: spec.defectKind,
      qaFindingId: spec.qaFindingId,
      qaReportPath: qaReg.reportPath,
      qaReportSha256: qaReg.reportSha256,
      originalPredecessorDigest: r46Entry.baseDigest,
      revisionsApplied: spec.revisionsApplied,
      r1RejectedDigest: spec.expectedRound1RejectedDigest ?? null,
      r1RejectionReportPath,
      releasedRevision: rec.editorialDefinition.revision.revision,
      releasedContentDigest: rec.contentDigest,
      releasedEditorialVersion: rec.editorialVersion,
      sourceRevision: rec.sourceRevision,
      servedUnderDecisions: [...(rec.editorialDefinition.servedUnder?.decisions ?? [])],
      exclusionSha256: digestOf(ed.exclusionVi),
      latestApproval: {
        decision: latestDecision.decision,
        profileId: latestDecision.profileId,
        model: latestDecision.model,
        reviewedAt: latestDecision.reviewedAt,
        reviewedDigest: latestDecision.reviewedDigest,
        reportPath: latestDecision.reportPath,
        reportSha256: latestDecision.reportSha256,
      },
      publication: artCand.publication,
    });
  }

  const body = {
    schema: 'b3.trine-disclosure-pr1074-remediation/1',
    status: 'REMEDIATED_VIA_REVISIONS_46_47',
    publication: 'AUDIT_EVIDENCE_ONLY',
    editorialRelease: 'VERIFIED_IN_CANONICAL_V3_ARTIFACT',
    registeredInV3Release: true,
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
    decisionOutcome: 'APPROVED',
    editorialReviewStatus: 'APPROVED_BY_CARBON_HIGH_EDITORIAL',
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
      revisionsApplied: [
        { path: REVISIONS_46_REL, sha256: sha256Lf(rev46Text) },
        { path: REVISIONS_47_REL, sha256: sha256Lf(rev47Text) },
      ],
      recordedQaFindingIds: REMEDIATION_SPECS.map((s) => s.qaFindingId),
      zeroFabricatedReviewsVerified: true,
    },
    liveV3ArtifactLfSha256: sha256Lf(artifactText),
    liveBaselineAfterRemediation: {
      totalCandidates: artifact.candidates.length,
      releasedCount: artifact.candidates.filter((c) => c.publication === 'released').length,
      withheldCount: artifact.candidates.filter((c) => c.publication !== 'released').length,
      trineDisclosureFindings: currentFindings,
      remainingGrandfatheredBaselineCount: baseline.unitIds.length,
    },
    units: activatedUnits,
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
  assert.deepEqual(onDisk, recomputed, 'Remediation package drifted from live REVISIONS-46..47 release state');

  const readmeText = fs.readFileSync(README_PATH, 'utf8');
  assert.equal(readmeText.includes(recordedSha), true, 'README.md must pin exact packageSha256');

  for (const rev of onDisk.governance.revisionsApplied) {
    assert.equal(fs.existsSync(path.join(REPO_ROOT, rev.path)), true, `Missing ${rev.path}`);
  }
  for (const unit of onDisk.units) {
    assert.equal(fs.existsSync(path.join(REPO_ROOT, unit.qaReportPath)), true, `Missing ${unit.qaReportPath}`);
    assert.equal(fs.existsSync(path.join(REPO_ROOT, unit.latestApproval.reportPath)), true, `Missing ${unit.latestApproval.reportPath}`);
    if (unit.r1RejectionReportPath) {
      assert.equal(fs.existsSync(path.join(REPO_ROOT, unit.r1RejectionReportPath)), true, `Missing ${unit.r1RejectionReportPath}`);
    }
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    unitsCount: onDisk.units.length,
    currentHardCount: onDisk.liveBaselineAfterRemediation.trineDisclosureFindings.hard.length,
    currentNewOffendersCount: onDisk.liveBaselineAfterRemediation.trineDisclosureFindings.newOffenders.length,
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
