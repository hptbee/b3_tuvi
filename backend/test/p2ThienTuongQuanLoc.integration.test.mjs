// Actual engine-cast HTTP; committed withholding and SYNTHETIC authorization are
// separate assertions. No review, ledger, approval or source file is written.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';
import {defaultV3Release, createV3Interpreter} from '../src/knowledge/v3Release/v3Runtime.js';
import {TT_UNIT, TT_SELECTION, ttCases, ttSyntheticRelease} from './fixtures/p2ThienTuongQuanLoc.mjs';

const forbidden = /PRIVATE_BIRTH_SENTINEL|conditionTree|"op"|reviewedDigest|sourceRevision|reviewer|profileId|aiVerification|武曲同邊夷之職|MIXED|hồ sơ|đơn vị|danh tính|P2:|v3u-|docs\//u;
async function host(t, runtime) {
    const server = createApp({v3Release: runtime, publicRateLimit: {maxRequests: 1000}}).listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    return async (input, selection = TT_SELECTION, extra = {}) => {
        const res = await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`, {
            method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({input: {...input, name: 'PRIVATE_BIRTH_SENTINEL'}, selection, ...extra})
        });
        assert.equal(res.headers.get('cache-control'), 'no-store');
        const dto = await res.json();
        assert.doesNotMatch(JSON.stringify(dto), forbidden);
        return {res, dto};
    };
}

test('TT5 actual committed public /2 stays withheld for positive, negative and uncertain casts', async t => {
    const post = await host(t, defaultV3Release);
    for (const f of ttCases) {
        const {res, dto} = await post(f.input);
        assert.equal(res.status, 200);
        assert.equal(dto.availability, 'no_applicable', 'other cells are released, but no authorized TT/Quan Loc record exists');
        assert.deepEqual(dto.interpretations, []);
        assert.doesNotMatch(JSON.stringify(dto), /biên di|biên viễn/u);
    }
});

test('TT5 SYNTHETIC review control: real positive serves exact text; negative/uncertain/wrong selections do not', async t => {
    const {runtime, record} = ttSyntheticRelease(), post = await host(t, runtime);
    assert.equal(runtime.releasedCount(), 1, 'only in-memory synthetic approval');
    for (const f of ttCases) {
        const {res, dto} = await post(f.input);
        assert.equal(res.status, 200);
        assert.equal(dto.availability, f.afterReview, f.id);
        assert.equal(dto.interpretations.length, f.afterReview === 'released' ? 1 : 0);
        if (f.afterReview === 'released') {
            const {applicability, provenance, ...content} = dto.interpretations[0];
            assert.equal(applicability, 'APPLIES');
            assert.deepEqual(content, record.publicContent);
            assert.ok(provenance);
            assert.equal(content.polarity, 'mixed');
        }
    }
    for (const selection of [{starId: 'vu_khuc', palaceId: 'quan_loc'}, {starId: 'thien_tuong', palaceId: 'menh'}]) {
        const {dto} = await post(ttCases[0].input, selection);
        assert.deepEqual(dto.interpretations, []);
    }
    for (const extra of [{chart: {}}, {debug: true}, {unitId: 'P2:thien_tuong:quan_loc:5'}]) {
        assert.equal((await post(ttCases[0].input, TT_SELECTION, extra)).res.status, 400);
    }
});

test('TT5 SYNTHETIC operand/peer controls: unknown, contested, convention-dependent and wrong identities never serve', () => {
    // TT5 has no registered peer or convention. These injected executor outcomes
    // test the public gate, not a claim that such natal TT5 cases exist.
    const {releasedControl} = ttSyntheticRelease();
    for (const result of ['UNRESOLVED', 'CONTESTED', 'NOT_EVALUABLE', 'APPLIES_UNDER_CONVENTION']) {
        const runtime = createV3Interpreter([releasedControl], {executorFactory: () => () => ({unitId: TT_UNIT, result, conventions: []})});
        const dto = runtime.interpret(ttCases[0].input, TT_SELECTION);
        assert.equal(dto.availability, 'not_evaluable', result);
        assert.deepEqual(dto.interpretations, []);
    }
    for (const row of [
        {unitId: 'P2:vu_khuc:thien_di:2', result: 'APPLIES', conventions: []},
        {unitId: TT_UNIT, result: 'APPLIES', conventions: ['SYNTHETIC_UNDECIDED']}
    ]) {
        const runtime = createV3Interpreter([releasedControl], {executorFactory: () => () => row});
        assert.equal(runtime.interpret(ttCases[0].input, TT_SELECTION).availability, 'not_evaluable');
    }
});
