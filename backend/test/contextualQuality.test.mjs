// Contextual quality diagnostics (deterministic linter). Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §5.
// Every detector has a positive and a negative SYNTHETIC fixture; the editorial strings are test inputs, not wording.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintContextualProfile, normalizeForComparison, textSimilarity } from '../src/knowledge/semantics/contextualQuality.js';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const PROFILE_FILE = JSON.parse(readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-contextual-stars.v1.json'), 'utf8'));
const clone = (v) => JSON.parse(JSON.stringify(v));
const LOC = { file: 'docs/knowledge/example.txt', entry: 'section', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' };
const NOT = { status: 'NOT_STATED' };
const quals = (over = {}) => ({ brightness: NOT, tu_hoa: NOT, birth_stem: NOT, coHost: NOT, malefic: NOT, ...over });
const present = (target, starId) => ({ op: 'star_present', target, starId });
function entry(star, palace, nn, over = {}) {
    return {
        entryId: `CSI-v1-${star}-${palace}-${String(nn).padStart(2, '0')}`, starId: star, palaceRole: palace, scope: `SCOPE_${nn}`, valence: 'NEUTRAL',
        locators: [clone(LOC)], sourceEdition: { sourceId: 'synthetic-source', editionId: 'synthetic-edition' }, sourceProfile: 'synthetic-profile', schoolProfile: 'vn-tam-hop-default',
        confidence: 'MEDIUM', boardVerdict: 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', sensitivity: { level: 'LOW', codes: ['SYNTHETIC_ONLY'] },
        condition: present(palace, star), exclusion: null, qualifiers: quals(), mutualExclusionGroup: null, precedence: null, disputes: [], editorialRef: null,
        unresolvedBehaviour: 'FAIL_CLOSED', rollback: 'Set enabled to false or delete the entry.', enabled: false, ...over
    };
}
const profileOf = (entries) => ({ ...clone(PROFILE_FILE), entries });
const lint = (entries, options) => {
    const r = lintContextualProfile(profileOf(entries), options);
    assert.equal(r.ok, true, r.errors.join('; '));
    return r;
};
const codes = (r) => r.findings.map((f) => f.code);
const has = (r, code, ids) => r.findings.some((f) => f.code === code && (!ids || JSON.stringify(f.entryIds) === JSON.stringify([...ids].sort())));

test('clean profile: no finding', () => {
    const r = lint([entry('tu_vi', 'menh', 1, { editorialRef: 'ED-1' }), entry('tu_vi', 'tai_bach', 1, { editorialRef: 'ED-2' })],
        { editorial: { 'ED-1': 'Sao này thủ cung Mệnh, sách mô tả người có khí chất điềm tĩnh.', 'ED-2': 'Ở cung Tài Bạch, sách nói về cách xoay xở công việc theo nhịp riêng.' } });
    assert.deepEqual(r.findings, []);
    assert.deepEqual(r.counts, {});
});

test('GENERIC_REPETITION: identical or near-identical text for one star across palaces; different text or different stars pass', () => {
    const same = 'Người có sao này thường được mô tả là điềm tĩnh, chừng mực và có trách nhiệm trong việc mình làm.';
    let r = lint([entry('tu_vi', 'menh', 1, { editorialRef: 'A' }), entry('tu_vi', 'tai_bach', 1, { editorialRef: 'B' })], { editorial: { A: `Cung Mệnh: ${same}`, B: `Cung Tài Bạch: ${same}` } });
    assert.ok(has(r, 'GENERIC_REPETITION', ['CSI-v1-tu_vi-menh-01', 'CSI-v1-tu_vi-tai_bach-01']));
    assert.equal(r.findings.find((f) => f.code === 'GENERIC_REPETITION').detail.kind, 'IDENTICAL', 'palace names are not a difference');
    r = lint([entry('tu_vi', 'menh', 1, { editorialRef: 'A' }), entry('tu_vi', 'quan_loc', 1, { editorialRef: 'B' })], { editorial: { A: same, B: `${same} Điều này tùy hoàn cảnh.` } });
    assert.equal(r.findings.find((f) => f.code === 'GENERIC_REPETITION')?.detail.kind, 'NEAR_IDENTICAL');
    // Negative: distinct text, or the same text for different stars, or the same palace.
    r = lint([entry('tu_vi', 'menh', 1, { editorialRef: 'A' }), entry('tu_vi', 'tai_bach', 1, { editorialRef: 'B' })], { editorial: { A: same, B: 'Sách bàn về cách giữ của và tính toán chi tiêu một cách thận trọng.' } });
    assert.ok(!codes(r).includes('GENERIC_REPETITION'));
    r = lint([entry('tu_vi', 'menh', 1, { editorialRef: 'A' }), entry('thien_phu', 'menh', 1, { editorialRef: 'B' })], { editorial: { A: same, B: same } });
    assert.ok(!codes(r).includes('GENERIC_REPETITION'));
    assert.equal(textSimilarity(normalizeForComparison('a b c d'), normalizeForComparison('a b c d')), 1);
    assert.ok(textSimilarity('một hai ba bốn năm', 'sáu bảy tám chín mười') < 0.1);
});

test('FAVOURABLE_IGNORES_MALEFIC: a favourable entry whose sources name a malefic, without a malefic exclusion', () => {
    const stated = { malefic: { status: 'DISPUTED', evidence: [0] } };
    let r = lint([entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', qualifiers: quals(stated) })]);
    assert.ok(has(r, 'FAVOURABLE_IGNORES_MALEFIC', ['CSI-v1-tu_vi-menh-01']));
    // Exclusion present but naming no malefic star (Thien Khoi is not one).
    r = lint([entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', exclusion: present('menh', 'thien_khoi'), qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) })]);
    assert.ok(has(r, 'FAVOURABLE_IGNORES_MALEFIC'));
    // The catalog can state it even when the entry says NOT_STATED.
    r = lint([entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE' })], { qualifierCatalog: [{ starId: 'tu_vi', palaceRole: 'menh', qualifier: 'malefic', status: 'SOURCE_STATED' }] });
    assert.ok(has(r, 'FAVOURABLE_IGNORES_MALEFIC'));
    // Negatives: a malefic exclusion; not favourable; sources name none.
    r = lint([entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', exclusion: { op: 'or', items: [present('menh', 'kinh_duong'), present('menh', 'dia_kiep')] }, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) })]);
    assert.ok(!codes(r).includes('FAVOURABLE_IGNORES_MALEFIC'));
    r = lint([entry('tu_vi', 'menh', 1, { valence: 'UNFAVOURABLE', qualifiers: quals(stated) })]);
    assert.ok(!codes(r).includes('FAVOURABLE_IGNORES_MALEFIC'));
    r = lint([entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE' })]);
    assert.ok(!codes(r).includes('FAVOURABLE_IGNORES_MALEFIC'));
});

test('BRIGHTNESS_ONLY_CONDITION: brightness is the only determinant besides the star anchor', () => {
    const blocked = quals({ brightness: { status: 'BLOCKED', evidence: [0] } });
    const b = { op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['M', 'V'] };
    let r = lint([entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), b] }, qualifiers: blocked })]);
    assert.ok(has(r, 'BRIGHTNESS_ONLY_CONDITION'));
    r = lint([entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'unresolved', operand: 'brightness' }] }, qualifiers: blocked })]);
    assert.ok(has(r, 'BRIGHTNESS_ONLY_CONDITION'), 'the placeholder counts too');
    // Negatives: another determinant (branch); no brightness at all.
    r = lint([entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), b, { op: 'branch', target: 'menh', branchIds: [7] }] }, qualifiers: blocked })]);
    assert.ok(!codes(r).includes('BRIGHTNESS_ONLY_CONDITION'));
    r = lint([entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'branch', target: 'menh', branchIds: [7] }] } })]);
    assert.ok(!codes(r).includes('BRIGHTNESS_ONLY_CONDITION'));
});

