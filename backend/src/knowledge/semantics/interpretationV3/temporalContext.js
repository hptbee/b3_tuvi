// Private calculation context. Only the authenticated preview adapter may inspect it; no public or interpretation execution caller.
import Ajv from 'ajv';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import schema from './temporal-context.v1.schema.json' with { type: 'json' };
import evidencePins from './temporal-evidence-pins.v1.json' with { type: 'json' };
import { snapshotData } from '../plainSnapshot.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from './preview/evaluate.js';
import { createFortuneTimeContext } from '../../../time/timeContext.js';
import { CLASSICAL_MAJOR_PROFILE, CLASSICAL_MAJOR_ALGORITHM, CLASSICAL_MAJOR_COMPONENT_STATUS } from '../../classicalMajorBinding.js';
import { MODERN_MAJOR_PROFILE, MODERN_MAJOR_ALGORITHM, MODERN_MAJOR_PIN } from '../../modernMajorBinding.js';
import { MODERN_MINOR_PROFILE, MODERN_MINOR_ALGORITHM, MODERN_MINOR_PIN } from '../../modernMinorBinding.js';
import { LUU_THAI_TUE_PROFILE, LUU_THAI_TUE_SOURCES } from '../../../time/temporalStructure.js';
import { DIA_CHI } from '../../../engine/constants.js';

export const TEMPORAL_CONTEXT_VERSION = 'b3.temporal-context/1';
const parse = new Ajv({ strict: true, allErrors: true }).compile(schema);
const natals = new WeakMap();
const freeze = value => {
    if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
    return value;
};
const canonical = value => value && typeof value === 'object'
    ? Array.isArray(value) ? value.map(canonical) : Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])])) : value;
const hash = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
const exact = (value, keys) => value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).sort().join() === [...keys].sort().join();
const sourceBase = 'docs/knowledge/research/v3-p7-temporal-domain/profiles.authored.json';
// Source and calculation identities are separate. Equal arithmetic never creates an alias.
const bindings = freeze([
    { sourceProfileId: 'P7-C-CLASSICAL', calculationProfileId: CLASSICAL_MAJOR_PROFILE, periodKind: 'dai_han', capability: 'dai_han_classical',
        originLayer: 'DAI_HAN_POINTER', sourceRefs: ['docs/engineering/time/classical-dai-han-spec.json', `${sourceBase}#P7-C-CLASSICAL`],
        evidence: { algorithm: CLASSICAL_MAJOR_ALGORITHM, components: CLASSICAL_MAJOR_COMPONENT_STATUS },
        limitations: ['CLASSICAL_IMPLIED_START_AGE_STEP_NOMINAL_AGE', 'INHERITED_AI_IMAGE_READ_NOT_HUMAN_VERIFIED', 'LEAP_DAYS_1_14_INCOMPATIBLE', 'CHILD_HANDOVER_UNRESOLVED'] },
    { sourceProfileId: 'P7-C-IZTRO', calculationProfileId: MODERN_MAJOR_PROFILE, periodKind: 'dai_han', capability: 'dai_han_modern',
        originLayer: 'DAI_HAN_POINTER', sourceRefs: [`iztro@${MODERN_MAJOR_PIN}`, `${sourceBase}#P7-C-IZTRO`],
        evidence: { algorithm: MODERN_MAJOR_ALGORITHM, pin: MODERN_MAJOR_PIN },
        limitations: ['SOFTWARE_CONVENTION_NOT_CLASSICAL_AUTHORITY', 'NATAL_SPLIT_PROFILE_NOT_FULL_IZTRO_ASTROLABE', 'CHILD_HANDOVER_UNRESOLVED'] },
    { sourceProfileId: 'P7-C-MINOR-IZTRO', calculationProfileId: MODERN_MINOR_PROFILE, periodKind: 'tieu_han', capability: 'tieu_han_modern',
        originLayer: 'TIEU_HAN_POINTER', sourceRefs: [`iztro@${MODERN_MINOR_PIN}`, `${sourceBase}#P7-C-MINOR-IZTRO`],
        evidence: { algorithm: MODERN_MINOR_ALGORITHM, pin: MODERN_MINOR_PIN },
        limitations: ['SOFTWARE_AGE1_CONVENTION_NOT_CLASSICAL_AUTHORITY', 'BRANCH_SEX_AGE_PROJECTION_NOT_FULL_IZTRO_ASTROLABE', 'CHILD_INTERPRETATION_UNAUTHORIZED'] },
    { sourceProfileId: 'P7-C-TAISUI', calculationProfileId: LUU_THAI_TUE_PROFILE, periodKind: 'luu_thai_tue', capability: 'luu_thai_tue',
        originLayer: 'LUU_THAI_TUE_POINTER', sourceRefs: [...LUU_THAI_TUE_SOURCES, `${sourceBase}#P7-C-TAISUI`],
        evidence: { profile: LUU_THAI_TUE_PROFILE, sources: LUU_THAI_TUE_SOURCES },
        limitations: ['SOURCE_TRANSCRIPTION_NOT_AUTHENTICATED', 'NO_NATAL_FUNCTION_ROTATION', 'NOT_GENERIC_LUU_NIEN', 'NOT_AN_ANNUAL_STAR_INSTANCE'] },
]);

