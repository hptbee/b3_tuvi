#!/usr/bin/env node
// Gate-closed (production authority, no adoption record) cross-wave evaluation of EVERY unit of one Mệnh cell on the
// positive witness casts named by the decision packet. Read-only evidence tool; writes stdout only.
//   node docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/tools/cell-scan.mjs > cell-scan.json
// It shows which other units of the same cell stay UNRESOLVED on the chart where a decision would lift a unit: the
// polarity-disclosure input for any later editorial review. It is not a simulation and changes no outcome.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
export const PACKET = 'docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/decision-packet.json';
const imp = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

export async function scan(packet) {
    const { loadP2Wave1 } = await imp('backend/src/knowledge/semantics/interpretationV3/p2Wave1.js');
    const { loadP2Wave2 } = await imp('backend/src/knowledge/semantics/interpretationV3/p2Wave2.js');
    const { prepareV3Chart } = await imp('backend/src/knowledge/semantics/interpretationV3/applicability.js');
    const { castLocalChart, LOCAL_PROFILE } = await imp('backend/src/knowledge/semantics/interpretationV3/natalCast.js');
    const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
    const { evaluateP2CrossWaveCell } = await imp('backend/src/knowledge/semantics/interpretationV3/crossWave.js');
    const wave1 = loadP2Wave1(ROOT), wave2 = loadP2Wave2(ROOT, wave1), registries = [wave1.registry, wave2.registry];
    const scans = [];
    for (const target of packet.cellScanTargets) {
        const cast = castLocalChart(target.cast);
        const chart = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(target.cast.hour) }).handle;
        const menh = cast.normalizedChart.palaces.find((p) => p.functionId === 'menh');
        const out = evaluateP2CrossWaveCell(registries, chart, 'menh', target.starId, { calendarCertainty: cast.calendar.certainty });
        const byResult = {};
        if (out.state === 'evaluated') for (const u of out.units) (byResult[u.applicability?.result ?? 'NO_ROW'] ??= []).push(u.unitId);
        for (const k of Object.keys(byResult)) byResult[k].sort();
        scans.push({ starId: target.starId, forUnit: target.forUnit, cast: target.cast, calendarCertainty: cast.calendar.certainty, state: out.state,
            menhBranch: menh.branchName, menhMain: menh.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
            birthStem: cast.normalizedChart.lunar.canName, byResult: Object.fromEntries(Object.entries(byResult).sort(([a], [b]) => (a < b ? -1 : 1))) });
    }
    const body = { schema: 'b3.menh-cohort-a-cell-scan/1', gate: 'CLOSED', command: 'node docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/tools/cell-scan.mjs', scans };
    return { ...body, contentSha256: createHash('sha256').update(JSON.stringify(body)).digest('hex') };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const packet = JSON.parse(fs.readFileSync(resolve(ROOT, PACKET), 'utf8'));
    process.stdout.write(`${JSON.stringify(await scan(packet), null, 1)}\n`);
}
