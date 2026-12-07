import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import { createApp } from '../src/app.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { expectedOn } from './fixtures/b3Utc7References.mjs';
import { SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, unitIdOf, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';
import { supportingPublishedWitnesses } from './fixtures/supportingPublishedWitnesses.mjs';
import { INTERNALS } from './fixtures/supportingContextualRelease.mjs';

const read = path => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url)));
const artifact = read('backend/src/knowledge/v3Release/v3-release.v1.json');
const byToken = new Map(artifact.candidates.map(record => [record.candidateId, record]));
const wave9 = read('docs/engineering/release-preparation/supporting-wave9-supctx-evidence/wave9-supctx-evidence.v1.json');
const positives = supportingPublishedWitnesses(artifact, wave9);
const endpoint = '/api/released-interpretations/v3';
const batchRoot = 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/';
const privateName = 'SYNTHETIC RELEASE QA PRIVATE NAME';
const birth = (day, month, year, hour, gender) => ({ day, month, year, hour, gender });


function checkPrivateBoundary(response, body) {
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const text = JSON.stringify(body);
    assert.ok(!text.includes(privateName));
    assert.doesNotMatch(text, INTERNALS);
    assert.doesNotMatch(text, /"(?:name|input|day|month|year|hour|gender)"\s*:/u);
}

