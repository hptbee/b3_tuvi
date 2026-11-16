/**
 * Star Knowledge V2 — runtime read model for GET /api/stars and GET /api/stars/:starId.
 *
 * `index()` serves a compact metadata-only list (`b3.public-star-index/1` with `schema`, `starId`,
 * `displayName`, `scope`, `publication`), while `entry(starId)` serves the full per-star envelope
 * (`b3.public-star-knowledge/1`, adding `content`, `contentVersion` and `provenance` when released).
 *
 * Reads only the derived artifact star-release.v2.json (built by backend/scripts/buildStarRelease.mjs under release
 * policy V2, docs/tuvi/RELEASE_GOVERNANCE_V2.md). It never reads the research packet, a ledger, a review report or the
 * legacy meanings, and never imports the release evaluator. Fail-closed: an unreadable or malformed artifact, a schema
 * other than `b3.star-release/2` or a policy other than `b3-release-policy/3`, a missing star, or released content whose
 * digest, shape or provenance does not verify all give `withheld`. A released envelope carries `provenance`
 * (`sourceAuthentication` unverified, with the fixed disclosure `noteVi`, or authenticated); the internal rights status
 * is never in the artifact. Identity (`displayName`) comes from the engine catalog. Envelopes match the merged frontend
 * adapter (frontend/src/tuvi/starKnowledge.js), which tolerates the additive `provenance` key.
 */
import fs from 'node:fs';
import { getStarById } from '../../engine/starCatalog.js';
import {
    CONTENT_VERSION, RELEASE_ARTIFACT_KEYS, RELEASE_POLICY, STAR_IDS, STAR_LIBRARY_V2_ID, STAR_RELEASE_SCHEMA, canonicalJson, contentDigestOf, isPublicProvenance, publicContentProblems
} from './starContent.js';

export const STAR_ENTRY_SCHEMA = 'b3.public-star-knowledge/1';
export const STAR_INDEX_SCHEMA = 'b3.public-star-index/1';
export { STAR_RELEASE_SCHEMA };
const ARTIFACT_URL = new URL('./star-release.v2.json', import.meta.url);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const deepFreeze = (value) => { if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };

/** Verified released content and provenance for one artifact item, or null (then the star is withheld). */
function verifiedContent(item) {
    if (!exactKeys(item, ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance']) || item.publication !== 'released') return null;
    if (!isPublicProvenance(item.provenance)) return null;
    try {
        if (publicContentProblems(item.publicContent).length) return null;
        if (contentDigestOf(item.publicContent) !== item.contentDigest) return null;
        // A structured copy, so later mutation of the parsed artifact cannot change what is served.
        return { ...JSON.parse(canonicalJson(item.publicContent)), provenance: JSON.parse(canonicalJson(item.provenance)) };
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
    const valid = exactKeys(artifact, RELEASE_ARTIFACT_KEYS) && artifact.schema === STAR_RELEASE_SCHEMA && artifact.policy === RELEASE_POLICY && artifact.libraryId === STAR_LIBRARY_V2_ID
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
            ? { ...identity(starId), publication: { state: 'released', audience: 'public' }, content: { paragraphs: content.paragraphs, facts: content.facts }, contentVersion: CONTENT_VERSION, provenance: content.provenance }
            : { ...identity(starId), publication: { state: 'withheld', audience: 'public' } };
        return [starId, deepFreeze(envelope)];
    }));
    // Compact index envelope: identity + public publication state only (full prose/facts stay on GET /api/stars/:starId).
    const index = deepFreeze({
        schema: STAR_INDEX_SCHEMA,
        stars: STAR_IDS.map((starId) => ({
            ...identity(starId),
            publication: { state: entries.get(starId).publication.state, audience: 'public' }
        }))
    });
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
else if (!defaultStarRelease.artifactValid) console.error('Star release artifact invalid (schema, policy, library or version): every star is withheld');
