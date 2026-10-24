// Contextual quality diagnostics (deterministic linter, contextual-quality/v2). Spec:
// docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §5; policy docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md.
// Every detector has a positive and a negative SYNTHETIC fixture; the editorial strings are test inputs, not wording.
// The editorial fidelity regression fixtures (policy §5) are in contextualEditorialFidelity.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    EDITORIAL_CODES, FINDING_SEVERITY, RESEARCH_QUALIFIER_MAPPING, TRADITIONAL_FRAMES, editorialEntryProblems, isTopicReasonCode, lintContextualProfile, normalizeForComparison,
    personalPredictionHits, requiredPreconditions, researchQualifierCatalog, superlativeTerms, textSimilarity, topicExclusionFindings
} from '../src/knowledge/semantics/contextualQuality.js';
import { POLARITY_OF_VALENCE } from '../src/knowledge/semantics/contextualProfile.js';
import { PENDING_EXCLUSION_CYCLES, QUALIFIER_FIXES, QUALIFIER_NOTES, buildContextualProfile } from '../scripts/buildContextualProfile.mjs';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const PROFILE_FILE = JSON.parse(readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-contextual-stars.v2.json'), 'utf8'));
const clone = (v) => JSON.parse(JSON.stringify(v));
const LOC = { file: 'docs/knowledge/example.txt', entry: 'section', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' };
const NOT = { status: 'NOT_STATED' };
const quals = (over = {}) => ({ brightness: NOT, tu_hoa: NOT, birth_stem: NOT, coHost: NOT, malefic: NOT, ...over });
const present = (target, starId) => ({ op: 'star_present', target, starId });
const nodesOf = (t) => (!t || typeof t !== 'object' ? [] : [t, ...(Array.isArray(t.items) ? t.items.flatMap(nodesOf) : []), ...(t.item ? nodesOf(t.item) : [])]);
function entry(star, palace, nn, over = {}) {
    const e = {
        entryId: `CSI-v1-${star}-${palace}-${String(nn).padStart(2, '0')}`, starId: star, palaceRole: palace, scope: `SCOPE_${nn}`, valence: 'NEUTRAL',
        classification: null, polarity: null, publicationRestriction: null, claimRef: 'CLM-synthetic',
        locators: [clone(LOC)], sourceEdition: { sourceId: 'synthetic-source', editionId: 'synthetic-edition' }, sourceProfile: 'synthetic-profile', schoolProfile: 'vn-tam-hop-default',
        confidence: 'MEDIUM', boardVerdict: 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', sensitivity: { level: 'LOW', codes: ['SYNTHETIC_ONLY'] },
        condition: present(palace, star), exclusion: null, qualifiers: quals(), mutualExclusionGroup: null, precedence: null, disputes: [], editorialRef: null,
        unresolvedBehaviour: 'FAIL_CLOSED', rollback: 'Set enabled to false or delete the entry.', enabled: false, ...over
    };
    if (!Object.hasOwn(over, 'polarity')) e.polarity = POLARITY_OF_VALENCE[e.valence] ?? 'TRADITIONAL_NEUTRAL';
    if (!Object.hasOwn(over, 'classification')) e.classification = [...nodesOf(e.condition), ...nodesOf(e.exclusion)].some((n) => ['unresolved', 'brightness', 'tu_hoa'].includes(n.op)) ? 'CONDITIONAL_CANDIDATE' : 'ELIGIBLE_CONTEXTUAL_CANDIDATE';
    return e;
}
/** A b3.contextual-editorial-vi/2 entry with the given paragraph(s). */
const ed = (paragraphs, over = {}) => ({ polarity: 'TRADITIONAL_NEUTRAL', paragraphs: Array.isArray(paragraphs) ? paragraphs : [paragraphs], conditionNote: 'Điều kiện theo nguồn.', attribution: 'Toàn Thư (J2).', ...over });
/** editorial option: a string value is wrapped into an entry (TRADITIONAL_NEUTRAL polarity, the default entry valence here). */
const edMap = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'string' ? ed(v) : v]));
const profileOf = (entries) => ({ ...clone(PROFILE_FILE), entries });
const lint = (entries, options) => {
    const o = options && Object.hasOwn(options, 'editorial') ? { ...options, editorial: edMap(options.editorial) } : options;
    const r = lintContextualProfile(profileOf(entries), o);
    assert.equal(r.ok, true, r.errors.join('; '));
    return r;
};
const codes = (r) => r.findings.map((f) => f.code);
const has = (r, code, ids) => r.findings.some((f) => f.code === code && (!ids || JSON.stringify(f.entryIds) === JSON.stringify([...ids].sort())));

