// D-3 complete-profile Tứ Hóa registry (OD-D3-TUHOA/v1). INFRASTRUCTURE ONLY: not wired into chart casting,
// normalisation, overlays or interpretation. RUNTIME_ENGINE stays the only chart-casting table.
// Profiles are complete and single-source. There is no override, merge, per-cell selection or implicit fallback.
import { createHash } from 'node:crypto';
import rawData from './profiles.v1.json' with { type: 'json' };
import tuHoaMap from '../../data/tuHoaMap.json' with { type: 'json' };
import { getStarById, listCatalogStars } from '../../engine/starCatalog.js';

export const TU_HOA_SLOTS = Object.freeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
export const TU_HOA_STEMS = Object.freeze(['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý']);
export const DEFAULT_CHART_CASTING_PROFILE_ID = 'RUNTIME_ENGINE';

const TOP_KEYS = ['schema', 'status', 'authority', 'evidencePacket', 'stems', 'slots', 'defaultChartCastingProfileId', 'profiles'];
const PROFILE_KEYS = ['profileId', 'version', 'witness', 'sourceId', 'sourceClass', 'status', 'flags', 'rows', 'contentSha256', 'trace'];
const PROFILE_STATUSES = ['RESEARCH_PROFILE_NOT_ADOPTED', 'DEFAULT_CHART_CASTING_UNCHANGED'];
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const HEX64 = /^[0-9a-f]{64}$/;

const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const sameKeys = (obj, keys) => {
    const a = Object.keys(obj).sort();
    const b = [...keys].sort();
    return a.length === b.length && a.every((k, i) => k === b[i]);
};
const sameArray = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);

function contentHash(rows) {
    return createHash('sha256').update(JSON.stringify(TU_HOA_STEMS.map((st) => [st, rows[st]]))).digest('hex');
}

