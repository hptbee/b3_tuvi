import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateDraftPlacement } from './evaluate-draft-placement.mjs';
import candidate from './candidate.json' with { type: 'json' };

const birth = (year, month, day, hour) => ({ year, month, day, hour, gender: 1 });
const positive = birth(1970, 2, 13, 20);
const root = new URL('../../../../', import.meta.url);
const sourceBytes = (path) => readFileSync(new URL(path, root));

const controls = [
  ['conjunction', positive, 'phu_the', 'phu_the', false, 'MATCH'],
  ['host with Văn Khúc elsewhere', birth(1970, 1, 8, 6), 'phu_the', 'tu_tuc', false, 'NO_MATCH'],
  ['Văn Xương substitution', birth(1970, 1, 1, 20), 'phu_the', 'menh', true, 'NO_MATCH'],
  ['Văn Khúc at trine', birth(1967, 1, 1, 2), 'phu_the', 'thien_di', true, 'NO_MATCH'],
  ['Văn Khúc opposite', birth(1967, 1, 10, 0), 'phu_the', 'quan_loc', true, 'NO_MATCH'],
  ['different major-star hosts with Văn Khúc', birth(1970, 1, 1, 6), 'phu_mau', 'phu_the', true, 'NO_MATCH'],
];

for (const [label, input, taiYinPalace, wenQuPalace, wenChangAtSpouse, expected] of controls) {
  test(label, () => {
    const { normalizedChart: chart } = castLocalChart(input);
    assert.equal(chart.calendar.certainty, 'COMPUTED');
    const occupied = (id) => chart.palaces.find((palace) => palace.stars.some((star) => star.starId === id))?.functionId;
    assert.equal(occupied('thai_am'), taiYinPalace);
    assert.equal(occupied('van_khuc'), wenQuPalace);
    assert.equal(occupied('van_xuong') === 'phu_the', wenChangAtSpouse);
    assert.deepEqual(evaluateDraftPlacement(input), { status: expected, reason: null });
  });
}

test('boundary uncertainty defeats an apparent conjunction', () => {
  const input = birth(2117, 2, 13, 20);
  const { normalizedChart: chart } = castLocalChart(input);
  const spouse = chart.palaces.find((palace) => palace.functionId === 'phu_the');
  const placement = spouse.stars.map(({ starId }) => starId);
  assert.ok(placement.includes('thai_am') && placement.includes('van_khuc'));
  assert.deepEqual(evaluateDraftPlacement(input), { status: 'UNRESOLVED', reason: 'CALENDAR_UNCERTAIN' });
});

test('missing or conflicting source evidence defeats a positive cast', () => {
  const alteredSource = candidate.sources[0];
  assert.deepEqual(evaluateDraftPlacement(positive, (path) => {
    if (path === alteredSource.path) throw new Error('Missing fixture');
    return sourceBytes(path);
  }), { status: 'UNRESOLVED', reason: 'SOURCE_UNAVAILABLE' });
  assert.deepEqual(evaluateDraftPlacement(positive, (path) => {
    const bytes = sourceBytes(path);
    return path === alteredSource.path ? Buffer.from(bytes.toString('utf8').replace(alteredSource.core, '太陰同文昌於妻宮蟾宮折桂')) : bytes;
  }), { status: 'UNRESOLVED', reason: 'SOURCE_CONFLICT_OR_DRIFT' });
});

test('caller-supplied chart facts cannot create a match', () => {
  assert.deepEqual(evaluateDraftPlacement({ ...positive, month: 13, normalizedChart: castLocalChart(positive).normalizedChart }),
    { status: 'UNRESOLVED', reason: 'INVALID_BIRTH_INPUT' });
  let getterRan = false;
  const accessor = { ...positive, get hour() { getterRan = true; return 20; } };
  assert.deepEqual(evaluateDraftPlacement(accessor), { status: 'UNRESOLVED', reason: 'INVALID_BIRTH_INPUT' });
  assert.equal(getterRan, false);
});
