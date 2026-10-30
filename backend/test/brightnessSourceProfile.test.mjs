// Source-bound brightness evaluator (internal only; docs/engineering/D1_D6_IMPLEMENTATION_SPEC.md).
// Expected values come from the W2 column of the frozen wave-2 brightness source matrix, parsed here by this test's own
// code, and from hand-typed rows of the research handoff. Never from the module or from starStatus.json.
// Approved variants and adopted bindings below are SYNTHETIC in-memory test fixtures: nothing real is approved or adopted.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBrightnessProfiles, lookupBrightness, profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { PROPOSED_CLAUSE_BINDINGS } from '../src/knowledge/semantics/sourceBrightness/bindings.js';
import {
    MAJOR_STAR_IDS, decodeWave1Letters, describeSourceCell, evaluateSourceBoundCondition, loadSourceProfiles, resolveClauseBinding, validateSourceProfile
} from '../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';

const backend = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(backend, '..', 'docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json');
const MATRIX_SHA = '1b9a65110fb8a051978d96786902af6b6f56cfc92d1868ab56b130e89d8fca86';
const FOLD = 'INF-W2-FOLD-01';
const PINNED = PROPOSED_CLAUSE_BINDINGS[0];

const clone = (v) => structuredClone(v);
const deepFreeze = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); Object.values(v).forEach(deepFreeze); } return v; };

// ---- Oracle: the test's own parse of the frozen matrix W2 column --------------------------------------------------------
const matrixBytes = readFileSync(MATRIX_PATH);
const matrix = JSON.parse(matrixBytes.toString('utf8'));
const BRANCH_ORDER = '子丑寅卯辰巳午未申酉戌亥';
const HAN_TO_ID = {
    紫微: 'tu_vi', 天機: 'thien_co', 太陽: 'thai_duong', 武曲: 'vu_khuc', 天同: 'thien_dong', 廉貞: 'liem_trinh', 天府: 'thien_phu',
    太陰: 'thai_am', 貪狼: 'tham_lang', 巨門: 'cu_mon', 天相: 'thien_tuong', 天梁: 'thien_luong', 七殺: 'that_sat', 破軍: 'pha_quan'
};
const ORACLE_FOLDS = { 入廟: '廟', 庙: '廟', 旺地: '旺', 旺宮: '旺', 陷地: '陷', 陷宮: '陷', 和平: '平和' };
const oFold = (w) => (Object.hasOwn(ORACLE_FOLDS, w) ? ORACLE_FOLDS[w] : w);

function parseOracle() {
    const out = {};
    for (const [han, id] of Object.entries(HAN_TO_ID)) {
        const w2 = matrix.stars[han].matrices.W2.cells;
        out[id] = {};
        for (let b = 1; b <= 12; b++) {
            const raw = w2[BRANCH_ORDER[b - 1]];
            const o = { outcome: null, printedLabel: null, grade: null, folded: false, overlay: [], gapReason: null };
            if (raw === undefined) {
                Object.assign(o, { outcome: 'UNKNOWN', gapReason: 'NOT_LISTED' });
            } else {
                const toks = raw.split(';');
                const overlay = toks.includes('閑');
                const unmarked = toks.includes('(無標)');
                const grades = toks.filter((t) => t !== '閑' && t !== '(無標)');
                if (overlay) o.overlay = ['閑'];
                if (grades.some((t) => t.includes('/')) || grades.length > 1) {
                    Object.assign(o, { outcome: 'CONTESTED', gapReason: 'MULTI_LABEL' });
                } else if (grades.length === 1) {
                    o.outcome = 'DOCUMENTED';
                    o.printedLabel = grades[0];
                    o.grade = oFold(grades[0]);
                    o.folded = o.grade !== grades[0];
                } else {
                    Object.assign(o, { outcome: 'UNKNOWN', gapReason: unmarked ? 'UNMARKED_IN_SOURCE' : 'OVERLAY_ONLY' });
                }
            }
            out[id][b] = o;
        }
    }
    return out;
}
const ORACLE = parseOracle();
const STARS = Object.keys(HAN_TO_ID).map((h) => HAN_TO_ID[h]);
const BRANCHES = Array.from({ length: 12 }, (_, i) => i + 1);
const WORDS = ['廟', '旺', '得地', '平和', '陷'];

// ---- Fixtures --------------------------------------------------------------------------------------------------------
const profiles = loadSourceProfiles();
const W2 = profiles['w2-iztro-juan2'];
const rehash = (c) => { c.contentSha256 = profileContentSha256(c); return c; };
// SYNTHETIC approval in the full shape, pinned to the profile as it stands now.
const approve = (c, covers) => {
    c.approval = { status: 'approved', ref: 'synthetic-test-fixture', decisionRef: 'Q-BR-99', reviewers: ['synthetic-reviewer-a', 'synthetic-reviewer-b'], version: c.version, contentSha256: profileContentSha256(c), covers };
    return c;
};
// SYNTHETIC: an approved, adopted W2 variant; `edit` may change cells (the profile is re-hashed, approved, and the binding re-pinned).
function fixture({ edit, covers = [FOLD], source = W2, adopted = true } = {}) {
    const c = clone(source);
    if (edit) edit(c);
    rehash(c);
    approve(c, covers);
    const binding = { ...PINNED, adopted, profileContentSha256: c.contentSha256 };
    deepFreeze(c);
    return { profile: c, opts: { profiles: { [c.profileId]: c }, bindings: [binding] }, binding };
}
const base = fixture();
const evalW = (opts, starId, branch, words, negated = false, clauseSource = 'J2') =>
    evaluateSourceBoundCondition({ clauseSource, starId, branch, condition: { form: 'WORDS', words, negated } }, opts);