/** @returns {{ ok: boolean, errors: string[] }} Never throws, never reads files. */
export function validateTuHoaProfileSet(data) {
    const errors = [];
    try {
        if (!isPlain(data) || !sameKeys(data, TOP_KEYS)) {
            errors.push('TOP_KEYS expected exactly ' + TOP_KEYS.join(','));
            return { ok: false, errors };
        }
        if (data.schema !== 'b3/tu-hoa-profiles/v1') errors.push('SCHEMA ' + String(data.schema));
        if (data.status !== 'INFRASTRUCTURE_ONLY_NOT_WIRED') errors.push('STATUS ' + String(data.status));
        if (!sameArray(data.stems, TU_HOA_STEMS)) errors.push('STEMS must equal the 10 stem names in order');
        if (!sameArray(data.slots, TU_HOA_SLOTS)) errors.push('SLOTS must equal the 4 slot ids in order');
        if (!Array.isArray(data.profiles) || data.profiles.length < 1) {
            errors.push('PROFILE_COUNT profiles must be a non-empty array');
            return { ok: false, errors };
        }
        const seen = new Set();
        const hashes = new Map();
        let defaults = [];
        for (const [i, p] of data.profiles.entries()) {
            const id = isPlain(p) && typeof p.profileId === 'string' ? p.profileId : '#' + i;
            if (!isPlain(p)) { errors.push('PROFILE_KEYS ' + id + ' not an object'); continue; }
            if (typeof p.profileId !== 'string' || !ID_RE.test(p.profileId)) errors.push('PROFILE_ID ' + id);
            if (seen.has(p.profileId)) errors.push('DUPLICATE_ID ' + id);
            seen.add(p.profileId);
            if (!sameKeys(p, PROFILE_KEYS)) { errors.push('PROFILE_KEYS ' + id); continue; }
            if (!Number.isSafeInteger(p.version) || p.version < 1) errors.push('VERSION ' + id);
            // ROWS / CARRIER / ROW_DISTINCT
            let rowsOk = isPlain(p.rows) && sameKeys(p.rows, TU_HOA_STEMS);
            if (!rowsOk) errors.push('ROWS ' + id + ' must have exactly the 10 stem keys');
            else {
                for (const st of TU_HOA_STEMS) {
                    const row = p.rows[st];
                    if (!Array.isArray(row) || row.length !== 4) { errors.push('ROWS ' + id + ' ' + st + ' needs 4 carriers'); rowsOk = false; continue; }
                    for (const c of row) {
                        const star = typeof c === 'string' ? getStarById(c) : null;
                        if (!star || (star.category !== 'chinh_tinh' && star.category !== 'phu_tinh')) {
                            errors.push('CARRIER ' + id + ' ' + st + ' ' + String(c));
                        }
                    }
                    if (new Set(row).size !== 4) errors.push('ROW_DISTINCT ' + id + ' ' + st);
                }
            }
            if (rowsOk && contentHash(p.rows) !== p.contentSha256) errors.push('CONTENT_HASH ' + id);
            else if (!rowsOk && !HEX64.test(String(p.contentSha256))) errors.push('CONTENT_HASH ' + id);
            if (!PROFILE_STATUSES.includes(p.status)) errors.push('PROFILE_STATUS ' + id + ' ' + String(p.status));
            const isDefault = p.status === 'DEFAULT_CHART_CASTING_UNCHANGED';
            if (isDefault) defaults.push(p.profileId);
            if (!(typeof p.sourceId === 'string' || (p.sourceId === null && isDefault))) errors.push('SOURCE ' + id);
            // TRACE
            if (isDefault) {
                if (!isPlain(p.trace) || p.trace.file !== 'backend/src/data/tuHoaMap.json') errors.push('TRACE ' + id + ' file');
            } else if (!isPlain(p.trace) || !isPlain(p.trace.rowLines) || !sameKeys(p.trace.rowLines, TU_HOA_STEMS)) {
                errors.push('TRACE ' + id + ' rowLines must have the 10 stem keys');
            } else {
                for (const st of TU_HOA_STEMS) {
                    const e = p.trace.rowLines[st];
                    if (!isPlain(e) || typeof e.path !== 'string' || !e.path.startsWith('docs/')
                        || !Number.isInteger(e.line) || e.line < 1 || typeof e.lineSha256 !== 'string' || !HEX64.test(e.lineSha256)) {
                        errors.push('TRACE ' + id + ' ' + st);
                    }
                }
            }
            if (!Array.isArray(p.flags) || p.flags.some((f) => typeof f !== 'string' || f.length === 0)) errors.push('FLAGS ' + id);
            if (typeof p.contentSha256 === 'string') {
                if (!hashes.has(p.contentSha256)) hashes.set(p.contentSha256, []);
                hashes.get(p.contentSha256).push(p);
            }
        }
        // DEFAULT
        if (defaults.length !== 1 || defaults[0] !== data.defaultChartCastingProfileId) {
            errors.push('DEFAULT exactly one default profile equal to defaultChartCastingProfileId required (found ' + defaults.join(',') + ')');
        }
        // DUPLICATE_CONTENT: a research profile may equal the default; any other sharing fails.
        for (const [h, group] of hashes) {
            if (group.length < 2) continue;
            const nonDefault = group.filter((p) => p.status !== 'DEFAULT_CHART_CASTING_UNCHANGED');
            const hasDefault = group.length !== nonDefault.length;
            if (nonDefault.length > 1 || (!hasDefault && group.length > 1)) {
                errors.push('DUPLICATE_CONTENT ' + group.map((p) => p.profileId).join('=') + ' ' + h.slice(0, 12));
            }
        }
    } catch (err) {
        errors.push('INTERNAL ' + (err && err.message));
    }
    return { ok: errors.length === 0, errors };
}

const validation = validateTuHoaProfileSet(rawData);
if (!validation.ok) throw new Error('Invalid Tứ Hóa profile set: ' + validation.errors.join('; '));

function deepFreeze(v) {
    if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
        Object.freeze(v);
        for (const k of Object.keys(v)) deepFreeze(v[k]);
    }
    return v;
}

const DATA = deepFreeze(structuredClone(rawData));
const PROFILES = new Map(DATA.profiles.map((p) => [p.profileId, p]));
export const TU_HOA_PROFILE_IDS = Object.freeze(DATA.profiles.map((p) => p.profileId));
const ROW_CACHE = new Map();

export function getTuHoaProfile(profileId) {
    if (typeof profileId !== 'string' || !PROFILES.has(profileId)) {
        throw new RangeError('Unknown Tứ Hóa profile: ' + String(profileId));
    }
    return PROFILES.get(profileId);
}

