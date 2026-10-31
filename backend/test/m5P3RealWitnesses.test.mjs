// Real engine-cast witnesses for the private M5 -> P3 adapter. Oracle independence: every chart below was selected
// by RAW tuviInfo.boxes placement matched against the definition's literal source condition, and every expected
// status is a literal derived from that source text plus the raw facts. Expectations are never read from the
// evaluator. Branch ids: 1 = Tí ... 12 = Hợi. Day 15 unless stated. Engine casts, not certified natal goldens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { castLocalChart, LOCAL_PROFILE, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { FORMATION_DEFINITIONS_V1, FORMATION_RELATIONS_V1, FORMATION_CONVENTIONS_V1 } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { loadM5P3Adapter, prepareM5P3Chart, evaluateM5ForP3, projectM5P3Evidence } from '../src/knowledge/semantics/m5P3Adapter/index.js';

const adapter = loadM5P3Adapter();
const w = n => ((n - 1) % 12 + 12) % 12 + 1;

// ---------- independent raw-fact oracle (branch arithmetic over tuviInfo.boxes; no engine zone or rule code) ----------
const starsOf = box => [...box.majorStars, ...box.goodStars, ...box.badStars];
const has = (box, name) => starsOf(box).some(s => s === name || s.startsWith(`${name} (`));
const where = (boxes, name) => Object.entries(boxes).filter(([, box]) => has(box, name)).map(([b]) => Number(b));
const ZONE = {
    target: b => [b], tam_hop: b => [b, w(b + 4), w(b - 4)], tam_phuong_tu_chinh: b => [b, w(b + 4), w(b - 4), w(b + 6)],
    aspect: b => [w(b + 4), w(b - 4), w(b + 6)], opposite: b => [w(b + 6)]
};
const allIn = (boxes, names, zone) => names.every(n => where(boxes, n).some(b => zone.includes(b)));
const HOP_CHIEU = ['tam_phuong_tu_chinh', 'aspect', 'opposite']; // CONV-HOP-CHIEU-ZONE alternatives (research-enumerated)
const HOI_HOP = ['tam_hop', 'tam_phuong_tu_chinh'];            // CONV-HOI-HOP-ZONE alternatives (research-enumerated)
const PHU_BAT = ['Tả Phù', 'Hữu Bật'];
const SIX = ['Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Long Trì', 'Phượng Các'];
const CNDL = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'];

function raw(tuviInfo) {
    const boxes = tuviInfo.boxes, menh = tuviInfo.menh;
    const quanLoc = Number(Object.entries(boxes).find(([, box]) => box.cungName.startsWith('QUAN LỘC'))[0]);
    const fd05 = target => ({
        host: has(boxes[target], 'Tử Vi'),
        phuBat: HOP_CHIEU.filter(z => allIn(boxes, PHU_BAT, ZONE[z](target))),
        six: HOI_HOP.filter(z => allIn(boxes, SIX, ZONE[z](target)))
    });
    const kinh = where(boxes, 'Kình Dương'), da = where(boxes, 'Đà La');
    return {
        boxes, menh, quanLoc,
        fd01: [3, 9].includes(menh) && has(boxes[menh], 'Tử Vi') && has(boxes[menh], 'Thiên Phủ'),
        fd02: boxes[menh].majorStars.length === 0,
        fd03: [2, 8].includes(menh) && has(boxes[menh], 'Tả Phù') && has(boxes[menh], 'Hữu Bật'),
        fd04: [menh, quanLoc].filter(b => b === 12 && has(boxes[12], 'Thái Âm')),
        fd05: { menh: fd05(menh), quan_loc: fd05(quanLoc) },
        fd06: HOI_HOP.filter(z => allIn(boxes, CNDL, ZONE[z](menh))),
        p58: kinh.length === 1 && da.length === 1 && new Set([...kinh, ...da]).size === 2 && [...kinh, ...da].every(b => [w(menh - 1), w(menh + 1)].includes(b))
    };
}

