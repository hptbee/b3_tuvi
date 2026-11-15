// Tests for the research-only D-1/D-6 brightness decision validator. Read-only: nothing is written to the repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    CLASSES, FILES, MAX_HAN_RUN, VOCAB, checkErrata, checkGit, checkLocators, checkNoImplicitProfile, checkNoTanBienText, checkP2Rebuild, checkPins, classify,
    findShingleHits, json, longestHanRun, recompute, text, validateMatrix, validateP2, validateWitnesses,
} from './validate.mjs';

const matrix = json(FILES.matrix), p2 = json(FILES.p2), witnesses = json(FILES.witnesses);
const re = recompute();
const clone = (x) => structuredClone(x);
const cell = (m, id) => m.cells.find((c) => c.cellId === id);
const ABBR = {LABEL_AGREEMENT: 'L', POLARITY_AGREEMENT_LABEL_DIFFERS: 'P', VARIANT: 'V', HARD_CONFLICT: 'H', INSUFFICIENT_EVIDENCE: 'I'};
const row = (m, star) => m.cells.filter((c) => c.star === star).map((c) => ABBR[c.classification]).join('');

test('input pins: W2/WQC/T1 table file and content sha256 recompute; W2 is the D-1 profile pin', async () => {
    const r = await checkPins(matrix);
    assert.deepEqual(r.tables, ['rt-engine-convention', 'w2-iztro-juan2', 'wqc-qing-ws2']);
    assert.equal(matrix.tableContentSha256['w2-iztro-juan2'], 'f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555');
    const stale = clone(matrix); stale.inputs[0].sha256Lf = '0'.repeat(64);
    await assert.rejects(() => checkPins(stale), /INPUT_PIN_STALE/);
});

test('matrix: every status re-derives from committed files and the classification counts reproduce', () => {
    const r = validateMatrix(matrix, re);
    assert.deepEqual(r.classification, {LABEL_AGREEMENT: 50, POLARITY_AGREEMENT_LABEL_DIFFERS: 39, VARIANT: 60, HARD_CONFLICT: 17, INSUFFICIENT_EVIDENCE: 2});
    assert.equal(r.cellsWithAnyHardPair, 19);
    assert.deepEqual(r.hardVsTB, {'TB~IZ3': 12, 'TB~J2': 17, 'TB~W1C': 13, 'TB~W1V': 10, 'TB~WQC': 16});
    assert.equal(r.documentedOverlay, 12);
});

test('representative stars: classification across all 12 branches (Tí … Hợi)', () => {
    assert.equal(row(matrix, 'tu_vi'), 'LPVVPPLPPVPV');
    assert.equal(row(matrix, 'thien_co'), 'PHHPVVPHPVVV');
    assert.equal(row(matrix, 'thai_am'), 'PPHLLLVVVVVL');
    assert.equal(row(matrix, 'tham_lang'), 'HVVIPLHLVVPL');
    assert.equal(row(matrix, 'cu_mon'), 'LIPLVHLVPLVP');
    assert.equal(row(matrix, 'that_sat'), 'PPLHHVPPLHHV');
    assert.equal(row(matrix, 'pha_quan'), 'LLHLPVLLHLPV');
    // And from the recomputed statuses alone, not from the committed classification field.
    for (const star of ['tu_vi', 'that_sat']) {
        const fromRe = matrix.cells.filter((c) => c.star === star).map((c) => {
            const w = Object.fromEntries(Object.entries(re[c.cellId]).filter(([k]) => k !== 'IZT').map(([k, v]) => [k, {explicit: v.explicit, status: v.readings.length === 1 ? v.readings[0] : null}]));
            return ABBR[classify(w).classification];
        }).join('');
        assert.equal(fromRe, row(matrix, star));
    }
});