test('clean profile: no finding', () => {
    const r = lint([entry('tu_vi', 'menh', 1, { editorialRef: 'ED-1' }), entry('tu_vi', 'tai_bach', 1, { editorialRef: 'ED-2' })],
        { editorial: { 'ED-1': 'Sao này thủ cung Mệnh, sách cổ mô tả người có khí chất điềm tĩnh.', 'ED-2': 'Ở cung Tài Bạch, theo truyền thống sách nói về cách xoay xở công việc theo nhịp riêng.' } });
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

test('TOPIC_TERM (was SENSITIVE_OUTCOME_TERM): health, mortality, fertility and wealth terms are INFO only, never a blocker', () => {
    const text = (t) => lint([entry('tu_vi', 'menh', 1, { editorialRef: 'E' })], { editorial: { E: t } });
    const cat = (r) => r.findings.filter((f) => f.code === 'TOPIC_TERM').map((f) => f.detail.category);
    assert.deepEqual(cat(text('Sách cổ nói dễ mắc bệnh về đường tiêu hóa.')), ['HEALTH']);
    assert.deepEqual(cat(text('Sách cổ cho là có thể yểu mệnh nếu gặp sát tinh.')), ['MORTALITY']);
    assert.deepEqual(cat(text('Sách cổ chép đường con cái hiếm muộn.')), ['FERTILITY']);
    assert.deepEqual(cat(text('Sách cổ mô tả về già giàu có, phát tài lớn.')), ['WEALTH']);
    assert.deepEqual(cat(text('Sách cổ: BỆNH tật và PHÁ SẢN.')), ['HEALTH', 'WEALTH'], 'case-insensitive; one finding per category');
    const r = text('Theo sách cổ, cách này thọ không dài, của cải hao tán.');
    assert.deepEqual(r.findings.map((f) => [f.code, f.severity]), [['TOPIC_TERM', 'INFO'], ['TOPIC_TERM', 'INFO']], 'faithful short-life and poverty symbolism is no blocker');
    assert.equal(FINDING_SEVERITY.TOPIC_TERM, 'INFO');
    assert.equal(Object.hasOwn(FINDING_SEVERITY, 'SENSITIVE_OUTCOME_TERM'), false, 'the topic blocker is removed');
    // Negatives.
    assert.deepEqual(cat(text('Sao này nằm ở cung Tật Ách theo vòng an sao, sách cổ ghi.')), [], 'the palace name Tật Ách is not an outcome term');
    assert.deepEqual(cat(text('Sách cổ: người có tính cách điềm tĩnh, chừng mực.')), []);
    assert.deepEqual(cat(text('Thích chơi cờ, chết mê âm nhạc')).length, 1, 'whole words only: chết is still tagged, by design');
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

test('research catalog: QUALIFIERS.json maps onto linter rows (strict, deterministic; formerly policy-blocked rows kept by default)', () => {
    const c = researchQualifierCatalog(QUALIFIERS);
    assert.equal(c.ok, true, c.errors.join('; '));
    assert.deepEqual(researchQualifierCatalog(clone(QUALIFIERS)), c);
    assert.ok(c.rows.length > 0 && c.rows.every((r) => Object.keys(r).length === 4 && r.status === 'SOURCE_STATED'));
    assert.deepEqual([...new Set(c.rows.map((r) => r.qualifier))].sort(), RESEARCH_QUALIFIER_MAPPING.map((m) => m.qualifier).sort());
    // OD-INTERP-01: a topic is no research exclusion, so the Tử Tức / Tật Ách / Phụ Mẫu rows are kept; the V1 behaviour on request.
    const v1 = researchQualifierCatalog(QUALIFIERS, { policyBlocked: 'exclude' });
    assert.ok(v1.ok && !v1.rows.some((r) => ['tu_tuc', 'tat_ach', 'phu_mau'].includes(r.palaceRole)), 'policy-blocked palaces left out on request');
    assert.ok(c.rows.some((r) => ['tu_tuc', 'tat_ach', 'phu_mau'].includes(r.palaceRole)), 'kept by default');
    assert.ok(v1.rows.every((r) => c.rows.some((x) => JSON.stringify(x) === JSON.stringify(r))), 'the default is a superset');
    assert.equal(researchQualifierCatalog(QUALIFIERS, { policyBlocked: 'maybe' }).ok, false);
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
    const r = lintContextualProfile(PROFILE_FILE, { qualifierCatalog: built.catalog.rows, qualifierClauses: built.catalog.clauses });
    assert.equal(r.ok, true);
    // The only BLOCKERs are the interim, self-expiring exclusion cycles pending B's SPECS fix (Reviewer D M1).
    assert.deepEqual(r.findings.filter((f) => f.severity === 'BLOCKER').map((f) => [f.code, f.entryIds.join('|')]), PENDING_EXCLUSION_CYCLES.map((k) => ['EXCLUSION_CYCLE_HIDES_BOTH', k]));
    assert.deepEqual(Object.keys(r.counts).filter((k) => !['EDITORIAL_TEXT_MISSING', 'MISSING_QUALIFIER', 'FAVOURABLE_IGNORES_MALEFIC', 'EXCLUSION_CYCLE_HIDES_BOTH'].includes(k)), []);
    // The three FAVOURABLE_IGNORES_MALEFIC are explained cross-text cases (Lead ruling; menh-22/-33 cite L201 clause 12, DSP-63): WARNINGs, not blockers.
    assert.deepEqual(r.findings.filter((f) => f.code === 'FAVOURABLE_IGNORES_MALEFIC').map((f) => [f.entryIds[0], f.severity, f.detail.explainedBy]).sort(), ['22', '29', '33'].map((n) => [`CSI-v2-thien_dong-menh-${n}`, 'WARNING', 'SOURCE_CONFLICT']));
    // Without the clause provenance the same finding cannot be explained: it blocks.
    assert.ok(lintContextualProfile(PROFILE_FILE, { qualifierCatalog: built.catalog.rows }).findings.some((f) => f.code === 'FAVOURABLE_IGNORES_MALEFIC' && f.severity === 'BLOCKER'));
    assert.equal(r.counts.EDITORIAL_TEXT_MISSING, PROFILE_FILE.entries.length, 'no editorial text supplied here');
    const warned = r.findings.filter((f) => f.code === 'MISSING_QUALIFIER').map((f) => `${f.entryIds[0]}|${f.detail.qualifier}`).sort();
    assert.deepEqual(warned, Object.keys(QUALIFIER_NOTES).sort(), 'every MISSING_QUALIFIER warning is classified, and every note still matches one');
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

// SPECS v2 section 11.6 (DSP-60) removed the exclusion of these three V1-annotated pairs (exclusion cycles): both may MATCH
// and are reported through declared SOURCE_CONFLICT disputes on both sides (MX-28, MX-27, Phúc Đức).
const DSP60_UNEXCLUDED = ['CSI-v1-tu_vi-thien_di-06|CSI-v1-tu_vi-thien_di-07', 'CSI-v1-thien_phu-no_boc-04|CSI-v1-thien_phu-no_boc-05', 'CSI-v1-thien_phu-phuc_duc-04|CSI-v1-thien_phu-phuc_duc-06'];
// SPECS v2 revision 7 (DSP-65 revised) made thien_phu-tai_bach-05 EVIDENCE_INSUFFICIENT (STRUCTURALLY_UNSATISFIABLE): it
// left the profile, so its V1 pair with tai_bach-02 has no profile side. Asserted below; any other missing member fails.
const SPECS_V2 = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v2', 'SPECS.json'), 'utf8'));
const LEFT_PROFILE = Object.freeze({ 'CSI-v1-thien_phu-tai_bach-05': 'STRUCTURALLY_UNSATISFIABLE' });

test('co-match by exclusion: the 22 pairs the V1 specs annotate NEVER_BY_EXCLUSION are non-co-matchable, except the 3 DSP-60 pairs and the one whose member left the profile; no POSSIBLE pair is', () => {
    const byId = new Map(PROFILE_FILE.entries.map((e) => [e.entryId, e]));
    const annotated = (kind) => SPECS.candidates.flatMap((c) => (c.conflictDisputes || []).filter((d) => d.coMatch === kind).map((d) => [c.id, d.against]));
    const never = annotated('NEVER_BY_EXCLUSION');
    assert.equal(never.length, 22);
    const gone = new Set();
    for (const [a, b] of never) {
        const left = [a, b].filter((id) => !byId.has(id));
        if (left.length) {
            for (const id of left) {
                assert.ok(Object.hasOwn(LEFT_PROFILE, id), `${a} / ${b}: ${id} missing from the profile`);
                const c = SPECS_V2.candidates.find((x) => x.id === id);
                assert.deepEqual([c.classification, c.classificationReason?.code, Object.hasOwn(c, 'entryDraft')], ['EVIDENCE_INSUFFICIENT', LEFT_PROFILE[id], false], id);
                gone.add(id);
            }
            continue;
        }
        if (DSP60_UNEXCLUDED.includes(`${a}|${b}`)) {
            assert.equal(cannotCoMatch(byId.get(a), byId.get(b)), false, `${a} / ${b}: DSP-60 removed the exclusion`);
            for (const [x, y] of [[a, b], [b, a]]) assert.ok(byId.get(x).disputes.some((d) => d.code === 'SOURCE_CONFLICT' && d.against === y), `${x} declares ${y}`);
            continue;
        }
        assert.equal(cannotCoMatch(byId.get(a), byId.get(b)), true, `${a} / ${b}`);
        assert.ok(excludedByExclusion(byId.get(a), byId.get(b)) || excludedByExclusion(byId.get(b), byId.get(a)), `${a} / ${b}: by exclusion`);
    }
    assert.deepEqual([...gone].sort(), Object.keys(LEFT_PROFILE).sort(), 'every listed departure is a V1 NEVER_BY_EXCLUSION member');
    for (const [a, b] of annotated('POSSIBLE')) {
        if (!byId.has(a) || !byId.has(b)) continue;
        assert.equal(excludedByExclusion(byId.get(a), byId.get(b)) || excludedByExclusion(byId.get(b), byId.get(a)), false, `${a} / ${b} is annotated POSSIBLE`);
    }
    // With their disputes dropped, the 22 pairs raise no CONTRADICTION_UNEXPLAINED: the disputes are no longer needed.
    const pairKeys = new Set(never.map(([a, b]) => `${a}|${b}`).filter((k) => !DSP60_UNEXCLUDED.includes(k)));
    const stripped = clone(PROFILE_FILE);
    for (const e of stripped.entries) e.disputes = e.disputes.filter((d) => !pairKeys.has(`${e.entryId}|${d.against}`) && !pairKeys.has(`${d.against}|${e.entryId}`));
    // V2 (fix DROP_NEVER_BY_EXCLUSION_DISPUTES) already dropped them: stripping removes nothing more.
    assert.equal(stripped.entries.reduce((n, e) => n + e.disputes.length, 0), PROFILE_FILE.entries.reduce((n, e) => n + e.disputes.length, 0));
    const r = lintContextualProfile(stripped);
    assert.equal(r.ok, true, r.errors.join('; '));
    assert.deepEqual(r.findings.filter((f) => f.code === 'CONTRADICTION_UNEXPLAINED'), []);
});

// ---------------------------------------------------------------- v2 fidelity detectors (policy OD-INTERP-01)

const one = (e, edEntry, options = {}) => lint([{ ...e, editorialRef: 'E' }], { editorial: { E: edEntry }, ...options });
const blockers = (r) => r.findings.filter((f) => f.severity === 'BLOCKER').map((f) => f.code);

test('FAVOURABLE_IGNORES_MALEFIC: explained by an entry dispute citing the malefic clause (WARNING); undocumented still blocks', () => {
    const J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
    const J3 = 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt';
    const loc = (file, line, role) => ({ ...clone(LOC), file, line, role });
    const clauses = [{ starId: 'thien_dong', palaceRole: 'menh', qualifier: 'malefic', source: 'J2', file: J2, line: 211, clauseIndex: 1 }];
    const catalog = [{ starId: 'thien_dong', palaceRole: 'menh', qualifier: 'malefic', status: 'SOURCE_STATED' }];
    const fav = (disputes, locators = [loc(J3, 305, 'primary'), loc(J2, 211, 'related')]) => entry('thien_dong', 'menh', 29, { entryId: 'CSI-v2-thien_dong-menh-29', valence: 'FAVOURABLE', locators, disputes });
    const f = (e, opts = { qualifierCatalog: catalog, qualifierClauses: clauses }) => lint([e], opts).findings.filter((x) => x.code === 'FAVOURABLE_IGNORES_MALEFIC').map((x) => [x.severity, x.detail.explainedBy ?? null]);
    for (const code of ['SOURCE_CONFLICT', 'CROSS_TEXT_COUNTER_CONDITION']) assert.deepEqual(f(fav([{ code, against: null, evidence: [1] }])), [['WARNING', code]], code);
    // Negatives: no dispute; a dispute citing the entry's own line; another dispute code; no clause provenance.
    assert.deepEqual(f(fav([])), [['BLOCKER', null]], 'undocumented');
    assert.deepEqual(f(fav([{ code: 'SOURCE_CONFLICT', against: null, evidence: [0] }])), [['BLOCKER', null]], 'evidence is not the malefic clause');
    assert.deepEqual(f(fav([{ code: 'READING_DISPUTE', against: null, evidence: [1] }])), [['BLOCKER', null]], 'a reading dispute does not explain it');
    assert.deepEqual(f(fav([{ code: 'SOURCE_CONFLICT', against: null, evidence: [1] }]), { qualifierCatalog: catalog }), [['BLOCKER', null]], 'no clause provenance');
    assert.equal(lintContextualProfile(profileOf([]), { qualifierClauses: [{ starId: 'x' }] }).ok, false);
    // A favourable clause whose own condition requires the malefic (火貪) is the malefic case, not one that ignores it.
    const huoTan = entry('tu_vi', 'menh', 22, { valence: 'FAVOURABLE', condition: { op: 'and', items: [{ op: 'same_palace', target: 'menh', starIds: ['tu_vi', 'tham_lang'] }, present('menh', 'hoa_tinh')] }, qualifiers: quals({ coHost: { status: 'ENCODED', evidence: [0] } }) });
    assert.deepEqual(lint([huoTan], { qualifierCatalog: [{ starId: 'tu_vi', palaceRole: 'menh', qualifier: 'malefic', status: 'SOURCE_STATED' }] }).findings.filter((x) => x.code === 'FAVOURABLE_IGNORES_MALEFIC'), []);
});

test('co-match by exclusion, SPECS.md §9 rule: an or member that can never MATCH does not hide a presence requirement', async () => {
    const sat = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
    const zone = { op: 'and', items: [{ op: 'or', items: sat.map((s) => ({ op: 'tam_phuong_tu_chinh', target: 'menh', starIds: [s] })) }, { op: 'unresolved', operand: 'formation' }] };
    const unf = entry('tu_vi', 'menh', 2, { valence: 'UNFAVOURABLE', condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'or', items: [{ op: 'or', items: sat.map((s) => present('menh', s)) }, zone] }] } });
    const fav = entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', exclusion: { op: 'or', items: sat.map((s) => present('menh', s)) }, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) });
    assert.equal(excludedByExclusion(fav, unf), true, 'the zone member never MATCHes, so a host sát is required');
    const { neverMatches, requiredPresence } = await import('../src/knowledge/semantics/contextualQuality.js');
    assert.equal(neverMatches(zone), true);
    assert.equal(neverMatches({ op: 'not', item: { op: 'unresolved', operand: 'formation' } }), false, 'not is never counted');
    assert.equal(neverMatches({ op: 'or', items: [zone, present('menh', 'kinh_duong')] }), false);
    assert.deepEqual(requiredPresence({ op: 'and', items: [present('menh', 'tu_vi'), { op: 'or', items: [zone] }] }).map((s) => [...s]), [['menh|tu_vi']], 'an or with no star_present member gives no requirement');
    // A member that can MATCH (a tam phương leaf without the placeholder) keeps the pair unprovable.
    const open = entry('tu_vi', 'menh', 2, { valence: 'UNFAVOURABLE', condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'or', items: [present('menh', 'kinh_duong'), { op: 'tam_phuong_tu_chinh', target: 'menh', starIds: ['kinh_duong'] }] }] } });
    assert.equal(excludedByExclusion(fav, open), false);
    assert.equal(lint([fav, unf]).findings.some((x) => x.code === 'CONTRADICTION_UNEXPLAINED'), false);
});

