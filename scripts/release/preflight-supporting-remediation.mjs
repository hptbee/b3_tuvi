// Read-only downstream preflight for the frozen #873 Supporting-Star handoff.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../../backend/src/knowledge/stars/starContent.js';
import { createChartCastCache, DEFAULT_REPO_ROOT, preflightSupportingBatches } from './preflight-supporting-batches.mjs';

export const REMEDIATION_PATH = 'docs/engineering/release-preparation/supporting-150-expansion-anti3/remaining-110-canonical-witnesses-and-remediation.v1.json';
const WAVE8_PATH = 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json';
const REMEDIATION_SHA = 'cfbe453da0d5bf912c63ee11ad32b7e548bf3f75ab71db944ba72327c738d163';
const WAVE8_SHA = 'dc6acbf38f45ddfecbb411c45f7ccce28a9b13abfe699a433982297347bea911';
const CONFLICT_CODE = 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT';
const SIMULATION = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const J2_PAIRS = [
    ['P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2'],
    ['P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2']
];
const J2_REASON_UPDATES = {
    unresolvedHaoKyInHost: ['HOI_OUTSIDE_HOST'],
    unresolvedHostMatchCleanOfHaoKy: ['JI_WIDER_ARM_UNRESOLVED']
};

const sha = text => createHash('sha256').update(text, 'utf8').digest('hex');
const digest = value => sha(canonicalJson(value));

function requireEvidence(condition, detail) {
    if (!condition) throw new Error(detail);
}

function readPinnedJson(repoRoot, relativePath, expectedSha) {
    const text = fs.readFileSync(path.join(repoRoot, relativePath), 'utf8').replace(/\r\n?/g, '\n');
    if (expectedSha) requireEvidence(sha(text) === expectedSha, `Source file checksum mismatch: ${relativePath}`);
    return JSON.parse(text);
}

export function verifyRemediationPackage(handoff) {
    const { packageSha256, ...payload } = handoff;
    requireEvidence(packageSha256 === REMEDIATION_SHA && digest(payload) === REMEDIATION_SHA,
        'Remediation handoff checksum mismatch');
}

function originalBatches(repoRoot, handoff) {
    const { inputs } = readPinnedJson(repoRoot, WAVE8_PATH, WAVE8_SHA);
    const sources = [...inputs.batchManifests, inputs.batchO];
    const unitsByPath = Map.groupBy(handoff.units, unit => unit.sourceBatchPath);
    const checked = [];
    for (const [label, units] of unitsByPath) {
        const source = sources.find(row => row.path === label);
        requireEvidence(source, `Source batch missing from Wave 8 manifest: ${label}`);
        const doc = readPinnedJson(repoRoot, label, source.lfSha256);
        const wave8Rows = source === inputs.batchO ? doc.group1AuthoredToanThuQaQ1bCandidates : doc.candidates;
        const candidates = units.map(unit => {
            const row = wave8Rows.find(item => item.unitId === unit.unitId);
            requireEvidence(row?.starId === unit.starId && row?.palace === unit.palace,
                `Source batch identity mismatch: ${unit.unitId}`);
            if (source === inputs.batchO) {
                // Wave 8 stores the raw Q1b candidate digest for Batch O.
                requireEvidence(digest(row) === unit.candidateDigestSha256, `Batch O candidate digest mismatch: ${unit.unitId}`);
            }
            const previousControls = row.witnesses?.engineCastControls ?? row.witnesses?.controls ?? row.engineCastControls;
            requireEvidence(isDeepStrictEqual(
                Object.keys(previousControls).sort(), Object.keys(unit.canonicalEngineCastControls).sort()
            ), `Source control inventory mismatch: ${unit.unitId}`);
            return {
                ...row,
                witnesses: {
                    engineCastControls: unit.canonicalEngineCastControls,
                    expectedStatuses: unit.expectedStatuses
                }
            };
        });
        checked.push({ label, document: { ...doc, candidates, count: candidates.length } });
    }
    return checked;
}

function applyPatch(row, patch) {
    const conditions = row.conditionsAndExceptions;
    const p2Unit = conditions?.p2Unit;
    requireEvidence(p2Unit?.predicate?.op === 'and' && digest(p2Unit.predicate) === patch.beforePredicateSha256,
        `Patch base predicate mismatch: ${row.unitId}`);
    const predicate = structuredClone(p2Unit.predicate);
    const unresolvedIndex = predicate.items.findIndex(item => item.op === 'unresolved');
    predicate.items.splice(unresolvedIndex < 0 ? predicate.items.length : unresolvedIndex, 0, patch.addedLeaf);
    requireEvidence(patch.addedRequiredDecision === DK.SUP_JI && isDeepStrictEqual(predicate, patch.afterPredicate)
        && digest(predicate) === patch.afterPredicateSha256, `Patch result mismatch: ${row.unitId}`);
    return {
        ...row,
        conditionsAndExceptions: {
            ...conditions,
            p2Unit: {
                ...p2Unit,
                predicate,
                requiredDecisions: [...new Set([...p2Unit.requiredDecisions, patch.addedRequiredDecision])].sort()
            },
            selfExclusionApplied: patch.addedSelfExclusionApplied,
            selfExclusionDisclosure: patch.addedSelfExclusionDisclosure
        }
    };
}

