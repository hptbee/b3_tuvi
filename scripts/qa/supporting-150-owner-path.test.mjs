import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSupporting150OwnerPath } from './supporting-150-owner-path.mjs';

test('uses published authority to expose candidate-level blockers and conditional paths to 150', () => {
    const report = buildSupporting150OwnerPath();
    assert.equal(report.authority.simulated, false);
    assert.equal(report.authority.adopted, true);
    assert.deepEqual(report.authority.activeSupportingDecisions, [
        'MDC-SUPBR/1#SUP-BR', 'MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPGRP/1#SUP-GRP', 'MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SHA', 'MDC-SUPSET/1#SUP-SISHA',
    ]);
    assert.equal(report.currentReleasedCells, 57);
    assert.equal(report.additionalCellsNeeded, 93);
    assert.equal(report.pipelineCeiling, 178);
    assert.equal(report.promotionAuthorizedByThisReport, false);
    assert.deepEqual(report.options.map(option => [option.conditionalCeiling, option.reachesTargetInInventory]),
        [[61, false], [150, true], [157, true]]);
    assert.equal(report.options[1].cellsWithoutRecordedPositiveControl, 80);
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
    assert.deepEqual(report.stages.map(stage => stage.cumulativeCeilingAlongRecordedSequence), [57, 59, 59, 63, 127, 138, 150, 160, 170, 178]);
    assert.deepEqual(report.stages.map(stage => stage.netNewCells), [0, 2, 0, 4, 64, 11, 12, 10, 10, 8]);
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
    assert.deepEqual(patched.map(candidate => candidate.unitId), ['P2:huu_bat:tai_bach:1', 'P2:ta_phu:tai_bach:1']);
    assert.ok(patched.every(candidate => candidate.activeRequiredDecisions.includes('MDC-SUPSET/1#SUP-JI')));
    const batchO = report.stages[4].cells.flatMap(cell => cell.candidateAlternatives).filter(candidate => candidate.provenanceLane === 'BATCH_O_Q1B_SPEC');
    assert.equal(batchO.length, 2);
    assert.ok(batchO.every(candidate => candidate.sourceLocator.filePresent && candidate.sourceLocator.startLine === 3
        && candidate.sourceLocator.endLine === 3 && candidate.sourceLocator.sourceId === 'toan-thu-qing-qa-iztro-digital'));
    assert.equal(report.d7.yearPointerDecisionActive, false);
    assert.ok(report.stages[5].recordedExtendedBlockersAcrossAlternatives.includes(report.d7.separateBoundary));
    assert.ok(report.stages[5].recordedExtendedBlockersAcrossAlternatives.includes('OD-SRC-TB-01'));
    assert.deepEqual(report.stages[6].recordedExtendedBlockersAcrossAlternatives, ['COSTAR_MAJOR_AND_TAIL_SCOPE']);
    assert.equal(report.stages[6].cellsWithoutRecordedPositiveControl.length, 12);
    assert.equal(report.stages[6].cellsWithoutRecordedNegativeControl.length, 0);
    assert.equal(report.stages[6].cellsWithoutResolvedPredicate.length, 12);
    assert.equal(report.stages[6].cells[0].candidateAlternatives[0].sourceLocator.sourceId, 'TOAN_THU_J2');
});
