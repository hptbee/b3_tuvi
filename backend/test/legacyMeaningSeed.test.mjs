import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const backendRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuvi-legacy-seed-'));
const originalPath = process.env.SQLITE_PATH;

/**
 * SHA-256 of the canonical dump below, computed by running the ORIGINAL backend/src/scripts/migrate.js
 * (git blob c7d7f37f, commit 30c439a, before content was moved to JSON) against an empty database.
 */
const BASELINE_SEED_SHA256 = '58a4d727dc8da0dbd9567e877f8320eb3c0773065648c0ecbd12e073da30398f';

function dump(file) {
    const db = new DatabaseSync(file);
    try {
        const stars = db.prepare('SELECT name, element, group_name, basic_meaning, palace_meanings, rules FROM stars ORDER BY name').all()
            .map((r) => ({ ...r, palace_meanings: JSON.parse(r.palace_meanings), rules: JSON.parse(r.rules) }));
        const palaces = db.prepare('SELECT palace_name, short_name, core_meaning, life_aspect, keywords FROM palaces ORDER BY palace_name').all()
            .map((r) => ({ ...r, life_aspect: JSON.parse(r.life_aspect), keywords: JSON.parse(r.keywords) }));
        return { stars, palaces };
    } finally {
        db.close();
    }
}
const digest = (value) => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');

function runCli(dbFile, script = 'src/scripts/migrate.js') {
    return spawnSync(process.execPath, [script], {
        cwd: backendRoot,
        env: { ...process.env, SQLITE_PATH: dbFile },
        encoding: 'utf8'
    });
}

