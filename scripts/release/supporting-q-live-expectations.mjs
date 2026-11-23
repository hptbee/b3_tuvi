// Build and verify forward-only expectations for the frozen Anti 3 Q1–Q4 controls.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalJson, sha256Hex } from '../../backend/src/knowledge/stars/starContent.js';

export const Q_BATCH_IDS = [
    'q1-khong-kiep-j2-cohost', 'q2-j2-j3-palace-clauses', 'q3-naj-w1-classical', 'q4-j1-fawei-w1-fixed'
];
export const SUPPORTING_EVIDENCE_DIR = 'docs/engineering/release-preparation/supporting-150-expansion-anti3';
export const Q_EXPECTATIONS_PATH = `${SUPPORTING_EVIDENCE_DIR}/q1-q4-live-control-expectations.v1.json`;
export const Q_AUTHORITY_V1_BASE = '57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
export const Q_AUTHORITY_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';
export const Q_ACTIVE_SUPPORTING_DECISIONS = [
    'MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-ZONE'
];
export const supportingPredicateOf = candidate => candidate?.conditionsAndExceptions?.p2Unit ?? candidate?.p2Unit;

export function readSupportingQBatches(root) {
    return Q_BATCH_IDS.map(id => {
        const batchPath = `${SUPPORTING_EVIDENCE_DIR}/batches/batch-${id}/batch.v1.json`;
        const raw = fs.readFileSync(path.join(root, batchPath), 'utf8').replace(/\r\n?/g, '\n');
        return { batchPath, sha256: sha256Hex(raw), batch: JSON.parse(raw) };
    });
}

export function buildSupportingQLiveExpectations(batches) {
    const active = new Set(Q_ACTIVE_SUPPORTING_DECISIONS);
    const overrides = [];
    for (const { batch } of batches) {
        for (const unit of batch.candidates) {
            const { requiredDecisions, predicate } = supportingPredicateOf(unit);
            if (unit.witnesses.liveAuthorityStatus !== 'UNRESOLVED' || !requiredDecisions.length) {
                throw new Error(`Unexpected frozen Q gate: ${unit.unitId}`);
            }
            if (!requiredDecisions.every(key => active.has(key))) continue;
            // A gated conjunction evaluates its ordered star checks before the
            // explicit unresolved operand. All of these leaves are authority-neutral.
            const stars = predicate.items?.slice(0, -1);
            const unresolved = predicate.items?.at(-1);
            if (predicate.op !== 'and' || !stars?.length || unresolved?.op !== 'unresolved' ||
                !stars.every(leaf => leaf.op === 'star_present' && leaf.target === unit.palace) ||
                stars[0].starId !== unit.starId) {
                throw new Error(`Unsupported active Q predicate: ${unit.unitId}`);
            }
            for (const [control, witness] of Object.entries(unit.witnesses.engineCastControls)) {
                const [reason] = witness.expectedReasons;
                const correctlyUnresolved = witness.hostPresent && witness.expectedStatus === 'UNRESOLVED'
                    && reason === unresolved.reason;
                if (correctlyUnresolved && witness.expectedReasons.length === 1) continue;

                // The frozen simulation already records the failed star check.
                // Its outcome also applies when all declared live gates are active.
                const hostReason = `HOST_ABSENT:${unit.starId}@${unit.palace}`;
                const allowedReasons = witness.hostPresent
                    ? stars.slice(1).map(leaf => `HOST_ABSENT:${leaf.starId}@${leaf.target}`)
                    : [hostReason];
                if (witness.expectedStatus !== 'NO_MATCH' || witness.expectedReasons.length !== 1 ||
                    !allowedReasons.includes(reason)) {
                    throw new Error(`Unsupported active Q control: ${unit.unitId} / ${control}`);
                }
                overrides.push({ unitId: unit.unitId, control, status: 'NO_MATCH', reasons: [reason] });
            }
        }
    }
    const payload = {
        version: 1,
        source: 'Anti 3 frozen Q1–Q4 witness batches',
        authorityV1Base: Q_AUTHORITY_V1_BASE,
        authorityV2Base: Q_AUTHORITY_V2_BASE,
        activeSupportingDecisions: Q_ACTIVE_SUPPORTING_DECISIONS,
        batches: batches.map(({ batchPath, sha256 }) => ({ path: batchPath, sha256 })),
        overrides
    };
    return { ...payload, sha256: sha256Hex(canonicalJson(payload)) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const root = fileURLToPath(new URL('../../', import.meta.url));
    console.log(JSON.stringify(buildSupportingQLiveExpectations(readSupportingQBatches(root)), null, 2));
}
