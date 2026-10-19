import { readProjectionArtifact } from '../projection/projectionArtifact.js';
import { verifyExistingProjection } from '../projection/verifyProjection.js';
import { createReader, DEFAULT_REPO_ROOT, lfDigest } from '../projection/researchInputs.js';
import { evaluateRecordRelease, INTENDED_USES } from '../projection/releasePolicy.js';

const snapshots = new WeakMap();
const deny = reasons => ({ allowed: false, reasons: [...new Set(reasons)].sort() });

/** Controlled, offline load boundary. The operator establishes trust in base/code/workspace, not a JSON label. */
export function loadConditionalEvidence(options) {
    try {
        const receipt = verifyExistingProjection(options);
        const projection = readProjectionArtifact(options.artifactPath);
        if (receipt.contentDigest !== projection.contentDigest || receipt.formatVersion !== projection.formatVersion) throw new Error('snapshot changed');
        // Bind the source registry bytes actually parsed to the source-backed artifact snapshot.
        const { bytes, value: sources } = createReader(options.repoRoot ?? DEFAULT_REPO_ROOT).json(projection.inputs.sourceRegistry.path, 'docs/knowledge');
        if (lfDigest(bytes) !== projection.inputs.sourceRegistry.sha256) throw new Error('registry changed');
        const records = new Map(projection.records.map(r => [r.recordId, r]));
        const handle = Object.freeze({ formatVersion: 'b3.conditional-evidence/1' });
        snapshots.set(handle, { records, sources });
        return handle;
    } catch { throw new Error('CONDITIONAL_EVIDENCE_LOAD_FAILED'); }
}

/** Never accepts a caller's approval fields, release-policy overrides or a serialized verification receipt. */
export function assessEvidence(handle, condition, selectedProfile, intendedUse) {
    const state = snapshots.get(handle);
    const reasons = [];
    const usesKnown = INTENDED_USES.includes(intendedUse);
    if (!usesKnown) reasons.push('UNKNOWN_INTENDED_USE');
    const result = {
        availability: 'missing', sourceConsistency: state ? 'source_consistent' : 'not_established',
        sourceReview: 'not_established', runtimeApproval: 'not_established', publicRelease: 'withheld',
        conditionBinding: 'not_established', reasons, release: deny(['MISSING_TRUSTED_EVIDENCE'])
    };
    if (!state || condition.evidenceRefs.length === 0) { reasons.push('MISSING_TRUSTED_EVIDENCE'); return result; }
    const records = condition.evidenceRefs.map(id => state.records.get(id));
    if (records.some(r => !r)) { reasons.push('MISSING_TRUSTED_EVIDENCE'); return result; }
    result.availability = 'available';
    const profileKnown = state.sources.sources.some(s => s.sourceId === selectedProfile?.sourceId && (selectedProfile.schoolId === null || s.schoolId === selectedProfile.schoolId)) &&
        state.sources.editions.some(e => e.editionId === selectedProfile?.editionId && e.sourceId === selectedProfile.sourceId);
    if (selectedProfile && !profileKnown) reasons.push('PROFILE_MISMATCH');
    for (const record of records) {
        if (selectedProfile && !record.sources.some(s => s.sourceId === selectedProfile.sourceId && s.editionId === selectedProfile.editionId)) reasons.push('PROFILE_MISMATCH');
        if (selectedProfile?.schoolId && record.schoolProfile.schoolId !== selectedProfile.schoolId) reasons.push(record.schoolProfile.schoolId ? 'PROFILE_MISMATCH' : 'PROFILE_AMBIGUOUS');
        if (record.verification.research === 'CONFLICTING' || record.relations.contradicts.length) reasons.push('SOURCE_CONFLICT');
    }
    // Current research has no approved executable grammar. Referencing an existing claim/record cannot bind a new tree.
    if (intendedUse !== 'research_staging') reasons.push('CONDITION_EVIDENCE_BINDING_MISSING');
    const policies = records.map(r => evaluateRecordRelease(r.verification.releaseInput));
    result.sourceReview = policies.every(p => !p.uses.internal_interpretation.reasons.includes('SOURCE_REVIEW_NOT_GRANTED')) ? 'recorded' : 'not_granted';
    result.runtimeApproval = policies.every(p => !p.uses.internal_interpretation.reasons.includes('RUNTIME_APPROVAL_NOT_GRANTED')) ? 'recorded' : 'not_granted';
    for (const policy of policies) {
        const gate = usesKnown ? policy.uses[intendedUse] : null;
        if (!gate?.allowed) reasons.push(...(gate?.reasons ?? ['UNKNOWN_INTENDED_USE']).map(r => r.startsWith('UNKNOWN_STATUS:') ? 'UNKNOWN_STATUS' : r));
    }
    result.release = reasons.length ? deny(reasons) : { allowed: true, reasons: [] };
    result.reasons = [...new Set(reasons)].sort();
    return result;
}
