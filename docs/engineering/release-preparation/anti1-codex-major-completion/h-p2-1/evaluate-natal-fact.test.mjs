import assert from 'node:assert/strict';
import test from 'node:test';
import witnesses from '../../../../knowledge/research/v3-m3-menh-wave1a-units/witnesses.json' with { type: 'json' };
import { castLocalChart } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateNatalCondition, evaluateNatalFact } from './evaluate-natal-fact.mjs';

const cast = (suffix, id) => witnesses.units['P2M3:pha_quan:menh:' + suffix].find((witness) => witness.id === id).cast;

test('J2:379 single-palace fact distinguishes Thân cư Mệnh from a chart with Phá Quân at Mệnh and Thân elsewhere', () => {
  const leaf = { op: 'body_palace', target: 'menh' };
  assert.deepEqual(evaluateNatalFact(leaf, cast('22', 'pos_body')), { status: 'MATCH', reason: null });
  assert.deepEqual(evaluateNatalFact(leaf, cast('22', 'unres_not_body')), { status: 'NO_MATCH', reason: null });
  assert.deepEqual(evaluateNatalFact({ ...leaf, target: 'tai_bach' }, cast('22', 'unres_not_body')),
    { status: 'MATCH', reason: null });
  const uncertain = { day: 7, month: 7, year: 1967, hour: 8, gender: 1 };
  assert.deepEqual(evaluateNatalFact({ ...leaf, target: 'tai_bach' }, uncertain),
    { status: 'UNRESOLVED', reason: 'CALENDAR_UNCERTAIN' });
});

test('Lunar birth-year branch distinguishes matching, nonmatching and calendar-uncertain casts', () => {
  const leaf = { op: 'birth_year_branch', branches: ['Dần'] };
  assert.deepEqual(evaluateNatalFact(leaf, cast('06', 'pos_dan')), { status: 'MATCH', reason: null });
  assert.deepEqual(evaluateNatalFact(leaf, cast('06', 'unres_other_year')), { status: 'NO_MATCH', reason: null });
  assert.deepEqual(evaluateNatalFact({ ...leaf, branches: ['Tí', 'Sửu', 'Dần'] }, cast('06', 'pos_dan')),
    { status: 'MATCH', reason: null });
  const uncertain = { day: 1, month: 2, year: 2117, hour: 8, gender: 1 };
  assert.deepEqual(evaluateNatalFact({ ...leaf, branches: ['Tí'] }, uncertain),
    { status: 'UNRESOLVED', reason: 'CALENDAR_UNCERTAIN' });
});

test('Malformed literals and caller-supplied facts cannot manufacture matches', () => {
  const input = cast('22', 'pos_body');
  const malformed = { status: 'UNRESOLVED', reason: 'INVALID_LEAF' };
  for (const target of ['than', 'Thân', 'chu_than', 2, null]) {
    assert.deepEqual(evaluateNatalFact({ op: 'body_palace', target }, input), malformed);
  }
  assert.deepEqual(evaluateNatalFact({ op: 'body_palace', target: 'menh', certainty: 'COMPUTED' }, input), malformed);
  assert.deepEqual(evaluateNatalFact({ op: 'birth_year_branch', branches: ['Dần', 'Dần'] }, input), malformed);
  let getterRan = false;
  const hostile = { op: 'body_palace', get target() { getterRan = true; return 'menh'; } };
  assert.deepEqual(evaluateNatalFact(hostile, input), malformed);
  assert.equal(getterRan, false);
  const spoofed = { ...cast('22', 'unres_not_body'), calendar: 'COMPUTED', thanPalaceId: 'menh' };
  assert.deepEqual(evaluateNatalFact({ op: 'body_palace', target: 'menh' }, spoofed),
    { status: 'UNRESOLVED', reason: 'INVALID_BIRTH_INPUT' });
});

test('private natal conditions compose actual host occupancy and Thân without weakening closed input checks', () => {
  const host = { op: 'host_stars', target: 'menh', stars: ['pha_quan'], mode: 'includes' };
  const body = { op: 'body_palace', target: 'menh' };
  const condition = { op: 'and', items: [host, body] };
  assert.equal(evaluateNatalCondition(condition, cast('22', 'pos_body')).status, 'MATCH');
  assert.equal(evaluateNatalCondition(condition, cast('22', 'unres_not_body')).status, 'NO_MATCH');
  assert.deepEqual(evaluateNatalCondition({ op: 'or', items: [host, { ...body, target: 'invalid' }] }, cast('22', 'pos_body')),
    { status: 'UNRESOLVED', reason: 'INVALID_LEAF' });
});

test('actual casts across the 2023 leap-month boundary keep the calendar-selected body and year facts', () => {
  const body = { op: 'body_palace', target: 'tai_bach' };
  const year = { op: 'birth_year_branch', branches: ['Mão'] };
  for (const [day, leap] of [[21, false], [22, true]]) {
    const birth = { day, month: 3, year: 2023, hour: 8, gender: 1 };
    assert.equal(castLocalChart(birth).lunarInfo.isLeapMonth, leap);
    assert.equal(evaluateNatalCondition({ op: 'and', items: [body, year] }, birth).status, 'MATCH');
  }
});
