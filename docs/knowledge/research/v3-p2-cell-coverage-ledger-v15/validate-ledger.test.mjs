// node:test for the 168-cell ledger v13. Positive: independent recomputation from the raw inputs. Negative: tampered state,
// count, pin, observation and vocabulary are rejected. Inputs are the pinned Git blobs (a point-in-time snapshot).
// The pins name committed blobs, so these tests run against a committed packet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { check, build, pinnedInputs, gitBlobText, readJson, lfText, sha256, LEDGER, SUMMARY, METHOD, PINS } from './build-ledger.mjs';
import { validateLedger, validateObservation } from './validate-ledger.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const method = readJson(METHOD), ledger = readJson(LEDGER), summary = readJson(SUMMARY), pins = readJson(PINS);
const pinned = () => { const r = pinnedInputs(); assert.deepEqual(r.problems, []); return r.inputs; };

test('committed ledger regenerates exactly and validates', () => {
    assert.deepEqual(check(), []);
    assert.deepEqual(validateLedger(ledger, summary, method), []);
    assert.deepEqual(validateObservation(pinned().menh), []);
});

test('independent recomputation of the headline counts from the raw observation', () => {
    const { menh, v3, w2f, tb, taiBachUnits2, taiBachUnits3 } = pinned();
    const verifiedCells = new Set(menh.units.filter((u) => u.closed.verified).map((u) => `${u.palaceId}:${u.starId}`));
    for (const u of [...tb.units, ...taiBachUnits2.units]) if (u.encodeStatus === 'READY' && u.witnesses.some((w) => w.role.startsWith('positive') && w.expected === 'APPLIES') && u.witnesses.some((w) => w.role.startsWith('negative') && w.expected === 'DOES_NOT_APPLY')) verifiedCells.add(`${u.palace}:${u.starId}`);
    assert.equal(menh.units.filter((u) => u.closed.verified).length, 17);
    for(const u of w2f.units)if(u.encodeStatus==='READY'&&u.witnesses.some(w=>w.kind==='ENGINE_CAST'&&w.expected==='APPLIES')&&u.witnesses.some(w=>w.kind==='ENGINE_CAST'&&w.expected==='DOES_NOT_APPLY'))verifiedCells.add(`${u.palace}:${u.starId}`);
    // RELEASED is data-driven from the committed release artifact, recomputed here independently of the builder.
    const releasedCells = new Set(v3.candidates.filter((c) => c.publication === 'released').map((c) => {
        // P2:<star>:<palace>:n and P2M3:<star>:<palace>:nn; M3:<palace>:<star>:nn puts the palace first.
        const parts = Buffer.from(c.candidateId.slice(4), 'base64url').toString('utf8').split(':');
        const [star, palace] = parts[0] === 'M3' ? [parts[2], parts[1]] : [parts[1], parts[2]];
        return `${palace}:${star}`;
    }));
    assert.ok(releasedCells.has('thien_di:vu_khuc') && releasedCells.has('menh:pha_quan') && releasedCells.has('menh:vu_khuc') && releasedCells.has('menh:cu_mon') && releasedCells.has('menh:thien_tuong') && releasedCells.has('menh:liem_trinh') && releasedCells.has('menh:thai_am'));
    assert.ok(releasedCells.has('menh:tu_vi') && releasedCells.has('menh:thien_phu'));
    assert.equal(summary.byState.RELEASED, releasedCells.size);
    for (const id of releasedCells) assert.equal(ledger.cells.find((c) => c.cellId === id).state, 'RELEASED', id);
    assert.equal(summary.byState.VERIFIED, [...verifiedCells].filter((id) => !releasedCells.has(id)).length);
    assert.equal(summary.cells, 168);
    // menh:thien_dong: 25 wave 2e units (compiled, none verified in the pinned observation); the pinned artifact withholds 04a
    // (V3_PUBLIC_RIGHTS_WORDING gate), so the cell is COMPILED. The 33 legacy candidates are still counted apart.
    const td = ledger.cells.find((c) => c.cellId === 'menh:thien_dong');
    assert.deepEqual(td.counts, { authored: 25, compiled: 25, verified: 0, released: 0 });
    assert.equal(td.state, 'COMPILED');
    assert.equal(td.legacyMigratedCandidates.count, 33);
    assert.equal(ledger.cells.find((c) => c.cellId === 'tai_bach:that_sat').state, 'SOURCE_LIMITED');
});

