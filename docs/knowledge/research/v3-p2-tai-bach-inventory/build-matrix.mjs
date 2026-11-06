#!/usr/bin/env node
// Research-only. Derives matrix.json from units-triage.json (research triage)
// and host-patterns.json (engine enumeration). No release state is read from
// or written to backend artifacts: J2-derived Tài Bạch main-star units have no
// authored, compiled, registered, approved or released record, so those
// columns are 0/false by construction and the validator asserts that.
//
//   node docs/knowledge/research/v3-p2-tai-bach-inventory/build-matrix.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const p = n => fileURLToPath(new URL(n, import.meta.url));
const read = n => JSON.parse(readFileSync(p(n), 'utf8'));
const triage = read('units-triage.json');
const hosts = read('host-patterns.json');
const D = ['EXECUTABLE_NOW', 'SOURCE_LIMITED', 'BLOCKED'];
const count = us => Object.fromEntries(D.map(d => [d, us.filter(u => u.disposition === d).length]));
const union = us => [...new Set(us.flatMap(u => u.blockerDecisions))].sort();
const pipeline = { sourceLocated: false, sourceVerified: false, authored: 0, compiled: 0, realChartVerified: false, registered: 0, approved: 0, released: 0 };
const roll = (us, c) => c.EXECUTABLE_NOW ? 'EXECUTABLE_NOW' : c.SOURCE_LIMITED ? 'SOURCE_LIMITED' : 'BLOCKED';

const stars = hosts.singles.map(s => {
  const star = s.stars[0];
  const all = triage.units.filter(u => u.host === star);
  const solo = all.filter(u => u.cohost === null);
  const c = count(solo);
  const noEntry = all.length === 0;
  return {
    star, validBranches: Object.keys(s.branches), witnesses: s.branches,
    ...pipeline, sourceLocated: !noEntry,
    entryUnits: count(all), soloUnits: c, soloUnitIds: solo.map(u => u.unitId),
    disposition: noEntry ? 'BLOCKED' : roll(solo, c),
    blockerDecisions: noEntry ? ['NO_SOURCE_ENTRY'] : (c.EXECUTABLE_NOW ? [] : union(solo)),
    note: noEntry ? 'No own entry in J2 L633-662 (audit H3); selecting this star shows the neutral unavailable message.' : null,
  };
});

const map = { A: 'EXECUTABLE_NOW', 'A-partial': 'EXECUTABLE_NOW', B: 'SOURCE_LIMITED', C: 'SOURCE_LIMITED', BLOCKED: 'BLOCKED' };
const pairs = hosts.pairs.map(h => {
  const key = h.stars.join('+');
  const r = triage.pairRulings.find(x => x.pair === key);
  if (!r) throw new Error(`no pair ruling for ${key}`);
  const us = triage.units.filter(u => u.cohost && h.stars.includes(u.host) && u.cohost.replace(/[?]/g, '').split('|').some(c => h.stars.includes(c)));
  const disposition = map[r.auditH];
  if (!disposition) throw new Error(`unknown class ${r.auditH}`);
  const blocked = us.filter(u => u.disposition !== 'EXECUTABLE_NOW');
  return {
    pair: key, validBranches: Object.keys(h.branches), witnesses: h.branches,
    ...pipeline, sourceLocated: us.length > 0,
    classAgentE: r.agentE, classAuditH: r.auditH, partial: r.auditH === 'A-partial',
    units: count(us), unitIds: us.map(u => u.unitId),
    disposition,
    blockerDecisions: us.length === 0 ? ['NO_PAIR_CLAUSE_IN_SOURCE'] : disposition === 'EXECUTABLE_NOW' && !blocked.length ? [] : union(blocked),
  };
});

const vcd = hosts.vcd.map(v => ({
  tuViBranch: v.tuViBranch, taiBachBranch: v.taiBachBranch, oppositePhucDuc: v.oppositePhucDuc, witness: v.witness,
  ...pipeline,
  readings: [
    { reading: 'VCD status statement (no main star; borrowing unresolved)', disposition: 'EXECUTABLE_NOW', blockerDecisions: [] },
    { reading: 'auxiliary-star occupant clauses J2:653-661', disposition: 'EXECUTABLE_NOW', blockerDecisions: [], note: 'separate supporting-star units; not counted here' },
    { reading: 'main-star borrowing through Phúc Đức', disposition: 'BLOCKED', blockerDecisions: ['D-5 S3'] },
  ],
  disposition: 'BLOCKED', blockerDecisions: ['D-5 S3'],
}));

const tally = rows => count(rows);
const out = {
  schema: 'b3.tai-bach-coverage-matrix/1', scope: 'RESEARCH_ONLY', method: 'NONE', releaseAuthority: 'NONE',
  source: triage.source,
  columns: ['validConfig', 'sourceLocated', 'sourceVerified', 'authored', 'compiled', 'realChartVerified', 'registered', 'approved', 'released', 'disposition', 'blockerDecisions'],
  dispositionRule: 'EXECUTABLE_NOW = at least one unit could be authored under existing gates; SOURCE_LIMITED = source wording limits encoding; BLOCKED = an open decision gates every unit. Dispositions are research triage only.',
  metrics: {
    starCells: { total: stars.length, sourceLocated: stars.filter(s => s.sourceLocated).length, sourceVerified: 0, released: 0, byDisposition: tally(stars.map(s => ({ disposition: [s.entryUnits.EXECUTABLE_NOW ? 'EXECUTABLE_NOW' : s.entryUnits.SOURCE_LIMITED ? 'SOURCE_LIMITED' : 'BLOCKED'][0] }))) },
    singleStarPatterns: { patterns: stars.length, branchCells: stars.reduce((n, s) => n + s.validBranches.length, 0), released: 0, byDisposition: tally(stars) },
    pairPatterns: { patterns: pairs.length, branchCells: pairs.reduce((n, s) => n + s.validBranches.length, 0), released: 0, byDisposition: tally(pairs), fullyA: pairs.filter(x => x.classAuditH === 'A').length, partialA: pairs.filter(x => x.partial).length },
    vcd: { configs: vcd.length, statusExecutable: vcd.length, borrowingBlocked: vcd.length, released: 0 },
    clauseUnits: { total: triage.units.length, byDisposition: triage.counts.byDisposition, rejected: triage.rejected.length },
    publicUnits: 0,
  },
  stars, pairs, vcd,
};
const text = `${JSON.stringify(out, null, 1)}\n`;
if (process.argv.includes('--check')) {
  if (readFileSync(p('matrix.json'), 'utf8').replace(/\r\n/g, '\n') !== text) { console.error('matrix.json is stale'); process.exit(1); }
  console.log('matrix.json up to date', JSON.stringify(out.metrics));
} else { writeFileSync(p('matrix.json'), text); console.log('wrote matrix.json', JSON.stringify(out.metrics)); }