test('MISSING_TU_HOA_QUALIFIER: the catalog states Tu Hoa for the star x palace, the entry does not', () => {
    const catalog = [{ starId: 'tu_vi', palaceRole: 'menh', qualifier: 'tu_hoa', status: 'SOURCE_STATED' }, { starId: 'tu_vi', palaceRole: 'menh', qualifier: 'coHost', status: 'SOURCE_STATED' }];
    let r = lint([entry('tu_vi', 'menh', 1)], { qualifierCatalog: catalog });
    assert.ok(has(r, 'MISSING_TU_HOA_QUALIFIER'));
    assert.ok(has(r, 'MISSING_QUALIFIER'), 'other qualifiers are reported under the generic code');
    // Negatives: the entry encodes it; the catalog does not state it; another palace.
    r = lint([entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'hoa_khoa' }] }, qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] } }) })], { qualifierCatalog: catalog.slice(0, 1) });
    assert.ok(!codes(r).includes('MISSING_TU_HOA_QUALIFIER'));
    r = lint([entry('tu_vi', 'menh', 1)], { qualifierCatalog: [{ starId: 'tu_vi', palaceRole: 'menh', qualifier: 'tu_hoa', status: 'NOT_STATED' }] });
    assert.ok(!codes(r).includes('MISSING_TU_HOA_QUALIFIER'));
    r = lint([entry('tu_vi', 'tai_bach', 1)], { qualifierCatalog: catalog });
    assert.deepEqual(r.findings, []);
    assert.equal(lintContextualProfile(profileOf([]), { qualifierCatalog: [{ starId: 'tu_vi' }] }).ok, false, 'a malformed catalog fails closed');
});

