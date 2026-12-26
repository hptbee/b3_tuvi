// Inert AA1 proposal and trusted context binding; never an evaluator or release grant.
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { canonicalJson, sha256Hex } from '../../stars/starContent.js';
import { snapshotData } from '../plainSnapshot.js';
import { prepareTemporalClauseDefinition } from './temporalClauseContract.js';
import { buildTemporalContext, temporalNatalFacts } from './temporalContext.js';

const root = new URL('../../../../../', import.meta.url);
const pins = Object.freeze({
    'docs/knowledge/research/v3-p7-t01-editorial-candidate/source-binding.authored.json': '5e5c312a98c77d9691dc2fd86359723dbe27d708e341f46ba2ec509fac878ab1',
    'docs/knowledge/research/v3-p7-t01-editorial-candidate/semantic-attestation.authored.json': 'f902945c961e2b3f5798631c6da53a2bb5185eb29ceec1c66c75a61d0adfede3',
    'docs/knowledge/research/v3-p7-t01-editorial-candidate/editorial.authored.json': 'c0cab804e1ad9d006fb72df6abdd6ce8290edf1e1a3987eb0aca15db8b16d767',
    'docs/knowledge/research/v3-p7-temporal-domain/sources.authored.json': 'af9763f5f0e2c032aeb55b82c0895ad969eb4c5d3f5ecd2f213f003ed2a06627',
    'docs/knowledge/research/v3-p7-contract-and-source-hardening/source-refs.json': 'e52868f7ca3b12268d13f1e4d75a2da717b4dd6331d35d1ce3c18075a38a3d93',
});
const freeze = value => { if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const digest = value => sha256Hex(canonicalJson(value));
const read = path => readFileSync(new URL(path, root), 'utf8');
function sources() {
    const docs = Object.fromEntries(Object.entries(pins).map(([path, hash]) => {
        const text = read(path);
        if (sha256Hex(text) !== hash) throw Error('TEMPORAL_CANONICAL_SOURCE_PIN_MISMATCH');
        return [path, JSON.parse(text)];
    }));
    const binding = docs['docs/knowledge/research/v3-p7-t01-editorial-candidate/source-binding.authored.json'];
    const editorial = docs['docs/knowledge/research/v3-p7-t01-editorial-candidate/editorial.authored.json'];
    const inherited = docs['docs/knowledge/research/v3-p7-temporal-domain/sources.authored.json'];
    const refs = docs['docs/knowledge/research/v3-p7-contract-and-source-hardening/source-refs.json'];
    if (!isDeepStrictEqual(binding.sourceRecords.map(r => r.id), ['Q-TAISUI', 'W1-TAISUI', 'Q-HEADINGS', 'Q-ANNUAL'])) throw Error('TEMPORAL_CANONICAL_SOURCE_IDENTITY');
    for (const record of binding.sourceRecords) {
        const raw = read(record.path);
        const lines = raw.replace(/\r\n/g, '\n').split('\n');
        const span = lines.slice(record.startLine - 1, record.endLine).join('\n');
        const ref = refs.find(r => r.id === record.id), source = inherited.find(r => r.id === record.id);
        if (sha256Hex(raw) !== record.fileSha256 || span !== record.retainedText || sha256Hex(span) !== record.lfSha256 ||
            !isDeepStrictEqual(record.inheritedReference, ref) || !source || !Object.entries(source).every(([k, v]) => isDeepStrictEqual(record[k], v))) throw Error('TEMPORAL_CANONICAL_SOURCE_PIN_MISMATCH');
    }
    return { binding, editorial, researchAttestation: docs['docs/knowledge/research/v3-p7-t01-editorial-candidate/semantic-attestation.authored.json'] };
}

export function prepareTemporalCanonicalProposal(candidateId) {
    if (candidateId !== 'P7-T01') throw Error('UNSUPPORTED_TEMPORAL_CANONICAL_PROPOSAL');
    const definition = prepareTemporalClauseDefinition(candidateId), { binding, editorial, researchAttestation } = sources();
    const content = {
        schemaVersion: 'b3.temporal-canonical-proposal/1', unitId: 'temporal:QUANSHU_MING_QING:P7-T01',
        proposalStatus: 'PROPOSED_NOT_ADOPTED', sourceDefinition: definition, sourceBinding: binding, editorial, researchAttestation,
        sourcePins: pins,
        mapping: { sourceProfileId: 'QUANSHU_MING_QING', researchProfileId: 'P7-C-TAISUI',
            calculationProfileId: 'quanshu-ming-qing-year-branch-palace-v1', periodKind: 'LUU_THAI_TUE',
            technicalPeriodKind: 'luu_thai_tue', sourceOperandLayer: 'LUU_THAI_TUE', preparationOperandLayer: 'PERIOD', technicalPointerLayer: 'LUU_THAI_TUE_POINTER' },
        executionAuthorization: 'NONE', interpretation: null, publication: 'WITHHELD', method: 'NONE',
    };
    return freeze({ ...content, contentDigest: digest(content) });
}
export function validateTemporalCanonicalProposal(raw) {
    const snap = snapshotData(raw, { nodes: 8192, depth: 24, keys: 256, string: 32768 });
    try { return freeze({ valid: snap.ok && isDeepStrictEqual(snap.value, prepareTemporalCanonicalProposal('P7-T01')) }); }
    catch { return freeze({ valid: false }); }
}

/** Derives typed operands, without comparing them or granting interpretation. */
export function buildTemporalCanonicalBinding(handle, request) {
    const proposal = prepareTemporalCanonicalProposal('P7-T01');
    const context = buildTemporalContext(handle, request);
    const facts = temporalNatalFacts(handle, context, request);
    const tuple = context.periodKind === 'luu_thai_tue' && context.sourceProfileId === 'P7-C-TAISUI' &&
        context.calculationProfileId === proposal.mapping.calculationProfileId && context.originLayer === 'LUU_THAI_TUE_POINTER';
    if (!tuple) throw Error('UNSUPPORTED_TEMPORAL_CANONICAL_BINDING');
    const natalReady = facts.calendarCertainty === 'COMPUTED';
    const available = natalReady && context.calculationStatus === 'SUPPORTED' && context.provenance.sourceEvidenceVerified &&
        context.physicalBranch !== null && Number.isInteger(context.physicalBranch.index) && context.physicalBranch.index >= 0 && context.physicalBranch.index <= 11 && Number.isInteger(facts.menhBranch) && facts.menhBranch >= 0 && facts.menhBranch <= 11 && Number.isInteger(context.periodIdentity.viewingLunarYear) && context.periodIdentity.yearBranch !== null;
    const identity = { natal: context.natal, contextId: context.contextId, period: context.periodIdentity,
        boundaries: context.boundaries, researchProfileId: context.sourceProfileId, sourceProfileId: 'QUANSHU_MING_QING',
        calculationProfileId: context.calculationProfileId, periodKind: 'LUU_THAI_TUE',
        profileEvidenceDigest: context.profileEvidenceDigest, sourceEvidenceRevision: proposal.sourceDefinition.evidenceRevision,
        definitionDigest: proposal.contentDigest };
    const operand = (kind, layer, value) => ({ kind, layer, contextId: context.contextId, periodId: context.periodIdentity.id, value });
    return freeze({ schemaVersion: 'b3.temporal-canonical-binding/1', unitId: proposal.unitId, identity,
        availability: available ? 'AVAILABLE' : 'NOT_EVALUABLE', calculationStatus: context.calculationStatus,
        reasonCodes: [
            ...context.reasonCodes.filter((c) => c !== 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN'),
            ...(!natalReady || context.reasonCodes.includes('NATAL_CALENDAR_BOUNDARY_UNCERTAIN') ? ['NATAL_CALENDAR_BOUNDARY_UNCERTAIN'] : []),
            ...(!Number.isInteger(context.periodIdentity.viewingLunarYear) ? ['MISSING_VIEW_LUNAR_YEAR_IDENTITY'] : []),
        ], operands: available ? [operand('PERIOD_POINTER_BRANCH', 'LUU_THAI_TUE_POINTER', context.physicalBranch.index),
            operand('NATAL_MENH_BRANCH', 'NATAL', facts.menhBranch)] : [],
        physicalBranch: context.physicalBranch, natalFunctionMapping: context.natalFunctionMapping,
        sourceEvidenceVerified: context.provenance.sourceEvidenceVerified, executionAuthorization: 'NONE', interpretation: null, publication: 'WITHHELD', method: 'NONE' });
}
export function validateTemporalCanonicalBinding(raw, handle, request) {
    const snap = snapshotData(raw, { nodes: 4096, depth: 20, keys: 128, string: 4096 });
    try { return freeze({ valid: snap.ok && isDeepStrictEqual(snap.value, buildTemporalCanonicalBinding(handle, request)) }); }
    catch { return freeze({ valid: false }); }
}