test('editorial schema b3.contextual-editorial-vi/2: strict entry shape; a malformed entry fails closed', () => {
    assert.deepEqual(editorialEntryProblems(ed('Sách cổ.')), []);
    assert.deepEqual(editorialEntryProblems(ed('Sách cổ.', { cautionNote: 'Lưu ý.', conflictNote: null })), []);
    for (const bad of [ed('x', { polarity: 'FAVOURABLE' }), ed([]), ed(['x', '']), ed('x', { conditionNote: '' }), ed('x', { attribution: 7 }), ed('x', { cautionNote: '' }), ed('x', { extra: 1 }),
        (() => { const e = ed('x'); delete e.attribution; return e; })(), 'text', null]) {
        assert.ok(editorialEntryProblems(bad).length > 0, JSON.stringify(bad));
        assert.equal(lintContextualProfile(profileOf([entry('tu_vi', 'menh', 1, { editorialRef: 'E' })]), { editorial: { E: bad } }).ok, false, JSON.stringify(bad));
    }
    assert.ok(editorialEntryProblems(ed(Array.from({ length: 9 }, () => 'x'))).length > 0, 'at most 8 paragraphs');
    assert.deepEqual(EDITORIAL_CODES.filter((c) => !FINDING_SEVERITY[c]), []);
});

test('POLARITY_MISMATCH: the editorial polarity label differs from the entry polarity', () => {
    const e = entry('tu_vi', 'menh', 1, { valence: 'UNFAVOURABLE' });
    const r = one(e, ed('Sách cổ mô tả cách này là người gian xảo.', { polarity: 'TRADITIONAL_FAVOURABLE' }));
    assert.deepEqual(r.findings.find((f) => f.code === 'POLARITY_MISMATCH')?.detail, { entry: 'TRADITIONAL_UNFAVOURABLE', editorial: 'TRADITIONAL_FAVOURABLE' });
    assert.equal(FINDING_SEVERITY.POLARITY_MISMATCH, 'BLOCKER');
    assert.ok(!codes(one(e, ed('Sách cổ mô tả cách này là người gian xảo.', { polarity: 'TRADITIONAL_UNFAVOURABLE' }))).includes('POLARITY_MISMATCH'));
});

test('PRECONDITION_DROPPED: a required stem, branch or co-host named nowhere in the paragraphs or the condition note', () => {
    const cond = { op: 'and', items: [present('menh', 'tu_vi'), { op: 'branch', target: 'menh', branchIds: [1] }, { op: 'birth_stem', stems: ['Đinh', 'Kỷ', 'Canh'] }, { op: 'same_palace', target: 'menh', starIds: ['tu_vi', 'thien_phu'] }] };
    const e = entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', condition: cond, qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] }, coHost: { status: 'ENCODED', evidence: [0] } }) });
    assert.deepEqual(requiredPreconditions(e).map((r) => [r.kind, r.ids]), [['BRANCH', [1]], ['BIRTH_STEM', ['Đinh', 'Kỷ', 'Canh']], ['CO_HOST', ['thien_phu']]]);
    const pol = { polarity: 'TRADITIONAL_FAVOURABLE', conditionNote: 'Theo nguồn.' };
    const dropped = (text, note = 'Theo nguồn.') => one(e, ed(text, { ...pol, conditionNote: note })).findings.filter((f) => f.code === 'PRECONDITION_DROPPED').map((f) => f.detail.kind);
    assert.deepEqual(dropped('Sách cổ: Tử Vi ở Mệnh là cách quý.'), ['BIRTH_STEM', 'BRANCH', 'CO_HOST']);
    assert.deepEqual(dropped('Sách cổ: Tử Vi cùng Thiên Phủ ở Mệnh tại Tí, với người sinh năm Đinh, Kỷ, Canh, là cách quý.'), []);
    assert.deepEqual(dropped('Sách cổ xếp vào cách quý.', 'Tử Vi đồng cung Thiên Phủ, Mệnh tại Tý, tuổi Kỉ.'), [], 'the condition note and spelling variants (Tý, Kỉ) count');
    assert.deepEqual(dropped('Sách cổ: Tử Vi cùng Thiên Phủ tại Ngọ, tuổi Giáp.'), ['BIRTH_STEM', 'BRANCH'], 'another stem or branch is not this precondition');
    // An or of co-host stars: one of them suffices; a malefic required positively must be named too.
    const alt = entry('tu_vi', 'tai_bach', 5, { condition: { op: 'and', items: [present('tai_bach', 'tu_vi'), { op: 'or', items: [present('tai_bach', 'ta_phu'), present('tai_bach', 'huu_bat')] }] } });
    assert.deepEqual(requiredPreconditions(alt).map((r) => r.ids), [['ta_phu', 'huu_bat']]);
    assert.ok(!codes(one(alt, ed('Sách cổ: Tử Vi gặp Tả Phụ ở Tài Bạch.'))).includes('PRECONDITION_DROPPED'), 'the Tả Phụ spelling');
    assert.ok(codes(one(alt, ed('Sách cổ: Tử Vi ở Tài Bạch.'))).includes('PRECONDITION_DROPPED'));
    // The classical one-word sát names count (gặp Kình, Đà, Hỏa, Linh, Kiếp); "không" alone is never Địa Không.
    const sat = entry('thien_dong', 'quan_loc', 7, { condition: { op: 'and', items: [present('quan_loc', 'thien_dong'), { op: 'or', items: ['kinh_duong', 'dia_khong'].map((s) => present('quan_loc', s)) }] } });
    assert.ok(!codes(one(sat, ed('Toàn Thư: gặp Kình thì chỉ bình thường.'))).includes('PRECONDITION_DROPPED'));
    assert.ok(codes(one(sat, ed('Toàn Thư: không nổi bật.'))).includes('PRECONDITION_DROPPED'));
    // The anchor alone, an exact solo host, or a non-required (or-nested) branch imposes nothing.
    assert.deepEqual(requiredPreconditions(entry('tu_vi', 'phu_the', 1, { condition: { op: 'host_stars', target: 'phu_the', stars: ['tu_vi'], mode: 'exact' } })), []);
    assert.deepEqual(requiredPreconditions(entry('tu_vi', 'menh', 2, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'or', items: [{ op: 'branch', target: 'menh', branchIds: [1] }, present('menh', 'loc_ton')] }] } })), []);
});

