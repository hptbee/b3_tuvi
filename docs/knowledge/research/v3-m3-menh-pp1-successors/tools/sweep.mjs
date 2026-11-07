#!/usr/bin/env node
// Reachability sweep (evidence for rule R-PP1): real engine casts over a fixed grid (lib.sweepGrid). For every successor S and every
// chart where S's own condition MATCHes, records which other units of the same star's Mệnh section are live (core MATCH or
// UNRESOLVED), and the successor's result distribution. Counts are evidence of reachability, not frequencies.
//   node tools/sweep.mjs --write | --check
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { HERE, UNITS_JSON, SWEEP, sweepGrid, cast, effectiveDocs, sectionCores, evaluateSuccessor, live } from './lib.mjs';

const OUT = join(HERE, 'reachability.json');
const lf = (t) => t.replace(/\r\n/g, '\n');
export function sweep() {
    const packet = JSON.parse(lf(readFileSync(UNITS_JSON, 'utf8')));
    const docs = effectiveDocs(packet.units);
    const per = Object.fromEntries(packet.units.map((u) => [u.unitId, { conditionMatch: 0, results: {}, withoutArms: {}, coLive: {} }]));
    let castCount = 0, skipped = 0;
    for (const I of sweepGrid()) {
        const c = cast(I);
        if (c.certainty !== 'COMPUTED') { skipped++; continue; }
        castCount++;
        const sections = {};
        for (const u of packet.units) {
            const base = u.unitId.startsWith('P2M3:') ? 'wave1a' : 'wave2b';
            sections[base] ??= sectionCores(docs, base, c.chart);
            const { status, cores } = sections[base];
            if (status(u.condition) !== 'MATCH') continue;
            const row = per[u.unitId];
            row.conditionMatch++;
            for (const [id, core] of cores) if (id !== u.unitId && live(core)) row.coLive[id] = (row.coLive[id] || 0) + 1;
            const r = evaluateSuccessor(docs, u, c.chart);
            row.results[r.result] = (row.results[r.result] || 0) + 1;
            if (r.withoutArms) row.withoutArms[r.withoutArms] = (row.withoutArms[r.withoutArms] || 0) + 1;
        }
    }
    const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
    for (const row of Object.values(per)) { row.coLive = sortObj(row.coLive); row.results = sortObj(row.results); row.withoutArms = sortObj(row.withoutArms); }
    return { schema: 'b3.v3-m3-menh-pp1-reachability/1', evidenceClass: 'ENGINE_CAST_SWEEP_NOT_FREQUENCY', grid: SWEEP, castCount, skippedNotComputed: skipped, perSuccessor: per };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const mode = process.argv[2];
    if (!['--write', '--check'].includes(mode)) { console.error('Use --write or --check'); process.exit(2); }
    const doc = sweep(), text = JSON.stringify(doc, null, 1) + '\n';
    if (mode === '--write') writeFileSync(OUT, text);
    else if (!existsSync(OUT) || lf(readFileSync(OUT, 'utf8')) !== text) { console.error('reachability.json is stale'); process.exit(1); }
    console.log(`sweep ${mode === '--write' ? 'written' : 'verified'}: ${doc.castCount} charts (${doc.skippedNotComputed} not COMPUTED skipped)`);
    for (const [id, r] of Object.entries(doc.perSuccessor)) console.log(id, r.conditionMatch, JSON.stringify(r.results), JSON.stringify(r.withoutArms));
}
