// Prints the coordinator registration patch for the wave-H packets (PREPARED_PALACE_SOURCES entries with the current packet sha256 and the
// cohort J2 lines, and the registerPalaceUnits.mjs families). Research tooling; changes nothing.
//   node docs/knowledge/research/v3-p2-wave-h-br-units/tools/print-patch.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { PALACES } from '../units.src.mjs';
import { cohortIdOf, cohortLines } from '../../../../engineering/release-preparation/wave-h-br-units/build-candidates.mjs';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const RD = 'docs/knowledge/research/v3-p2-wave-h-br-units/';
const lf = p => readFileSync(ROOT + p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
export function patch() {
    const sources = [], families = [];
    for (const [palace, cfg] of Object.entries(PALACES)) {
        const packet = JSON.parse(lf(RD + cfg.file)), ids = packet.units.map(u => u.unitId);
        sources.push(` '${cohortIdOf(palace)}':{ids:${JSON.stringify(ids).replaceAll('"', "'")},lines:${JSON.stringify(cohortLines(packet, palace))},soloIds:${JSON.stringify(ids).replaceAll('"', "'")},\n  units:{path:'${RD}${cfg.file}',sha256:'${sha(lf(RD + cfg.file))}'}},`);
        families.push(`{id:'${palace.replace('_', '')}whb',palace:'${palace}',packetRef:\`\${R}v3-p2-wave-h-br-units/${cfg.file}\`}`);
    }
    return { sources: sources.join('\n'), families: families.join(',') };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { const p = patch(); console.log(p.sources); console.log(p.families); }