const evalL = (opts, starId, branch, letters, clauseSource = 'J2') =>
    evaluateSourceBoundCondition({ clauseSource, starId, branch, condition: { form: 'WAVE1_LETTERS', letters } }, opts);

// The test's own copy of the evaluation rule (spec 6.4 steps 7-12) applied to oracle cells.
function expected(star, b, S, negated) {
    const row = ORACLE[star];
    const graded = BRANCHES.filter((x) => row[x].outcome === 'DOCUMENTED').map((x) => row[x].grade);
    if (!graded.some((g) => S.has(g))) {
        const pendingOverlay = S.has('陷') && BRANCHES.some((x) => row[x].overlay.includes('閑'));
        return { result: 'UNRESOLVED', reasons: [pendingOverlay ? 'OVERLAY_PENDING_QBR01A' : 'WORD_HAS_NO_SEAT_IN_OWN_TABLE'] };
    }
    const c = row[b];
    if (c.outcome === 'CONTESTED') return { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] };
    if (c.outcome !== 'DOCUMENTED') return { result: 'UNRESOLVED', reasons: ['CELL_UNKNOWN', c.gapReason] };
    const hit = (x) => S.has(x) !== negated;
    if (c.overlay.includes('閑')) {
        const vals = [c.grade, '陷', '閑'].map(hit);
        if (!vals.every((v) => v === vals[0])) return { result: 'UNRESOLVED', reasons: ['OVERLAY_PENDING_QBR01A'] };
        return { result: vals[0] ? 'MATCH' : 'NO_MATCH', reasons: [] };
    }
    return { result: hit(c.grade) ? 'MATCH' : 'NO_MATCH', reasons: [] };
}
const slim = (r) => ({ result: r.result, reasons: r.reasons });

// ---------------------------------------------------------------------------------------------------------------------

test('T01 loadSourceProfiles: exactly the two source profiles, deep-frozen', () => {
    assert.deepEqual(Object.keys(profiles), ['w2-iztro-juan2', 'wqc-qing-ws2']);
    assert.ok(Object.isFrozen(profiles) && Object.isFrozen(W2) && Object.isFrozen(W2.cells.tu_vi['1']));
    assert.throws(() => { W2.cells.tu_vi['1'].grade = 'x'; }, TypeError);
    assert.throws(() => { profiles.extra = 1; }, TypeError);
});

test('T02 validateSourceProfile: exact rejection codes; accepts the real source profiles', () => {
    for (const p of Object.values(profiles)) assert.deepEqual(validateSourceProfile(p), { ok: true, errors: [] });
    const codes = (p) => [...new Set(validateSourceProfile(p).errors.map((e) => e.code))];
    const rt = loadBrightnessProfiles()['rt-engine-convention'];
    assert.deepEqual(codes(rt), ['PROFILE_NOT_SOURCE_TABLE']);
    const noStar = clone(W2); delete noStar.cells.pha_quan; rehash(noStar);
    assert.deepEqual(codes(noStar), ['STAR_SET_MISMATCH']);
    const ovX = clone(W2); ovX.cells.tu_vi['1'].overlay = ['X']; rehash(ovX);
    const r = validateSourceProfile(ovX);
    assert.deepEqual(r.errors.map((e) => e.code), ['OVERLAY_INVALID']);
    assert.equal(r.errors[0].path, 'cells.tu_vi.1.overlay');
    const ovS = clone(W2); ovS.cells.tu_vi['1'].overlay = '閑'; rehash(ovS);
    assert.deepEqual(codes(ovS), ['OVERLAY_INVALID']);
    const badFold = clone(W2); badFold.normalisation.gradeFolds['入廟'] = '不在詞表'; rehash(badFold);
    assert.deepEqual(codes(badFold), ['FOLD_TABLE_INVALID']);
    const stale = clone(W2); stale.cells.tu_vi['2'].grade = '陷';
    assert.deepEqual(codes(stale), ['SCHEMA_INVALID']);
});

