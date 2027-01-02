// Phase 13D preparation: the locked, non-sealed Tet input partition only.
// Deliberately independent of the Phase 13A combined baseline/holdout runner.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASELINE = new URL('../../docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json', import.meta.url);
export const TET_ARCHIVE_SHA256 = '37a048542ca5a793616008f25288ec23e710e7f0fad50cc897e3b654f85e0ba1';
export const TET_ARCHIVE_DIGEST = '4f2908abd9d89143f1809bee7b4ba4c1556ccb657335486f7f3d67227c263f5c';
export const sha256 = value => createHash('sha256').update(value).digest('hex');
const dates = [
  ['2027-01-29', '22/12/2026'],
  ['2027-01-30', '23/12/2026'], ['2027-01-31', '24/12/2026'],
  ['2027-02-01', '25/12/2026'], ['2027-02-02', '26/12/2026'],
  ['2027-02-03', '27/12/2026'], ['2027-02-04', '28/12/2026'],
  ['2027-02-05', '29/12/2026'],
  ['2027-02-06', '1/1/2027'], ['2027-02-07', '2/1/2027'],
  ['2027-02-08', '3/1/2027'], ['2027-02-09', '4/1/2027'],
  ['2027-02-10', '5/1/2027'], ['2027-02-11', '6/1/2027'],
  ['2027-02-12', '7/1/2027']
];
const e4bDates = new Set(['2027-02-03', '2027-02-04', '2027-02-05']);
export const lockedDateMatrix = dates.map(([iso, lunarDate], i) => ({
  iso, isControl: i === 0 || i === dates.length - 1, lunarDate,
  canChiYear: lunarDate.endsWith('/2026') ? 'Bính Ngọ' : 'Đinh Mùi',
  certainty: 'COMPUTED',
  e4bStatus: e4bDates.has(iso) ? 'APPROXIMATE_SOLAR_TERM_WINDOW' : 'NO_TET_LAP_XUAN_DIVERGENCE'
}));
const inputId = (iso, hour, gender) => `${iso}|h=${hour}|g=${gender}`;
const representativeHour = hour => hour === 0 || hour === 23 ? hour : hour - ((hour + 1) % 2 === 0 ? 0 : 1);

export function verifyTetArchiveAndPrepare(raw = fs.readFileSync(fileURLToPath(BASELINE))) {
  assert.equal(sha256(raw), TET_ARCHIVE_SHA256, 'exact historical Tet archive bytes changed');
  const doc = JSON.parse(raw);
  assert.equal(doc.deterministicDigest, TET_ARCHIVE_DIGEST);
  assert.deepEqual(doc.dateMatrix, lockedDateMatrix);
  const groups = doc.all338NormalizedGroupSummaries;
  assert.equal(groups.length, 338);
  const byRepresentative = new Map();
  const reportingKeys = new Set();
  for (const row of groups) {
    const { representativeIso: iso, hour, gender, memberCount, groupKey, isLateTy } = row;
    assert.ok(lockedDateMatrix.some(d => d.iso === iso && !d.isControl));
    assert.ok(gender === 1 || gender === -1);
    assert.ok(Number.isInteger(hour) && hour >= 0 && hour <= 23 && representativeHour(hour) === hour);
    assert.equal(isLateTy, hour === 23);
    assert.equal(memberCount, hour === 0 || hour === 23 ? 1 : 2);
    assert.ok(groupKey.endsWith(`|lateTy:${hour === 23 ? 1 : 0}`));
    assert.ok(!reportingKeys.has(groupKey), 'duplicate archived group key');
    reportingKeys.add(groupKey);
    const id = inputId(iso, hour, gender);
    assert.ok(!byRepresentative.has(id), 'duplicate archived representative');
    byRepresentative.set(id, row);
  }
  const priority = [], controls = [], assignedCounts = new Map();
  for (const { iso, isControl } of lockedDateMatrix) {
    const [year, month, day] = iso.split('-').map(Number);
    for (let hour = 0; hour < 24; hour++) for (const gender of [1, -1]) {
      const id = inputId(iso, hour, gender);
      const representativeId = inputId(iso, representativeHour(hour), gender);
      const row = { inputId: id, iso, isControl, input: { year, month, day, hour, gender }, representativeId };
      if (isControl) controls.push(row);
      else {
        const archived = byRepresentative.get(representativeId);
        assert.ok(archived, 'missing archived group member');
        row.expectedReportingKey = archived.groupKey;
        assignedCounts.set(representativeId, (assignedCounts.get(representativeId) ?? 0) + 1);
        priority.push(row);
      }
    }
  }
  for (const [id, row] of byRepresentative) assert.equal(assignedCounts.get(id), row.memberCount);
  assert.equal(priority.length, 624);
  assert.equal(controls.length, 96);
  assert.equal(new Set([...priority, ...controls].map(r => r.inputId)).size, 720);
  assert.equal(new Set(priority.map(r => r.expectedReportingKey.replace(/\|lateTy:[01]$/, ''))).size, 312);
  assert.equal(new Set(controls.map(r => r.representativeId)).size, 52);
  const body = {
    schema: 'b3.phase13d-tet-prepared-inputs/1',
    stage: 'ARCHIVE_AND_INPUT_PARTITION_PREPARED_NOT_POST13C_EVALUATED',
    historicalArchiveSha256: TET_ARCHIVE_SHA256, historicalArchiveDigest: TET_ARCHIVE_DIGEST,
    dateMatrix: lockedDateMatrix,
    counts: { priorityInputs: 624, prioritySlots: 8736, priorityReportingGroups: 338,
      priorityCanonicalKeys: 312, controlsInputs: 96, controlsSlots: 1344, expectedControlsReportingGroups: 52, expectedControlsCanonicalKeys: 48 },
    baselineEmptyMajorGroups: doc.distinctNatalGroups338.emptyMajorGroupsCount,
    baselineEmptyTier1Groups: doc.distinctNatalGroups338.emptyTier1GroupsCount,
    priority, controls
  };
  return { ...body, inputManifestDigest: sha256(JSON.stringify(body)) };
}