// Literal source conditions -> expected structural status. Each mapping is stated in the source/decision files:
//  FD-01 "Cung Mệnh an tại Dần, Thân có Tử Phủ tọa thủ đồng cung" + open "vô Sát" disagreement -> UNRESOLVED when met.
//  FD-02 "cung an Mệnh không có Chính diệu" -> APPLIES when met (no marker or other clause in the span).
//  FD-03 "Cung Mệnh an tại Sửu, Mùi, có Tả, Hữu tọa thủ đồng cung" + undefined "nhiều sao sáng sủa" set -> UNRESOLVED.
//  FD-04 "Mệnh hay Quan Lộc an tại Hợi có Nguyệt tọa thủ" + 19.5 Tuần/Triệt/Sát/Bại qualifier -> UNRESOLVED.
//  FD-05 Tử "sáng sủa" (no source brightness table) + Phụ-Bật hợp chiếu + đủ bộ six hội hợp -> UNRESOLVED at best;
//        DOES_NOT_APPLY when, for both anchors, Tử is absent or a supporting set fails under every zone alternative.
//  FD-06 "Cung Mệnh có Cơ, Nguyệt, Đồng Lương hội hợp": all alternatives agree -> APPLIES; only some -> UNRESOLVED.
//  FD-P58 unsourced Formula V1 geometry: a match can never be positive -> UNRESOLVED.
function expected(r) {
    const fd05Possible = Object.values(r.fd05).some(x => x.host && x.phuBat.length && x.six.length);
    return {
        'FD-01': r.fd01 ? 'UNRESOLVED' : 'DOES_NOT_APPLY',
        'FD-02': r.fd02 ? 'APPLIES' : 'DOES_NOT_APPLY',
        'FD-03': r.fd03 ? 'UNRESOLVED' : 'DOES_NOT_APPLY',
        'FD-04': r.fd04.length ? 'UNRESOLVED' : 'DOES_NOT_APPLY',
        'FD-05': fd05Possible ? 'UNRESOLVED' : 'DOES_NOT_APPLY',
        'FD-06': r.fd06.length === HOI_HOP.length ? 'APPLIES' : r.fd06.length ? 'UNRESOLVED' : 'DOES_NOT_APPLY',
        'FD-P58': r.p58 ? 'UNRESOLVED' : 'DOES_NOT_APPLY'
    };
}

function cast(year, month, hour, gender = 1, day = 15) {
    const input = { year, month, day, hour, gender }, c = castLocalChart(input);
    const prepared = prepareM5P3Chart({ input, profile: LOCAL_PROFILE, chartDigest: chartDigest(c.normalizedChart) });
    assert.equal(prepared.valid, true);
    const dto = projectM5P3Evidence(evaluateM5ForP3(adapter, prepared.handle));
    return { ...c, input, raw: raw(c.tuviInfo), row: id => dto.records.find(r => r.definitionId === id) };
}