test('T03 the full 14 x 12 matrix: describeSourceCell equals the oracle parsed from the frozen W2 column', () => {
    assert.equal(createHash('sha256').update(matrixBytes).digest('hex'), MATRIX_SHA);
    const tally = { DOCUMENTED: 0, UNKNOWN: 0, CONTESTED: 0, INFERRED: 0, overlay: 0, folded: 0 };
    const gaps = {};
    const unknownCells = [];
    for (const star of STARS) {
        for (const b of BRANCHES) {
            const d = describeSourceCell({ profileId: 'w2-iztro-juan2', starId: star, branch: b });
            const o = ORACLE[star][b];
            const pick = (x) => ({ outcome: x.outcome, printedLabel: x.printedLabel, grade: x.grade, folded: x.folded, overlay: x.overlay, gapReason: x.gapReason });
            assert.deepEqual(pick(d), pick(o), `${star}@${b}`);
            assert.equal(d.usable, false);
            tally[d.outcome]++;
            if (d.overlay.length) tally.overlay++;
            if (d.folded) tally.folded++;
            if (d.gapReason) { gaps[d.gapReason] = (gaps[d.gapReason] ?? 0) + 1; unknownCells.push(`${star}@${b}`); }
        }
    }
    assert.deepEqual(tally, { DOCUMENTED: 159, UNKNOWN: 9, CONTESTED: 0, INFERRED: 0, overlay: 15, folded: 111 });
    assert.deepEqual(gaps, { UNMARKED_IN_SOURCE: 7, OVERLAY_ONLY: 1, NOT_LISTED: 1 });
    assert.deepEqual(unknownCells.sort(), ['pha_quan@12', 'pha_quan@6', 'thien_luong@12', 'thien_luong@6', 'thien_phu@1', 'thien_phu@7', 'tu_vi@1', 'tu_vi@10', 'tu_vi@4'].sort());
    assert.equal(describeSourceCell({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 0 }), null);
    assert.equal(describeSourceCell({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: '3' }), null);
    assert.equal(describeSourceCell({ profileId: 'rt-engine-convention', starId: 'tu_vi', branch: 3 }), null);
});

test('T04 default bindings: all 840 pairs are UNRESOLVED BINDING_NOT_ADOPTED', () => {
    let n = 0;
    for (const star of STARS) for (const b of BRANCHES) for (const w of WORDS) {
        const r = evalW(undefined, star, b, [w]);
        assert.deepEqual(slim(r), { result: 'UNRESOLVED', reasons: ['BINDING_NOT_ADOPTED'] });
        n++;
    }
    assert.equal(n, 840);
});

test('T05 adopted binding on the real unapproved profile: all 840 pairs give PROFILE_NOT_APPROVED', () => {
    const opts = { profiles, bindings: [{ ...PINNED, adopted: true }] };
    for (const star of STARS) for (const b of BRANCHES) for (const w of WORDS) {
        assert.deepEqual(slim(evalW(opts, star, b, [w])), { result: 'UNRESOLVED', reasons: ['PROFILE_NOT_APPROVED'] });
    }
});

test('T06 synthetic approval: all 840 pairs and negated 廟 equal the test-owned rule applied to the oracle', () => {
    for (const star of STARS) for (const b of BRANCHES) {
        for (const w of WORDS) assert.deepEqual(slim(evalW(base.opts, star, b, [w])), expected(star, b, new Set([w]), false), `${star}@${b} ${w}`);
        assert.deepEqual(slim(evalW(base.opts, star, b, ['廟'], true)), expected(star, b, new Set(['廟']), true), `${star}@${b} not 廟`);
    }
});

// SYNTHETIC set-up as T06. Rows hand-typed from the research handoff section 4 (branch 1 = Ti).
const ROWS = [
    { star: 'pha_quan', letters: ['H'], match: [4, 10], no: [1, 2, 3, 5, 7, 8, 11], unk: [6, 12], pend: [9] },
    { star: 'pha_quan', letters: ['M'], match: [1, 7], no: [2, 3, 4, 5, 8, 9, 10, 11], unk: [6, 12] },
    { star: 'vu_khuc', letters: ['M'], match: [2, 5, 8, 11], no: [1, 3, 4, 6, 7, 9, 10, 12] },
    { star: 'vu_khuc', letters: ['H'], noseat: 'OVERLAY_PENDING_QBR01A' }, // 武曲 申 carries 閑: a 陷 referent is pending on Q-BR-01 A3
    { star: 'cu_mon', letters: ['M'], match: [3, 4, 9, 10], no: [1, 2, 5, 6, 7, 8, 11, 12] },
    { star: 'cu_mon', letters: ['V', 'Đ', 'B', 'H'], match: [1, 2, 5, 6, 7, 8, 11, 12], no: [3, 4, 9, 10] },
    { star: 'cu_mon', letters: ['V'], match: [1, 6, 7, 12], no: [2, 3, 4, 5, 8, 9, 10, 11] },
    { star: 'cu_mon', letters: ['H'], noseat: 'WORD_HAS_NO_SEAT_IN_OWN_TABLE' },
    { star: 'thien_tuong', letters: ['M'], match: [1, 2, 3, 7, 9], no: [4, 5, 6, 8, 10, 11, 12] }
];
test('T07 literal Wave 1 rows (hand-typed), every listed branch', () => {
    for (const row of ROWS) {
        const seen = new Set();
        const check = (list, want, label) => (list ?? []).forEach((b) => {
            assert.ok(!seen.has(b), `${row.star} ${row.letters} branch ${b} listed twice`);
            seen.add(b);
            const r = evalL(base.opts, row.star, b, row.letters);
            assert.deepEqual(slim(r), want, `${row.star} ${row.letters.join(',')} @${b} ${label}`);
        });
        if (row.noseat) check(BRANCHES, { result: 'UNRESOLVED', reasons: [row.noseat] }, 'noseat');
        check(row.match, { result: 'MATCH', reasons: [] }, 'match');
        check(row.no, { result: 'NO_MATCH', reasons: [] }, 'no_match');
        check(row.unk, { result: 'UNRESOLVED', reasons: ['CELL_UNKNOWN', 'UNMARKED_IN_SOURCE'] }, 'unknown');
        check(row.pend, { result: 'UNRESOLVED', reasons: ['OVERLAY_PENDING_QBR01A'] }, 'overlay pending');
        assert.equal(seen.size, 12, `${row.star} ${row.letters} covers all 12 branches`);
    }
});

