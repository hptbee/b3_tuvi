/** Offline consistency verification. The operator, not this code, establishes trust in the selected commit. */
import { execFileSync } from 'node:child_process';
import { buildResearchProjection } from './buildProjection.js';
import { createReader, DEFAULT_REPO_ROOT, lfDigest, RESEARCH_CI_CONFIG } from './researchInputs.js';
import { PROJECTION_FORMAT, PROJECTION_FORMAT_V2, PROJECTION_FORMAT_V2_SUPPORTING,
    readProjectionArtifact, serializeProjection, validateProjection } from './projectionArtifact.js';

export function selectedProjectionFormat(version, withSupportingEvidence = false) {
    if (![1, 2].includes(version) || typeof withSupportingEvidence !== 'boolean' || (withSupportingEvidence && version !== 2)) {
        throw new Error('supporting evidence requires version 2; supported versions are 1 and 2');
    }
    return withSupportingEvidence ? PROJECTION_FORMAT_V2_SUPPORTING : version === 2 ? PROJECTION_FORMAT_V2 : PROJECTION_FORMAT;
}

/** Require explicit immutable revision syntax. A local commit's existence is NOT approval or authenticity. */
export function requireExplicitTrustBase(trustBase) {
    if (typeof trustBase !== 'string' || !/^[a-f0-9]{40}$/.test(trustBase)) {
        throw new Error('strict verification requires an explicit --trust-base full lowercase 40-character commit SHA; no HEAD or environment fallback');
    }
}

export function verifyExistingProjection({ artifactPath, repoRoot = DEFAULT_REPO_ROOT, version = 1, withSupportingEvidence = false, trustBase } = {}) {
    requireExplicitTrustBase(trustBase);
    const expectedFormat = selectedProjectionFormat(version, withSupportingEvidence);
    if (typeof artifactPath !== 'string' || !artifactPath) throw new Error('an existing artifact path is required');
    const stored = readProjectionArtifact(artifactPath);
    if (stored.formatVersion !== expectedFormat) throw new Error('artifact format differs from selected projection options');
    const git = args => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
    try {
        if (git(['cat-file', '-t', trustBase]).trim() !== 'commit') throw new Error('not a commit');
    } catch { throw new Error('selected trust base is not an available Git commit'); }
    // The working-tree CI config controls which files/pins the builder reads. Pin it to the selected base too.
    const config = createReader(repoRoot).bytes(RESEARCH_CI_CONFIG, 'scripts/research');
    let baseConfig;
    try { baseConfig = git(['show', `${trustBase}:${RESEARCH_CI_CONFIG}`]); }
    catch { throw new Error('selected trust base has no projection research CI config'); }
    if (lfDigest(config) !== lfDigest(Buffer.from(baseConfig))) throw new Error('research CI config differs from selected trust base');
    // Pass the explicit base, never the artifact's trust label, HEAD, or RESEARCH_CI_BASE.
    const build = () => {
        const projection = buildResearchProjection({ repoRoot, version, withSupportingEvidence, trustBase }).projection;
        const check = validateProjection(projection);
        if (!check.ok) throw new Error(`rebuilt projection is invalid: ${check.errors.join('; ')}`);
        return projection;
    };
    const rebuilt = build();
    const canonical = serializeProjection(rebuilt);
    if (canonical !== serializeProjection(build())) throw new Error('source rebuild is not deterministic');
    if (serializeProjection(stored) !== canonical) throw new Error('artifact differs from fresh source-backed rebuild');
    // Separate receipt: do not change historic projection serialization or grant release permission.
    return { status: 'source_consistent', formatVersion: expectedFormat, trustBase,
        contentDigest: rebuilt.contentDigest, publicReleaseAuthorized: false };
}