test('committed public routes serve every released supporting cell and isolate prepared cohorts', async t => {
    const server = createApp({ publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
    });
    t.after(() => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const post = async (body, path = endpoint, expectedStatus = 200) => {
        const response = await fetch(origin + path, {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body), signal: AbortSignal.timeout(30_000),
        });
        const data = await response.json();
        assert.equal(response.status, expectedStatus, JSON.stringify(body.selection));
        checkPrivateBoundary(response, data);
        return data;
    };

    const released = artifact.candidates.filter(record => record.publication === 'released');
    const supporting = released.filter(record => getStarById(record.publicContent.starId)?.category === 'phu_tinh');
    const select = ({ publicContent: { starId, palace } }) => ({ starId, palaceId: palace });
    const dto = record => ({ ...record.publicContent, applicability: 'APPLIES', provenance: record.provenance });
    const key = ({ starId, palaceId }) => `${starId}:${palaceId}`;
    const releasedCells = new Set(supporting.map(row => key(select(row))));
    assert.deepEqual(new Set(supporting.map(row => unitIdOf(row.candidateId))), new Set(positives.keys()));

    for (const record of supporting) {
        const unit = unitIdOf(record.candidateId);
        const selection = select(record);
        const input = { ...positives.get(unit), name: privateName };
        assert.equal(record.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[record.candidateId], unit);
        const data = await post({ input, selection });
        assert.equal(data.availability, 'released', unit);
        assert.deepEqual(data.selection, selection, unit);
        const cellRecords = supporting.filter(r => r.publicContent.starId === selection.starId && r.publicContent.palace === selection.palaceId);
        if (cellRecords.length === 1 || selection.starId === 'luu_ha') {
            assert.deepEqual(data.interpretations, [dto(record)], unit);
        } else {
            assert.ok(data.interpretations.length >= 1, unit);
            assert.ok(data.interpretations.some(item => isDeepStrictEqual(item, dto(record))), unit);
            assert.ok(data.interpretations.every(item => cellRecords.some(r => isDeepStrictEqual(item, dto(r)))), unit);
        }
        assert.ok(data.interpretations[0].attributionVi.trim(), unit);
        assert.ok(data.interpretations[0].sourceDisclosureVi.trim(), unit);
    }
    t.diagnostic(`${supporting.length} released supporting units served across ${releasedCells.size} distinct cells`);

    // Calendar operand from the independent DE441 fixture. For lunar month 10,
    // the Mệnh month walk reaches Hợi and then walks back by the hour. Địa
    // Kiếp walks forward from Hợi. B3 keeps both Tí clock hours on the civil date.
    const kiepInput = birth(3, 11, 1992, 0, -1);
    const kiepSelection = { starId: 'dia_kiep', palaceId: 'menh' };
    const kiepRecord = byToken.get(tokenOf('P2:dia_kiep:menh:2'));
    const expectedLunar = expectedOn('1992-11-03');
    assert.equal(expectedLunar.certainty, 'DECIDED');
    assert.deepEqual(expectedLunar.lunar, { year: 1992, month: 10, day: 9, leap: false });
    assert.equal(kiepRecord.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[kiepRecord.candidateId]);
    for (const [hour, menhBranch, kiepBranch, availability] of [
        [22, 1, 11, 'no_applicable'], [23, 12, 12, 'released'], [0, 12, 12, 'released'],
    ]) {
        const input = { ...kiepInput, hour, name: privateName };
        const chart = normalizedChartOf(input);
        const { lunarYear, lunarMonth, lunarDay, isLeapMonth } = chart.lunar;
        assert.deepEqual({
            year: lunarYear, month: lunarMonth, day: lunarDay, leap: isLeapMonth,
        }, expectedLunar.lunar);
        assert.equal(chart.palaces.find(palace => palace.isMenh).branchId, menhBranch);
        assert.deepEqual(chart.palaces.flatMap(palace => palace.stars
            .filter(star => star.starId === 'dia_kiep').map(() => palace.branchId)), [kiepBranch]);
        const response = await post({ input, selection: kiepSelection });
        assert.equal(response.availability, availability);
        assert.deepEqual(response.selection, kiepSelection);
        assert.deepEqual(response.interpretations, availability === 'released' ? [dto(kiepRecord)] : []);
        const trace = defaultV3Release.interpretIdentified(input, kiepSelection);
        assert.equal(trace.traceStatus, 'COMPLETE');
        assert.deepEqual(trace.undetermined, []);
        assert.deepEqual(trace.response, response);
        assert.deepEqual(trace.served.map(row => [row.unitId, row.contentDigest]), availability === 'released'
            ? [['P2:dia_kiep:menh:2', kiepRecord.contentDigest]] : []);
    }

    const batches = ['batch-q2-j2-j3-palace-clauses',
        'batch-q3-naj-w1-classical', 'batch-q4-j1-fawei-w1-fixed'];
    let checked = 0;
    for (const batch of batches) {
        for (const candidate of read(`${batchRoot}${batch}/batch.v1.json`).candidates.filter(c => !SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS.includes(c.unitId))) {
            const selection = { starId: candidate.starId, palaceId: candidate.palace };
            assert.equal(byToken.has(tokenOf(candidate.unitId)), false, candidate.unitId);
            assert.equal(releasedCells.has(key(selection)), false, candidate.unitId);
            const controls = Object.values(candidate.witnesses.engineCastControls);
            const colocated = controls.find(({ input }) => {
                const chart = normalizedChartOf({ ...input, name: '' });
                return chart?.ok && chart.palaces.some(palace => palace.functionId === selection.palaceId
                    && palace.stars.some(star => star.starId === selection.starId));
            });
            assert.ok(colocated, `${candidate.unitId}: real host-positive chart required`);
            const data = await post({ input: { ...colocated.input, name: privateName }, selection });
            // No exact availability assumption is needed to assert the privacy boundary.
            assert.deepEqual(data.interpretations, [], candidate.unitId);
            checked++;
        }
    }
    assert.equal(checked, 27);
    t.diagnostic(`${checked} unregistered Q2–Q4 host-positive public requests returned zero prose`);

    const selection = { starId: 'loc_ton', palaceId: 'dien_trach' };
    assert.equal(byToken.get(tokenOf('P2:loc_ton:dien_trach:1')).publication, 'withheld');
    const uncertain = await post({ input: { ...birth(7, 7, 1967, 18, 1), name: privateName }, selection });
    assert.equal(uncertain.availability, 'not_evaluable');
    assert.deepEqual(uncertain.interpretations, []);
    const luuHaSelection = { starId: 'luu_ha', palaceId: 'menh' };
    const luuHaUnits = ['P2:luu_ha:menh:1', 'P2:luu_ha:menh:2'];
    const responses = await Promise.all(luuHaUnits.map(unit => post({
        input: { ...positives.get(unit), name: privateName },
        selection: luuHaSelection,
    })));
    assert.deepEqual(responses.map(data => data.interpretations),
        luuHaUnits.map(unit => [dto(byToken.get(tokenOf(unit)))]));
    for (const invalid of [{ gender: 'nam' }, { day: 31, month: 2 }, { gender: 0 }]) {
        await post({ input: { ...birth(15, 6, 1990, 12, 1), ...invalid, name: privateName }, selection }, endpoint, 400);
    }
});
