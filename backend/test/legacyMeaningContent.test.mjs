import assert from 'node:assert/strict';
import {
    loadLegacyMeaningContent, toPalaceRows, toStarRows, validateLegacyPalaceContent, validateLegacyStarContent
} from '../src/db/legacyMeaningContent.js';
import { listCatalogStars, resolveStar } from '../src/engine/starCatalog.js';
import {
    buildPalaceLookup, FUNCTION_ID_BY_CHART_LABEL, getPalaceById, listFunctionPalaces, PALACE_FUNCTION_ORDER, resolvePalace
} from '../src/engine/palaceCatalog.js';
import { FUNCTION_BY_LABEL } from '../src/engine/normalizeChart.js';
import { PALACE_FUNCTIONS } from '../src/interpretation/pipeline.js';
import { PALACE_FUNCTION_IDS } from '../src/knowledge/validateKnowledge.js';
import { CUNG_CHUC } from '../src/engine/constants.js';
import recordIndex from '../../docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json' with { type: 'json' };

const clone = (value) => JSON.parse(JSON.stringify(value));
const content = loadLegacyMeaningContent();

// --- Palace identity: one registry, reused by every former duplicate ---
assert.deepEqual(PALACE_FUNCTION_ORDER, [
    'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
    'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'
]);
assert.equal(FUNCTION_BY_LABEL, FUNCTION_ID_BY_CHART_LABEL);
assert.deepEqual(PALACE_FUNCTIONS, [...PALACE_FUNCTION_ORDER]);
assert.deepEqual([...PALACE_FUNCTION_IDS], [...PALACE_FUNCTION_ORDER]);
// The chart engine's labels are exactly the catalog chart labels.
assert.deepEqual([...CUNG_CHUC].sort(), listFunctionPalaces().map((p) => p.chartLabel).sort());
// Every research palaceId resolves; research uses no id the catalog lacks.
for (const record of recordIndex.records) {
    if (record.subject.palaceId) assert.equal(getPalaceById(record.subject.palaceId)?.kind, 'function', record.recordId);
}
assert.equal(resolvePalace('phụ mẫu').palaceId, 'phu_mau');
assert.equal(resolvePalace('PHỤ MẪU').palaceId, 'phu_mau');
assert.equal(resolvePalace('  Tật Ách ').palaceId, 'tat_ach');
assert.equal(resolvePalace('Mệnh / Thân'), null, 'combined overlay labels are not a single palace');
// Thân is an overlay, never a 13th function palace.
assert.equal(resolvePalace('THÂN').kind, 'overlay');
assert.ok(!PALACE_FUNCTION_ORDER.includes('than'));
assert.equal(resolvePalace('Giao Hữu'), null, 'no invented aliases');
assert.throws(() => buildPalaceLookup([
    { palaceId: 'a', canonicalName: 'A', chartLabel: 'A1' },
    { palaceId: 'a', canonicalName: 'B', chartLabel: 'B1' }
]), /Trùng palaceId/);
assert.throws(() => buildPalaceLookup([
    { palaceId: 'a', canonicalName: 'Mệnh', chartLabel: 'X' },
    { palaceId: 'b', canonicalName: 'MỆNH', chartLabel: 'Y' }
]), /Trùng khóa/);

// --- Star identity: research star ids and legacy content agree with the existing catalog ---
for (const record of recordIndex.records) {
    if (record.subject.starId) assert.equal(listCatalogStars().some((s) => s.starId === record.subject.starId), true, record.recordId);
}
assert.equal(resolveStar('Tả Phụ').canonicalName, 'Tả Phù', 'supported spelling alias');
assert.equal(resolveStar('Thiên Riêu').status, 'unknown', 'Diêu/Riêu is not normalized without a decision');
assert.notEqual(resolveStar('Thiên Không').starId, resolveStar('Địa Không').starId);

// --- Legacy content: shape, identity and the facts the old seed carried ---
assert.equal(validateLegacyStarContent(content.stars).ok, true);
assert.equal(validateLegacyPalaceContent(content.palaces).ok, true);
const MAJOR = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Thái Âm', 'Vũ Khúc', 'Thiên Đồng', 'Thiên Phủ',
    'Liêm Trinh', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'];
