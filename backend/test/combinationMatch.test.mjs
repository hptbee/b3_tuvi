import assert from 'assert';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { matchCombinations, palaceRelations } from '../src/engine/combinationMatch.js';
import { cleanStarName, getStarRecords, normalizeChi } from '../src/engine/starNames.js';
import catalog from '../src/data/combinations.json' with { type: 'json' };
import { FORMULAS, formulaByName, resolveRuntime } from '../src/data/formulaV1.mjs';
import { publicCatalogCombination, publicMatchedCombination } from '../src/engine/combinationPublic.js';

// Synthetic DTO corruption tests exercise release boundaries, not source approval.
const profiles = [undefined, ...new Set(FORMULAS.flatMap((entry) => entry.variants.map((variant) => variant.profile)))];
for (const combo of catalog) {
    const poisoned = { ...combo, description: 'PRIVATE_PROSE_MARKER', disclaimer: 'PRIVATE_PROSE_MARKER',
        tags: ['PRIVATE_PROSE_MARKER'], interpretations: [{ content: 'PRIVATE_PROSE_MARKER' }],
        logic_conditions: { ...combo.logic_conditions, formula_text: 'PRIVATE_PROSE_MARKER' } };
    const fabricatedMatch = { gradeStatus: 'PRIVATE_PROSE_MARKER', placements: [{ starId: 'tu_vi', palaces: [1], secret: 'PRIVATE_PROSE_MARKER' }],
        evidence: { palaceId: 1, sourceRef: 'PRIVATE_PROSE_MARKER', nested: { description: 'PRIVATE_PROSE_MARKER' } } };
    for (const profile of profiles) {
        const identity = publicCatalogCombination(poisoned, profile);
        assert.ok(!JSON.stringify(identity).includes('PRIVATE_PROSE_MARKER'));
        const dto = publicMatchedCombination(fabricatedMatch, poisoned, profile);
        const allowed = resolveRuntime(formulaByName(combo.name), profile).publicInterpretationAllowed;
        assert.strictEqual(dto !== null, allowed, `${combo.name}/${profile}: existing structural profile gate`);
        if (dto) {
            assert.ok(!JSON.stringify(dto).includes('PRIVATE_PROSE_MARKER'));
            assert.strictEqual(dto.interpretationReleased, false);
            assert.deepStrictEqual(dto.placements, [{ star: 'Tử Vi', starId: 'tu_vi', palaces: [1] }]);
        }
    }
}
console.log('All 63 public DTO identities/profile gates withhold poisoned legacy and nested prose');

const DANGEROUS_ALWAYS = [
    'Mệnh Lý Phùng Không',
    'Bán Không Chiết Xỉ',
    'Đế Ngộ Hung Đồ',
    'Cự Phùng Tứ Sát',
    'Lưỡng Trùng Thiên Mã',
    'Cát Xứ Tàng Hung'
];

function namesOf(matches) {
    return matches.map((m) => m.name);
}

function chartContext(can, chi, day, month, hour, gender) {
    const tv = calculateTuVi(can, chi, day, month, hour, gender);
    return {
        boxes: tv.boxes,
        menhIndex: tv.menh,
        menhChi: tv.boxes[tv.menh].chiName,
        tv
    };
}

function testInvalidInput() {
    assert.deepStrictEqual(matchCombinations({}, catalog), []);
    assert.deepStrictEqual(matchCombinations({ boxes: {}, menhIndex: 1 }, catalog), []);
    assert.deepStrictEqual(matchCombinations({ boxes: { 1: {} }, menhIndex: 0 }, catalog), []);
    assert.deepStrictEqual(matchCombinations({ boxes: { 1: {} }, menhIndex: 1 }, null), []);
    console.log('invalid input returns [] passed');
}

function testNeverTrueOnEmpty() {
    const ctx = chartContext(0, 1, 1, 1, 1, 1);
    const fake = [{
        name: 'Empty Trap',
        type: 'hung_bai_cach',
        description: 'x',
        verification_status: 'provisional',
        logic_conditions: { required_stars: [], positions: [] },
        interpretations: [{ context: 'a', content: 'b' }]
    }];
    assert.deepStrictEqual(matchCombinations(ctx, fake), []);
    console.log('empty conditions never match passed');
}

function testDisabledUnsupported() {
    const ctx = chartContext(0, 1, 1, 1, 1, 1);
    const matches = matchCombinations(ctx, catalog);
    for (const combo of catalog) {
        const resolved = resolveRuntime(formulaByName(combo.name));
        if (!resolved.publicInterpretationAllowed) {
            assert.ok(!namesOf(matches).includes(combo.name), `${combo.name} must stay out of the public result`);
        }
    }
    console.log('disabled Nhị hợp/Ám hợp not returned passed');
}

