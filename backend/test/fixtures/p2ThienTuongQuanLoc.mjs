// Reachable civil inputs, not observed people. No stars are moved. Engine-cast
// regression evidence does not authenticate sources or independently prove a chart.
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import {readV3Inputs, V3_PATHS} from '../../scripts/buildV3Release.mjs';
import {tokenOf} from '../../src/knowledge/v3Release/v3Content.js';

export const TT_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
export const TT_UNIT = 'P2:thien_tuong:quan_loc:5';
export const TT_TOKEN = tokenOf(TT_UNIT);
export const TT_SELECTION = Object.freeze({starId: 'thien_tuong', palaceId: 'quan_loc'});
// The first two geometry oracles are hand-derived in the frozen P6 cohort's
// INDEPENDENT_WITNESSES.md. Its branch indices are 0..11; normalizedChart uses 1..12.
export const ttCases = Object.freeze([
    {id: 'positive-cohost', input: {year: 1993, month: 3, day: 2, hour: 10, gender: 1},
        branchId: 3, stars: ['thien_tuong', 'vu_khuc'], certainty: 'COMPUTED', result: 'APPLIES', available: 'released'},
    // PR #1188 released P2:thien_tuong:quan_loc:10 (solo Thiên Tướng at Quan Lộc with unresolved conditions on this chart),
    // so live /api/released-interpretations/v3 fails closed as not_evaluable while still serving 0 interpretations and no TT5 prose.
    {id: 'negative-host-alone', input: {year: 1993, month: 3, day: 10, hour: 12, gender: 1},
        branchId: 2, stars: ['thien_tuong'], certainty: 'COMPUTED', result: 'DOES_NOT_APPLY', available: 'not_evaluable'},
    // Nominal chart found in the committed calendar's uncertain span. Its raw
    // clause result is NOT permission to serve an uncertain natal interpretation.
    {id: 'unknown-calendar', input: {year: 1967, month: 7, day: 16, hour: 6, gender: 1},
        branchId: 9, stars: ['thien_tuong', 'vu_khuc'], certainty: 'BOUNDARY_UNCERTAIN', result: 'APPLIES', available: 'not_evaluable'}
].map(f => Object.freeze({...f, input: Object.freeze(f.input), stars: Object.freeze(f.stars)})));

// The committed released TT5 candidate, for injected executor-outcome controls.
// Nothing is written, registered or approved. Never import this helper from product code.
export function ttCommittedRelease() {
    const {packet} = readV3Inputs();
    const artifact = JSON.parse(fs.readFileSync(TT_ROOT + V3_PATHS.artifact, 'utf8'));
    return {releasedControl: artifact.candidates.find(c => c.candidateId === TT_TOKEN),
        record: JSON.parse(packet).records.find(r => r.starId === TT_TOKEN)};
}