try {
    // 1. The unchanged npm command seeds a fresh DB with byte-identical rows to the pre-refactor seed.
    const fresh = path.join(dir, 'fresh.sqlite');
    const first = runCli(fresh);
    assert.equal(first.status, 0, first.stderr);
    assert.match(first.stdout, /stars: 19 inserted, 0 updated, 0 unchanged/);
    const freshDump = dump(fresh);
    assert.equal(digest(freshDump), BASELINE_SEED_SHA256);
    // Independent spot checks of known legacy rows.
    const tuVi = freshDump.stars.find((s) => s.name === 'Tử Vi');
    assert.equal(tuVi.element, 'Thổ');
    assert.equal(tuVi.group_name, 'chinh_tinh');
    assert.equal(tuVi.palace_meanings['Quan Lộc'], 'Công danh hiển đạt, thường làm người đứng đầu, tài lãnh đạo bẩm sinh.');
    assert.deepEqual(freshDump.stars.find((s) => s.name === 'Hóa Kỵ').rules, []);
    assert.equal(freshDump.palaces.find((p) => p.palace_name === 'THÂN').short_name, 'Cung Thân');

    // 2. Repeat run: idempotent, nothing rewritten (updated_at untouched), no duplicates.
    const stamp = (file) => {
        const db = new DatabaseSync(file);
        try { return db.prepare("SELECT group_concat(updated_at) AS s FROM (SELECT updated_at FROM stars UNION ALL SELECT updated_at FROM palaces)").get().s; } finally { db.close(); }
    };
    const before = stamp(fresh);
    const second = runCli(fresh);
    assert.equal(second.status, 0, second.stderr);
    assert.match(second.stdout, /stars: 0 inserted, 0 updated, 19 unchanged/);
    assert.match(second.stdout, /palaces: 0 inserted, 0 updated, 13 unchanged/);
    assert.equal(stamp(fresh), before);
    assert.equal(digest(dump(fresh)), BASELINE_SEED_SHA256);

    // 3. The divergent second seed (src/scripts/seed.js) was removed; db:seed is the only seed entry point.
    assert.equal(fs.existsSync(path.join(backendRoot, 'src/scripts/seed.js')), false);

    // 4. Existing installation: stale seeded text is refreshed, user-added rows and horoscopes survive.
    const existing = path.join(dir, 'existing.sqlite');
    process.env.SQLITE_PATH = existing;
    const sqlite = await import('../src/db/sqlite.js');
    const repo = await import('../src/db/repositories.js');
    const { seedLegacyMeanings, CONTENT_META_KEY } = await import('../src/db/legacyMeaningSeed.js');
    const { loadLegacyMeaningContent } = await import('../src/db/legacyMeaningContent.js');
    sqlite.initDatabase();
    repo.upsertStar({ name: 'Tử Vi', basic_meaning: 'stale', palace_meanings: { Mệnh: 'stale' } });
    repo.upsertStar({ name: 'Thiên Hỷ', basic_meaning: 'user-added row', palace_meanings: {} });
    repo.upsertPalace({ palace_name: 'CUNG RIÊNG', core_meaning: 'user-added palace' });
    repo.insertHoroscope({ input_data: { k: 1 }, full_chart: { c: 1 } });
    const report = seedLegacyMeanings();
    assert.deepEqual(report.stars, { inserted: 18, updated: 1, unchanged: 0 });
    assert.deepEqual(report.palaces, { inserted: 13, updated: 0, unchanged: 0 });
    assert.equal(repo.findStarByName('Tử Vi').palace_meanings.Mệnh.startsWith('Tử Vi thủ Mệnh'), true);
    assert.equal(repo.findStarByName('Thiên Hỷ').basic_meaning, 'user-added row');
    assert.equal(repo.findPalaceByName('CUNG RIÊNG').core_meaning, 'user-added palace');
    assert.equal(repo.countHoroscopes(), 1);
    assert.equal(repo.countStars(), 20);
    assert.deepEqual(JSON.parse(sqlite.getDb().prepare('SELECT value FROM schema_meta WHERE key = ?').get(CONTENT_META_KEY).value), { stars: 1, palaces: 1 });
    assert.equal(sqlite.getDb().prepare("SELECT value FROM schema_meta WHERE key = 'schema_version'").get().value, '1', 'no schema migration');

    // 5. Rollback: a DB failure part-way leaves the database exactly as before.
    const content = loadLegacyMeaningContent();
    const snapshot = JSON.stringify(dump(existing));
    sqlite.getDb().exec("CREATE TRIGGER fail_than BEFORE UPDATE ON palaces WHEN NEW.palace_name = 'THÂN' BEGIN SELECT RAISE(ABORT, 'injected'); END;");
    const changed = JSON.parse(JSON.stringify(content));
    changed.stars.stars[0].basicMeaning = 'changed before failure';
    changed.palaces.palaces.find((p) => p.palaceId === 'than').coreMeaning = 'changed';
    assert.throws(() => seedLegacyMeanings({ content: changed }), /injected/);
    assert.equal(JSON.stringify(dump(existing)), snapshot, 'transaction rolled back');
    sqlite.getDb().exec('DROP TRIGGER fail_than');

    // 6. Invalid content is rejected before any write.
    const invalid = JSON.parse(JSON.stringify(content));
    invalid.stars.stars[1].starId = invalid.stars.stars[0].starId;
    invalid.stars.stars[0].basicMeaning = 'must not be written';
    assert.throws(() => seedLegacyMeanings({ content: invalid }), (error) => error.code === 'LEGACY_CONTENT_INVALID');
    assert.throws(() => seedLegacyMeanings({ content: { stars: content.stars } }), (error) => error.code === 'LEGACY_CONTENT_INVALID');
    assert.equal(JSON.stringify(dump(existing)), snapshot);

    // 7. A database with an unsupported schema version is refused, not migrated.
    sqlite.closeDatabase();
    const future = path.join(dir, 'future.sqlite');
    const f = new DatabaseSync(future);
    f.exec("CREATE TABLE schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL); INSERT INTO schema_meta VALUES ('schema_version', '99');");
    f.close();
    const refused = runCli(future);
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /Unsupported SQLite schema version 99/);

    console.log('legacy meaning seed: baseline parity, idempotency, existing DB, rollback and rejection passed');
} finally {
    try { (await import('../src/db/sqlite.js')).closeDatabase(); } catch { /* not opened */ }
    if (originalPath === undefined) delete process.env.SQLITE_PATH;
    else process.env.SQLITE_PATH = originalPath;
    assert.ok(path.resolve(dir).startsWith(path.resolve(os.tmpdir())));
    fs.rmSync(dir, { recursive: true, force: true });
}