function testPhiemThuyPositiveNegative() {
    const foundPos = chartContext(8, 0, 7, 2, 4, 1);
    const menhBox = foundPos.tv.boxes[foundPos.menhIndex];
    const bad = (menhBox.badStars || []).join(' ');
    assert.ok(namesOf(matchCombinations(foundPos, catalog)).includes('Phiếm Thủy Đào Hoa'));
    assert.ok(['Tí', 'Hợi'].includes(foundPos.menhChi), 'positive must be Mệnh Tí/Hợi');
    assert.ok((menhBox.majorStars || []).some((star) => star.includes('Tham Lang')));
    assert.ok(bad.includes('Kình') || bad.includes('Đà'));
    const foundNeg = chartContext(0, 1, 1, 1, 1, 1);
    assert.ok(!['Tí', 'Hợi'].includes(foundNeg.menhChi) || !namesOf(matchCombinations(foundNeg, catalog)).includes('Phiếm Thủy Đào Hoa'));
    assert.ok(!namesOf(matchCombinations(foundNeg, catalog)).includes('Phiếm Thủy Đào Hoa'));
    console.log('Phiếm Thủy positive/negative passed');
}

function testVoChinhDieu() {
    let pos = 0;
    let neg = 0;
    for (let can = 0; can < 10; can++) {
        for (let m = 1; m <= 12; m++) {
            const ctx = chartContext(can, can % 2 === 0 ? 1 : 2, 1, m, 1, 1);
            const vcd = (ctx.tv.boxes[ctx.menhIndex].majorStars || []).length === 0;
            const hit = namesOf(matchCombinations(ctx, catalog)).includes('Mệnh Vô Chính Diệu');
            if (vcd) {
                assert.ok(hit, 'VCD chart must match');
                pos += 1;
            } else {
                assert.ok(!hit, 'chart with chính tinh at Mệnh must not match VCD');
                neg += 1;
            }
        }
    }
    assert.ok(pos > 0 && neg > 0);
    console.log('Mệnh Vô Chính Diệu pos/neg passed');
}

function testTuPhuDongCung() {
    let pos = 0;
    let neg = 0;
    for (let can = 0; can < 10; can++) {
        for (let chi = 1; chi <= 12; chi++) {
            if ((can % 2) !== ((chi - 1) % 2)) continue;
            for (let month = 1; month <= 12; month++) {
                const ctx = chartContext(can, chi, 15, month, 1, 1);
                const hit = namesOf(matchCombinations(ctx, catalog)).includes('Tử Phủ Đồng Cung');
                const menhStars = (ctx.tv.boxes[ctx.menhIndex].majorStars || []).join(' ');
                const atDanThan = ctx.menhChi === 'Dần' || ctx.menhChi === 'Thân';
                const both = menhStars.includes('Tử Vi') && menhStars.includes('Thiên Phủ');
                if (hit) {
                    assert.ok(atDanThan && both);
                    pos += 1;
                } else if (atDanThan && !both) {
                    neg += 1;
                }
            }
        }
    }
    assert.ok(pos > 0, 'Tử Phủ Đồng Cung should occur');
    assert.ok(neg > 0, 'need negative at Dần/Thân without both stars');
    console.log('Tử Phủ Đồng Cung pos/neg passed');
}

function testHamDiaNotEverywhere() {
    let tangHuy = 0;
    let total = 0;
    for (let can = 0; can < 10; can++) {
        for (let chi = 1; chi <= 12; chi++) {
            if ((can % 2) !== ((chi - 1) % 2)) continue;
            const ctx = chartContext(can, chi, 15, 6, 1, 1);
            total += 1;
            if (namesOf(matchCombinations(ctx, catalog)).includes('Nhật Nguyệt Tàng Huy')) tangHuy += 1;
        }
    }
    assert.ok(tangHuy < total, 'Tàng Huy must not match every chart');
    const bothHam = {
        boxes: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, {
            chiName: ['', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'][i + 1],
            cungName: i === 0 ? 'MỆNH' : 'PHÚC ĐỨC',
            majorStars: [],
            goodStars: [],
            badStars: []
        }])),
        menhIndex: 1,
        menhChi: 'Tí'
    };
    bothHam.boxes[1].majorStars = ['Thái Dương (H)'];
    bothHam.boxes[7].majorStars = ['Thái Âm (H)'];
    assert.ok(!namesOf(matchCombinations(bothHam, catalog)).includes('Nhật Nguyệt Tàng Huy'));
    bothHam.boxes[7].majorStars = [];
    bothHam.boxes[1].majorStars = ['Thái Dương (M)', 'Cự Môn (V)'];
    assert.ok(namesOf(matchCombinations(bothHam, catalog)).includes('Nhật Nguyệt Tàng Huy'));
    console.log(`Nhật Nguyệt Tàng Huy rate ${tangHuy}/${total} passed`);
}

