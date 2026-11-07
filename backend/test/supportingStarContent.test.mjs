// Supporting Star Knowledge V1 public content (backend/src/knowledge/stars/supportingStarContent.js): derivation,
// shape and limits of contract section 3, dispute flags, digest. Records are SYNTHETIC placeholders
// (test/fixtures/supportingStarFixtures.mjs), never research or editorial content.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getStarById } from '../src/engine/starCatalog.js';
import { canonicalJson as v2Canonical, contentDigestOf as v2Digest, isSafeText as v2SafeText } from '../src/knowledge/stars/starContent.js';
import {
    ATTRIBUTE_KEYS, CLASSIFICATION_VALUES, DIPPER_VALUES, isSupportingSafeText, supportingReleaseContentProblems, SECTION_KEYS, SECTION_TITLES, SUPPORTING_CONTENT_VERSION, SUPPORTING_LIBRARY_ID,
    SUPPORTING_LIBRARY_SCHEMA, SUPPORTING_STAR_IDS, SUPPORTING_STAR_PROFILE, THEME_POLARITIES, buildSupportingPublicContent,
    canonicalJson, contentDigestOf, supportingDisputedMarkers, supportingPublicContentProblems
} from '../src/knowledge/stars/supportingStarContent.js';
import { STAR_IDS } from '../src/knowledge/stars/starContent.js';
import { syntheticRecord, withDerived } from './fixtures/supportingStarFixtures.mjs';

const clone = (value) => JSON.parse(JSON.stringify(value));

