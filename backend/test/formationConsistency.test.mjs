import assert from 'node:assert/strict';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { evaluateRule } from '../src/engine/ruleEngine.js';
import { matchCombinations, matchLegacyCombinations } from '../src/engine/combinationMatch.js';
import { FORMULAS, resolveRuntime } from '../src/data/formulaV1.mjs';
import catalog from '../src/data/combinations.json' with { type: 'json' };
import research from '../../docs/knowledge/combination-research.json' with { type: 'json' };

// Independent finite placement derivation, not a historical-source approval.
// Tí=0. These offsets are recorded explicitly rather than read from engine seeds.
const TU_VI_OFFSETS = { 'Tử Vi': 0, 'Thiên Cơ': -1, 'Thái Dương': -3, 'Vũ Khúc': -4, 'Thiên Đồng': -5, 'Liêm Trinh': -8 };
const THIEN_PHU_OFFSETS = { 'Thiên Phủ': 0, 'Thái Âm': 1, 'Tham Lang': 2, 'Cự Môn': 3, 'Thiên Tướng': 4, 'Thiên Lương': 5, 'Thất Sát': 6, 'Phá Quân': 10 };
const EXPECTED_PAIRS = [
    ['Tử Vi', 'Thiên Phủ', [3, 9]], ['Tử Vi', 'Tham Lang', [4, 10]],
    ['Tử Vi', 'Thiên Tướng', [5, 11]], ['Tử Vi', 'Thất Sát', [6, 12]],
    ['Tử Vi', 'Phá Quân', [2, 8]], ['Thiên Cơ', 'Thái Âm', [3, 9]],
    ['Thiên Cơ', 'Cự Môn', [4, 10]], ['Thiên Cơ', 'Thiên Lương', [5, 11]],
    ['Thái Dương', 'Thái Âm', [2, 8]], ['Thái Dương', 'Cự Môn', [3, 9]],
    ['Thái Dương', 'Thiên Lương', [4, 10]], ['Vũ Khúc', 'Thiên Phủ', [1, 7]],
    ['Vũ Khúc', 'Tham Lang', [2, 8]], ['Vũ Khúc', 'Thiên Tướng', [3, 9]],
    ['Vũ Khúc', 'Thất Sát', [4, 10]], ['Vũ Khúc', 'Phá Quân', [6, 12]],
    ['Thiên Đồng', 'Thái Âm', [1, 7]], ['Thiên Đồng', 'Cự Môn', [2, 8]],
    ['Thiên Đồng', 'Thiên Lương', [3, 9]], ['Liêm Trinh', 'Thiên Phủ', [5, 11]],
    ['Liêm Trinh', 'Thiên Tướng', [1, 7]], ['Liêm Trinh', 'Thất Sát', [2, 8]],
    ['Liêm Trinh', 'Tham Lang', [6, 12]], ['Liêm Trinh', 'Phá Quân', [4, 10]]
];
const mod = (value) => ((value % 12) + 12) % 12;
const pairKey = (left, right) => [left, right].sort().join('|');
const clean = (value) => value.replace(/\s*\([^)]*\)\s*$/, '');
const formula = (index) => FORMULAS.find((entry) => entry.catalogIndex === index);
const rule = (index) => resolveRuntime(formula(index)).rule;

function independentPositions(tuViIndex) {
    return Object.fromEntries([
        ...Object.entries(TU_VI_OFFSETS).map(([star, offset]) => [star, mod(tuViIndex + offset) + 1]),
        ...Object.entries(THIEN_PHU_OFFSETS).map(([star, offset]) => [star, mod(4 - tuViIndex + offset) + 1])
    ]);
}

