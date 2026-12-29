// Pha Quan x Menh wave release (contract /2) against the REAL committed runtime and the real HTTP routes.
// No synthetic approvals: every expectation is a real engine cast served through the committed artifact.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {createV3Interpreter, defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {readV3Inputs} from '../scripts/buildV3Release.mjs';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {tokenOf, WAVE_UNIT_IDS, V3_RECORD_IDS} from '../src/knowledge/v3Release/v3Content.js';
import {V3_P3_FORMATION_REGISTRATIONS} from '../src/knowledge/v3Release/v3Inputs.js';
import {publicFormationLifecycleFor} from '../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadWave2Sources} from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
import {wave1Blocked, compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit, prepareP2Archive} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {createP2IntegrationWithArchives} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCell} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart, LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS} from './fixtures/supportingContextualRelease.mjs';
import {V3_COMMITTED_RELEASED, V3_COMMITTED_RELEASED_DIGESTS, V3_COMMITTED_RUNTIME_RELEASED_COUNT} from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const artifact = JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'));
const SELECTION = Object.freeze({starId: 'pha_quan', palaceId: 'menh'});
const unit = n => n.startsWith('P3:') ? n : `P2M3:pha_quan:menh:${n}`;
const sourceRecords = JSON.parse(readV3Inputs().packet).records;
const candidate = id => {const token=tokenOf(/^(?:P2M3|M3|P3):/u.test(id)?id:unit(id)),row=artifact.candidates.find(c=>c.candidateId===token);return {...row,publicContent:sourceRecords.find(r=>r.starId===token)?.publicContent};};
const VU_SELECTION = Object.freeze({starId: 'vu_khuc', palaceId: 'menh'});
const vuUnit = n => n.startsWith('P3:') ? n : `P2M3:vu_khuc:menh:${n}`;
const CU_SELECTION = Object.freeze({starId: 'cu_mon', palaceId: 'menh'});
const TT_SELECTION = Object.freeze({starId: 'thien_tuong', palaceId: 'menh'});
const cuUnit = n => `M3:menh:cu_mon:${n}`;
const ttUnit = n => `M3:menh:thien_tuong:${n}`;
const LT_SELECTION = Object.freeze({starId: 'liem_trinh', palaceId: 'menh'});
const TA_SELECTION = Object.freeze({starId: 'thai_am', palaceId: 'menh'});
const ltUnit = n => n.startsWith('P3:') ? n : `M3:menh:liem_trinh:${n}`;
const taUnit = n => n.startsWith('P3:') ? n : `M3:menh:thai_am:${n}`;
const input = (day, month, year, hour, gender) => ({day, month, year, hour, gender});
// [input, availability, undetermined, served unit suffixes in artifact order]
const CASES = Object.freeze([
    // 04a, 05, 07, 12 and 14 are withheld by their OD-PP-1 commissioned rejections: they are never served, and a chart
    // where only they would apply is undetermined (never a settled negative).
    ['04a only (withheld, OD-PP-1) + Phụ Bật Giáp Mệnh (P3)', input(17, 11, 1995, 18, -1), 'released', true, ['P3:formation:phu_bat_giap_menh:1']],
    ['04a then 07 (both withheld, OD-PP-1) + Xương Khúc Giáp Mệnh (P3)', input(22, 11, 1996, 20, -1), 'released', true, ['P3:formation:xuong_khuc_giap_menh:1']],
    ['05 (withheld, OD-PP-1) then 10a', input(6, 1, 1974, 14, 1), 'released', true, ['10a', '02', '03']],
    ['10a then 12 (withheld, OD-PP-1; :28 contested)', input(27, 3, 1996, 6, 1), 'released', true, ['10a', '02', '03']],
    ['14 (withheld, OD-PP-1) with convention-dependent 04a + Nhất Sinh Cô Bần (P3)', input(26, 8, 1964, 21, 1), 'released', true, ['P3:formation:nhat_sinh_co_ban:1']],
    ['10a with 05 withheld (OD-PP-1)', input(12, 9, 1974, 16, 1), 'released', true, ['10a', '02', '03']],
    ['only convention-dependent 04a', input(21, 8, 1993, 17, 1), 'not_evaluable', false, []],
    ['Pha Quan not in Menh', input(10, 3, 1993, 12, 1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
// Vu Khuc / Menh: verified real-chart outcomes. [label, input, availability, undetermined, served unit suffixes in artifact order]
const VU_CASES = Object.freeze([
    ['03a then 04a + Tham Vũ Đồng Hành & Minh Lộc Ám Lộc (P3)', input(19, 3, 1969, 16, 1), 'released', true, ['03a', '04a', 'P3:formation:tham_vu_dong_hanh:1', 'P3:formation:am_loc:1']],
    ['03a with convention-dependent 04a', input(10, 1, 1960, 4, 1), 'released', true, ['03a']],
    ['04a only + Tham Vũ Đồng Hành (P3)', input(24, 3, 1965, 16, 1), 'released', true, ['04a', 'P3:formation:tham_vu_dong_hanh:1']],
    ['female chart: 03a contested by a live peer; only the D-8a 02 is served, the chart stays undetermined', input(24, 5, 2004, 14, -1), 'released', true, ['02']],
    ['04a excluded only under EX-1 + Tham Vũ Đồng Hành & Xương Khúc Giáp Mệnh (P3)', input(17, 9, 2011, 16, 1), 'released', true, ['P3:formation:tham_vu_dong_hanh:1', 'P3:formation:xuong_khuc_giap_menh:1']],
    ['Vu Khuc in Menh, no settled single-star unit + Tham Vũ Đồng Hành (P3)', input(17, 3, 1998, 4, -1), 'released', true, ['P3:formation:tham_vu_dong_hanh:1']],
    ['Vu Khuc not in Menh', input(17, 6, 1984, 6, -1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
// Cu Mon / Menh and Thien Tuong / Menh: verified real-chart outcomes. [label, input, availability, undetermined, served unit suffixes]
const CU_CASES = Object.freeze([
    ['04', input(14, 5, 1987, 2, 1), 'released', false, ['04']],
    ['05 (the faithful, uneuphemised reading)', input(13, 12, 1978, 0, 1), 'released', false, ['05']],
    ['06 (Kinh Duong co-host)', input(23, 12, 2024, 18, -1), 'released', true, ['06']],
    ['Cu Mon in Menh, conditions not met', input(24, 3, 1974, 12, 1), 'no_applicable', false, []],
    ['Cu Mon not in Menh', input(3, 2, 1978, 16, -1), 'no_applicable', false, []],
    ['near miss: Cu Mon in Menh at Mao with a Canh (non-Giap) stem', input(15, 2, 1960, 22, 1), 'no_applicable', false, []],
    ['near miss: Cu Mon in Menh at Ngo with a Tan stem', input(15, 6, 1961, 0, 1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
const TT_CASES = Object.freeze([
    ['04c', input(18, 6, 1987, 12, -1), 'released', true, ['04c']],
    ['Thien Tuong in Menh, no settled unit: the D-8a 02 is undecided (SCOPE-1), so never a settled negative', input(10, 2, 1997, 20, -1), 'not_evaluable', false, []],
    ['Thien Tuong not in Menh', input(3, 2, 1978, 16, -1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
// Liem Trinh / Menh and Thai Am / Menh (Wave 2 families): verified real-chart outcomes.
const LT_CASES = Object.freeze([
    ['08a + Sinh Bất Phùng Thời (P3)', input(12, 9, 1964, 14, 1), 'released', false, ['08a', 'P3:formation:sinh_bat_phung_thoi:1']],
    ['09 mixed, served at Mão/Dậu (Bính, 1966-09-08 h21 male)', input(8, 9, 1966, 21, 1), 'released', false, ['09']],
    ['09 contested at Tý/Ngọ (live peer 15b), 08a does not apply + Tài Dữ Tù Cừu (P3)', input(12, 2, 1966, 3, 1), 'released', true, ['P3:formation:tai_du_tu_cuu:1']],
    ['Liem Trinh in Menh, conditions not met', input(4, 12, 1986, 8, 1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
const TA_CASES = Object.freeze([
    ['05a', input(12, 12, 1992, 10, -1), 'released', true, ['05a']],
    ['05b + Nguyệt Lãng Thiên Môn (P3)', input(8, 5, 2005, 12, -1), 'released', false, ['05b', '02', 'P3:formation:nguyet_lang_thien_mon:1']],
    ['05a then 05b + Nguyệt Lãng Thiên Môn (P3)', input(27, 1, 1969, 4, 1), 'released', false, ['05a', '05b', '02', 'P3:formation:nguyet_lang_thien_mon:1']],
    ['05a contested by the Mao solitary-and-short-lived peer; only the D-8a 02 is served', input(13, 4, 1988, 0, 1), 'released', true, ['02']],
    ['Thai Am in Menh, only the D-8a 02 applies', input(10, 9, 1991, 12, -1), 'released', false, ['02']],
    ['Thai Am not matching a released placement', input(12, 3, 2002, 14, -1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
const TV_SELECTION = Object.freeze({starId: 'tu_vi', palaceId: 'menh'});
const TP_SELECTION = Object.freeze({starId: 'thien_phu', palaceId: 'menh'});
const tvUnit = n => n.startsWith('P3:') ? n : `M3:menh:tu_vi:${n}`;
const tpUnit = n => n.startsWith('P3:') ? n : `M3:menh:thien_phu:${n}`;
// Tu Vi / Menh and Thien Phu / Menh (Wave 2f): engine-verified real-chart outcomes. gender: 1 male, -1 female.
const TV_CASES = Object.freeze([
    ['09 only + Hỏa Linh Giáp Mệnh (P3)', input(5, 2, 2013, 2, -1), 'released', false, ['09', 'P3:formation:hoa_linh_giap_menh:1']],
    ['09 contested (Quy stem), 19b does not apply', input(16, 1, 1994, 2, -1), 'not_evaluable', false, []],
    ['male chart: 09 contested by the 17a/17b peers', input(3, 8, 2002, 14, 1), 'not_evaluable', false, []],
    ['Tu Vi in Menh, conditions not met + Hỏa Linh Giáp Mệnh (P3)', input(24, 3, 2000, 6, -1), 'released', false, ['P3:formation:hoa_linh_giap_menh:1']],
    ['19b (male)', input(3, 3, 1973, 22, 1), 'released', false, ['19b']],
    ['19b (male), second witness + Phụ Bật Củng Chủ (P3)', input(14, 12, 1998, 4, 1), 'released', false, ['19b', 'P3:formation:phu_bat_cung_chu:1']],
    ['19b is male-only: female chart serves only Phụ Bật Củng Chủ (P3)', input(16, 5, 1990, 4, -1), 'released', false, ['P3:formation:phu_bat_cung_chu:1']],
    ['Tu Vi not in Menh', input(17, 11, 1993, 22, -1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
const TP_CASES = Object.freeze([
    ['05 (female, served at Dan with Ta/Huu or at Tuat)', input(23, 12, 1999, 4, -1), 'released', false, ['05']],
    ['06a + Phụ Bật Giáp Mệnh (P3)', input(17, 10, 1986, 18, 1), 'released', false, ['06a', 'P3:formation:phu_bat_giap_menh:1']],
    ['06a, second witness (female)', input(10, 1, 2007, 6, -1), 'released', false, ['06a']],
    ['06b', input(3, 9, 1980, 18, 1), 'released', false, ['06b']],
    ['06b, second witness', input(21, 8, 1994, 10, 1), 'released', false, ['06b']],
    ['06b, third witness', input(6, 4, 1964, 12, 1), 'released', false, ['06b']],
    ['05 withheld by the DSP-58 ALL_CHARTS guard (female 空劫, contested)', input(22, 9, 1979, 22, -1), 'not_evaluable', false, []],
    ['05 contested by the male 空劫 verse', input(9, 11, 1999, 2, 1), 'not_evaluable', false, []],
    ['06a withheld by the DSP-58 ALL_CHARTS guard (female 空劫, contested)', input(22, 7, 2011, 20, -1), 'not_evaluable', false, []],
    ['06a contested by the male 空劫 verse', input(4, 12, 1995, 4, 1), 'not_evaluable', false, []],
    ['06b contested (female, 2014-07-21)', input(21, 7, 2014, 5, -1), 'not_evaluable', false, []],
    ['05 contested by the Vu Khuc co-host', input(13, 7, 2009, 2, -1), 'not_evaluable', false, []],
    ['06b contested at Thin (MX-05)', input(15, 1, 1985, 18, 1), 'not_evaluable', false, []],
    ['06b contested (female, 2024-12-15)', input(15, 12, 2024, 18, -1), 'not_evaluable', false, []],
    ['06b contested at Mui', input(11, 9, 2020, 2, 1), 'not_evaluable', false, []],
    ['Thien Phu in Menh, conditions not met', input(10, 12, 2001, 10, -1), 'no_applicable', false, []],
    ['Thien Phu in Menh, conditions not met (Ty hour 0)', input(2, 1, 1960, 0, -1), 'no_applicable', false, []],
    ['Thien Phu in Menh, conditions not met (1989)', input(7, 6, 1989, 0, -1), 'no_applicable', false, []],
    ['uncertain calendar boundary', input(7, 7, 1967, 18, 1), 'not_evaluable', false, []]
]);
const P3_DEF_BY_UNIT = new Map(V3_P3_FORMATION_REGISTRATIONS.map(p => [p.unitId, p.definitionId]));
const servedItem = (id, selection) => {
    const c = candidate(id);
    if (id.startsWith('P3:')) {
        const peerCohosts = [...new Set([c.publicContent.starId, ...(c.publicContent.cohostStarIds || [])])].filter(s => s && s !== selection.starId);
        const derivedFormationId = c.publicContent.formationId ?? id.slice('P3:formation:'.length).replace(/:[0-9]+$/, '').replaceAll('_', '-');
        const lifecycle = publicFormationLifecycleFor(P3_DEF_BY_UNIT.get(id));
        return {
            ...c.publicContent,
            formationId: derivedFormationId,
            starId: selection.starId,
            cohostStarIds: peerCohosts,
            applicability: 'APPLIES',
            provenance: c.provenance,
            regime: 'formation_peer',
            peerPolicy: {precedence: 'NONE', netting: false, suppression: false, polarityRead: false},
            ...(lifecycle ? {lifecycle} : {}),
        };
    }
    return {...c.publicContent, applicability: 'APPLIES', provenance: c.provenance};
};
const digests = [...Object.values(V3_COMMITTED_RELEASED_DIGESTS), ...artifact.candidates.map(c => c.contentDigest).filter(Boolean)];
const PRIVATE = /P2M3|\bM3:|P2:|v3u-|docs\/|ai-reviews|claude|opus|reviewer|rights|contentDigest|sourceRevision|reportPath|aiVerification/iu;
const BIRTH_FIELDS = /"(?:day|month|year|hour|gender|input|name)"\s*:/u;

async function host(t, runtime = defaultV3Release) {
    const server = createApp({v3Release:runtime,publicRateLimit: {limit: 1000}}).listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {server.once('listening', resolve); server.once('error', reject);});
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;
    const post = async (path, body) => {
        const res = await fetch(base + path, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)});
        assert.equal(res.status, 200); assert.equal(res.headers.get('cache-control'), 'no-store');
        const text = await res.text();
        return {text, body: JSON.parse(text)};
    };
    return {post};
}
const privacy = (text, label) => {
    assert.doesNotMatch(text, PRIVATE, label);
    assert.doesNotMatch(text, BIRTH_FIELDS, label);
    for (const digest of digests) assert.ok(!text.includes(digest), `${label}: committed digest`);
};

test('committed artifact: every earlier release preserved except the six OD-PP-1 rejections; That Sat / Thien Di 5, the D-8a units and Thien Phu / Tai Bach 1 (REVISIONS-9) released; Thien Dong 04a (rights-wording gate), Pha Quan 04a/05/07/12/14, That Sat 19 and five Quan Loc batch-1 candidates withheld (the That Sat:2 / Liem Trinh:2 pair released)', () => {
    assert.deepEqual(artifact.candidates.map(c => c.candidateId).sort(), [...V3_RECORD_IDS].sort());
    assert.equal(new Set(artifact.candidates.map(c => c.candidateId)).size, V3_RECORD_IDS.length);
    assert.deepEqual(artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId), [...V3_COMMITTED_RELEASED]);
    assert.equal(artifact.candidates.filter(c => c.publication === 'withheld').length, artifact.candidates.length - V3_COMMITTED_RELEASED.length);
    // Thien Co 03a (declared under D-8, not yet on the pinned base) is released in the artifact but not authorized at runtime.
    assert.equal(defaultV3Release.releasedCount(), V3_COMMITTED_RUNTIME_RELEASED_COUNT);
    // 28 after Wave 2f; 30 after 04a and That Sat / Thien Di 5 (menh-p0-withheld); 34 with Tham Lang 05a, Thien Luong 02/07a
    // and That Sat 19 under the owner-adopted D-8a decision (menh-d8a-cohort-1); 35 with the first Tai Bach batch (Tu Vi /
    // Thien Tuong released; Thien Phu / Tai Bach 1 withheld); 34 once the rights-wording gate holds M3:menh:thien_dong:04a;
    // 35 once Thien Phu / Tai Bach 1 is released at its REVISIONS-9 successor digest after a fresh review.
    // 42 with the seven D-8a Menh cohort-2 records served under decision; 36 once the six commissioned post-publication
    // rejections (OD-PP-1: Pha Quan 04a, 05, 07, 12, 14 and That Sat 19) withhold their records (AI_REJECTED).
    assert.equal(V3_COMMITTED_RELEASED.length, 646 + SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.length, 'plus Wave A/B/C, Wave 5-7.2, isolated M3:menh:that_sat:19, P2:cu_mon:tu_tuc:2 replacing :1, Phase B1-B3, Phase 4 P3/EXP-1/EXP-23, W10-C/W11-3/W12-1/W12-3/W13-1, Phase 8B (+14), Phase 9C-K1 (+21), Phase 9C-K2 (+46), Phase 9D+9E-04 (+5 P3 +2 supporting), Phase 10E-M1+10F (+46 major +2 P3), Phase 10E-M2+10E-02 (+53 major +9 supporting), Phase 11C (+42 supporting), Phase 11B (+33 major), Phase 12B (+48 major) promotions, and all committed supporting contextual units');
    const PP1_WITHHELD = ['P2M3:pha_quan:menh:04a', 'P2M3:pha_quan:menh:05', 'P2M3:pha_quan:menh:07', 'P2M3:pha_quan:menh:12', 'P2M3:pha_quan:menh:14'];
    for (const id of PP1_WITHHELD) assert.equal(candidate(id).publication, 'withheld', id);
    for (const id of WAVE_UNIT_IDS) assert.equal(candidate(id).publication, PP1_WITHHELD.includes(id) ? 'withheld' : 'released', id);
});

test('real HTTP: Pha Quan / Menh serves each applicable released unit in artifact order; undetermined and uncertain cases fail closed', async t => {
    const h = await host(t);
    for (const [label, birth, availability, undetermined, served] of CASES) {
        const {text, body} = await h.post('', {input: birth, selection: SELECTION});
        assert.deepEqual(Object.keys(body).sort(), ['availability', 'interpretations', 'schema', 'selection', 'undetermined'], label);
        assert.equal(body.schema, 'b3.v3-public-interpretations/2', label);
        assert.equal(body.availability, availability, label);
        assert.equal(body.undetermined, undetermined, label);
        assert.deepEqual(body.selection, SELECTION, label);
        assert.equal(body.interpretations.length, served.length, label);
        body.interpretations.forEach((item, i) => assert.deepEqual(item, servedItem(served[i], SELECTION), `${label}: item ${i}`));
        privacy(text, label);
    }
});

test('real HTTP: Vu Khuc / Menh serves each applicable released unit; contested, convention-dependent exclusion and uncertain cases fail closed', async t => {
    const h = await host(t);
    for (const [label, birth, availability, undetermined, served] of VU_CASES) {
        const {text, body} = await h.post('', {input: birth, selection: VU_SELECTION});
        assert.deepEqual(Object.keys(body).sort(), ['availability', 'interpretations', 'schema', 'selection', 'undetermined'], label);
        assert.equal(body.schema, 'b3.v3-public-interpretations/2', label);
        assert.equal(body.availability, availability, label);
        assert.equal(body.undetermined, undetermined, label);
        assert.deepEqual(body.selection, VU_SELECTION, label);
        assert.equal(body.interpretations.length, served.length, label);
        body.interpretations.forEach((item, i) => assert.deepEqual(item, servedItem(vuUnit(served[i]), VU_SELECTION), `${label}: item ${i}`));
        privacy(text, label);
    }
});

test('real HTTP: Cu Mon and Thien Tuong / Menh serve each applicable released unit; non-applicable and uncertain cases fail closed', async t => {
    const h = await host(t);
    for (const [selection, unitOf, cases] of [[CU_SELECTION, cuUnit, CU_CASES], [TT_SELECTION, ttUnit, TT_CASES]]) {
        for (const [label, birth, availability, undetermined, served] of cases) {
            const {text, body} = await h.post('', {input: birth, selection});
            assert.deepEqual(Object.keys(body).sort(), ['availability', 'interpretations', 'schema', 'selection', 'undetermined'], label);
            assert.equal(body.schema, 'b3.v3-public-interpretations/2', label);
            assert.equal(body.availability, availability, label);
            assert.equal(body.undetermined, undetermined, label);
            assert.deepEqual(body.selection, selection, label);
            assert.equal(body.interpretations.length, served.length, label);
            body.interpretations.forEach((item, i) => assert.deepEqual(item, servedItem(unitOf(served[i]), selection), `${label}: item ${i}`));
            privacy(text, label);
        }
    }
    // Cu Mon 05 is the faithful (not euphemised) 孤寡夭折 reading, framed as the book's saying and never as a certain prediction.
    const {body} = await h.post('', {input: CU_CASES[1][1], selection: CU_SELECTION});
    assert.match(body.interpretations[0].paragraphs.join(' '), /yểu chiết/u);
    assert.match(body.interpretations[0].cautionVi, /không phải lời dự đoán/u);
});

test('real HTTP: Liem Trinh and Thai Am / Menh serve each applicable released unit; contested, non-applicable and uncertain cases fail closed', async t => {
    const h = await host(t);
    for (const [selection, unitOf, cases] of [[LT_SELECTION, ltUnit, LT_CASES], [TA_SELECTION, taUnit, TA_CASES]]) {
        for (const [label, birth, availability, undetermined, served] of cases) {
            const {text, body} = await h.post('', {input: birth, selection});
            assert.deepEqual(Object.keys(body).sort(), ['availability', 'interpretations', 'schema', 'selection', 'undetermined'], label);
            assert.equal(body.schema, 'b3.v3-public-interpretations/2', label);
            assert.equal(body.availability, availability, label);
            assert.equal(body.undetermined, undetermined, label);
            assert.deepEqual(body.selection, selection, label);
            assert.equal(body.interpretations.length, served.length, label);
            body.interpretations.forEach((item, i) => assert.deepEqual(item, servedItem(unitOf(served[i]), selection), `${label}: item ${i}`));
            privacy(text, label);
        }
    }
});

test('real HTTP: Tu Vi and Thien Phu / Menh (Wave 2f) serve each applicable released unit; contested, non-applicable and uncertain cases fail closed', async t => {
    const h = await host(t);
    for (const [selection, unitOf, cases] of [[TV_SELECTION, tvUnit, TV_CASES], [TP_SELECTION, tpUnit, TP_CASES]]) {
        for (const [label, birth, availability, undetermined, served] of cases) {
            const {text, body} = await h.post('', {input: birth, selection});
            assert.deepEqual(Object.keys(body).sort(), ['availability', 'interpretations', 'schema', 'selection', 'undetermined'], label);
            assert.equal(body.schema, 'b3.v3-public-interpretations/2', label);
            assert.equal(body.availability, availability, label);
            assert.equal(body.undetermined, undetermined, label);
            assert.deepEqual(body.selection, selection, label);
            assert.equal(body.interpretations.length, served.length, label);
            body.interpretations.forEach((item, i) => assert.deepEqual(item, servedItem(unitOf(served[i]), selection), label + ': item ' + i));
            privacy(text, label);
        }
    }
    // The unfavourable Tu Vi reading is served whole, as the book's saying, never as a certain prediction.
    const {body} = await h.post('', {input: TV_CASES[0][1], selection: TV_SELECTION});
    assert.match(body.interpretations[0].cautionVi, /dự đoán/u);
});

test('real HTTP: Thien Luong / No Boc serves the released Ref001 co-host unit only with Thien Co in the palace', async t => {
    const h = await host(t);
    const selection = {starId: 'thien_luong', palaceId: 'no_boc'}, id = 'P2:thien_luong:no_boc:2';
    const c = artifact.candidates.find(x => x.candidateId === tokenOf(id));
    assert.equal(c.publication, 'released');
    // 1980-04-05 h8 male: Thien Luong and Thien Co share No Boc at Thin; 1980-01-05 h8 male: Thien Luong alone at Suu.
    const hit = await h.post('', {input: {day: 5, month: 4, year: 1980, hour: 8, gender: 1}, selection});
    assert.equal(hit.body.availability, 'released');assert.equal(hit.body.undetermined, false);
    assert.deepEqual(hit.body.interpretations, [{...c.publicContent, applicability: 'APPLIES', provenance: c.provenance}]);
    const miss = await h.post('', {input: {day: 5, month: 1, year: 1980, hour: 8, gender: 1}, selection});
    // P2:thien_luong:no_boc:2 (co-host Thien Co) does not apply; newly released solo peer P2:thien_luong:no_boc:3 (P9C-K2) fails closed to not_evaluable on this chart's unresolved tam-phuong malefic exclusion.
    assert.equal(miss.body.availability, 'not_evaluable');assert.deepEqual(miss.body.interpretations, []);
    privacy(hit.text, 'thien_luong no_boc');
});

test('real HTTP: Thien Tuong / Quan Loc serves the released Ref001 co-host unit (rev 1) only with Vu Khuc in the palace', async t => {
    const h = await host(t);
    const selection = {starId: 'thien_tuong', palaceId: 'quan_loc'}, id = 'P2:thien_tuong:quan_loc:5';
    const c = artifact.candidates.find(x => x.candidateId === tokenOf(id));
    assert.equal(c.publication, 'released');
    // 1980-01-17 h4 male: Thien Tuong and Vu Khuc share Quan Loc at Dan; 1980-04-05 h8 male: Thien Tuong alone at Mao.
    const hit = await h.post('', {input: {day: 17, month: 1, year: 1980, hour: 4, gender: 1}, selection});
    assert.equal(hit.body.availability, 'released');assert.equal(hit.body.undetermined, false);
    assert.deepEqual(hit.body.interpretations, [{...c.publicContent, applicability: 'APPLIES', provenance: c.provenance}]);
    // On 1980-04-05 h8, Thien Tuong is solo at Quan Loc: P2:thien_tuong:quan_loc:5 (with Vu Khuc) does not apply, while P10E-M2 solo peer P2:thien_tuong:quan_loc:10 fails closed to not_evaluable.
    const miss = await h.post('', {input: {day: 5, month: 4, year: 1980, hour: 8, gender: 1}, selection});
    assert.equal(miss.body.availability, 'not_evaluable');assert.deepEqual(miss.body.interpretations, []);
    privacy(hit.text, 'thien_tuong quan_loc');
});

test('real HTTP: the Ref001 co-host cohort (Pha Quan+Vu Khuc at Phu The, Tham Lang+Tu Vi and Liem Trinh+Pha Quan at Phuc Duc) serves only with the named co-host', async t => {
    const h = await host(t);
    const cases = [
        // On 1980-01-05 h8, Pha Quan is solo at Phu The: P2:pha_quan:phu_the:2 (with Vu Khuc) does not apply, while newly released solo peer P2:pha_quan:phu_the:4 (P9C-K2) fails closed to not_evaluable.
        ['P2:pha_quan:phu_the:2', {starId: 'pha_quan', palaceId: 'phu_the'}, {day: 25, month: 5, year: 1980, hour: 8, gender: 1}, {day: 5, month: 1, year: 1980, hour: 8, gender: 1}, 'not_evaluable'],
        // On 1980-01-05 h8, Tham Lang is solo at Phuc Duc: P2:tham_lang:phuc_duc:3 (with Tu Vi) does not apply, while P10E-M2 solo peer P2:tham_lang:phuc_duc:4 serves cleanly.
        ['P2:tham_lang:phuc_duc:3', {starId: 'tham_lang', palaceId: 'phuc_duc'}, {day: 25, month: 5, year: 1980, hour: 8, gender: 1}, {day: 5, month: 1, year: 1980, hour: 8, gender: 1}, 'released'],
        ['P2:liem_trinh:phuc_duc:5', {starId: 'liem_trinh', palaceId: 'phuc_duc'}, {day: 25, month: 1, year: 1980, hour: 12, gender: 1}, {day: 5, month: 1, year: 1980, hour: 0, gender: 1}, 'no_applicable']
    ];
    for (const [id, selection, hitInput, missInput, missAvailability] of cases) {
        const c = artifact.candidates.find(x => x.candidateId === tokenOf(id));
        assert.equal(c.publication, 'released', id);
        const hit = await h.post('', {input: hitInput, selection});
        assert.equal(hit.body.availability, 'released', id);assert.equal(hit.body.undetermined, false, id);
        assert.deepEqual(hit.body.interpretations, [{...c.publicContent, applicability: 'APPLIES', provenance: c.provenance}], id);
        const miss = await h.post('', {input: missInput, selection});
        assert.equal(miss.body.availability, missAvailability, id);
        if (missAvailability === 'released') {
            // Only solo peer serves — co-host unit itself must NEVER appear on the solo chart.
            assert.equal(miss.body.interpretations.some(i => i.paragraphs?.[0] === c.publicContent.paragraphs[0]), false, `${id} co-host reading must not serve on solo chart`);
        } else {
            assert.deepEqual(miss.body.interpretations, [], id);
        }
        privacy(hit.text, id);
    }
});

test('real HTTP rejects unit/chart injection; an uncertain calendar never reaches the executor', async t => {
    const server = createApp({v3Release:defaultV3Release,publicRateLimit: {limit: 1000}}).listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const url = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;
    for (const extra of [{unitId: unit('05')}, {chart: {}}, {registry: {}}, {undetermined: true}]) {
        const res = await fetch(url, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({input: CASES[1][1], selection: SELECTION, ...extra})});
        assert.equal(res.status, 400); privacy(await res.text(), JSON.stringify(extra));
    }
    // The same committed records served directly prove the executor is not entered for an uncertain calendar.
    let prepared = 0, executed = 0;
    const real = createPublishedP2Executor(root);
    const spy = createV3Interpreter(artifact.candidates.filter(c => c.publication === 'released'), {
        root, executorFactory: () => {prepared++; return (...args) => {executed++; return real(...args);};}});
    const uncertain = spy.interpret({...CASES[8][1], name: ''}, SELECTION);
    assert.equal(uncertain.availability, 'not_evaluable'); assert.equal(uncertain.undetermined, false); assert.deepEqual(uncertain.interpretations, []);
    assert.deepEqual([prepared, executed], [0, 0]);
    // Parity: the same committed records served through the spy equal the default runtime on a certain chart.
    // (CASES[6]: Pha Quan in Menh, no D-8a or P3 servedUnder record applies there, so the spy without the owner capability is comparable.)
    const certain = CASES[6][1];
    assert.deepEqual(spy.interpret({...certain, name: ''}, SELECTION), defaultV3Release.interpret({...certain, name: ''}, SELECTION));
    assert.ok(executed >= 1);
});

test('real HTTP chart readings /2: the Pha Quan reading under Menh carries the same items as the single selection', async t => {
    const h = await host(t);
    const birth = CASES[2][1];
    const single = (await h.post('', {input: birth, selection: SELECTION})).body;
    const {text, body} = await h.post('/chart', {input: birth});
    assert.equal(body.schema, 'b3.v3-public-chart-readings/2');
    assert.equal(body.availability, 'released');
    const menh = body.palaces.find(p => p.palaceId === 'menh');
    const reading = menh.readings.find(r => r.selection.starId === 'pha_quan');
    assert.ok(reading, 'Pha Quan reading under Menh');
    assert.deepEqual(reading, single);
    assert.equal(reading.interpretations.length, 3);
    reading.interpretations.forEach((item, i) => assert.deepEqual(item, servedItem(['10a', '02', '03'][i])));
    assert.equal(reading.undetermined, CASES[2][3]);
    assert.equal(body.synthesis.interpretation, null); assert.equal(body.formations.interpretation, null);
    privacy(text, 'chart readings');
    // Every reading anywhere in the chart is the single-selection answer for that star and palace.
    for (const palace of body.palaces) for (const r of palace.readings) {
        assert.equal(r.selection.palaceId, palace.palaceId);
        assert.deepEqual(r, (await h.post('', {input: birth, selection: r.selection})).body);
    }
});

test('differential: the published executor row equals the full Wave1+Wave2 cross-wave cell for every witness cast and case input', () => {
    const wave2Isolated = (() => {
        const sources = loadWave2Sources(root, {isolatedThatSat19: true});
        const handles = [], archives = [];
        for (const {packet, context} of sources.contexts) for (const raw of packet.units) {
            const inp = {...context, raw};
            if (wave1Blocked(raw)) archives.push(prepareP2Archive(inp));
            else handles.push(prepareV3P2Unit(compileP2Placement(inp).unit, inp, sources.relations).handle);
        }
        return {registry: createP2IntegrationWithArchives(handles, archives)};
    })();
    const wave1 = loadP2Wave1(root), registries = [wave1.registry, wave2Isolated.registry];
    const units = ['v3-m3-menh-wave1a-units/menh-wave1a-units.json', 'v3-m3-menh-wave1b-units/wave1b-units.json', 'v3-m3-menh-wave2a-units/wave2a-units.json', 'v3-m3-menh-wave2b-units/wave2b-units.json', 'v3-m3-menh-wave2c-units/wave2c-units.json', 'v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json','v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json']
        .flatMap(file => JSON.parse(fs.readFileSync(new URL(`../../docs/knowledge/research/${file}`, import.meta.url), 'utf8')).units);
    const casts = new Map();
    const add = cast => casts.set(JSON.stringify([cast.day, cast.month, cast.year, cast.hour, cast.gender]), input(cast.day, cast.month, cast.year, cast.hour, cast.gender));
    for (const id of WAVE_UNIT_IDS) for (const w of units.find(u => u.unitId === id).witnesses) add(w.cast);
    for (const [, birth] of CASES) add(birth);
    for (const [, birth] of [...VU_CASES, ...CU_CASES, ...TT_CASES, ...LT_CASES, ...TA_CASES, ...TV_CASES, ...TP_CASES]) add(birth);
    assert.ok(casts.size >= 20);
    const execute = createPublishedP2Executor(root);
    let compared = 0, skipped = 0;
    for (const birth of casts.values()) {
        const local = castLocalChart(birth);
        if (local.calendar.certainty !== 'COMPUTED') {skipped++; continue;}
        const handle = prepareV3Chart(local.normalizedChart, {...LOCAL_PROFILE, hourBranch: hourBranchIndex(birth.hour)}).handle;
        const chart = normalizedChartOf({...birth, name: ''});
        assert.ok(chart?.ok, JSON.stringify(birth));
        // Each single-cell reference call evaluates the full cross-wave peer graph.
        // Reuse that exact result for siblings on this chart and keep the executor calls per unit.
        const referenceByCell = new Map();
        for (const id of WAVE_UNIT_IDS) {
            const source = units.find(u => u.unitId === id);
            const key = `${source.palace}:${source.starId}`;
            let cell = referenceByCell.get(key);
            if (!cell) {
                cell = evaluateP2CrossWaveCell(registries, handle, source.palace, source.starId, {calendarCertainty: 'COMPUTED'});
                assert.equal(cell.valid, true);
                assert.equal(cell.state, 'evaluated');
                referenceByCell.set(key, cell);
            }
            const expected = cell.units.find(u => u.unitId === id).applicability, row = execute(chart, id, 'COMPUTED'), label = `${JSON.stringify(birth)} ${id}`;
            assert.ok(row, label);
            assert.equal(row.unitId, id, label);
            assert.equal(row.result, expected.result, label);
            assert.deepEqual(row.conventions, expected.conventions, label);
            assert.deepEqual(row.peers, expected.peers, label);
            assert.deepEqual(row, expected, `${label}: the full applicability row`);
            compared++;
        }
    }
    assert.equal(compared, (casts.size - skipped) * WAVE_UNIT_IDS.length);
    assert.ok(compared >= WAVE_UNIT_IDS.length * 10, `compared ${compared} rows (skipped ${skipped} uncertain casts)`);
    // The uncertain-calendar case is skipped here because the runtime never executes it; the cross-wave guard agrees.
    const uncertain = castLocalChart(CASES[8][1]);
    assert.notEqual(uncertain.calendar.certainty, 'COMPUTED');
    assert.ok(skipped >= 1);
});

test('the wave executor refuses anything but a COMPUTED calendar certainty', () => {
    const execute = createPublishedP2Executor(root), chart = normalizedChartOf({...CASES[1][1], name: ''});
    assert.equal(execute(chart, WAVE_UNIT_IDS[0], 'COMPUTED').result, 'APPLIES');
    for (const certainty of [undefined, null, 'BOUNDARY_UNCERTAIN']) assert.equal(execute(chart, WAVE_UNIT_IDS[0], certainty), null, String(certainty));
});

test('the female contradicting peer (J2:195, unit 17) alone contests 04a: Vu Khuc, Tham Lang and Hoa Tinh in Menh, birth stem Ky, no convention', () => {
    // Female chart 11/11/1969 hour 8 (Ky Dau): Vu Khuc, Tham Lang and Hoa Tinh share Menh and the stem is not excluded.
    const execute = createPublishedP2Executor(root), id = vuUnit('04a');
    const female = execute(normalizedChartOf({...input(11, 11, 1969, 8, -1), name: ''}), id, 'COMPUTED');
    assert.equal(female.result, 'CONTESTED');
    assert.deepEqual(female.conventions, []);
    const peer = female.peers.find(p => p.unitId === vuUnit('17'));
    assert.ok(peer, 'unit 17 is a peer of 04a');
    assert.equal(peer.live, true);
    assert.equal(peer.result, 'UNRESOLVED');
    assert.ok(female.peers.filter(p => p.live).every(p => p.unitId === vuUnit('17')), 'unit 17 is the only live peer');
    // The same chart read as male is not CONTESTED by that female-only peer.
    const male = execute(normalizedChartOf({...input(11, 11, 1969, 8, 1), name: ''}), id, 'COMPUTED');
    assert.notEqual(male.result, 'CONTESTED');
});
