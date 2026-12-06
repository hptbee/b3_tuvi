// Prepare inert correction payloads and private review inputs. Never writes to release paths.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveV3Release, readV3Inputs, readV3Text, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import { digestOf, EDITORIAL_FIELDS, equal, recordOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {
  qaFindingProblem, qaFindingReportPath, qaFindingsFor, RECORDED_V3_QA_FINDINGS, V3_POST_RELEASE_KIND, V3_REVISIONS_SCHEMA,
} from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';
import { aiReportPath, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { buildV3Bundle, checkAncestors, writeBundle } from '../../../../scripts/release/prepare-ai-review.mjs';
import { sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { j2_604NoticeProblem, sectionNoticeProblem } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { verifyWave24Editorial75Remediation } from '../editorial-wave24-75-baseline-remediation/verify.mjs';

import { matchesStagedCorrection } from './editorial-resume.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const RELEASES = 'docs/knowledge/releases/v3-interpretation-units';
const OUTPUT = '.b3/ai-review/major-star-editorial';
const serialize = (value) => JSON.stringify(value, null, 2) + '\n';
const read = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const preparation = 'docs/engineering/release-preparation';
const wave24 = read(preparation + '/editorial-wave24-75-baseline-remediation/wave24-editorial-75-baseline-remediation.v1.json');
const wave25 = read(preparation + '/editorial-wave25-75-cohorts-plan/revisions34-38-allocation-plan.v1.json');
const [command = '--check', ...args] = process.argv.slice(2);
const resume = args.includes('--resume') || command === '--bundles';
const selected = args.find((arg) => arg.startsWith('--cohort='));
const positional = args.filter((arg) => arg !== '--resume' && arg !== selected);
const [firstFindingArg] = positional;
const firstFinding = firstFindingArg === undefined ? null : Number(firstFindingArg);

assert.ok(['--check', '--write', '--bundles'].includes(command)
  && new Set(args).size === args.length && positional.length <= 1
  && (!selected || (resume && /^--cohort=A[1-5]$/u.test(selected)))
  && (command !== '--bundles' || firstFindingArg === undefined),
'Use --check or --write [first Anti 1-assigned QA number] [--resume] [--cohort=A1..A5], or --bundles [--cohort=A1..A5]');
assert.ok(firstFindingArg === undefined || (/^[1-9][0-9]*$/u.test(firstFindingArg) && Number.isSafeInteger(firstFinding + 75)), 'Expected a positive QA number');
const lastFinding = Math.max(0, ...Object.keys(RECORDED_V3_QA_FINDINGS).map((id) => Number(id.slice('V3-QA-'.length))));
assert.ok(resume || firstFinding === null || firstFinding > lastFinding, 'Assigned finding numbers must follow the live QA registry');
if (!resume) verifyWave24Editorial75Remediation();
const { packageSha256: wave24Digest, ...remediation } = wave24;
assert.equal(digestOf(remediation), wave24Digest, 'Wave 24 remediation package digest mismatch');
const { packageSha256, ...allocationPlan } = wave25;
assert.equal(digestOf(allocationPlan), packageSha256, 'Wave 25 allocation package digest mismatch');
if (command === '--bundles') {
  const dirty = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(dirty, '', 'Use the clean Anti 1 integration checkout for canonical bundle generation');
}
const inputs = readV3Inputs(V3_LIBRARY, ROOT);
assert.ok(!inputs.revisionProblem, inputs.revisionProblem);
const packet = JSON.parse(inputs.packet);
const asMap = (items, key) => new Map(items.map((item) => [item[key], item]));
const authored = asMap(wave24.workstreamA02ToA07Cohorts.records, 'unitId');
const live = asMap(packet.records, 'starId');
const artifactPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const artifact = asMap(read(artifactPath).candidates, 'candidateId');
const evaluated = resume ? asMap(deriveV3Release(inputs).artifact.candidates, 'candidateId') : null;
const revisionPaths = readdirSync(join(ROOT, RELEASES, 'revisions')).filter((name) => /^REVISIONS-[0-9]+\.json$/u.test(name));
const files = new Map();
const add = (name, value) => {
  assert.ok(!files.has(name), 'Duplicate output ' + name);
  const bytes = serialize(value);
  files.set(name, bytes);
  return { file: name, sha256: sha256Hex(bytes) };
};
let offset = 0;
let blocked = 0;
let prepared = 0;
let trineOnly = 0;
let dual = 0;
const stagedUnits = [];
const cohorts = wave25.cohorts.filter(({ cohortId }) => !selected || cohortId === 'COHORT_' + selected.slice(9)).map((cohort) => {
  assert.match(cohort.cohortId, /^COHORT_A[1-5]$/u);
  const revisions = [];
  const units = cohort.units.map((planned) => {
    const { unitId, starId } = planned;
    assert.match(starId, /^v3u-[A-Za-z0-9_-]+$/u);
    const base = live.get(starId);
    const published = artifact.get(starId);
    const staged = authored.get(unitId).stagedCandidate;
    const preview = staged.stagedRevisionPreview;
    const registered = resume ? qaFindingsFor(starId, planned.predecessorContentDigest) : [];
    const findingId = registered[0] ?? (firstFinding === null ? planned.allocatedQaFindingId : 'V3-QA-' + String(firstFinding + offset).padStart(2, '0'));
    const assignedNumber = firstFinding === null ? null : firstFinding + offset;
    offset++;
    if (planned.isA07DualDisclosure) dual++;
    else trineOnly++;

    if (resume && base?.contentDigest !== preview.baseDigest) {
      // Cự Môn remains outside this campaign until both its source and QA lineage are fixed.
      if (base && unitId !== 'P2:cu_mon:tu_tuc:1' && matchesStagedCorrection(base, planned, staged)
        && digestOf(base.publicContent) === planned.candidatePublicContentSha256
        && registered.includes(base.editorialDefinition.revision.motivatedBy.findingId)) {
        const currentEvaluation = evaluated.get(starId);
        const released = published?.publication === 'released' && published.contentDigest === base.contentDigest
          && currentEvaluation?.publication === 'released' && currentEvaluation.contentDigest === base.contentDigest;
        const status = released ? 'COMPLETED' : 'STAGED_FOR_EDITORIAL';
        const result = { unitId, starId, status, baseDigest: preview.baseDigest, proposedDigest: base.contentDigest,
          findingId: base.editorialDefinition.revision.motivatedBy.findingId };
        if (!released) stagedUnits.push({ ...result, record: base });
        return result;
      }
      blocked++;
      return { unitId, starId, status: 'BLOCKED', blockers: ['PREDECESSOR_DRIFT_REQUIRES_RECONCILIATION'] };
    }
    if (resume && (published?.publication !== 'released' || published.contentDigest !== base.contentDigest)) {
      blocked++;
      return { unitId, starId, status: 'BLOCKED', blockers: ['CURRENT_RELEASE_PREDECESSOR_UNVERIFIED'] };
    }
    assert.equal(published.publication, 'released', unitId);
    assert.equal(base.contentDigest, published.contentDigest, unitId);
    assert.equal(base.contentDigest, preview.baseDigest, unitId);
    const { editorial, sentenceMap } = staged;
    const changedFields = EDITORIAL_FIELDS.filter((field) => !equal(base.editorialDefinition.editorial[field], editorial[field]));
    assert.deepEqual(changedFields, ['exclusionVi'], unitId);

    const motivatedBy = { kind: V3_POST_RELEASE_KIND, findingId };
    const revision = {
      starId, baseDigest: base.contentDigest, revision: preview.revision, motivatedBy, editorial, sentenceMap, rationale: preview.rationale,
    };

    // The live revision loader carries prior source additions forward. Do not add them a second time in the patch.
    const inheritedSourceRefs = base.editorialDefinition.revision?.addedSourceRefs ?? [];
    const successor = recordOf(base.definition, {
      candidateVersion: base.editorialDefinition.candidateVersion + '+r' + revision.revision,
      editorial, sentenceMap,
      revision: {
        revision: revision.revision, baseDigest: revision.baseDigest, motivatedBy, rationale: revision.rationale,
        ...(inheritedSourceRefs.length ? { addedSourceRefs: inheritedSourceRefs } : {}),
      },
      ...(base.editorialDefinition.servedUnder ? { servedUnder: base.editorialDefinition.servedUnder } : {}),
    });
    assert.equal(successor.sourceRevision, base.sourceRevision, unitId);
    assert.equal(digestOf(successor.publicContent), planned.candidatePublicContentSha256, unitId);
    if (findingId === planned.allocatedQaFindingId) {
      assert.equal(successor.contentDigest, planned.allocatedCandidateContentDigest, unitId);
      assert.equal(successor.editorialVersion, planned.allocatedCandidateEditorialVersion, unitId);
    }

    const qaReportPath = qaFindingReportPath(starId, base.contentDigest);
    const registeredFinding = registered.length === 1 ? RECORDED_V3_QA_FINDINGS[findingId] : null;
    const registeredReport = registeredFinding && registeredFinding.reportPath === qaReportPath
      && !qaFindingProblem(findingId, { [qaReportPath]: readV3Text(ROOT, qaReportPath) });
    const blockers = [
      sectionNoticeProblem(successor.publicContent),
      j2_604NoticeProblem(successor),
      resume && unitId === 'P2:cu_mon:tu_tuc:1' && 'CURATED_SOURCE_AND_QA_REBIND_REQUIRED',
      registered.length > 0 && !registeredReport && 'QA_FINDING_UNVERIFIED',
      assignedNumber !== null && assignedNumber <= lastFinding && !registeredReport && 'QA_NUMBER_BELOW_LIVE_HIGH_WATER_MARK',
      Object.hasOwn(RECORDED_V3_QA_FINDINGS, findingId) && !registeredFinding && 'QA_FINDING_ID_OCCUPIED',
      existsSync(join(ROOT, qaReportPath)) && !registeredReport && 'QA_REPORT_PATH_OCCUPIED',
    ].filter(Boolean);
    const identity = {
      unitId, starId, findingId, qaReportPath, baseDigest: base.contentDigest, sourceRevision: base.sourceRevision,
      proposedDigest: successor.contentDigest, proposedEditorialVersion: successor.editorialVersion,
      disclosure: planned.missingDisclosure, inheritedSourceIds: inheritedSourceRefs.map(({ id }) => id),
    };
    if (blockers.length > 0) {
      blocked++;
      return { ...identity, status: 'BLOCKED', blockers };
    }
    revisions.push(revision);
    prepared++;
    const qa = add(cohort.cohortId + '/qa/' + starId + '.json', {
      status: 'REVIEW_INPUT', unitId, starId, reviewedDigest: base.contentDigest, qaReportPath,
      allegedDefect: planned.missingDisclosure,
      reviewQuestion: 'Does the current disclosure clearly state how its AST handles relevant adverse stars in both trine seats (±4) and, for a dual finding, the opposite seat (+6) relative to the function palace?',
      definition: base.definition,
      editorialDefinition: base.editorialDefinition,
      publicContent: published.publicContent,
      citations: [...base.definition.lineage.sourceRefs, ...inheritedSourceRefs],
      reportSchema: 'b3.v3-qa-finding/1',
    });
    const editorialPreview = add(cohort.cohortId + '/editorial-preview/' + starId + '.json', {
      status: 'PREVIEW_AWAITING_CANONICAL_QA_AND_REVISION', unitId, ...successor,
      citations: [...base.definition.lineage.sourceRefs, ...inheritedSourceRefs],
      canonicalBundleCommand: 'node scripts/release/prepare-ai-review.mjs --library v3 --star ' + starId,
      proposedEditorialReportPath: aiReportPath(V3_LIBRARY.libraryId, starId, successor.contentDigest),
    });
    return { ...identity, status: registeredReport ? 'QA_CONFIRMED_AWAITING_REVISION' : 'AWAITING_INDEPENDENT_QA', qa, editorialPreview };
  });
  const revisionPreview = revisions.length ? add(cohort.cohortId + '/revision-proposal.json', {
    schema: V3_REVISIONS_SCHEMA, libraryId: V3_LIBRARY.libraryId, policy: RELEASE_POLICY, revisions,
  }) : null;
  return { cohort: cohort.cohortId, revisionPreview, units };
});

const manifest = add('manifest.json', {
  status: 'INERT_AWAITING_INDEPENDENT_QA_AND_EDITORIAL_REVIEW',
  findingIds: firstFinding === null ? 'HISTORICAL_PREVIEW' : 'CALLER_SUPPLIED',
  observedCanonicalRevisionFiles: revisionPaths.sort((a, b) => a.localeCompare(b, 'en', { numeric: true })),
  canonicalTargets: { revisions: RELEASES + '/revisions/', qaRegistry: 'backend/src/knowledge/v3Release/v3Revisions.js', artifact: artifactPath },
  dependencyDigests: { wave24: wave24.packageSha256, wave25: wave25.packageSha256 },
  cohorts,
});
const output = join(OUTPUT, manifest.sha256);
if (command === '--write') {
  for (const [name, content] of files) {
    const target = join(ROOT, output, name);
    const directory = dirname(target);
    checkAncestors(directory);
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    checkAncestors(directory);
    try {
      writeFileSync(target, content, { flag: 'wx', mode: 0o600 });
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const stat = lstatSync(target);
      assert.ok(stat.isFile() && !stat.isSymbolicLink() && stat.nlink === 1, 'Unsafe review output file');
      assert.equal(sha256Hex(readFileSync(target, 'utf8')), sha256Hex(content), 'Review output content mismatch');
    }
  }
}
let bundlesWritten = 0;
let bundleBlockers = 0;
if (command === '--bundles') {
  for (const { unitId, starId, record } of stagedUnits) {
    try {
      const bundle = buildV3Bundle(starId, { root: ROOT });
      assert.equal(bundle.contentDigest, record.contentDigest, unitId);
      assert.equal(bundle.sourceRevision, record.sourceRevision, unitId);
      assert.ok(equal(bundle.editorialDefinition.sentenceMap, record.editorialDefinition.sentenceMap), unitId);
      if (bundle.reviewInputReadiness === 'BLOCKED_FULL_ORIGINAL_CONTEXT') {
        bundleBlockers++;
        console.log(JSON.stringify({ unitId, status: bundle.reviewInputReadiness }));
        continue;
      }
      console.log(JSON.stringify({ unitId, bundle: writeBundle(ROOT, 'v3', starId, bundle) }));
      bundlesWritten++;
    } catch (error) {
      bundleBlockers++;
      console.error(JSON.stringify({ unitId, status: 'BUNDLE_GENERATION_FAILED', reason: error.message }));
      process.exitCode = 1;
    }
  }
}
console.log(JSON.stringify({
  mode: command, output: command === '--write' ? output.replaceAll('\\', '/') : null, manifestSha256: manifest.sha256,
  cohorts: cohorts.length, candidates: offset, trineOnly, dual, prepared, blocked, ...(resume ? { stagedForEditorial: stagedUnits.length, completed: offset - blocked - prepared - stagedUnits.length } : {}),
  ...(command === '--bundles' ? { bundlesWritten, bundleBlockers } : {}),
  inheritedJ2604: cohorts.flatMap(({ units }) => units).filter(({ inheritedSourceIds }) => inheritedSourceIds?.includes('J2-604')).length, releasedDelta: 0,
}));
