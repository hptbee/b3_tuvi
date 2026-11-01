// node:test for the 168-cell ledger v3. Positive: independent recomputation from the raw inputs. Negative: tampered state,
// count, pin, observation and vocabulary are rejected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { check, build, loadInputs, readJson, lfText, LEDGER, SUMMARY, METHOD, PINS } from './build-ledger.mjs';
import { validateLedger, validateObservation } from './validate-ledger.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const method = readJson(METHOD), ledger = readJson(LEDGER), summary = readJson(SUMMARY);

test('committed ledger regenerates exactly and validates', () => {
    assert.deepEqual(check(), []);
    assert.deepEqual(validateLedger(ledger, summary, method), []);
    assert.deepEqual(validateObservation(readJson(method.inputs.menhCoverageObservation)), []);
});

test('independent recomputation of the headline counts from the raw observation', () => {
    const menh = readJson(method.inputs.menhCoverageObservation);
    const verifiedCells = new Set(menh.units.filter((u) => u.closed.verified).map((u) => `${u.palaceId}:${u.starId}`));
    assert.equal(menh.units.filter((u) => u.closed.verified).length, 17);
    assert.equal(summary.byState.VERIFIED, verifiedCells.size);
    // RELEASED is data-driven from the committed release artifact: thien_di:vu_khuc (P2:vu_khuc:thien_di:2) is released on main.
    assert.equal(summary.byState.RELEASED, 1);
    assert.equal(ledger.cells.find((c) => c.cellId === 'thien_di:vu_khuc').state, 'RELEASED');
    assert.equal(summary.cells, 168);
    // menh:thien_dong: 25 wave 2e successor units (compiled, none verified); the 33 legacy candidates are still counted apart.
    const td = ledger.cells.find((c) => c.cellId === 'menh:thien_dong');
    assert.deepEqual(td.counts, { authored: 25, compiled: 25, verified: 0, released: 0 });
    assert.equal(td.state, 'COMPILED');
    assert.equal(td.legacyMigratedCandidates.count, 33);
    assert.equal(ledger.cells.find((c) => c.cellId === 'tai_bach:that_sat').state, 'SOURCE_LIMITED');
});

test('tampered state, counts and vocabulary are rejected', () => {
    const a = clone(ledger); a.cells[0].state = 'RELEASED';
    assert.ok(validateLedger(a, summary, method).some((p) => p.includes('state')));
    const b = clone(ledger); const i = b.cells.findIndex((c) => c.units.length); b.cells[i].counts.verified += 1;
    assert.ok(validateLedger(b, summary, method).some((p) => p.includes('counts')));
    const c = clone(ledger); c.cells[0].state = 'DONE';
    assert.ok(validateLedger(c, summary, method).some((p) => p.includes('unknown state')));
    const d = clone(ledger); d.releaseAuthority = 'GRANTED';
    assert.ok(validateLedger(d, summary, method).some((p) => p.includes('releaseAuthority')));
});

test('a changed input or observation fails the pin and hash checks', () => {
    const text = (p) => (p === method.inputs.v3Release ? lfText(p).replace('withheld', 'released') : lfText(p));
    assert.ok(check(readJson, text).some((p) => p.startsWith('input pin changed: v3Release')));
    const menh = clone(readJson(method.inputs.menhCoverageObservation)); menh.totals.verifiedGateClosed = 99;
    assert.ok(validateObservation(menh).some((p) => p.includes('hash')));
    assert.ok(readJson(PINS).menhCoverageObservation.lfSha256.match(/^[0-9a-f]{64}$/));
});

test('a released candidate would surface as RELEASED in the cell (build is data-driven)', () => {
    const inputs = loadInputs(), v3 = clone(inputs.v3);
    const target = 'P2:vu_khuc:thien_di:2';
    const id = `v3u-${Buffer.from(target).toString('base64url')}`;
    v3.candidates = v3.candidates.map((c) => (c.candidateId === id ? { ...c, publication: 'released' } : c));
    const { ledger: l } = build({ ...inputs, v3 });
    assert.equal(l.cells.find((c) => c.cellId === 'thien_di:vu_khuc').state, 'RELEASED');
});
