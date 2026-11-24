#!/usr/bin/env node
// Read-only decision intake. Inventory projections carry no publication authority.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DECISION_INFO, DK } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { expandDecisionPrerequisites } from '../release/optimize-supporting-release-waves.mjs';
import { resolvePreflightAuthority } from '../release/preflight-supporting-batches.mjs';
import { auditSupporting150Inventory } from './audit-supporting-150-inventory.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const TARGET = 150;
const sourceAuditDir = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa13-source-rights-audit';
const sourceAudit = `${sourceAuditDir}/SOURCE_AUTHENTICATION_AND_RIGHTS_AUDIT.md`;
const sortedUnique = values => [...new Set(values)].sort();

function scenariosWithout(cells, ...statuses) {
    return cells.filter(cell => cell.candidateAlternatives.every(candidate =>
        !Object.values(candidate.recordedOfflineControls).some(status => statuses.includes(status)))).map(cell => cell.cell);
}

export function buildSupporting150OwnerPath() {
    const inventory = auditSupporting150Inventory();
    if (!inventory.ok) throw new Error(`Inventory integrity failed: ${JSON.stringify(inventory.errors)}`);
    const { liveActive, summary: authority } = resolvePreflightAuthority();
    if (!authority.authorityAvailable || authority.trustedBaseRevisionV2 !== V3_DOMAIN_AUTHORITY_V2_BASE) {
        throw new Error('Exact published authority is unavailable');
    }
    const sourceQueue = JSON.parse(readFileSync(resolve(root, sourceAuditDir, 'source-rights-decision-queue.v1.json'), 'utf8'));
    const locatorGates = new Map(sourceQueue.preparedCohortsEligibilityPartition.locatorOrPlateGatedCohorts.cohorts.map(row =>
        [row.unitId, row]));
    const sourceFiles = new Map();
    const sourceFileExists = file => {
        if (!file) return false;
        if (!sourceFiles.has(file)) sourceFiles.set(file, statSync(resolve(root, file), { throwIfNoEntry: false })?.isFile() === true);
        return sourceFiles.get(file);
    };

    const stages = inventory.projection.map(stage => {
        const cells = stage.cells.map(cell => ({
            cell,
            candidateAlternatives: stage.units.filter(unit => unit.cell === cell).map(unit => {
                if (!Array.isArray(unit.requiredDecisions) || !Array.isArray(unit.extendedBlockers) || !unit.recordedOfflineControls) {
                    throw new Error(`Incomplete decision or witness metadata for ${unit.unitId}`);
                }
                const directDecisions = [...unit.requiredDecisions];
                if (unit.proposedPredicateRemediation) directDecisions.push(unit.proposedPredicateRemediation.additionalDecision);
                const required = expandDecisionPrerequisites(directDecisions);
                const unknown = required.filter(key => !DECISION_INFO[key]);
                if (unknown.length) throw new Error(`Unrecognized required decision for ${unit.unitId}: ${unknown.join(', ')}`);
                const extraSourceGates = locatorGates.get(unit.unitId);
                if (unit.recordedQueueLocatorGate && extraSourceGates?.sourcePath !== unit.sourceLocator.file) {
                    throw new Error(`Missing locator/plate evidence for ${unit.unitId}`);
                }
                return {
                    unitId: unit.unitId,
                    provenanceLane: unit.provenanceLane,
                    activeRequiredDecisions: required.filter(key => liveActive.has(key)),
                    inactiveRequiredDecisions: required.filter(key => !liveActive.has(key)),
                    recordedUnresolvedPredicate: unit.recordedUnresolvedPredicate,
                    recordedConflictFlags: unit.recordedConflictFlags,
                    proposedPredicateRemediation: unit.proposedPredicateRemediation,
                    recordedExtendedBlockers: unit.extendedBlockers,
                    recordedQueueLocatorGate: unit.recordedQueueLocatorGate,
                    recordedQueueSourcePolicyEligible: unit.recordedQueueSourcePolicyEligible,
                    sourceLocator: { ...unit.sourceLocator, filePresent: sourceFileExists(unit.sourceLocator.file) },
                    recordedSourceRegistrationGates: extraSourceGates?.extraSourceRegistrationGates ?? [],
                    registryPublication: unit.registryPublication ?? 'UNREGISTERED',
                    registrationStatus: unit.registryPublication ? 'REGISTERED'
                        : extraSourceGates ? 'BLOCKED_BY_RECORDED_SOURCE_GATES' : 'REQUIRES_CANONICAL_PREFLIGHT',
                    runtimeEligibility: unit.registryPublication === 'released'
                        ? 'REQUIRES_RUNTIME_VERIFICATION' : 'BLOCKED_BY_PUBLICATION',
                    sourceAuthentication: unit.sourceAuthentication,
                    rights: unit.rights,
                    recordedOfflineControls: unit.recordedOfflineControls,
                };
            }),
        }));
        const candidates = cells.flatMap(cell => cell.candidateAlternatives);
        return {
            stage: stage.stage,
            decisionBundle: stage.decisionBundle,
            pendingPackagePath: stage.pendingPackagePath,
            netNewCells: stage.netNewCells,
            cumulativeCeilingAlongRecordedSequence: stage.cumulativeCells,
            candidateAlternatives: candidates.length,
            unregisteredAlternatives: candidates.filter(unit => unit.registryPublication === 'UNREGISTERED').length,
            unreleasedAlternatives: candidates.filter(unit => unit.runtimeEligibility === 'BLOCKED_BY_PUBLICATION').length,
            activeDecisionsAcrossAlternatives: sortedUnique(candidates.flatMap(unit => unit.activeRequiredDecisions)),
            inactiveDecisionsAcrossAlternatives: sortedUnique(candidates.flatMap(unit => unit.inactiveRequiredDecisions)),
            recordedExtendedBlockersAcrossAlternatives: sortedUnique(candidates.flatMap(unit => unit.recordedExtendedBlockers)),
            cellsWithRecordedSourcePolicyEligibleAlternative: cells.filter(cell =>
                cell.candidateAlternatives.some(unit => unit.recordedQueueSourcePolicyEligible === true)).map(cell => cell.cell),
            cellsWithLocatorGatedCandidates: cells.filter(cell => cell.candidateAlternatives.some(unit => unit.recordedQueueLocatorGate)).map(cell => cell.cell),
            cellsWithoutRecordedLineLocator: cells.filter(cell => cell.candidateAlternatives.every(unit =>
                !unit.sourceLocator.file || !Number.isInteger(unit.sourceLocator.startLine))).map(cell => cell.cell),
            cellsWithoutLocalSourceFile: cells.filter(cell => cell.candidateAlternatives.every(unit =>
                !unit.sourceLocator.filePresent)).map(cell => cell.cell),
            cellsWithoutRecordedPositiveControl: scenariosWithout(cells, 'MATCH'),
            cellsWithoutRecordedNegativeControl: scenariosWithout(cells, 'NO_MATCH'),
            cellsWithoutRecordedExclusionControl: scenariosWithout(cells, 'EXCLUDED'),
            cellsWithoutResolvedPredicate: cells.filter(cell => cell.candidateAlternatives.every(unit =>
                unit.recordedUnresolvedPredicate)).map(cell => cell.cell),
            cells,
        };
    });

    const option = (label, select) => {
        const included = stages.filter(select);
        const ceiling = inventory.releasedCells + included.reduce((sum, stage) => sum + stage.netNewCells, 0);
        return {
            label,
            stages: included.map(stage => stage.stage),
            conditionalCeiling: ceiling,
            reachesTargetInInventory: ceiling >= TARGET,
            inactiveDecisionsAcrossAlternatives: sortedUnique(included.flatMap(stage => stage.inactiveDecisionsAcrossAlternatives)),
            recordedSourcePolicyEligibleCellCount: included.reduce((sum, stage) =>
                sum + stage.cellsWithRecordedSourcePolicyEligibleAlternative.length, 0),
            cellsWithoutRecordedPositiveControl: included.reduce((sum, stage) => sum + stage.cellsWithoutRecordedPositiveControl.length, 0),
        };
    };
    const targetStage = stages.find(stage => stage.cumulativeCeilingAlongRecordedSequence >= TARGET);
    if (!targetStage) throw new Error(`The recorded inventory does not reach ${TARGET}`);

    return {
        schema: 'b3.supporting-150-owner-path/1',
        head: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
        dirty: Boolean(execFileSync('git', ['status', '--porcelain', '--untracked-files=normal'], { cwd: root, encoding: 'utf8' }).trim()),
        authority,
        target: TARGET,
        currentReleasedCells: inventory.releasedCells,
        additionalCellsNeeded: Math.max(0, TARGET - inventory.releasedCells),
        pipelineCeiling: inventory.pipelineCells,
        promotionAuthorizedByThisReport: false,
        options: [
            option('Intake for SUPBR, SUPSET and SUPGRP review', stage => [1, 3, 4].includes(stage.stage)),
            option('Recorded portfolio through the target', stage => stage.stage <= targetStage.stage),
            option('Defer stages 2 and 6 and consider the full Q2 and Q3 batches', stage => [1, 3, 4, 5, 7, 8, 9].includes(stage.stage)),
        ],
        d7: {
            yearPointerDecision: DK.D7_LN1,
            yearPointerDecisionActive: liveActive.has(DK.D7_LN1),
            separateBoundary: 'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL',
            limitation: 'D7-LN1 concerns the viewing-year pointer only. The temporal Đẩu Quân predicate and NGUYET_HAN remain separately governed.',
            memo: 'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/DAU-QUAN-NATAL-VS-ANNUAL-D7.memo.md',
        },
        locatorAndRightsAudit: sourceAudit,
        humanPlateEvidence: 'docs/planning/adoption/pending/W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md',
        use: [
            'Ceilings count each cell once. Select candidate alternatives only after checking overlaps, exclusions and source scope.',
            'Decision unions are review worklists across alternatives. Determine active prerequisites for each selected candidate.',
            'Omitting a stage leaves any shared dependencies of the selected stages in force.',
            'Recorded offline controls establish predicate behavior in the recorded setting. Run current witness replay and preflight for the selected candidate and obtain a positive and an exclusion or negative control.',
            'Verify the exact source locator and digest and apply the governing source and rights policy. Preserve required disclosures for unverified sources and resolve any candidate-specific locator or human plate gates.',
            'Use the governed WITHHELD registration process for a conflict-free candidate that meets the registration requirements. Verify the exact registered digest.',
            'Obtain independent editorial approval and satisfy the canonical release gates before publication. Confirm runtime authorization and serving separately.',
        ],
        stages,
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        const args = process.argv.slice(2);
        if (args.length > 1 || (args.length === 1 && args[0] !== '--summary')) throw new Error('Expected no arguments or --summary');
        const report = buildSupporting150OwnerPath();
        if (args.length) report.stages = report.stages.map(({ cells, ...stage }) => stage);
        console.log(JSON.stringify(report, null, 2));
    } catch (error) {
        console.error(JSON.stringify({ ok: false, code: 'OWNER_PATH_UNAVAILABLE', detail: error.message }));
        process.exitCode = 1;
    }
}
