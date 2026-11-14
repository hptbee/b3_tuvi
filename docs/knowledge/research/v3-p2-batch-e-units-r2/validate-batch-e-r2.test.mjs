// node:test for the batch-E r2 successor packets: exact regeneration and validator, and every witness re-casts to its intrinsic result.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareV3Chart } from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { intrinsic } from './tools/search-witnesses.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));

test('committed r2 packets regenerate exactly and the validator passes', () => {
    for (const [f, p] of Object.entries(build())) assert.equal(readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(p, null, 2) + '\n', f);
    assert.match(execFileSync(process.execPath, [here('validate-batch-e-r2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every r2 witness re-casts to its intrinsic result', () => {
    for (const u of Object.values(build()).flatMap(p => p.units)) for (const w of u.witnesses) {
        const cast = castLocalChart(w.cast);
        assert.equal(cast.calendar.certainty, 'COMPUTED');
        const prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(w.cast.hour) });
        assert.equal(intrinsic(u, prepared.handle), w.expected, `${u.unitId}#${w.role}`);
    }
});
