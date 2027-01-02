import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import { createApp } from '../src/app.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { normalizedChartOf, normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { expectedOn } from './fixtures/b3Utc7References.mjs';
import { SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,
    SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,
    SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS, unitIdOf, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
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
// Exact accepted additions since fd2e436a: 58 explicit P2 units. Keep independently
// withheld registrations out of the witness sweep; no synthetic permissions.
const LATER_HELD_IDS = new Set(['P2:loc_ton:tu_tuc:2', 'P2:linh_tinh:phuc_duc:3', 'P2:van_khuc:tai_bach:3', 'P2:van_khuc:tai_bach:4']);
const LATER_P2_IDS = [
    ...SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,
    ...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,
    ...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.filter(id => !LATER_HELD_IDS.has(id)),
    ...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS.filter(id => !LATER_HELD_IDS.has(id)),
];
// Literal positive ENGINE_CAST controls from phase9deSupportingLevelCFormations,
// phase10eM2SupRev83, and phase12cCombo58AndSupTail (not fabricated observations).
const LATER_LITERAL_WITNESSES = new Map([
    ['P2:dia_kiep:menh:3', birth(5, 7, 1970, 20, 1)],
    ['P2:ta_phu:tai_bach:3', birth(5, 5, 1970, 12, 1)],
    ['P2:huu_bat:tai_bach:3', birth(5, 5, 1970, 12, 1)],
    ['P2:huu_bat:phuc_duc:2', birth(9, 2, 1970, 12, 1)],
    ['P2:huu_bat:phuc_duc:3', birth(1, 1, 1970, 4, 1)],
    ['P2:van_xuong:thien_di:2', birth(9, 4, 1970, 2, 1)],
    ['P2:van_khuc:thien_di:2', birth(5, 6, 1970, 8, 1)],
    ['P2:van_khuc:thien_di:3', birth(1, 1, 1970, 2, 1)],
    ['P2:ta_phu:thien_di:2', birth(1, 1, 1970, 8, 1)],
    ['P2:huu_bat:thien_di:2', birth(9, 3, 1970, 0, 1)],
    ['P2:ta_phu:tu_tuc:4', birth(24, 6, 1972, 14, 1)],
    ['P2:ta_phu:tu_tuc:5', birth(18, 2, 1970, 14, 1)],
    ['P2:loc_ton:tu_tuc:3', birth(6, 2, 1970, 6, 1)],
    ['P2:van_xuong:tat_ach:3', birth(8, 3, 1970, 4, 1)],
    ['P2:linh_tinh:phuc_duc:4', birth(3, 2, 1991, 18, 1)],
]);
function addLaterSupportingWitnesses(map) {
    assert.equal(LATER_P2_IDS.length, 58);
    assert.equal(new Set(LATER_P2_IDS).size, 58);
    for (const id of LATER_P2_IDS) {
        const token = tokenOf(id), record = byToken.get(token);
        assert.equal(record?.publication, 'released', id);
        assert.equal(record.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[token], id);
    }
    for (const id of LATER_HELD_IDS) assert.equal(byToken.get(tokenOf(id))?.publication, 'withheld', id);
    for (const [id, input] of LATER_LITERAL_WITNESSES) map.set(id, input);
    assert.equal(defaultV3Release.warm(), true);
    const discover = (ids, inputs) => {
        const need = new Set(ids);
        for (const input of inputs) {
            if (!need.size) break;
            if (convertB3(input).calendar?.certainty !== 'COMPUTED') continue;
            const cast = normalizedChartCastOf({ ...input, name: '' });
            if (!cast?.chart?.ok) continue;
            const placements = new Set(cast.chart.palaces.flatMap(p => p.stars.map(s => s.starId + ':' + p.functionId)));
            const groups = new Map();
            for (const id of need) {
                const [, starId, palaceId] = id.split(':');
                const cell = starId + ':' + palaceId;
                if (placements.has(cell)) groups.set(cell, { starId, palaceId });
            }
            if (!groups.size) continue;
            const prepared = defaultV3Release.prepareCast(cast);
            for (const selection of groups.values()) {
                const trace = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', selection, prepared);
                if (trace.traceStatus !== 'COMPLETE' || trace.response.availability !== 'released') continue;
                for (const served of trace.served) {
                    if (!need.has(served.unitId)) continue;
                    assert.equal(served.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[tokenOf(served.unitId)]);
                    map.set(served.unitId, input); need.delete(served.unitId);
                }
            }
        }
        assert.deepEqual([...need], [], 'every added released unit needs an actual positive ENGINE_CAST witness');
    };
    // Same bounded deterministic corpus as phase11cSupportingJ2, with only
    // COMPUTED dates and exact served identities. The HTTP loop below still
    // independently checks the complete committed DTO for every unit.
    function* p11cInputs() {
        for (let year = 1970; year <= 1981; year++)
            for (let month = 1; month <= 12; month++)
                for (let hour = 0; hour < 24; hour += 2)
                    yield { year, month, day: ((year * 7 + month * 5 + (hour / 2) * 3) % 28) + 1, hour, gender: 1 };
    }
    function* p9dInputs() {
        for (let year = 1984; year <= 1991; year++)
            for (let month = 1; month <= 12; month += 2)
                for (let day = 5; day <= 25; day += 10)
                    for (let hour = 0; hour < 24; hour += 4)
                        yield { year, month, day, hour, gender: 1 };
    }
    discover(SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.filter(id => !LATER_HELD_IDS.has(id)), p11cInputs());
    discover(['P2:loc_ton:tai_bach:2'], p9dInputs());
}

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
    addLaterSupportingWitnesses(map);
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
    assert.equal(releasedPhuTinh.length, 1017 + 58 + 3);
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
    assert.equal(supporting.length, 1011 + 58);
    assert.deepEqual(new Set(supporting.map(row => unitIdOf(row.candidateId))), new Set(positives.keys()));

    const ledger = read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
    const assertApproved = (id, contentDigest, reportDigest) => {
        const c = byToken.get(tokenOf(id)), entry = ledger.entries.find(e => e.starId === c.candidateId);
        assert.equal(c.publication, 'released', id);
        assert.equal(c.contentDigest, contentDigest, id);
        assert.equal(V3_COMMITTED_RELEASED_DIGESTS[c.candidateId], contentDigest, id);
        assert.equal(entry.contentDigest, contentDigest, id);
        const approval = entry.aiVerification.at(-1);
        assert.equal(approval.decision, 'approved', id);
        assert.equal(approval.reviewedDigest, contentDigest, id);
        assert.equal(approval.reportSha256, reportDigest, id);
        const text = readFileSync(new URL('../../' + approval.reportPath, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
        assert.equal(createHash('sha256').update(text).digest('hex'), reportDigest, id);
        const report = JSON.parse(text);
        assert.equal(report.starId, c.candidateId, id);
        assert.equal(report.reviewedDigest, contentDigest, id);
        assert.equal(report.decision, 'approved', id);
        assert.equal(report.profileId, approval.profileId, id);
        assert.equal(report.model, approval.model, id);
        return c;
    };
    const identity = (id, c, servedUnder) => ({unitId: id, candidateId: c.candidateId, contentDigest: c.contentDigest, servedUnder});

    for (const record of supporting) {
        const unit = unitIdOf(record.candidateId);
        const selection = select(record);
        const input = { ...positives.get(unit), name: privateName };
        assert.equal(record.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[record.candidateId], unit);
        const response = await post({ input, selection });
        assert.deepEqual(response.selection, selection, unit);
        // Exact later approved P3 coexistence on the original :3 witness. Do not
        // treat a generic formation_peer as a P2 match or relax any other cell.
        let data = response;
        if (unit === 'P2:loc_ton:menh:3') {
            assert.deepEqual(input, { ...birth(22, 3, 1970, 14, -1), name: privateName });
            assert.equal(convertB3(input).calendar.certainty, 'COMPUTED');
            const chart = normalizedChartOf(input);
            const branch = n => chart.palaces.find(p => p.branchId === n);
            const stars = n => branch(n).stars.map(s => s.starId);
            assert.equal(branch(9).functionId, 'menh');
            assert.ok(['loc_ton', 'tu_vi', 'thien_phu', 'thien_ma'].every(s => stars(9).includes(s)));
            assert.equal(branch(6).functionId, 'tu_tuc');
            assert.ok(stars(6).includes('hoa_loc'));
            assert.ok(stars(8).includes('da_la') && stars(10).includes('kinh_duong'));
            const amLocId = 'P3:formation:am_loc:1', kinhDaId = 'P3:formation:kinh_da_giap_menh:1';
            const amLoc = assertApproved(amLocId,
                'd6bc44b7d64c02b920dfb1bed95eaf26af3fc0296323d234d1bd0e81ae902bfe',
                '8cdb6f08e92ebb0b16bfdf69552cbc630bab6419913dab5cdc81f3f01010262d');
            const kinhDa = assertApproved(kinhDaId,
                '5dca0366fc17ab32414b1c025885d26994aa4a0525dd0f224a0806a92ba4cef0',
                'f5040ffa0f1043e9ed78f26bdad74d5ab5429c6834e36dfa941822df78c814b9');
            assert.equal(record.contentDigest, '147ba55fbd649b3bda702a201d32bc685fc3a1596d73c26161f28fe2356464ee');
            const trace = defaultV3Release.interpretIdentified(input, selection);
            assert.equal(trace.traceStatus, 'COMPLETE');
            assert.deepEqual(trace.response, response);
            assert.equal(response.availability, 'released');
            assert.equal(response.undetermined, true);
            assert.deepEqual(trace.served, [
                identity(amLocId, amLoc, ['MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-UNIT', 'MDC-D3/1#L-10',
                    'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL']),
                identity(unit, record, ['MDC-COSTAR/1#OD-COSTAR-PAIRING-01', 'MDC-COSTAR/1#OD-P3-COSTARS', 'MDC-SUPCTX-S4/1#PRE553-MENH',
                    'MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE']),
            ]);
            assert.deepEqual(trace.undetermined, [
                identity(kinhDaId, kinhDa, ['MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-UNIT', 'MDC-D3/1#L-10',
                    'MDC-SCOPE006-FORM/2#S6-D1-MENH', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL']),
            ]);
            assert.deepEqual(response.interpretations, [
                {...dto(amLoc), regime: 'formation_peer', peerPolicy: {precedence: 'NONE', netting: false, suppression: false, polarityRead: false},
                    formationId: 'am-loc', lifecycle: {thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED'}},
                dto(record),
            ]);
            // The P2 checks below still evaluate the exact P2 response only,
            // after separately authenticating and checking the whole peer DTO.
            data = {...response, interpretations: response.interpretations.slice(1)};
        } else if (unit === 'P2:huu_bat:menh:2') {
            // The complete 1069-witness diagnostic found exactly this other
            // approved formation coexistence on the original EXP-4 witness.
            assert.deepEqual(input, { ...birth(20, 11, 1971, 20, 1), name: privateName });
            assert.equal(convertB3(input).calendar.certainty, 'COMPUTED');
            const menh = normalizedChartOf(input).palaces.find(p => p.functionId === 'menh');
            assert.equal(menh.branchId, 2);
            assert.ok(['ta_phu', 'huu_bat', 'thai_duong', 'thai_am'].every(id => menh.stars.some(s => s.starId === id)));
            const formationId = 'P3:formation:ta_huu_dong_cung:1', siblingId = 'P2:huu_bat:menh:3';
            const taHuu = assertApproved(formationId,
                '4c8e96427b102981c7b735809906f92a490d764e5a2795a169e344b19a19e13d',
                '07007a576c8752cbdefdbe2cbdfcd2940e4563468debf3f56e8e60f130f9d898');
            const sibling = byToken.get(tokenOf(siblingId));
            assert.equal(sibling.publication, 'released');
            assert.equal(record.contentDigest, '83a1fe883c29d35fd1c1888712397ec390d63fc3c4b28f3c0529f42e2fd98a5e');
            assert.equal(sibling.contentDigest, '47683458db63ba3d1a903c619cb46dacd96768c486b17d2c0ced7d73734288e6');
            assert.equal(sibling.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[sibling.candidateId]);
            const trace = defaultV3Release.interpretIdentified(input, selection);
            assert.equal(trace.traceStatus, 'COMPLETE');
            assert.deepEqual(trace.response, response);
            assert.equal(response.availability, 'released');
            assert.equal(response.undetermined, false);
            assert.deepEqual(trace.undetermined, []);
            assert.deepEqual(trace.served, [
                identity(formationId, taHuu, ['MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-UNIT', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE']),
                identity(unit, record, ['MDC-D3/1#L-10', 'MDC-SUPCTX-S4/1#PRE553-MENH', 'MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI']),
                identity(siblingId, sibling, ['MDC-SUPCTX-S4/1#PRE553-MENH', 'MDC-SUPCTX/1#SUP-ZONE']),
            ]);
            assert.deepEqual(response.interpretations, [
                {...dto(taHuu), starId: 'huu_bat', cohostStarIds: ['ta_phu'], regime: 'formation_peer',
                    peerPolicy: {precedence: 'NONE', netting: false, suppression: false, polarityRead: false},
                    formationId: 'ta-huu-dong-cung', lifecycle: {thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED'}},
                dto(record), dto(sibling),
            ]);
            data = {...response, interpretations: response.interpretations.slice(1)};
        }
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
    // Three further supporting-keyed formations have separately accepted
    // geometry witnesses (Phase 9E-04 and Phase 12C COMBO_58).
    for (const [unit, starId, witnessInput] of [
        ['P3:formation:ta_huu_dong_cung:1', 'ta_phu', birth(5, 5, 1970, 20, 1)],
        ['P3:formation:am_loc:1', 'loc_ton', birth(19, 2, 1970, 12, 1)],
        ['P3:formation:kinh_da_giap_menh:1', 'loc_ton', birth(19, 10, 1971, 2, 1)],
    ]) {
        const record = byToken.get(tokenOf(unit));
        assert.equal(record?.publication, 'released', unit);
        assert.equal(record.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[record.candidateId], unit);
        const data = await post({ input: { ...witnessInput, name: privateName }, selection: { starId, palaceId: 'menh' } });
        assert.equal(data.availability, 'released', unit);
        const item = data.interpretations.find(item => item.regime === 'formation_peer' && item.formationName === record.publicContent.formationName);
        assert.ok(item, unit);
        assert.deepEqual(item.paragraphs, record.publicContent.paragraphs, unit);
        assert.deepEqual(item.provenance, record.provenance, unit);
        assert.equal(item.polarity, record.publicContent.polarity, unit);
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
