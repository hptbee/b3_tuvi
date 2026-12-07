import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPublishedP2Palaces } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Palaces.js';
import { digestOf, tokenOf, validPublicContent } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';
import { J2_604_NOTICE, J2_604_PENDING_CORRECTION, j2_604NoticeProblem, sectionNoticeProblem } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { qaFindingReportPath, qaFindingsFor } from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';

const root = new URL('../../../../', import.meta.url);
const readRaw = (path) => readFileSync(new URL(path, root), 'utf8');
const readJson = (path) => JSON.parse(readRaw(path));
const originalUnit = 'P2:cu_mon:tu_tuc:1';
const replacementUnit = 'P2:cu_mon:tu_tuc:2';
const historicalDigest = 'bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289';
const historicalReportDigest = '86c473993a087f00fd3d6698ede2c735849b8a93d07bfe63bcebba3902f85737';
const replacementDigest = '16ef77bf19bcff4e1e88e966b0bbb96121934b2cd8578e674d261815c81e6947';
const cohort = 'tu-tuc-cm2-r2-cohort';
const mode = process.argv[2] ?? '--check';
assert.ok(['--check', '--review-input'].includes(mode) && process.argv.length <= 3, 'Use --check or --review-input');

import { validate, defectDemo } from '../../../knowledge/research/v3-p2-tu-tuc-cu-mon-successor/validate-tu-tuc-cm2.mjs';
assert.deepEqual(validate().filter((p) => p !== 'P2:cu_mon:tu_tuc:2 must not be registered by this packet'), []);
const demo = await defectDemo();
assert.equal(demo.v1, 'APPLIES');
assert.equal(demo.cm2, 'EXCLUDED');
const publishedPalaces = loadPublishedP2Palaces(fileURLToPath(root));
assert.equal(publishedPalaces.inventory.some((i) => i.unitId === replacementUnit), true);
const { derivePreparedPalaceCohort } = await import('../../../../backend/src/knowledge/v3Release/v3Inputs.js');
const { V3_LIBRARY, deriveV3Release, palaceSourceSuccessorProblem, readV3Inputs, v3CheckProblems } =
  await import('../../../../backend/scripts/buildV3Release.mjs');
const { RUBRIC } = await import('../../../../scripts/release/prepare-ai-review.mjs');
const { intrinsic, prep } = await import('../../../knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tools/search-witnesses.mjs');
const research = 'docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/';
const { units: [rawCandidate] } = readJson(research + 'tu-tuc-units-cm2.json');
const { cases } = readJson(research + 'witness-inputs.json');
for (const { role, input, expected } of cases) {
  const { cast, prepared } = prep(input);
  assert.equal(cast.calendar.certainty, 'COMPUTED', role);
  assert.equal(prepared.valid, true, role);
  assert.equal(intrinsic(rawCandidate, prepared.handle), expected, role);
}
const { records: [candidate] } = derivePreparedPalaceCohort(readRaw, cohort);
assert.equal(candidate.definition.unitId, replacementUnit);
assert.equal(candidate.contentDigest, replacementDigest);
assert.deepEqual(candidate.definition.anchors, {
  hostStarId: 'cu_mon', functionPalaceId: 'tu_tuc', cohostStarIds: ['thien_co'], cohostMode: 'ALL_OF',
});
// Validate the registered replacement's public identity directly against replacementUnit.
assert.ok(validPublicContent(candidate.publicContent, replacementUnit));
assert.equal(sectionNoticeProblem(candidate.publicContent), null);
assert.equal(j2_604NoticeProblem(candidate), null);
assert.match(candidate.publicContent.exclusionVi, /hai cung tam hợp.*không xét đến/u);
assert.ok(candidate.publicContent.relationNoticeVi.includes(J2_604_NOTICE.text));
const citations = candidate.definition.lineage.sourceRefs;
const sourceIds = new Set(citations.map(({ id }) => id));
const notice = citations.find(({ id }) => id === 'J2-604');
assert.ok(notice && notice.startLine === 604 && notice.endLine === 604);
const line = readRaw(notice.path).replaceAll('\r\n', '\n').split('\n')[603];
assert.equal(notice.sha256, sha256Hex(line));
assert.equal(notice.original, line);
for (const { field, sha256, sourceIds: binding } of candidate.editorialDefinition.sentenceMap) {
  assert.equal(digestOf(candidate.editorialDefinition.editorial[field]), sha256);
  assert.ok(binding.length && binding.every((id) => sourceIds.has(id)), 'Unbound citation in ' + field);
}