function replayCanonicalControls(row, chartCache, patched) {
    const p2Unit = row.conditionsAndExceptions?.p2Unit ?? row.p2Unit;
    const { engineCastControls, expectedStatuses } = row.witnesses;
    for (const [control, witness] of Object.entries(engineCastControls)) {
        const label = `${row.unitId} / ${control}`;
        const parsed = validateChartInput(witness.input);
        requireEvidence(parsed.ok && [1, -1].includes(witness.input.gender), `Public input rejected: ${label}`);
        const cast = chartCache.cast(parsed.value);
        requireEvidence(cast?.chart?.ok && isDeepStrictEqual(cast.calculationIdentity, witness.calculationIdentity),
            `Calculation identity mismatch: ${label}`);
        const result = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: SIMULATION });
        const expectedReasons = (patched && Object.hasOwn(J2_REASON_UPDATES, control))
            ? J2_REASON_UPDATES[control]
            : witness.expectedReasonsUnderTargetSupporting;
        requireEvidence(result.status === expectedStatuses[control] && isDeepStrictEqual(result.reasons, expectedReasons),
            `Offline status or reason mismatch: ${label}`);
    }
}

const sameWitnessConflict = row => row.code === CONFLICT_CODE
    && J2_PAIRS.some(pair => isDeepStrictEqual(pair, row.unitIds));

export function preflightSupportingRemediation(repoRoot = DEFAULT_REPO_ROOT) {
    const handoff = readPinnedJson(repoRoot, REMEDIATION_PATH);
    verifyRemediationPackage(handoff);
    const chartCache = createChartCastCache();
    const before = originalBatches(repoRoot, handoff);
    const patches = new Map(handoff.j2_655ConflictRemediation.patches.map(patch => [patch.unitId, patch]));
    const j2Source = before.find(entry => entry.document.candidates.some(row => patches.has(row.unitId)));
    const baseline = preflightSupportingBatches({ repoRoot, chartCache, inlineBatches: [j2Source] });
    requireEvidence(baseline.errors.length === 0 && baseline.conflicts.length === J2_PAIRS.length
        && baseline.conflicts.every(sameWitnessConflict), 'J2:655 baseline conflict inventory changed');
    const applied = [];
    const after = before.map(({ label, document }) => ({
        label,
        document: {
            ...document,
            candidates: document.candidates.map(row => {
                const patch = patches.get(row.unitId);
                if (!patch) return row;
                const next = applyPatch(row, patch);
                const fields = candidate => candidate.conditionsAndExceptions.p2Unit;
                applied.push({
                    unitId: row.unitId,
                    baselinePredicateSha256: patch.beforePredicateSha256,
                    patchedPredicateSha256: patch.afterPredicateSha256,
                    baselineP2DigestSha256: digest(fields(row)),
                    patchedP2DigestSha256: digest(fields(next)),
                    reviewStatus: 'REQUIRES_REVIEW_OF_REVISED_CANDIDATE',
                    offlineReasonUpdates: structuredClone(J2_REASON_UPDATES)
                });
                return next;
            })
        }
    }));
    let controlCount = 0;
    for (const { document } of after) {
        for (const row of document.candidates) {
            replayCanonicalControls(row, chartCache, patches.has(row.unitId));
            controlCount += Object.keys(row.witnesses.engineCastControls).length;
        }
    }
    const report = preflightSupportingBatches({ repoRoot, chartCache, inlineBatches: after });
    const baselineDigests = new Map(baseline.candidates.map(row => [row.unitId, row.candidateDigestSha256]));
    const reportDigests = new Map(report.candidates.map(row => [row.unitId, row.candidateDigestSha256]));
    for (const unit of handoff.units) {
        if (unit.batchId === 'batch-o-q1b') continue;
        const originalDigest = patches.has(unit.unitId)
            ? baselineDigests.get(unit.unitId)
            : reportDigests.get(unit.unitId);
        requireEvidence(originalDigest === unit.candidateDigestSha256, `Candidate digest mismatch: ${unit.unitId}`);
    }
    const revisedCandidates = applied.map(patch => ({
        ...patch,
        baselineCandidateDigestSha256: baselineDigests.get(patch.unitId),
        revisedCandidateDigestSha256: reportDigests.get(patch.unitId)
    }));
    const j2Conflicts = report.conflicts.filter(sameWitnessConflict);
    const registryOverlaps = report.conflicts.filter(row => row.code === 'V3_RELEASED_CELL_OVERLAP'
        || row.code === 'V3_REGISTERED_WITHHELD_CELL_OVERLAP');
    const unexpectedConflicts = report.conflicts.filter(row => !sameWitnessConflict(row) && !registryOverlaps.includes(row));
    const technicalPass = report.authority.authorityAvailable && report.errors.length === 0 && j2Conflicts.length === 0
        && unexpectedConflicts.length === 0 && controlCount === 419 && report.summary.candidateCount === 110 && applied.length === 2;
    return {
        schema: 'b3.supporting-forward-remediation-preflight/1',
        handoffPackageSha256: handoff.packageSha256,
        technicalPass,
        publication: 'WITHHELD',
        promotionAuthorized: false,
        registeredInV3Release: false,
        interpretationAllowed: false,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        candidateCount: report.summary.candidateCount,
        distinctCellCount: report.summary.distinctCellCount,
        controlCount,
        applied: revisedCandidates,
        j2ConflictCounts: { before: baseline.conflicts.length, after: j2Conflicts.length },
        registryOverlaps,
        unexpectedConflicts,
        errors: report.errors,
        authority: report.authority,
        candidates: report.candidates.map(row => ({
            unitId: row.unitId,
            candidateDigestSha256: row.candidateDigestSha256,
            offlineStatusByControl: row.offlineWitnessConsistency.byControl,
            liveStatusByControl: row.liveAuthorityEvaluation.byControl,
            blockers: row.blockers
        }))
    };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        const report = preflightSupportingRemediation();
        console.log(JSON.stringify(report, null, 2));
        process.exitCode = report.technicalPass ? 2 : 1;
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
