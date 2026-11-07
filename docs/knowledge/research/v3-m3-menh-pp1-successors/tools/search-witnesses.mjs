#!/usr/bin/env node
// Deterministic witness search: REAL engine casts over a fixed grid (lib.searchGrid), never invented and never chosen by result.
// For each slot the FIRST chart (grid order) with calendar certainty COMPUTED whose facts meet the slot's requiredFacts is recorded.
// A `former` slot re-uses the exact cast of the frozen record's positive witness. Evidence class:
// ENGINE_DISCOVERED_ENGINE_CAST_NOT_INDEPENDENT_GOLDEN.
//   node tools/search-witnesses.mjs --write | --check
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SUCCESSORS } from '../units.src.mjs';
import { HERE, frozen, searchGrid, cast, factProblems, observedFacts } from './lib.mjs';

const OUT = join(HERE, 'witness-inputs.json');
export function search() {
    const pending = [];
    const witnesses = {};
    for (const s of SUCCESSORS) {
        witnesses[s.unitId] = [];
        const old = frozen[s.base].units.find((u) => u.unitId === s.unitId);
        for (const slot of s.slots) {
            if (slot.former) {
                const fw = old.witnesses.find((w) => w.id === slot.former);
                const c = cast(fw.cast);
                witnesses[s.unitId].push({ id: slot.id, cast: fw.cast, calendarCertainty: c.certainty, observed: observedFacts(c.chart, c.calendar) });
            } else pending.push({ s, slot });
        }
    }
    let scanned = 0;
    for (const I of searchGrid()) {
        if (!pending.length) break;
        scanned++;
        const c = cast(I);
        if (c.certainty !== 'COMPUTED') continue;
        for (let i = pending.length - 1; i >= 0; i--) {
            const { s, slot } = pending[i];
            if (factProblems(c.chart, slot.req).length) continue;
            witnesses[s.unitId].push({ id: slot.id, cast: I, calendarCertainty: c.certainty, observed: observedFacts(c.chart, c.calendar) });
            pending.splice(i, 1);
        }
    }
    const order = (uid) => SUCCESSORS.find((x) => x.unitId === uid).slots.map((x) => x.id);
    for (const uid of Object.keys(witnesses)) witnesses[uid].sort((a, b) => order(uid).indexOf(a.id) - order(uid).indexOf(b.id));
    return { doc: { schema: 'b3.v3-m3-menh-pp1-witness-inputs/1', evidenceClass: 'ENGINE_DISCOVERED_ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
        search: { grid: 'years 1960-2019, months 1-12, days 3/10/17/24, hours 0-22 step 2, gender male then female; first COMPUTED chart meeting requiredFacts', scannedUntilLastFound: scanned },
        witnesses }, missing: pending.map(({ s, slot }) => `${s.unitId}/${slot.id}`) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const mode = process.argv[2];
    if (!['--write', '--check'].includes(mode)) { console.error('Use --write or --check'); process.exit(2); }
    const { doc, missing } = search();
    if (missing.length) { console.error(`no witness found for: ${missing.join(', ')}`); process.exit(1); }
    const text = JSON.stringify(doc, null, 1) + '\n';
    if (mode === '--write') writeFileSync(OUT, text);
    else if (!existsSync(OUT) || readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') !== text) { console.error('witness-inputs.json is stale'); process.exit(1); }
    console.log(`witness search ${mode === '--write' ? 'written' : 'verified'}: ${Object.values(doc.witnesses).flat().length} witnesses, scanned ${doc.search.scannedUntilLastFound} grid charts`);
}