test('T08 decodeWave1Letters', () => {
    const word = { M: '廟', V: '旺', 'Đ': '得地', B: '平和', H: '陷' };
    for (const [l, w] of Object.entries(word)) assert.deepEqual(decodeWave1Letters([l]), { ok: true, condition: { form: 'WORDS', words: [w], negated: false } });
    assert.deepEqual(decodeWave1Letters(['H', 'B', 'Đ', 'V']), { ok: true, condition: { form: 'WORDS', words: ['廟'], negated: true } });
    for (const bad of [[], ['M', 'V'], ['Đ', 'B', 'H'], ['H', 'H'], ['M', 'V', 'Đ', 'B', 'H'], ['X'], 'H']) {
        assert.deepEqual(decodeWave1Letters(bad), { ok: false, reason: 'UNSUPPORTED_LEAF_ENCODING' }, JSON.stringify(bad));
    }
    assert.deepEqual(slim(evalL(base.opts, 'pha_quan', 4, ['M', 'V'])), { result: 'UNRESOLVED', reasons: ['UNSUPPORTED_LEAF_ENCODING'] });
});

test('T09 word handling: 閑 is pending, foreign words are outside the vocabulary, long forms fold within the profile', () => {
    assert.deepEqual(slim(evalW(base.opts, 'pha_quan', 4, ['閑'])), { result: 'UNRESOLVED', reasons: ['WORD_PENDING_QBR01A'] });
    assert.deepEqual(slim(evalW(base.opts, 'pha_quan', 4, ['廟', '閑'])), { result: 'UNRESOLVED', reasons: ['WORD_PENDING_QBR01A'] });
    for (const w of ['落陷', 'H', 'hãm']) assert.deepEqual(slim(evalW(base.opts, 'pha_quan', 4, [w])), { result: 'UNRESOLVED', reasons: ['WORD_NOT_IN_PROFILE_VOCABULARY'] }, w);
    for (const b of BRANCHES) {
        assert.deepEqual(slim(evalW(base.opts, 'pha_quan', b, ['陷宮'])), slim(evalW(base.opts, 'pha_quan', b, ['陷'])), `陷宮 @${b}`);
        assert.deepEqual(slim(evalW(base.opts, 'pha_quan', b, ['入廟'])), slim(evalW(base.opts, 'pha_quan', b, ['廟'])), `入廟 @${b}`);
    }
});

test('T10 overlay set rule', () => {
    const r = (star, b, w, neg = false) => slim(evalW(base.opts, star, b, [w], neg));
    const pend = { result: 'UNRESOLVED', reasons: ['OVERLAY_PENDING_QBR01A'] };
    assert.deepEqual(r('that_sat', 5, '廟'), pend);
    assert.deepEqual(r('that_sat', 5, '廟', true), pend);
    assert.deepEqual(r('that_sat', 5, '旺'), { result: 'NO_MATCH', reasons: [] });
    // 七殺 has no 陷 seat of its own, but its 閑 seats (辰, 亥) could supply one under Q-BR-01 A3: pending, not no-seat.
    assert.deepEqual(r('that_sat', 5, '陷'), pend);
    assert.deepEqual(r('that_sat', 1, '陷'), pend);
    assert.deepEqual(r('vu_khuc', 9, '陷'), pend);
    assert.deepEqual(r('pha_quan', 9, '陷'), pend);
    assert.deepEqual(r('pha_quan', 9, '廟'), { result: 'NO_MATCH', reasons: [] });
    assert.deepEqual(r('pha_quan', 9, '得地'), pend);
    assert.deepEqual(r('thien_tuong', 5, '廟'), { result: 'NO_MATCH', reasons: [] });
    assert.deepEqual(r('thien_luong', 6, '廟'), { result: 'UNRESOLVED', reasons: ['CELL_UNKNOWN', 'OVERLAY_ONLY'] });
});

