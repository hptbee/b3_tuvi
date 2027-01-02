import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';
import {createV3Interpreter, defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {tokenOf, unitIdOf} from '../src/knowledge/v3Release/v3Content.js';
import {M2_ROOT, M2_SELECTION, m2VuKhucCases} from './fixtures/m2VuKhucFixtures.mjs';
import {m2SyntheticRelease} from './fixtures/m2VuKhucRuntime.mjs';
import {V3_COMMITTED_RUNTIME_RELEASED_COUNT, V3_COMMITTED_RELEASED_DIGEST, V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
import {readV3Text, V3_PATHS} from '../scripts/buildV3Release.mjs';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';

async function host(t, runtime) {
    const server = createApp({v3Release: runtime, publicRateLimit: {maxRequests: 1000}}).listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    return async (input, selection = M2_SELECTION, extra = {}) => {
        const res = await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`, {
            method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({input, selection, ...extra})});
        assert.equal(res.headers.get('cache-control'), 'no-store');
        return {res, dto: await res.json()};
    };
}
const privateText = /P2:|v3u-|CSI-v|REL-R-|SCOPE-1|D-8a|MIXED|hồ sơ|đơn vị nguồn|docs[\\/]|ai-reviews|reviewer|reportPath|provenanceEvidence|sourceRevision|contentDigest|QING_IZTRO|七殺破軍同身心不得靜守/u;
// Literal public item contract: do not inherit a producer allowlist expansion.
const publicFields = ['starId','palace','cohostStarIds','polarity','paragraphs','conditionVi','exclusionVi','cautionVi',
    'sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi','applicability','provenance'];
function publicOnly(dto) {
    assert.deepEqual(Object.keys(dto).sort(), ['schema','availability','selection','interpretations','undetermined'].sort());
    assert.equal(dto.schema, 'b3.v3-public-interpretations/2');
    assert.equal(typeof dto.undetermined, 'boolean');
    if (dto.undetermined) assert.equal(dto.availability, 'released');
    assert.doesNotMatch(JSON.stringify(dto), privateText);
    for (const item of dto.interpretations) {
        assert.deepEqual(Object.keys(item).sort(), [...publicFields].sort());
        assert.deepEqual(Object.keys(item.provenance).sort(), ['noteVi', 'sourceAuthentication']);
    }
    assert.ok(!JSON.stringify(dto).includes('M2_PRIVATE_NAME_SENTINEL'));
}

test('M2 candidate: real charts exercise both OR arms, host-present negative and uncertain nominal positive over HTTP', async t => {
    const {runtime, item} = m2SyntheticRelease();
    assert.equal(runtime.releasedCount(), 1);
    const post = await host(t, runtime);
    for (const f of m2VuKhucCases) {
        const {res, dto} = await post({...f.input, name: 'M2_PRIVATE_NAME_SENTINEL'});
        assert.equal(res.status, 200); assert.equal(dto.availability, f.availability, f.id);
        assert.equal(dto.interpretations.length, f.availability === 'released' ? 1 : 0);
        publicOnly(dto);
        if (f.availability === 'released') {
            assert.deepEqual(dto.interpretations[0], {...item.publicContent, applicability: 'APPLIES', provenance: item.provenance});
            assert.equal(dto.interpretations[0].polarity, 'unfavourable');
            assert.match(dto.interpretations[0].conditionVi, /có Thất Sát, hoặc cùng cung đó có Phá Quân/u);
            assert.match(dto.interpretations[0].conditionVi, /Chỉ cần một trong hai sao/u);
            assert.match(dto.interpretations[0].cautionVi, /bất lợi/u);
            assert.equal(dto.interpretations[0].provenance.sourceAuthentication, 'unverified');
        }
    }
    const wrong = await post(m2VuKhucCases[0].input, {starId: 'vu_khuc', palaceId: 'menh'});
    assert.equal(wrong.dto.availability, 'no_applicable'); publicOnly(wrong.dto);
    for (const extra of [{chart: {}}, {unitId: 'P2:vu_khuc:thien_di:2'}, {debug: true}]) {
        const {res, dto} = await post(m2VuKhucCases[0].input, M2_SELECTION, extra);
        assert.equal(res.status, 400); assert.doesNotMatch(JSON.stringify(dto), privateText);
    }
});

test('M2 DoD: the canonical committed release serves Vũ Khúc / Thiên Di only on matching certain charts', async t => {
    // Real default runtime: committed artifact, AI ledger, report and revision; no synthetic authorization.
    assert.equal(defaultV3Release.releasedCount(), V3_COMMITTED_RUNTIME_RELEASED_COUNT);
    const artifact = JSON.parse(readV3Text(M2_ROOT, V3_PATHS.artifact));
    assert.deepEqual(artifact.candidates.filter(c => c.publication === 'released').map(c => [c.candidateId, c.contentDigest]),
        Object.entries(V3_COMMITTED_RELEASED_DIGESTS));
    // The M2 pilot is Vu Khuc / Thien Di.
    const released = artifact.candidates.find(c => c.candidateId === 'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy');
    assert.equal(released.contentDigest, V3_COMMITTED_RELEASED_DIGEST);
    const post = await host(t, defaultV3Release);
    for (const f of m2VuKhucCases) {
        const {res, dto} = await post({...f.input, name: 'M2_PRIVATE_NAME_SENTINEL'});
        assert.equal(res.status, 200); assert.equal(dto.availability, f.availability, f.id);
        assert.equal(dto.interpretations.length, f.availability === 'released' ? 1 : 0, f.id);
        publicOnly(dto);
        if (f.availability === 'released') {
            assert.deepEqual(dto.interpretations[0], {...released.publicContent, applicability: 'APPLIES', provenance: released.provenance});
            assert.equal(dto.interpretations[0].polarity, 'unfavourable');
            assert.deepEqual(dto.interpretations[0].cohostStarIds, ['that_sat', 'pha_quan']);
            assert.match(dto.interpretations[0].paragraphs[0], /thân tâm bất đắc tĩnh thủ/u);
            assert.match(dto.interpretations[0].cautionVi, /không phải khẳng định chắc chắn/u);
            assert.doesNotMatch(JSON.stringify(dto), /đơn vị|danh tính|sao chủ quản/u);
        }
    }
    // Other function palaces / stars of the same chart never borrow the M2 reading.
    // At Phase 12B a1db02c5 the distinct approved J2:700 :7 reading was added.
    // This certain natal chart has the co-host pair but opposite Hỏa Tinh, whose
    // formation-dependent exclusion remains unresolved. No sibling prose is served.
    const input = m2VuKhucCases[0].input, later = 'P2:that_sat:thien_di:7';
    const cast = castLocalChart(input);
    assert.equal(cast.calendar.certainty, 'COMPUTED');
    const palace = cast.normalizedChart.palaces.find(p => p.functionId === 'thien_di');
    assert.equal(palace.branchId, 4);
    assert.deepEqual(palace.stars.filter(s => s.list === 'major').map(s => s.starId).sort(), ['that_sat', 'vu_khuc']);
    assert.ok(cast.normalizedChart.palaces.find(p => p.branchId === 10).stars.some(s => s.starId === 'hoa_tinh'));
    const cell = artifact.candidates.filter(c => c.publication === 'released' && c.publicContent?.starId === 'that_sat' && c.publicContent?.palace === 'thien_di');
    assert.deepEqual(cell.map(c => c.candidateId), ['P2:that_sat:thien_di:5', 'P2:that_sat:thien_di:6', later].map(tokenOf));
    const candidate = cell.find(c => c.candidateId === tokenOf(later));
    assert.equal(candidate.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[candidate.candidateId]);
    const ledger = JSON.parse(readV3Text(M2_ROOT, V3_PATHS.aiLedger));
    const entry = ledger.entries.find(e => e.starId === candidate.candidateId);
    assert.equal(entry.contentDigest, candidate.contentDigest);
    assert.equal(entry.aiVerification.at(-1).decision, 'approved');
    assert.equal(entry.aiVerification.at(-1).reviewedDigest, candidate.contentDigest);
    for (const [selection, expected, unresolved] of [
        [{starId: 'vu_khuc', palaceId: 'menh'}, 'no_applicable', []],
        [{starId: 'that_sat', palaceId: 'thien_di'}, 'not_evaluable', [{unitId: later, contentDigest: candidate.contentDigest}]],
        [{starId: 'pha_quan', palaceId: 'thien_di'}, 'no_applicable', []],
    ]) {
        const {res, dto} = await post(input, selection);
        assert.equal(res.status, 200);
        assert.equal(dto.availability, expected, JSON.stringify(selection));
        assert.deepEqual(dto.interpretations, []);
        publicOnly(dto);
        const trace = defaultV3Release.interpretIdentified({...input, name: ''}, selection);
        assert.equal(trace.traceStatus, 'COMPLETE');
        assert.deepEqual(trace.response, dto);
        assert.deepEqual(trace.served, []);
        assert.deepEqual(trace.undetermined.map(s => ({unitId: s.unitId, contentDigest: s.contentDigest})), unresolved);
        if (selection.starId === 'that_sat') assert.deepEqual(trace.undetermined[0].servedUnder, [
            'MDC-CT13/1#OD-CT13-02', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA',
        ]);
    }
});

test('M2 candidate stays fail-closed for a noncanonical duplicate record in either order (no content from it is served)', async t => {
    const {item} = m2SyntheticRelease(), duplicate = structuredClone(item);
    duplicate.candidateId += '-synthetic-duplicate';
    duplicate.publicContent.paragraphs = ['M2_PRIVATE_DUPLICATE_SENTINEL'];
    for (const items of [[item, duplicate], [duplicate, item]]) {
        // A stub that would apply to anything: only the noncanonical record identity can stop the response.
        const runtime = createV3Interpreter(items, {root: M2_ROOT, executorFactory: () => (chart, unitId) => ({unitId, result: 'APPLIES', conventions: []})});
        const post = await host(t, runtime);
        for (const f of [m2VuKhucCases[0], m2VuKhucCases[3]]) {
            const {dto} = await post(f.input);
            assert.equal(dto.availability, 'not_evaluable'); assert.deepEqual(dto.interpretations, []); publicOnly(dto);
            assert.ok(!JSON.stringify(dto).includes('M2_PRIVATE_DUPLICATE_SENTINEL'));
        }
    }
});

test('M2 candidate: several canonical authorized records of one selection are each evaluated and served in order (contract /2)', async t => {
    const {item} = m2SyntheticRelease(), second = structuredClone(item);
    second.candidateId = tokenOf('P2:vu_khuc:thien_di:9');
    second.publicContent.paragraphs = ['M2_SECOND_RECORD_SENTINEL'];
    const idOf = candidate => unitIdOf(candidate.candidateId);
    const run = async (results, items = [item, second]) => {
        const runtime = createV3Interpreter(items, {root: M2_ROOT, executorFactory: () => (chart, unitId) => {
            const result = results[unitId]; return result ? {unitId, ...result} : null;
        }});
        const post = await host(t, runtime);
        return (await post(m2VuKhucCases.find(f => f.availability === 'released').input)).dto;
    };
    const applies = {result: 'APPLIES', conventions: []};
    let dto = await run({[idOf(item)]: applies, [idOf(second)]: applies});
    assert.equal(dto.availability, 'released'); assert.equal(dto.undetermined, false);
    assert.deepEqual(dto.interpretations.map(i => i.paragraphs[0] === 'M2_SECOND_RECORD_SENTINEL'), [false, true]);
    dto = await run({[idOf(item)]: applies, [idOf(second)]: applies}, [second, item]);
    assert.deepEqual(dto.interpretations.map(i => i.paragraphs[0] === 'M2_SECOND_RECORD_SENTINEL'), [true, false], 'artifact order is kept');
    dto = await run({[idOf(item)]: applies, [idOf(second)]: {result: 'DOES_NOT_APPLY', conventions: []}});
    assert.equal(dto.availability, 'released'); assert.equal(dto.undetermined, false); assert.equal(dto.interpretations.length, 1);
    for (const undeterminedResult of [{result: 'CONTESTED', conventions: []}, {result: 'APPLIES', conventions: ['X']}, null]) {
        dto = await run({[idOf(item)]: applies, ...(undeterminedResult ? {[idOf(second)]: undeterminedResult} : {})});
        assert.equal(dto.availability, 'released'); assert.equal(dto.undetermined, true); assert.equal(dto.interpretations.length, 1);
        assert.ok(!JSON.stringify(dto).includes('M2_SECOND_RECORD_SENTINEL'));
        dto = await run({[idOf(second)]: applies, ...(undeterminedResult ? {[idOf(item)]: undeterminedResult} : {})}, [item, second]);
        assert.equal(dto.undetermined, true); assert.deepEqual(dto.interpretations.map(i => i.paragraphs[0]), ['M2_SECOND_RECORD_SENTINEL']);
    }
    dto = await run({[idOf(item)]: {result: 'CONTESTED', conventions: []}, [idOf(second)]: {result: 'DOES_NOT_APPLY', conventions: []}});
    assert.equal(dto.availability, 'not_evaluable'); assert.equal(dto.undetermined, false); assert.deepEqual(dto.interpretations, []);
    dto = await run({[idOf(item)]: {result: 'DOES_NOT_APPLY', conventions: []}, [idOf(second)]: {result: 'EXCLUDED', conventions: []}});
    assert.equal(dto.availability, 'no_applicable'); assert.equal(dto.undetermined, false);
    publicOnly(dto);
});