const expectedPairs = new Map(EXPECTED_PAIRS.map(([left, right, branches]) => [pairKey(left, right), branches]));
const derivedPairs = new Map();
let finiteSatHits = 0;
for (let anchor = 0; anchor < 12; anchor += 1) {
    const positions = independentPositions(anchor);
    for (const [left, branch] of Object.entries(positions)) {
        for (const [right, otherBranch] of Object.entries(positions)) {
            if (left >= right || branch !== otherBranch) continue;
            const key = pairKey(left, right);
            if (!derivedPairs.has(key)) derivedPairs.set(key, new Set());
            derivedPairs.get(key).add(branch);
        }
    }
    for (let menh = 1; menh <= 12; menh += 1) {
        const inTrine = (star) => mod(positions[star] - menh) % 4 === 0;
        assert.equal(inTrine('Thất Sát'), inTrine('Phá Quân'));
        assert.equal(inTrine('Thất Sát'), inTrine('Tham Lang'));
        finiteSatHits += Number(inTrine('Thất Sát'));
    }
}
assert.equal(derivedPairs.size, 24);
assert.equal(expectedPairs.size, 24);
for (const [key, branches] of expectedPairs) {
    assert.deepEqual([...derivedPairs.get(key)].sort((a, b) => a - b), branches, key);
}
assert.equal(finiteSatHits, 36); // 36 true and 108 false out of all 144 anchor/host layouts.

// Stable historical catalog identities. Null IDs describe absent rulesV2 rows,
// not absence of a current FormulaV1 implementation.
assert.equal(catalog.length, 63);
assert.equal(FORMULAS.length, 63);
assert.equal(research.entries.length, 63);
for (let index = 0; index < 63; index += 1) {
    assert.equal(research.entries[index].combinationId, `combo_${String(index + 1).padStart(2, '0')}`);
    assert.equal(research.entries[index].combinationName, catalog[index].name);
    assert.equal(FORMULAS[index].catalogIndex, index + 1);
    assert.equal(FORMULAS[index].combination, catalog[index].name);
    assert.equal(resolveRuntime(FORMULAS[index]).expertVerified, false);
}
assert.equal(new Set(FORMULAS.map((entry) => entry.id)).size, 63);
assert.deepEqual(research.entries.filter((entry) => entry.ruleId === null).map((entry) => entry.combinationId),
    ['combo_18', 'combo_33', 'combo_47', 'combo_52', 'combo_53']);
const retainedNames = [
    [17, 'Song Lộc Triều Viên', 'VARIANT'], [20, 'Hùng Tú Triều Viên', 'DISABLED'],
    [31, 'Bán Không Chiết Xỉ', 'DISABLED'], [35, 'Thiên Ất Củng Mệnh', 'ACTIVE'],
    [40, 'Anh Tinh Nhập Miếu', 'ACTIVE'], [42, 'Tài Ấn Giao Trì', 'DISABLED'],
    [43, 'Giáp Đệ Đăng Khoa', 'ACTIVE'], [52, 'Lưỡng Trùng Thiên Mã', 'DISABLED'],
    [60, 'Cơ Cự Đồng Lâm', 'ACTIVE']
];
for (const [index, name, state] of retainedNames) {
    assert.equal(catalog[index - 1].name, name);
    assert.equal(formula(index).engineeringState, state);
}
assert.equal(resolveRuntime(formula(56)).evaluable, false);
assert.equal(resolveRuntime(formula(56)).publicInterpretationAllowed, false);
assert.equal(formula(56).identityStatus, 'STAR_IDENTITY_UNRESOLVED');
assert.equal(catalog[55].logic_conditions.formula_text,
    'Mục này chưa có công thức được phép thực thi. Trong vòng Bác Sĩ hiện tại, Đại Hao và Tiểu Hao ở hai cung đối nhau, không cùng tọa một cung.');
assert.equal(catalog[61].logic_conditions.formula_text,
    'Theo hồ sơ modern-source: Thiên Đồng độc tọa Mệnh tại Tị hoặc Hợi; Thiên Lương ở cung xung chiếu. Đây là điều kiện cấu trúc đang được đối chiếu.');
assert.deepEqual(catalog[55].logic_conditions.positions, ['Tọa thủ']);
assert.deepEqual(catalog[61].logic_conditions.positions, ['Đồng cung', 'Xung chiếu']);