test('T11 a MULTI_LABEL cell is CONTESTED and never NO_MATCH', () => {
    const f = fixture({ edit: (c) => { c.cells.cu_mon['1'] = { grade: null, status: 'UNRESOLVED', reason: 'MULTI_LABEL' }; } });
    assert.equal(describeSourceCell({ profileId: 'w2-iztro-juan2', starId: 'cu_mon', branch: 1 }, f.opts).outcome, 'CONTESTED');
    assert.deepEqual(slim(evalW(f.opts, 'cu_mon', 1, ['旺'])), { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] });
    assert.deepEqual(slim(evalW(f.opts, 'cu_mon', 1, ['廟'], true)), { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] });
    // 巨門 has no 陷 seat in its own table, so the referent step (7) answers first: unresolved, still never NO_MATCH.
    const r = slim(evalW(f.opts, 'cu_mon', 1, ['陷']));
    assert.deepEqual(r, { result: 'UNRESOLVED', reasons: ['WORD_HAS_NO_SEAT_IN_OWN_TABLE'] });
    assert.notEqual(r.result, 'NO_MATCH');
});

test('T12 利 / 利益 are not equated', () => {
    assert.deepEqual(slim(evalW(base.opts, 'thien_dong', 3, ['利益'])), { result: 'UNRESOLVED', reasons: ['WORD_HAS_NO_SEAT_IN_OWN_TABLE'] });
    const f = fixture({ edit: (c) => { c.cells.thien_dong['1'] = { grade: '利益', status: 'DOCUMENTED', rawLabel: '利益' }; } });
    assert.deepEqual(slim(evalW(f.opts, 'thien_dong', 3, ['利益'])), { result: 'UNRESOLVED', reasons: ['LABEL_EQUIVALENCE_PENDING'] });
    assert.deepEqual(slim(evalW(f.opts, 'thien_dong', 1, ['利益'])), { result: 'MATCH', reasons: [] });
    assert.deepEqual(slim(evalW(f.opts, 'thien_dong', 1, ['利'])), { result: 'UNRESOLVED', reasons: ['LABEL_EQUIVALENCE_PENDING'] });
    assert.deepEqual(slim(evalW(f.opts, 'thien_dong', 3, ['利'])), { result: 'MATCH', reasons: [] });
});

// Approval-stage fixtures shared by T13, T14 and T20.
function staleFixture() {
    const c = approve(clone(W2), [FOLD]);
    c.cells.pha_quan['4'].grade = '旺'; c.cells.pha_quan['4'].rawLabel = '旺';
    rehash(c); // approval still pins the old hash
    deepFreeze(c);
    return { c, opts: { profiles: { [c.profileId]: c }, bindings: [{ ...PINNED, adopted: true, profileContentSha256: c.contentSha256 }] } };
}
function wqcFixture() {
    const src = profiles['wqc-qing-ws2'];
    // The real WQC profile has null source ids (the edition is unregistered), which a binding cannot pin; the SYNTHETIC variant
    // gets placeholder ids and keeps registered:false so the registration gate is what blocks.
    const c0 = clone(src);
    c0.source.sourceId = 'synthetic-wqc-source'; c0.source.editionId = 'synthetic-wqc-edition';
    rehash(c0);
    const c = approve(c0, src.inferences.map((i) => i.id));
    deepFreeze(c);
    const binding = { ...PINNED, clauseSource: 'J2', sourceId: c.source.sourceId, editionId: c.source.editionId, profileId: c.profileId, profileVersion: c.version, profileContentSha256: c.contentSha256, adopted: true };
    return { c, opts: { profiles: { [c.profileId]: c }, bindings: [binding] } };
}

test('T13 identity pins, source-table check and approval-stage blockers', () => {
    const r = (opts) => resolveClauseBinding('J2', opts);
    const withBinding = (patch) => ({ profiles: base.opts.profiles, bindings: [{ ...base.binding, ...patch }] });
    assert.deepEqual(r(base.opts).reasons, []);
    assert.equal(r(base.opts).status, 'BOUND');
    assert.deepEqual(r(withBinding({ profileVersion: 2 })).reasons, ['PROFILE_VERSION_MISMATCH']);
    assert.deepEqual(r(withBinding({ profileContentSha256: 'a'.repeat(64) })).reasons, ['PROFILE_HASH_MISMATCH']);
    assert.deepEqual(r(withBinding({ editionId: 'another-edition' })).reasons, ['PROFILE_MISMATCH']);
    const rtBinding = { ...PINNED, profileId: 'rt-engine-convention', adopted: true };
    assert.deepEqual(r({ bindings: [rtBinding] }).reasons, ['PROFILE_NOT_FOUND']);
    const rt = loadBrightnessProfiles()['rt-engine-convention'];
    assert.deepEqual(r({ bindings: [rtBinding], profiles: { 'rt-engine-convention': rt } }).reasons, ['PROFILE_NOT_SOURCE_TABLE']);
    assert.deepEqual(r(wqcFixture().opts).reasons, ['EDITION_NOT_REGISTERED']);
    assert.deepEqual(r(staleFixture().opts).reasons, ['APPROVAL_STALE']);
    assert.deepEqual(slim(evalW(staleFixture().opts, 'pha_quan', 4, ['廟'])), { result: 'UNRESOLVED', reasons: ['APPROVAL_STALE'] });
});

