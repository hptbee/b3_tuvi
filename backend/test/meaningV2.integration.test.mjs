// Real HTTP engineering regressions against unchanged legacy content; synthetic invalid/stale DB cases.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuvi-meaning-v2-'));
process.env.SQLITE_PATH = path.join(dir, 'v2.sqlite');
const sqlite = await import('../src/db/sqlite.js');
const repo = await import('../src/db/repositories.js');
const { seedLegacyMeanings } = await import('../src/db/legacyMeaningSeed.js');
const { loadLegacyMeaningContent } = await import('../src/db/legacyMeaningContent.js');
const { listFunctionPalaces } = await import('../src/engine/palaceCatalog.js');
// Isolated legacy compatibility harness; these routes are not mounted publicly.
const { default: express } = await import('express');
const { default: meaningRoutes } = await import('../src/routes/meaningRoutes.js');
function createApp() { const app = express(); app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }); app.use('/api/meanings', meaningRoutes); return app; }
let server;
try {
    sqlite.initDatabase();
    server = await new Promise((resolve) => { const listener = createApp().listen(0, '127.0.0.1', () => resolve(listener)); });
    const base = `http://127.0.0.1:${server.address().port}/api/meanings`;
    const request = async (route, status = 200) => {
        const response = await fetch(`${base}${route}`);
        assert.equal(response.status, status, route);
        assert.match(response.headers.get('cache-control'), /no-store/);
        return response.json();
    };
    const url = (star, palace) => `/v2/star/${encodeURIComponent(star)}${palace === undefined ? '' : `?palace=${encodeURIComponent(palace)}`}`;
    assert.equal((await request(url('Tử Vi', 'Mệnh'))).meta.kind, 'UNAVAILABLE');
    assert.equal(repo.countStars(), 0, 'lookup never seeds missing DB');
    seedLegacyMeanings();
    const before = sqlite.getDb().prepare('SELECT total_changes() AS n').get().n;
    const content = loadLegacyMeaningContent();
    let count = 0;
    for (const star of content.stars.stars) {
        for (const palace of listFunctionPalaces()) {
            const response = await request(url(star.name, palace.chartLabel));
            const explicit = star.palaceMeanings[palace.palaceId];
            assert.equal(response.meta.kind, explicit ? 'PALACE_SPECIFIC_MEANING' : 'GENERAL_STAR_MEANING');
            assert.equal(response.text, explicit || star.palaceMeanings.default || star.basicMeaning);
            assert.equal(response.meta.palaceSpecific, Boolean(explicit));
            assert.equal(response.meta.resolvedPalace, palace.canonicalName);
            assert.equal(response.meta.verificationStatus, 'legacy_unverified');
            assert.equal(response.meta.expertVerified, false);
            assert.equal(response.meta.sourceReview, 'not_executed');
            assert.equal(response.meta.contentVersion, content.stars.contentVersion);
            assert.equal(response.meta.contentSchema, content.stars.schemaVersion);
            assert.equal(response.meta.releaseChannel, 'legacy_public_reference');
            assert.deepEqual(Object.keys(response).sort(), ['meta', 'text']);
            count++;
        }
    }
    assert.equal((await request(url('tử   vi (m)', ' MỆNH / THÂN '))).meta.kind, 'PALACE_SPECIFIC_MEANING');
    assert.deepEqual(await request(url('Tả Phụ')), await request(url('Tả Phù')));
    const generic = await request(url('Tham Lang', 'Tài Bạch'));
    assert.equal(generic.meta.kind, 'GENERAL_STAR_MEANING');
    assert.ok(!generic.text.startsWith('Tại cung'));
    assert.equal((await request(url('Thiên Mã'))).meta.kind, 'UNAVAILABLE');
    assert.equal((await request(url('Không Có', 'Thân'))).meta.resolvedPalace, 'Thân');
    for (const palace of content.palaces.palaces) {
        const response = await request(`/v2/palace/${encodeURIComponent(palace.palaceName)}`);
        assert.equal(response.items[0].text, palace.coreMeaning);
        assert.equal(response.items[0].meta.kind, 'PALACE_REFERENCE_MEANING');
        assert.equal(response.items[0].meta.contentSchema, content.palaces.schemaVersion);
    }
    const overlay = await request(`/v2/palace/${encodeURIComponent('Phu Thê/Thân')}`);
    assert.deepEqual(overlay.items.map((item) => item.title), ['Cung Phu Thê', 'Cung Thân']);
    const invalid = [
        [url('<script>'), 'INVALID_NAME'], [url('Tử Vi (X)'), 'INVALID_NAME'], [url('Tử Vi', 'default'), 'INVALID_PALACE'],
        [url('Tử Vi', 'Thân/Mệnh'), 'INVALID_PALACE'], [url('Tử Vi', ''), 'INVALID_PALACE'],
        [url('Tử Vi') + '?palace=Mệnh&palace=Thân', 'INVALID_PALACE'],
        [url('Tử Vi') + '?profile=approved', 'INVALID_QUERY'], [url('Tử Vi') + '?palace[x]=Mệnh', 'INVALID_QUERY'],
        ['/v2/palace/Mệnh?palace=Mệnh', 'INVALID_QUERY']
    ];
    for (const [route, code] of invalid) {
        const response = await request(route, 400);
        assert.equal(response.code, code);
        assert.deepEqual(Object.keys(response).sort(), ['code', 'error']);
    }
    assert.equal(sqlite.getDb().prepare('SELECT total_changes() AS n').get().n, before, 'all successful and invalid lookups are read-only');
    const star = repo.findStarByName('Tử Vi');
    repo.upsertStar({ ...star, palace_meanings: { ...star.palace_meanings, 'Mệnh': 'Custom stale text' } });
    assert.equal((await request(url('Tử Vi', 'Mệnh'))).meta.kind, 'UNAVAILABLE');
    assert.equal((await (await fetch(`${base}/star/${encodeURIComponent('Tử Vi')}?palace=Mệnh`)).json()).text, 'Custom stale text');
    const palaceRow = repo.findPalaceByName('MỆNH');
    repo.upsertPalace({ ...palaceRow, core_meaning: 'Custom palace text' });
    const stalePalace = await request(`/v2/palace/${encodeURIComponent('Mệnh')}`);
    assert.equal(stalePalace.items[0].meta.kind, 'UNAVAILABLE');
    assert.equal(stalePalace.items[0].meta.contentVersion, null);
    assert.equal((await (await fetch(`${base}/palace/${encodeURIComponent('Mệnh')}`)).json())[0].desc, 'Custom palace text');
    sqlite.getDb().prepare('UPDATE stars SET palace_meanings = ? WHERE name = ?').run('{broken-json', 'Tử Vi');
    assert.equal((await request(url('Tử Vi', 'Mệnh'))).meta.kind, 'UNAVAILABLE', 'malformed metadata cannot inherit specific provenance');
    repo.upsertStar({ name: 'Không Có', basic_meaning: 'Unversioned user entry' });
    assert.equal((await request(url('Không Có'))).meta.kind, 'UNAVAILABLE');
    assert.equal((await (await fetch(`${base}/star/${encodeURIComponent('Không Có')}`)).json()).text, 'Tại cung : Unversioned user entry');
    // Underlying failures must not expose SQL, input or stacks; remove schema only in this temporary DB.
    sqlite.getDb().exec('DROP TABLE stars');
    const failed = await request(url('Tử Vi'), 500);
    assert.deepEqual(failed, { error: 'Không thể tra cứu nội dung lúc này.', code: 'MEANING_LOOKUP_FAILED' });
    console.log(`meaning V2 HTTP: ${count} seeded star/palace pairs, scope/provenance, no writes, validation and bounded failure passed`);
} finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    sqlite.closeDatabase();
    fs.rmSync(dir, { recursive: true, force: true });
}