test('CONTRADICTION_UNEXPLAINED: opposite valence on one star x palace that can co-match, without a group or a dispute', () => {
    const fav = (over = {}) => entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', ...over });
    const unf = (over = {}) => entry('tu_vi', 'menh', 2, { valence: 'UNFAVOURABLE', ...over });
    assert.ok(has(lint([fav(), unf()]), 'CONTRADICTION_UNEXPLAINED', ['CSI-v1-tu_vi-menh-01', 'CSI-v1-tu_vi-menh-02']));
    // Negatives: a shared group, a dispute, disjoint branches or stems, or not opposite.
    assert.deepEqual(lint([fav({ mutualExclusionGroup: 'MX-a' }), unf({ mutualExclusionGroup: 'MX-a' })]).findings, []);
    assert.deepEqual(lint([fav({ disputes: [{ code: 'SOURCE_CONFLICT', against: 'CSI-v1-tu_vi-menh-02', evidence: [0] }] }), unf()]).findings, []);
    const at = (branchIds) => ({ op: 'and', items: [present('menh', 'tu_vi'), { op: 'branch', target: 'menh', branchIds }] });
    assert.deepEqual(lint([fav({ condition: at([1]) }), unf({ condition: at([7]) })]).findings, [], 'Ti and Ngo cannot co-occur');
    assert.ok(has(lint([fav({ condition: at([1, 7]) }), unf({ condition: at([7]) })]), 'CONTRADICTION_UNEXPLAINED'), 'overlapping branches can');
    const stem = (stems) => ({ op: 'and', items: [present('menh', 'tu_vi'), { op: 'birth_stem', stems }] });
    const enc = quals({ birth_stem: { status: 'ENCODED', evidence: [0] } });
    assert.deepEqual(lint([fav({ condition: stem(['Giáp']), qualifiers: enc }), unf({ condition: stem(['Ất']), qualifiers: enc })]).findings, []);
    assert.deepEqual(lint([fav(), unf({ valence: 'MIXED' })]).findings, []);
    // Resolver conflicts passed in: unexplained ones are reported.
    const r = lint([], { conflicts: [{ kind: 'OPPOSITE_VALENCE', candidateIds: ['x', 'y'], explained: false }, { kind: 'MUTUAL_EXCLUSION', candidateIds: ['p', 'q'], explained: true }] });
    assert.deepEqual(r.findings.map((f) => [f.code, f.entryIds]), [['CONTRADICTORY_MATCH_UNEXPLAINED', ['x', 'y']]]);
});