const oldCatalog = structuredClone(catalog);
oldCatalog[55].logic_conditions.formula_text = 'Mệnh hoặc Tài Bạch có Đại Hao, Tiểu Hao tọa thủ tại cung Mão hoặc Dậu.';
oldCatalog[61].logic_conditions.formula_text = 'Thiên Đồng và Thiên Lương hãm địa đồng cung hoặc xung chiếu tại Tỵ và Hợi.';
const checkedIndices = [4, 24, 56, 58, 62];
const checkedCatalog = checkedIndices.map((index) => catalog[index - 1]);
const checkedOldCatalog = checkedIndices.map((index) => oldCatalog[index - 1]);
const withoutDescription = (matches) => matches.map(({ formula_text, ...match }) => match);
const seenAnchors = new Set();
const seenPairs = new Set();
const seenCuc = new Set();
const seenKinh = new Set();
const seenDa = new Set();
const counts = { charts: 0, sat: 0, locMenh: 0, kyTarget: 0, kyOpposite: 0, dongHost: 0, luongHost: 0 };

// Valid solar dates, valid sex/year pairs, all clock hours and both Bác Sĩ directions.
// Expected relations come from the independent finite derivation above, not engine output.
for (let year = 1984; year < 2044; year += 1) {
    const lunar = solarToLunar(15, 6, year);
    assert.ok(lunar.lunarDay > 0);
    for (const gender of [1, -1]) {
        for (let hour = 0; hour < 24; hour += 1) {
            const tuviInfo = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay,
                lunar.lunarMonth, hourBranchIndex(hour), gender, lunar.isLeapMonth);
            const original = JSON.stringify(tuviInfo);
            const chart = normalizeChart({ tuviInfo, lunarInfo: lunar });
            const positions = {};
            for (const [branch, box] of Object.entries(tuviInfo.boxes)) {
                for (const star of [...box.majorStars, ...box.goodStars, ...box.badStars]) {
                    positions[clean(star)] = Number(branch);
                }
                const majors = box.majorStars.map(clean);
                for (const left of majors) for (const right of majors) {
                    if (left >= right) continue;
                    const key = pairKey(left, right);
                    assert.ok(expectedPairs.get(key)?.includes(Number(branch)), key);
                    seenPairs.add(key);
                }
            }
            const anchor = positions['Tử Vi'] - 1;
            seenAnchors.add(anchor);
            seenCuc.add(chart.cuc.number);
            for (const [star, branch] of Object.entries(independentPositions(anchor))) {
                assert.equal(positions[star], branch, star);
            }
            const menh = tuviInfo.menh;
            const opposite = mod(menh - 1 + 6) + 1;
            const loc = positions['Lộc Tồn'];
            assert.equal(positions['Kình Dương'], mod(loc) + 1);
            assert.equal(positions['Đà La'], mod(loc - 2) + 1);
            seenKinh.add(positions['Kình Dương']);
            seenDa.add(positions['Đà La']);
            assert.equal(mod(positions['Tiểu Hao'] - positions['Đại Hao']), 6);
            assert.equal(Boolean(evaluateRule(chart, rule(4))), mod(positions['Thất Sát'] - menh) % 4 === 0);
            counts.sat += Number(Boolean(evaluateRule(chart, rule(4))));
            assert.equal(Boolean(evaluateRule(chart, rule(58))), loc === menh);
            counts.locMenh += Number(loc === menh);
            const kyTarget = loc === menh && positions['Hóa Kỵ'] === menh;
            const kyOpposite = loc === menh && chart.palaces[menh - 1].stars.every((star) => star.category !== 'chinh_tinh')
                && positions['Hóa Kỵ'] === opposite;
            assert.equal(Boolean(evaluateRule(chart, rule(24))), kyTarget || kyOpposite);
            counts.kyTarget += Number(kyTarget);
            counts.kyOpposite += Number(kyOpposite);
            const dongHost = [6, 12].includes(menh) && positions['Thiên Đồng'] === menh;
            assert.equal(Boolean(evaluateRule(chart, rule(62))), dongHost);
            if (dongHost) {
                assert.equal(positions['Thiên Lương'], opposite);
                assert.equal(tuviInfo.boxes[menh].majorStars.length, 1);
                counts.dongHost += 1;
            }
            if ([6, 12].includes(menh) && positions['Thiên Lương'] === menh) {
                assert.equal(positions['Thiên Đồng'], opposite);
                assert.equal(Boolean(evaluateRule(chart, rule(62))), false);
                counts.luongHost += 1;
            }
            const context = { boxes: tuviInfo.boxes, menhIndex: menh, menhChi: tuviInfo.boxes[menh].chiName };
            const matches = matchCombinations(context, checkedCatalog, { includeNonPublic: true });
            assert.ok(matches.every((match) => match.name !== catalog[55].name));
            assert.deepEqual(withoutDescription(matches), withoutDescription(
                matchCombinations(context, checkedOldCatalog, { includeNonPublic: true })));
            assert.deepEqual(withoutDescription(matchLegacyCombinations(context, checkedCatalog)),
                withoutDescription(matchLegacyCombinations(context, checkedOldCatalog)));
            assert.equal(JSON.stringify(tuviInfo), original);
            counts.charts += 1;
        }
    }
}
assert.equal(counts.charts, 2880);
assert.equal(seenAnchors.size, 12);
assert.equal(seenPairs.size, 24);
assert.deepEqual([...seenCuc].sort(), [2, 3, 4, 5, 6]);
assert.ok(counts.sat > 0 && counts.sat < counts.charts);
assert.ok(counts.kyTarget + counts.kyOpposite > 0);
assert.ok(counts.locMenh > counts.kyTarget + counts.kyOpposite);
assert.ok(counts.dongHost > 0 && counts.luongHost > 0);
for (const impossible of [3, 6, 9, 12]) assert.equal(seenKinh.has(impossible), false);
for (const impossible of [1, 4, 7, 10]) assert.equal(seenDa.has(impossible), false);

