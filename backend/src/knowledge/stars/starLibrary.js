/**
 * Star Knowledge Library V1 — read model for the 14 main stars.
 *
 * Data lives in the frozen research packet docs/knowledge/research/star-library-v1/STAR_LIBRARY.json.
 * Release is fail-closed and needs both gates: the existing record policy (projection/releasePolicy.js)
 * and a human second review of the AI-written Vietnamese text. With RECORD_GRANTS empty every entry is
 * withheld and the public view carries no content. No route mounts this module; the proposed public
 * contract is docs/tuvi/STAR_KNOWLEDGE_LIBRARY.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateRecordRelease } from '../projection/releasePolicy.js';
import { getStarById } from '../../engine/starCatalog.js';

export const STAR_LIBRARY_SCHEMA = 'b3.star-library/1';
export const STAR_ENTRY_SCHEMA = 'b3.public-star-knowledge/1';
// Order of the Juan2 per-star blocks (not the engine catalog order); the set equals the catalog's chinh_tinh stars.
export const MAIN_STAR_IDS = Object.freeze([
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'
]);
export const STAR_LIBRARY_PATH = 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json';
// The only editorial review value that may accompany a release. No v1 record carries it.
export const EDITORIAL_RELEASE_REVIEW = 'human_reviewed';
const ATTRIBUTE_KEYS = ['element', 'dipper', 'transformation', 'governs'];

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

export function loadStarLibrary(root = REPO_ROOT) {
    const library = JSON.parse(fs.readFileSync(path.join(root, STAR_LIBRARY_PATH), 'utf8'));
    if (library?.schema !== STAR_LIBRARY_SCHEMA || !Array.isArray(library.records)) {
        throw new Error('Star library: unexpected schema');
    }
    return library;
}

/** Release decision for one record: record policy from its status block, plus the editorial review gate. */
export function starRecordRelease(record, policy) {
    const release = evaluateRecordRelease(record?.status, policy);
    const reviewed = record?.editorial?.secondReview === EDITORIAL_RELEASE_REVIEW;
    return { ...release, editorialReviewed: reviewed, publicAllowed: release.publicAllowed && reviewed };
}

function disputedAttributes(record) {
    const affected = new Set((record.disputedReadings || []).flatMap((item) => item.affects || []));
    return Object.fromEntries(ATTRIBUTE_KEYS.map((key) => [key, affected.has(key)]));
}

/**
 * Public DTO in the envelope the merged Star Meaning UI validates (frontend/src/tuvi/starKnowledge.js,
 * `b3.public-star-knowledge/1`). Identity comes from the engine catalog. `content` exists only when
 * release is allowed; it is an allowlist with no locators, record ids, paths, review states or
 * confidence internals. `content.facts` is an additive extension the current adapter ignores;
 * disputed attributes are flagged so a UI never presents them as settled.
 */
export function publicStarEntry(library, starId, policy) {
    if (!MAIN_STAR_IDS.includes(starId)) {
        return { schema: STAR_ENTRY_SCHEMA, starId: null, displayName: null, scope: 'general', publication: { state: 'unsupported', audience: 'public' } };
    }
    const record = library?.records?.find((item) => item?.starId === starId);
    const released = Boolean(record) && starRecordRelease(record, policy).publicAllowed;
    const entry = { schema: STAR_ENTRY_SCHEMA, starId, displayName: getStarById(starId)?.displayName ?? null, scope: 'general',
        publication: { state: released ? 'released' : 'withheld', audience: 'public' } };
    if (!released) return entry;
    const { element, dipper, transformation, governs } = record.attributes;
    const disputed = disputedAttributes(record);
    return {
        ...entry,
        content: {
            paragraphs: [record.editorial.summaryVi, ...record.limitationsVi],
            facts: {
                element: { valuesVi: [...element.values], disputed: disputed.element },
                dipper: { value: dipper.value, disputed: disputed.dipper },
                transformation: { termVi: transformation?.termVi ?? null, disputed: disputed.transformation },
                governs: { palaceIds: [...(governs?.palaceIds ?? [])], otherVi: governs?.otherVi ?? null, disputed: disputed.governs },
                themes: record.themes.map((theme) => ({ key: theme.key, labelVi: theme.labelVi, polarity: theme.polarity, disputed: Boolean(theme.disputed) }))
            }
        },
        contentVersion: 'star-library-v1'
    };
}

/** All 14 entries in library order, for a future list endpoint. */
export function publicStarIndex(library, policy) {
    return MAIN_STAR_IDS.map((starId) => publicStarEntry(library, starId, policy));
}