test('SENSITIVE_OUTCOME_TERM: health, death, fertility and money predictions; palace names and look-alike words pass', () => {
    const text = (t) => lint([entry('tu_vi', 'menh', 1, { editorialRef: 'E' })], { editorial: { E: t } });
    const cat = (r) => r.findings.filter((f) => f.code === 'SENSITIVE_OUTCOME_TERM').map((f) => f.detail.category);
    assert.deepEqual(cat(text('Dễ mắc bệnh về đường tiêu hóa.')), ['HEALTH']);
    assert.deepEqual(cat(text('Có thể yểu mệnh nếu gặp sát tinh.')), ['DEATH']);
    assert.deepEqual(cat(text('Đường con cái hiếm muộn.')), ['FERTILITY']);
    assert.deepEqual(cat(text('Về già giàu có, phát tài lớn.')), ['MONEY_PREDICTION']);
    assert.deepEqual(cat(text('BỆNH tật và PHÁ SẢN.')), ['HEALTH', 'MONEY_PREDICTION'], 'case-insensitive; one finding per category');
    // Negatives.
    assert.deepEqual(cat(text('Sao này nằm ở cung Tật Ách theo vòng an sao.')), [], 'the palace name Tật Ách is not an outcome term');
    assert.deepEqual(cat(text('Người có tính cách điềm tĩnh, chừng mực.')), []);
    assert.deepEqual(cat(text('Thích chơi cờ, chết mê âm nhạc')).length, 1, 'whole words only: chết is still flagged, by design');
    assert.deepEqual(cat(text('Tính hay chếtch')), [], 'no partial-word match');
});

test('CERTAINTY_MARKER: chắc chắn, nhất định, sẽ ...; hedged text passes', () => {
    const text = (t) => lint([entry('tu_vi', 'menh', 1, { editorialRef: 'E' })], { editorial: { E: t } });
    const terms = (r) => r.findings.find((f) => f.code === 'CERTAINTY_MARKER')?.detail.terms ?? [];
    assert.deepEqual(terms(text('Người này chắc chắn sẽ thành công.')), ['chắc chắn', 'sẽ']);
    assert.deepEqual(terms(text('Nhất định gặp quý nhân.')), ['nhất định']);
    assert.deepEqual(terms(text('Ắt hẳn được hưởng lộc.')), ['ắt', 'ắt hẳn']);
    assert.deepEqual(terms(text('Sách truyền thống mô tả xu hướng, không phải sự kiện đã kiểm chứng.')), []);
    assert.deepEqual(terms(text('Người sẽ')), ['sẽ']);
    assert.deepEqual(terms(text('Sẻ chia công việc.')), [], 'sẻ is not sẽ');
});

test('EDITORIAL_TEXT_MISSING, determinism and fail-closed inputs', () => {
    const entries = [entry('tu_vi', 'menh', 1, { editorialRef: 'MISSING' }), entry('tu_vi', 'tai_bach', 2, { editorialRef: 'E', valence: 'FAVOURABLE', qualifiers: quals({ malefic: { status: 'DISPUTED', evidence: [0] } }) })];
    const options = { editorial: { E: 'Chắc chắn giàu có.' } };
    const a = lint(entries, options);
    assert.ok(has(a, 'EDITORIAL_TEXT_MISSING'));
    assert.deepEqual(codes(a), [...codes(a)].sort());
    assert.equal(JSON.stringify(a), JSON.stringify(lint(clone(entries), clone(options))));
    assert.ok(Object.isFrozen(a) && Object.isFrozen(a.findings[0]));
    assert.equal(a.findings.find((f) => f.code === 'CERTAINTY_MARKER').severity, 'BLOCKER');
    assert.equal(a.findings.find((f) => f.code === 'EDITORIAL_TEXT_MISSING').severity, 'INFO');
    assert.equal(lintContextualProfile({ ...profileOf(entries), status: 'APPROVED' }).ok, false);
    assert.equal(lintContextualProfile(profileOf(entries), { editorial: { E: 7 } }).ok, false);
    assert.equal(lintContextualProfile(profileOf(entries), { editorial: new Proxy({}, {}) }).ok, false);
    assert.equal(lintContextualProfile(profileOf(entries), { conflicts: 'x' }).ok, false);
    const getter = Object.defineProperty({}, 'editorial', { enumerable: true, get() { throw new Error('getter invoked'); } });
    assert.equal(lintContextualProfile(profileOf(entries), getter).ok, false);
    assert.equal(lintContextualProfile(profileOf(entries), undefined).ok, true);
});
