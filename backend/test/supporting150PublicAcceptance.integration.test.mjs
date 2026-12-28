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
import { SUPPORTING_LEVELC_UNIT_IDS } from '../src/knowledge/v3Release/supportingLevelCCohorts.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';
import { supportingPublishedWitnesses } from './fixtures/supportingPublishedWitnesses.mjs';
import { INTERNALS } from './fixtures/supportingContextualRelease.mjs';

const read = path => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url)));
const artifact = read('backend/src/knowledge/v3Release/v3-release.v1.json');
const byToken = new Map(artifact.candidates.map(record => [record.candidateId, record]));
const wave9 = read('docs/engineering/release-preparation/supporting-wave9-supctx-evidence/wave9-supctx-evidence.v1.json');
const birth = (day, month, year, hour, gender) => ({ day, month, year, hour, gender });
const EXTRA_PUBLISHED_WITNESSES = new Map([
    ['P2:ta_phu:phu_the:2', birth(18, 5, 1975, 16, 1)],
    ['P2:huu_bat:phu_the:2', birth(18, 5, 1975, 16, 1)],
    ['P2:van_khuc:dien_trach:2', birth(25, 11, 1976, 22, 1)],
    ['P2:van_khuc:dien_trach:3', birth(3, 3, 1976, 14, 1)],
    ['P2:van_khuc:dien_trach:4', birth(10, 9, 1975, 20, 1)],
    ['P2:van_khuc:tai_bach:2', birth(18, 4, 1975, 20, 1)],
    ['P2:van_khuc:tat_ach:2', birth(18, 1, 1975, 16, 1)],
    ['P2:van_khuc:tat_ach:3', birth(3, 5, 1976, 20, 1)],
    ['P2:van_khuc:tat_ach:4', birth(25, 1, 1977, 4, 1)],
    ['P2:hoa_tinh:no_boc:2', birth(27, 4, 1970, 8, 1)],
    ['P2:hoa_tinh:tai_bach:2', birth(8, 5, 1970, 4, -1)],
    ['P2:hoa_tinh:tai_bach:3', birth(8, 1, 1970, 18, -1)],
    ['P2:hoa_tinh:tu_tuc:2', birth(2, 1, 1970, 18, -1)],
    ['P2:hoa_tinh:huynh_de:2', birth(2, 1, 1970, 20, -1)],
    ['P2:hoa_tinh:quan_loc:2', birth(22, 9, 1970, 8, -1)],
    ['P2:linh_tinh:dien_trach:2', birth(2, 5, 1970, 4, -1)],
    ['P2:linh_tinh:dien_trach:3', birth(2, 8, 1970, 8, -1)],
    ['P2:linh_tinh:no_boc:2', birth(8, 1, 1970, 8, 1)],
    ['P2:linh_tinh:no_boc:3', birth(2, 3, 1970, 4, -1)],
    ['P2:linh_tinh:quan_loc:2', birth(8, 3, 1970, 4, -1)],
    ['P2:linh_tinh:tu_tuc:2', birth(2, 7, 1970, 0, 1)],
    ['P2:linh_tinh:huynh_de:2', birth(8, 1, 1970, 14, 1)],
    ['P2:ta_phu:quan_loc:2', birth(2, 5, 1970, 4, 1)],
    ['P2:ta_phu:quan_loc:3', birth(8, 3, 1970, 4, -1)],
    ['P2:ta_phu:phuc_duc:2', birth(8, 1, 1970, 0, 1)],
    ['P2:ta_phu:tu_tuc:3', birth(22, 12, 1976, 14, 1)],
    ['P2:van_xuong:no_boc:2', birth(8, 5, 1970, 2, 1)],
    ['P2:van_xuong:phu_mau:2', birth(2, 9, 1970, 2, 1)],
    ['P2:van_xuong:phu_the:2', birth(15, 12, 1970, 16, 1)],
    ['P2:van_xuong:phu_the:3', birth(2, 1, 1970, 0, 1)],
    ['P2:van_xuong:quan_loc:2', birth(2, 7, 1970, 18, 1)],
    ['P2:van_xuong:tai_bach:2', birth(2, 3, 1970, 0, 1)],
    ['P2:van_xuong:tai_bach:3', birth(8, 2, 1970, 4, 1)],
    ['P2:van_xuong:tu_tuc:2', birth(8, 1, 1970, 2, 1)],
    ['P2:van_xuong:tu_tuc:3', birth(8, 1, 1970, 0, 1)],
    ['P2:van_khuc:tu_tuc:2', birth(2, 9, 1970, 2, 1)],
    ['P2:van_khuc:tu_tuc:3', birth(8, 7, 1970, 12, 1)],
    ['P2:van_khuc:phu_the:2', birth(2, 12, 1978, 6, 1)],
    ['P2:van_khuc:phu_the:3', birth(2, 1, 1970, 6, 1)],
    ['P2:loc_ton:huynh_de:2', birth(2, 3, 1970, 10, -1)],
    ['P2:kinh_duong:tu_tuc:2', birth(2, 3, 1970, 4, 1)],
    ['P2:kinh_duong:tu_tuc:3', birth(8, 11, 1973, 14, -1)],
    ['P2:kinh_duong:tu_tuc:4', birth(8, 1, 1970, 6, -1)],
    ['P2:da_la:tu_tuc:2', birth(2, 1, 1970, 8, 1)],
    ['P2:da_la:tu_tuc:3', birth(8, 3, 1970, 10, 1)],
    ['P2:da_la:tu_tuc:4', birth(8, 1, 1970, 10, -1)],
    ['P2:kinh_duong:phu_mau:2', birth(8, 9, 1973, 18, 1)],
    ['P2:van_khuc:menh:2', birth(2, 5, 1970, 0, 1)],
    ['P2:van_khuc:menh:3', birth(2, 1, 1970, 8, -1)],
    ['P2:van_khuc:menh:4', birth(2, 3, 1970, 10, -1)],
    ['P2:ta_phu:menh:2', birth(2, 3, 1970, 20, 1)],
    ['P2:ta_phu:menh:3', birth(2, 1, 1970, 20, -1)],
    ['P2:ta_phu:menh:4', birth(15, 12, 1970, 20, -1)],
    ['P2:loc_ton:menh:3', birth(22, 3, 1970, 14, -1)],
    ['P2:kinh_duong:menh:2', birth(2, 3, 1970, 10, 1)],
    ['P2:kinh_duong:menh:4', birth(2, 3, 1970, 10, -1)],
    ['P2:hoa_tinh:menh:2', birth(8, 5, 1970, 16, 1)],
    ['P2:hoa_tinh:menh:3', birth(8, 1, 1970, 10, -1)],
    ['P2:linh_tinh:menh:2', birth(8, 5, 1970, 2, -1)],
    ['P2:linh_tinh:menh:3', birth(8, 3, 1970, 12, -1)],
    ['P2:dia_khong:menh:2', birth(2, 11, 1970, 10, -1)],
]);
const levelCSet = new Set(SUPPORTING_LEVELC_UNIT_IDS);
function buildPublishedSupportingWitnesses() {
    const map = new Map(supportingPublishedWitnesses(artifact, wave9));
    for (const [unit, input] of EXTRA_PUBLISHED_WITNESSES) map.set(unit, input);
    const need = new Map();
    for (const r of artifact.candidates) {
        if (r.publication !== 'released') continue;
        const unit = unitIdOf(r.candidateId);
        if (levelCSet.has(unit)) need.set(`${r.publicContent.starId}:${r.publicContent.palace}`, unit);
    }
    for (let y = 1970; y <= 2005 && need.size > 0; y++) {
        for (let m = 1; m <= 12 && need.size > 0; m++) {
            for (let h = 0; h < 24 && need.size > 0; h += 2) {
                const input = birth(((y * 7 + m * 3 + h) % 27) + 1, m, y, h, (y + m) % 2 === 0 ? 1 : -1);
                const chart = normalizedChartOf({ ...input, name: '' });
                if (!chart?.ok) continue;
                for (const p of chart.palaces) {
                    for (const s of p.stars) {
                        const cell = `${s.starId}:${p.functionId}`;
                        const unit = need.get(cell);
                        if (unit) { map.set(unit, input); need.delete(cell); }
                    }
                }
            }
        }
    }
    assert.equal(need.size, 0, `missing Level-C host witnesses: ${[...need.keys()].join(',')}`);
    return map;
}
const positives = buildPublishedSupportingWitnesses();
const endpoint = '/api/released-interpretations/v3';
const batchRoot = 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/';
const privateName = 'SYNTHETIC RELEASE QA PRIVATE NAME';


