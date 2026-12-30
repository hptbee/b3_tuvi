// Private natal-to-period citation overlay (M7 increment 2). Pure join of two server-built DTOs for the same chart:
// a b3.temporal-evaluation/1 (period pointers) and a b3.private-released-synthesis/1 (the released natal units the V3
// runtime actually serves on this chart, per function palace). For every palace a period pointer reaches it lists those
// served units as CITATIONS ONLY (identity and digest, no paragraphs), labelled as natal readings, never relabelled as
// period readings (a natal unit is not PERIOD_BOUND; validate.js forbids that relabel). Structural formation matches on
// the palace are listed as structure only. While D-7 is open every pointer and every link stays UNRESOLVED / candidate.
// No route, no prose, no dated event. Contract: docs/engineering/INTERPRETATION_M7_TEMPORAL_EVALUATION.md §6.
import { createHash } from 'node:crypto';
import { TEMPORAL_EVALUATION_VERSION, datedEventProblems } from './temporalEvaluation.js';

export const TEMPORAL_NATAL_OVERLAY_VERSION = 'b3.temporal-natal-overlay/1';
// Same literal as backend/src/interpretation/releasedSynthesis.js RELEASED_SYNTHESIS_SCHEMA (not imported: this module stays pure).
export const RELEASED_SYNTHESIS_SCHEMA_ID = 'b3.private-released-synthesis/1';
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const canonical = x => x && typeof x === 'object' ? Array.isArray(x) ? x.map(canonical) : Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])])) : x;
const hash = x => createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const str = v => (typeof v === 'string' ? v : null);
const strings = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
const D7_HOLD = 'UNRESOLVED_D7_OPEN';
const DERIVED_DECISION_KEYS = new Set([
    'MDC-LEVELC/1#OD-SUP-DERIVED-01',
    'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
    'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
]);
const DERIVED_FALLBACK_DECISION_KEYS = new Set([
    'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
]);

function regimeOf(e) {
    const explicit = str(e?.regime) ?? str(e?.content?.regime);
    if (explicit === 'derived_rule' || explicit === 'derived_fallback' || explicit === 'formation_peer' || explicit === 'explicit_rule') return explicit;
    const served = strings(e?.servedUnder);
    if (served.some(k => DERIVED_FALLBACK_DECISION_KEYS.has(k))) return 'derived_fallback';
    if (served.some(k => DERIVED_DECISION_KEYS.has(k))) return 'derived_rule';
    return 'explicit_rule';
}

/** One citation per served natal unit. Identity only; the reading text stays with its own released record. */
function citationOf(e, functionId, explicitStarsInPalace) {
    const regime = regimeOf(e);
    const starId = str(e.starId);
    const explicitRulePresent = regime === 'explicit_rule' || (starId !== null && explicitStarsInPalace.has(starId));
    return {
        citationKind: 'RELEASED_NATAL_UNIT', readingLayer: 'NATAL', timing: 'NATAL_NOT_PERIOD_BOUND', periodRelabel: 'FORBIDDEN',
        regime, explicitRulePresent,
        unitId: str(e.unitId), candidateId: str(e.candidateId), contentDigest: str(e.contentDigest),
        functionId, starId, cohostStarIds: strings(e.cohostStarIds), hostCategory: str(e.hostCategory),
        sourcePolarity: str(e.sourcePolarity), servedUnder: strings(e.servedUnder),
        periodApplicability: D7_HOLD, interpretation: null,
    };
}
function structuralFormations(synthPalace, overlay) {
    const catalog = (Array.isArray(synthPalace?.structure?.formations) ? synthPalace.structure.formations : []).map(f => ({
        origin: 'ENGINE_FORMULA_CATALOG', catalogId: str(f.catalogId), name: str(f.name), sourceProfile: str(f.sourceProfile),
        structuralMatch: f.structuralMatch === 'MATCH' ? 'MATCH' : 'UNKNOWN', formationStatus: str(f.formationStatus),
        periodActivation: D7_HOLD, interpretation: null }));
    const v3 = (overlay.natalFormations ?? []).map(f => ({
        origin: 'FORMATIONS_V3', definitionId: f.definitionId, formationId: f.formationId, name: f.name, status: f.status,
        anchorMatched: f.anchorMatched === true, periodActivation: D7_HOLD, interpretation: null }));
    return [...catalog, ...v3];
}

function extractSecondSelectionRefs(synthesis) {
    const idx = synthesis?.wholeChart?.evidenceIndex;
    if (!Array.isArray(idx)) return [];
    const out = [];
    for (const entry of idx) {
        if (!entry || typeof entry !== 'object' || !Array.isArray(entry.citedBy)) continue;
        const evidenceId = str(entry.evidenceId);
        const homeFunctionId = str(entry.homeFunctionId);
        for (const ref of entry.citedBy) {
            if (!ref || typeof ref !== 'object' || ref.via !== 'SECOND_SELECTION') continue;
            out.push({
                evidenceId,
                homeFunctionId,
                functionId: str(ref.functionId),
                starId: str(ref.starId),
                disclosure: 'CROSS_PALACE_DEDUP_PRIMARY_CITED_ELSEWHERE',
            });
        }
    }
    return out.sort((a, b) => `${a.evidenceId}|${a.starId}`.localeCompare(`${b.evidenceId}|${b.starId}`));
}