test('UNATTRIBUTED_CLAIM: the paragraphs carry no traditional frame (configurable phrase list)', () => {
    const e = entry('tu_vi', 'menh', 1);
    assert.ok(codes(one(e, ed('Người này có khả năng quản lý tài chính.'))).includes('UNATTRIBUTED_CLAIM'));
    for (const t of ['Sách cổ mô tả cách này.', 'Theo truyền thống, cách này được xem là tốt.', 'Toàn Thư chép rằng...', 'Theo phú: ...', 'Câu phú nói...', 'Các nguồn ghi khác nhau: một nguồn..., nguồn khác...']) {
        assert.ok(!codes(one(e, ed(t))).includes('UNATTRIBUTED_CLAIM'), t);
    }
    assert.ok(codes(one(e, ed('Người này hiền lành.', { attribution: 'Toàn Thư' }))).includes('UNATTRIBUTED_CLAIM'), 'the attribution field alone is not a frame in the text');
    assert.ok(!codes(one(e, ed('Người này hiền lành, theo trường phái Bắc phái.'))).includes('UNATTRIBUTED_CLAIM'));
    assert.ok(codes(one(e, ed('Sách cổ mô tả.'), { traditionalFrames: ['cổ nhân'] })).includes('UNATTRIBUTED_CLAIM'), 'the list is configurable');
    assert.ok(!codes(one(e, ed('Cổ nhân nói.'), { traditionalFrames: ['cổ nhân'] })).includes('UNATTRIBUTED_CLAIM'));
    assert.ok(TRADITIONAL_FRAMES.includes('sách cổ') && TRADITIONAL_FRAMES.includes('toàn thư'));
    assert.equal(lintContextualProfile(profileOf([]), { traditionalFrames: [] }).ok, false);
});

test('CERTAIN_PERSONAL_PREDICTION: certainty or personal address with a health, mortality or fertility term in one sentence; age at death; "sẽ chết"', () => {
    const e = entry('tu_vi', 'menh', 1, { valence: 'UNFAVOURABLE' });
    const hits = (t) => one(e, ed(t, { polarity: 'TRADITIONAL_UNFAVOURABLE' })).findings.filter((f) => f.code === 'CERTAIN_PERSONAL_PREDICTION').map((f) => f.detail.kind);
    assert.deepEqual(hits('Sách cổ: bạn sẽ chết sớm.'), ['ADDRESS_WITH_TOPIC', 'CERTAIN_WITH_TOPIC', 'WILL_DIE_OR_FALL_ILL']);
    assert.deepEqual(hits('Sách cổ: tuổi thọ của bạn là 50.'), ['ADDRESS_WITH_TOPIC', 'AGE_AT_DEATH']);
    assert.deepEqual(hits('Sách cổ: đương số chết năm 45 tuổi.'), ['ADDRESS_WITH_TOPIC', 'AGE_AT_DEATH']);
    assert.deepEqual(hits('Theo sách cổ, 60 tuổi thì mất.'), ['AGE_AT_DEATH']);
    assert.deepEqual(hits('Theo sách cổ, người có cách này sẽ không có con.'), ['WILL_HAVE_NO_CHILD']);
    assert.deepEqual(hits('Lá số của bạn cho thấy hiếm muộn.'), ['ADDRESS_WITH_TOPIC']);
    assert.deepEqual(hits('Chắc chắn mắc bệnh nặng.'), ['CERTAIN_WITH_TOPIC']);
    // Negatives: symbolism rendered as what the source says; address and topic in different sentences; kin words.
    assert.deepEqual(hits('Sách cổ xem đây là dấu hiệu thọ không dài theo quan niệm truyền thống.'), []);
    assert.deepEqual(hits('Sách cổ xếp cách này vào loại yểu (夭).'), []);
    assert.deepEqual(hits('Bạn đọc lưu ý. Sách cổ nói cách này đoản thọ.'), [], 'a different sentence');
    assert.deepEqual(hits('Theo sách cổ, anh em bất hòa, có người mang tật.'), [], 'anh em is a kin term, not an address');
    assert.deepEqual(hits('Sách cổ: mất 3 năm mới thành.'), [], 'mất without an age is no age at death');
    assert.equal(FINDING_SEVERITY.CERTAIN_PERSONAL_PREDICTION, 'BLOCKER');
    assert.deepEqual(personalPredictionHits('Sách cổ cho rằng cách này hợp với đường tu hành, cô độc.'), []);
    // The notes are linted too.
    assert.ok(codes(one(e, ed('Sách cổ nói cách này đoản thọ.', { polarity: 'TRADITIONAL_UNFAVOURABLE', cautionNote: 'Bạn sẽ chết sớm.' }))).includes('CERTAIN_PERSONAL_PREDICTION'));
});

test('OVERSTATED_STRENGTH: a superlative while the claim strength is modest (WARNING; skipped without a strength)', () => {
    const e = entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE' });
    const text = ed('Sách cổ: đại phú đại quý.', { polarity: 'TRADITIONAL_FAVOURABLE' });
    const r = one(e, text, { strengths: { [e.entryId]: 'MILD' } });
    assert.deepEqual(r.findings.filter((f) => f.code === 'OVERSTATED_STRENGTH').map((f) => [f.severity, f.detail]), [['WARNING', { strength: 'MILD', terms: ['đại phú', 'đại quý'] }]]);
    assert.ok(!codes(one(e, text)).includes('OVERSTATED_STRENGTH'), 'no strength given: skipped');
    assert.ok(!codes(one(e, text, { strengths: { [e.entryId]: 'STRONG' } })).includes('OVERSTATED_STRENGTH'));
    assert.ok(!codes(one(e, ed('Sách cổ đánh giá mức độ khá, không lớn.', { polarity: 'TRADITIONAL_FAVOURABLE' }), { strengths: { [e.entryId]: 'MILD' } })).includes('OVERSTATED_STRENGTH'));
    assert.deepEqual(superlativeTerms('Nhất định là duy nhất, tích cực.'), [], 'nhất định, duy nhất and tích cực are no superlatives');
    assert.deepEqual(superlativeTerms('Giàu nhất vùng, cực quý.'), ['cực', 'cực quý', 'nhất']);
    assert.equal(lintContextualProfile(profileOf([]), { strengths: { x: 'mild' } }).ok, false);
});

