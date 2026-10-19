/** Opt-in legacy reference projection. Never imports research or writes/reseeds SQLite. */
import { loadLegacyMeaningContent, toStarRows, toPalaceRows } from '../db/legacyMeaningContent.js';
import { listCatalogStars, resolveStar } from '../engine/starCatalog.js';
import { resolvePalace } from '../engine/palaceCatalog.js';
import { selectStarMeaning } from './meaningLookup.js';

const content = loadLegacyMeaningContent();
const stars = new Map(toStarRows(content.stars).map((entry) => [entry.name, entry]));
const palaces = new Map(toPalaceRows(content.palaces).map((entry) => [entry.palace_name, entry]));
const starNames = new Map(listCatalogStars().map((entry) => [entry.displayName.toLocaleLowerCase('vi'), entry.displayName]));
const RESPONSE_SCHEMA = 'b3.meaning-response/2';
const nameError = (code) => Object.assign(new Error('Tên tra cứu không hợp lệ.'), { code });

function label(value, code) {
    // Reject controls before whitespace normalization; do not repair malformed input.
    if (typeof value !== 'string' || value.length > 120 || /[\p{Cc}\p{Cs}]/u.test(value)) throw nameError(code);
    const normalized = value.normalize('NFC').trim().replace(/\s+/gu, ' ');
    if (!normalized) throw nameError(code);
    return normalized;
}

export function parsePalace(value) {
    const requested = label(value, 'INVALID_PALACE');
    const pieces = requested.split('/').map((part) => part.trim());
    if (pieces.length > 2 || pieces.some((part) => !/^[\p{L}\p{M} ]+$/u.test(part))) throw nameError('INVALID_PALACE');
    const entries = pieces.map(resolvePalace);
    if (entries.some((entry) => !entry) || (entries.length === 2 && (entries[0].kind !== 'function' || entries[1].palaceId !== 'than'))) {
        throw nameError('INVALID_PALACE');
    }
    return { requested, entries };
}

export function parseStar(value) {
    const normalized = label(value, 'INVALID_NAME');
    if (!/^[\p{L}\p{M} ]+(?: ?\([MVĐBH]\))?$/iu.test(normalized)) throw nameError('INVALID_NAME');
    const base = normalized.replace(/\s*\([MVĐBH]\)$/iu, '').trim();
    const canonical = starNames.get(base.toLocaleLowerCase('vi'));
    // Existing catalog owns aliases. Title casing here supplies its case-sensitive resolver.
    const title = base.toLocaleLowerCase('vi').replace(/(^| )(\p{L})/gu, (_, space, char) => space + char.toLocaleUpperCase('vi'));
    return canonical || resolveStar(title).canonicalName;
}

export function validateMeaningQuery(query, star = true) {
    if (Object.keys(query).some((key) => !star || key !== 'palace')) throw nameError('INVALID_QUERY');
    if (query.palace !== undefined && typeof query.palace !== 'string') throw nameError('INVALID_PALACE');
}

function envelope(text, kind, entryScope, requestedPalace, resolvedPalace, header = null) {
    return { text, meta: {
        responseSchema: RESPONSE_SCHEMA, kind, entryScope, requestedPalace, resolvedPalace,
        palaceSpecific: kind === 'PALACE_SPECIFIC_MEANING',
        verificationStatus: header?.verification.status ?? null,
        releaseChannel: header?.release.channel ?? null,
        contentSchema: header?.schemaVersion ?? null,
        contentVersion: header?.contentVersion ?? null,
        contentOrigin: header?.contentOrigin ?? null,
        expertVerified: header?.verification.expertVerified ?? null,
        sourceReview: header?.verification.sourceReview ?? null
    } };
}

export function projectStarMeaning(doc, canonicalName, palace = null) {
    const requested = palace?.requested ?? null;
    const primary = palace?.entries[0];
    const resolved = primary?.canonicalName ?? null;
    const key = resolved || '';
    const selected = selectStarMeaning(doc, key);
    const versioned = selectStarMeaning(stars.get(canonicalName), key);
    if (!selected || !versioned || selected.scope !== versioned.scope || selected.text !== versioned.text) {
        return envelope(null, 'UNAVAILABLE', null, requested, resolved);
    }
    const specific = selected.scope === 'star_in_palace';
    return envelope(selected.text, specific ? 'PALACE_SPECIFIC_MEANING' : 'GENERAL_STAR_MEANING', selected.scope, requested, resolved, content.stars);
}

export function projectPalaceMeaning(palace, find) {
    return {
        items: palace.entries.map((entry) => {
            const doc = find(entry.chartLabel);
            const versioned = palaces.get(entry.chartLabel);
            const available = typeof doc?.core_meaning === 'string' && doc.core_meaning.length > 0 && doc.core_meaning === versioned?.core_meaning;
            return {
                // Titles are catalog/versioned labels, never unversioned database prose.
                title: versioned?.short_name || entry.canonicalName,
                ...envelope(available ? doc.core_meaning : null, available ? 'PALACE_REFERENCE_MEANING' : 'UNAVAILABLE', available ? 'palace_reference' : null, palace.requested, entry.canonicalName, available ? content.palaces : null)
            };
        }),
        meta: { responseSchema: RESPONSE_SCHEMA, requestedPalace: palace.requested }
    };
}