function checkPrivateBoundary(response, body) {
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const text = JSON.stringify(body);
    assert.ok(!text.includes(privateName));
    assert.doesNotMatch(text, INTERNALS);
    assert.doesNotMatch(text, /"(?:name|input|day|month|year|hour|gender)"\s*:/u);
}

test('committed public routes serve every released supporting cell and isolate prepared cohorts', async t => {
    defaultV3Release.warm();
    const server = createApp({ publicRateLimit: { limit: 2000 } }).listen(0, '127.0.0.1');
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
    const releasedPhuTinh = released.filter(record => getStarById(record.publicContent.starId)?.category === 'phu_tinh');
    assert.equal(releasedPhuTinh.length, 1017);
    const supporting = releasedPhuTinh.filter(record => !unitIdOf(record.candidateId).startsWith('P3:'));
    const select = ({ publicContent: { starId, palace } }) => ({ starId, palaceId: palace });
    const dto = record => ({ ...record.publicContent, applicability: 'APPLIES', provenance: record.provenance });
    const matchesRecord = (item, record) => {
        const uid = unitIdOf(record.candidateId);
        if (!levelCSet.has(uid)) return isDeepStrictEqual(item, dto(record));
        const expectedRegime = explicitCells.has(key(select(record))) ? 'derived_fallback' : 'derived_rule';
        return isDeepStrictEqual(item, { ...dto(record), regime: expectedRegime });
    };
    const key = ({ starId, palaceId }) => `${starId}:${palaceId}`;
    const releasedCells = new Set(supporting.map(row => key(select(row))));
    const explicitCells = new Set(
        supporting
            .filter(r => !levelCSet.has(unitIdOf(r.candidateId)))
            .map(r => key(select(r))),
    );
    assert.equal(supporting.length, 1011);
    assert.deepEqual(new Set(supporting.map(row => unitIdOf(row.candidateId))), new Set(positives.keys()));

    for (const record of supporting) {
        const unit = unitIdOf(record.candidateId);
        const selection = select(record);
        const input = { ...positives.get(unit), name: privateName };
        assert.equal(record.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[record.candidateId], unit);
        const data = await post({ input, selection });
        assert.deepEqual(data.selection, selection, unit);
        const cellRecords = supporting.filter(r => r.publicContent.starId === selection.starId && r.publicContent.palace === selection.palaceId);
        if (levelCSet.has(unit) && explicitCells.has(key(selection))) {
            assert.ok(data.interpretations.every(item => item.regime !== 'derived_rule'), `${unit}: explicit P2 suppresses derived_rule`);
            assert.ok(data.interpretations.every(item => cellRecords.some(r => matchesRecord(item, r))), unit);
            if (data.interpretations.some(item => item.regime === 'derived_fallback')) {
                assert.equal(data.interpretations.length, 1, unit);
                assert.ok(matchesRecord(data.interpretations[0], record), unit);
            }
            continue;
        }
        assert.equal(data.availability, 'released', unit);
        if (cellRecords.length === 1 || selection.starId === 'luu_ha') {
            assert.equal(data.interpretations.length, 1, unit);
            assert.ok(matchesRecord(data.interpretations[0], record), unit);
        } else {
            assert.ok(data.interpretations.length >= 1, unit);
            assert.ok(data.interpretations.some(item => matchesRecord(item, record)), unit);
            assert.ok(data.interpretations.every(item => cellRecords.some(r => matchesRecord(item, r))), unit);
        }
        assert.ok(data.interpretations[0].attributionVi.trim(), unit);
        assert.ok(data.interpretations[0].sourceDisclosureVi.trim(), unit);
    }
    // Verify the two phu_tinh-keyed P3 formations (indexed under formationPeerStarsOf) also serve cleanly over HTTP.
    for (const [unit, witnessInput] of [
        ['P3:formation:phu_bat_giap_menh:1', birth(17, 11, 1995, 18, -1)],
        ['P3:formation:xuong_khuc_giap_menh:1', birth(22, 11, 1996, 20, -1)],
    ]) {
        const record = byToken.get(tokenOf(unit));
        assert.equal(record.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[record.candidateId], unit);
        const data = await post({ input: { ...witnessInput, name: privateName }, selection: { starId: 'pha_quan', palaceId: 'menh' } });
        assert.equal(data.availability, 'released', unit);
        assert.ok(data.interpretations.some(item => item.regime === 'formation_peer' && item.formationName === record.publicContent.formationName), unit);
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
            const committedLevelCRecord = byToken.get(tokenOf(candidate.unitId));
            // The 27 Q2-Q4 cells are now released solely as governed Level-C derived units; Q2-Q4 prepared batch prose remains isolated.
            assert.ok(levelCSet.has(candidate.unitId) && committedLevelCRecord?.publication === 'released', candidate.unitId);
            const controls = Object.values(candidate.witnesses.engineCastControls);
            const colocated = controls.find(({ input }) => {
                const chart = normalizedChartOf({ ...input, name: '' });
                return chart?.ok && chart.palaces.some(palace => palace.functionId === selection.palaceId
                    && palace.stars.some(star => star.starId === selection.starId));
            });
            assert.ok(colocated, `${candidate.unitId}: real host-positive chart required`);
            const data = await post({ input: { ...colocated.input, name: privateName }, selection });
            assert.equal(data.availability, 'released', candidate.unitId);
            assert.deepEqual(data.interpretations, [{ ...dto(committedLevelCRecord), regime: 'derived_rule' }], candidate.unitId);
            for (const p of candidate.editorial?.paragraphs ?? []) {
                if (typeof p === 'string' && p.length > 20 && !committedLevelCRecord.publicContent.paragraphs.includes(p)) {
                    assert.ok(!JSON.stringify(data).includes(p), `${candidate.unitId}: Q2-Q4 prepared prose leaked`);
                }
            }
            checked++;
        }
    }
    assert.equal(checked, 27);
    t.diagnostic(`${checked} Q2–Q4 host-positive public requests served only Level-C derived readings and isolated prepared batch prose`);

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
