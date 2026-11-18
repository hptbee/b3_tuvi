// Chart-to-API integration tests across Wave A, Wave B (REVISIONS-27), and Wave C (REVISIONS-28)
// using the real committed v3-release.v1.json artifact, real engine casts (normalizedChartOf),
// real V1/V2 domain authority loaders, and Layer 4 M6 synthesis inspection.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readV3Inputs } from '../scripts/buildV3Release.mjs';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import {
    createV3ReleaseRuntime,
    loadPublishedDomainAuthority,
    V3_DOMAIN_AUTHORITY_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { buildReleasedSynthesis } from '../src/interpretation/releasedSynthesis.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const artifactText = fs.readFileSync(
    new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url),
    'utf8',
);
const releasedRows = JSON.parse(artifactText).candidates.filter((c) => c.publication === 'released');

const WAVE_A_UNIT_IDS = Object.freeze([
    'M3:menh:that_sat:02',
    'M3:menh:thai_duong:02a',
    'P2:thien_dong:tu_tuc:1',
    'P2:cu_mon:dien_trach:5',
    'P2:thai_am:quan_loc:2',
    'P2:thai_am:thien_di:1',
    'P2:da_la:tat_ach:1',
    'P2:hoa_tinh:phuc_duc:1',
    'P2:dia_kiep:menh:2',
]);

const WAVE_B_UNIT_IDS = Object.freeze([
    'P2:thien_dong:no_boc:2',
    'P2:thai_duong:no_boc:1',
    'P2:thai_duong:no_boc:2',
    'P2:thai_duong:tai_bach:1',
    'P2:thien_co:quan_loc:1',
    'P2:thien_co:quan_loc:2',
]);

const WAVE_C_UNIT_IDS = Object.freeze([
    'P2:tham_lang:phu_mau:1',
    'P2:cu_mon:phu_mau:1',
    'P2:tham_lang:quan_loc:1',
    'P2:cu_mon:quan_loc:1',
    'P2:liem_trinh:tai_bach:1',
    'P2:thai_am:no_boc:1',
]);

const ALL_WAVE_ABC_UNIT_IDS = Object.freeze([
    ...WAVE_A_UNIT_IDS,
    ...WAVE_B_UNIT_IDS,
    ...WAVE_C_UNIT_IDS,
]);

const inputs = readV3Inputs();
const authorityAll = loadPublishedDomainAuthority(root);
const authorityV1Only = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);

const runtimeAll = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => authorityAll });
const runtimeV1Only = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => authorityV1Only });
const runtimeOff = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => null });