const inputs = readV3Inputs(V3_LIBRARY, fileURLToPath(root));
const artifactText = readRaw(V3_LIBRARY.paths.artifact);
const { artifact } = deriveV3Release(inputs);
assert.deepEqual(v3CheckProblems(inputs, artifact, artifactText, { root: fileURLToPath(root) }), []);
const catalog = readJson(V3_LIBRARY.paths.artifact).candidates;
const current = catalog.find(({ candidateId }) => candidateId === tokenOf(originalUnit));
const registeredReplacement = catalog.find(({ candidateId }) => candidateId === tokenOf(replacementUnit));
assert.ok(registeredReplacement);
if (registeredReplacement.publication === 'released') {
  assert.equal(current.publication, 'withheld');
} else {
  assert.equal(registeredReplacement.publication, 'withheld');
  assert.equal(current.publication, 'released');
  assert.equal(current.contentDigest, historicalDigest);
}
const reportPath = qaFindingReportPath(current.candidateId, historicalDigest);
assert.equal(sha256Hex(readRaw(reportPath).replaceAll('\r\n', '\n')), historicalReportDigest);
assert.equal(readJson(reportPath).reviewedDigest, historicalDigest);
assert.deepEqual(qaFindingsFor(current.candidateId, historicalDigest), []);
assert.equal(J2_604_PENDING_CORRECTION[current.candidateId], historicalDigest);

const baseLedger = V3_LIBRARY.evaluator.readLedger(inputs.aiLedger);
assert.ok(baseLedger.value instanceof Map);
const sameIdAttempt = { unitId: originalUnit, contentDigest: replacementDigest, baseDecisions: [] };
assert.equal(palaceSourceSuccessorProblem(baseLedger, [sameIdAttempt]), 'V3_SOURCE_SUCCESSOR_BASE_APPROVED');
const missingNotice = { ...candidate, publicContent: {
  ...candidate.publicContent, relationNoticeVi: candidate.publicContent.relationNoticeVi.replace(J2_604_NOTICE.text, ''),
} };
assert.equal(j2_604NoticeProblem(missingNotice), 'J2_604_NOTICE_MISSING');
assert.equal(j2_604NoticeProblem({ ...missingNotice, starId: current.candidateId, contentDigest: replacementDigest }),
  'J2_604_NOTICE_MISSING');

const { defaultV3Release } = await import('../../../../backend/src/knowledge/v3Release/v3Runtime.js');
const active = defaultV3Release.activeDecisionIds();
assert.ok(active, 'Current runtime authority could not be verified');
const missingDecisions = candidate.editorialDefinition.servedUnder.decisions.filter((decision) => !active.includes(decision));
const summary = {
  realChartControls: cases.length,
  disposition: 'REGISTERED_WITHHELD_AWAITING_FRESH_EDITORIAL',
  original: { unitId: originalUnit, contentDigest: historicalDigest, publication: current.publication,
    historicalQaReportPath: reportPath, historicalQaReportSha256: historicalReportDigest },
  replacement: { unitId: replacementUnit, contentDigest: replacementDigest, registered: true,
    publication: registeredReplacement.publication, missingDecisions },
};
if (mode === '--review-input') {
  console.log(JSON.stringify({ ...summary, notice: 'Private candidate input. Canonical editorial bundle requires registration.',
    candidate, citations, rubric: RUBRIC }, null, 2));
} else {
  console.log(JSON.stringify(summary, null, 2));
}