test('T14 an approval covering nothing blocks every cell (profile-wide fold gate)', () => {
    const f = fixture({ covers: [] });
    assert.deepEqual(resolveClauseBinding('J2', f.opts).reasons, ['FOLD_NOT_APPROVED']);
    let unfolded = 0;
    for (const star of STARS) for (const b of BRANCHES) {
        assert.deepEqual(slim(evalW(f.opts, star, b, ['廟'])), { result: 'UNRESOLVED', reasons: ['FOLD_NOT_APPROVED'] }, `${star}@${b}`);
        if (!ORACLE[star][b].folded) unfolded++;
    }
    assert.equal(unfolded, 168 - 111);
    assert.ok(unfolded >= 48);
});

test('T15 clause binding lookup', () => {
    for (const cs of ['T1', 'WQC', 'W1C', 'j2']) assert.deepEqual(slim(evalW(base.opts, 'pha_quan', 4, ['廟'], false, cs)), { result: 'UNRESOLVED', reasons: ['PROFILE_NOT_BOUND'] }, cs);
    for (const cs of ['', undefined, 7]) {
        const query = { clauseSource: cs, starId: 'pha_quan', branch: 4, condition: { form: 'WORDS', words: ['廟'] } };
        assert.deepEqual(slim(evaluateSourceBoundCondition(query, base.opts)), { result: 'UNRESOLVED', reasons: ['INVALID_CONDITION'] }, String(cs));
    }
    assert.deepEqual(resolveClauseBinding(7, base.opts).reasons, ['INVALID_CONDITION']);
});

test('T16 star and branch inputs', () => {
    const q = (starId, branch) => slim(evalW(base.opts, starId, branch, ['廟']));
    for (const b of [null, undefined]) assert.deepEqual(q('pha_quan', b), { result: 'UNRESOLVED', reasons: ['BRANCH_UNKNOWN'] });
    for (const b of [0, 13, 1.5, '3', NaN]) assert.deepEqual(q('pha_quan', b), { result: 'UNRESOLVED', reasons: ['INVALID_BRANCH'] }, String(b));
    for (const s of ['van_xuong', 'Tử Vi']) assert.deepEqual(q(s, 4), { result: 'UNRESOLVED', reasons: ['STAR_NOT_IN_PROFILE'] }, s);
    assert.deepEqual(q('', 4), { result: 'UNRESOLVED', reasons: ['INVALID_CONDITION'] });
});

test('T17 determinism and purity', () => {
    const query = { clauseSource: 'J2', starId: 'that_sat', branch: 5, condition: { form: 'WORDS', words: ['廟'], negated: false } };
    const before = clone(query); const profBefore = clone(base.opts.profiles);
    const a = evaluateSourceBoundCondition(query, base.opts);
    const b = evaluateSourceBoundCondition(query, base.opts);
    assert.deepEqual(a, b);
    assert.ok(Object.isFrozen(a) && Object.isFrozen(a.provenance) && Object.isFrozen(a.reasons) && Object.isFrozen(a.cell));
    assert.deepEqual(query, before);
    assert.deepEqual(base.opts.profiles, profBefore);
    assert.equal(a.provenance.schema, 'b3-source-brightness/1');
    assert.deepEqual(a.provenance.binding, { profileId: 'w2-iztro-juan2', profileVersion: 1, profileContentSha256: PINNED.profileContentSha256, decisionRef: 'OD-D1-D6', adopted: true });
    // accessor queries are refused, not executed
    let ran = false;
    const sneaky = { clauseSource: 'J2', starId: 'that_sat', condition: { form: 'WORDS', words: ['廟'] }, get branch() { ran = true; return 5; } };
    assert.deepEqual(slim(evaluateSourceBoundCondition(sneaky, base.opts)), { result: 'UNRESOLVED', reasons: ['INVALID_CONDITION'] });
    assert.equal(ran, false);
    // 840 calls in a fixed-seed shuffled order give the same results
    const calls = [];
    for (const star of STARS) for (const br of BRANCHES) for (const w of WORDS) calls.push([star, br, w]);
    const key = (c) => c.join('|');
    const ordered = new Map(calls.map((c) => [key(c), JSON.stringify(evalW(base.opts, ...[c[0], c[1], [c[2]]]))]));
    let seed = 20260101;
    const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const shuffled = [...calls];
    for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
    assert.notDeepEqual(shuffled, calls);
    for (const c of shuffled) assert.equal(JSON.stringify(evalW(base.opts, c[0], c[1], [c[2]])), ordered.get(key(c)), key(c));
});

