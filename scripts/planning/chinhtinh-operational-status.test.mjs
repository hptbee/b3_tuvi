import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { operationalStatusOf } from './chinhtinh-operational-status.mjs';

const cell = { star: 'thai_duong', palace: 'menh', cls: 'NO_OPEN_DOMAIN_DECISION' };
const unit = (properties) => ({ star: cell.star, palace: cell.palace, ...properties });

test('static eligibility does not assert chart service or runtime authorization', () => {
  assert.equal(operationalStatusOf(cell, [unit({ publication: 'released', runtime: 'yes (derived)' })]), 'STATIC_RUNTIME_ELIGIBLE');
  assert.equal(operationalStatusOf(cell, [unit({ publication: 'released', runtime: 'unknown' })]), 'RELEASED');
});

test('an absent or stale decision does not establish review readiness', () => {
  assert.equal(operationalStatusOf(cell, [unit({ publication: 'withheld', aiState: null })]), 'REGISTERED_WITHHELD');
  assert.equal(operationalStatusOf(cell, [unit({ publication: 'withheld', aiState: { decision: 'approved', current: false } })]), 'REGISTERED_WITHHELD');
  assert.equal(operationalStatusOf(cell, [unit({ publication: 'withheld', aiState: { decision: 'rejected', current: true } })]), 'ANY_LAST_REVIEW_REJECTED');
  assert.equal(operationalStatusOf(cell, [unit({ publication: 'withheld', aiState: { decision: 'approved', current: true } })]), 'ANY_LAST_REVIEW_APPROVED');
});

test('research without a registered record is never labelled authored', () => {
  assert.equal(operationalStatusOf({ ...cell, cls: 'SOURCE_READY_NEEDS_IMPLEMENTATION' }, []), 'SOURCE_RESEARCH');
  assert.equal(operationalStatusOf({ ...cell, cls: 'BLOCKED_D1' }, []), 'BLOCKED_WITH_EVIDENCE');
});

test('mixed withheld units report the rejection and unknown research stays unknown', () => {
  const approved = unit({ publication: 'withheld', aiState: { decision: 'approved', current: true } });
  const rejected = unit({ publication: 'withheld', aiState: { decision: 'rejected', current: true } });
  assert.equal(operationalStatusOf(cell, [approved, rejected]), 'ANY_LAST_REVIEW_REJECTED');
  assert.equal(operationalStatusOf({ ...cell, cls: 'NOT_RESEARCHED' }, []), 'NOT_RESEARCHED');
});
