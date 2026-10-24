// Contextual quality diagnostics (deterministic linter). Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §5.
// Every detector has a positive and a negative SYNTHETIC fixture; the editorial strings are test inputs, not wording.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RESEARCH_QUALIFIER_MAPPING, lintContextualProfile, normalizeForComparison, researchQualifierCatalog, textSimilarity } from '../src/knowledge/semantics/contextualQuality.js';
import { QUALIFIER_FIXES, QUALIFIER_NOTES, buildContextualProfile } from '../scripts/buildContextualProfile.mjs';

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

// ---------------------------------------------------------------- research qualifier catalog and the real profile

const ROOT = path.resolve(BACKEND, '..');
const QUALIFIERS = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v1', 'QUALIFIERS.json'), 'utf8'));

test('research catalog: QUALIFIERS.json maps onto linter rows (strict, deterministic, policy-blocked rows left out)', () => {
    const c = researchQualifierCatalog(QUALIFIERS);
    assert.equal(c.ok, true, c.errors.join('; '));
    assert.deepEqual(researchQualifierCatalog(clone(QUALIFIERS)), c);
    assert.ok(c.rows.length > 0 && c.rows.every((r) => Object.keys(r).length === 4 && r.status === 'SOURCE_STATED'));
    assert.deepEqual([...new Set(c.rows.map((r) => r.qualifier))].sort(), RESEARCH_QUALIFIER_MAPPING.map((m) => m.qualifier).sort());
    assert.ok(!c.rows.some((r) => ['tu_tuc', 'tat_ach', 'phu_mau'].includes(r.palaceRole)), 'policy-blocked palaces');
    // The pilot stars: Tứ Hóa is stated for Thiên Phủ in Mệnh (J2:237, J2:245) and Tài Bạch (J2:643) only.
    assert.deepEqual(c.rows.filter((r) => r.qualifier === 'tu_hoa' && ['tu_vi', 'thien_phu'].includes(r.starId)).map((r) => `${r.starId}:${r.palaceRole}`), ['thien_phu:menh', 'thien_phu:tai_bach']);
    assert.deepEqual(c.clauses.filter((r) => r.qualifier === 'tu_hoa' && r.starId === 'thien_phu').map((r) => r.line), [237, 245, 643]);
    // Fail closed on a wrong schema, a row without a catalog star or source line, or a non-list.
    assert.equal(researchQualifierCatalog({ ...clone(QUALIFIERS), schema: 'x' }).ok, false);
    const bad = clone(QUALIFIERS);
    bad.malefic.conditions[0].starId = 'no_such_star';
    assert.equal(researchQualifierCatalog(bad).ok, false);
    const noLine = clone(QUALIFIERS);
    delete noLine.birthStem.clauses[0].locator;
    assert.equal(researchQualifierCatalog(noLine).ok, false);
    const notList = clone(QUALIFIERS);
    notList.tuHoa.sourceClauses = {};
    assert.equal(researchQualifierCatalog(notList).ok, false);
    assert.equal(researchQualifierCatalog(new Proxy(clone(QUALIFIERS), {})).ok, false);
});

test('real profile lint: no BLOCKER; every MISSING_QUALIFIER classified; listed qualifier fixes hold', () => {
    const built = buildContextualProfile();
    assert.deepEqual(built.problems, []);
    const r = lintContextualProfile(PROFILE_FILE, { qualifierCatalog: built.catalog.rows });
    assert.equal(r.ok, true);
    assert.deepEqual(r.findings.filter((f) => f.severity === 'BLOCKER'), []);
    assert.deepEqual(Object.keys(r.counts).sort(), ['EDITORIAL_TEXT_MISSING', 'MISSING_QUALIFIER']);
    assert.equal(r.counts.EDITORIAL_TEXT_MISSING, PROFILE_FILE.entries.length, 'no editorial text supplied here');
    const warned = r.findings.filter((f) => f.code === 'MISSING_QUALIFIER').map((f) => `${f.entryIds[0]}|${f.detail.qualifier}`).sort();
    assert.deepEqual(warned, Object.keys(QUALIFIER_NOTES).sort());
    // B's revision-3 drafts give 7 warnings, all classified; the three former fixes named candidates that are now EXCLUDED.
    assert.equal(warned.length + Object.keys(QUALIFIER_FIXES).length, 7);
    for (const [id, fix] of Object.entries(QUALIFIER_FIXES)) {
        const e = PROFILE_FILE.entries.find((x) => x.entryId === id);
        assert.equal(e.qualifiers[fix.qualifier].status, 'ENCODED', id);
        assert.equal(e.exclusion, null, `${id}: encoded through the condition`);
        assert.deepEqual(e.qualifiers[fix.qualifier].evidence.map((k) => e.locators[k].line), fix.evidenceLines);
    }
    // Malefic ENCODED through the condition (an unfavourable reading whose clause is the malefic case, synthetic):
    // valid when the condition names a sát or tu_hoa Kỵ positively, rejected when it names none.
    const malefic = { malefic: { status: 'ENCODED', evidence: [0] } };
    const viaCondition = (condition, over = {}) => entry('tu_vi', 'menh', 1, { valence: 'UNFAVOURABLE', condition, qualifiers: quals({ ...malefic, ...over }) });
    assert.equal(lintContextualProfile(profileOf([viaCondition({ op: 'and', items: [present('menh', 'tu_vi'), { op: 'or', items: [present('menh', 'kinh_duong'), present('menh', 'da_la')] }] })])).ok, true);
    assert.equal(lintContextualProfile(profileOf([viaCondition({ op: 'and', items: [present('menh', 'tu_vi'), { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'hoa_khoa' }] }, { tu_hoa: { status: 'ENCODED', evidence: [0] } })])).ok, false, 'Khoa is no malefic');
    assert.equal(lintContextualProfile(profileOf([viaCondition({ op: 'and', items: [present('menh', 'tu_vi'), { op: 'not', item: present('menh', 'kinh_duong') }] })])).ok, false, 'a negated sát is no malefic case');
    assert.match(lintContextualProfile(profileOf([viaCondition(present('menh', 'tu_vi'))])).errors.join(';'), /malefic: ENCODED requires an exclusion, or a condition that names a malefic star positively/);
});

