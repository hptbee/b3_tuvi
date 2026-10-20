// Meaning API compatibility: responses after the data-foundation refactor equal the pre-refactor route
// (backend/src/routes/meaningRoutes.js at 30c439a, reproduced below as the oracle) over the seeded legacy content.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuvi-meaning-compat-'));
process.env.SQLITE_PATH = path.join(dir, 'compat.sqlite');

const sqlite = await import('../src/db/sqlite.js');
const repo = await import('../src/db/repositories.js');
const { seedLegacyMeanings } = await import('../src/db/legacyMeaningSeed.js');
// Isolated legacy compatibility harness; these routes are not mounted publicly.
const { default: express } = await import('express');
const { default: meaningRoutes } = await import('../src/routes/meaningRoutes.js');
function createApp() { const app = express(); app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }); app.use('/api/meanings', meaningRoutes); return app; }
const { CUNG_CHUC } = await import('../src/engine/constants.js');

// ---- Oracle: the 30c439a route bodies, verbatim logic ----
const OLD_PALACE_MAPPING = {
    'Phụ mẫu': 'Phụ Mẫu', 'Phúc đức': 'Phúc Đức', 'Điền trạch': 'Điền Trạch', 'Quan lộc': 'Quan Lộc',
    'Nô bộc': 'Nô Bộc', 'Thiên di': 'Thiên Di', 'Tật ách': 'Tật Ách', 'Tài bạch': 'Tài Bạch',
    'Tử tức': 'Tử Tức', 'Phu thê': 'Phu Thê', 'Huynh đệ': 'Huynh Đệ'
};
function oldStar(rawName, cungName) {
    const cleanName = rawName.replace(/\s*\([a-zA-ZĐđ]\)/g, '').trim();
    const doc = repo.findStarByName(cleanName);
    if (!doc) return { text: `Chưa có dữ liệu hồ sơ cho sao ${cleanName}.` };
    let mainCung = cungName.includes('/') ? cungName.split('/')[0].trim() : cungName;
    mainCung = mainCung.charAt(0).toUpperCase() + mainCung.slice(1).toLowerCase();
    const searchKey = OLD_PALACE_MAPPING[mainCung] || mainCung;
    const palaceMeanings = doc.palace_meanings || {};
    if (palaceMeanings[searchKey]) return { text: palaceMeanings[searchKey] };
    const fallback = palaceMeanings.default || doc.basic_meaning;
    if (fallback) return { text: `Tại cung ${cungName}: ${fallback}` };
    return { text: `Hiện chưa có giải nghĩa chi tiết cho sao ${cleanName} tại cung ${cungName}.` };
}
function oldPalace(cungName) {
    const results = [];
    for (const part of cungName.split('/').map((c) => c.trim().toUpperCase())) {
        const doc = repo.findPalaceByName(part);
        if (doc) results.push({ title: doc.short_name || part, desc: doc.core_meaning || 'Chưa có thông tin.' });
    }
    return results.length ? results : [{ title: cungName, desc: 'Chưa có thông tin luận giải.' }];
}

let server;
try {
    sqlite.initDatabase();
    seedLegacyMeanings();
    const app = createApp();
    server = await new Promise((resolve) => { const l = app.listen(0, '127.0.0.1', () => resolve(l)); });
    const base = `http://127.0.0.1:${server.address().port}`;

    const titleCase = (label) => label.toLocaleLowerCase('vi').replace(/(^|\s)(\p{L})/gu, (m, s, c) => s + c.toLocaleUpperCase('vi'));
    const palaceInputs = [
        '', 'Mệnh', 'mệnh', 'THÂN', 'Thân', 'Không Có', 'default', ' MỆNH', 'MỆNH ', 'Mệnh', 'Tài', 'MỆNH/THÂN', '__proto__', '__PROTO__', '__proto__ / THÂN', 'constructor', 'toString',
        ...CUNG_CHUC, ...CUNG_CHUC.map((l) => `${l} / THÂN`), ...CUNG_CHUC.map(titleCase), ...CUNG_CHUC.map((l) => l.toLocaleLowerCase('vi'))
    ];
    const starInputs = [
        'Tử Vi (M)', 'Thái Dương (Đ)', 'Thiên Lương (H)', 'Lộc Tồn (V)', 'Hóa Kỵ', 'Hóa Lộc (B)', 'Tả Phụ', 'Tả Phù',
        'Không Có', 'Kình Dương', 'Thiên Diêu', 'Tử Vi'
    ];
    for (const s of JSON.parse(fs.readFileSync(new URL('../src/data/meanings/legacy-stars.v1.json', import.meta.url), 'utf8')).stars) starInputs.push(s.name);

    let compared = 0;
    for (const star of starInputs) {
        for (const palace of palaceInputs) {
            const url = `${base}/api/meanings/star/${encodeURIComponent(star)}?palace=${encodeURIComponent(palace)}`;
            const res = await fetch(url);
            assert.equal(res.status, 200, url);
            assert.deepEqual(await res.json(), oldStar(star, palace), `${star} @ ${JSON.stringify(palace)}`);
            compared += 1;
        }
        const noPalace = await fetch(`${base}/api/meanings/star/${encodeURIComponent(star)}`);
        assert.deepEqual(await noPalace.json(), oldStar(star, ''));
    }
    for (const palace of palaceInputs.filter(Boolean)) {
        const res = await fetch(`${base}/api/meanings/palace/${encodeURIComponent(palace)}`);
        assert.equal(res.status, 200);
        assert.deepEqual(await res.json(), oldPalace(palace), palace);
        compared += 1;
    }
    // Known values, asserted independently of the oracle.
    const menhTuVi = await (await fetch(`${base}/api/meanings/star/${encodeURIComponent('Tử Vi (M)')}?palace=${encodeURIComponent('MỆNH / THÂN')}`)).json();
    assert.match(menhTuVi.text, /^Tử Vi thủ Mệnh là người có vẻ mặt hiền hòa/);
    const fallback = await (await fetch(`${base}/api/meanings/star/${encodeURIComponent('Tham Lang (H)')}?palace=${encodeURIComponent('TÀI BẠCH')}`)).json();
    assert.match(fallback.text, /^Tại cung TÀI BẠCH: Tham Lang thuộc Mộc \(Thủy\)/);
    const overlay = await (await fetch(`${base}/api/meanings/palace/${encodeURIComponent('PHU THÊ / THÂN')}`)).json();
    assert.deepEqual(overlay.map((x) => x.title), ['Cung Phu Thê', 'Cung Thân']);
    const missing = await (await fetch(`${base}/api/meanings/star/${encodeURIComponent('Thiên Mã')}`)).json();
    assert.equal(missing.text, 'Chưa có dữ liệu hồ sơ cho sao Thiên Mã.');
    assert.ok(compared > 1000, `compared ${compared}`);

    console.log(`meaning API compatibility: ${compared} star/palace responses equal the pre-refactor route`);
} finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    sqlite.closeDatabase();
    fs.rmSync(dir, { recursive: true, force: true });
}
