// Dry check of the solo-unit anchor gate of v3Inputs.js derivePreparedPalaceCohort (research tooling; it writes nothing).
// A full derivePreparedPalaceCohort run needs a PREPARED_PALACE_SOURCES entry and a pinned cohort file, which only the coordinator's
// registration adds. So this tool takes the production gate source instead: it reads the `gateOf` line and the solo-gate `if` line from
// backend/src/knowledge/v3Release/v3Inputs.js VERBATIM (it refuses to run if either line is missing or not unique). It evaluates them
// against every unit of the CLEAN packets, then against the frozen BR1 units for comparison. The frozen units are expected to fail.
//   node docs/knowledge/research/v3-p2-batch-br1-units-r2/tools/cohort-gate-check.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const { canonicalJson } = await import(pathToFileURL(resolve(ROOT, 'backend/src/knowledge/stars/starContent.js')).href);
const src = readFileSync(ROOT + 'backend/src/knowledge/v3Release/v3Inputs.js', 'utf8').replaceAll('\r\n', '\n').split('\n');
const pick = re => { const hits = src.filter(l => re.test(l)); if (hits.length !== 1) throw Error('GATE_SOURCE_NOT_UNIQUE ' + re); return hits[0].trim(); };
const gateLine = pick(/^\s*const gateOf=n=>n\?\.op==='host_stars'/);
const ifLine = pick(/^\s*if\(solo&&!\(gateOf\(u\.condition\)\|\|u\.condition\?\.op==='or'&&gateOf\(u\.condition\.items\?\.\[0\]\)\)\)fail\('EDITORIAL_OR_ANCHOR'\);$/);
const gate = new Function('u', 'canonicalJson', 'fail', `const solo=true;${gateLine}${ifLine}return 'PASS';`);
const run = u => { try { return gate(u, canonicalJson, m => { throw Error('P2_COHORT_' + m); }); } catch (e) { return e.message; } };
const DIR = 'docs/knowledge/research/v3-p2-batch-br1-units-r2/';
const rows = [];
for (const f of ['huynh-de-units-br1r2.json', 'no-boc-units-br1r2.json', 'tat-ach-units-br1r2.json'])
    for (const u of JSON.parse(readFileSync(ROOT + DIR + f, 'utf8')).units) rows.push({ packet: f, unitId: u.unitId, cohostStarId: u.cohostStarId, gate: run(u) });
for (const f of ['huynh-de-units-br1.json', 'no-boc-units-br1.json', 'tat-ach-units-br1.json'])
    for (const u of JSON.parse(readFileSync(ROOT + 'docs/knowledge/research/v3-p2-batch-br1-units/' + f, 'utf8')).units.filter(x => x.unitId.startsWith('P2:thien_co')))
        rows.push({ packet: 'frozen/' + f, unitId: u.unitId, cohostStarId: u.cohostStarId, gate: run(u) });
for (const r of rows) console.log(JSON.stringify(r));
const ok = rows.filter(r => !r.packet.startsWith('frozen/')).every(r => r.gate === 'PASS' && r.cohostStarId === null) && rows.filter(r => r.packet.startsWith('frozen/')).every(r => r.gate === 'P2_COHORT_EDITORIAL_OR_ANCHOR');
console.log(ok ? 'cohort solo gate: r2 clean units PASS; frozen units fail as reported' : 'cohort solo gate: UNEXPECTED');
process.exit(ok ? 0 : 1);