for (const name of MAJOR) assert.ok(content.stars.stars.some((s) => s.name === name && s.group === 'chinh_tinh'), name);
assert.equal(content.stars.stars.length, 19);
assert.equal(content.palaces.palaces.length, 13);
assert.equal(content.stars.verification.expertVerified, false);
assert.equal(content.stars.provenance.historicalSourceReferences, 'none_established');
// Engine-visible elements are pinned to the pre-refactor starCatalog map (30c439a): a content edit cannot change
// normalized chart output silently.
assert.deepEqual(Object.fromEntries(listCatalogStars().filter((s) => s.element).map((s) => [s.displayName, s.element])), {
    'Tử Vi': 'Thổ', 'Thiên Cơ': 'Mộc', 'Thái Dương': 'Hỏa', 'Thái Âm': 'Thủy', 'Vũ Khúc': 'Kim', 'Thiên Đồng': 'Thủy',
    'Thiên Phủ': 'Thổ', 'Liêm Trinh': 'Hỏa', 'Tham Lang': 'Mộc', 'Cự Môn': 'Thủy', 'Thiên Tướng': 'Thủy',
    'Thiên Lương': 'Thổ', 'Thất Sát': 'Kim', 'Phá Quân': 'Thủy', 'Lộc Tồn': 'Thổ'
});
// Catalog element now comes from the same file (no second hand-maintained copy).
for (const star of content.stars.stars) {
    assert.equal(resolveStar(star.name).element, star.element || null, star.name);
}

// Row conversion restores the legacy palace keys the meaning API looks up.
const tuVi = toStarRows(content.stars).find((r) => r.name === 'Tử Vi');
assert.deepEqual(Object.keys(tuVi.palace_meanings), ['Mệnh', 'Phụ Mẫu', 'Quan Lộc', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'default']);
assert.equal(tuVi.palace_meanings['Phụ Mẫu'], 'Cha mẹ có uy quyền, có danh chức. Trong gia đình cha mẹ là người nghiêm khắc nhưng thương con.');
assert.equal(tuVi.rules.length, 2);
assert.deepEqual(toStarRows(content.stars).find((r) => r.name === 'Thiên Cơ').rules, []);
const than = toPalaceRows(content.palaces).find((r) => r.palace_name === 'THÂN');
assert.equal(than.short_name, 'Cung Thân');

// --- Negative validation ---
function starErrors(mutate) {
    const doc = clone(content.stars);
    mutate(doc);
    return validateLegacyStarContent(doc).errors.join('\n');
}
function palaceErrors(mutate) {
    const doc = clone(content.palaces);
    mutate(doc);
    return validateLegacyPalaceContent(doc).errors.join('\n');
}
assert.match(starErrors((d) => { d.schemaVersion = 'b3.legacy-star-meanings/2'; }), /schemaVersion/);
assert.match(starErrors((d) => { d.stars.push(clone(d.stars[0])); }), /trùng starId/);
assert.match(starErrors((d) => { d.stars[0].starId = 'thien_co'; }), /khác catalog/);
assert.match(starErrors((d) => { d.stars[0].name = 'Tử Vì'; }), /không phải tên chuẩn/);
assert.match(starErrors((d) => { d.stars[0].name = 'Tả Phụ'; d.stars[0].starId = 'ta_phu'; }), /không phải tên chuẩn/, 'aliases are not stored names');
assert.match(starErrors((d) => { d.stars[0].palaceMeanings.than = 'x'; }), /khóa cung không hợp lệ "than"/);
assert.match(starErrors((d) => { d.stars[0].palaceMeanings['Phụ Mẫu'] = 'x'; }), /khóa cung không hợp lệ/);
assert.match(starErrors((d) => { d.stars[0].palaceMeanings.menh = '  '; }), /rỗng/);
assert.match(starErrors((d) => { d.stars[0].extra = 1; }), /không hỗ trợ "extra"/);
assert.match(starErrors((d) => { delete d.stars[0].rules; }), /thiếu trường "rules"/);
assert.match(starErrors((d) => { d.verification.expertVerified = true; }), /expertVerified/);
assert.match(starErrors((d) => { d.verification.status = 'expert_verified'; }), /verification.status/);
assert.match(starErrors((d) => { d.provenance.historicalSourceReferences = 'quanshu'; }), /historicalSourceReferences/);
assert.match(starErrors((d) => { d.contentOrigin = 'research_record'; }), /contentOrigin/);
assert.match(palaceErrors((d) => { d.palaces[1].palaceId = 'menh'; }), /trùng palaceId|khác catalog/);
assert.match(palaceErrors((d) => { d.palaces[0].palaceName = 'Mệnh'; }), /khác catalog/);
assert.match(palaceErrors((d) => { d.palaces[0].keywords = 'mệnh'; }), /keywords/);
assert.equal(validateLegacyStarContent(null).ok, false);
assert.equal(validateLegacyPalaceContent([]).ok, false);

console.log('legacy meaning content: identities, row mapping and negative validation passed');