function testDangerousNotUniversal() {
    const freq = Object.fromEntries(DANGEROUS_ALWAYS.map((n) => [n, 0]));
    let n = 0;
    for (let can = 0; can < 10; can++) {
        for (let chi = 1; chi <= 12; chi++) {
            if ((can % 2) !== ((chi - 1) % 2)) continue;
            for (const month of [1, 4, 7, 10]) {
                for (const hour of [1, 7]) {
                    for (const gender of [1, -1]) {
                        const ctx = chartContext(can, chi, 9, month, hour, gender);
                        const hit = new Set(namesOf(matchCombinations(ctx, catalog)));
                        n += 1;
                        DANGEROUS_ALWAYS.forEach((name) => {
                            if (hit.has(name)) freq[name] += 1;
                        });
                    }
                }
            }
        }
    }
    for (const [name, count] of Object.entries(freq)) {
        const rate = count / n;
        assert.ok(rate < 0.5, `${name} matched ${rate} of charts`);
    }
    console.log(`dangerous hung ways not universal (n=${n}) passed`);
}

function testCatalogIntegrity() {
    assert.strictEqual(catalog.length, 63);
    const names = new Set();
    for (const c of catalog) {
        assert.ok(['matching_ok', 'provisional', 'disabled'].includes(c.verification_status), c.name);
        assert.ok(!names.has(c.name), `duplicate ${c.name}`);
        names.add(c.name);
        const palaces = c.logic_conditions?.required_palaces || [];
        assert.ok(!palaces.includes('Tý') && !palaces.includes('Tỵ'), `chi alias ${c.name}`);
        if (c.verification_status !== 'disabled') {
            const hasLogic = (c.logic_conditions?.required_stars || []).length > 0
                || c.logic_conditions?.require_no_major_at_menh
                || (c.logic_conditions?.require_ham || []).length > 0;
            assert.ok(hasLogic, `no conditions ${c.name}`);
        }
        if (c.type === 'hung_bai_cach') {
            const blob = `${c.description} ${c.interpretations?.[0]?.content || ''}`;
            assert.ok(!/sớm mất|quyên sinh|mất mạng/.test(blob), `absolute claim ${c.name}`);
        }
    }
    console.log('catalog integrity passed');
}

function testEachComboHasPosNegOrDisabled() {
    const counts = Object.fromEntries(catalog.map((c) => [c.name, 0]));
    let n = 0;
    for (let can = 0; can < 10; can += 2) {
        for (let chi = 1; chi <= 12; chi += 2) {
            if ((can % 2) !== ((chi - 1) % 2)) continue;
            for (const month of [1, 6, 11]) {
                for (const hour of [1, 6, 12]) {
                    const ctx = chartContext(can, chi, 15, month, hour, 1);
                    const hit = namesOf(matchCombinations(ctx, catalog));
                    n += 1;
                    hit.forEach((name) => { counts[name] += 1; });
                }
            }
        }
    }
    for (const c of catalog) {
        const resolved = resolveRuntime(formulaByName(c.name));
        if (!resolved.publicInterpretationAllowed) {
            assert.strictEqual(counts[c.name], 0, c.name);
            continue;
        }
        // matching_ok and many provisional should have both hit and miss in sample
        if (c.verification_status === 'matching_ok') {
            assert.ok(counts[c.name] < n, `${c.name} must have a miss`);
        }
    }
    console.log(`per-combo sample n=${n} passed`);
}

function testDisclaimerOnHung() {
    const ctx = chartContext(0, 1, 1, 1, 1, 1);
    const hung = matchCombinations(ctx, catalog).filter((m) => m.type === 'hung_bai_cach');
    for (const m of hung) {
        assert.strictEqual(m.disclaimer, 'A structural match is not a prediction about a person or their life.', m.name);
    }
    console.log('hung disclaimer passed');
}

