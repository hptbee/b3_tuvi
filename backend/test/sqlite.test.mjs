import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuvi-sqlite-'));
const dbPath = path.join(dir, 'tuvi.sqlite');
const originalDbPath = process.env.SQLITE_PATH;
process.env.SQLITE_PATH = dbPath;

const sqlite = await import('../src/db/sqlite.js');
const repo = await import('../src/db/repositories.js');
const { default: connectDB } = await import('../src/config/db.js');
const { createApp } = await import('../src/app.js');

try {
    sqlite.initDatabase();
    assert.strictEqual(sqlite.initDatabase(), sqlite.getDb());
    const saved = repo.insertHoroscope({
        input_data: { name: 'An', day: 1, month: 2, year: 1991, hour: 3, gender: 1 },
        lunar_data: { lunarDay: 4 },
        full_chart: { menh: 6 }
    });
    sqlite.closeDatabase();
    sqlite.initDatabase();
    const loaded = repo.getHoroscopeById(saved.id);
    assert.strictEqual(loaded.input_data.name, 'An');
    assert.strictEqual(loaded.full_chart.menh, 6);
    assert.strictEqual(repo.getHoroscopeById(99999), null);

    repo.upsertStar({ name: 'Tử Vi', basic_meaning: 'lần một', palace_meanings: { Mệnh: 'a' } });
    repo.upsertStar({ name: 'Tử Vi', basic_meaning: 'lần hai', palace_meanings: { Mệnh: 'b' } });
    assert.strictEqual(repo.countStars(), 1);
    assert.strictEqual(repo.findStarByName('Tử Vi').basic_meaning, 'lần hai');
    assert.strictEqual(repo.findStarByName('Tử Vi').palace_meanings.Mệnh, 'b');

    const version = sqlite.getDb().prepare(`SELECT value FROM schema_meta WHERE key = 'schema_version'`).get();
    assert.strictEqual(version.value, '1');

    const other = new DatabaseSync(dbPath);
    other.exec('PRAGMA busy_timeout = 5000');
    other.prepare(`INSERT INTO palaces (palace_name, core_meaning) VALUES (?, ?)`).run('MỆNH', 'từ kết nối khác');
    other.close();
    assert.strictEqual(repo.findPalaceByName('MỆNH').core_meaning, 'từ kết nối khác');
    repo.upsertPalace({ palace_name: 'MỆNH', short_name: 'Mệnh', core_meaning: 'upsert' });
    assert.strictEqual(repo.countPalaces(), 1);
    assert.strictEqual(repo.findPalaceByName('MỆNH').core_meaning, 'upsert');

    sqlite.closeDatabase();
    const legacyPath = path.join(dir, 'legacy.sqlite');
    const legacy = new DatabaseSync(legacyPath);
    legacy.exec(`CREATE TABLE horoscopes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT,
      input_data TEXT NOT NULL,
      lunar_data TEXT,
      full_chart TEXT NOT NULL,
      is_public INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`);
    legacy.prepare(`INSERT INTO horoscopes (input_data, full_chart) VALUES (?, ?)`).run('{"name":"Cu"}', '{"menh":2}');
    legacy.close();
    process.env.SQLITE_PATH = legacyPath;
    sqlite.initDatabase();
    assert.strictEqual(sqlite.getDb().prepare(`SELECT value FROM schema_meta WHERE key = 'schema_version'`).get().value, '1');
    assert.strictEqual(repo.getHoroscopeById(1).input_data.name, 'Cu');
    sqlite.closeDatabase();

    for (const [index, metadataName] of ['schema_meta', 'SCHEMA_META'].entries()) {
        const futurePath = path.join(dir, `future-${index}.sqlite`);
        const future = new DatabaseSync(futurePath);
        future.exec(`
          CREATE TABLE ${metadataName} (key TEXT PRIMARY KEY, value TEXT NOT NULL);
          INSERT INTO ${metadataName} VALUES ('schema_version', '99');
          CREATE TABLE user_payload (id INTEGER PRIMARY KEY, content TEXT NOT NULL);
          CREATE INDEX payload_content ON user_payload(content);
          INSERT INTO user_payload VALUES (1, 'synthetic retained data');
        `);
        future.close();
        const snapshotFuture = () => {
            const connection = new DatabaseSync(futurePath, { readOnly: true });
            try {
                return {
                    schema: connection.prepare('SELECT type, name, tbl_name, sql FROM sqlite_master ORDER BY type, name').all(),
                    metadata: connection.prepare('SELECT * FROM schema_meta ORDER BY key').all(),
                    data: connection.prepare('SELECT * FROM user_payload ORDER BY id').all(),
                    journal: connection.prepare('PRAGMA journal_mode').get()
                };
            } finally { connection.close(); }
        };
        const futureBefore = snapshotFuture();
        assert.strictEqual(futureBefore.journal.journal_mode, 'delete');
        process.env.SQLITE_PATH = futurePath;
        assert.throws(() => sqlite.initDatabase(), /^Error: Unsupported SQLite schema version 99$/);
        assert.strictEqual(sqlite.isDbReady(), false);
        assert.deepStrictEqual(snapshotFuture(), futureBefore, 'unsupported database must retain schema, metadata, data and journal mode');
        process.env.SQLITE_PATH = dbPath;
        sqlite.initDatabase();
        assert.strictEqual(sqlite.isDbReady(), true);
        assert.strictEqual(repo.getHoroscopeById(saved.id).input_data.name, 'An');
        sqlite.closeDatabase();
    }

    const malformedPath = path.join(dir, 'malformed.sqlite');
    const malformed = new DatabaseSync(malformedPath);
    malformed.exec('CREATE TABLE schema_meta (key TEXT PRIMARY KEY);');
    malformed.close();
    process.env.SQLITE_PATH = malformedPath;
    assert.throws(() => sqlite.initDatabase(), /no such column: value/);
    assert.strictEqual(sqlite.isDbReady(), false);
    process.env.SQLITE_PATH = dbPath;
    sqlite.initDatabase();
    assert.strictEqual(sqlite.isDbReady(), true);
    assert.strictEqual(sqlite.getDb().prepare(`SELECT value FROM schema_meta WHERE key = 'schema_version'`).get().value, '1');
    assert.strictEqual(repo.getHoroscopeById(saved.id).input_data.name, 'An');
    assert.throws(() => sqlite.withTransaction(() => {
        sqlite.getDb().exec('ROLLBACK');
        throw new Error('ORIGINAL_SQLITE_WORK_ERROR');
    }), /ORIGINAL_SQLITE_WORK_ERROR/);

    // P6C-T001B: non-fatal optional SQLite degraded startup via connectDB()
    sqlite.closeDatabase();
    assert.strictEqual(sqlite.isDbReady(), false);

    const blockingFile = path.join(dir, 'not-a-directory');
    fs.writeFileSync(blockingFile, 'blocker');
    const unwritablePath = path.join(blockingFile, 'tuvi.sqlite');
    process.env.SQLITE_PATH = unwritablePath;

    const originalExit = process.exit;
    const originalConsoleError = console.error;
    let exitCalled = false;
    const errorCalls = [];
    process.exit = () => {
        exitCalled = true;
        throw new Error('UNEXPECTED_PROCESS_EXIT');
    };
    console.error = (...args) => {
        errorCalls.push(args);
    };
    let degradedResult;
    try {
        degradedResult = connectDB();
    } finally {
        process.exit = originalExit;
        console.error = originalConsoleError;
    }
    assert.strictEqual(exitCalled, false, 'connectDB must never call process.exit on SQLite failure');
    assert.strictEqual(degradedResult, false, 'connectDB must return false when SQLite init fails');
    assert.strictEqual(sqlite.isDbReady(), false);
    assert.deepStrictEqual(errorCalls, [['SQLITE_BOOT_ERROR:UNAVAILABLE']], 'connectDB must log only constant non-PII code');
    const logged = errorCalls.flat().map(String).join(' ');
    assert.ok(!logged.includes(dir) && !logged.includes(unwritablePath) && !logged.includes(blockingFile), 'connectDB log must not leak filesystem path');

    const degradedServer = await new Promise((resolve) => {
        const listener = createApp({ publicRateLimit: { limit: 100 } }).listen(0, '127.0.0.1', () => resolve(listener));
    });
    try {
        const base = `http://127.0.0.1:${degradedServer.address().port}`;
        const birthInput = { name: 'An', day: 17, month: 11, year: 1987, hour: 21, gender: -1 };
        const jsonHeaders = { 'Content-Type': 'application/json' };

        const healthRes = await fetch(`${base}/api/health`);
        assert.strictEqual(healthRes.status, 200);
        const healthBody = await healthRes.json();
        assert.strictEqual(healthBody.database, 'disconnected');

        const chartRes = await fetch(`${base}/api/charts/generate`, {
            method: 'POST',
            headers: jsonHeaders,
            body: JSON.stringify(birthInput)
        });
        assert.strictEqual(chartRes.status, 200);

        const v3Res = await fetch(`${base}/api/released-interpretations/v3`, {
            method: 'POST',
            headers: jsonHeaders,
            body: JSON.stringify({ input: birthInput, selection: { starId: 'tu_vi', palaceId: 'menh' } })
        });
        assert.strictEqual(v3Res.status, 200);
        assert.strictEqual(sqlite.isDbReady(), false);
    } finally {
        degradedServer.closeAllConnections();
        await new Promise((resolve) => degradedServer.close(resolve));
    }

    const recoveredPath = path.join(dir, 'recovered.sqlite');
    process.env.SQLITE_PATH = recoveredPath;
    const recoveredResult = connectDB();
    assert.strictEqual(recoveredResult, true, 'connectDB must return true for valid writable SQLITE_PATH');
    assert.strictEqual(sqlite.isDbReady(), true);
    sqlite.closeDatabase();
    assert.strictEqual(sqlite.isDbReady(), false);

    console.log('sqlite isolation passed');
} finally {
    sqlite.closeDatabase();
    if (originalDbPath === undefined) delete process.env.SQLITE_PATH;
    else process.env.SQLITE_PATH = originalDbPath;
    const relativeDir = path.relative(path.resolve(os.tmpdir()), path.resolve(dir));
    assert.ok(relativeDir && !relativeDir.startsWith('..') && !path.isAbsolute(relativeDir));
    fs.rmSync(dir, { recursive: true, force: true });
}
