#!/usr/bin/env node
// Research-only. Enumerates the main-star host patterns that occur in the
// Tài Bạch (tai_bach) function palace by casting real charts with the B3
// engine (castLocalChart). Every witness is the first chart in a fixed,
// deterministic sample that produced that configuration; nothing is
// hardcoded. Writes host-patterns.json; `--check` re-runs and fails if the
// committed file differs.
//
//   node docs/knowledge/research/v3-p2-tai-bach-inventory/enumerate-host-patterns.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = new URL('./', import.meta.url);
const { castLocalChart } = await import(new URL('../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js', import.meta.url));

const SAMPLE = Object.freeze({
  fromUtc: '1960-01-01', days: 731, hours: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22], genders: [1, -1],
});
const majors = p => p.stars.filter(s => s.category === 'chinh_tinh').map(s => s.starId).sort();
const singles = new Map(), pairs = new Map(), vcd = new Map();
let casts = 0;
const start = Date.parse(`${SAMPLE.fromUtc}T00:00:00Z`);
for (let d = 0; d < SAMPLE.days; d++) {
  const dt = new Date(start + d * 864e5);
  for (const hour of SAMPLE.hours) for (const gender of SAMPLE.genders) {
    const input = { day: dt.getUTCDate(), month: dt.getUTCMonth() + 1, year: dt.getUTCFullYear(), hour, gender };
    const c = castLocalChart(input); casts++;
    const P = c.normalizedChart.palaces;
    const tb = P.find(p => p.functionId === 'tai_bach');
    const ids = majors(tb);
    const witness = { solar: dt.toISOString().slice(0, 10), hour, gender, lunar: c.lunarInfo ? `${c.lunarInfo.lunarDay}/${c.lunarInfo.lunarMonth}${c.lunarInfo.isLeapMonth ? 'L' : ''}` : null };
    if (ids.length > 2) throw new Error(`more than two main stars in tai_bach: ${ids.join('+')}`);
    if (ids.length === 0) {
      const tv = P.find(p => p.stars.some(s => s.starId === 'tu_vi'));
      const pd = P.find(p => p.functionId === 'phuc_duc');
      const key = `${tv.branchName}|${tb.branchName}`;
      if (!vcd.has(key)) vcd.set(key, { tuViBranch: tv.branchName, taiBachBranch: tb.branchName, oppositePhucDuc: { branch: pd.branchName, majors: majors(pd) }, taiBachAuxStars: tb.stars.map(s => s.starId).sort(), witness });
      continue;
    }
    const map = ids.length === 1 ? singles : pairs;
    const key = ids.join('+');
    if (!map.has(key)) map.set(key, { stars: ids, branches: {} });
    const e = map.get(key);
    if (!e.branches[tb.branchName]) e.branches[tb.branchName] = witness;
  }
}
const sortBranches = e => ({ ...e, branches: Object.fromEntries(Object.entries(e.branches).sort(([a], [b]) => a.localeCompare(b))) });
const byKey = m => [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
const out = {
  schema: 'b3.tai-bach-host-patterns/1',
  scope: 'RESEARCH_ONLY',
  palace: 'tai_bach (function palace)',
  engine: 'castLocalChart (backend/src/knowledge/semantics/interpretationV3/natalCast.js)',
  sample: SAMPLE,
  witnessRule: 'first chart in sample order (day, hour, gender) producing the configuration; re-cast with castLocalChart to reproduce',
  casts,
  counts: { singles: singles.size, singleBranchCells: byKey(singles).reduce((n, e) => n + Object.keys(e.branches).length, 0), pairs: pairs.size, pairBranchCells: byKey(pairs).reduce((n, e) => n + Object.keys(e.branches).length, 0), vcdConfigs: vcd.size },
  singles: byKey(singles).map(sortBranches),
  pairs: byKey(pairs).map(sortBranches),
  vcd: byKey(vcd),
};
const text = `${JSON.stringify(out, null, 1)}\n`;
const target = fileURLToPath(new URL('host-patterns.json', here));
if (process.argv.includes('--check')) {
  const committed = readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
  if (committed !== text) { console.error('host-patterns.json differs from a fresh enumeration'); process.exit(1); }
  console.log(`host-patterns.json reproduced: ${JSON.stringify(out.counts)} from ${casts} casts`);
} else {
  writeFileSync(target, text);
  console.log(`wrote host-patterns.json: ${JSON.stringify(out.counts)} from ${casts} casts`);
}
