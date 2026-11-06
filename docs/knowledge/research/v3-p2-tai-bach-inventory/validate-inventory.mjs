#!/usr/bin/env node
// Research CI for the Tài Bạch inventory packet: re-runs the engine
// enumeration and the matrix build in --check mode, re-locates every unit
// verbatim in the J2 transcription, and asserts that no release state is
// claimed anywhere in the packet.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const p = n => fileURLToPath(new URL(n, import.meta.url));
const problems = [];
for (const s of ['enumerate-host-patterns.mjs', 'build-matrix.mjs']) {
  try { execFileSync(process.execPath, [p(s), '--check'], { stdio: 'pipe' }); } catch (e) { problems.push(`${s} --check: ${String(e.stderr || e.message).trim()}`); }
}
const triage = JSON.parse(readFileSync(p('units-triage.json'), 'utf8'));
const matrix = JSON.parse(readFileSync(p('matrix.json'), 'utf8'));
const hosts = JSON.parse(readFileSync(p('host-patterns.json'), 'utf8'));
const j2 = readFileSync(p('../juan2-palace/foundational-family-packet/derived-juan2.txt'), 'utf8').replace(/\r\n/g, '\n').split('\n');
const ids = new Set();
for (const u of triage.units) {
  if (ids.has(u.unitId)) problems.push(`duplicate ${u.unitId}`); ids.add(u.unitId);
  if (u.source.line < 633 || u.source.line > 662) problems.push(`${u.unitId} outside 財帛宮 L633-662`);
  if (!j2[u.source.line - 1]?.includes(u.verbatim)) problems.push(`${u.unitId} verbatim not on J2:${u.source.line}`);
  if (u.sourceVerified !== false) problems.push(`${u.unitId} claims sourceVerified`);
  if (u.disposition !== 'EXECUTABLE_NOW' && !u.blockerDecisions.length) problems.push(`${u.unitId} has no blocker decision`);
}
if (triage.units.length !== 75) problems.push(`expected 75 units, got ${triage.units.length}`);
if (hosts.counts.singles !== 14 || hosts.counts.pairs !== 24 || hosts.counts.vcdConfigs !== 24) problems.push(`unexpected host-pattern counts ${JSON.stringify(hosts.counts)}`);
for (const row of [...matrix.stars, ...matrix.pairs, ...matrix.vcd]) {
  if (row.sourceVerified !== false || row.realChartVerified !== false) problems.push('a matrix row claims verification');
  for (const k of ['authored', 'compiled', 'registered', 'approved', 'released']) if (row[k] !== 0) problems.push(`a matrix row claims ${k}`);
}
if (matrix.metrics.publicUnits !== 0) problems.push('publicUnits must be 0');
if (matrix.vcd.some(v => !v.blockerDecisions.includes('D-5 S3'))) problems.push('VCD borrowing must stay blocked by D-5 S3');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`tai-bach inventory OK: ${triage.units.length} units, ${matrix.stars.length} stars, ${matrix.pairs.length} pairs, ${matrix.vcd.length} VCD configs`);
