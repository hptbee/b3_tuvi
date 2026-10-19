/**
 * Nội dung tra cứu ý nghĩa legacy (bảng `stars`, `palaces`): nạp, kiểm tra schema và chuyển thành dòng SQLite.
 * Đây là văn bản tham khảo cũ của ứng dụng — không phải luận giải đã duyệt nguồn hay chuyên gia.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveStar } from '../engine/starCatalog.js';
import { getPalaceById } from '../engine/palaceCatalog.js';

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data/meanings');
export const LEGACY_STAR_FILE = path.join(DATA_DIR, 'legacy-stars.v1.json');
export const LEGACY_PALACE_FILE = path.join(DATA_DIR, 'legacy-palaces.v1.json');

export const STAR_SCHEMA = 'b3.legacy-star-meanings/1';
export const PALACE_SCHEMA = 'b3.legacy-palace-meanings/1';

const ORIGIN = 'legacy_application_seed';
const VERIFICATION_STATUS = 'legacy_unverified';
const HEADER_KEYS = ['schemaVersion', 'contentVersion', 'contentOrigin', 'provenance', 'verification', 'release'];
const STAR_KEYS = ['starId', 'name', 'element', 'group', 'basicMeaning', 'palaceMeanings', 'rules'];
const PALACE_KEYS = ['palaceId', 'palaceName', 'shortName', 'coreMeaning', 'lifeAspect', 'keywords'];

const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const isStringArray = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function exactKeys(obj, allowed, where, errors) {
    if (!isPlainObject(obj)) { errors.push(`${where}: phải là object`); return false; }
    for (const k of Object.keys(obj)) if (!allowed.includes(k)) errors.push(`${where}: trường không hỗ trợ "${k}"`);
    for (const k of allowed) if (!(k in obj)) errors.push(`${where}: thiếu trường "${k}"`);
    return true;
}

function checkHeader(doc, schemaVersion, errors) {
    if (doc.schemaVersion !== schemaVersion) errors.push(`schemaVersion không hỗ trợ: ${JSON.stringify(doc.schemaVersion)}`);
    if (!Number.isInteger(doc.contentVersion) || doc.contentVersion < 1) errors.push('contentVersion phải là số nguyên dương');
    if (doc.contentOrigin !== ORIGIN) errors.push(`contentOrigin phải là "${ORIGIN}"`);
    // Không được tự gán nguồn lịch sử hoặc trạng thái chuyên gia cho văn bản legacy.
    if (doc.provenance?.historicalSourceReferences !== 'none_established') errors.push('provenance.historicalSourceReferences phải là "none_established"');
    if (doc.verification?.status !== VERIFICATION_STATUS) errors.push(`verification.status phải là "${VERIFICATION_STATUS}"`);
    if (doc.verification?.expertVerified !== false) errors.push('verification.expertVerified phải là false');
    if (doc.verification?.sourceReview !== 'not_executed') errors.push('verification.sourceReview phải là "not_executed"');
    if (doc.release?.channel !== 'legacy_public_reference') errors.push('release.channel phải là "legacy_public_reference"');
}

export function validateLegacyStarContent(doc) {
    const errors = [];
    if (!exactKeys(doc, [...HEADER_KEYS, 'stars'], 'stars document', errors)) return { ok: false, errors };
    checkHeader(doc, STAR_SCHEMA, errors);
    if (!Array.isArray(doc.stars) || doc.stars.length === 0) errors.push('stars phải là mảng không rỗng');
    const ids = new Set();
    const names = new Set();
    (Array.isArray(doc.stars) ? doc.stars : []).forEach((star, i) => {
        const where = `stars[${i}]`;
        if (!exactKeys(star, STAR_KEYS, where, errors)) return;
        const resolved = resolveStar(star.name);
        if (resolved.status !== 'known' || resolved.canonicalName !== star.name) errors.push(`${where}: tên "${star.name}" không phải tên chuẩn trong starCatalog`);
        else if (resolved.starId !== star.starId) errors.push(`${where}: starId "${star.starId}" khác catalog "${resolved.starId}"`);
        if (ids.has(star.starId)) errors.push(`${where}: trùng starId "${star.starId}"`);
        if (names.has(star.name)) errors.push(`${where}: trùng tên "${star.name}"`);
        ids.add(star.starId);
        names.add(star.name);
        if (typeof star.element !== 'string') errors.push(`${where}: element phải là chuỗi (rỗng nếu chưa có)`);
        if (!isText(star.group)) errors.push(`${where}: group rỗng`);
        if (!isText(star.basicMeaning)) errors.push(`${where}: basicMeaning rỗng`);
        if (!isPlainObject(star.palaceMeanings)) errors.push(`${where}: palaceMeanings phải là object`);
        else for (const [key, text] of Object.entries(star.palaceMeanings)) {
            if (key !== 'default' && getPalaceById(key)?.kind !== 'function') errors.push(`${where}: khóa cung không hợp lệ "${key}"`);
            if (!isText(text)) errors.push(`${where}: palaceMeanings.${key} rỗng`);
        }
        if (!Array.isArray(star.rules)) errors.push(`${where}: rules phải là mảng`);
        else star.rules.forEach((rule, j) => {
            if (!exactKeys(rule, ['condition', 'description'], `${where}.rules[${j}]`, errors)) return;
            if (!isText(rule.condition) || !isText(rule.description)) errors.push(`${where}.rules[${j}]: rỗng`);
        });
    });
    return { ok: errors.length === 0, errors };
}

export function validateLegacyPalaceContent(doc) {
    const errors = [];
    if (!exactKeys(doc, [...HEADER_KEYS, 'palaces'], 'palaces document', errors)) return { ok: false, errors };
    checkHeader(doc, PALACE_SCHEMA, errors);
    if (!Array.isArray(doc.palaces) || doc.palaces.length === 0) errors.push('palaces phải là mảng không rỗng');
    const ids = new Set();
    (Array.isArray(doc.palaces) ? doc.palaces : []).forEach((palace, i) => {
        const where = `palaces[${i}]`;
        if (!exactKeys(palace, PALACE_KEYS, where, errors)) return;
        const identity = getPalaceById(palace.palaceId);
        if (!identity) errors.push(`${where}: palaceId không có trong palaceCatalog "${palace.palaceId}"`);
        else if (identity.chartLabel !== palace.palaceName) errors.push(`${where}: palaceName "${palace.palaceName}" khác catalog "${identity.chartLabel}"`);
        if (ids.has(palace.palaceId)) errors.push(`${where}: trùng palaceId "${palace.palaceId}"`);
        ids.add(palace.palaceId);
        if (typeof palace.shortName !== 'string') errors.push(`${where}: shortName phải là chuỗi`);
        if (!isText(palace.coreMeaning)) errors.push(`${where}: coreMeaning rỗng`);
        if (!isStringArray(palace.lifeAspect)) errors.push(`${where}: lifeAspect phải là mảng chuỗi`);
        if (!isStringArray(palace.keywords)) errors.push(`${where}: keywords phải là mảng chuỗi`);
    });
    return { ok: errors.length === 0, errors };
}

/** Dòng cho repositories.upsertStar: khóa palace_meanings giữ tên cung legacy để API cũ tra cứu như trước. */
export function toStarRows(doc) {
    return doc.stars.map((star) => ({
        name: star.name,
        element: star.element,
        group: star.group,
        basic_meaning: star.basicMeaning,
        palace_meanings: Object.fromEntries(Object.entries(star.palaceMeanings).map(([key, text]) => [
            key === 'default' ? 'default' : getPalaceById(key).canonicalName,
            text
        ])),
        rules: star.rules
    }));
}

