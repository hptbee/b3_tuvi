import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const matrix = JSON.parse(readFileSync(resolve(here, 'matrix.json'), 'utf8'));
const leads = JSON.parse(readFileSync(resolve(here, 'source-leads.json'), 'utf8'));
const readme = readFileSync(resolve(here, 'README.md'), 'utf8');

test('build-matrix.mjs --check exits 0 against committed matrix.json and current main inputs', () => {
  const stdout = execFileSync(process.execPath, [resolve(here, 'build-matrix.mjs'), '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.match(stdout, /Verified 30 stars and 360 cells/);
});

test('30-star matrix preserves exact unit/cell counts, overlaps, retractions, and normalized contracts', () => {
  assert.equal(matrix.schema, 'b3.supporting-thirty-campaign-matrix/1');
  assert.equal(matrix.status, 'HISTORICAL_TRIAGE_NOT_REVIEW_OR_RELEASE');
  assert.equal(matrix.stars.length, 30);
  assert.equal(matrix.palaces.length, 12);
  assert.equal(matrix.cells.length, 360);
  for (const star of matrix.stars) assert.ok(getStarById(star), `valid starId: ${star}`);
  for (const palace of matrix.palaces) assert.ok(PALACE_FUNCTION_ORDER.includes(palace), `valid palaceId: ${palace}`);

  const prepCells = matrix.cells.filter((c) => c.preparedCohortUnits.length > 0);
  const prepUnits = matrix.cells.flatMap((c) => c.preparedCohortUnits);
  const specCells = matrix.cells.filter((c) => c.authoredSpecUnits.length > 0);
  const specUnits = matrix.cells.flatMap((c) => c.authoredSpecUnits);
  assert.equal(prepUnits.length, 105);
  assert.equal(prepCells.length, 100);
  assert.equal(specUnits.length, 2);
  assert.equal(specCells.length, 2);
  assert.equal(
    prepCells.filter((c) => c.authoredSpecUnits.length > 0).length,
    0,
    'prepared cohorts and authoredSpecUnits stay disjoint',
  );

  const relCells = matrix.cells.filter((c) => c.registeredUnits.some((u) => u.publication === 'released'));
  const withCells = matrix.cells.filter((c) => c.registeredUnits.some((u) => u.publication !== 'released'));
  assert.equal(relCells.length, 9);
  assert.equal(withCells.length, 1);

  const diaKiep = matrix.cells.find((c) => c.cell === 'dia_kiep:menh');
  assert.ok(diaKiep.preparedCohortUnits.length > 0 && diaKiep.registeredUnits.some((u) => u.publication === 'released'));
  const locTon = matrix.cells.find((c) => c.cell === 'loc_ton:dien_trach');
  assert.ok(locTon.preparedCohortUnits.length > 0 && locTon.registeredUnits.some((u) => u.publication === 'withheld'));

  const expectedRetracted = [
    'co_than:dien_trach',
    'co_than:phu_mau',
    'co_than:phu_the',
    'co_than:tu_tuc',
    'hong_loan:no_boc',
  ];
  const actualRetracted = matrix.cells.filter((c) => c.historicalSourceRetracted).map((c) => c.cell).sort();
  assert.deepEqual(actualRetracted, expectedRetracted);
  for (const key of expectedRetracted) {
    const row = matrix.cells.find((c) => c.cell === key);
    assert.ok(Array.isArray(row.retractionBasis) && row.retractionBasis.length > 0, `${key} carries retractionBasis`);
  }

  for (const c of matrix.cells) {
    assert.ok(
      c.earlierStatuses && typeof c.earlierStatuses === 'object' && !Array.isArray(c.earlierStatuses),
      `${c.cell} earlierStatuses must be a wave-keyed object`,
    );
    assert.ok(
      c.requiredContracts.every((id) => !id.includes('#')),
      `${c.cell} requiredContracts must contain bare contract IDs only: ${JSON.stringify(c.requiredContracts)}`,
    );
  }

  for (const specCell of ['thien_hinh:menh', 'thien_dieu:menh']) {
    const row = matrix.cells.find((c) => c.cell === specCell);
    assert.deepEqual(row.requiredContracts, ['MDC-SUPCTX/1']);
    assert.ok(row.pendingDecisions.includes('MDC-SUPCTX/1#SUP-ZONE'));
  }
});

test('source-leads.json remains unverified discovery-only and README relative links resolve', () => {
  assert.equal(leads.schema, 'b3.supporting-thirty-discovery-leads/1');
  assert.equal(leads.status, 'DISCOVERY_ONLY_NOT_SOURCE_READY');
  assert.equal(leads.sourceAuthentication, 'UNRESOLVED');
  assert.equal(leads.rights, 'UNRESOLVED');
  assert.equal(leads.newCandidates, 0);
  assert.equal(leads.publication, 'NONE');
  for (const lead of leads.leads) {
    if (lead.existingLeadPacket) {
      assert.ok(existsSync(resolve(root, lead.existingLeadPacket)), `missing existingLeadPacket: ${lead.existingLeadPacket}`);
    }
  }
  for (const m of readme.matchAll(/\]\((\.\.?\/[^)#\s]+)\)/g)) {
    assert.ok(existsSync(resolve(here, m[1])), `broken relative README link: ${m[1]}`);
  }
});