// Both clock-hour members must agree exactly on recorded runtime evaluation,
// not merely on their cast key. Only the shard-local row index is excluded;
// compare outcome and palace vectors plus every semantic per-chart field.
export function summarizeTetReportingGroups(rows, assignments, measured, expected) {
  const { outcomeBytes, palaceIndexBytes, perChartRows } = measured;
  assert.equal(outcomeBytes.length, rows.length * 14);
  assert.equal(palaceIndexBytes.length, rows.length * 14);
  assert.equal(perChartRows.length, rows.length);
  const groups = new Map();
  const assignedKeys = new Set(Object.values(assignments));
  assert.equal(Object.keys(assignments).length, assignedKeys.size, 'duplicate reporting key');
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i], groupKey = assignments[row.representativeId];
    assert.ok(groupKey?.endsWith(`|lateTy:${row.input.hour === 23 ? 1 : 0}`));
    assert.equal(row.expectedReportingKey ?? groupKey, groupKey, 'archived group changed');
    const { index: _shardLocalIndex, ...semanticRow } = perChartRows[i];
    const outcome = [...outcomeBytes.slice(i * 14, (i + 1) * 14)];
    const palace = [...palaceIndexBytes.slice(i * 14, (i + 1) * 14)];
    const majorClean = outcome.filter(c => c >= 0 && c <= 3).length;
    assert.ok(outcome.every(c => Number.isInteger(c) && c >= 0 && c <= 7));
    assert.ok(palace.every(c => Number.isInteger(c) && c >= 0 && c < 12));
    assert.equal(semanticRow.majorCleanCount, majorClean, 'major count/vector mismatch');
    assert.ok(Number.isInteger(semanticRow.tier1PalaceCount) && semanticRow.tier1PalaceCount >= 0 && semanticRow.tier1PalaceCount <= 12);
    assert.ok(Number.isInteger(semanticRow.tier1Bitmask) && semanticRow.tier1Bitmask >= 0 && semanticRow.tier1Bitmask < 2 ** 12);
    assert.equal(semanticRow.tier1PalaceCount, semanticRow.tier1Bitmask.toString(2).split('1').length - 1, 'Tier1 count/bitmask mismatch');
    const proof = { outcome, palace, semanticRow };
    const old = groups.get(groupKey);
    if (old) {
      assert.equal(row.representativeId, old.representativeId);
      assert.equal(row.input.gender, old.gender);
      assert.deepEqual(proof, old.proof, `Tet reporting-group member disagreement: ${row.inputId}`);
      old.memberCount++;
    } else {
      groups.set(groupKey, { representativeId: row.representativeId, gender: row.input.gender,
        memberCount: 1, majorClean, tier1Palaces: semanticRow.tier1PalaceCount, proof });
    }
  }
  const canonicalKeys = new Set([...groups.keys()].map(k => k.replace(/\|lateTy:[01]$/, '')));
  assert.equal(groups.size, expected.reportingGroups);
  assert.equal(assignedKeys.size, expected.reportingGroups);
  assert.equal(canonicalKeys.size, expected.canonicalKeys);
  const census = [...groups.entries()].map(([groupKey, group]) => {
    const hour = Number(group.representativeId.split('|h=')[1].split('|')[0]);
    assert.ok(Number.isInteger(hour) && hour >= 0 && hour <= 23 && representativeHour(hour) === hour);
    assert.equal(group.memberCount, hour === 0 || hour === 23 ? 1 : 2, 'Tet reporting-group member count mismatch');
    return { groupKey, representativeId: group.representativeId, gender: group.gender,
      memberCount: group.memberCount, majorClean: group.majorClean, tier1Palaces: group.tier1Palaces };
  });
  function counts(items) {
    return { reportingGroups: items.length, rawInputs: items.reduce((sum, g) => sum + g.memberCount, 0),
      emptyMajorGroups: items.filter(g => g.majorClean === 0).length,
      emptyMajorInputs: items.filter(g => g.majorClean === 0).reduce((sum, g) => sum + g.memberCount, 0),
      emptyTier1Groups: items.filter(g => g.tier1Palaces === 0).length,
      emptyTier1Inputs: items.filter(g => g.tier1Palaces === 0).reduce((sum, g) => sum + g.memberCount, 0) };
  }
  return { ...counts(census), canonicalGroupKeys: canonicalKeys.size,
    byGender: { male: counts(census.filter(g => g.gender === 1)), female: counts(census.filter(g => g.gender === -1)) },
    memberConsensus: 'EXACT_OUTCOME_PALACE_VECTORS_AND_SEMANTIC_ROWS', census };
}