test('T18 proposed bindings: one J2 entry, adopted:false, pinned to the real profile; malformed lists fail closed', () => {
    assert.equal(PROPOSED_CLAUSE_BINDINGS.length, 1);
    assert.equal(PROPOSED_CLAUSE_BINDINGS[0].clauseSource, 'J2');
    assert.equal(PROPOSED_CLAUSE_BINDINGS[0].adopted, false);
    assert.equal(PROPOSED_CLAUSE_BINDINGS[0].profileContentSha256, W2.contentSha256);
    assert.ok(Object.isFrozen(PROPOSED_CLAUSE_BINDINGS) && Object.isFrozen(PROPOSED_CLAUSE_BINDINGS[0]));
    const bad = [
        [{ ...PINNED, adopted: true }, { ...PINNED, adopted: true }],
        [{ ...PINNED, adopted: true, extra: 1 }],
        [{ ...PINNED, adopted: 'yes' }],
        'J2',
        [{ ...PINNED, profileVersion: 0 }],
        [{ ...PINNED, profileContentSha256: 'xyz' }]
    ];
    for (const bindings of bad) assert.deepEqual(slim(evalW({ profiles, bindings }, 'pha_quan', 4, ['廟'])), { result: 'UNRESOLVED', reasons: ['BINDING_INVALID'] });
});

test('T19 fail closed: unresolved and contested never become MATCH or NO_MATCH, and the reverse', () => {
    let bothSides = 0;
    for (const star of STARS) for (const b of BRANCHES) for (const w of WORDS) for (const neg of [false, true]) {
        const exp = expected(star, b, new Set([w]), neg);
        const got = evalW(base.opts, star, b, [w], neg);
        const expDecided = exp.result === 'MATCH' || exp.result === 'NO_MATCH';
        const gotDecided = got.result === 'MATCH' || got.result === 'NO_MATCH';
        assert.equal(gotDecided, expDecided, `${star}@${b} ${w} ${neg}`);
        if (!expDecided) { assert.ok(got.result === 'UNRESOLVED' || got.result === 'CONTESTED'); assert.ok(got.reasons.length > 0); } else assert.deepEqual(got.reasons, []);
        bothSides++;
    }
    assert.equal(bothSides, 1680);
});

test('T20 layer agreement: binding resolver and lookupBrightness report the same approval blockers', () => {
    const folded = STARS.flatMap((s) => BRANCHES.filter((b) => ORACLE[s][b].folded).map((b) => [s, b]))[0];
    const approvalStage = new Set(['PROFILE_NOT_APPROVED', 'APPROVAL_STALE', 'EDITION_NOT_REGISTERED', 'FOLD_NOT_APPROVED']);
    const cases = [
        ['stale', staleFixture()],
        ['wqc unregistered', wqcFixture()],
        ['covers none', fixture({ covers: [] })],
        ['unapproved', { c: W2, opts: { profiles, bindings: [{ ...PINNED, adopted: true }] } }]
    ];
    let compared = 0;
    for (const [name, f] of cases) {
        const p = f.profile ?? f.c;
        for (const [star, b] of [['pha_quan', 4], folded]) {
            const lookup = lookupBrightness({ profileId: p.profileId, starId: star, branch: b }, { profiles: f.opts.profiles });
            if (lookup.status !== 'UNRESOLVED' || !lookup.reasons.every((x) => approvalStage.has(x))) continue;
            assert.deepEqual(resolveClauseBinding('J2', f.opts).reasons, lookup.reasons, `${name} ${star}@${b}`);
            compared++;
        }
    }
    assert.ok(compared >= 5, `compared ${compared}`);
});

// ---- Hand-typed multi-word cases (no algorithm replication). Branch 1 = Tí; rows read off the frozen W2 column. ----------
const U = (reason) => ({ result: 'UNRESOLVED', reasons: [reason] });
const MATCH = { result: 'MATCH', reasons: [] };
const NO = { result: 'NO_MATCH', reasons: [] };
test('T21 multi-word conditions: a seatless word is unknown, never false', () => {
    const w = (star, b, words, neg = false) => slim(evalW(base.opts, star, b, words, neg));
    // 武曲: 子 旺地, 丑 入廟, 寅 得地; seats 旺 廟 得地 利益 平和; no 陷 seat but a 閑 seat (申); no 利 seat.
    assert.deepEqual(w('vu_khuc', 1, ['廟', '陷']), U('OVERLAY_PENDING_QBR01A'));
    assert.deepEqual(w('vu_khuc', 1, ['廟', '陷'], true), U('OVERLAY_PENDING_QBR01A'));
    assert.deepEqual(w('vu_khuc', 2, ['廟', '陷']), MATCH);
    assert.deepEqual(w('vu_khuc', 2, ['廟', '陷'], true), NO);
    assert.deepEqual(w('vu_khuc', 1, ['利', '廟']), U('WORD_HAS_NO_SEAT_IN_OWN_TABLE'));
    assert.deepEqual(w('vu_khuc', 2, ['利', '廟']), MATCH);
    assert.deepEqual(w('vu_khuc', 1, ['旺', '廟']), MATCH);
    assert.deepEqual(w('vu_khuc', 3, ['旺', '廟']), NO);
    assert.deepEqual(w('vu_khuc', 3, ['旺', '廟'], true), MATCH);
    // 七殺: 子 旺地, 寅 入廟; 閑 seats at 辰 and 亥; no 陷 seat.
    assert.deepEqual(w('that_sat', 3, ['旺', '陷']), U('OVERLAY_PENDING_QBR01A'));
    assert.deepEqual(w('that_sat', 1, ['旺', '陷']), MATCH);
    // 巨門: no 閑 seat, no 陷 seat. 寅 入廟, 子 旺地.
    assert.deepEqual(w('cu_mon', 1, ['廟', '陷']), U('WORD_HAS_NO_SEAT_IN_OWN_TABLE'));
    assert.deepEqual(w('cu_mon', 1, ['廟', '陷'], true), U('WORD_HAS_NO_SEAT_IN_OWN_TABLE'));
    assert.deepEqual(w('cu_mon', 3, ['廟', '陷']), MATCH);
    assert.deepEqual(w('cu_mon', 3, ['廟', '陷'], true), NO);
    // word order does not change the answer
    assert.deepEqual(w('cu_mon', 1, ['陷', '廟']), w('cu_mon', 1, ['廟', '陷']));
    assert.deepEqual(w('vu_khuc', 1, ['陷', '利', '廟']), w('vu_khuc', 1, ['廟', '利', '陷']));
});

