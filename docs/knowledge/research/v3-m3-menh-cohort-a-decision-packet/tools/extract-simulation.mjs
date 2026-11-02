#!/usr/bin/env node
// Reduces one `menhCoverageAudit.mjs simulate <MODE>` output to the four cohort-A Mệnh cells. Read-only; writes stdout.
//   node backend/scripts/menhCoverageAudit.mjs simulate SIMULATED_ALL > sim.json
//   node docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/tools/extract-simulation.mjs sim.json <base-sha> > simulation-observation.json
// The simulation is SIMULATED_ADOPTION_TEST_ONLY: hypothetical, never adoption, production or release.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const COHORT_STARS = Object.freeze(['thien_dong', 'tham_lang', 'thien_luong', 'that_sat']);
const inCohort = (id) => COHORT_STARS.some((s) => id.startsWith(`M3:menh:${s}:`));

export function extract(sim, base) {
    const lifted = Object.fromEntries(Object.entries(sim.lifted).filter(([id]) => inCohort(id)).sort(([a], [b]) => (a < b ? -1 : 1)));
    const observations = sim.observations.filter((o) => inCohort(o.unitId))
        .map((o) => ({ unitId: o.unitId, witnessId: o.witnessId, expected: o.expected, actual: o.actual, lifted: o.lifted }))
        .sort((a, b) => (a.unitId + a.witnessId < b.unitId + b.witnessId ? -1 : 1));
    const body = { schema: 'b3.menh-cohort-a-simulation-excerpt/1', base, command: `node backend/scripts/menhCoverageAudit.mjs simulate ${sim.label}`,
        label: sim.label, simulation: sim.simulation, activeDecisions: sim.activeDecisions, stars: COHORT_STARS, lifted, observations };
    return { ...body, contentSha256: createHash('sha256').update(JSON.stringify(body)).digest('hex') };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const [file, base] = process.argv.slice(2);
    if (!file || !/^[0-9a-f]{40}$/.test(base ?? '')) { console.error('usage: extract-simulation.mjs <sim.json> <40-hex base>'); process.exit(2); }
    process.stdout.write(`${JSON.stringify(extract(JSON.parse(fs.readFileSync(file, 'utf8')), base), null, 1)}\n`);
}