/**
 * Join. `natalRevision` is the committed chart digest both DTOs must belong to. Never throws on a refused synthesis:
 * every overlay then carries NOT_EVALUABLE citations with the synthesis refusal code. Throws only on a foreign evaluation,
 * a stale revision, a layout mismatch or a dated-event claim (fail closed).
 */
export function joinTemporalNatalOverlay(evaluation, synthesis, natalRevision) {
    if (evaluation?.schemaVersion !== TEMPORAL_EVALUATION_VERSION || typeof natalRevision !== 'string' || evaluation.natal?.revision !== natalRevision)
        throw Error('TEMPORAL_NATAL_OVERLAY_EVALUATION_MISMATCH');
    const synthOk = synthesis?.schema === RELEASED_SYNTHESIS_SCHEMA_ID && synthesis.ok !== false && Array.isArray(synthesis.palaces)
        && synthesis.palaces.length === 12
        && synthesis.palaces.every(p => p && typeof p === 'object' && !Array.isArray(p) && typeof p.functionId === 'string');
    const synthesisStatus = synthOk ? 'AVAILABLE' : 'NOT_EVALUABLE';
    const synthesisCode = synthOk ? null : str(synthesis?.code) ?? 'RELEASED_SYNTHESIS_UNAVAILABLE';
    const secondSelectionRefs = synthOk ? extractSecondSelectionRefs(synthesis) : [];
    const overlays = evaluation.overlays.map(o => {
        const palace = synthOk ? synthesis.palaces.find(p => p && typeof p === 'object' && p.functionId === o.natalFunctionId) : null;
        // Both DTOs describe one chart: the synthesis palace must sit on the overlay's branch.
        if (synthOk && (!palace || palace.structure?.branchId !== o.branchIndex + 1)) throw Error('TEMPORAL_NATAL_OVERLAY_LAYOUT_MISMATCH');
        const evidence = palace && Array.isArray(palace.evidence) ? palace.evidence.filter(e => e?.kind === 'RELEASED_UNIT' && e.palaceId === o.natalFunctionId) : [];
        const explicitStarsInPalace = new Set(evidence.filter(e => regimeOf(e) === 'explicit_rule').map(e => str(e.starId)).filter(Boolean));
        const citations = evidence.map(e => citationOf(e, o.natalFunctionId, explicitStarsInPalace)).sort((a, b) => String(a.unitId).localeCompare(String(b.unitId)));
        const crossPalaceDedupRefs = secondSelectionRefs.filter(x => x.functionId === o.natalFunctionId);
        return {
            branchIndex: o.branchIndex, branchName: o.branchName, natalFunctionId: o.natalFunctionId, palaceId: o.palaceId,
            isMenh: o.isMenh, isThan: o.isThan,
            pointers: o.pointers.map(p => ({ source: p.source, ref: p.ref, sourceProfileId: p.sourceProfileId, profileAdoption: p.profileAdoption,
                resolution: p.resolution === 'RESOLVED' && p.profileAdoption === 'OWNER_ADOPTED' ? 'RESOLVED' : 'UNRESOLVED', candidateLabel: 'PERIOD_POINTER_CANDIDATE' })),
            natalCitations: citations,
            crossPalaceDedupRefs,
            natalCitationStatus: !synthOk ? 'NOT_EVALUABLE' : citations.length ? 'CITED' : 'NO_RELEASED_NATAL_READING_IN_PALACE',
            ...(synthOk ? {} : { natalCitationReason: synthesisCode }),
            structuralFormations: structuralFormations(palace, o),
            link: { relation: 'PERIOD_POINTER_REACHES_NATAL_PALACE', resolution: D7_HOLD, periodReading: null,
                notice: 'NATAL_READINGS_ARE_CITED_AS_NATAL_NOT_AS_PERIOD_READINGS' },
            interpretation: null,
        };
    });
    const content = {
        schemaVersion: TEMPORAL_NATAL_OVERLAY_VERSION,
        natal: { chartId: `natal:${natalRevision}`, revision: natalRevision },
        evaluationId: evaluation.evaluationId, synthesisDigest: synthOk ? str(synthesis.synthesisDigest) : null,
        synthesisStatus, ...(synthOk ? {} : { synthesisCode }),
        overlays,
        counts: { overlays: overlays.length, palacesWithCitations: overlays.filter(o => o.natalCitations.length).length,
            citations: overlays.reduce((n, o) => n + o.natalCitations.length, 0) },
        presentation: { ...evaluation.presentation, citationsOnly: true, periodRelabel: 'FORBIDDEN' },
        resolution: 'UNRESOLVED', reasonCodes: ['D7_OPEN', 'NO_RELEASED_TEMPORAL_CLAUSE', 'NATAL_CITATION_IS_NOT_A_PERIOD_READING'],
        polarityNetting: 'NOT_PERFORMED', scoring: 'NONE',
        interpretation: null, interpretationStatus: 'UNAVAILABLE', publicRelease: 'WITHHELD', method: 'NONE',
    };
    if (datedEventProblems({ overlays: content.overlays, reasonCodes: content.reasonCodes }).length) throw Error('DATED_EVENT_CLAIM_REFUSED');
    return freeze({ ...content, overlayId: `temporal-natal-overlay:${hash(content)}` });
}