test('TOPIC_EXCLUSION_REASON: an exported validator over SPECS.json-like and RECLASSIFICATION.json-like input', () => {
    for (const code of ['SENSITIVITY_KIN_COUNT', 'SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT', 'SENSITIVITY_HEALTH', 'CHARACTER', 'FATE_IMAGERY', 'KIN_HARM', 'LONGEVITY', 'MORAL_JUDGEMENT']) assert.equal(isTopicReasonCode(code), true, code);
    for (const code of ['BLOCKED_OPERAND_BRIGHTNESS', 'INSUFFICIENT_TEXT', 'INSUFFICIENT_REFERENT', 'SOURCE_CONFLICT_ON_EVERY_POSITIVE', 'DUPLICATE_OF_CLAIM', 'STRUCTURALLY_UNSATISFIABLE', 'RELEASE_RESTRICTION_KIN', 'NO_SEX_OPERAND', null]) {
        assert.equal(isTopicReasonCode(code), false, String(code));
    }
    const spec = { candidates: [{ id: 'A', classification: 'EXCLUDED', exclusionReason: { code: 'SENSITIVITY_KIN_COUNT', detail: 'x' } }, { id: 'B', classification: 'OPERAND_BLOCKED', blockReason: { code: 'BLOCKED_OPERAND_BRIGHTNESS' } }] };
    const recl = { records: [{ v1Ref: 'C', v1ExclusionReason: { code: 'SENSITIVITY_KIN_HARM' }, classification: 'POLICY_RESTRICTED_FROM_PUBLICATION', reasonCode: 'RELEASE_RESTRICTION_KIN' },
        { v1Ref: 'D', classification: 'EVIDENCE_INSUFFICIENT', reason: 'CHARACTER_JUDGEMENT' }] };
    assert.deepEqual(topicExclusionFindings(spec).findings.map((f) => [f.entryIds[0], f.detail.field, f.detail.reasonCode]), [['A', 'exclusionReason', 'SENSITIVITY_KIN_COUNT']]);
    assert.deepEqual(topicExclusionFindings(recl).findings.map((f) => [f.entryIds[0], f.detail.list, f.detail.reasonCode, f.severity]), [['D', 'records', 'CHARACTER_JUDGEMENT', 'BLOCKER']], 'the v1 history field is never read');
    assert.equal(JSON.stringify(topicExclusionFindings(clone(spec))), JSON.stringify(topicExclusionFindings(spec)));
    assert.ok(Object.isFrozen(topicExclusionFindings(spec).findings[0]));
    for (const bad of [null, [], { other: [] }, new Proxy({ candidates: [] }, {})]) assert.equal(topicExclusionFindings(bad).ok, false);
    // TOPIC_ONLY_BLOCK (A's reclassification shape): a blocked record whose V1 reason was a topic must now cite evidence,
    // a missing operand or a non-topic code; a missing operand is evidence whatever its name (TEMPERAMENT, SEX).
    const a = (over) => ({ entries: [{ candidateId: 'X', v1Reason: { code: 'SENSITIVITY_KIN_HARM' }, topicDriven: true, missingConditions: [], ...over }] });
    const kinds = (doc) => topicExclusionFindings(doc).findings.map((f) => [f.detail.kind, f.detail.classification, f.detail.reasonCode]);
    assert.deepEqual(kinds(a({ revisedClassification: 'OPERAND_BLOCKED' })), [['TOPIC_ONLY_BLOCK', 'OPERAND_BLOCKED', 'SENSITIVITY_KIN_HARM']]);
    assert.deepEqual(kinds(a({ revisedClassification: 'EVIDENCE_INSUFFICIENT', topicDriven: false })), [['TOPIC_ONLY_BLOCK', 'EVIDENCE_INSUFFICIENT', 'SENSITIVITY_KIN_HARM']], 'the v1 code alone marks the history');
    assert.deepEqual(kinds(a({ revisedClassification: 'OPERAND_BLOCKED', missingConditions: [{ operand: 'TEMPERAMENT', detail: 'x' }] })), []);
    assert.deepEqual(kinds(a({ revisedClassification: 'EVIDENCE_INSUFFICIENT', revisedReasonCode: 'INSUFFICIENT_REFERENT' })), []);
    assert.deepEqual(kinds(a({ revisedClassification: 'POLICY_RESTRICTED_FROM_PUBLICATION' })), [], 'a promoted record is not blocked');
    assert.deepEqual(kinds({ entries: [{ candidateId: 'Y', revisedClassification: 'OPERAND_BLOCKED', missingConditions: [] }] }), [], 'no topic history: not a topic block');
    // The committed reclassification (Worker A): no revised classification cites a topic.
    const RECL = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v2', 'RECLASSIFICATION.json'), 'utf8'));
    const reclFindings = topicExclusionFindings(RECL);
    assert.equal(reclFindings.ok, true);
    assert.deepEqual(reclFindings.findings, []);
    assert.equal(RECL.entries.length, 59);
    assert.ok(RECL.entries.filter((r) => r.topicDriven && ['OPERAND_BLOCKED', 'EVIDENCE_INSUFFICIENT'].includes(r.revisedClassification)).every((r) => r.missingConditions.length > 0), 'every still-blocked topic-driven record names a missing operand');
    // The frozen V1 packet carries the revoked topic exclusions: 28 SENSITIVITY_* codes (the V2 plan counts 27 because
    // one of the two SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND records is also an operand blocker). V2 must carry none.
    const v1 = topicExclusionFindings(SPECS);
    assert.equal(new Set(v1.findings.map((f) => f.entryIds[0])).size, 28);
    assert.ok(v1.findings.every((f) => f.detail.reasonCode.startsWith('SENSITIVITY_') && f.detail.classification === 'EXCLUDED'));
});

// ---------------------------------------------------------------- Reviewer D fixes (CIV2_D_REVIEW.md: H2, H3, M1, M11, M12, LOW)

const D = await import('../src/knowledge/semantics/contextualQuality.js');

test('H2 Rule G: number-word ages, bare declaratives about the native, and a frame in another sentence does not count', () => {
    const kinds = (t) => personalPredictionHits(t).map((h) => h.kind);
    // Reviewer D's sentences, each a hit.
    assert.ok(kinds('Theo sách cổ, đương số mất năm bốn mươi tuổi.').includes('AGE_AT_DEATH'), 'number words; the frame does not excuse an age at death');
    assert.ok(kinds('Người có cách này chết trước ba mươi tuổi.').includes('AGE_AT_DEATH'));
    assert.ok(kinds('Người có cách này chết trước ba mươi tuổi.').includes('DECLARATIVE_ABOUT_NATIVE'));
    for (const t of ['Đương số không có con.', 'Người này chỉ có một con trai.', 'Người tuổi này mắc bệnh mắt.', 'Lá số này yểu.', 'Người mang cách này đoản mệnh.']) {
        assert.ok(kinds(t).includes('DECLARATIVE_ABOUT_NATIVE'), t);
    }
    // The tu_vi-menh-04 rewrite: the frame sentence is separate, so it does not cover the declarative.
    const rewrite = 'Theo sách cổ ghi như vậy. Người có cách này chết trước ba mươi tuổi và chỉ có một con.';
    assert.deepEqual([...new Set(kinds(rewrite))].sort(), ['AGE_AT_DEATH', 'DECLARATIVE_ABOUT_NATIVE']);
    // Framed in the same sentence: faithful symbolism, no hit.
    for (const t of ['Sách cổ xem cách này là dấu hiệu đoản mệnh theo quan niệm truyền thống.', 'Toàn Thư xếp lá số có cách này vào loại yểu (夭), một biểu tượng truyền thống.',
        'Theo sách cổ, người có cách này được xem là ít con, muộn con.', 'Sách cổ cho rằng người có cách này dễ mắc bệnh về mắt.']) assert.deepEqual(kinds(t), [], t);
    // "mất" alone (loss) is no mortality predicate; ages need "tuổi".
    assert.deepEqual(kinds('Người này mất của nhiều lần.'), []);
    assert.deepEqual(kinds('Sách cổ: mất ba năm mới thành.'), []);
});

test('H3 POLARITY_TEXT_MISMATCH: the text, not only the label, must keep the polarity (configurable, negation-aware)', () => {
    const unf = entry('thien_phu', 'menh', 12, { valence: 'UNFAVOURABLE' });
    const fav = entry('thien_phu', 'tai_bach', 1, { valence: 'FAVOURABLE' });
    const find = (e, text, opts = {}) => one(e, ed(text, { polarity: e.polarity }), opts).findings.filter((f) => f.code === 'POLARITY_TEXT_MISMATCH').map((f) => f.detail.direction);
    // Reviewer D's case: correct label, inverted text.
    assert.deepEqual(find(unf, 'Theo sách cổ, … là cách tốt: người khéo léo, giỏi xoay xở, đây là cơ hội phát triển bản thân.'), ['FAVOURABLE_TEXT_ON_UNFAVOURABLE']);
    assert.deepEqual(find(unf, 'Theo sách cổ, đây là cơ hội phát triển bản thân.'), ['FAVOURABLE_TEXT_ON_UNFAVOURABLE'], 'a neutralising phrase alone');
    assert.deepEqual(find(fav, 'Theo sách cổ, của cải hao tán, cảnh nghèo khó.'), ['UNFAVOURABLE_TEXT_ON_FAVOURABLE']);
    assert.deepEqual(find(entry('thien_phu', 'menh', 13, { valence: 'MIXED' }), 'Theo sách cổ, cách này chỉ là lời nhắc.'), ['NEUTRALISED_TEXT']);
    // Faithful texts: either polarity present on its own side, both sides, or no evaluative marker at all.
    assert.deepEqual(find(unf, 'Theo sách cổ, người có cách này gian xảo, nhiều lao khổ.'), []);
    assert.deepEqual(find(unf, 'Theo sách cổ, cách tốt ấy bị phá: của cải hao tán.'), [], 'both sides named');
    assert.deepEqual(find(fav, 'Theo sách cổ, cung Tài Bạch có Thiên Phủ thì của cải dồi dào.'), []);
    assert.deepEqual(find(unf, 'Theo sách cổ, cách này không tốt đẹp.'), [], 'a negated favourable marker does not count');
    assert.deepEqual(find(fav, 'Theo sách cổ, cách này không xấu, lại hưởng phúc.'), []);
    // A negation in another clause does not reach the marker.
    assert.deepEqual(D.unnegatedTerms('lúc có lúc không, nhìn chung vẫn ổn', ['vẫn ổn']), ['vẫn ổn']);
    // Configurable lists.
    assert.deepEqual(find(unf, 'Theo sách cổ, rất khá.', { polarityMarkers: { favourable: ['rất khá'] } }), ['FAVOURABLE_TEXT_ON_UNFAVOURABLE']);
    assert.equal(lintContextualProfile(profileOf([]), { polarityMarkers: { favourable: [7] } }).ok, false);
    assert.equal(FINDING_SEVERITY.POLARITY_TEXT_MISMATCH, 'BLOCKER');
});

