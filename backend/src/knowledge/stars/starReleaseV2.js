/**
 * Star Knowledge V2 — runtime read model for GET /api/stars and GET /api/stars/:starId.
 *
 * Reads only the derived artifact star-release.v2.json (built by backend/scripts/buildStarRelease.mjs from the
 * packet, the review ledger and the authorized reviewers). It never reads the research packet, the ledger or the
 * legacy meanings. Fail-closed: an unreadable or malformed artifact, an unknown schema, a missing star, or released
 * content whose digest or shape does not verify all give `withheld`. Identity (`displayName`) comes from the engine
 * catalog. Envelopes match the merged frontend adapter (frontend/src/tuvi/starKnowledge.js).
 */
import fs from 'node:fs';
import { getStarById } from '../../engine/starCatalog.js';
import { CONTENT_VERSION, STAR_IDS, STAR_LIBRARY_V2_ID, STAR_RELEASE_SCHEMA, canonicalJson, contentDigestOf, publicContentProblems } from './starContent.js';

export const STAR_ENTRY_SCHEMA = 'b3.public-star-knowledge/1';
export const STAR_INDEX_SCHEMA = 'b3.public-star-index/1';
export { STAR_RELEASE_SCHEMA };
const ARTIFACT_URL = new URL('./star-release.v2.json', import.meta.url);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const deepFreeze = (value) => { if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };

/** Verified released content for one artifact item, or null (then the star is withheld). */
function verifiedContent(item) {
    if (!exactKeys(item, ['starId', 'publication', 'contentDigest', 'publicContent']) || item.publication !== 'released') return null;
    try {
        if (publicContentProblems(item.publicContent).length) return null;
        if (contentDigestOf(item.publicContent) !== item.contentDigest) return null;
        // A structured copy, so later mutation of the parsed artifact cannot change what is served.
        return JSON.parse(canonicalJson(item.publicContent));
    } catch {
        return null;
    }
}

function identity(starId) {
    return { schema: STAR_ENTRY_SCHEMA, starId, displayName: getStarById(starId)?.displayName ?? null, scope: 'general' };
}

/**
 * Builds the runtime from a parsed artifact (or anything else, which fails closed to all-withheld).
 * Returns frozen envelopes: entry(starId) → envelope | null (unknown id), index() → index envelope.
 */
export function createStarReleaseRuntime(artifact) {
    const valid = isObject(artifact) && artifact.schema === STAR_RELEASE_SCHEMA && artifact.libraryId === STAR_LIBRARY_V2_ID
        && artifact.contentVersion === CONTENT_VERSION && Array.isArray(artifact.stars);
    const items = new Map();
    if (valid) {
        const ids = artifact.stars.map((item) => item?.starId);
        // Duplicate ids are ambiguous: every duplicated star stays withheld.
        for (const item of artifact.stars) if (STAR_IDS.includes(item?.starId) && ids.indexOf(item.starId) === ids.lastIndexOf(item.starId)) items.set(item.starId, item);
    }
    const entries = new Map(STAR_IDS.map((starId) => {
        const content = items.has(starId) ? verifiedContent(items.get(starId)) : null;
        const envelope = content
            ? { ...identity(starId), publication: { state: 'released', audience: 'public' }, content: { paragraphs: content.paragraphs, facts: content.facts }, contentVersion: CONTENT_VERSION }
            : { ...identity(starId), publication: { state: 'withheld', audience: 'public' } };
        return [starId, deepFreeze(envelope)];
    }));
    const index = deepFreeze({ schema: STAR_INDEX_SCHEMA, stars: STAR_IDS.map((starId) => entries.get(starId)) });
    return {
        artifactValid: valid,
        entry: (starId) => (typeof starId === 'string' && entries.has(starId) ? entries.get(starId) : null),
        index: () => index,
        releasedStarIds: () => STAR_IDS.filter((starId) => entries.get(starId).publication.state === 'released')
    };
}

/** Reads the committed artifact; any read or parse failure yields null (all withheld). */
export function loadStarReleaseArtifact(url = ARTIFACT_URL) {
    try { return JSON.parse(fs.readFileSync(url, 'utf8')); } catch { return null; }
}

const loaded = loadStarReleaseArtifact();
export const defaultStarRelease = createStarReleaseRuntime(loaded);
// Constant boot-time lines (no artifact content): an operator sees why every star is withheld.
if (loaded === null) console.error('Star release artifact unavailable: every star is withheld');
else if (!defaultStarRelease.artifactValid) console.error('Star release artifact invalid (schema, library or version): every star is withheld');
