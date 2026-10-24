/**
 * Contextual publication V1 — runtime read model for POST /api/contextual-interpretations
 * (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md, contract in docs/engineering/PUBLIC_API_CONTRACT_V1.md section 14).
 *
 * Reads only the derived artifact contextual-release.v1.json (built by backend/scripts/buildContextualRelease.mjs under
 * release policy V2) and the committed, validated contextual profile. It never reads the editorial research file, a
 * ledger, a review report or a reviewer file, and never imports the release evaluator, the contextual resolver or the
 * quality linter (an import-trace test proves it). Fail-closed:
 *   - an unreadable or malformed artifact, a schema, policy, library or version other than the expected ones, or a
 *     duplicated candidate: every candidate is withheld;
 *   - a released item is served only when its keys, provenance and publicContent shape verify, the committed profile
 *     still holds its entry with the SAME definition (entrySha256), the star and palace agree with that entry, and the
 *     unit digest re-derives (contentDigest).
 * For a chart, a released candidate is returned only when it MATCHES (UNRESOLVED is never MATCH; EXCLUDED and NO_MATCH
 * are not returned), its own star is present in its palace (anchor invariant), and no RELATED candidate of the same
 * palace and star (same mutual-exclusion group, opposite valence, a declared dispute either way, or the same scope)
 * MATCHES or is UNRESOLVED, unless the released candidate wins by explicit precedence (a strictly lower integer than
 * every such peer). Peers are evaluated from the WHOLE committed profile as if enabled, released or not, so the public
 * response never silently picks one side of a conflict.
 * The response carries no trace, reason code, candidate, entry or claim id, locator, source, attribution, reviewer,
 * model, rights status or birth data: only the public star and palace ids, the polarity label, the reviewed Vietnamese
 * text and the provenance disclosure.
 */
import fs from 'node:fs';
import { types } from 'node:util';
import { PALACE_FUNCTION_ORDER } from '../../engine/palaceCatalog.js';
import { evaluateSemanticCondition } from '../semantics/condition.js';
import { CANDIDATE_CORE, DEFAULT_CONTEXTUAL_PROFILE, evaluateContextualEntry } from '../semantics/contextualProfile.js';
import { chartContextOf } from '../semantics/contextualLeaves.js';
import { isPlainRecord, snapshotData } from '../semantics/plainSnapshot.js';
import { RELEASE_POLICY, canonicalJson, isPublicProvenance } from '../stars/starContent.js';
import {
    CONTEXTUAL_ARTIFACT_KEYS, CONTEXTUAL_CONTENT_VERSION, CONTEXTUAL_LIBRARY_ID, CONTEXTUAL_RELEASE_SCHEMA, PUBLIC_CONTENT_KEYS, PUBLIC_CONTEXTUAL_SCHEMA, PUBLIC_POLARITY,
    RELEASED_ITEM_KEYS, contextualPublicContentProblems, entrySha256Of, unitDigestMatches
} from './contextualContent.js';

export { PUBLIC_CONTEXTUAL_SCHEMA };
const ARTIFACT_URL = new URL('./contextual-release.v1.json', import.meta.url);
const { chartFactsReader, UNREADABLE, NEVER_ENABLED_VERDICTS } = CANDIDATE_CORE;
// The same bounded chart copy as the internal resolver.
const CHART_LIMITS = Object.freeze({ nodes: 60000, depth: 12, keys: 4096, string: 4096, allowUndefined: true });
const MATCH = 'MATCH';
const BLOCKING_PEER_RESULTS = Object.freeze(['MATCH', 'UNRESOLVED']);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const deepFreeze = (value) => { if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };
const copy = (value) => JSON.parse(canonicalJson(value));

/** True when two entries of the same palace and star must never be shown one without the other. */
export function related(a, b) {
    if (a.entryId === b.entryId) return false;
    if (a.mutualExclusionGroup !== null && a.mutualExclusionGroup === b.mutualExclusionGroup) return true;
    if ((a.valence === 'FAVOURABLE' && b.valence === 'UNFAVOURABLE') || (a.valence === 'UNFAVOURABLE' && b.valence === 'FAVOURABLE')) return true;
    if (a.scope !== null && a.scope === b.scope) return true;
    const disputes = (x, y) => (Array.isArray(x.disputes) ? x.disputes : []).some((d) => d?.against === y.entryId);
    return disputes(a, b) || disputes(b, a);
}

/** Verified served content of one artifact item against the committed profile entry, or null (withheld). */
function verifiedItem(item, entry) {
    if (!entry || !exactKeys(item, RELEASED_ITEM_KEYS) || item.publication !== 'released' || !isPublicProvenance(item.provenance)) return null;
    try {
        if (contextualPublicContentProblems(item.publicContent).length) return null;
        if (entrySha256Of(entry) !== item.entrySha256) return null;
        const c = item.publicContent;
        if (c.starId !== entry.starId || c.palace !== entry.palaceRole || c.polarity !== PUBLIC_POLARITY[entry.polarity]) return null;
        if (!unitDigestMatches(item)) return null;
        // A structured copy in the documented key order, so later mutation of the parsed artifact cannot change what is served.
        const provenance = item.provenance.sourceAuthentication === 'authenticated' ? { sourceAuthentication: 'authenticated' } : { sourceAuthentication: 'unverified', noteVi: item.provenance.noteVi };
        return deepFreeze({ ...Object.fromEntries(PUBLIC_CONTENT_KEYS.map((key) => [key, copy(c[key])])), provenance });
    } catch {
        return null;
    }
}