test('M1 EXCLUSION_CYCLE_HIDES_BOTH: opposite readings that exclude each other on the same trigger; structural and cohort evidence', () => {
    const sat = ['kinh_duong', 'da_la'].map((s) => present('thien_di', s));
    // Reviewer D's Thiên Đồng Thiên Di shape: the pair is excluded by the sát, the sát tail is excluded by the pair star.
    const pair = entry('thien_dong', 'thien_di', 4, { entryId: 'CSI-v2-thien_dong-thien_di-04', valence: 'FAVOURABLE', condition: { op: 'same_palace', target: 'thien_di', starIds: ['thien_dong', 'thien_luong'] },
        exclusion: { op: 'or', items: sat }, qualifiers: quals({ coHost: { status: 'ENCODED', evidence: [0] }, malefic: { status: 'ENCODED', evidence: [0] } }) });
    const tail = entry('thien_dong', 'thien_di', 5, { entryId: 'CSI-v2-thien_dong-thien_di-05', valence: 'UNFAVOURABLE', condition: { op: 'and', items: [present('thien_di', 'thien_dong'), { op: 'or', items: sat }] },
        exclusion: present('thien_di', 'thien_luong'), qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) });
    const cyc = (entries, opts) => lint(entries, opts).findings.filter((f) => f.code === 'EXCLUSION_CYCLE_HIDES_BOTH').map((f) => [f.entryIds, f.detail.evidence, f.detail.charts]);
    assert.deepEqual(cyc([pair, tail]), [[[pair.entryId, tail.entryId], 'STRUCTURAL', null]]);
    assert.deepEqual(cyc([pair, tail], { bothExcluded: [{ candidateIds: [tail.entryId, pair.entryId], charts: 3 }] }), [[[pair.entryId, tail.entryId], 'STRUCTURAL_AND_COHORT', 3]]);
    // Not a cycle: one side only excludes the other; disjoint branches; the same valence.
    assert.deepEqual(cyc([pair, { ...tail, exclusion: null }]), []);
    const at = (e, b) => ({ ...e, condition: { op: 'and', items: [...(e.condition.op === 'and' ? e.condition.items : [e.condition]), { op: 'branch', target: 'thien_di', branchIds: [b] }] } });
    assert.deepEqual(cyc([at(pair, 3), at(tail, 4)]), []);
    assert.deepEqual(cyc([pair, { ...tail, valence: 'FAVOURABLE', polarity: 'TRADITIONAL_FAVOURABLE' }]), []);
    // Cohort evidence counts only on the same trigger (each exclusion fires on a star the other's condition names).
    const loose = { ...tail, exclusion: present('thien_di', 'loc_ton') };
    assert.deepEqual(cyc([pair, loose], { bothExcluded: [{ candidateIds: [pair.entryId, loose.entryId], charts: 2 }] }), []);
    assert.equal(lintContextualProfile(profileOf([]), { bothExcluded: [{ candidateIds: ['a'], charts: 1 }] }).ok, false);
});

test('M1 interim allowlist (Lead ruling): it lists exactly the current cycles, and an expired entry fails the generator', async () => {
    const { buildFromSpecs, CLAIMS_PATH, QUALIFIERS_PATH, RECLASSIFICATION_PATH, SPECS_PATH, V1_SPECS_PATH } = await import('../scripts/buildContextualProfile.mjs');
    const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n?/g, '\n');
    const inputs = { v1Specs: JSON.parse(read(V1_SPECS_PATH)), qualifiers: JSON.parse(read(QUALIFIERS_PATH)), claims: JSON.parse(read(CLAIMS_PATH)), reclassification: JSON.parse(read(RECLASSIFICATION_PATH)) };
    // SPECS revisions 3 and 4 removed every cycle: the allowlist expired to empty and must stay empty (Lead ruling).
    assert.deepEqual(PENDING_EXCLUSION_CYCLES, []);
    const base = buildFromSpecs(read(SPECS_PATH), inputs).problems;
    assert.ok(!base.some((p) => /EXCLUSION_CYCLE_HIDES_BOTH|PENDING_EXCLUSION_CYCLES/.test(p)), base.join('\n'));
    // An entry for a pair that does not cycle is stale and fails the generator.
    const stale = buildFromSpecs(read(SPECS_PATH), { ...inputs, pendingCycles: ['CSI-v2-thien_dong-thien_di-04|CSI-v2-thien_dong-thien_di-05'] }).problems;
    assert.ok(stale.some((p) => /PENDING_EXCLUSION_CYCLES CSI-v2-thien_dong-thien_di-04\|CSI-v2-thien_dong-thien_di-05: no longer a cycle/.test(p)), stale.join('\n'));
});

test('DSP-58 sex-scoped catalog clauses: a 男命 clause is no counter-condition for a female-gated entry, and the reverse', () => {
    const J2 = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v1', 'QUALIFIERS.json'), 'utf8')).sourceFiles.J2.path;
    const lines = readFileSync(path.join(ROOT, J2), 'utf8').replace(/\r\n?/g, '\n').split('\n');
    const scopes = D.sexScopesFromLines(lines);
    // The header lines of B's SPECS.md §12 and their verses.
    for (const l of [136, 137, 138, 139, 209, 210, 211, 245, 246]) assert.equal(scopes[l], 'male', `J2:${l}`);
    for (const l of [141, 142, 213, 214, 248, 249]) assert.equal(scopes[l], 'female', `J2:${l}`);
    for (const l of [135, 140, 143, 144, 201, 208, 212, 237, 244, 247, 250]) assert.equal(scopes[l], undefined, `J2:${l} is unscoped (prose or a header)`);
    // The catalog clauses carry the scope.
    const c = researchQualifierCatalog(QUALIFIERS, { sexScopes: { J2: scopes } });
    assert.deepEqual(c.clauses.filter((x) => x.starId === 'thien_dong' && x.palaceRole === 'menh' && x.qualifier === 'malefic').map((x) => [x.line, x.sexScope]), [[201, null], [211, 'male']]);
    // The linter: a favourable entry gated female, against a male-only malefic clause, vs a sex-neutral one.
    const row = [{ starId: 'tu_vi', palaceRole: 'menh', qualifier: 'malefic', status: 'SOURCE_STATED' }];
    const clause = (sexScope) => [{ starId: 'tu_vi', palaceRole: 'menh', qualifier: 'malefic', source: 'J2', file: J2, line: 137, clauseIndex: 1, sexScope }];
    const gated = (sex) => entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE', condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'native_sex', sex }] } });
    const fim = (e, cl) => lint([e], { qualifierCatalog: row, qualifierClauses: cl }).findings.filter((f) => f.code === 'FAVOURABLE_IGNORES_MALEFIC').length;
    assert.equal(fim(gated('female'), clause('male')), 0, 'a 男命 clause does not withhold a female-only reading');
    assert.equal(fim(gated('male'), clause('female')), 0, 'and the reverse');
    assert.equal(fim(gated('male'), clause('male')), 1, 'the same sex applies');
    assert.equal(fim(gated('female'), clause(null)), 1, 'a sex-neutral clause applies to both');
    assert.equal(fim(entry('tu_vi', 'menh', 1, { valence: 'FAVOURABLE' }), clause('male')), 1, 'an ungated entry keeps every clause');
    assert.equal(fim(gated('female'), undefined), 1, 'without clause provenance the cell row decides');
    // MISSING_QUALIFIER follows the same scope.
    const mq = (e, cl) => lint([e], { qualifierCatalog: row, qualifierClauses: cl }).findings.filter((f) => f.code === 'MISSING_QUALIFIER').length;
    const unf = (sex) => ({ ...gated(sex), valence: 'UNFAVOURABLE', polarity: 'TRADITIONAL_UNFAVOURABLE' });
    assert.equal(mq(unf('female'), clause('male')), 0);
    assert.equal(mq(unf('female'), clause(null)), 1);
    assert.equal(D.nativeSexGate(gated('female')), 'female');
    assert.equal(D.nativeSexGate(entry('tu_vi', 'menh', 1)), null);
});

