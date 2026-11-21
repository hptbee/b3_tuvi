import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import catalog from '../src/numerology/data/catalog.vi.json' with { type: 'json' };
import sources from '../src/numerology/data/sources.json' with { type: 'json' };
import { CONTENT_METRICS, createContentStore, loadReviewedContentStore, supportedMeaningValue } from '../src/numerology/content.js';

const verified = loadReviewedContentStore();
assert.equal(verified.contentVersion, '1.2.1');
assert.equal(verified.getMeaning('birthday', 11).meaningStatus, 'experimental_editorial');
for (const changedFile of ['catalog.vi.json', 'stageCopy.vi.json', 'sources.json']) {
    const changed = loadReviewedContentStore(path => {
        const bytes = readFileSync(path);
        return path.pathname.endsWith(changedFile) ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
    });
    assert.equal(changed.contentVersion, null);
    assert.deepEqual(changed.getMeaning('lifePath', 4), { meaning: null, meaningStatus: 'withheld', meaningReason: 'content_unreviewed' });
    const absent = loadReviewedContentStore(path => {
        if (path.pathname.endsWith(changedFile)) throw new Error('missing artifact');
        return readFileSync(path);
    });
    assert.equal(absent.contentVersion, null);
}
const wrongVersion = loadReviewedContentStore(path => {
    const bytes = readFileSync(path);
    if (!path.pathname.endsWith('catalog.vi.json')) return bytes;
    const modified = JSON.parse(bytes.toString('utf8'));
    modified.version = '1.2.2';
    return Buffer.from(JSON.stringify(modified));
});
assert.equal(wrongVersion.contentVersion, null);
const missing = loadReviewedContentStore(() => { throw new Error('missing'); });
assert.equal(missing.contentVersion, null);
assert.equal(missing.getMeaning('p1', 1).meaning, null);
// Exercise module initialization and the real calculator with independently
// altered/missing artifacts, rather than only the loader injection seam.
const temp = mkdtempSync(path.join(os.tmpdir(), 'num-reviewed-'));
try {
    const dir = path.join(temp, 'numerology');
    cpSync(fileURLToPath(new URL('../src/numerology', import.meta.url)), dir, { recursive: true });
    writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
    const original = readFileSync(path.join(dir, 'data/catalog.vi.json'));
    for (const mode of ['tampered', 'missing']) {
        const artifact = path.join(dir, 'data/catalog.vi.json');
        if (mode === 'tampered') writeFileSync(artifact, Buffer.concat([original, Buffer.from(' ')]));
        else rmSync(artifact);
        const moduleUrl = pathToFileURL(path.join(dir, 'calculate.js')).href;
        const code = `import {calculateNumerology} from ${JSON.stringify(moduleUrl)}; const r=calculateNumerology({birthDate:{year:1990,month:6,day:15}},'2026-10-13'); console.log(JSON.stringify({version:r.contentVersion,value:r.metrics.lifePath.value,meaning:r.metrics.lifePath.meaning,status:r.metrics.lifePath.meaningStatus}));`;
        const result = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' }));
        assert.deepEqual(result, { version: null, value: 4, meaning: null, status: 'withheld' });
    }
} finally { rmSync(temp, { recursive: true, force: true }); }
import { calculateNumerology } from '../src/numerology/calculate.js';