/**
 * Builds the runtime from a parsed artifact (anything else fails closed to all-withheld) and a validated contextual
 * profile (default: the committed one). interpret(normalizedChart) -> frozen public response.
 */
export function createContextualReleaseRuntime(artifact, { profile = DEFAULT_CONTEXTUAL_PROFILE } = {}) {
    const valid = exactKeys(artifact, CONTEXTUAL_ARTIFACT_KEYS) && artifact.schema === CONTEXTUAL_RELEASE_SCHEMA && artifact.policy === RELEASE_POLICY
        && artifact.libraryId === CONTEXTUAL_LIBRARY_ID && artifact.contentVersion === CONTEXTUAL_CONTENT_VERSION && Array.isArray(artifact.candidates);
    const entries = new Map((profile?.entries ?? []).map((e) => [e.entryId, e]));
    const released = new Map();
    if (valid) {
        const ids = artifact.candidates.map((item) => item?.candidateId);
        for (const item of artifact.candidates) {
            const id = item?.candidateId;
            // Duplicate ids are ambiguous: every duplicated candidate stays withheld.
            if (typeof id !== 'string' || ids.indexOf(id) !== ids.lastIndexOf(id) || item.publication !== 'released') continue;
            const content = verifiedItem(item, entries.get(id));
            if (content) released.set(id, content);
        }
    }
    // Per released candidate: its entry and its related peers of the same palace and star, as if enabled (never a
    // REJECTED or ABSTAIN entry, exactly as the resolver's as-if-enabled mode).
    const enabled = (e) => ({ ...e, enabled: true });
    const plans = [...released.keys()].map((id) => {
        const entry = entries.get(id);
        const peers = [...entries.values()].filter((e) => e.palaceRole === entry.palaceRole && e.starId === entry.starId && related(entry, e)
            && !NEVER_ENABLED_VERDICTS.includes(e.boardVerdict)).map(enabled);
        return { id, entry: enabled(entry), peers, content: released.get(id) };
    });
    const none = deepFreeze({ schema: PUBLIC_CONTEXTUAL_SCHEMA, availability: 'none_released', interpretations: [] });

    function interpret(normalizedChart) {
        if (plans.length === 0) return none;
        let chart = UNREADABLE;
        if (!types.isProxy(normalizedChart)) {
            const snap = snapshotData(normalizedChart, CHART_LIMITS);
            if (snap.ok && isPlainRecord(snap.value)) chart = snap.value;
        }
        const out = [];
        if (chart !== UNREADABLE) {
            const factsOf = chartFactsReader(chart);
            const facts = factsOf();
            const context = chartContextOf(chart);
            const results = new Map();
            const resultOf = (e) => {
                if (!results.has(e.entryId)) {
                    let result = 'UNRESOLVED';
                    try { result = evaluateContextualEntry(e, factsOf, context).result; } catch { result = 'UNRESOLVED'; }
                    results.set(e.entryId, result);
                }
                return results.get(e.entryId);
            };
            for (const plan of plans) {
                if (resultOf(plan.entry) !== MATCH) continue;
                let present = 'UNRESOLVED';
                try { present = facts === UNREADABLE ? 'UNRESOLVED' : evaluateSemanticCondition({ op: 'star_present', target: plan.entry.palaceRole, starId: plan.entry.starId }, facts).status; } catch { present = 'UNRESOLVED'; }
                if (present !== MATCH) continue;
                const blocking = plan.peers.filter((peer) => BLOCKING_PEER_RESULTS.includes(resultOf(peer)));
                const own = plan.entry.precedence;
                const wins = blocking.every((peer) => Number.isInteger(own) && Number.isInteger(peer.precedence) && own < peer.precedence);
                if (!wins) continue;
                out.push({ order: [PALACE_FUNCTION_ORDER.indexOf(plan.entry.palaceRole), plan.entry.starId, plan.id], content: plan.content });
            }
        }
        out.sort((a, b) => (a.order[0] - b.order[0]) || (a.order[1] < b.order[1] ? -1 : a.order[1] > b.order[1] ? 1 : 0) || (a.order[2] < b.order[2] ? -1 : a.order[2] > b.order[2] ? 1 : 0));
        return deepFreeze({ schema: PUBLIC_CONTEXTUAL_SCHEMA, availability: 'released', interpretations: out.map((x) => x.content) });
    }

    return {
        artifactValid: valid,
        releasedCount: () => released.size,
        interpret
    };
}

/** Reads the committed artifact; any read or parse failure yields null (all withheld). */
export function loadContextualReleaseArtifact(url = ARTIFACT_URL) {
    try { return JSON.parse(fs.readFileSync(url, 'utf8')); } catch { return null; }
}

const loaded = loadContextualReleaseArtifact();
export const defaultContextualRelease = createContextualReleaseRuntime(loaded);
// Constant boot-time lines (no artifact content): an operator sees why every candidate is withheld.
if (loaded === null) console.error('Contextual release artifact unavailable: every contextual candidate is withheld');
else if (!defaultContextualRelease.artifactValid) console.error('Contextual release artifact invalid (schema, policy, library or version): every contextual candidate is withheld');