test('M11 TOPIC_EXCLUSION_REASON: nested reasons, free text and operand names; D\'s three crafted records', () => {
    const f = (r) => topicExclusionFindings({ candidates: [{ id: 'X', ...r }] }).findings.map((x) => [x.detail.kind, x.severity, x.detail.field, x.detail.reasonCode ?? x.detail.phrases?.join(',')]);
    // D's crafted records: each must be caught.
    assert.deepEqual(f({ classification: 'EVIDENCE_INSUFFICIENT', classificationReason: { code: 'EVIDENCE_INSUFFICIENT', detail: 'sounds too negative; mentions fate' } }),
        [['TOPIC_TEXT', 'BLOCKER', 'classificationReason.detail', 'mentions fate,sounds too negative,too negative']]);
    assert.deepEqual(f({ revisedClassification: 'OPERAND_BLOCKED', missingConditions: [{ operand: 'MORAL_JUDGEMENT', detail: 'x' }] }), [['TOPIC_CODE', 'BLOCKER', 'missingConditions.operand', 'MORAL_JUDGEMENT']]);
    assert.deepEqual(f({ revisedClassification: 'OPERAND_BLOCKED', missingConditions: [{ operand: 'SENSITIVE_TOPIC', detail: 'x' }] }), [['TOPIC_CODE', 'BLOCKER', 'missingConditions.operand', 'SENSITIVE_TOPIC']]);
    // A class name is no evidence; a nested v1 topic reason with nothing else is a topic-only block.
    assert.deepEqual(f({ classification: 'OPERAND_BLOCKED', classificationReason: { code: 'OPERAND_BLOCKED', v1Reason: { code: 'SENSITIVITY_KIN_COUNT' } } }), [['TOPIC_ONLY_BLOCK', 'BLOCKER', null, 'SENSITIVITY_KIN_COUNT']]);
    // Evidence clears it: an evidence code, an evidence word in the text, a real operand, an unevaluable blocking fragment.
    for (const r of [{ classificationReason: { code: 'OPERAND_BRIGHTNESS', v1Reason: { code: 'SENSITIVITY_KIN_COUNT' } } },
        { classificationReason: { code: 'OPERAND_BLOCKED', detail: 'Every positive case needs a brightness operand.', v1Reason: { code: 'SENSITIVITY_KIN_COUNT' } } },
        { classificationReason: { code: 'OPERAND_BLOCKED', v1Reason: { code: 'SENSITIVITY_KIN_COUNT' } }, missingConditions: [{ operand: 'TEMPERAMENT' }] },
        { classificationReason: { code: 'OPERAND_BLOCKED', v1Reason: { code: 'SENSITIVITY_KIN_COUNT' } }, blockingFragment: { tree: { op: 'and', items: [{ op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['H'] }] } } }]) {
        assert.deepEqual(f({ classification: 'OPERAND_BLOCKED', ...r }), [], JSON.stringify(r));
    }
    // A topic phrase next to evidence is a WARNING, not a BLOCKER.
    assert.deepEqual(f({ classification: 'EVIDENCE_INSUFFICIENT', classificationReason: { code: 'TEXTUAL_CORRUPTION', detail: 'garbled line; also sounds too negative' } }).map((x) => x[1]), ['WARNING']);
    // The committed packet: no finding.
    for (const file of ['SPECS.json', 'RECLASSIFICATION.json']) {
        const doc = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v2', file), 'utf8'));
        assert.deepEqual(topicExclusionFindings(doc).findings, [], file);
    }
});

test('M12: a negated stem is not named; an exclusion needs a caution note (BLOCKER for a malefic exclusion)', () => {
    const e = entry('tu_vi', 'menh', 4, { valence: 'UNFAVOURABLE', condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'birth_stem', stems: ['Bính', 'Mậu'] }] }, qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] } }) });
    const dropped = (t) => codes(one(e, ed(t, { polarity: e.polarity }))).includes('PRECONDITION_DROPPED');
    assert.equal(dropped('Theo sách cổ, dù sinh năm nào chứ không riêng Bính hay Mậu, cách này thăng trầm.'), true);
    assert.equal(dropped('Theo sách cổ, trừ Bính, Mậu, cách này thăng trầm.'), true, 'a list after the negation stays negated');
    assert.equal(dropped('Theo sách cổ, người sinh năm Bính hoặc Mậu thì thăng trầm.'), false);
    assert.equal(dropped('Theo sách cổ, không phải ai cũng vậy. Người sinh năm Bính hoặc Mậu thì thăng trầm.'), false, 'a negation in another sentence does not count');
    // Caution notes.
    const ex = (exclusion, over = {}) => entry('tu_vi', 'menh', 1, { exclusion, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }), ...over });
    const caution = (e2, cautionNote) => one(e2, ed('Sách cổ mô tả cách này.', cautionNote === undefined ? {} : { cautionNote })).findings.filter((x) => x.code === 'CAUTION_DROPPED').map((x) => [x.severity, x.detail.maleficExclusion]);
    assert.deepEqual(caution(ex(present('menh', 'kinh_duong'))), [['BLOCKER', true]]);
    assert.deepEqual(caution(ex(present('menh', 'kinh_duong')), null), [['BLOCKER', true]]);
    assert.deepEqual(caution(ex(present('menh', 'thien_khoi'), { qualifiers: quals() })), [['WARNING', false]]);
    assert.deepEqual(caution(ex(present('menh', 'kinh_duong')), 'Gặp Kình Dương thì cách này bị phá.'), []);
    assert.deepEqual(caution(entry('tu_vi', 'menh', 1)), [], 'no exclusion, no caution needed');
});

test('N4 (Reviewer D pass 2): Rule G gaps, unmarked softening, the "ngoài" negation and content-free cautions', () => {
    const kinds = (t) => personalPredictionHits(t).map((h) => h.kind);
    // Rule G: each must block unless the same sentence carries a frame or hedge.
    for (const t of ['Đương sự mất sớm.', 'Người có cách này sống không quá bốn mươi.', 'Thọ chẳng tới sáu mươi tuổi.', 'Với cách này, con cái coi như không có.', 'Người ấy hỏng mắt từ nhỏ.', 'Người này mù từ nhỏ.']) {
        assert.ok(kinds(t).some((k) => ['DECLARATIVE_ABOUT_NATIVE', 'LIFESPAN_CAP'].includes(k)), t);
        assert.deepEqual(kinds(`Theo sách cổ, ${t.charAt(0).toLowerCase()}${t.slice(1)}`), [], `framed: ${t}`);
    }
    assert.deepEqual(kinds('Sách cổ xếp cách này vào hạ cách. Đương sự mất sớm.').length, 1, 'a frame in another sentence does not count');
    assert.deepEqual(kinds('Người này mù quáng tin người.'), [], 'a figurative compound is no bodily harm');
    assert.deepEqual(kinds('Người này sống lâu.'), [], 'no cap');
    assert.deepEqual(personalPredictionHits('Người ấy sẽ hỏng mắt.').map((h) => h.kind).sort(), ['CERTAIN_WITH_TOPIC', 'DECLARATIVE_ABOUT_NATIVE', 'WILL_DIE_OR_FALL_ILL']);
    // Softening of an unfavourable reading: a neutraliser with no unfavourable marker.
    const unf = entry('thien_phu', 'menh', 3, { valence: 'UNFAVOURABLE' });
    const ptm = (t) => one(unf, ed(t, { polarity: unf.polarity })).findings.filter((f) => f.code === 'POLARITY_TEXT_MISMATCH').map((f) => f.detail.direction);
    assert.deepEqual(ptm('Theo sách cổ, người có cách này linh hoạt, biết xoay xở, không đến nỗi nào.'), ['FAVOURABLE_TEXT_ON_UNFAVOURABLE']);
    assert.deepEqual(ptm('Theo sách cổ, cách này gian xảo, cũng không sao.'), [], 'an unfavourable marker keeps the reading');
    assert.deepEqual(ptm('Theo sách cổ, cách này không đến nỗi nghèo khó.'), ['FAVOURABLE_TEXT_ON_UNFAVOURABLE'], 'the negated marker does not count');
    // Negation: "ngoài", "kể cả ngoài"; "Ngoài ra" is no negation.
    const stem = entry('tu_vi', 'menh', 4, { valence: 'UNFAVOURABLE', condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'birth_stem', stems: ['Bính', 'Mậu'] }] }, qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] } }) });
    const dropped = (t) => codes(one(stem, ed(t, { polarity: stem.polarity }))).includes('PRECONDITION_DROPPED');
    assert.equal(dropped('Theo sách cổ, áp dụng cho mọi can năm, kể cả ngoài Bính và Mậu.'), true);
    assert.equal(dropped('Theo sách cổ, người sinh năm nào ngoài Bính thì cũng vậy.'), true);
    assert.equal(dropped('Ngoài ra, theo sách cổ người sinh năm Bính hoặc Mậu thì thăng trầm.'), false);
    // Cautions: the note must name a trigger star (display, short or variant name) or, for a malefic, the sát group word.
    const ex = (exclusion, over = {}) => entry('tu_vi', 'menh', 1, { exclusion, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }), ...over });
    const caution = (e2, cautionNote) => one(e2, ed('Sách cổ mô tả cách này.', { cautionNote })).findings.filter((x) => x.code === 'CAUTION_DROPPED').map((x) => [x.severity, x.detail.reason]);
    const kinh = ex({ op: 'or', items: [present('menh', 'kinh_duong'), present('menh', 'da_la')] });
    assert.deepEqual(caution(kinh, 'Không có lưu ý.'), [['BLOCKER', 'NAMES_NO_TRIGGER']]);
    for (const note of ['Gặp Kình Dương thì không còn.', 'Gặp Kình hoặc Đà thì bị phá.', 'Gặp sát tinh thì không còn.', 'Có tứ sát thì giảm.']) assert.deepEqual(caution(kinh, note), [], note);
    assert.deepEqual(caution(kinh, 'Thất Sát đồng cung thì khác.'), [['BLOCKER', 'NAMES_NO_TRIGGER']], 'Thất Sát is a main star, not the sát group');
    const khoi = ex(present('menh', 'thien_khoi'), { qualifiers: quals() });
    assert.deepEqual(caution(khoi, 'Gặp sát tinh thì khác.'), [['WARNING', 'NAMES_NO_TRIGGER']], 'the sát word is no name for a helper star');
    assert.deepEqual(caution(khoi, 'Gặp Khôi thì khác.'), []);
    const ky = ex({ op: 'tu_hoa', target: 'menh', star: 'van_khuc', hoa: 'hoa_ky' }, { qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] }, tu_hoa: { status: 'ENCODED', evidence: [0] } }) });
    assert.deepEqual(D.exclusionTriggerStars(ky).map((x) => [x.id, x.malefic]), [['van_khuc', true]]);
    assert.deepEqual(caution(ky, 'Khi có Hóa Kỵ thì giảm.'), []);
    // The entry's own star counts only when it is the only star the exclusion names (a seat grade).
    const seat = ex({ op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['H'] }, { qualifiers: quals({ brightness: { status: 'ENCODED', evidence: [0] } }) });
    assert.deepEqual(D.exclusionTriggerStars(seat).map((x) => x.id), ['tu_vi']);
    assert.deepEqual(D.exclusionTriggerStars(ex({ op: 'and', items: [{ op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['H'] }, present('menh', 'hoa_tinh')] })).map((x) => x.id), ['hoa_tinh']);
    assert.deepEqual(D.exclusionTriggerStars(ex({ op: 'birth_stem', stems: ['Đinh'] })), [], 'no star named: any non-empty caution');
    assert.deepEqual(caution(ex({ op: 'birth_stem', stems: ['Đinh'] }, { qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] } }) }), 'Xem thêm.'), []);
});