test('constants: library identity, cohort order, catalog ids, no overlap with the 14 main stars', () => {
    assert.equal(SUPPORTING_LIBRARY_ID, 'supporting-stars-v1');
    assert.equal(SUPPORTING_LIBRARY_SCHEMA, 'b3.supporting-star-library/1');
    assert.equal(SUPPORTING_CONTENT_VERSION, 'supporting-stars-v1');
    assert.deepEqual(SUPPORTING_STAR_IDS, ['loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'van_khuc', 'thien_ma', 'ta_phu', 'huu_bat']);
    assert(Object.isFrozen(SUPPORTING_STAR_IDS));
    for (const id of SUPPORTING_STAR_IDS) assert.equal(getStarById(id)?.category, 'phu_tinh', id);
    assert.deepEqual(SUPPORTING_STAR_IDS.filter((id) => STAR_IDS.includes(id)), []);
    assert.deepEqual(SECTION_KEYS, ['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations']);
    assert.deepEqual(SECTION_TITLES, { overview: 'Tổng quan', favourable: 'Ý nghĩa cát', unfavourable: 'Ý nghĩa hung', conditions: 'Điều kiện và tương tác', disputes: 'Khác biệt nguồn', limitations: 'Giới hạn' });
    assert.deepEqual(CLASSIFICATION_VALUES, ['cat_tinh', 'sat_tinh', 'trung_tinh', 'unclassified']);
    assert.deepEqual(THEME_POLARITIES, ['favourable', 'unfavourable', 'neutral']);
    assert.deepEqual(ATTRIBUTE_KEYS, ['element', 'dipper', 'transformation']);
    assert.equal(canonicalJson, v2Canonical, 'the V2 canonical JSON is reused, not copied');
    assert.equal(contentDigestOf, v2Digest, 'the V2 digest is reused, not copied');
    assert.equal(SUPPORTING_STAR_PROFILE.buildPublicContent, buildSupportingPublicContent);
});

test('derivation: fixed section order, string or list normalised to paragraphs, facts per contract', () => {
    const record = syntheticRecord('loc_ton', { disputed: false });
    const content = buildSupportingPublicContent(record);
    assert.deepEqual(Object.keys(content), ['sections', 'facts']);
    assert.deepEqual(content.sections.map((s) => s.key), ['overview', 'favourable', 'unfavourable', 'conditions', 'limitations'], 'no disputes section without disputes');
    for (const section of content.sections) {
        assert.deepEqual(Object.keys(section), ['key', 'titleVi', 'paragraphs']);
        assert.equal(section.titleVi, SECTION_TITLES[section.key]);
    }
    assert.deepEqual(content.sections[0].paragraphs, [record.editorial.overviewVi], 'a string is one paragraph');
    assert.deepEqual(content.sections[2].paragraphs, record.editorial.unfavourableVi, 'unfavourable meanings are kept');
    assert.deepEqual(content.facts, {
        classification: { value: 'sat_tinh', groupVi: 'Nhóm thử nghiệm', disputed: false },
        aliases: [record.aliases[0].name],
        attributes: { element: { valuesVi: ['Thổ'], disputed: false }, dipper: { value: 'bac_dau', disputed: false } },
        themes: [
            { key: 'fixture_favourable', labelVi: record.themes[0].labelVi, polarity: 'favourable', conditional: true, disputed: false },
            { key: 'fixture_unfavourable', labelVi: record.themes[1].labelVi, polarity: 'unfavourable', conditional: false, disputed: false }
        ]
    });
    assert.deepEqual(supportingPublicContentProblems(content), []);
    // Only attribute keys the record has are carried; none at all is an empty object.
    assert.deepEqual(buildSupportingPublicContent(syntheticRecord('da_la')).facts.attributes, {});
    assert.deepEqual(buildSupportingPublicContent(syntheticRecord('hoa_tinh')).facts.attributes, { transformation: { termVi: 'Biến thể thử nghiệm', disputed: false } });
    assert.equal(buildSupportingPublicContent(syntheticRecord('thien_ma')).facts.classification.groupVi, null);
    // Nothing internal is carried.
    const text = JSON.stringify(content);
    for (const marker of ['recordId', 'supporting-stars-v1.', 'nameHan', '星', 'evidence', 'confidence', 'sourceRevision', 'synthetic dispute', 'fixture-source', 'secondReview']) assert(!text.includes(marker), marker);
});

test('disputes: section and flags from affects and editorialAffects; non-flagging kinds flag nothing', () => {
    const record = syntheticRecord('kinh_duong', { disputed: true });
    const content = buildSupportingPublicContent(record);
    assert.deepEqual(content.sections.map((s) => s.key), SECTION_KEYS);
    assert.deepEqual(content.sections[4].paragraphs, record.editorial.disputesVi);
    assert.equal(content.facts.classification.disputed, true);
    assert.deepEqual(content.facts.themes.map((t) => t.disputed), [false, true]);
    assert.deepEqual([...supportingDisputedMarkers(record)].sort(), ['classification', 'theme:fixture_unfavourable']);
    // A textual variant keeps the disputes section (it is a dispute record) but flags nothing.
    const variant = clone(record); variant.disputedReadings[0].editorialKind = 'textual_variant';
    const vc = buildSupportingPublicContent(variant);
    assert.equal(vc.sections.some((s) => s.key === 'disputes'), true);
    assert.equal(vc.facts.classification.disputed, false);
    assert.deepEqual(vc.facts.themes.map((t) => t.disputed), [false, false]);
    // The record's own classification flag can add a dispute, never remove one.
    const own = clone(variant); own.classification.disputed = true;
    assert.equal(buildSupportingPublicContent(own).facts.classification.disputed, true);
    // Attribute markers.
    const attr = syntheticRecord('loc_ton', { disputed: false }); attr.disputedReadings = [{ affects: ['element', 'dipper'] }]; attr.editorial.disputesVi = 'Đoạn khác biệt.';
    assert.deepEqual(buildSupportingPublicContent(attr).facts.attributes, { element: { valuesVi: ['Thổ'], disputed: true }, dipper: { value: 'bac_dau', disputed: true } });
    // Disputes are never dropped silently: disputes without text, or text without disputes, cannot be derived.
    const noText = clone(record); noText.editorial.disputesVi = [];
    assert.throws(() => buildSupportingPublicContent(noText), /disputesVi/);
    const noDispute = syntheticRecord('da_la', { disputed: false }); noDispute.editorial.disputesVi = 'Đoạn lạc chỗ.';
    assert.throws(() => buildSupportingPublicContent(noDispute), /without disputed readings/);
});

test('derivation refuses records it cannot derive honestly', () => {
    const base = syntheticRecord('loc_ton');
    const throwsFor = (edit) => { const r = clone(base); edit(r); assert.throws(() => buildSupportingPublicContent(r)); };
    throwsFor((r) => { r.attributes.brightness = { value: 'mieu' }; });
    throwsFor((r) => { r.attributes.governs = { palaceIds: ['menh'] }; });
    throwsFor((r) => { r.editorial.overviewVi = 42; });
    throwsFor((r) => { delete r.editorial; });
    throwsFor((r) => { r.themes = null; });
});

test('digest: deterministic, changes with any public text, ignores internal fields', () => {
    const a = syntheticRecord('van_xuong');
    const b = syntheticRecord('van_xuong');
    assert.equal(a.contentDigest, b.contentDigest);
    assert.match(a.contentDigest, /^[a-f0-9]{64}$/);
    b.editorial.unfavourableVi = [`${b.editorial.unfavourableVi[0]} Bổ sung.`];
    assert.notEqual(withDerived(b).contentDigest, a.contentDigest);
    const c = syntheticRecord('van_xuong'); c.themes[1].polarity = 'neutral';
    assert.notEqual(withDerived(c).contentDigest, a.contentDigest, 'a polarity change is a content change');
    const d = syntheticRecord('van_xuong'); d.sourceFamilies = ['other']; d.themes[0].confidence = 'MEDIUM'; d.nameHan = '文昌';
    assert.equal(withDerived(d).contentDigest, a.contentDigest, 'internal fields are not public content');
});

test('problems: shape, order, titles, limits, safe text, unknown keys', () => {
    const good = buildSupportingPublicContent(syntheticRecord('kinh_duong'));
    assert.deepEqual(supportingPublicContentProblems(good), []);
    const problems = (edit) => { const c = clone(good); edit(c); return supportingPublicContentProblems(c).join('\n'); };
    const cases = [
        [(c) => { c.extra = 1; }, /exactly sections and facts/],
        [(c) => { c.sections = 'x'; }, /sections must be an array/],
        [(c) => { c.sections.reverse(); }, /in that order/],
        [(c) => { c.sections.splice(1, 1); }, /in that order/],
        [(c) => { c.sections.splice(5, 1); }, /in that order/],
        [(c) => { c.sections.push(clone(c.sections[0])); }, /in that order/],
        [(c) => { c.sections[0].titleVi = 'Khác'; }, /fixed title/],
        [(c) => { c.sections[0].note = 'x'; }, /exactly key, titleVi/],
        [(c) => { c.sections[0].paragraphs = []; }, /1-8 paragraphs/],
        [(c) => { c.sections[0].paragraphs = Array.from({ length: 9 }, () => 'Đoạn.'); }, /1-8 paragraphs/],
        [(c) => { c.sections[0].paragraphs = ['x'.repeat(4001)]; }, /paragraph 0/],
        [(c) => { c.sections[0].paragraphs = ['<b>x</b>']; }, /paragraph 0/],
        [(c) => { c.sections[0].paragraphs = ['Đoạn\u0000ẩn']; }, /paragraph 0/],
        [(c) => { c.sections[0].paragraphs = ['   ']; }, /paragraph 0/],
        [(c) => { c.sections[0].paragraphs = [42]; }, /paragraph 0/],
        [(c) => { c.sections.forEach((s) => { s.paragraphs = Array.from({ length: 2 }, () => 'x'.repeat(2001)); }); }, /exceed 24000/],
        [(c) => { delete c.facts.aliases; }, /facts must have exactly/],
        [(c) => { c.facts.classification.value = 'hung_tinh'; }, /classification invalid/],
        [(c) => { c.facts.classification.groupVi = 'x'.repeat(81); }, /classification invalid/],
        [(c) => { c.facts.classification.disputed = 'no'; }, /classification invalid/],
        [(c) => { c.facts.aliases = Array.from({ length: 9 }, () => 'Tên'); }, /aliases invalid/],
        [(c) => { c.facts.aliases = ['x'.repeat(41)]; }, /aliases invalid/],
        [(c) => { c.facts.attributes.brightness = { value: 'mieu', disputed: false }; }, /only element, dipper, transformation/],
        [(c) => { c.facts.attributes.element = { valuesVi: [], disputed: false }; }, /element invalid/],
        [(c) => { c.facts.attributes.dipper = { value: 'Bắc Đẩu', disputed: false }; }, /dipper invalid/],
        [(c) => { c.facts.attributes.transformation = { termVi: null, disputed: false }; }, /transformation invalid/],
        [(c) => { c.facts.attributes.transformation = { termVi: 'x'.repeat(81), disputed: false }; }, /transformation invalid/],
        [(c) => { c.facts.attributes.dipper = { value: 'tay_dau', disputed: false }; }, /dipper invalid/],
        [(c) => { c.facts.attributes.dipper = { value: ['bac_dau'], disputed: false }; }, /dipper invalid/],
        [(c) => { c.facts.attributes.element = { valuesVi: ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'], disputed: false }; }, /element invalid/],
        [(c) => { c.facts.attributes.element = { valuesVi: ['x'.repeat(21)], disputed: false }; }, /element invalid/],
        [(c) => { c.sections[0].paragraphs = ['Đoạn\u0085ẩn']; }, /paragraph 0/],
        [(c) => { c.sections[0].paragraphs = ['Đoạn\u009fẩn']; }, /paragraph 0/],
        [(c) => { c.facts.themes[0].labelVi = 'Nhãn\u0080'; }, /themes invalid/],
        [(c) => { c.facts.aliases = ['Tên\u0090']; }, /aliases invalid/],
        [(c) => { c.facts.classification.groupVi = 'Nhóm\u0081'; }, /classification invalid/],
        [(c) => { c.facts.attributes.element = { valuesVi: ['Kim\u0082'], disputed: false }; }, /element invalid/],
        [(c) => { c.facts.attributes.transformation = { termVi: 'Hóa\u0083', disputed: false }; }, /transformation invalid/],
        [(c) => { c.facts.themes = []; }, /themes invalid/],
        [(c) => { c.facts.themes = Array.from({ length: 17 }, (_, i) => ({ ...c.facts.themes[0], key: `key_${i}_x` })); }, /themes invalid/],
        [(c) => { c.facts.themes[0].polarity = 'cautionary'; }, /themes invalid/],
        [(c) => { c.facts.themes[0].conditional = 'yes'; }, /themes invalid/],
        [(c) => { c.facts.themes[0].labelVi = 'x'.repeat(201); }, /themes invalid/],
        [(c) => { c.facts.themes[0].key = ['abc_key']; }, /themes invalid/],
        [(c) => { c.facts.themes[0].evidence = []; }, /themes invalid/],
        [(c) => { c.facts.themes[1].key = c.facts.themes[0].key; }, /duplicate key/]
    ];
    for (const [edit, pattern] of cases) assert.match(problems(edit), pattern, edit.toString());
    // Boundaries that pass: 8 paragraphs, 4000 characters, 6 x 4000 = 24000 in total, 16 themes, 8 aliases.
    assert.equal(problems((c) => { c.sections[0].paragraphs = Array.from({ length: 8 }, () => 'Đoạn.'); }), '');
    assert.equal(problems((c) => { c.sections.forEach((s) => { s.paragraphs = ['x'.repeat(4000)]; }); }), '');
    assert.equal(problems((c) => { c.facts.themes = Array.from({ length: 16 }, (_, i) => ({ ...c.facts.themes[0], key: `key_${i}_x` })); }), '');
    assert.equal(problems((c) => { c.facts.aliases = Array.from({ length: 8 }, () => 'x'.repeat(40)); }), '');
    for (const value of DIPPER_VALUES) assert.equal(problems((c) => { c.facts.attributes.dipper = { value, disputed: false }; }), '', value);
    assert.deepEqual(DIPPER_VALUES, ['nam_dau', 'bac_dau', 'nam_bac_dau', 'trung_thien_nam_bac_dau', 'unspecified']);
    assert.equal(problems((c) => { c.facts.attributes.element = { valuesVi: ['Kim', 'Mộc', 'Thủy', 'x'.repeat(20)], disputed: false }; }), '');
    assert.equal(problems((c) => { c.facts.classification.groupVi = null; }), '');
    assert.equal(problems((c) => { c.sections[0].paragraphs = ['Dòng một\nDòng hai\tcột\r ẩ ÿ']; }), '', 'tab/LF/CR and Latin-1 letters are fine');
    // Main-star text rule unchanged: the V2 isSafeText still accepts C1; the supporting one refuses it.
    assert.equal(v2SafeText('a\u0085b', 10), true);
    assert.equal(isSupportingSafeText('a\u0085b', 10), false);
    for (const bad of [null, [], 'x', { sections: [] }]) assert.notDeepEqual(supportingPublicContentProblems(bad), [], String(bad));
});

test('release-boundary check: public content with any Han character is not releasable, the shape check is unchanged', () => {
    const clean = buildSupportingPublicContent(withDerived(syntheticRecord('loc_ton', { disputed: false })));
    assert.deepEqual(supportingReleaseContentProblems(clean), []);
    const dirty = JSON.parse(JSON.stringify(clean));
    dirty.sections[0].paragraphs[0] += ' (\u535a\u58eb)';
    assert.deepEqual(supportingPublicContentProblems(dirty), [], 'the shape check alone still accepts it (registered pre-revision records compose)');
    assert.deepEqual(supportingReleaseContentProblems(dirty), ['public content must not carry Han source text']);
    const inFacts = JSON.parse(JSON.stringify(clean));
    inFacts.facts.themes[0].labelVi = 'Nhãn \u535a';
    assert.notDeepEqual(supportingReleaseContentProblems(inFacts), []);
});