test('wave 2f: Tu Vi and Thien Phu x Menh count the five pinned successor units, all RELEASED in the pinned artifact', () => {
    const { w2f, v3 } = pinned();
    assert.equal(w2f.units.length, 5);
    const releasedIds = new Set(v3.candidates.filter((c) => c.publication === 'released').map((c) => Buffer.from(c.candidateId.slice(4), 'base64url').toString('utf8')));
    for (const u of w2f.units) assert.ok(releasedIds.has(u.unitId), u.unitId);
    for (const [cellId, ids] of [['menh:tu_vi', ['M3:menh:tu_vi:09', 'M3:menh:tu_vi:19b']], ['menh:thien_phu', ['M3:menh:thien_phu:05', 'M3:menh:thien_phu:06a', 'M3:menh:thien_phu:06b']]]) {
        const cell = ledger.cells.find((c) => c.cellId === cellId);
        assert.equal(cell.state, 'RELEASED', cellId);
        const mine = cell.units.filter((u) => u.layer === 'M3_W2F');
        assert.deepEqual(mine.map((u) => u.unitId), ids, cellId);
        assert.ok(mine.every((u) => u.compiled && u.verified && u.released && u.disposition === 'READY'), cellId);
        assert.equal(cell.counts.released, ids.length, cellId);
    }
    assert.equal(summary.units.byLayer.M3_W2F, 5);
    assert.equal(summary.units.released, 42);
    assert.equal(summary.byState.RELEASED, 24);
});

test('v13: Tai Bach batch 1 counts its two pinned P2 units; Tu Vi :1 and Thien Phu :1 (revised, REVISIONS-9) are both RELEASED', () => {
    const { tb } = pinned();
    assert.deepEqual(tb.units.map((u) => u.unitId), ['P2:tu_vi:tai_bach:1', 'P2:thien_phu:tai_bach:1']);
    const tv = ledger.cells.find((c) => c.cellId === 'tai_bach:tu_vi'), tp = ledger.cells.find((c) => c.cellId === 'tai_bach:thien_phu');
    assert.equal(tv.state, 'RELEASED');
    assert.deepEqual(tv.units.filter((u) => u.layer === 'P2_TAI_BACH').map((u) => [u.unitId, u.released]), [['P2:tu_vi:tai_bach:1', true], ['P2:tu_vi:tai_bach:2', true], ['P2:tu_vi:tai_bach:3', true]]);
    assert.equal(tp.state, 'RELEASED');
    assert.deepEqual(tp.units.filter((u) => u.layer === 'P2_TAI_BACH').map((u) => [u.unitId, u.released]), [['P2:thien_phu:tai_bach:1', true]]);
    assert.equal(summary.units.byLayer.P2_TAI_BACH, 9);
});

test('v14: Tai Bach batch 2 counts its four pinned solo openings, all RELEASED', () => {
    const { taiBachUnits2 } = pinned();
    assert.deepEqual(taiBachUnits2.units.map((u) => u.unitId), ['P2:tu_vi:tai_bach:2', 'P2:thien_co:tai_bach:1', 'P2:thien_dong:tai_bach:1', 'P2:cu_mon:tai_bach:1']);
    for (const [cellId, ids] of [['tai_bach:thien_co', ['P2:thien_co:tai_bach:1']], ['tai_bach:thien_dong', ['P2:thien_dong:tai_bach:1']], ['tai_bach:cu_mon', ['P2:cu_mon:tai_bach:1']]]) {
        const cell = ledger.cells.find((c) => c.cellId === cellId);
        assert.equal(cell.state, 'RELEASED', cellId);
        assert.deepEqual(cell.units.filter((u) => u.layer === 'P2_TAI_BACH').map((u) => [u.unitId, u.released]), ids.map((id) => [id, true]), cellId);
    }
});

test('v11 (as of v14): That Sat x Thien Di 5 is a RELEASED cell with exactly that released unit; Thien Dong 04a is withheld by the rights-wording gate', () => {
    assert.equal(ledger.cells.find((c) => c.cellId === 'menh:thien_dong').counts.released, 0);
    for (const [cellId, unitId] of [['thien_di:that_sat', 'P2:that_sat:thien_di:5']]) {
        const cell = ledger.cells.find((c) => c.cellId === cellId);
        assert.equal(cell.state, 'RELEASED', cellId);
        assert.deepEqual(cell.units.filter((u) => u.released).map((u) => u.unitId), [unitId], cellId);
        assert.equal(cell.counts.released, 1, cellId);
    }
});

test('without the wave 2f packet the two cells are not released: the pinned packet is what counts the successor units', () => {
    const inputs = pinned();
    const { ledger: l } = build({ ...inputs, w2f: { ...inputs.w2f, units: [] } });
    assert.notEqual(l.cells.find((c) => c.cellId === 'menh:tu_vi').state, 'RELEASED');
    assert.notEqual(l.cells.find((c) => c.cellId === 'menh:thien_phu').state, 'RELEASED');
});

test('tampered state, counts and vocabulary are rejected', () => {
    // The first canonical cell (menh:tu_vi) is itself RELEASED in this version, so tamper a cell that is not.
    const a = clone(ledger); a.cells.find((c) => c.state !== 'RELEASED').state = 'RELEASED';
    assert.ok(validateLedger(a, summary, method).some((p) => p.includes('state')));
    const b = clone(ledger); const i = b.cells.findIndex((c) => c.units.length); b.cells[i].counts.verified += 1;
    assert.ok(validateLedger(b, summary, method).some((p) => p.includes('counts')));
    const c = clone(ledger); c.cells[0].state = 'DONE';
    assert.ok(validateLedger(c, summary, method).some((p) => p.includes('unknown state')));
    const d = clone(ledger); d.releaseAuthority = 'GRANTED';
    assert.ok(validateLedger(d, summary, method).some((p) => p.includes('releaseAuthority')));
});