// ---------------------------------------------------------------- co-match by exclusion

const { cannotCoMatch, excludedByExclusion } = await import('../src/knowledge/semantics/contextualQuality.js');
const SPECS = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v1', 'PILOT_SPECS.json'), 'utf8'));

test('co-match by exclusion: synthetic rule (a required star, or every star of a required or, removed by the other exclusion)', () => {
    const sat = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
    const fav = (exclusion) => entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', exclusion, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) });
    const unf = (condition) => entry('tu_vi', 'menh', 2, { valence: 'UNFAVOURABLE', condition });
    const anySat = { op: 'and', items: [present('menh', 'tu_vi'), { op: 'or', items: sat.map((s) => present('menh', s)) }] };
    const exAll = { op: 'or', items: [{ op: 'or', items: sat.map((s) => present('menh', s)) }, { op: 'and', items: [present('menh', 'thien_khoi'), present('menh', 'dia_khong')] }] };
    assert.equal(excludedByExclusion(fav(exAll), unf(anySat)), true, 'nested top-level or is flattened');
    assert.equal(cannotCoMatch(fav(exAll), unf(anySat)), true);
    assert.equal(cannotCoMatch(unf(anySat), fav(exAll)), true, 'symmetric');
    assert.equal(excludedByExclusion(fav(present('menh', 'kinh_duong')), unf({ op: 'and', items: [present('menh', 'tu_vi'), present('menh', 'kinh_duong')] })), true, 'a required star_present');
    // Not provable: one required star escapes the exclusion, the exclusion keys it under and / in another palace, or the requirement is not a plain or of star_present.
    assert.equal(excludedByExclusion(fav({ op: 'or', items: sat.slice(0, 3).map((s) => present('menh', s)) }), unf(anySat)), false);
    assert.equal(excludedByExclusion(fav({ op: 'and', items: [present('menh', 'thien_khoi'), { op: 'or', items: sat.map((s) => present('menh', s)) }] }), unf(anySat)), false);
    assert.equal(excludedByExclusion(fav({ op: 'or', items: sat.map((s) => present('quan_loc', s)) }), unf(anySat)), false);
    assert.equal(excludedByExclusion(fav(exAll), unf({ op: 'and', items: [present('menh', 'tu_vi'), { op: 'or', items: sat.map((s) => ({ op: 'tam_hop', target: 'menh', starIds: [s] })) }] })), false);
    // The linter: an undisputed opposite-valence pair is a BLOCKER only when it can co-match.
    const blocker = (a, b) => lint([a, b]).findings.some((f) => f.code === 'CONTRADICTION_UNEXPLAINED');
    assert.equal(blocker(fav(exAll), unf(anySat)), false);
    assert.equal(blocker(fav({ op: 'or', items: sat.slice(0, 3).map((s) => present('menh', s)) }), unf(anySat)), true);
});

test('co-match by exclusion: the 22 pairs the specs annotate NEVER_BY_EXCLUSION are non-co-matchable; no POSSIBLE pair is', () => {
    const byId = new Map(PROFILE_FILE.entries.map((e) => [e.entryId, e]));
    const annotated = (kind) => SPECS.candidates.flatMap((c) => (c.conflictDisputes || []).filter((d) => d.coMatch === kind).map((d) => [c.id, d.against]));
    const never = annotated('NEVER_BY_EXCLUSION');
    assert.equal(never.length, 22);
    for (const [a, b] of never) {
        assert.ok(byId.has(a) && byId.has(b), `${a} / ${b} in the profile`);
        assert.equal(cannotCoMatch(byId.get(a), byId.get(b)), true, `${a} / ${b}`);
        assert.ok(excludedByExclusion(byId.get(a), byId.get(b)) || excludedByExclusion(byId.get(b), byId.get(a)), `${a} / ${b}: by exclusion`);
    }
    for (const [a, b] of annotated('POSSIBLE')) {
        if (!byId.has(a) || !byId.has(b)) continue;
        assert.equal(excludedByExclusion(byId.get(a), byId.get(b)) || excludedByExclusion(byId.get(b), byId.get(a)), false, `${a} / ${b} is annotated POSSIBLE`);
    }
    // With their disputes dropped, the 22 pairs raise no CONTRADICTION_UNEXPLAINED: the disputes are no longer needed.
    const pairKeys = new Set(never.map(([a, b]) => `${a}|${b}`));
    const stripped = clone(PROFILE_FILE);
    for (const e of stripped.entries) e.disputes = e.disputes.filter((d) => !pairKeys.has(`${e.entryId}|${d.against}`) && !pairKeys.has(`${d.against}|${e.entryId}`));
    assert.ok(stripped.entries.reduce((n, e) => n + e.disputes.length, 0) < PROFILE_FILE.entries.reduce((n, e) => n + e.disputes.length, 0));
    const r = lintContextualProfile(stripped);
    assert.equal(r.ok, true, r.errors.join('; '));
    assert.deepEqual(r.findings.filter((f) => f.code === 'CONTRADICTION_UNEXPLAINED'), []);
});