test('each witness keeps its own labels: Miếu/Vượng and 廟/旺 are never merged, including TB against the Chinese label', () => {
    assert.equal(cell(matrix, 'tu_vi:Dần').classification, 'VARIANT', 'W1C 廟 against WQC 旺 is a variant, not agreement');
    assert.equal(cell(matrix, 'thien_luong:Sửu').classification, 'VARIANT', 'J2 入廟 against WQC/W1C/IZ3 旺');
    // A TB grade word of another rung is never label agreement, even when every Chinese witness agrees.
    for (const tb of ['Vượng địa', 'Đắc địa']) {
        const k = classify({TB: {explicit: true, status: tb}, WQC: {explicit: true, status: '庙'}, J2: {explicit: true, status: '入廟'}}).classification;
        assert.notEqual(k, 'LABEL_AGREEMENT', tb + ' against 廟');
        assert.equal(k, 'POLARITY_AGREEMENT_LABEL_DIFFERS');
    }
    assert.equal(classify({TB: {explicit: true, status: 'Miếu địa'}, WQC: {explicit: true, status: '旺'}, J2: {explicit: true, status: '旺地'}}).classification, 'POLARITY_AGREEMENT_LABEL_DIFFERS');
    assert.equal(cell(matrix, 'tu_vi:Sửu').classification, 'POLARITY_AGREEMENT_LABEL_DIFFERS', 'TB Đắc địa against 廟');
    assert.equal(cell(matrix, 'tu_vi:Sửu').classificationReason, 'TB_WORD_得_VS_CHINESE_廟');
    // No cell called LABEL_AGREEMENT has a TB word other than the Chinese label.
    const TBW = {'Miếu địa': '廟', 'Vượng địa': '旺', 'Đắc địa': '得', 'Bình hòa': '平', 'Hãm địa': '陷'};
    for (const c of matrix.cells.filter((x) => x.classification === 'LABEL_AGREEMENT')) assert.deepEqual(c.chineseLabelKeys, [TBW[c.witnesses.TB.status]], c.cellId);
    assert.deepEqual(Object.keys(matrix.counts.classification), CLASSES);
});

test('classification rule: hard pairs, single-witness conflicts, inferred and uncertain cells', () => {
    assert.equal(classify({TB: {explicit: true, status: 'Hãm địa'}, WQC: {explicit: true, status: '旺'}, J2: {explicit: true, status: '旺地'}}).classification, 'HARD_CONFLICT');
    assert.equal(classify({TB: {explicit: true, status: 'Hãm địa'}, W1C: {explicit: true, status: '得地'}, WQC: {explicit: true, status: '利益'}}).classification, 'INSUFFICIENT_EVIDENCE');
    assert.equal(classify({TB: {explicit: true, status: 'Hãm địa'}, WQC: {explicit: true, status: '不得地'}}).classification, 'VARIANT', '不得地 never makes a hard conflict');
    assert.equal(classify({TB: {explicit: true, status: 'Hãm địa'}, WQC: {explicit: false, inferred: 'INF-WQC-01', status: '旺'}}).classification, 'INSUFFICIENT_EVIDENCE');
    assert.equal(classify({TB: {explicit: true, status: 'Miếu địa'}, J2: {explicit: true, status: '入廟'}, WQC: {explicit: true, status: '庙'}}).classification, 'LABEL_AGREEMENT');
    assert.deepEqual(cell(matrix, 'thai_am:Dần').hardKinds, ['EDITION', 'SCHOOL']);
    assert.deepEqual(cell(matrix, 'pha_quan:Dần').hardKinds, ['EDITION', 'INTRA_MING', 'SCHOOL']);
    assert.equal(cell(matrix, 'tham_lang:Mão').classificationReason, 'HARD_PAIR_RESTS_ON_SINGLE_WITNESS:W1C');
    assert.equal(cell(matrix, 'cu_mon:Sửu').classificationReason, 'HARD_PAIR_RESTS_ON_SINGLE_WITNESS:W1V');
});

test('tampering with a status, an inferred flag or a count is caught', () => {
    const a = clone(matrix); cell(a, 'that_sat:Tuất').witnesses.J2.status = '陷地';
    assert.throws(() => validateMatrix(a, re), /STATUS that_sat:Tuất J2/);
    const b = clone(matrix); cell(b, 'thai_am:Dần').witnesses.WQC.explicit = true;
    assert.throws(() => validateMatrix(b, re), /EXPLICIT thai_am:Dần WQC/);
    const c = clone(matrix); c.counts.classification.HARD_CONFLICT = 19;
    assert.throws(() => validateMatrix(c, re), /COUNT HARD_CONFLICT/);
    const d = clone(matrix); cell(d, 'thien_co:Sửu').classification = 'VARIANT';
    assert.throws(() => validateMatrix(d, re), /CLASS thien_co:Sửu/);
    const e = clone(matrix); e.status.decision = 'ADOPTED';
    assert.throws(() => validateMatrix(e, re), /STATUS_PROMOTED/);
});

test('errata reproduce: contract line 84 閑 count, and 18 vs 17 hard from the 不得地 class', () => {
    const r = checkErrata(matrix);
    assert.equal(r.contractLine84Says, 13);
    assert.equal(r.documentedOverlay, 12);
    assert.equal(r.overlayTotal, 15);
    assert.deepEqual([r.d1OptionsHard, r.frozenRuleHard, r.extra], [18, 17, ['thai_am:Mùi']]);
});

