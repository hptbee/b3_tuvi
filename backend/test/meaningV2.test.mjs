// Synthetic validation/security cases and engineering scope/provenance regressions; no source approval.
import assert from 'node:assert/strict';
import { loadLegacyMeaningContent, toStarRows } from '../src/db/legacyMeaningContent.js';
import { parseStar, parsePalace, validateMeaningQuery, projectStarMeaning, projectPalaceMeaning } from '../src/routes/meaningV2.js';

assert.equal(parseStar('  tử   vi (m) '), 'Tử Vi');
assert.equal(parseStar('Tả Phụ'), 'Tả Phù');
assert.equal(parseStar('Không Có'), null);
assert.equal(parsePalace('  TÀI   BẠCH / thân  ').requested, 'TÀI BẠCH / thân');
assert.deepEqual(parsePalace('Mệnh/Thân').entries.map((p) => p.palaceId), ['menh', 'than']);
for (const value of [null, [], '', 'Tử Vi<script>', 'Tử/Vi', 'Tử Vi (X)', 'Tử Vi (M) (H)', 'a'.repeat(121), '\ud800', 'Tử\nVi', 'Tử\u0000Vi', 'Tử Vi\u202e']) {
    assert.throws(() => parseStar(value), { code: 'INVALID_NAME' }, JSON.stringify(value));
}
assert.equal(parseStar('a'.repeat(120)), null);
for (const value of ['', 'Không Có', 'Thân/Mệnh', 'Thân/Thân', 'Mệnh/Mệnh', 'Mệnh/Thân/Thân', 'Mệnh/', 'Mệnh\t', '__proto__']) {
    assert.throws(() => parsePalace(value), { code: 'INVALID_PALACE' }, JSON.stringify(value));
}
assert.throws(() => validateMeaningQuery({ palace: ['Mệnh', 'Thân'] }), { code: 'INVALID_PALACE' });
assert.throws(() => validateMeaningQuery({ source: 'research' }), { code: 'INVALID_QUERY' });
assert.throws(() => validateMeaningQuery({ palace: 'Mệnh' }, false), { code: 'INVALID_QUERY' });
const content = loadLegacyMeaningContent();
const row = toStarRows(content.stars).find((star) => star.name === 'Tử Vi');
const specific = projectStarMeaning(row, row.name, parsePalace('Mệnh'));
assert.equal(specific.meta.kind, 'PALACE_SPECIFIC_MEANING');
assert.equal(specific.text, row.palace_meanings['Mệnh']);
assert.equal(specific.meta.contentSchema, content.stars.schemaVersion);
const unavailable = projectStarMeaning({ ...row, palace_meanings: { ...row.palace_meanings, 'Mệnh': 'Custom content' } }, row.name, parsePalace('Mệnh'));
assert.equal(unavailable.meta.kind, 'UNAVAILABLE');
assert.equal(unavailable.text, null);
for (const key of ['verificationStatus', 'contentVersion', 'contentOrigin', 'contentSchema', 'releaseChannel', 'expertVerified', 'sourceReview']) assert.equal(unavailable.meta[key], null);
assert.equal(projectStarMeaning({ basic_meaning: row.palace_meanings['Mệnh'] }, row.name, parsePalace('Mệnh')).meta.kind, 'UNAVAILABLE', 'same text with wrong scope is not versioned provenance');
assert.equal(projectStarMeaning(null, 'Tử Vi').meta.requestedPalace, null);
assert.equal(projectStarMeaning({ basic_meaning: 'unversioned' }, 'Không Có').meta.kind, 'UNAVAILABLE');
const missingPalace = projectPalaceMeaning(parsePalace('Phu Thê/Thân'), () => null);
assert.equal(missingPalace.items.length, 2);
assert.ok(missingPalace.items.every((item) => item.text === null && item.meta.kind === 'UNAVAILABLE'));
const customPalace = projectPalaceMeaning(parsePalace('Mệnh'), () => ({ core_meaning: 'Custom', short_name: '<untrusted>' }));
assert.equal(customPalace.items[0].meta.kind, 'UNAVAILABLE');
assert.notEqual(customPalace.items[0].title, '<untrusted>');
console.log('meaning V2 unit scope, normalization, provenance and security checks passed');