test('a changed input or observation fails the pin and hash checks', () => {
    const v3Blob = pins.v3Release.gitBlob;
    const blobText = (oid) => (oid === v3Blob ? gitBlobText(oid).replace('released', 'withheld') : gitBlobText(oid));
    assert.ok(check({ blobText }).some((p) => p.startsWith('input pin changed: v3Release')));
    const menh = clone(pinned().menh); menh.totals.verifiedGateClosed = 99;
    assert.ok(validateObservation(menh).some((p) => p.includes('hash')));
    for (const k of Object.keys(method.inputs)) {
        assert.equal(pins[k].path, method.inputs[k]);
        assert.match(pins[k].gitBlob, /^[0-9a-f]{40}([0-9a-f]{24})?$/);
        assert.equal(sha256(gitBlobText(pins[k].gitBlob)), pins[k].lfSha256, k);
    }
});

test('a pin naming a blob that is missing, not committed with these pins, or at another path is rejected', () => {
    const missing = (oid) => { if (oid === pins.v3Release.gitBlob) throw new Error('missing'); return gitBlobText(oid); };
    assert.ok(check({ blobText: missing }).some((p) => p.startsWith('pinned input blob is not in the repository: v3Release')));
    const never = (oid, p) => p !== method.inputs.contextualRelease;
    assert.ok(check({ committed: never }).some((p) => p.startsWith('pinned input blob is not stored with these pins in any commit reachable from HEAD: contextualRelease')));
    // The real history check: the v3 release blob was never stored at the Mệnh observation's path.
    const swapped = clone(pins); swapped.menhCoverageObservation = { ...pins.v3Release, path: pins.menhCoverageObservation.path };
    const read = (p) => (p === PINS ? swapped : readJson(p));
    assert.ok(check({ read }).some((p) => p.startsWith('pinned input blob is not stored with these pins in any commit reachable from HEAD: menhCoverageObservation')));
    const dropped = clone(pins); delete dropped.contextualRelease.gitBlob;
    assert.ok(check({ read: (p) => (p === PINS ? dropped : readJson(p)) }).some((p) => p.startsWith('input pin malformed: contextualRelease')));
});

test('another version of an input (older, later or reverted), committed at its path but not by the commit that wrote these pins, is rejected', () => {
    // A real other v3 release artifact from history: committed at the same path, but not by the commit that authored these pins
    // (on a later branch it can be a newer artifact that only meets these pins in a merge commit).
    const path = method.inputs.v3Release, git = (a) => execFileSync('git', a, { encoding: 'utf8' });
    const older = git(['rev-list', 'HEAD', '--', path]).split('\n').filter(Boolean)
        .map((c) => git(['ls-tree', c, '--', path]).split(/\s+/)[2]).find((b) => b && b !== pins.v3Release.gitBlob);
    assert.ok(older, 'history holds another release artifact');
    const forged = clone(pins); forged.v3Release = { path, gitBlob: older, lfSha256: sha256(gitBlobText(older)) };
    const problems = check({ read: (p) => (p === PINS ? forged : readJson(p)) });
    assert.ok(problems.some((p) => p.startsWith('pinned input blob is not stored with these pins in any commit reachable from HEAD: v3Release')), problems.join('\n'));
});

test('the snapshot is point-in-time: a later change to a live input does not change the check', () => {
    // check() never reads the live input paths; only the method, pins and generated files are read from the working tree.
    const touched = new Set();
    const read = (p) => { touched.add(p); return readJson(p); };
    const text = (p) => { touched.add(p); return lfText(p); };
    assert.deepEqual(check({ read, text }), []);
    for (const p of Object.values(method.inputs)) assert.ok(!touched.has(p), p);
});

test('a released candidate would surface as RELEASED in the cell (build is data-driven)', () => {
    const inputs = pinned(), v3 = clone(inputs.v3);
    const target = 'P2:vu_khuc:thien_di:2';
    const id = `v3u-${Buffer.from(target).toString('base64url')}`;
    v3.candidates = v3.candidates.map((c) => (c.candidateId === id ? { ...c, publication: 'released' } : c));
    const { ledger: l } = build({ ...inputs, v3 });
    assert.equal(l.cells.find((c) => c.cellId === 'thien_di:vu_khuc').state, 'RELEASED');
});

test('v15: the Tài Bạch batch-3 packet (Phá Quân entry and its Tử Vi pair) is counted from its own pinned packet; every unit RELEASED', () => {
    const { taiBachUnits3 } = pinned();
    assert.deepEqual(taiBachUnits3.units.map((u) => u.unitId), ["P2:pha_quan:tai_bach:1","P2:pha_quan:tai_bach:2","P2:tu_vi:tai_bach:3"]);
    for (const u of taiBachUnits3.units) {
        const cell = ledger.cells.find((c) => c.cellId === `tai_bach:${u.starId}`);
        assert.equal(cell.state, 'RELEASED', u.unitId);
        assert.ok(cell.units.some((x) => x.unitId === u.unitId && x.layer === 'P2_TAI_BACH' && x.released), u.unitId);
    }
});
