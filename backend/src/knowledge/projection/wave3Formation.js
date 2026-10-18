/** Version 1 adapter for the frozen, implicitly versioned Wave 3 formation packet.
 * This is descriptive research metadata, never a runtime predicate catalog.
 */
import { isDeepStrictEqual } from 'node:util';
import { assertFrozen, lfDigest, ProjectionError } from './researchInputs.js';

export const WAVE3_ROOT = 'docs/knowledge/research/knowledge-wave-3/formation';
export const WAVE3_FILES = Object.freeze([
    `${WAVE3_ROOT}/FORMATION_ADJUDICATION.json`,
    `${WAVE3_ROOT}/OBSERVATION_TRIAGE.json`,
    `${WAVE3_ROOT}/PREDICATE_SPECIFICATIONS.json`
]);
export const FORMATION_ADAPTER = 'b3.wave3-formation-evidence/1';
const FORMATION = /^combo_(?:0[1-9]|[1-5][0-9]|6[0-3])$/;
const CLASS = new Set(['EXACT_NAMED', 'PARTIAL_CONDITION', 'SAME_CONFIGURATION_OTHER_NAME', 'SOURCE_VARIANT', 'NOT_FOUND', 'RELATED_DIFFERENT_SEMANTICS', 'MODERN_CONVENTION_ONLY', 'VIETNAMESE_AUTHORED_ONLY', 'UNRESOLVED']);
const CATEGORY = new Set(['RUNTIME_DEVIATES_FROM_ALL_SOURCES', 'SOURCE_CONFIRMS_RUNTIME', 'STRUCTURAL', 'SOURCE_VARIANT_PROFILE_DIFFERENCE', 'CATALOG_TEXT_ONLY', 'ALREADY_HANDLED_BY_PR86', 'NEEDS_HUMAN_READING', 'UNRESOLVED']);
const fail = message => { throw new ProjectionError('INVALID_FORMATION_EVIDENCE', message); };
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => {
    if (typeof value !== 'string' || value.length === 0 || value.length > 10000) fail('missing or oversized metadata text');
    return value;
};
const nullableText = value => value === null ? null : text(value);
const list = (value, map = text) => {
    if (!Array.isArray(value) || value.length > 1000) fail('invalid metadata list');
    return value.map(map);
};
const unique = (rows, key) => {
    const ids = rows.map(row => text(row[key]));
    if (new Set(ids).size !== ids.length) fail(`duplicate ${key}`);
    return new Map(rows.map(row => [row[key], row]));
};
const refs = value => {
    const result = list(value);
    if (new Set(result).size !== result.length) fail('duplicate reference');
    return result;
};
const keys = (value, fields) => {
    if (!object(value) || !isDeepStrictEqual(Object.keys(value).sort(), [...fields].sort())) fail('unexpected or missing evidence fields');
};
const stringMap = value => {
    if (!object(value) || Object.keys(value).length > 30) fail('invalid source metadata map');
    return Object.fromEntries(Object.entries(value).map(([key, val]) => [text(key), text(val)]));
};
// Three frozen proposal rows annotate their primary ID in parentheses. Preserve the full label.
const primaryFormation = label => {
    text(label);
    const match = /^(combo_[0-9]{2})(?: \([^\n]*\))?$/.exec(label);
    if (!match || !FORMATION.test(match[1])) fail('invalid proposal formation label');
    return match[1];
};
const sourceReference = (file, id) => ({ path: file, entryId: id });
const sortBy = key => (a, b) => a[key].localeCompare(b[key], 'en');
export const formationCounts = section => ({
    formations: section.formations.length,
    observations: section.observations.length,
    proposals: section.proposals.length,
    overlaps: section.overlaps.length
});
const expectedFields = {
    formation: ['formationId', 'catalogName', 'evidenceClass', 'sourceSupport', 'semanticClarity', 'profileComparison', 'governingPassages', 'w1CommentaryLoci', 'semanticGaps', 'crossDomainDependencies', 'humanReviewRequests', 'observationIds', 'proposalIds', 'sourceRef'],
    observation: ['observationId', 'formationId', 'category', 'kind', 'priority', 'duplicateOf', 'flags', 'evidence', 'wave2Locator', 'disposition', 'sourceRef'],
    proposal: ['proposalId', 'formationId', 'formationLabel', 'sourceProfile', 'status', 'notRuntimeAuthorization', 'completeness', 'evidence', 'openQuestions', 'annotations', 'bodyFieldsPresent', 'executableConditions', 'sourceRef']
};

