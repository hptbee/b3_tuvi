import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validate, validatePointers, recount, compareRecount, attributeJ2 } from './validate-disputes.mjs';
import { checkPins, parseJ2, lineVerdict, lfText } from './build-disputes.mjs';

// Independent reads: plain fs + JSON.parse.
const root = new URL('../../../../', import.meta.url);
const raw = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const here = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const fresh = () => here('./cell-disputes.generated.json');
const doc = fresh(), summary = here('./summary.generated.json'), method = here('./method.authored.json');
const cell = (d, id) => d.cells.find((c) => c.cellId === id);

test('committed packet validates: pins, regeneration, identity, every pointer and span, independent recount', () => {
    const { problems, pointers, spans } = validate();
    assert.deepEqual(problems, []);
    assert.ok(pointers > 1000 && spans > 1000);
});

test('independent recount equals the committed states, and axis totals are over 168 cells', () => {
    assert.deepEqual(compareRecount(doc, recount(method)), []);
    for (const [axis, t] of Object.entries(summary.perAxis)) assert.equal(Object.values(t).reduce((a, b) => a + b, 0), 168, axis);
    const specs = raw(method.inputs.contextualSpecs);
    assert.equal(specs.disputes.length, 61);
    assert.equal(specs.disputes.filter((d) => d.state === 'OPEN').length, 61);
    assert.equal(summary.candidateTotals.candidates, specs.candidates.length);
    assert.equal(summary.candidateTotals.candidates, 242);
    assert.equal(summary.candidateTotals.cells, 27);
});

test('review findings are reproduced (LR-01 Mệnh list, LR-02, LR-03, LR-04, overlap upper bound 91)', () => {
    assert.equal(summary.overlapAdjudication.rawOverlapCellsFrozenNoneRecorded, 91);
    assert.deepEqual(cell(doc, 'menh:tu_vi').SPECS_DISPUTE.disputeIds,
        ['DSP-07', 'DSP-08', 'DSP-10', 'DSP-11', 'DSP-22', 'DSP-26', 'DSP-29', 'DSP-31', 'DSP-32', 'DSP-58', 'DSP-59', 'DSP-61', 'DSP-64']);
    assert.deepEqual(cell(doc, 'menh:thai_am').SPECS_DISPUTE.disputeIds, ['DSP-40']);
    assert.deepEqual(cell(doc, 'menh:thai_am').DISPOSITION.ids, ['B10D18']);
    assert.deepEqual(cell(doc, 'tat_ach:thien_phu').DISPOSITION.ids, ['B4D06']);
    assert.equal(cell(doc, 'tat_ach:thien_phu').DISPUTED_CORRECTED.state, 'DISPUTED');
    assert.deepEqual(cell(doc, 'menh:thien_phu').UNIT_DISPUTE_IDS.ids, ['DSP-01', 'DSP-12', 'DSP-22', 'DSP-26', 'DSP-58', 'DSP-59', 'DSP-64', 'DSP-65']);
    assert.equal(cell(doc, 'menh:tu_vi').CANDIDATE_SPECS.count, 27);
    assert.equal(cell(doc, 'menh:tu_vi').frozenLedger.UNIT_AUTHORED.state, 'NONE');
    assert.equal(cell(doc, 'menh:thien_dong').CANDIDATE_SPECS.count, 33);
    for (const m of summary.menh) assert.equal(m.reviewPacketSpecsDisputes.sameSetAsThisPacket, true, m.cellId);
    const menhNone = summary.menh.filter((m) => m.correctedDisputed === 'NONE_RECORDED').map((m) => m.cellId);
    assert.deepEqual(menhNone, ['menh:thai_duong', 'menh:cu_mon']);
});

test('corrected DISPUTED only widens the frozen state', () => {
    for (const c of doc.cells) if (c.frozenLedger.DISPUTED.state === 'DISPUTED') assert.equal(c.DISPUTED_CORRECTED.state, 'DISPUTED', c.cellId);
    const frozen = raw(method.inputs.frozenLedger);
    frozen.cells.forEach((fc, n) => assert.equal(doc.cells[n].frozenLedger.DISPUTED.state, fc.DISPUTED.state));
});

