// node --test docs/knowledge/research/v3-d3-tuhoa-authority/validate.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {DIR, INPUTS, MATRIX, OUTPUT, build, parseT1, parseW1, parseWs2, parseXuList, render, serialize} from './build.mjs';
import {ANCHORS, DISPUTED, readLf, validate} from './validate.mjs';

const d = await build(readLf);
const committed = readLf(DIR + '/' + OUTPUT), matrixMd = readLf(DIR + '/' + MATRIX);
const clone = (x) => structuredClone(x);
const cell = (x, id) => x.cells.find((c) => c.cellId === id);
// A reader that swaps one string in one file, to prove that byte changes are caught.
const tampered = (path, from, to) => (p) => { const t = readLf(p); if (p !== path) return t; assert.ok(t.includes(from), 'fixture text present'); return t.replace(from, to); };

test('committed outputs regenerate exactly and validate', () => {
    assert.equal(serialize(d), committed);
    assert.equal(render(d), matrixMd);
    assert.equal(validate(d, {committed, matrixMd}).m3Units, 14);
});

test('earlier discrepancy counts are re-derived from the bytes', () => {
    assert.equal(d.counts.disagree, 4);
    assert.deepEqual(d.counts.differingCells, Object.keys(DISPUTED));
    assert.deepEqual(d.counts.vsRuntime.MING_W1_AI, ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Nhâm:hoa_khoa']);
    assert.deepEqual(d.counts.vsRuntime.QING_WS2, ['Nhâm:hoa_khoa']);
    assert.deepEqual(d.counts.vsRuntime.T1_TANBIEN, ['Tân:hoa_quyen']);
    assert.equal(d.counts.runtimeEqualsIztroCode, 40);
    assert.deepEqual(d.counts.stemsFullyInvariant, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Quý']);
});

test('every locator and cell line hash is recomputed; one changed byte fails the pin', () => {
    const bad = tampered(INPUTS.w1k, '庚日武同相為首', '庚日武陰同為首');
    assert.throws(() => validate(d, {read: bad}), /INPUT_PIN w1k/);
    const x = clone(d); x.cells[0].sources.QING_WS2.lineSha256 = '0'.repeat(64);
    assert.throws(() => validate(x), /CELL_LINE_PIN Giáp:hoa_loc QING_WS2/);
});

test('a re-read with a different character changes the parsed cell (parsers read the bytes, not a copy)', async () => {
    const bad = tampered(INPUTS.w1k, '庚日武同相為首', '庚日武陰同為首');
    assert.deepEqual(parseW1(bad)[6].stars, ['thai_duong', 'vu_khuc', 'thai_am', 'thien_dong']);
    assert.deepEqual(parseW1(readLf)[6].stars, ['thai_duong', 'vu_khuc', 'thien_dong', 'thien_tuong']);
    const t1 = tampered(INPUTS.t1, 'Cự Môn       Thiên Lương', 'Cự Môn       Thái Dương');
    assert.equal(parseT1(t1)[7].stars[1], 'thai_duong');
    assert.throws(() => parseWs2(tampered(INPUTS.ws2, '庚日武阴同为首', '庚日X阴同为首')), /WS2_ABBR X/);
});

test('literal anchors for the four disputed cells hold in the witness files', () => {
    for (const a of ANCHORS) {
        const line = readLf(a.path).split('\n')[a.line - 1];
        assert.ok(a.contains ? line.includes(a.contains) : a.re.test(line), `${a.path}:${a.line}`);
    }
    for (const [id, want] of Object.entries(DISPUTED)) for (const [k, v] of Object.entries(want)) assert.equal(k === 'runtime' ? cell(d, id).runtime : cell(d, id).sources[k].starId, v);
});

test('no profile carries a cell from another witness', () => {
    const x = clone(d);
    const ming = x.profiles.find((p) => p.profileId === 'quanshu-ming-w1-ai');
    ming.rows['Nhâm'][2] = 'ta_phu'; // a hybrid: Ming table with the runtime's 壬 科
    assert.throws(() => validate(x), /PROFILE_CONTAMINATION quanshu-ming-w1-ai Nhâm:hoa_khoa/);
    const y = clone(d);
    y.profiles.find((p) => p.profileId === 'RUNTIME_ENGINE').rows['Canh'][3] = 'thien_tuong';
    assert.throws(() => validate(y), /PROFILE_CONTAMINATION RUNTIME_ENGINE Canh:hoa_ky/);
});

test('nothing is promoted to adoption', () => {
    const x = clone(d); x.status.decision = 'ADOPTED';
    assert.throws(() => validate(x), /STATUS_PROMOTED/);
    const y = clone(d); y.profiles[1].status = 'DEFAULT_CHART_CASTING_UNCHANGED';
    assert.throws(() => validate(y), /PROFILE_STATUS/);
    const z = clone(d); z.labels = z.labels.filter((l) => l.label !== 'OWNER_ADOPTION_REQUIRED');
    assert.throws(() => validate(z), /OWNER_GATE_MISSING/);
});

test('Ming 卷五 戌 list: 天同+庚 is the only pair the Ming verse row cannot explain', () => {
    const e = d.internalEvidence.mingXuList;
    assert.equal(e.pairs.length, 7);
    assert.deepEqual(e.mingMisfit, ['thien_dong+庚']);
    assert.equal(e.kyFitByProfile.QING_WS2, 7);
    assert.equal(parseXuList('天相甲庚生人不宜').length, 0, '天相 is not in the 戌 list vocabulary');
});

test('M3: 14 D-3 units; 7 are decisive only on Canh/Tân/Nhâm; Phá Quân and Vũ Khúc Quyền are invariant', () => {
    const by = Object.fromEntries(d.m3Impact.map((u) => [u.unitId, u]));
    assert.equal(d.m3Impact.length, 14);
    assert.equal(d.m3Impact.filter((u) => u.tableChoiceDecisive).length, 7);
    assert.equal(by['P2M3:pha_quan:menh:21b'].tableChoiceDecisive, false);
    assert.equal(by['P2M3:vu_khuc:menh:14'].tableChoiceDecisive, false);
    assert.deepEqual(by['P2M3:vu_khuc:menh:08'].profileSensitiveStems, ['Canh']);
    assert.deepEqual(by['P2M3:vu_khuc:menh:09'].profileSensitiveStems, [], 'stem gate Ất/Tân excludes Canh');
    assert.deepEqual(by['M3:menh:cu_mon:07b'].profileSensitiveStems, ['Canh', 'Tân', 'Nhâm']);
    const x = clone(d); x.m3Impact[0].tableChoiceDecisive = true;
    assert.throws(() => validate(x), /M3_DECISIVE/);
});