test('pinned real witnesses: literal source-derived outcomes with raw placement re-checked per chart', () => {
    // [definition, birth (year, month, hour, gender, day), raw-fact assertion, expected literal, extra checks]
    const witnesses = [
        // FD-01: Thân branch and Triệt-on-Mệnh variants. The span names no Tuần/Triệt for FD-01, so no marker operand.
        ['FD-01', [1986, 11, 6], r => r.menh === 9 && r.fd01 && !r.boxes[9].isTriet, 'UNRESOLVED', x => {
            assert.deepEqual(x.m5Evidence.readings.map(q => q.outcome), ['UNRESOLVED', 'APPLIES']);
            assert.ok(x.reasonCodes.structural.includes('SOURCE_DISAGREEMENT_OPEN'));
        }],
        ['FD-01', [1989, 11, 6], r => r.menh === 9 && r.fd01 && r.boxes[9].isTriet, 'UNRESOLVED', x => {
            assert.ok(!x.reasonCodes.structural.includes('BLOCKED_OPERAND:marker'));
        }],
        ['FD-01', [1992, 5, 6], r => r.menh === 3 && r.fd01 && r.boxes[3].isTriet, 'UNRESOLVED', null],
        // FD-02: empty Mệnh with Tuần, and with both Tuần and Triệt. No marker exclusion is invented.
        ['FD-02', [1984, 5, 12], r => r.fd02 && r.boxes[r.menh].isTuan && !r.boxes[r.menh].isTriet, 'APPLIES', null],
        ['FD-02', [1994, 2, 12], r => r.fd02 && r.boxes[r.menh].isTuan && r.boxes[r.menh].isTriet, 'APPLIES', null],
        // FD-02 negative: a major star sits in Mệnh.
        ['FD-02', [1984, 1, 0], r => r.menh === 2 && !r.fd02, 'DOES_NOT_APPLY', null],
        // FD-03 Sửu branch (existing M5 witness is Mùi). Hour 20 is outside the 1,152 cohort, which has no FD-03 match.
        ['FD-03', [1984, 11, 20], r => r.menh === 2 && r.fd03, 'UNRESOLVED', x => {
            assert.ok(x.reasonCodes.structural.includes('UNDEFINED_SOURCE_SET'));
        }],
        // FD-04: Mệnh at Hợi and Quan Lộc at Hợi, both with Tuần on the anchor (19.5 qualifier stays unresolved).
        ['FD-04', [1986, 5, 12], r => r.menh === 12 && r.fd04.length === 1 && r.boxes[12].isTuan, 'UNRESOLVED', x => {
            assert.deepEqual(x.m5Evidence.matchedAnchors, ['menh']);
            assert.ok(x.reasonCodes.structural.includes('BLOCKED_OPERAND:marker'));
        }],
        ['FD-04', [1985, 1, 12], r => r.quanLoc === 12 && r.menh !== 12 && r.fd04.length === 1 && r.boxes[12].isTuan, 'UNRESOLVED', x => {
            assert.deepEqual(x.m5Evidence.matchedAnchors, ['quan_loc']);
            assert.ok(x.reasonCodes.structural.includes('BLOCKED_OPERAND:marker'));
        }],
        // FD-05 near-misses with Tử Vi tọa thủ an anchor (the existing witness has Tử Vi outside both anchors).
        // Phụ-Bật hợp chiếu holds under tam_phuong_tu_chinh and aspect, but the six-star set is incomplete in every zone.
        ['FD-05', [1989, 1, 12], r => r.fd05.menh.host && r.fd05.menh.phuBat.join() === 'tam_phuong_tu_chinh,aspect' && !r.fd05.menh.six.length && !r.fd05.quan_loc.host, 'DOES_NOT_APPLY', null],
        ['FD-05', [1984, 10, 12], r => r.fd05.quan_loc.host && r.fd05.quan_loc.phuBat.join() === 'tam_phuong_tu_chinh,aspect' && !r.fd05.quan_loc.six.length && !r.fd05.menh.host, 'DOES_NOT_APPLY', null],
        // All six stars hội hợp under tam_phuong_tu_chinh, but Tả/Hữu are not hợp chiếu under any alternative.
        ['FD-05', [1993, 7, 18], r => r.fd05.menh.host && r.fd05.menh.six.join() === 'tam_phuong_tu_chinh' && !r.fd05.menh.phuBat.length && !r.fd05.quan_loc.host, 'DOES_NOT_APPLY', null],
        // FD-06 positive under both research-enumerated hội hợp zones.
        ['FD-06', [1984, 6, 12], r => r.fd06.join() === 'tam_hop,tam_phuong_tu_chinh', 'APPLIES', null]
    ];
    for (const [id, [year, month, hour, gender = 1, day = 15], rawFact, literal, extra] of witnesses) {
        const f = cast(year, month, hour, gender, day), label = `${id} ${year}-${month}-${day} h${hour} g${gender}`;
        assert.ok(rawFact(f.raw), `raw facts ${label}`);
        assert.equal(expected(f.raw)[id], literal, `oracle ${label}`);
        const x = f.row(id);
        assert.equal(x.structural.applicability, literal, label);
        assert.equal(x.interpretation.content, null); assert.equal(x.publication, 'WITHHELD');
        if (extra) extra(x);
    }
});

test('EXCLUDED, CONTESTED and APPLIES_UNDER_CONVENTION are structurally unreachable for the registered V1 definitions', () => {
    // From definition data only. EXCLUDED needs an exclusion tree that can MATCH; the only exclusion is an undefined_set leaf.
    const exclusions = FORMATION_DEFINITIONS_V1.flatMap(d => d.readings.filter(r => r.exclusion).map(r => [d.definitionId, r.exclusion.op]));
    assert.deepEqual(exclusions, [['FD-01', 'undefined_set']]);
    // CONTESTED needs a positive intrinsic result with a live peer. The only relation joins FD-01 (two disagreeing readings,
    // UNRESOLVED_SOURCE_DISAGREEMENT) and FD-P58 (unsourced peer, never positive).
    assert.deepEqual(FORMATION_RELATIONS_V1.map(r => [r.left, r.right]), [['FD-01', 'FD-P58']]);
    assert.equal(FORMATION_DEFINITIONS_V1.find(d => d.definitionId === 'FD-01').readingRelation, 'UNRESOLVED_SOURCE_DISAGREEMENT');
    assert.equal(FORMATION_DEFINITIONS_V1.find(d => d.definitionId === 'FD-P58').usage, 'unsourced_peer');
    assert.ok(FORMATION_DEFINITIONS_V1.every(d => d.readingRelation !== 'GENUINE_CONTRADICTION'));
    // APPLIES_UNDER_CONVENTION needs an APPROVED convention; both registered conventions are UNAPPROVED.
    assert.deepEqual(FORMATION_CONVENTIONS_V1.map(c => [c.id, c.status]), [['CONV-HOI-HOP-ZONE', 'UNAPPROVED'], ['CONV-HOP-CHIEU-ZONE', 'UNAPPROVED']]);
});