test('T22 multi-word conditions on an overlay cell (破軍 申: 得地;閑)', () => {
    const w = (words, neg = false) => slim(evalW(base.opts, 'pha_quan', 9, words, neg));
    assert.deepEqual(w(['得地', '旺']), U('OVERLAY_PENDING_QBR01A'));
    assert.deepEqual(w(['廟', '旺']), NO);
    assert.deepEqual(w(['廟', '旺'], true), MATCH);
    assert.deepEqual(w(['廟', '陷']), U('OVERLAY_PENDING_QBR01A'));
    assert.deepEqual(w(['廟', '陷'], true), U('OVERLAY_PENDING_QBR01A'));
    // a plain cell (破軍 寅: 得地) decides normally
    assert.deepEqual(slim(evalW(base.opts, 'pha_quan', 3, ['得地', '旺'])), MATCH);
    assert.deepEqual(slim(evalW(base.opts, 'pha_quan', 3, ['廟', '旺'])), NO);
});

test('T23 multi-word on a contested cell, and a contested cell that holds the only seat of a word', () => {
    const f = fixture({ edit: (c) => { c.cells.cu_mon['1'] = { grade: null, status: 'UNRESOLVED', reason: 'MULTI_LABEL' }; } });
    // 巨門 子 is contested; 旺 and 廟 both have other seats.
    assert.deepEqual(slim(evalW(f.opts, 'cu_mon', 1, ['旺', '廟'])), { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] });
    assert.deepEqual(slim(evalW(f.opts, 'cu_mon', 1, ['旺', '廟'], true)), { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] });
    // 巨門 has no 陷 seat: that word is also unknown; the contested answer wins whatever the word order.
    assert.deepEqual(slim(evalW(f.opts, 'cu_mon', 1, ['旺', '陷'])), { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] });
    assert.deepEqual(slim(evalW(f.opts, 'cu_mon', 1, ['陷', '旺'])), { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] });
    // 天同's only 陷 seat is 午; contest it: the word then has no seat (a contested cell is not a graded seat).
    const g = fixture({ edit: (c) => { c.cells.thien_dong['7'] = { grade: null, status: 'UNRESOLVED', reason: 'MULTI_LABEL' }; } });
    assert.deepEqual(slim(evalW(g.opts, 'thien_dong', 7, ['陷'])), U('WORD_HAS_NO_SEAT_IN_OWN_TABLE'));
    assert.deepEqual(slim(evalW(g.opts, 'thien_dong', 1, ['陷'])), U('WORD_HAS_NO_SEAT_IN_OWN_TABLE'));
});

test('T24 an INFERRED cell needs its inference approved (INFERENCE_NOT_APPROVED)', () => {
    const edit = (c) => {
        c.inferences.push({ id: 'INF-TEST-01', kind: 'SYNTHETIC', statement: 'synthetic test inference' });
        c.cells.vu_khuc['1'] = { grade: '旺', status: 'INFERRED', inferenceIds: ['INF-TEST-01'] };
    };
    const unapproved = fixture({ edit });
    assert.equal(describeSourceCell({ profileId: 'w2-iztro-juan2', starId: 'vu_khuc', branch: 1 }, unapproved.opts).outcome, 'INFERRED');
    assert.deepEqual(slim(evalW(unapproved.opts, 'vu_khuc', 1, ['旺'])), U('INFERENCE_NOT_APPROVED'));
    assert.deepEqual(slim(evalW(unapproved.opts, 'vu_khuc', 1, ['廟'])), U('INFERENCE_NOT_APPROVED'));
    // other cells of the same row are unaffected
    assert.deepEqual(slim(evalW(unapproved.opts, 'vu_khuc', 2, ['廟'])), MATCH);
    const approved = fixture({ edit, covers: [FOLD, 'INF-TEST-01'] });
    assert.deepEqual(slim(evalW(approved.opts, 'vu_khuc', 1, ['旺'])), MATCH);
    assert.deepEqual(slim(evalW(approved.opts, 'vu_khuc', 1, ['廟'])), NO);
});