test('false-positive rule: reciprocal Mệnh line, whole-section span and general section are rejected', () => {
    const j2 = parseJ2(method, lfText(method.inputs.j2));
    const L = j2.lines;
    // J2:184 sits in the Mệnh Vũ Khúc entry: own for menh:vu_khuc, rejected for quan_loc:vu_khuc.
    assert.equal(lineVerdict(method, j2, true, L[183], 184, 'menh', 'vu_khuc'), 'VERIFIED_OWN_ENTRY');
    assert.equal(lineVerdict(method, j2, true, L[183], 184, 'quan_loc', 'vu_khuc'), 'REJECTED_OTHER_PALACE_SECTION');
    // J2:73 (general doctrine) names 天府 with 財帛 and 田宅, not 官祿 or 奴仆.
    assert.equal(lineVerdict(method, j2, true, L[72], 73, 'tai_bach', 'thien_phu'), 'VERIFIED_NAMED_UNSECTIONED');
    assert.equal(lineVerdict(method, j2, true, L[72], 73, 'quan_loc', 'thien_phu'), 'REJECTED_UNNAMED_UNSECTIONED');
    // J2:554 is the Huynh Đệ Tử Vi entry: other stars in the section are rejected unless named.
    assert.equal(lineVerdict(method, j2, true, L[553], 554, 'huynh_de', 'cu_mon'), 'REJECTED_OTHER_STAR_ENTRY');
    assert.equal(lineVerdict(method, j2, true, L[553], 554, 'huynh_de', 'thien_phu'), 'VERIFIED_COSTAR_MENTION');
    // Huynh Đệ Cự Môn: DSP-51 cites its own entry (J2:563), so it is verified; DSP-05/23/54 overlap only through the section span.
    const hd = cell(doc, 'huynh_de:cu_mon').SPECS_DISPUTE;
    assert.deepEqual(hd.disputeIds, ['DSP-51']);
    assert.deepEqual(hd.rejectedIds, ['DSP-05', 'DSP-23', 'DSP-54']);
    // Tài Bạch Thiên Tướng: twelve candidate overlaps through the whole-section span, none in its passage.
    const tb = cell(doc, 'tai_bach:thien_tuong');
    assert.equal(tb.frozenLedger.DISPUTED.state, 'NONE_RECORDED');
    assert.equal(tb.SPECS_DISPUTE.state, 'REJECTED_OVERLAP_ONLY');
    assert.equal(tb.SPECS_DISPUTE.rejectedIds.length, 12);
    assert.equal(tb.DISPUTED_CORRECTED.state, 'NONE_RECORDED');
    // B19D20 cites the whole Quan Lộc section as context: it attaches only to its own record's cell.
    const ql = cell(doc, 'quan_loc:tham_lang').DISPOSITION;
    assert.equal(ql.state, 'NONE_RECORDED');
    assert.ok(ql.rejected.some((d) => d.id === 'B19D20' && d.spanOverlaps.some((o) => o.verdict === 'REJECTED_BROAD_CITED_SPAN')));
});

test('J2 attribution agrees between the builder and the validator for every line', () => {
    const t = lfText(method.inputs.j2), a = parseJ2(method, t).home, b = attributeJ2(method, t);
    for (let n = 1; n < a.length; n++) {
        const x = a[n], y = b[n];
        const kx = x.region === 'SECTION' ? `${x.palaceId}/${x.entry === 'HEADING' ? 'INTRO' : x.entry}` : null;
        const ky = y.palace ? `${y.palace}/${y.entry}` : null;
        assert.equal(kx, ky, `line ${n}`);
    }
});

test('tampered pointer, value, span hash and path fail', () => {
    const d1 = fresh();
    cell(d1, 'menh:tu_vi').SPECS_DISPUTE.verified[0].evidence.pointer = '/disputes/0';
    assert.ok(validatePointers(d1).problems.some((p) => p.includes('is not')));
    const d2 = fresh();
    cell(d2, 'menh:thai_am').DISPOSITION.items[0].evidence[0].pointer = '/dispositions/999';
    assert.ok(validatePointers(d2).problems.some((p) => p.includes('unresolved')));
    const d3 = fresh();
    cell(d3, 'menh:tu_vi').recordSpans[0].evidence.assert.sha256 = '0'.repeat(64);
    assert.ok(validatePointers(d3).problems.length > 0);
    const d4 = fresh();
    cell(d4, 'menh:tu_vi').frozenLedger.DISPUTED.evidence.path = 'docs/knowledge/research/does-not-exist.json';
    assert.ok(validatePointers(d4).problems.some((p) => p.includes('unreadable')));
    const d5 = fresh();
    d5.derivedFilePins[Object.keys(d5.derivedFilePins)[0]] = '0'.repeat(64);
    assert.ok(validatePointers(d5).problems.some((p) => p.includes('derived pin changed')));
});

test('tampered state or dispute list fails the recount', () => {
    const counts = recount(method);
    const d1 = fresh();
    cell(d1, 'menh:thai_am').DISPUTED_CORRECTED.state = 'NONE_RECORDED';
    assert.ok(compareRecount(d1, counts).some((p) => p.includes('menh:thai_am')));
    const d2 = fresh();
    cell(d2, 'quan_loc:vu_khuc').SPECS_DISPUTE.disputeIds.push('DSP-22');
    assert.ok(compareRecount(d2, counts).some((p) => p.includes('quan_loc:vu_khuc')));
});

