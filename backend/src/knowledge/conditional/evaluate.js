import { evaluateCondition } from '../../engine/conditionEval.js';
import { validateInternalCondition, sameProfile, validProfile, copyData } from './contract.js';
import { normalizedFacts, factFailure } from './chartFacts.js';
import { assessEvidence } from './evidence.js';
import { INTENDED_USES } from '../projection/releasePolicy.js';

/** Pure per-chart operation: no filesystem, source rebuild, prose or approval injection. */
export function evaluateInternalCondition(candidate, facts, options = {}) {
    const checked = validateInternalCondition(candidate);
    let settings;
    let evidenceHandle;
    // Evidence handles are opaque capabilities, not JSON. Copy only diagnostic profile/use data.
    try {
        const descriptors = Object.getOwnPropertyDescriptors(options);
        if (Object.keys(descriptors).some(k => !['profile', 'intendedUse', 'evidence'].includes(k) || !Object.hasOwn(descriptors[k], 'value'))) throw new Error('options');
        settings = copyData({ profile: descriptors.profile?.value ?? null, intendedUse: descriptors.intendedUse?.value ?? 'public_interpretation' });
        evidenceHandle = descriptors.evidence?.value;
    } catch { settings = { profile: null, intendedUse: 'invalid' }; }
    if (!INTENDED_USES.includes(settings.intendedUse)) settings.intendedUse = 'unknown';
    const selected = validProfile(settings.profile) ? settings.profile : null;
    const profileReasons = !selected ? ['PROFILE_AMBIGUOUS'] : checked.ok && !sameProfile(selected, checked.condition.profile) ? ['PROFILE_MISMATCH'] : [];
    const reasonCodes = [...profileReasons];
    let evaluation = 'UNSUPPORTED';
    if (!checked.ok) reasonCodes.push('INVALID_CONDITION');
    else if (checked.unsupported.length) reasonCodes.push('UNSUPPORTED_OPERAND', ...checked.unsupported);
    else {
        const chart = normalizedFacts(facts);
        if (!chart) { evaluation = 'INDETERMINATE'; reasonCodes.push('INSUFFICIENT_FACTS', factFailure(facts)); }
        else {
            const trace = evaluateCondition(checked.expression, chart);
            evaluation = ({ satisfied: 'MATCH', not_satisfied: 'NO_MATCH', unknown: 'INDETERMINATE', not_implemented: 'UNSUPPORTED' })[trace.status];
            reasonCodes.push(evaluation === 'INDETERMINATE' ? 'INSUFFICIENT_FACTS' : evaluation === 'UNSUPPORTED' ? 'UNSUPPORTED_OPERAND' : evaluation);
        }
    }
    // Do not read options.evidence through a getter. Fake/deserialized handles are rejected by the loader's WeakMap.
    const evidence = checked.ok ? assessEvidence(evidenceHandle, checked.condition, selected, settings.intendedUse)
        : { availability: 'missing', sourceConsistency: 'not_established', sourceReview: 'not_established', runtimeApproval: 'not_established', publicRelease: 'withheld', conditionBinding: 'not_established', reasons: ['MISSING_TRUSTED_EVIDENCE'], release: { allowed: false, reasons: ['INVALID_CONDITION'] } };
    reasonCodes.push(...evidence.reasons);
    const releaseReasons = [...evidence.release.reasons, ...profileReasons];
    if (evaluation !== 'MATCH') releaseReasons.push(...reasonCodes);
    const allowed = evaluation === 'MATCH' && profileReasons.length === 0 && evidence.release.allowed && releaseReasons.length === 0;
    const { release, reasons, ...evidenceLayers } = evidence;
    return {
        formatVersion: 'b3.internal-condition-result/1', conditionId: checked.ok ? checked.condition.conditionId : null,
        conditionVersion: checked.ok ? checked.condition.schemaVersion : null, evaluation,
        reasonCodes: [...new Set(reasonCodes)].sort(), profile: selected,
        evidenceRefs: checked.ok ? [...checked.condition.evidenceRefs].sort() : [], intendedUse: settings.intendedUse,
        evidence: evidenceLayers,
        release: { allowed, reasons: [...new Set(releaseReasons)].sort() }
    };
}
