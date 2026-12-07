import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSupporting150OwnerPath } from './supporting-150-owner-path.mjs';

test('uses published authority to expose candidate-level blockers and conditional paths to 150', () => {
    const report = buildSupporting150OwnerPath();
    assert.equal(report.authority.simulated, false);
    assert.equal(report.authority.adopted, true);
    assert.deepEqual(report.authority.activeSupportingDecisions, ["MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT","MDC-COSTAR/1#OD-COSTAR-PAIRING-01","MDC-COSTAR/1#OD-P3-COSTARS","MDC-COSTAR/1#OD-Q1-COSTAR-01","MDC-COSTAR/1#OD-SUP-THAN-01","MDC-COSTAR/1#OD-SUP-VERB-HAO-01","MDC-D3/1#L-10","MDC-LEVELC/1#OD-SUP-DERIVED-01","MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05","MDC-P2-HAO/1#OD-P2-HAO-01","MDC-P2SETS/1#P2-HAO","MDC-P2SETS/1#P2-KONG","MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01","MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01","MDC-SUPBR/1#SUP-BR","MDC-SUPCTX/1#SUP-EX1","MDC-SUPCTX/1#SUP-SOLO","MDC-SUPCTX/1#SUP-ZONE","MDC-SUPGRP/1#SUP-GRP","MDC-SUPSET/1#SUP-JI","MDC-SUPSET/1#SUP-SHA","MDC-SUPSET/1#SUP-SISHA"]);
    assert.equal(report.currentReleasedCells, 87);
    assert.equal(report.additionalCellsNeeded, 63);
    assert.equal(report.pipelineCeiling, 185);
    assert.equal(report.promotionAuthorizedByThisReport, false);
    assert.deepEqual(report.options.map(option => [option.conditionalCeiling, option.reachesTargetInInventory]),
        [[91, false], [158, true], [164, true]]);
    assert.equal(report.options[1].cellsWithoutRecordedPositiveControl, 59);
    assert.equal(report.options[0].recordedSourcePolicyEligibleCellCount, 4);
    assert.deepEqual(report.stages.slice(0, 4).map(stage => stage.cellsWithRecordedSourcePolicyEligibleAlternative.length),
        [0, 0, 0, 4]);
    for (const index of [0, 2, 3]) {
        for (const candidate of report.stages[index].cells.flatMap(cell => cell.candidateAlternatives)) {
            assert.equal(candidate.recordedQueueSourcePolicyEligible, true);
            assert.equal(candidate.sourceAuthentication, 'UNRESOLVED');
            assert.equal(candidate.rights, 'UNRESOLVED');
        }
    }
    assert.deepEqual(report.options[0].inactiveDecisionsAcrossAlternatives, []);
    assert.deepEqual(report.stages.map(stage => stage.cumulativeCeilingAlongRecordedSequence), [87, 89, 89, 93, 147, 158, 158, 167, 177, 185]);
    assert.deepEqual(report.stages.map(stage => stage.netNewCells), [0, 2, 0, 4, 54, 11, 0, 9, 10, 8]);
    for (const stage of report.stages) {
        assert.equal(stage.unregisteredAlternatives, stage.candidateAlternatives);
        assert.equal(stage.unreleasedAlternatives, stage.candidateAlternatives);
    }
    assert.deepEqual(report.stages[0].inactiveDecisionsAcrossAlternatives, []);

    const locatorStage = report.stages[1];
    assert.deepEqual(locatorStage.cellsWithLocatorGatedCandidates, ['thien_ma:phu_the', 'van_khuc:phuc_duc']);
    const thienMa = locatorStage.cells.find(cell => cell.cell === 'thien_ma:phu_the');
    assert.equal(thienMa.candidateAlternatives.length, 2);
    assert.equal(locatorStage.candidateAlternatives, 3);
    assert.deepEqual(thienMa.candidateAlternatives.map(candidate => candidate.recordedSourceRegistrationGates), [
        ['J3_LOCATOR_SUPPORT', 'SUPCTX_ESSAY_J3_SCOPE_NOTE'],
        ['W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED', 'W1_SCOPE_OUTSIDE_J2_553_847']
    ]);
    assert.ok(locatorStage.activeDecisionsAcrossAlternatives.includes('MDC-SUPBR/1#SUP-BR'));
    for (const candidate of thienMa.candidateAlternatives) {
        assert.equal(candidate.recordedQueueSourcePolicyEligible, false);
        assert.equal(candidate.sourceLocator.filePresent, true);
        assert.equal(candidate.registrationStatus, 'BLOCKED_BY_RECORDED_SOURCE_GATES');
        assert.equal(candidate.runtimeEligibility, 'BLOCKED_BY_PUBLICATION');
        assert.ok(candidate.activeRequiredDecisions.some(key => key.startsWith('MDC-SUPSET/1#')));
        assert.equal(candidate.sourceAuthentication, 'UNRESOLVED');
        assert.equal(candidate.rights, 'UNRESOLVED');
    }

    assert.ok(report.stages[4].inactiveDecisionsAcrossAlternatives.includes('MDC-SUPCTX/1#SUP-XIANGSHENG'));
    const patched = report.stages[4].cells.flatMap(cell => cell.candidateAlternatives).filter(candidate => candidate.proposedPredicateRemediation);
    assert.deepEqual(patched.map(candidate => candidate.unitId), []);
    const batchO = report.stages[4].cells.flatMap(cell => cell.candidateAlternatives).filter(candidate => candidate.provenanceLane === 'BATCH_O_Q1B_SPEC');
    assert.equal(batchO.length, 2);
    assert.ok(batchO.every(candidate => candidate.sourceLocator.filePresent && candidate.sourceLocator.startLine === 3
        && candidate.sourceLocator.endLine === 3 && candidate.sourceLocator.sourceId === 'toan-thu-qing-qa-iztro-digital'));
    assert.equal(report.d7.yearPointerDecisionActive, true);
    assert.ok(report.stages[5].recordedExtendedBlockersAcrossAlternatives.includes(report.d7.separateBoundary));
    assert.ok(report.stages[5].recordedExtendedBlockersAcrossAlternatives.includes('OD-SRC-TB-01'));
    assert.equal(report.stages[6].netNewCells, 0);
    assert.equal(report.stages[6].cells.length, 0);
    assert.equal(report.stages[7].netNewCells, 9);
    assert.equal(report.stages[7].cellsWithoutRecordedPositiveControl.length, 9);
    assert.equal(report.stages[7].cellsWithoutRecordedNegativeControl.length, 0);
    assert.equal(report.stages[7].cellsWithoutResolvedPredicate.length, 9);
});
