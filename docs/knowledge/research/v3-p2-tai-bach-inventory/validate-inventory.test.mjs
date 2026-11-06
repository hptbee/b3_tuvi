import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const p = n => fileURLToPath(new URL(n, import.meta.url));
const json = n => JSON.parse(readFileSync(p(n), 'utf8'));
const { castLocalChart } = await import(new URL('../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js', import.meta.url));
const tbMajors = w => {
  const [year, month, day] = w.solar.split('-').map(Number);
  const P = castLocalChart({ day, month, year, hour: w.hour, gender: w.gender }).normalizedChart.palaces;
  const tb = P.find(x => x.functionId === 'tai_bach');
  return { branch: tb.branchName, majors: tb.stars.filter(s => s.category === 'chinh_tinh').map(s => s.starId).sort(), P };
};

test('packet validator passes on the committed files', () => {
  execFileSync(process.execPath, [p('validate-inventory.mjs')], { stdio: 'pipe' });
});

test('every single and pair witness re-casts to its configuration', () => {
  const h = json('host-patterns.json');
  for (const e of [...h.singles, ...h.pairs]) for (const [branch, w] of Object.entries(e.branches)) {
    const r = tbMajors(w);
    assert.equal(r.branch, branch);
    assert.deepEqual(r.majors, e.stars);
  }
});

test('every VCD witness re-casts to an empty-main-star Tài Bạch at the recorded Tử Vi branch', () => {
  for (const v of json('host-patterns.json').vcd) {
    const r = tbMajors(v.witness);
    assert.equal(r.branch, v.taiBachBranch);
    assert.deepEqual(r.majors, []);
    assert.equal(r.P.find(x => x.stars.some(s => s.starId === 'tu_vi')).branchName, v.tuViBranch);
  }
});

test('no release state is claimed and the headline metrics hold', () => {
  const m = json('matrix.json');
  assert.equal(m.metrics.publicUnits, 0);
  assert.deepEqual(m.metrics.clauseUnits.byDisposition, { EXECUTABLE_NOW: 29, SOURCE_LIMITED: 12, BLOCKED: 34 });
  assert.equal(m.metrics.pairPatterns.fullyA, 10);
  assert.equal(m.metrics.pairPatterns.partialA, 3);
  assert.ok(m.stars.find(s => s.star === 'that_sat').blockerDecisions.includes('NO_SOURCE_ENTRY'));
});
