/**
 * Supporting Star Knowledge V1 — runtime read model for GET /api/supporting-stars and /api/supporting-stars/:starId.
 *
 * Mirrors starReleaseV2.js. Reads only the derived artifact supporting-star-release.v1.json (built by
 * backend/scripts/buildStarRelease.mjs under release policy V2, docs/tuvi/RELEASE_GOVERNANCE_V2.md). It never reads the
 * research packet, a ledger, a review report or the legacy meanings, and never imports the release evaluator.
 * Fail-closed: an unreadable or malformed artifact, a schema other than `b3.star-release/2`, a policy other than
 * `b3-release-policy/3`, an unknown library or version, a missing or duplicated star, or released content whose digest,
 * shape or provenance does not verify all give `withheld`. A released envelope carries `provenance` (see
 * starReleaseV2.js); the internal rights status is never in the artifact. Identity (`displayName`) comes from the
 * engine catalog. Contract: docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md section 5. The merged frontend adapter
 * (normalizeSupportingStarKnowledge) rejects unknown envelope keys, so it must accept `provenance` before any supporting
 * star is released (RELEASE_GOVERNANCE_V2.md, Codex handoff).
 */
import fs from 'node:fs';
import { getStarById } from '../../engine/starCatalog.js';
import {
    STAR_RELEASE_SCHEMA, SUPPORTING_CONTENT_VERSION, SUPPORTING_LIBRARY_ID, CANONICAL_SUPPORTING_STAR_IDS,
    canonicalJson, contentDigestOf, supportingReleaseContentProblems
} from './supportingStarContent.js';
import { RELEASE_ARTIFACT_KEYS, RELEASE_POLICY, isPublicProvenance } from './starContent.js';

export const SUPPORTING_ENTRY_SCHEMA = 'b3.public-supporting-star-knowledge/1';
export const SUPPORTING_INDEX_SCHEMA = 'b3.public-supporting-star-index/1';
export { STAR_RELEASE_SCHEMA };
const ARTIFACT_URL = new URL('./supporting-star-release.v1.json', import.meta.url);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const deepFreeze = (value) => { if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };

/** Verified released content and provenance for one artifact item, or null (then the star is withheld). */
function verifiedContent(item) {
    if (!exactKeys(item, ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance']) || item.publication !== 'released') return null;
    if (!isPublicProvenance(item.provenance)) return null;
    try {
        if (supportingReleaseContentProblems(item.publicContent).length) return null;
        if (contentDigestOf(item.publicContent) !== item.contentDigest) return null;
        // A structured copy, so later mutation of the parsed artifact cannot change what is served.
        return { ...JSON.parse(canonicalJson(item.publicContent)), provenance: JSON.parse(canonicalJson(item.provenance)) };
    } catch {
        return null;
    }
}

function identity(starId) {
    return { schema: SUPPORTING_ENTRY_SCHEMA, starId, displayName: getStarById(starId)?.displayName ?? null, scope: 'general' };
}

/**
 * Builds the runtime from a parsed artifact (or anything else, which fails closed to all-withheld).
 * Returns frozen envelopes: entry(starId) → envelope | null (not a cohort id), index() → index envelope.
 */
export function createSupportingStarReleaseRuntime(artifact) {
    const valid = exactKeys(artifact, RELEASE_ARTIFACT_KEYS) && artifact.schema === STAR_RELEASE_SCHEMA && artifact.policy === RELEASE_POLICY && artifact.libraryId === SUPPORTING_LIBRARY_ID
        && artifact.contentVersion === SUPPORTING_CONTENT_VERSION && Array.isArray(artifact.stars);
    const items = new Map();
    if (valid) {
        const ids = artifact.stars.map((item) => item?.starId);
        // Duplicate ids are ambiguous: every duplicated star stays withheld.
        for (const item of artifact.stars) if (CANONICAL_SUPPORTING_STAR_IDS.includes(item?.starId) && ids.indexOf(item.starId) === ids.lastIndexOf(item.starId)) items.set(item.starId, item);
    }
    const entries = new Map(CANONICAL_SUPPORTING_STAR_IDS.map((starId) => {
        const content = items.has(starId) ? verifiedContent(items.get(starId)) : null;
        const envelope = content
            ? { ...identity(starId), publication: { state: 'released', audience: 'public' }, content: { sections: content.sections, facts: content.facts }, contentVersion: SUPPORTING_CONTENT_VERSION, provenance: content.provenance }
            : { ...identity(starId), publication: { state: 'withheld', audience: 'public' } };
        return [starId, deepFreeze(envelope)];
    }));
    const index = deepFreeze({ schema: SUPPORTING_INDEX_SCHEMA, stars: CANONICAL_SUPPORTING_STAR_IDS.map((starId) => entries.get(starId)) });
    return {
        artifactValid: valid,
        entry: (starId) => (typeof starId === 'string' && entries.has(starId) ? entries.get(starId) : null),
        index: () => index,
        releasedStarIds: () => CANONICAL_SUPPORTING_STAR_IDS.filter((starId) => entries.get(starId).publication.state === 'released')
    };
}

/** Reads the committed artifact; any read or parse failure yields null (all withheld). */
export function loadSupportingStarReleaseArtifact(url = ARTIFACT_URL) {
    try { return JSON.parse(fs.readFileSync(url, 'utf8')); } catch { return null; }
}

const loaded = loadSupportingStarReleaseArtifact();
export const defaultSupportingStarRelease = createSupportingStarReleaseRuntime(loaded);
// Constant boot-time lines (no artifact content): an operator sees why every supporting star is withheld.
if (loaded === null) console.error('Supporting star release artifact unavailable: every supporting star is withheld');
else if (!defaultSupportingStarRelease.artifactValid) console.error('Supporting star release artifact invalid (schema, policy, library or version): every supporting star is withheld');