export function toPalaceRows(doc) {
    return doc.palaces.map((palace) => ({
        palace_name: palace.palaceName,
        short_name: palace.shortName,
        core_meaning: palace.coreMeaning,
        life_aspect: palace.lifeAspect,
        keywords: palace.keywords
    }));
}

export function readJsonFile(file) {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Ném lỗi LEGACY_CONTENT_INVALID nếu bất kỳ tài liệu nào không hợp lệ. */
export function assertValidLegacyContent(content) {
    const errors = [
        ...validateLegacyStarContent(content?.stars).errors.map((e) => `stars: ${e}`),
        ...validateLegacyPalaceContent(content?.palaces).errors.map((e) => `palaces: ${e}`)
    ];
    if (errors.length) {
        const error = new Error(`Dữ liệu ý nghĩa legacy không hợp lệ:\n- ${errors.join('\n- ')}`);
        error.code = 'LEGACY_CONTENT_INVALID';
        error.details = errors;
        throw error;
    }
}

/** Nạp và kiểm tra cả hai tệp; ném lỗi (không seed gì) nếu bất kỳ tệp nào không hợp lệ. */
export function loadLegacyMeaningContent({ starFile = LEGACY_STAR_FILE, palaceFile = LEGACY_PALACE_FILE } = {}) {
    const content = { stars: readJsonFile(starFile), palaces: readJsonFile(palaceFile) };
    assertValidLegacyContent(content);
    return content;
}