/** Recheck the artifact, including forged redigested permission/predicate additions. */
export function assertFormationEvidence(section) {
    keys(section, ['adapterVersion', 'usage', 'publicApiExposure', 'runtimeEligible', 'sourceReview', 'inputs', 'counts', 'formations', 'observations', 'proposals', 'overlaps']);
    if (section.adapterVersion !== FORMATION_ADAPTER || section.usage !== 'research_only'
        || section.publicApiExposure !== 'none' || section.runtimeEligible !== false || section.sourceReview !== 'not_executed') fail('invalid research boundary');
    list(section.inputs, input => {
        keys(input, ['path', 'sha256', 'metadata']);
        if (!WAVE3_FILES.includes(input.path) || !/^[a-f0-9]{64}$/.test(input.sha256)) fail('untrusted formation input path or digest');
        keys(input.metadata, ['packet', 'baseline', 'status', 'locatorConventions']);
        text(input.metadata.packet); text(input.metadata.baseline); text(input.metadata.status); stringMap(input.metadata.locatorConventions);
        return input;
    });
    if (!isDeepStrictEqual(section.inputs.map(input => input.path), WAVE3_FILES)) fail('formation inputs must be exact and ordered');
    const formations = unique(list(section.formations, row => { keys(row, expectedFields.formation); return row; }), 'formationId');
    const observations = unique(list(section.observations, row => { keys(row, expectedFields.observation); return row; }), 'observationId');
    const proposals = unique(list(section.proposals, row => { keys(row, expectedFields.proposal); return row; }), 'proposalId');
    const checkRef = (row, file, id) => {
        if (!isDeepStrictEqual(row.sourceRef, sourceReference(file, id))) fail('broken origin reference');
    };
    for (const row of formations.values()) {
        if (!FORMATION.test(row.formationId)) fail('invalid stable formation ID');
        text(row.catalogName); text(row.semanticClarity);
        keys(row.evidenceClass, ['title', 'runtimePredicate', 'changedFromWave2']);
        if (!CLASS.has(row.evidenceClass.title) || !CLASS.has(row.evidenceClass.runtimePredicate) || typeof row.evidenceClass.changedFromWave2 !== 'boolean') fail('invalid evidence classification');
        stringMap(row.sourceSupport); stringMap(row.profileComparison);
        list(row.governingPassages, passage => { keys(passage, ['witness', 'locator', 'ref']); Object.values(passage).forEach(text); });
        for (const key of ['w1CommentaryLoci', 'semanticGaps', 'crossDomainDependencies', 'humanReviewRequests']) list(row[key]);
        for (const id of refs(row.observationIds)) if (observations.get(id)?.formationId !== row.formationId) fail('broken observation reference');
        for (const id of refs(row.proposalIds)) if (proposals.get(id)?.formationId !== row.formationId) fail('broken proposal reference');
        checkRef(row, WAVE3_FILES[0], row.formationId);
    }
    for (const row of observations.values()) {
        if (!formations.get(row.formationId)?.observationIds.includes(row.observationId) || !new RegExp(`^${row.formationId}-o[1-9][0-9]*$`).test(row.observationId)) fail('orphan observation');
        if (!CATEGORY.has(row.category) || !['P1', 'P2', 'P3'].includes(row.priority)) fail('invalid observation classification');
        text(row.kind); list(row.flags); list(row.evidence); text(row.wave2Locator); text(row.disposition);
        if (row.duplicateOf !== null && (!observations.has(row.duplicateOf) || row.duplicateOf === row.observationId)) fail('broken duplicate reference');
        checkRef(row, WAVE3_FILES[1], row.observationId);
    }
    for (const row of proposals.values()) {
        if (!formations.get(row.formationId)?.proposalIds.includes(row.proposalId) || !/^PS-A-[0-9]{2}$/.test(row.proposalId)) fail('orphan proposal');
        if (row.status !== 'PROPOSAL' || row.notRuntimeAuthorization !== true || row.executableConditions !== null) fail('proposal cannot authorize execution');
        if (primaryFormation(row.formationLabel) !== row.formationId) fail('proposal formation label mismatch');
        text(row.sourceProfile); nullableText(row.completeness); list(row.evidence); list(row.openQuestions); refs(row.bodyFieldsPresent);
        stringMap(row.annotations);
        if (Object.keys(row.annotations).some(key => !['note', 'profileNote', 'titleNote', 'structuralNote'].includes(key))) fail('unknown proposal annotation');
        checkRef(row, WAVE3_FILES[2], row.proposalId);
    }
    const overlaps = new Set();
    list(section.overlaps, row => {
        keys(row, ['a', 'b', 'why']);
        if (!observations.has(row.a) || !observations.has(row.b) || row.a === row.b) fail('broken overlap reference');
        text(row.why);
        const key = [row.a, row.b].sort().join('|');
        if (overlaps.has(key)) fail('duplicate overlap');
        overlaps.add(key);
    });
    for (const [rows, key] of [[section.formations, 'formationId'], [section.observations, 'observationId'], [section.proposals, 'proposalId']]) {
        if (!isDeepStrictEqual(rows.map(row => row[key]), [...rows].sort(sortBy(key)).map(row => row[key]))) fail('non-deterministic evidence order');
    }
    if (!isDeepStrictEqual(section.counts, formationCounts(section))) fail('formation counts mismatch');
    return section;
}

