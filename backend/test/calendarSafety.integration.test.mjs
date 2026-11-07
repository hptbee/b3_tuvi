// Real HTTP, real engine casts. Review inputs are in-memory synthetic fixtures only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';
import {calendarSafetyFixtures} from './fixtures/calendarSafetyFixtures.mjs';
import {readV3Inputs, V3_LIBRARY, deriveV3Release} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime, defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RUNTIME_RELEASED_COUNT} from './fixtures/v3CommittedRelease.mjs';

const now = Date.parse('2026-10-29T00:00:00Z');
test('HTTP /2 overlays and V3 publication withhold uncertain natal placements without private evidence', async t => {
    const inputs = aiFixtureTexts(V3_LIBRARY, readV3Inputs().packet, {approve: [tokenOf('P2:vu_khuc:thien_di:2')]});
    const artifact = JSON.stringify(deriveV3Release(inputs, {now}).artifact);
    let executed = 0;
    const runtime = createV3ReleaseRuntime(inputs, artifact, {now, executorFactory: () => () => {executed++; throw Error('uncertain chart must never execute');}});
    const server = createApp({v3Release: runtime, publicRateLimit: {maxRequests: 1000}}).listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const post = async (path, body) => {
        const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)});
        assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
        return response.json();
    };
    for (const f of calendarSafetyFixtures) {
        const data = await post('/api/interpretations/analyze', {...f.input,
            majorPeriod: {profile: 'iztro-pinned-menh-cuc-decadal-mutagen', nominalAge: 16},
            minorPeriod: {profile: 'iztro-pinned-age1-sex-triad', nominalAge: 16}});
        assert.equal(data.calendar.certainty, f.certainty);
        assert.equal(data.time.schemaVersion, 'b3.time-overlay/2');
        assert.deepEqual(data.time.natalCalendar, data.calendar);
        for (const id of ['dai_han_modern', 'tieu_han_modern']) {
            const cap = data.time.capabilities[id];
            assert.equal(cap.status, f.certainty === 'COMPUTED' ? 'branch_placed' : 'blocked');
            if (f.certainty !== 'COMPUTED') {assert.equal(cap.reason, 'natal_calendar_uncertain'); assert.equal(cap.branch, null); assert.equal(cap.palaceId, null);}
        }
        assert.doesNotMatch(JSON.stringify(data), /docs\/|reviewerId|reportPath|aiVerification|provenanceEvidence/u);
        if (f.certainty !== 'COMPUTED') {
            const dto = await post('/api/released-interpretations/v3', {input: f.input, selection: {starId: 'vu_khuc', palaceId: 'thien_di'}});
            assert.deepEqual(dto, {schema: 'b3.v3-public-interpretations/2', availability: 'not_evaluable', selection: {starId: 'vu_khuc', palaceId: 'thien_di'}, interpretations: [], undetermined: false});
        }
    }
    assert.equal(executed, 0);
    assert.equal(defaultV3Release.releasedCount(), V3_COMMITTED_RUNTIME_RELEASED_COUNT);
    // The committed release is withheld (not_evaluable) for every uncertain calendar too.
    for (const f of calendarSafetyFixtures.filter(f => f.certainty !== 'COMPUTED')) assert.equal(defaultV3Release.interpret(f.input, {starId: 'vu_khuc', palaceId: 'thien_di'}).availability, 'not_evaluable');
});