// A fixed real counterexample prevents conflating the whole combo_24 with combo_58.
const lunar = solarToLunar(15, 6, 1984);
const tuviInfo = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay,
    lunar.lunarMonth, hourBranchIndex(7), 1, lunar.isLeapMonth);
const chart = normalizeChart({ tuviInfo, lunarInfo: lunar });
assert.equal(tuviInfo.menh, 3);
assert.equal(Boolean(evaluateRule(chart, rule(58))), true);
assert.equal(Boolean(evaluateRule(chart, rule(24))), false);

// Separate real dates reach both combo_24 branches; the June sample alone
// does not cover both. Expected host/anchor/Kỵ relations are fixed witnesses.
for (const witness of [
    { day: 1, month: 1, year: 1984, hour: 0, menh: 1, kyPalace: 1, noMajor: false },
    { day: 15, month: 3, year: 1984, hour: 1, menh: 3, kyPalace: 9, noMajor: true }
]) {
    const birthLunar = solarToLunar(witness.day, witness.month, witness.year);
    const natal = calculateTuVi(birthLunar.canIndex, birthLunar.chiIndex, birthLunar.lunarDay,
        birthLunar.lunarMonth, hourBranchIndex(witness.hour), 1, birthLunar.isLeapMonth);
    assert.equal(natal.menh, witness.menh);
    assert.ok(natal.boxes[witness.menh].goodStars.map(clean).includes('Lộc Tồn'));
    assert.ok(natal.boxes[witness.kyPalace].badStars.map(clean).includes('Hóa Kỵ'));
    assert.equal(natal.boxes[witness.menh].majorStars.length === 0, witness.noMajor);
    assert.equal(Boolean(evaluateRule(normalizeChart({ tuviInfo: natal, lunarInfo: birthLunar }), rule(24))), true);
}

console.log(`formation consistency: 12 independent ring anchors, 24 exact pairs and ${counts.charts} reachable charts; historical identities and formula boundaries preserved`);