test('SPECS affects links: advisory axis reproduces the review of PR #276 and an independent link count', () => {
    const specs = raw(method.inputs.contextualSpecs);
    const pairs = new Set();
    for (const d of specs.disputes) for (const a of d.affects ?? []) {
        const m = /^CSI-v\d+-(.+)-\d+$/.exec(a);
        const p = m && ['menh', 'huynh_de', 'phu_the', 'tu_tuc', 'tai_bach', 'tat_ach', 'thien_di', 'no_boc', 'quan_loc', 'dien_trach', 'phuc_duc', 'phu_mau'].find((x) => m[1].endsWith(`-${x}`));
        assert.ok(p, a);
        pairs.add(`${d.id}|${p}:${m[1].slice(0, -p.length - 1)}`);
    }
    assert.equal(pairs.size, 102);
    assert.equal(summary.affectsLinks.links, 102);
    const want = { 'quan_loc:tu_vi': ['NONE_RECORDED', ['DSP-34', 'DSP-37']], 'phu_the:thien_dong': ['NONE_RECORDED', ['DSP-02', 'DSP-45', 'DSP-58']],
        'dien_trach:thien_dong': ['NONE_RECORDED', ['DSP-02', 'DSP-55', 'DSP-60']], 'huynh_de:thien_phu': ['DISPUTED_NAMED_ONLY', ['DSP-06', 'DSP-54']],
        'dien_trach:thien_phu': ['DISPUTED_NAMED_ONLY', ['DSP-04']], 'phu_the:thien_phu': ['DISPUTED_NAMED_ONLY', ['DSP-58']] };
    for (const [id, [state, ids]] of Object.entries(want)) {
        const c = cell(doc, id);
        assert.equal(c.DISPUTED_CORRECTED.state, state, id);
        assert.equal(c.SPECS_AFFECTS.state, 'AFFECTS_LINK_ONLY', id);
        assert.equal(c.DISPUTED_CORRECTED.advisory, 'AFFECTS_LINK_ONLY', id);
        assert.deepEqual(c.SPECS_AFFECTS.affectsOnlyIds, ids, id);
    }
    const counts = recount(method);
    const d1 = fresh();
    cell(d1, 'quan_loc:tu_vi').SPECS_AFFECTS.state = 'NONE';
    assert.ok(compareRecount(d1, counts).some((p) => p.includes('quan_loc:tu_vi') && p.includes('SPECS_AFFECTS')));
    const d2 = fresh();
    cell(d2, 'phu_the:thien_dong').DISPUTED_CORRECTED.advisory = null;
    assert.ok(compareRecount(d2, counts).some((p) => p.includes('phu_the:thien_dong')));
    const d3 = fresh();
    cell(d3, 'quan_loc:tu_vi').SPECS_AFFECTS.items[0].links[0].evidence.pointer = '/disputes/0/affects/0';
    assert.ok(validatePointers(d3).problems.some((p) => p.includes('is not')));
});

test('J2 pair continuations: every ambiguous one is pinned and fails the entry reading', () => {
    const j2 = parseJ2(method, lfText(method.inputs.j2));
    const amb = j2.continuations.filter((c) => c.ambiguous);
    assert.deepEqual(amb.map((c) => c.line), method.j2AmbiguousPairContinuationLines);
    assert.ok(amb.every((c) => c.entryReadingBreaksOrder));
    const c833 = j2.continuations.find((c) => c.line === 833);
    assert.equal(c833.token, '天同');
    assert.equal(c833.continues, 'thien_luong');
    assert.equal(c833.ambiguous, false);
    const m = JSON.parse(JSON.stringify(method));
    m.j2AmbiguousPairContinuationLines = m.j2AmbiguousPairContinuationLines.slice(1);
    assert.throws(() => parseJ2(m, lfText(method.inputs.j2)), /ambiguous pair continuations/);
    const lm = summary.literalMatcherMisses;
    assert.equal(lm.occurrences['紫府'].occurrences, 0);
    assert.deepEqual(lm.rejectedWithAlias.map((x) => `${x.cellId}|${x.disputeId}|${x.line}`), ['phuc_duc:thai_duong|DSP-55|798', 'phu_the:thien_dong|DSP-45|585']);
});

test('tampered input pin and shifted J2 layout fail', () => {
    const m = JSON.parse(JSON.stringify(method));
    m.inputSha256LF.contextualSpecs = '0'.repeat(64);
    assert.ok(checkPins(m).some((p) => p.includes('contextualSpecs')));
    const shifted = 'inserted line\n' + lfText(method.inputs.j2);
    assert.throws(() => parseJ2(method, shifted), /heading lines differ/);
    assert.throws(() => attributeJ2(method, shifted));
});