test('no profile is applied implicitly: the committed hook refuses palace targets and D-1 is not a P2 key', async () => {
    const r = await checkNoImplicitProfile();
    assert.equal(r.palaceGuard, 'PALACE_BRIGHTNESS_NOT_DECIDED');
    assert.equal(r.thaiDuongGuard, 'DN_GRADE_OPEN');
    assert.equal(r.runtimeBase, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
});

test('git: runtime, adoption and planning paths must be unchanged and the change additive', () => {
    const fake = (lines, untracked = '') => ({base: 'b'.repeat(40), via: 'test', run: (args) => (args[0] === 'diff' ? lines : untracked)});
    const dir = 'docs/knowledge/research/d1-d6-brightness-decision';
    assert.equal(checkGit(fake(`A\t${dir}/README.md\nM\tdocs/engineering/meta/DOCUMENTATION_INVENTORY.json\n`)).changed, 2);
    assert.throws(() => checkGit(fake('M\tbackend/src/knowledge/semantics/domainContracts/adoptionPins.json\n')), /GUARDED_PATH_CHANGED/);
    assert.throws(() => checkGit(fake('M\tdocs/planning/adoption/M3-D1-D6.ai-delegated.json\n')), /GUARDED_PATH_CHANGED/);
    assert.throws(() => checkGit(fake('', 'backend/src/data/brightness-profiles/t1.v1.json\0')), /GUARDED_PATH_CHANGED/);
    assert.throws(() => checkGit(fake('M\tdocs/knowledge/research/chinhtinh-d1/README.md\n')), /NOT_ADDITIVE/);
    assert.throws(() => checkGit(fake(`M\t${dir}/README.md\n`)), /NOT_ADDITIVE/);
    assert.match(checkGit({base: null, note: 'skipped'}).skipped, /skipped/);
    const live = checkGit();
    assert.ok(live.skipped || live.base);
});

test('P2: 27 BLOCKED_D1 cells, none released, none sufficient by brightness alone', () => {
    const r = validateP2(p2);
    assert.equal(r.cells, 27);
    assert.deepEqual(r.classCounts.W2_FOLD, {1: 19, 2: 7, 3: 1, 4: 0, 5: 0});
    assert.equal(r.fullyDecidedW2Fold, 10);
    // the decided P2 rule (OD-D1D6-P2-01 + clarification OD-D1D6-P2-01a, strict 閑)
    assert.deepEqual(r.classCounts.W2_FOLD_P2, {1: 21, 2: 5, 3: 1, 4: 0, 5: 0});
    assert.equal(r.fullyDecidedP2, 7);
    assert.ok(r.idleSeatsHeld > 0);
    assert.deepEqual(r.withheld, ['quan_loc:thai_am']);
    const a = clone(p2); a.cells[0].profileAloneSufficient = true;
    assert.throws(() => validateP2(a), /ALONE/);
    const b = clone(p2); b.cells[3].release.countedAsReleased = true;
    assert.throws(() => validateP2(b), /RELEASED/);
    const c = clone(p2); c.cells[1].clauses[0].length += 1;
    assert.throws(() => validateP2(c), /J2_CLAUSE/);
    const f = clone(p2); f.cells[1].entryText = 'x';
    assert.throws(() => validateP2(f), /ENTRY_TEXT_QUOTED/);
    assert.equal(r.reversalCells, 11);
    assert.deepEqual(r.reversalSeats.sort(), ['cu_mon:Tị', 'thai_am:Dần', 'tham_lang:Ngọ', 'tham_lang:Tí']);
    const d = clone(p2); d.cells.pop();
    assert.throws(() => validateP2(d), /P2_CELL_SET/);
    const e = clone(p2); e.unlockedByBrightnessAlone = ['dien_trach:cu_mon'];
    assert.throws(() => validateP2(e), /UNLOCKED_ALONE/);
    // a decided-rule leaf answered at a 閑 seat (貪狼 寅, 和平 + 閑) is caught
    const g = clone(p2); const tl = g.cells.find((x) => x.cell === 'dien_trach:tham_lang').clauses[1];
    tl.byBranch['Dần'].W2_FOLD_P2 = 'NO_MATCH';
    assert.throws(() => validateP2(g), /IDLE_SEAT_DECIDED/);
});

test('P2 layer re-derives: build-p2.mjs rebuilds the four outputs byte-identically from committed files', async () => {
    const r = await checkP2Rebuild();
    assert.deepEqual(r.classCountsW2Fold, {1: 19, 2: 7, 3: 1, 4: 0, 5: 0});
    assert.equal(r.fullyDecided, 10);
    assert.equal(r.reversalCells['W2_FOLD~T1'], 11);
    assert.equal(r.charts, 3456);
});

test('quoting: Toàn Thư clauses in the P2 files are short; Toàn Thư locators carry the cited status', () => {
    for (const f of [FILES.p2, FILES.witnesses, FILES.notes, 'docs/knowledge/research/d1-d6-brightness-decision/P2_IMPACT.md']) assert.ok(longestHanRun(text(f)) <= MAX_HAN_RUN, f);
    assert.equal(longestHanRun('巨門陷地傷克棄祖過房，太陽同少和'), 16);
    assert.ok(checkLocators(matrix).locatorLinesChecked > 700);
    const bad = clone(matrix); cell(bad, 'that_sat:Tuất').witnesses.J2.locator = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:351';
    assert.throws(() => checkLocators(bad), /LOCATOR_CONTENT that_sat:Tuất J2/);
});

test('Fable escalations are kept with their provenance and stay advisory', () => {
    const fx = json(FILES.fable);
    assert.equal(fx.calls.length, 3);
    assert.equal(fx.provenance.model, 'claude-fable-5-2');
    assert.equal(fx.provenance.apiRequestId, null);
    const ids = fx.calls.flatMap((c) => (c.output.reviews ?? c.output.items).map((x) => x.id));
    assert.deepEqual(ids, ['FX-1', 'FX-2', 'FX-3', 'FX-4', 'FX-5', 'FX-6']);
    for (const c of fx.calls) { assert.equal(c.output.advisoryOnly, true); assert.equal(c.output.model, 'claude-fable-5-2'); assert.equal(c.output.thinkingEffort, 'low'); }
});

test('chart witnesses recast with the real engine; W2_FOLD and T1 results recompute', async () => {
    const r = await validateWitnesses(witnesses, p2);
    assert.ok(r.witnessSeatsChecked > 400);
    assert.ok(r.resultsRecomputed > 300);
    const bad = clone(witnesses);
    bad.cells.find((c) => c.cell === 'dien_trach:cu_mon').clauses[0].perProfile.W2_FOLD.positive.displayedT1 = 'M';
    await assert.rejects(() => validateWitnesses(bad, p2), /WITNESS_RECAST/);
    const flip = clone(witnesses);
    const w = flip.cells.find((c) => c.cell === 'dien_trach:tham_lang').clauses[1].perProfile.T1;
    [w.positive, w.negative] = [w.negative, w.positive];
    await assert.rejects(() => validateWitnesses(flip, p2), /WITNESS_T1/);
    // a decided-rule witness that answers a 閑 seat from its printed grade is caught
    const idle = clone(witnesses);
    const u = idle.cells.flatMap((c) => c.clauses.flatMap((cl) => cl.uncertain)).find((x) => x.results.W2_FOLD_P2 === 'UNRESOLVED(OVERLAY_PENDING_QBR01A)' && /^(NO_)?MATCH$/.test(x.results.W2_FOLD));
    assert.ok(u, 'a 閑 seat the Mệnh R12 reading decides');
    u.results.W2_FOLD_P2 = u.results.W2_FOLD;
    await assert.rejects(() => validateWitnesses(idle, p2), /UNCERTAIN_W2_P2/);
});

test('Tân Biên text check: shared 6-word shingles are found; vocabulary-only shingles are ignored; skips without the private file', () => {
    const priv = 'một hai ba bốn năm sáu bảy tám. Tí Sửu Dần Mão Thìn Tị Ngọ';
    const r = findShingleHits(priv, {'x.md': 'xx một hai ba bốn năm sáu yy', 'y.md': 'Tí Sửu Dần Mão Thìn Tị Ngọ'});
    assert.deepEqual(r.hits, ['x.md: một hai ba bốn năm sáu']);
    assert.equal(r.vocabOnly, 2);
    assert.ok(VOCAB.has('hãm') && !VOCAB.has('một'));
    const skip = checkNoTanBienText('Z:/no/such/tanbien.txt');
    assert.match(skip.skipped, /not available/);
    const live = checkNoTanBienText(process.env.TANBIEN_TXT, matrix);
    if (live.skipped) assert.match(live.skipped, /TANBIEN_TXT/);
    else { assert.equal(live.shingleHits, 0); assert.equal(live.tbLinesChecked, 168); }
});