const DIRECT_SERVED_UNITS = Object.freeze([
    // Wave A — P2-BR + P2-SETS
    {
        wave: 'A',
        unitId: 'P2:thien_dong:tu_tuc:1',
        starId: 'thien_dong',
        palaceId: 'tu_tuc',
        lane: 'V2',
        positive: { day: 3, month: 6, year: 1985, hour: 6, gender: -1 },
        excluded: { day: 3, month: 1, year: 1984, hour: 12, gender: -1 },
        negative: { day: 15, month: 3, year: 1985, hour: 0, gender: -1 },
        unresolved: { day: 3, month: 9, year: 1985, hour: 12, gender: -1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'A',
        unitId: 'P2:cu_mon:dien_trach:5',
        starId: 'cu_mon',
        palaceId: 'dien_trach',
        lane: 'V2',
        positive: { day: 3, month: 6, year: 1984, hour: 6, gender: -1 },
        excluded: { day: 3, month: 1, year: 1984, hour: 12, gender: -1 },
        negative: { day: 3, month: 1, year: 1984, hour: 0, gender: -1 },
        unresolved: { day: 25, month: 1, year: 1985, hour: 0, gender: -1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'A',
        unitId: 'P2:thai_am:quan_loc:2',
        starId: 'thai_am',
        palaceId: 'quan_loc',
        lane: 'V2',
        positive: { day: 3, month: 3, year: 1984, hour: 6, gender: -1 },
        excluded: { day: 25, month: 4, year: 1984, hour: 18, gender: -1 },
        negative: { day: 3, month: 1, year: 1984, hour: 0, gender: -1 },
        unresolved: { day: 3, month: 11, year: 1984, hour: 0, gender: -1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'A',
        unitId: 'P2:thai_am:thien_di:1',
        starId: 'thai_am',
        palaceId: 'thien_di',
        lane: 'V2',
        positive: { day: 3, month: 1, year: 1984, hour: 6, gender: -1 },
        excluded: { day: 15, month: 5, year: 1984, hour: 0, gender: -1 },
        negative: { day: 3, month: 1, year: 1984, hour: 0, gender: -1 },
        unresolved: { day: 15, month: 3, year: 1984, hour: 12, gender: -1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    // Wave A — Supporting contextual units (no servedUnder decision gate)
    {
        wave: 'A',
        unitId: 'P2:da_la:tat_ach:1',
        starId: 'da_la',
        palaceId: 'tat_ach',
        lane: 'NONE',
        positive: { year: 1984, month: 3, day: 10, hour: 18, gender: 1 },
        negative: { year: 1984, month: 3, day: 10, hour: 6, gender: 1 },
        unresolved: { year: 1967, month: 7, day: 20, hour: 12, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'kinh_duong',
    },
    {
        wave: 'A',
        unitId: 'P2:hoa_tinh:phuc_duc:1',
        starId: 'hoa_tinh',
        palaceId: 'phuc_duc',
        lane: 'NONE',
        positive: { day: 1, month: 1, year: 1990, hour: 0, gender: -1 },
        negative: { day: 1, month: 1, year: 1990, hour: 2, gender: -1 },
        unresolved: { year: 1967, month: 7, day: 20, hour: 12, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'linh_tinh',
    },
    {
        wave: 'A',
        unitId: 'P2:dia_kiep:menh:2',
        starId: 'dia_kiep',
        palaceId: 'menh',
        lane: 'NONE',
        positive: { day: 1, month: 1, year: 1990, hour: 2, gender: -1 },
        negative: { day: 1, month: 1, year: 1990, hour: 2, gender: 1 },
        unresolved: { year: 1967, month: 7, day: 20, hour: 12, gender: 1 },
        wrongPalace: 'phu_mau',
        wrongStar: 'dia_khong',
    },
    // Wave B — REVISIONS-27
    {
        wave: 'B',
        unitId: 'P2:thien_dong:no_boc:2',
        starId: 'thien_dong',
        palaceId: 'no_boc',
        lane: 'V2',
        positive: { year: 1960, month: 1, day: 6, hour: 12, gender: 1 },
        excluded: { year: 1960, month: 4, day: 28, hour: 8, gender: 1 },
        negative: { year: 1960, month: 1, day: 1, hour: 14, gender: 1 },
        unresolved: { year: 1960, month: 2, day: 8, hour: 14, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'B',
        unitId: 'P2:thai_duong:no_boc:1',
        starId: 'thai_duong',
        palaceId: 'no_boc',
        lane: 'V2',
        positive: { year: 1960, month: 7, day: 13, hour: 12, gender: 1 },
        excluded: { year: 1960, month: 5, day: 1, hour: 12, gender: 1 },
        negative: { year: 1960, month: 1, day: 1, hour: 0, gender: 1 },
        unresolved: { year: 1960, month: 2, day: 1, hour: 16, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'B',
        unitId: 'P2:thai_duong:no_boc:2',
        starId: 'thai_duong',
        palaceId: 'no_boc',
        lane: 'V2',
        positive: { year: 1960, month: 7, day: 1, hour: 0, gender: 1 },
        negative: { year: 1960, month: 5, day: 1, hour: 12, gender: 1 },
        unresolved: { year: 1960, month: 4, day: 28, hour: 0, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'B',
        unitId: 'P2:thai_duong:tai_bach:1',
        starId: 'thai_duong',
        palaceId: 'tai_bach',
        lane: 'V2',
        positive: { year: 1961, month: 4, day: 19, hour: 0, gender: 1 },
        negative: { year: 1961, month: 2, day: 22, hour: 12, gender: 1 },
        unresolved: { year: 1963, month: 4, day: 7, hour: 0, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'B',
        unitId: 'P2:thien_co:quan_loc:1',
        starId: 'thien_co',
        palaceId: 'quan_loc',
        lane: 'V2',
        positive: { year: 1960, month: 1, day: 28, hour: 12, gender: 1 },
        negative: { year: 1960, month: 2, day: 7, hour: 22, gender: 1 },
        unresolved: { year: 1960, month: 4, day: 1, hour: 4, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'B',
        unitId: 'P2:thien_co:quan_loc:2',
        starId: 'thien_co',
        palaceId: 'quan_loc',
        lane: 'V2',
        positive: { year: 1961, month: 2, day: 25, hour: 10, gender: 1 },
        negative: { year: 1960, month: 1, day: 1, hour: 10, gender: 1 },
        unresolved: { year: 1960, month: 2, day: 7, hour: 22, gender: -1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    // Wave C — REVISIONS-28 (6 nod-wave units)
    {
        wave: 'C',
        unitId: 'P2:tham_lang:phu_mau:1',
        starId: 'tham_lang',
        palaceId: 'phu_mau',
        lane: 'V2',
        positive: { year: 1960, month: 10, day: 25, hour: 0, gender: 1 },
        negative: { year: 1960, month: 2, day: 25, hour: 6, gender: 1 },
        unresolved: { year: 1960, month: 4, day: 25, hour: 12, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'C',
        unitId: 'P2:cu_mon:phu_mau:1',
        starId: 'cu_mon',
        palaceId: 'phu_mau',
        lane: 'V2',
        positive: { year: 1962, month: 7, day: 15, hour: 12, gender: 1 },
        negative: { year: 1960, month: 1, day: 3, hour: 18, gender: 1 },
        unresolved: { year: 1960, month: 4, day: 25, hour: 18, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'C',
        unitId: 'P2:tham_lang:quan_loc:1',
        starId: 'tham_lang',
        palaceId: 'quan_loc',
        lane: 'V2',
        positive: { year: 1962, month: 2, day: 15, hour: 6, gender: 1 },
        excluded: { year: 1961, month: 11, day: 15, hour: 0, gender: 1 },
        negative: { year: 1960, month: 1, day: 25, hour: 18, gender: 1 },
        unresolved: { year: 1961, month: 3, day: 3, hour: 18, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'C',
        unitId: 'P2:cu_mon:quan_loc:1',
        starId: 'cu_mon',
        palaceId: 'quan_loc',
        lane: 'V2',
        positive: { year: 1961, month: 2, day: 15, hour: 6, gender: 1 },
        excluded: { year: 1964, month: 5, day: 15, hour: 12, gender: 1 },
        negative: { year: 1961, month: 11, day: 25, hour: 12, gender: 1 },
        unresolved: { year: 1960, month: 2, day: 15, hour: 6, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'C',
        unitId: 'P2:liem_trinh:tai_bach:1',
        starId: 'liem_trinh',
        palaceId: 'tai_bach',
        lane: 'V2',
        positive: { year: 1965, month: 12, day: 15, hour: 0, gender: 1 },
        excluded: { year: 1962, month: 12, day: 15, hour: 12, gender: 1 },
        negative: { year: 1960, month: 2, day: 25, hour: 0, gender: 1 },
        unresolved: { year: 1960, month: 3, day: 15, hour: 6, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
    {
        wave: 'C',
        unitId: 'P2:thai_am:no_boc:1',
        starId: 'thai_am',
        palaceId: 'no_boc',
        lane: 'V2',
        positive: { year: 1962, month: 3, day: 15, hour: 12, gender: 1 },
        negative: { year: 1960, month: 2, day: 3, hour: 12, gender: 1 },
        unresolved: { year: 1960, month: 1, day: 15, hour: 8, gender: 1 },
        wrongPalace: 'menh',
        wrongStar: 'tu_vi',
    },
]);

test('Wave A/B/C committed artifact releases all 21 units with publicContent', () => {
    for (const unitId of ALL_WAVE_ABC_UNIT_IDS) {
        const row = releasedRows.find((r) => r.candidateId === tokenOf(unitId));
        assert.ok(row, `${unitId} must be released in committed v3-release.v1.json`);
        assert.equal(row.publication, 'released');
        assert.ok(Array.isArray(row.publicContent?.paragraphs) && row.publicContent.paragraphs.length > 0, `${unitId} publicContent`);
    }
});

test('Wave A/B/C direct-served P2 units serve on positive engine casts and fail closed on negative, excluded, unresolved, lane-off, and OD-UX-01 mismatch', () => {
    for (const spec of DIRECT_SERVED_UNITS) {
        const sel = { starId: spec.starId, palaceId: spec.palaceId };
        const posInput = { ...spec.positive, name: '' };
        const pos = runtimeAll.interpretIdentified(posInput, sel);
        assert.equal(pos.response.availability, 'released', `[Wave ${spec.wave}] ${spec.unitId} availability`);
        assert.ok(pos.served.some((s) => s.unitId === spec.unitId), `[Wave ${spec.wave}] ${spec.unitId} served on positive`);

        // OD-UX-01: wrong palace or wrong star on the same positive chart never serves this unit
        const wrongPalace = runtimeAll.interpretIdentified(posInput, { starId: spec.starId, palaceId: spec.wrongPalace });
        assert.ok(!wrongPalace.served.some((s) => s.unitId === spec.unitId), `${spec.unitId} does not leak onto ${spec.wrongPalace}`);
        const wrongStar = runtimeAll.interpretIdentified(posInput, { starId: spec.wrongStar, palaceId: spec.palaceId });
        assert.ok(!wrongStar.served.some((s) => s.unitId === spec.unitId), `${spec.unitId} does not leak onto ${spec.wrongStar}`);

        if (spec.excluded) {
            const excl = runtimeAll.interpretIdentified({ ...spec.excluded, name: '' }, sel);
            assert.ok(!excl.served.some((s) => s.unitId === spec.unitId), `${spec.unitId} fails closed on EXCLUDED`);
        }
        const neg = runtimeAll.interpretIdentified({ ...spec.negative, name: '' }, sel);
        assert.ok(!neg.served.some((s) => s.unitId === spec.unitId), `${spec.unitId} fails closed on DOES_NOT_APPLY`);

        const unr = runtimeAll.interpretIdentified({ ...spec.unresolved, name: '' }, sel);
        assert.ok(!unr.served.some((s) => s.unitId === spec.unitId), `${spec.unitId} fails closed on UNRESOLVED`);

        if (spec.lane === 'V2') {
            assert.ok(!runtimeV1Only.interpretIdentified(posInput, sel).served.some((s) => s.unitId === spec.unitId), `${spec.unitId} fails closed without V2 lane`);
            assert.ok(!runtimeOff.interpretIdentified(posInput, sel).served.some((s) => s.unitId === spec.unitId), `${spec.unitId} fails closed with authority off`);
        } else if (spec.lane === 'NONE') {
            assert.ok(runtimeOff.interpretIdentified(posInput, sel).served.some((s) => s.unitId === spec.unitId), `${spec.unitId} serves without domain authority`);
        }
    }
});

test('Wave A M3:menh:that_sat:02 stays UNRESOLVED with live peer 03a and fails closed across full-wave runtime', () => {
    const unitId = 'M3:menh:that_sat:02';
    const soloInput = { year: 1973, month: 6, day: 23, hour: 16, gender: -1, name: '' };
    const negInput = { year: 2006, month: 11, day: 15, hour: 16, gender: -1, name: '' };
    const cohostInput = { year: 1980, month: 7, day: 7, hour: 18, gender: -1, name: '' };

    const p2Exec = createPublishedP2Executor(root, { capability: authorityAll });
    const row = p2Exec(normalizedChartOf(soloInput), unitId, 'COMPUTED');
    assert.equal(row.unitId, unitId);
    assert.equal(row.result, 'UNRESOLVED');
    assert.ok(row.peers.some((p) => p.unitId === 'M3:menh:that_sat:03a' && p.peerEffect === 'LIVE_PEER' && p.result === 'UNRESOLVED'));

    const fullWaveRes = runtimeAll.interpretIdentified(soloInput, { starId: 'that_sat', palaceId: 'menh' });
    assert.ok(!fullWaveRes.served.some((s) => s.unitId === unitId));
    assert.ok(fullWaveRes.undetermined.some((u) => u.unitId === unitId));
    assert.ok(!runtimeAll.interpretIdentified(negInput, { starId: 'that_sat', palaceId: 'menh' }).served.some((s) => s.unitId === unitId));
    assert.ok(!runtimeAll.interpretIdentified(cohostInput, { starId: 'that_sat', palaceId: 'menh' }).served.some((s) => s.unitId === unitId));
});

test('Wave A M3:menh:thai_duong:02a enforces dual D-1 + D-8a authority and fails closed on co-hosted or non-M real casts', () => {
    const unitId = 'M3:menh:thai_duong:02a';
    const maoInput = { day: 19, month: 11, year: 2007, hour: 16, gender: 1, name: '' }; // M under D-1, co-hosted w/ Thiên Lương
    const tiSoloInput = { day: 1, month: 12, year: 2022, hour: 0, gender: -1, name: '' }; // solo D-8a, H under D-1
    const absentInput = { day: 13, month: 12, year: 1996, hour: 8, gender: 1, name: '' };

    const maoRes = runtimeAll.interpretIdentified(maoInput, { starId: 'thai_duong', palaceId: 'menh' });
    assert.ok(!maoRes.served.some((s) => s.unitId === unitId));
    const tiRes = runtimeAll.interpretIdentified(tiSoloInput, { starId: 'thai_duong', palaceId: 'menh' });
    assert.ok(!tiRes.served.some((s) => s.unitId === unitId));
    const absRes = runtimeAll.interpretIdentified(absentInput, { starId: 'thai_duong', palaceId: 'menh' });
    assert.ok(!absRes.served.some((s) => s.unitId === unitId));
});

test('Layer 4 M6 private synthesis integrates real Wave C served readings while staying WITHHELD and score-free', async () => {
    const synthesis = await buildReleasedSynthesis(
        { year: 1962, month: 7, day: 15, hour: 12, gender: 1 },
        { v3Runtime: runtimeAll },
    );
    assert.equal(synthesis.ok, true);
    assert.equal(synthesis.publication, 'WITHHELD');
    const phuMau = synthesis.palaces.find((p) => p.functionId === 'phu_mau');
    assert.ok(phuMau.evidence.some((e) => e.unitId === 'P2:cu_mon:phu_mau:1'));
    assert.equal(synthesis.wholeChart.tamPhuongTuChinhLinkage.method, 'NONE');
    assert.equal(synthesis.wholeChart.attributionSummary.crossSourceMerge, 'FORBIDDEN');
    assert.equal(synthesis.wholeChart.temporalReadiness.publication, 'WITHHELD');
    assert.equal(synthesis.wholeChart.limitations.fourLayerGates.layer3FormationAuthority.proseEligibility, 'WITHHELD');
    assert.ok(!/"score"|"verdict"|"rank"/.test(JSON.stringify(synthesis)));
});