test('1,152-chart cohort: adapter outcome equals the raw-fact oracle chart by chart for all seven definitions', () => {
    const tally = {}, fd05Host = { menh: 0, quan_loc: 0 };
    let charts = 0, tuanOnMatchedFD04 = 0;
    for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++) for (const hour of [0, 6, 12, 18]) for (const gender of [1, -1]) {
        const f = cast(year, month, hour, gender), want = expected(f.raw);
        charts++;
        for (const [id, status] of Object.entries(want)) {
            assert.equal(f.row(id).structural.applicability, status, `${id} ${year}-${month} h${hour} g${gender}`);
            tally[`${id}:${status}`] = (tally[`${id}:${status}`] ?? 0) + 1;
        }
        for (const a of ['menh', 'quan_loc']) if (f.raw.fd05[a].host) fd05Host[a]++;
        if (f.raw.fd04.length && f.raw.boxes[12].isTuan) tuanOnMatchedFD04++;
    }
    assert.equal(charts, 1152);
    // Literal counts from the raw-fact scan; no EXCLUDED / CONTESTED / NOT_EVALUABLE / APPLIES_UNDER_CONVENTION and no
    // FD-05 UNRESOLVED (no chart has Tử Vi on an anchor with both supporting sets complete under any alternative).
    assert.deepEqual(tally, {
        'FD-01:DOES_NOT_APPLY': 1138, 'FD-01:UNRESOLVED': 14, 'FD-02:APPLIES': 182, 'FD-02:DOES_NOT_APPLY': 970,
        'FD-03:DOES_NOT_APPLY': 1152, 'FD-04:DOES_NOT_APPLY': 1138, 'FD-04:UNRESOLVED': 14, 'FD-05:DOES_NOT_APPLY': 1152,
        'FD-06:APPLIES': 154, 'FD-06:DOES_NOT_APPLY': 998, 'FD-P58:DOES_NOT_APPLY': 1062, 'FD-P58:UNRESOLVED': 90
    });
    assert.deepEqual(fd05Host, { menh: 90, quan_loc: 92 });
    assert.equal(tuanOnMatchedFD04, 14);
});

test('adapter refuses caller-supplied partial charts, missing stars/palaces and replayed boxes (fail closed)', () => {
    const input = { year: 1984, month: 1, day: 15, hour: 0, gender: 1 }, c = castLocalChart(input);
    const committed = { input, profile: LOCAL_PROFILE, chartDigest: chartDigest(c.normalizedChart) };
    assert.equal(prepareM5P3Chart(committed).valid, true);
    const code = raw => { const p = prepareM5P3Chart(raw); assert.equal(p.valid, false); assert.equal(p.handle, null); return p.reasonCodes[0]; };
    const REFUSED = ['M5P3_INVALID_DATA', 'M5P3_INVALID_COMMITTED_CHART']; // bounded snapshot or exact-shape refusal
    const clone = x => JSON.parse(JSON.stringify(x));
    // A partial chart or boxes alongside the committed inputs is never accepted as facts.
    const partial = clone(c.normalizedChart); partial.palaces = partial.palaces.slice(0, 6);
    assert.ok(REFUSED.includes(code({ ...committed, chart: partial })));
    assert.ok(REFUSED.includes(code({ ...committed, input: { ...input, boxes: c.tuviInfo.boxes } })));
    assert.equal(code({ ...committed, input: { year: 1984, month: 1, day: 15, gender: 1 } }), 'M5P3_INVALID_COMMITTED_CHART');
    // A coherent digest of a chart with a star or a palace removed does not match the backend recast.
    const noStar = clone(c.normalizedChart); noStar.palaces[1].stars = noStar.palaces[1].stars.filter(s => s.category !== 'chinh_tinh');
    delete noStar.byStarId.thien_co;
    assert.equal(code({ ...committed, chartDigest: chartDigest(noStar) }), 'M5P3_STALE_CHART');
    const noPalace = clone(c.normalizedChart); noPalace.palaces = noPalace.palaces.filter(p => p.functionId !== 'quan_loc');
    assert.equal(code({ ...committed, chartDigest: chartDigest(noPalace) }), 'M5P3_STALE_CHART');
    const noMenh = clone(c.normalizedChart); noMenh.menhPalaceId = null;
    assert.equal(code({ ...committed, chartDigest: chartDigest(noMenh) }), 'M5P3_STALE_CHART');
});
