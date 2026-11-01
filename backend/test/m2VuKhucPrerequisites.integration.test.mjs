import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';
import {createV3Interpreter, defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {M2_ROOT, M2_SELECTION, m2VuKhucCases} from './fixtures/m2VuKhucFixtures.mjs';
import {m2SyntheticRelease} from './fixtures/m2VuKhucRuntime.mjs';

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
// Literal public /1 contract: do not inherit a producer allowlist expansion.
const publicFields = ['starId','palace','cohostStarIds','polarity','paragraphs','conditionVi','exclusionVi','cautionVi',
    'sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi','applicability','provenance'];
function publicOnly(dto) {
    assert.deepEqual(Object.keys(dto).sort(), ['schema','availability','selection','interpretations'].sort());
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

test('canonical withheld endpoint discloses no candidate prose for matching, negative or uncertain charts', async t => {
    assert.equal(defaultV3Release.releasedCount(), 0);
    const post = await host(t, defaultV3Release);
    for (const f of m2VuKhucCases) {
        const {dto} = await post(f.input);
        assert.equal(dto.availability, 'none_released'); assert.deepEqual(dto.interpretations, []); publicOnly(dto);
    }
});

test('M2 candidate keeps ambiguous-match fail-closed behavior with either record order and no predicate execution', async t => {
    const {item} = m2SyntheticRelease(), duplicate = structuredClone(item);
    duplicate.candidateId += '-synthetic-duplicate';
    duplicate.publicContent.paragraphs = ['M2_PRIVATE_DUPLICATE_SENTINEL'];
    for (const items of [[item, duplicate], [duplicate, item]]) {
        let called = false;
        const runtime = createV3Interpreter(items, {root: M2_ROOT, executorFactory: () => {called = true; throw Error('ambiguous selection');}});
        const post = await host(t, runtime);
        for (const f of [m2VuKhucCases[0], m2VuKhucCases[3]]) {
            const {dto} = await post(f.input);
            assert.equal(dto.availability, 'not_evaluable'); assert.deepEqual(dto.interpretations, []); publicOnly(dto);
            assert.ok(!JSON.stringify(dto).includes('M2_PRIVATE_DUPLICATE_SENTINEL'));
        }
        assert.equal(called, false);
    }
});