const approved = structuredClone(catalog);
approved.review = { status: 'editorial_reviewed', approvedForPublic: true, reviewerRole: 'independent_editorial_reviewer', evidenceId: 'test-only-fixture-approval' };
const store = createContentStore(approved, sources);
assert.equal(store.contentVersion, '1.2.1');
let published = 0;
for (const metricId of CONTENT_METRICS) for (const value of [1,2,3,4,5,6,7,8,9,11,22,33]) {
    const result = store.getMeaning(metricId, value);
    if (supportedMeaningValue(metricId, value) && value !== 33) {
        published++;
        assert.equal(result.meaningStatus, 'experimental_editorial');
        assert.equal(result.meaning.metricId, metricId);
        assert.equal(result.meaning.value, value);
        assert.equal(result.meaning.kind, 'original_editorial');
        assert.equal(result.meaning.expertVerified, false);
        assert.equal(result.meaning.evidenceStatus, 'community_reference');
        assert.ok(result.meaning.summary.length > 100);
        assert.equal(result.meaning.reflectionPrompts.length, 2);
        assert.equal(result.meaning.sourceReferences[0].relationship, 'general_number_theme');
        assert.ok(result.meaning.sourceReferences[0].url.includes('c0535c9c9e7bcdc340b7eed255f89f64146dd8d5'));
    } else assert.equal(result.meaning, null);
}
assert.equal(published, 154);
assert.equal(store.getMeaning('challenge', 0).meaning, null);
assert.notEqual(store.getMeaning('p1', 4).meaning.summary, store.getMeaning('lifePath', 4).meaning.summary);
assert.match(store.getMeaning('p4', 1).meaning.summary, /không được suy/);
assert.equal(store.getMeaning('lifePath', 33).meaningReason, 'source_unavailable');
assert.equal(store.getMeaning('lifePath', 33).meaning, null); // Never replace master33 by root6 text.
assert.notEqual(store.getMeaning('lifePath', 4).meaning.summary, store.getMeaning('soulUrge', 4).meaning.summary);
assert.ok(store.getMeaning('lifePath', 4).meaning.summary.includes('nhiều năm'));
assert.ok(store.getMeaning('personalDay', 4).meaning.summary.includes('một ngày'));
assert.ok(store.getMeaning('lifePath', 11).meaning.summary.includes('không luận bằng gốc 2'));
assert.equal(store.getMeaning('lifePath', 4).meaning.contentId, 'lifePath-4-vi-v2');
// Both dates produce the same Birthday master, so the reading cannot imply
// that the calendar day was necessarily 11.
for (const day of [11, 29]) {
    const result = calculateNumerology({ birthDate: { year: 1990, month: 3, day } }, '2026-11-21');
    assert.equal(result.metrics.birthday.value, 11);
    assert.match(result.metrics.birthday.meaning.brief, /ngày 11 hoặc 29/i);
}
// On a leap-year month boundary the daily value can repeat; a reading for a
// chosen date must not claim that the following day always has another value.
const dates = ['2024-02-29', '2024-03-01'].map(targetDate => calculateNumerology({ birthDate: { year: 1990, month: 1, day: 6 }, targetDate }, '2026-11-21'));
assert.deepEqual(dates.map(result => result.cycles.personalDay.value), [1, 1]);
assert.match(dates[0].cycles.personalDay.meaning.brief, /có thể trùng hoặc khác/);
assert.doesNotMatch(store.getMeaning('personalYear', 6).meaning.brief, /năm nay/i);
for (const value of [1, 3, 5, 7]) assert.doesNotMatch(store.getMeaning('personalDay', value).meaning.brief, /hôm nay|ngày mai/i);
assert.match(store.getMeaning('p3', 5).meaning.brief, /rút gọn/);
const risky = /(bạn sẽ|chắc chắn|định mệnh|chẩn đoán|sự nghiệp|kết hôn|giàu có)/iu;
for (const metricId of CONTENT_METRICS) for (const value of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22]) {
    const meaning = store.getMeaning(metricId, value).meaning;
    if (!meaning) continue;
    assert.equal(risky.test(meaning.summary), false, `${metricId}/${value}`);
}
assert.notDeepEqual(store.getMeaning('personalYear', 4).meaning.reflectionPrompts, store.getMeaning('personalDay', 4).meaning.reflectionPrompts);
for (const selector of [{ profileVersion: '1.0.0' }, { profileId: 'fake' }, { locale: 'en-US' }]) {
    assert.equal(store.getMeaning('lifePath', 4, selector).meaning, null);
    assert.equal(store.getMeaning('lifePath', 4, selector).meaningReason, 'profile_mismatch');
}
const draft = structuredClone(approved); draft.review = { status: 'pending', approvedForPublic: false, reviewerRole: null, evidenceId: null };
assert.equal(createContentStore(draft, sources).contentVersion, null);
assert.equal(createContentStore(draft, sources).getMeaning('lifePath', 4).meaningReason, 'content_unreviewed');
const notPublished = structuredClone(approved); notPublished.review.approvedForPublic = false;
assert.equal(createContentStore(notPublished, sources).getMeaning('lifePath', 4).meaning, null);
const unreviewedSources = structuredClone(sources); unreviewedSources.sources[0].status = 'unreviewed';
assert.equal(createContentStore(approved, unreviewedSources).contentVersion, null);
for (const corrupt of [
    item => { item.version = ''; }, item => { item.themes['4'].body = ''; },
    item => { item.contexts.lifePath.values = [4,4]; }, item => { item.contexts.attitude.values = [11]; },
    item => { item.contexts.unknown = item.contexts.lifePath; }, item => { item.themes['4'].sourceId = 'invented-book'; },
    item => { item.themes['4'].sourceSection = 'destiny.33'; }, item => { item.themes['33'] = item.themes['4']; },
    item => { item.review.status = 'pending'; }, item => { item.review.reviewerRole = 'author'; },
    item => { item.review.evidenceId = null; }, item => { item.approved = true; }
]) {
    const invalid = structuredClone(approved); corrupt(invalid);
    assert.throws(() => createContentStore(invalid, sources), TypeError);
}
for (const corrupt of [
    item => { item.sources[0].expertVerified = true; }, item => { item.sources[0].bookVerified = true; },
    item => { item.sources[0].locator = 'javascript:alert(1)'; }, item => { item.sources[0].revision = 'not-pinned'; },
    item => { item.sources[0].fingerprint = 'sha256:invented'; }, item => { item.sources[0].supportedValues = [1,2,3]; },
    item => { item.sources.push(item.sources[0]); }, item => { item.sources[0].authenticated = true; }
]) {
    const invalid = structuredClone(sources); corrupt(invalid);
    assert.throws(() => createContentStore(approved, invalid), TypeError);
}
const copy = store.getMeaning('lifePath', 4); copy.meaning.sourceReferences[0].url = 'changed'; copy.meaning.reflectionPrompts.length = 0;
assert.ok(store.getMeaning('lifePath', 4).meaning.sourceReferences[0].url.startsWith('https://github.com/'));
assert.equal(store.getMeaning('lifePath', 4).meaning.reflectionPrompts.length, 2);
approved.themes['4'].body = 'changed after creating store';
assert.ok(!store.getMeaning('lifePath', 4).meaning.summary.includes('changed after creating store'));
console.log('numerology content: 154 distinct-context original editorial entries, draft/source/version gates, immutable DTOs and no master33 fallback passed');
