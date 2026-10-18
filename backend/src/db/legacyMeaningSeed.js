/**
 * Seed nội dung ý nghĩa legacy vào SQLite: xác định, idempotent, một transaction, không xóa dòng nào.
 * Dòng không có trong dữ liệu seed (ví dụ do người dùng thêm) được giữ nguyên.
 */
import { getDb, withTransaction } from './sqlite.js';
import { findPalaceByName, findStarByName, upsertPalace, upsertStar } from './repositories.js';
import {
    assertValidLegacyContent, loadLegacyMeaningContent, toPalaceRows, toStarRows
} from './legacyMeaningContent.js';

export const CONTENT_META_KEY = 'legacy_meanings_content';

const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function starUnchanged(existing, row) {
    return existing
        && existing.element === row.element
        && existing.group === row.group
        && existing.basic_meaning === row.basic_meaning
        && sameJson(existing.palace_meanings, row.palace_meanings)
        && sameJson(existing.rules, row.rules);
}

function palaceUnchanged(existing, row) {
    return existing
        && existing.short_name === row.short_name
        && existing.core_meaning === row.core_meaning
        && sameJson(existing.life_aspect, row.life_aspect)
        && sameJson(existing.keywords, row.keywords);
}

function apply(rows, find, unchanged, upsert, key, counts) {
    for (const row of rows) {
        const existing = find(row[key]);
        if (unchanged(existing, row)) { counts.unchanged += 1; continue; }
        upsert(row);
        counts[existing ? 'updated' : 'inserted'] += 1;
    }
}

/**
 * @param {{ content?: { stars: object, palaces: object } }} [options] nội dung đã nạp (mặc định đọc tệp v1)
 * @returns {{ stars: Counts, palaces: Counts, contentVersion: { stars: number, palaces: number } }}
 */
export function seedLegacyMeanings({ content = loadLegacyMeaningContent() } = {}) {
    // Kiểm tra và chuyển đổi hết trước khi mở transaction để lỗi dữ liệu không chạm vào DB.
    assertValidLegacyContent(content);
    const starRows = toStarRows(content.stars);
    const palaceRows = toPalaceRows(content.palaces);
    const contentVersion = { stars: content.stars.contentVersion, palaces: content.palaces.contentVersion };
    const report = {
        stars: { inserted: 0, updated: 0, unchanged: 0 },
        palaces: { inserted: 0, updated: 0, unchanged: 0 },
        contentVersion
    };
    withTransaction(() => {
        apply(starRows, findStarByName, starUnchanged, upsertStar, 'name', report.stars);
        apply(palaceRows, findPalaceByName, palaceUnchanged, upsertPalace, 'palace_name', report.palaces);
        getDb().prepare(`
            INSERT INTO schema_meta (key, value) VALUES (?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value
        `).run(CONTENT_META_KEY, JSON.stringify(contentVersion));
    });
    return report;
}
