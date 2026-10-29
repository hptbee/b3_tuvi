// M4: annual Thiên Đức / Nguyệt Đức against the page-verified source reading
// (docs/knowledge/research/m4-annual-nguyet-duc-verification/VERIFICATION.json).
// The expected tables are derived HERE from the recorded page transcription, with this file's own branch list, so the
// test is independent of the module's ORDER and forwardBranch. It pins today's behaviour (classification
// VERIFIED_CORRECT, no formula change) and keeps the annual and natal Nguyệt Đức identities apart.
import assert from 'assert';
import fs from 'node:fs';
import { nguyetDucBranch, nguyetDucCapability, thienDucBranch, thienDucCapability } from '../src/time/thienDuc.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { findStarOnChart } from '../src/engine/starNames.js';

const record = JSON.parse(fs.readFileSync(new URL('../../docs/knowledge/research/m4-annual-nguyet-duc-verification/VERIFICATION.json', import.meta.url), 'utf8'));
assert.strictEqual(record.classification, 'VERIFIED_CORRECT');
assert.strictEqual(record.decision.codeChange.startsWith('NONE'), true, 'the verification authorizes no formula change');

// Independent branch lists: classical characters and the Vietnamese names the module uses, in 子丑寅卯… order.
const HAN = [...'子丑寅卯辰巳午未申酉戌亥'];
const VI = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

/** Start branch of a 從X上起子順数至流年太歲 rule, read from the recorded transcription. */
function startOf(star) {
    const line = record.pageImageWitness.transcription.find((l) => l.startsWith(`${star}星從`));
    assert.ok(line, `${star}: transcription line recorded`);
    const m = /^(..)星從(.)上起子順数至流年太歲上是也$/.exec(line);
    assert.ok(m, `${star}: forward rule to the lưu-niên Thái Tuế`);
    assert.ok(HAN.includes(m[2]), `${star}: start is an earthly branch`);
    return HAN.indexOf(m[2]);
}
const forwardFrom = (start, yearIndex) => VI[(start + yearIndex) % 12];

const thienDucStart = startOf('天德');
const nguyetDucStart = startOf('月德');
assert.strictEqual(HAN[thienDucStart], '酉');
assert.strictEqual(HAN[nguyetDucStart], '子', 'the Ming print reads 子, not 巳');

// All twelve lưu-niên year branches, for both stars.
for (let y = 0; y < 12; y++) {
    const year = VI[y];
    const td = thienDucBranch(year);
    assert.strictEqual(td.ok, true, year);
    assert.strictEqual(td.branch, forwardFrom(thienDucStart, y), `Thiên Đức ${year}`);
    const nd = nguyetDucBranch(year);
    assert.strictEqual(nd.ok, true, year);
    assert.strictEqual(nd.branch, forwardFrom(nguyetDucStart, y), `Nguyệt Đức ${year}`);
    assert.strictEqual(nd.branch, year, `Nguyệt Đức coincides with the Thái Tuế branch ${year} under the 全書 reading`);
    for (const cap of [thienDucCapability(year), nguyetDucCapability(year)]) {
        assert.strictEqual(cap.status, 'branch_placed', year);
        assert.strictEqual(cap.interpretationStatus, 'blocked', year);
        assert.strictEqual(cap.interpretation, null, year);
        assert.strictEqual(cap.publicFortune, false, year);
    }
}

// Unknown inputs fail safely for Nguyệt Đức too (the module's Thiên Đức cases are in thienDuc.test.mjs).
for (const invalid of ['Tý', 'Tỵ', 'tí', 'Ti', '子', ' ', 'Tí ', 0, 1, false, null, {}, ['Tí']]) {
    const placed = nguyetDucBranch(invalid);
    assert.strictEqual(placed.ok, false, String(invalid));
    assert.strictEqual(placed.branch, null, String(invalid));
    assert.strictEqual(placed.interpretation, null);
    const cap = nguyetDucCapability(invalid);
    assert.strictEqual(cap.branch, null, String(invalid));
    assert.notStrictEqual(cap.status, 'branch_placed', String(invalid));
    assert.strictEqual(cap.publicFortune, false);
}
assert.strictEqual(nguyetDucCapability(undefined).reason, 'missing_view_year_branch');
assert.strictEqual(nguyetDucCapability('').reason, 'missing_view_year_branch');

// Natal and annual Nguyệt Đức are different identities with different operands: the natal star (engine, start Tị,
// birth-year branch) never equals the annual 全書 placement for the same branch (start 子): they differ by 5 places.
const posOf = (chart, name) => findStarOnChart(chart.boxes, name).map((h) => h.index);
for (let chi = 1; chi <= 12; chi++) {
    const can = (chi - 1) % 2; // a valid stem/branch parity pair
    const natal = calculateTuVi(can, chi, 10, 6, 4, -1);
    const [natalIndex] = posOf(natal, 'Nguyệt Đức');
    assert.strictEqual(VI[natalIndex - 1], forwardFrom(HAN.indexOf('巳'), chi - 1), `natal Nguyệt Đức birth ${VI[chi - 1]} starts from Tị`);
    const annual = nguyetDucBranch(VI[chi - 1]).branch;
    assert.notStrictEqual(annual, VI[natalIndex - 1], `annual and natal Nguyệt Đức differ for ${VI[chi - 1]}`);
    assert.strictEqual((VI.indexOf(VI[natalIndex - 1]) - VI.indexOf(annual) + 12) % 12, 5);
    // Natal Thiên Đức and annual Thiên Đức share the Dậu start.
    const [natalTd] = posOf(natal, 'Thiên Đức');
    assert.strictEqual(VI[natalTd - 1], thienDucBranch(VI[chi - 1]).branch, `Thiên Đức natal and annual agree for ${VI[chi - 1]}`);
}

console.log('Nguyệt Đức / Thiên Đức page-verified source fixtures passed');
