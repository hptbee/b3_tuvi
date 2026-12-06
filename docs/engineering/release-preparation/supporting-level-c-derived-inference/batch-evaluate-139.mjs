#!/usr/bin/env node
// Deterministic 139-cell Level-C controlled-derived batch evaluator & structural readiness verifier.
// Private, INERT research verification only; canonicalStatus = NON_CANONICAL_PRIVATE_RESEARCH;
// publicV3CountDelta === 0; OD-SUP-DERIVED-01 remains NOT_ADOPTED.
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
    LEVEL_C_139_CELLS_DIGEST,
    LEVEL_C_BASIS,
    LEVEL_C_CANONICAL_STATUS,
    LEVEL_C_GOVERNANCE_LOCKS,
    LEVEL_C_OWNER_DECISION_ID,
    LEVEL_C_TOTAL_CELLS,
    LEVEL_C_TOTAL_STARS,
    evaluateLevelC139Batch,
} from '../../../../backend/private/integrationHub/levelCSupportingInference.js';

function isMain() {
    if (!process.argv[1]) return false;
    try {
        return realpathSync.native(fileURLToPath(import.meta.url)) === realpathSync.native(process.argv[1]);
    } catch {
        return false;
    }
}

export function buildLevelC139Summary(batch, deterministic = true) {
    return Object.freeze({
        schema: batch.schema,
        status: batch.status,
        canonicalStatus: batch.canonicalStatus,
        inert: batch.inert,
        servingEligible: batch.servingEligible,
        publication: batch.publication,
        editorialRelease: batch.editorialRelease,
        ownerDecisionRequired: batch.ownerDecisionRequired,
        odSupDerived01Adopted: batch.odSupDerived01Adopted,
        regime: batch.regime,
        explicitRulePresent: batch.explicitRulePresent,
        basis: [...batch.basis],
        ok: batch.ok && deterministic,
        deterministic,
        totalCells: batch.totalCells,
        evaluatedCells: batch.evaluatedCells,
        readyCells: batch.readyCells,
        failedCells: batch.failedCells,
        crashes: batch.crashes,
        uniqueWitnessChartsUsed: batch.uniqueWitnessChartsUsed,
        uniqueStarsCovered: batch.uniqueStarsCovered,
        palacesCoveredCount: batch.palacesCoveredCount,
        palacesCovered: [...batch.palacesCovered],
        voChinhDieuTargetCellsCount: batch.voChinhDieuTargetCellsCount,
        cellsWithReleasedMajorContextCount: batch.cellsWithReleasedMajorContextCount,
        totalReleasedMajorCitationsCount: batch.totalReleasedMajorCitationsCount,
        publicV3CountBefore: batch.publicV3CountBefore,
        publicV3CountAfter: batch.publicV3CountAfter,
        publicV3CountDelta: batch.publicV3CountDelta,
        cells139Digest: batch.cells139Digest,
        batchDigest: batch.batchDigest,
    });
}

export async function runLevelC139BatchEvaluation(options = {}) {
    const verifyDeterminism = options.verifyDeterminism !== false;
    const first = await evaluateLevelC139Batch(options);
    let deterministic = true;
    if (verifyDeterminism) {
        const second = await evaluateLevelC139Batch(options);
        deterministic = first.batchDigest === second.batchDigest
            && first.cells139Digest === second.cells139Digest
            && first.results.length === second.results.length
            && first.results.every((row, idx) => row.outputDigest === second.results[idx]?.outputDigest);
    }

    const summary = buildLevelC139Summary(first, deterministic);
    const valid = summary.ok === true
        && summary.readyCells === LEVEL_C_TOTAL_CELLS
        && summary.totalCells === LEVEL_C_TOTAL_CELLS
        && summary.uniqueStarsCovered === LEVEL_C_TOTAL_STARS
        && summary.failedCells === 0
        && summary.crashes === 0
        && summary.deterministic === true
        && summary.publicV3CountDelta === 0
        && summary.canonicalStatus === LEVEL_C_CANONICAL_STATUS
        && summary.inert === true
        && summary.servingEligible === false
        && summary.publication === 'WITHHELD'
        && summary.ownerDecisionRequired === LEVEL_C_OWNER_DECISION_ID
        && JSON.stringify(summary.basis) === JSON.stringify(LEVEL_C_BASIS)
        && summary.cells139Digest === LEVEL_C_139_CELLS_DIGEST
        && summary.odSupDerived01Adopted === LEVEL_C_GOVERNANCE_LOCKS.odSupDerived01Adopted;

    return Object.freeze({
        ok: valid,
        summary,
        results: first.results,
    });
}

if (isMain()) {
    const args = new Set(process.argv.slice(2));
    const out = await runLevelC139BatchEvaluation({ verifyDeterminism: true });
    const payload = args.has('--verbose')
        ? { ok: out.ok, summary: out.summary, results: out.results }
        : { ok: out.ok, summary: out.summary };

    if (args.has('--json')) {
        process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    } else {
        process.stdout.write(
            `Level-C 139-Cell Batch Evaluation: ok=${out.ok} ready=${out.summary.readyCells}/${out.summary.totalCells} `
            + `stars=${out.summary.uniqueStarsCovered} witnesses=${out.summary.uniqueWitnessChartsUsed} `
            + `deterministic=${out.summary.deterministic} publicV3CountDelta=${out.summary.publicV3CountDelta} `
            + `canonicalStatus=${out.summary.canonicalStatus} batchDigest=${out.summary.batchDigest}\n`
        );
    }
    if (!out.ok) process.exitCode = 1;
}