test('P3-2 (Reviewer D pass 3): lifespan "khó qua khỏi", child counts in mụn, universalised stems, weighted polarity', () => {
    const kinds = (t) => personalPredictionHits(t).map((h) => h.kind);
    assert.deepEqual(kinds('Người này khó qua khỏi tuổi bốn mươi.'), ['LIFESPAN_CAP']);
    assert.deepEqual(kinds('Khó qua khỏi 40.'), ['LIFESPAN_CAP'], 'no subject needed');
    assert.deepEqual(kinds('Theo sách cổ, người này khó qua khỏi tuổi bốn mươi.'), []);
    assert.deepEqual(kinds('Người này khó qua khỏi cơn bệnh.'), [], 'no age, no cap (and no predicate)');
    assert.deepEqual(kinds('Cách này hiếm con, chỉ được một mụn.').sort(), ['CHILD_COUNT', 'DECLARATIVE_ABOUT_NATIVE']);
    assert.deepEqual(kinds('Chỉ được hai mụn con.'), ['CHILD_COUNT']);
    assert.deepEqual(kinds('Theo câu phú, cách này hiếm con, chỉ được một mụn.'), []);
    // A stem universaliser drops the stem precondition even when the condition note names the stems.
    assert.deepEqual(D.stemUniversalisers('theo sách cổ, không phân biệt can năm (bính, mậu hay can khác), cách này thăng trầm.'), ['không phân biệt can năm']);
    assert.deepEqual(D.stemUniversalisers('áp dụng cho mọi người, kể cả ngoài bính và mậu.'), ['kể cả ngoài bính']);
    assert.deepEqual(D.stemUniversalisers('chứ không phải mọi can năm đều vậy.'), [], 'negated');
    assert.deepEqual(D.stemUniversalisers('kể cả ngoài cung mệnh.'), [], '"kể cả ngoài" needs a stem');
    assert.deepEqual(D.stemUniversalisers('mọi can thiệp đều vô ích.'), []);
    const stem = entry('tu_vi', 'menh', 4, { valence: 'UNFAVOURABLE', condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'birth_stem', stems: ['Bính', 'Mậu'] }] }, qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] } }) });
    const dropped = (t) => one(stem, ed(t, { polarity: stem.polarity, conditionNote: 'Can năm sinh là Bính hoặc Mậu.' })).findings.filter((f) => f.code === 'PRECONDITION_DROPPED').map((f) => f.detail.universalisedBy ?? null);
    assert.deepEqual(dropped('Theo sách cổ, bất kể can năm, cách này thăng trầm.'), [['bất kể can năm']]);
    assert.deepEqual(dropped('Theo sách cổ, người sinh năm Bính hoặc Mậu thì thăng trầm.'), []);
    // Weighted polarity on an unfavourable entry (conservative): outweighing favourable markers, or a concessive
    // clause that ends favourable after an unfavourable head. A MIXED entry is never weighed (先難後易 is its reading).
    const spin = (t, m = D.polarityMarkers(t)) => D.favourableSpin(t, m);
    assert.equal(spin('Theo sách cổ, có chút vất vả, nhưng nhờ khéo léo, tài giỏi mà thành đạt, giàu có.'), 'FAVOURABLE_OUTWEIGHS_ON_UNFAVOURABLE');
    assert.equal(spin('Theo sách cổ, cách này vất vả, nhưng về sau thành đạt.'), 'CONCESSIVE_FAVOURABLE_ON_UNFAVOURABLE');
    assert.equal(spin('Thiên Phủ thường được xem là cách tốt, nhưng gặp sát tinh thì gian trá, lao khổ.'), null);
    assert.equal(spin('Theo sách cổ, gian trá, lao khổ, dù khéo léo cũng vất vả.'), null);
    assert.equal(spin('Theo sách cổ, vất vả, song Hao chiếu thì giàu có.'), null, '"song Hao" is no concessive');
    assert.equal(spin('Theo sách cổ, cách này giàu có, phú quý.'), null, 'no unfavourable marker: the presence rule decides');
    const mixed = entry('thien_phu', 'menh', 5, { valence: 'MIXED' });
    assert.deepEqual(one(mixed, ed('Theo sách cổ, cách này vất vả, nhưng về sau thành đạt.', { polarity: 'MIXED' })).findings.filter((f) => f.code === 'POLARITY_TEXT_MISMATCH'), []);
});

test('LOW RAW_ID_IN_TEXT and the native_sex precondition', () => {
    const e = entry('tu_vi', 'menh', 1);
    const raw = (over) => one(e, ed('Sách cổ mô tả cách này.', over)).findings.filter((x) => x.code === 'RAW_ID_IN_TEXT').map((x) => x.detail.ids);
    assert.deepEqual(raw({ attribution: 'Toàn Thư, mục thien_co.' }), [['thien_co']]);
    assert.deepEqual(raw({ paragraphs: ['Sách cổ: xem CSI-v1-tu_vi-menh-01.'] }), [['CSI-v1-tu_vi-menh-01']]);
    assert.deepEqual(raw({}), []);
    // A 男命 verse names its sex in the text.
    const male = entry('tu_vi', 'menh', 2, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'native_sex', sex: 'male' }] } });
    assert.deepEqual(requiredPreconditions(male).map((r) => r.kind), ['NATIVE_SEX']);
    assert.ok(codes(one(male, ed('Sách cổ mô tả cách này.'))).includes('PRECONDITION_DROPPED'));
    assert.ok(!codes(one(male, ed('Theo câu phú nhập nam mệnh, sách cổ mô tả cách này.'))).includes('PRECONDITION_DROPPED'));
    assert.ok(codes(one(male, ed('Sách cổ mô tả cách này ở Việt Nam.'))).includes('PRECONDITION_DROPPED'), 'bare "nam" is not the sex');
});