function checkStem(stemIndex) {
    if (!Number.isInteger(stemIndex) || stemIndex < 0 || stemIndex > 9) throw new RangeError('Invalid stem index: ' + String(stemIndex));
}

function checkSlot(slot) {
    if (typeof slot !== 'string' || !TU_HOA_SLOTS.includes(slot)) throw new RangeError('Invalid Tứ Hóa slot: ' + String(slot));
}

export function tuHoaRow(profileId, stemIndex) {
    const profile = getTuHoaProfile(profileId);
    checkStem(stemIndex);
    const key = profileId + '\u0000' + stemIndex;
    let row = ROW_CACHE.get(key);
    if (!row) {
        const ids = profile.rows[TU_HOA_STEMS[stemIndex]];
        row = Object.freeze(TU_HOA_SLOTS.map((slot, i) => Object.freeze({ slot, starId: ids[i] })));
        ROW_CACHE.set(key, row);
    }
    return row;
}

export function tuHoaCarrier(profileId, stemIndex, slot) {
    const row = tuHoaRow(profileId, stemIndex);
    checkSlot(slot);
    return row[TU_HOA_SLOTS.indexOf(slot)].starId;
}

export function tuHoaConventionIdentity(profileId) {
    const p = getTuHoaProfile(profileId);
    return Object.freeze({
        profileId: p.profileId,
        version: p.version,
        contentSha256: p.contentSha256,
        witness: p.witness,
        sourceId: p.sourceId,
        status: p.status
    });
}

function palaceEntries(palaceStars) {
    if (palaceStars instanceof Map) return [...palaceStars.entries()];
    if (isPlain(palaceStars)) return Object.entries(palaceStars);
    throw new TypeError('palaceStars must be a plain object or Map');
}

export function placeTuHoa(profileId, stemIndex, palaceStars) {
    const row = tuHoaRow(profileId, stemIndex);
    const entries = palaceEntries(palaceStars);
    return Object.freeze(row.map(({ slot, starId }) => {
        const keys = entries.filter(([, ids]) => Array.isArray(ids) && ids.includes(starId)).map(([k]) => k);
        if (keys.length > 1) throw new Error('Carrier in more than one palace: ' + starId);
        return Object.freeze({ slot, carrierStarId: starId, palaceKey: keys.length === 1 ? keys[0] : null });
    }));
}

export function tuHoaCarriersAcrossProfiles(stemIndex, slot, profileIds) {
    if (!Array.isArray(profileIds) || profileIds.length === 0) throw new RangeError('profileIds must be a non-empty array');
    if (new Set(profileIds).size !== profileIds.length) throw new RangeError('profileIds must be distinct');
    checkStem(stemIndex);
    checkSlot(slot);
    const byProfile = {};
    for (const id of profileIds) byProfile[id] = tuHoaCarrier(id, stemIndex, slot);
    const carriers = [...new Set(Object.values(byProfile))].sort();
    const determinate = carriers.length === 1;
    return deepFreeze({ stemIndex, slot, byProfile, carriers, determinate, carrier: determinate ? carriers[0] : null });
}

export function verifyRuntimeEngineProfile() {
    const mismatches = [];
    try {
        const catalog = listCatalogStars();
        const runtime = PROFILES.get('RUNTIME_ENGINE');
        TU_HOA_STEMS.forEach((stem, stemIndex) => {
            const names = tuHoaMap[String(stemIndex)];
            if (!Array.isArray(names) || names.length !== 4) { mismatches.push(stem + ': engine row missing or not 4 entries'); return; }
            TU_HOA_SLOTS.forEach((slot, i) => {
                const hits = catalog.filter((s) => s.displayName === names[i]);
                const expected = runtime.rows[stem][i];
                if (hits.length !== 1) { mismatches.push(stem + ':' + slot + ' expected ' + expected + ' got unmapped name ' + names[i]); return; }
                if (hits[0].starId !== expected) mismatches.push(stem + ':' + slot + ' expected ' + expected + ' got ' + hits[0].starId);
            });
        });
    } catch (err) {
        mismatches.push('INTERNAL ' + (err && err.message));
    }
    return { ok: mismatches.length === 0, mismatches };
}