function boxChart(menh = 5) {
    const boxes = {};
    for (let i = 1; i <= 12; i++) {
        boxes[i] = { chiName: ['', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'][i], majorStars: [], goodStars: [], badStars: [], isTuan: false, isTriet: false };
    }
    return { boxes, menhIndex: menh, menhChi: 'Tí' };
}

function testGiapIsPositional() {
    const ctx = boxChart(5);
    ctx.boxes[4].badStars = ['Kình Dương'];
    ctx.boxes[6].badStars = ['Đà La'];
    const rule = [{
        name: 'Giáp thử',
        type: 'hung_bai_cach',
        description: 'x',
        verification_status: 'provisional',
        logic_conditions: { required_stars: ['Kình Dương', 'Đà La'], positions: ['Giáp'] },
        interpretations: [{ context: 'a', content: 'b' }]
    }];
    const hit = matchCombinations(ctx, rule);
    assert.strictEqual(hit.length, 1);
    assert.deepStrictEqual(hit[0].placements.map((row) => row.palaces.sort()), [[4], [6]]);

    const bothInMenh = boxChart(5);
    bothInMenh.boxes[5].badStars = ['Kình Dương', 'Đà La'];
    assert.strictEqual(matchCombinations(bothInMenh, rule).length, 0);

    const sameSide = boxChart(5);
    sameSide.boxes[4].badStars = ['Kình Dương', 'Đà La'];
    assert.strictEqual(matchCombinations(sameSide, rule).length, 0);
    console.log('Giáp positional passed');
}

function testHamBoundToRulePalace() {
    const rule = [{
        name: 'Hãm tại Mệnh',
        type: 'hung_bai_cach',
        description: 'x',
        verification_status: 'provisional',
        logic_conditions: {
            required_stars: ['Thái Dương'],
            positions: ['Tọa thủ'],
            require_ham: ['Thái Dương']
        },
        interpretations: [{ context: 'a', content: 'b' }]
    }];
    const brightElsewhere = boxChart(3);
    brightElsewhere.boxes[3].majorStars = ['Thái Dương (H)'];
    brightElsewhere.boxes[9].majorStars = ['Thiên Phủ (M)'];
    assert.strictEqual(matchCombinations(brightElsewhere, rule).length, 1);

    const hamElsewhereOnly = boxChart(3);
    hamElsewhereOnly.boxes[3].majorStars = ['Thái Dương (M)'];
    hamElsewhereOnly.boxes[9].majorStars = ['Thiên Phủ (H)'];
    assert.strictEqual(matchCombinations(hamElsewhereOnly, rule).length, 0);
    console.log('require_ham bound to palace passed');
}

function testRelations() {
    const rel = palaceRelations(1);
    assert.strictEqual(rel.targetPalaceId, '1');
    assert.deepStrictEqual(rel.tamHop, ['1', '5', '9']);
    assert.strictEqual(rel.xungChieu, '7');
    assert.deepStrictEqual(rel.giapCung, ['12', '2']);
    console.log('palaceRelations passed');
}

function testMalformedNonStringObjectsFailSafely() {
    const base = boxChart(5);
    const nonStringCases = [
        { ...base, menhChi: { toString: null } },
        (() => {
            const c = boxChart(5);
            c.boxes[1].cungName = { toString: null };
            return c;
        })(),
        (() => {
            const c = boxChart(5);
            c.boxes[1].chiName = { toString: null };
            return c;
        })(),
        (() => {
            const c = boxChart(5);
            c.boxes[1].majorStars = [{ name: 123 }];
            return c;
        })(),
        (() => {
            const c = boxChart(5);
            c.boxes[1].goodStars = Array.from({ length: 101 }, () => 'Tả Phù');
            return c;
        })()
    ];
    for (const bad of nonStringCases) {
        assert.deepStrictEqual(matchCombinations(bad, catalog), []);
    }
    assert.strictEqual(cleanStarName({ name: 123 }), '');
    assert.strictEqual(normalizeChi({ toString: null }), '');
    assert.deepStrictEqual(
        getStarRecords({ majorStars: [null, { name: 123 }, 'Tử Vi (M)'] }),
        [{ raw: 'Tử Vi (M)', name: 'Tử Vi', brightness: 'M' }]
    );
    console.log('Malformed non-string combination inputs passed');
}

testGiapIsPositional();
testHamBoundToRulePalace();
testRelations();
testInvalidInput();
testNeverTrueOnEmpty();
testDisabledUnsupported();
testPhiemThuyPositiveNegative();
testVoChinhDieu();
testTuPhuDongCung();
testHamDiaNotEverywhere();
testDangerousNotUniversal();
testCatalogIntegrity();
testEachComboHasPosNegOrDisabled();
testDisclaimerOnHung();
testMalformedNonStringObjectsFailSafely();
console.log('All combination tests passed');
