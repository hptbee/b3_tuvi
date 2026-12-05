// Verify the observable placement for the J3:330 research lead. This creates no interpretation.
import assert from 'node:assert/strict';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';

const relevant = ['thai_am', 'van_khuc', 'van_xuong'];
const controls = [
  { label: 'conjunction', year: 1970, month: 2, day: 13, hour: 20, expected: ['thai_am', 'van_khuc'] },
  { label: 'host-only', year: 1970, month: 1, day: 8, hour: 6, expected: ['thai_am'] },
  { label: 'different-literary-star', year: 1970, month: 1, day: 1, hour: 20, expected: ['thai_am', 'van_xuong'] },
  { label: 'uncertain-calendar', year: 1967, month: 7, day: 7, hour: 8, expected: null },
];
for (const { label, expected, ...date } of controls) {
  const { normalizedChart, calendar } = castLocalChart({ ...date, gender: 1 });
  assert.ok(normalizedChart.ok, label);
  const palace = normalizedChart.palaces.find(({ functionId }) => functionId === 'phu_the');
  assert.ok(palace, label);
  if (expected === null) {
    assert.equal(calendar.certainty, 'BOUNDARY_UNCERTAIN', label);
  } else {
    assert.equal(calendar.certainty, 'COMPUTED', label);
    const placements = palace.stars.map(({ starId }) => starId).filter((id) => relevant.includes(id)).sort();
    assert.deepEqual(placements, expected, label);
  }
  console.log(label + ' PASS');
}