export function ingestWave3Formation({ reader, trust, entry, version }) {
    if (entry !== WAVE3_FILES[0]) throw new ProjectionError('UNSAFE_PATH', 'Wave 3 adapter entry is fixed');
    if (version !== 1) throw new ProjectionError('UNSUPPORTED_SCHEMA', 'unsupported Wave 3 formation adapter version');
    const docs = WAVE3_FILES.map(file => {
        const { bytes, value } = reader.json(file, 'docs/knowledge/research');
        assertFrozen(trust, file, bytes);
        if (!object(value) || value.schemaVersion !== undefined || value.version !== undefined || value.formatVersion !== undefined) throw new ProjectionError('UNSUPPORTED_SCHEMA', 'Wave 3 uses an implicit packet schema');
        if (!object(value.meta)) fail('missing packet metadata');
        return { file, bytes, value };
    });
    const [adjudication, triage, specifications] = docs.map(doc => doc.value);
    const section = {
        adapterVersion: FORMATION_ADAPTER,
        usage: 'research_only', publicApiExposure: 'none', runtimeEligible: false, sourceReview: 'not_executed',
        inputs: docs.map(({ file, bytes, value }) => ({ path: file, sha256: lfDigest(bytes), metadata: {
            packet: value.meta.packet, baseline: value.meta.baseline, status: value.meta.status, locatorConventions: value.meta.locatorConventions
        } })),
        formations: list(adjudication.entries, row => ({
            formationId: row.combinationId, catalogName: row.catalogName, evidenceClass: row.evidenceClass,
            sourceSupport: row.sourceSupport, semanticClarity: row.semanticClarity, profileComparison: row.profileComparison,
            governingPassages: row.governingPassages, w1CommentaryLoci: row.w1CommentaryLoci,
            semanticGaps: row.semanticGaps, crossDomainDependencies: row.crossDomainDependencies,
            humanReviewRequests: row.humanReviewRequests, observationIds: row.observationIds, proposalIds: row.predicateSpecIds,
            sourceRef: sourceReference(WAVE3_FILES[0], row.combinationId)
        })).sort(sortBy('formationId')),
        observations: list(triage.entries, row => ({
            observationId: row.id, formationId: row.formation, category: row.category, kind: row.kind, priority: row.priority,
            duplicateOf: row.duplicateOf, flags: row.flags, evidence: row.evidence, wave2Locator: row.wave2Locator,
            disposition: row.disposition, sourceRef: sourceReference(WAVE3_FILES[1], row.id)
        })).sort(sortBy('observationId')),
        proposals: list(specifications.specs, row => {
            if (row.status !== 'PROPOSAL' || row.notRuntimeAuthorization !== true) fail('invalid source proposal status');
            return {
                proposalId: row.specId, formationId: primaryFormation(row.formation), formationLabel: row.formation, sourceProfile: row.profile,
                status: row.status, notRuntimeAuthorization: row.notRuntimeAuthorization, completeness: row.completeness ?? null,
                evidence: row.evidence, openQuestions: row.openQuestions ?? [],
                annotations: Object.fromEntries(['note', 'profileNote', 'titleNote', 'structuralNote'].filter(key => Object.hasOwn(row, key)).map(key => [key, row[key]])),
                // Names only, not the proposal body, relation grammar, grade, or interpretive wording.
                bodyFieldsPresent: Object.keys(row).filter(key => !['specId', 'formation', 'profile', 'status', 'notRuntimeAuthorization', 'completeness', 'evidence', 'openQuestions'].includes(key)).sort(),
                executableConditions: null, sourceRef: sourceReference(WAVE3_FILES[2], row.specId)
            };
        }).sort(sortBy('proposalId')),
        overlaps: list(triage.overlaps, row => ({ a: row.a, b: row.b, why: row.why })).sort((a, b) => `${a.a}|${a.b}`.localeCompare(`${b.a}|${b.b}`, 'en'))
    };
    section.counts = formationCounts(section);
    if (adjudication.counts?.entries !== section.counts.formations || triage.counts?.total !== section.counts.observations
        || specifications.counts?.specs !== section.counts.proposals) fail('source counts mismatch');
    return assertFormationEvidence(section);
}
