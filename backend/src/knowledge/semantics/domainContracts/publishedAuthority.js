// Lightweight published domain-contract authority loader for internal semantics consumers
// (e.g. preview/temporalEvaluation.js, preview/temporalNatalOverlay.js) without importing
// v3Runtime.js or eagerly constructing defaultV3Release.
// Must remain pinned to the exact same accepted main commits as v3Runtime.js.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDomainContractAuthority } from './loadAuthority.js';
import { inspectAuthority, COMBINED_AUTHORITY_MODE, activeDecisions as grantedAuthorityKeys, decisionLanes } from './authority.js';
export { grantedAuthorityKeys, decisionLanes };
import { loadDomainContractAuthorityV2 } from './loadAuthorityV2.js';
import { combineDomainAuthority } from './authorityCombined.js';

// The trust adapters live under the repository's scripts/, which a packaged image may omit (DEPLOYMENT.md).
// Loaded optionally via createRequire (synchronous, no top-level await): when absent, authority stays closed (null).
const require = createRequire(import.meta.url);
let makeTrustedBase = null;
try { ({ makeTrustedBase } = require('../../../../../scripts/trust/oa1-adapter.mjs')); } catch { makeTrustedBase = null; }
let makeTrustedBaseV2 = null;
try { ({ makeTrustedBaseV2 } = require('../../../../../scripts/trust/authority-v2-adapter.mjs')); } catch { makeTrustedBaseV2 = null; }

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../../../..', import.meta.url)));

export const PUBLISHED_DOMAIN_AUTHORITY_BASE = '57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
export const PUBLISHED_DOMAIN_AUTHORITY_V2_BASE = 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759';

export const AUTHORITY_RETRY_COOLDOWN_MS = 30_000;

let cachedPublishedAuthority = null;
let cachedCombinedComplete = false;
let lastAuthorityAttemptAt = -Infinity;

function isFullCombinedAuthority(cap) {
    if (!cap) return false;
    try {
        const report = inspectAuthority(cap);
        return Boolean(
            report
            && report.mode === COMBINED_AUTHORITY_MODE
            && report.adopted === true
            && report.simulated === false
            && report.trustedBaseRevision === PUBLISHED_DOMAIN_AUTHORITY_BASE
            && report.trustedBaseRevisionV2 === PUBLISHED_DOMAIN_AUTHORITY_V2_BASE,
        );
    } catch {
        return false;
    }
}

export function getCachedPublishedDomainAuthority(now = Date.now()) {
    if (cachedCombinedComplete && cachedPublishedAuthority !== null) {
        return cachedPublishedAuthority;
    }
    if (now - lastAuthorityAttemptAt < AUTHORITY_RETRY_COOLDOWN_MS) {
        return cachedPublishedAuthority;
    }
    lastAuthorityAttemptAt = now;
    try {
        const loaded = loadPublishedDomainAuthority();
        cachedPublishedAuthority = loaded;
        cachedCombinedComplete = isFullCombinedAuthority(loaded);
    } catch {
        cachedPublishedAuthority = null;
        cachedCombinedComplete = false;
    }
    return cachedPublishedAuthority;
}

export function loadPublishedDomainAuthority(
    root = REPO_ROOT,
    now = Date.now(),
    revision = PUBLISHED_DOMAIN_AUTHORITY_BASE,
    revisionV2 = PUBLISHED_DOMAIN_AUTHORITY_V2_BASE,
) {
    let v1;
    try {
        if (typeof makeTrustedBase !== 'function') return null;
        const loaded = loadDomainContractAuthority(root, now, { trustedBase: makeTrustedBase({ repoRoot: root, revision }) });
        const report = inspectAuthority(loaded.capability);
        v1 = report && report.mode === 'OWNER_ADOPTION' && report.adopted === true && report.simulated === false && report.trustedBaseRevision === revision
            ? loaded.capability
            : null;
    } catch { return null; }
    if (v1 === null || revisionV2 === null) return v1;
    try {
        if (typeof makeTrustedBaseV2 !== 'function' || typeof revisionV2 !== 'string' || !/^[a-f0-9]{40}$/.test(revisionV2)) return v1;
        const v2 = loadDomainContractAuthorityV2(root, now, { trustedBase: makeTrustedBaseV2({ repoRoot: root, revision: revisionV2 }), v1Capability: v1 });
        const combined = combineDomainAuthority(v1, v2.capability, { expectedRevisionV2: revisionV2 });
        const report = combined && inspectAuthority(combined);
        return report && report.mode === COMBINED_AUTHORITY_MODE && report.adopted === true && report.simulated === false
            && report.trustedBaseRevision === revision && report.trustedBaseRevisionV2 === revisionV2
            ? combined
            : v1;
    } catch { return v1; }
}