// Recheck static, reviewed source pins on every build; existing calculation gates may cache their
// own verdicts, but a changed/missing source never inherits an earlier successful context.
function evidenceVerified(pins) {
    try {
        return Array.isArray(pins) && pins.length > 0 && pins.every(pin =>
            createHash('sha256').update(readFileSync(new URL(`../../../../../${pin.path}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')).digest('hex') === pin.sha256);
    } catch { return false; }
}

const evidenceDigest = (binding, pins, verified) => hash({ binding, pins, hashMethod: evidencePins.hashMethod, verified });
const operands = kind => kind === 'dai_han' ? ['NATAL_MENH', 'NATAL_CUC', 'BIRTH_YEAR_POLARITY', 'SEX', 'NOMINAL_AGE', 'NATAL_LEAP_PROVENANCE']
    : kind === 'tieu_han' ? ['BIRTH_YEAR_BRANCH', 'SEX', 'NOMINAL_AGE', 'NATAL_LAYOUT'] : ['VIEW_LUNAR_YEAR_IDENTITY', 'NATAL_LAYOUT'];
const limitations = binding => [...(binding?.limitations ?? ['NO_IMPLEMENTED_SOURCE_PROFILE']), 'D7_OPEN_NO_INTERPRETATION_PROFILE_ADOPTED', 'SOURCE_AUTHENTICATION_AND_RIGHTS_NOT_CLEARED'];

/** Source-only presentation contract. No chart/results, execution handles or approval are supplied. */
export function temporalPreviewProfiles() {
    return freeze(bindings.map(binding => {
        const pins = evidencePins.profiles[binding.sourceProfileId];
        const fingerprint = verified => hash({ schemaVersion: TEMPORAL_CONTEXT_VERSION,
            periodKind: binding.periodKind, originLayer: binding.originLayer, calculationProfileId: binding.calculationProfileId,
            sourceProfileId: binding.sourceProfileId, profileEvidenceDigest: evidenceDigest(binding, pins, verified),
            sourceRefs: binding.sourceRefs, sourceEvidenceVerified: verified, evidencePins: pins,
            requiredOperands: operands(binding.periodKind), limitations: limitations(binding) });
        return { periodKind: binding.periodKind, originLayer: binding.originLayer, calculationProfileId: binding.calculationProfileId,
            sourceProfileId: binding.sourceProfileId, metadataFingerprints: { verified: fingerprint(true), blocked: fingerprint(false) } };
    }));
}

/** Recast and compare committed input, never accept client chart boxes, indexes or claimed validation. */
export function prepareTemporalNatal(raw) {
    const snap = snapshotData(raw, { nodes: 128, depth: 5, keys: 12, string: 256 });
    if (!snap.ok || !exact(snap.value, ['input', 'chartDigest', 'profile'])
        || !exact(snap.value.input, ['day', 'month', 'year', 'hour', 'gender'])
        || !isDeepStrictEqual(snap.value.profile, LOCAL_PROFILE) || typeof snap.value.chartDigest !== 'string'
        || !/^[a-f0-9]{64}$/.test(snap.value.chartDigest))
        return freeze({ valid: false, handle: null, reasonCodes: ['INVALID_COMMITTED_CHART'] });
    try {
        const chart = castLocalChart(snap.value.input).normalizedChart;
        if (chartDigest(chart) !== snap.value.chartDigest) return freeze({ valid: false, handle: null, reasonCodes: ['STALE_OR_MISMATCHED_NATAL_CHART'] });
        const handle = Object.freeze({ kind: 'temporal-natal-capability/1' });
        natals.set(handle, { chart, revision: snap.value.chartDigest, profile: freeze(snap.value.profile) });
        return freeze({ valid: true, handle, reasonCodes: [] });
    } catch { return freeze({ valid: false, handle: null, reasonCodes: ['INVALID_COMMITTED_CHART'] }); }
}

function requestOf(raw) {
    const snap = snapshotData(raw, { nodes: 128, depth: 6, keys: 12, string: 128 });
    if (!snap.ok || !parse(snap.value)) throw Error('INVALID_TEMPORAL_REQUEST');
    return snap.value;
}

/** Calculation/evidence axes only. NOT_EVALUABLE here describes context availability, never IU applicability. */
export function buildTemporalContext(handle, rawRequest) {
    const natal = natals.get(handle);
    if (!natal) throw Error('UNTRUSTED_TEMPORAL_NATAL');
    const request = requestOf(rawRequest);
    const binding = bindings.find(b => b.periodKind === request.periodKind && b.sourceProfileId === request.sourceProfileId && b.calculationProfileId === request.calculationProfileId);
    const pins = binding ? evidencePins.profiles[binding.sourceProfileId] : null;
    const verified = binding ? evidenceVerified(pins) : false;
    let time = null, cap = null;
    if (binding && verified) {
        const options = { view: request.view, conventions: request.conventions, gender: natal.chart.input.gender };
        // Missing age remains missing. Explicit derivation delegates exclusively to existing timeContext.
        const age = request.view.nominalAge;
        const derive = request.conventions.ageConvention === 'lunar_year_difference_plus_one';
        if (request.periodKind === 'dai_han' || request.periodKind === 'tieu_han') {
            if (age !== undefined || derive) options[request.periodKind === 'dai_han' ? 'majorPeriod' : 'minorPeriod'] = {
                profile: request.calculationProfileId, ...(age === undefined ? {} : { nominalAge: age }) };
        }
        time = createFortuneTimeContext(natal.chart, options);
        cap = time.capabilities[binding.capability];
    }
    const missingAge = binding && verified && cap.status !== 'INVALID_INPUT' && ['dai_han', 'tieu_han'].includes(request.periodKind)
        && request.view.nominalAge === undefined && time.derived.age === null;
    const calculationStatus = !binding ? 'UNSUPPORTED_PROFILE' : !verified ? 'BLOCKED_SOURCE' : missingAge && cap.status === 'NOT_APPLIED' ? 'INSUFFICIENT_INPUT' : cap.status;
    const reasonCodes = [...new Set([
        ...(!binding ? ['UNSUPPORTED_SOURCE_CALCULATION_PERIOD_BINDING'] : !verified ? ['SOURCE_EVIDENCE_PIN_MISMATCH'] : missingAge ? ['MISSING_NOMINAL_AGE'] : []),
        ...(cap?.reason ? [cap.reason] : []), ...(cap?.conventionReasons ?? []),
    ])].sort();
    const availability = calculationStatus === 'SUPPORTED' ? 'AVAILABLE' : calculationStatus === 'UNRESOLVED' ? 'UNRESOLVED' : 'NOT_EVALUABLE';
    const evidenceStatus = !binding || !verified ? 'BLOCKED' : missingAge ? 'UNRESOLVED'
        : cap.evidenceStatus ?? (calculationStatus === 'SUPPORTED' ? 'SUPPORTED_WITH_CONVENTION' : calculationStatus === 'INSUFFICIENT_INPUT' || calculationStatus === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED');
    const profileEvidenceDigest = binding ? evidenceDigest(binding, pins, verified) : hash({ unsupported: true, periodKind: request.periodKind, sourceProfileId: request.sourceProfileId, calculationProfileId: request.calculationProfileId });
    const natalConventionDigest = hash(natal.profile);
    const identity = { version: TEMPORAL_CONTEXT_VERSION, natalRevision: natal.revision, natalConventionDigest, request, profileEvidenceDigest };
    const contextId = `temporal:${hash(identity)}`;
    const placed = calculationStatus === 'SUPPORTED';
    return freeze({
        schemaVersion: TEMPORAL_CONTEXT_VERSION, contextId,
        natal: { chartId: `natal:${natal.revision}`, revision: natal.revision, conventionDigest: natalConventionDigest, calculationProfile: natal.profile },
        periodKind: request.periodKind, originLayer: binding?.originLayer ?? 'UNSUPPORTED_TEMPORAL_LAYER',
        calculationProfileId: request.calculationProfileId, sourceProfileId: request.sourceProfileId, profileEvidenceDigest,
        periodIdentity: { id: `period:${hash({ contextId, view: request.view })}`, requested: request.view,
            nominalAge: time?.derived.age ?? time?.view.nominalAge ?? null, viewingLunarYear: time?.view.lunarYear ?? null,
            yearBranch: time?.view.yearBranch ?? null, yearStem: time?.view.yearStem ?? null },
        boundaries: { requested: request.conventions, timezone: request.view.timezone ?? null,
            natalCalendar: natal.profile.calendarConvention, natalLeapConvention: 'ENGINE_DAY15_SPLIT;CLASSICAL_REFUSES_LEAP_DAYS_1_14',
            dateBoundary: 'EXISTING_TIME_CONTEXT_ONLY', flowYearMenhRotation: 'NOT_APPLIED' },
        physicalBranch: placed ? { name: cap.branch, index: DIA_CHI.indexOf(cap.branch) - 1, indexConvention: 'TY_ZERO' } : null,
        natalFunctionMapping: placed ? { palaceId: cap.palaceId, functionId: cap.functionId, originLayer: 'NATAL' } : null,
        annualStarInstances: [], calculationStatus, nativeStatus: cap?.nativeStatus ?? null, availability, evidenceStatus, reasonCodes,
        provenance: { sourceRefs: binding ? [...binding.sourceRefs] : [],
            sourceEvidenceVerified: verified,
            evidencePins: pins ?? [],
            capabilitySources: time ? time.provenance.capabilitySources[binding.capability] : [],
            ageOrigin: time?.provenance.ageOrigin ?? 'not_available', ageDerivation: time?.provenance.ageDerivation ?? 'not_applied',
            suppliedFields: time?.provenance.suppliedFields ?? [], derivedFields: time?.provenance.derivedFields ?? [],
            requiredOperands: operands(request.periodKind) },
        limitations: limitations(binding),
        interpretation: null, interpretationStatus: 'UNAVAILABLE', publicRelease: 'WITHHELD', method: 'NONE',
    });
}

/** Full rederivation binds every field, source, convention and refusal to the trusted current inputs. */
export function validateTemporalContext(candidate, natalHandle, currentRequest) {
    const snap = snapshotData(candidate, { nodes: 2048, depth: 12, keys: 128, string: 1024 });
    try { return freeze({ valid: snap.ok && isDeepStrictEqual(snap.value, buildTemporalContext(natalHandle, currentRequest)) }); }
    catch { return freeze({ valid: false }); }
}

/** Narrow facts from a recast chart and an exactly rederived context. */
export function temporalNatalFacts(handle, context, request, selectedBranch = null) {
    const natal = natals.get(handle);
    if (!natal || !validateTemporalContext(context, handle, request).valid) throw Error('UNTRUSTED_TEMPORAL_CONTEXT');
    const menh = natal.chart.palaces.filter(p => p.isMenh && p.functionId === 'menh');
    if (menh.length !== 1 || !Number.isInteger(menh[0].branchId) || menh[0].branchId < 1 || menh[0].branchId > 12) throw Error('INVALID_NATAL_MENH');
    if (selectedBranch !== null && (!Number.isInteger(selectedBranch) || selectedBranch < 0 || selectedBranch > 11)) throw Error('INVALID_NATAL_SELECTION');
    const selected = selectedBranch === null ? null : natal.chart.palaces.find(p => p.branchId === selectedBranch + 1);
    if (selectedBranch !== null && (!selected || selected.functionStatus !== 'known')) throw Error('INVALID_NATAL_MAPPING');
    return freeze({ menhBranch: menh[0].branchId - 1, selectedBranch: selected ? selected.branchId - 1 : null,
        selectedFunctionId: selected?.functionId ?? null });
}
