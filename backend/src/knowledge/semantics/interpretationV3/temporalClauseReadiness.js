// Inert preparation only: no clause evaluator, interpretation or publication authorization.
import { isDeepStrictEqual } from 'node:util';
import { isPlainRecord, snapshotData } from '../plainSnapshot.js';
import { d7ConventionAdoption } from '../domainContracts/d7Temporal.js';
import { prepareTemporalClauseDefinition } from './temporalClauseContract.js';
import { buildTemporalContext, temporalNatalFacts, buildProposedAnnualMa } from './temporalContext.js';
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };

function safeAuthorityOption(options) {
    try {
        if (!isPlainRecord(options)) return null;
        const desc = Object.getOwnPropertyDescriptor(options, 'authority');
        return desc && Object.hasOwn(desc, 'value') ? (desc.value ?? null) : null;
    } catch {
        return null;
    }
}

export function buildTemporalClauseReadiness(handle, request, candidateId, selectedBranch = null, options = null) {
    const definition = prepareTemporalClauseDefinition(candidateId); // rechecks source spans on every call
    const reqSnap = snapshotData(request, { nodes: 128, depth: 6, keys: 16, string: 256, allowUndefined: true });
    const safeRequest = reqSnap.ok ? reqSnap.value : request;
    const context = buildTemporalContext(handle, safeRequest);
    const facts = temporalNatalFacts(handle, context, safeRequest, selectedBranch);
    const natalReady = facts.calendarCertainty === 'COMPUTED';
    const pointer = context.sourceProfileId === 'P7-C-TAISUI' && context.calculationProfileId === 'quanshu-ming-qing-year-branch-palace-v1'
        && context.periodKind === 'luu_thai_tue' && context.originLayer === 'LUU_THAI_TUE_POINTER'
        && context.calculationStatus === 'SUPPORTED' && context.provenance.sourceEvidenceVerified && context.physicalBranch !== null
        && Number.isInteger(context.periodIdentity.viewingLunarYear);
    const identity = { contextId: context.contextId, natalRevision: context.natal.revision, periodId: context.periodIdentity.id,
        sourceProfileId: context.sourceProfileId, calculationProfileId: context.calculationProfileId,
        profileEvidenceDigest: context.profileEvidenceDigest, evidenceRevision: definition.evidenceRevision, selectedBranch };
    const operand = (kind, originLayer, value) => ({ kind, originLayer, ...identity, value });
    const operands = candidateId === 'P7-T01' ? (natalReady ? [operand('NATAL_MENH_BRANCH', 'NATAL', facts.menhBranch),
        ...(pointer ? [operand('PERIOD_POINTER_BRANCH', 'LUU_THAI_TUE_POINTER', context.physicalBranch.index)] : [])]
        : [])
        : (selectedBranch !== null ? [operand('NATAL_SELECTED_BRANCH', 'NATAL', facts.selectedBranch), operand('NATAL_FUNCTION_ID', 'NATAL', facts.selectedFunctionId)] : []);
    const proposedAnnual = candidateId === 'P7-T05' && safeRequest.periodKind === 'annual_star'
        && safeRequest.sourceProfileId === 'tan-bien-annual-ma-working-edition-v1' && safeRequest.calculationProfileId === 'P7-C-T1-ANNUAL'
        ? buildProposedAnnualMa(handle, safeRequest) : null;
    const authority = safeAuthorityOption(options);
    const pointerAdopted = candidateId === 'P7-T01'
        && d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', authority) === 'OWNER_ADOPTED';
    return freeze({ ...(proposedAnnual ? { proposedAnnual } : {}), schemaVersion: 'b3.temporal-clause-readiness/1', candidateId, ...(pointerAdopted ? { pointerAuthorityAdoption: 'OWNER_ADOPTED' } : {}), identity, operands,
        requiredAnnualOperand: candidateId === 'P7-T05' ? { kind: 'ANNUAL_STAR_BRANCH', originLayer: 'ANNUAL', contextId: null, instanceId: null, value: null, sourceProfileId: 'P7-C-T1-ANNUAL', calculationProfileId: 'PROPOSED-T1-ANNUAL', starId: 'luu_thien_ma', placementDriver: 'VIEWING_YEAR_BRANCH' } : null,
        sourceReadiness: 'PINNED', contractReadiness: 'PROPOSED_NOT_ADOPTED',
        calculationReadiness: candidateId === 'P7-T01' && pointer && natalReady ? 'READY' : 'BLOCKED',
        predicateReadiness: 'BLOCKED', executionReadiness: 'DENIED', publicationReadiness: 'WITHHELD',
        reasons: [...(candidateId === 'P7-T01' && !natalReady ? ['NATAL_CALENDAR_BOUNDARY_UNCERTAIN'] : []), ...(!pointer ? ['MISSING_OR_UNSUPPORTED_YEAR_POINTER'] : []), ...(candidateId === 'P7-T05' ? [...(proposedAnnual ? ['PROFILE_NOT_ADOPTED', 'CALCULATION_AUTHORIZATION_REQUIRED', ...proposedAnnual.reasonCodes] : ['ANNUAL_PROFILE_NOT_IMPLEMENTED']), ...(selectedBranch === null ? ['MISSING_NATAL_SELECTION'] : [])] : []), 'D7_OPEN', 'CONTRACT_NOT_ADOPTED'],
        interpretation: null, interpretationStatus: 'UNAVAILABLE', publicRelease: 'WITHHELD', method: 'NONE' });
}
export function validateTemporalClauseReadiness(candidate, handle, request, candidateId, selectedBranch = null, options = null) {
    try {
        if (options !== null && options !== undefined) {
            if (!isPlainRecord(options) || 'pointerAuthorityAdoption' in options) return freeze({ valid: false });
        }
        const snap = snapshotData(candidate, { nodes: 1024, depth: 12, keys: 64, string: 1024 });
        return freeze({ valid: snap.ok && isDeepStrictEqual(snap.value, buildTemporalClauseReadiness(handle, request, candidateId, selectedBranch, options)) });
    } catch { return freeze({ valid: false }); }
}
