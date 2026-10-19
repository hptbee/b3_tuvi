/**
 * Lớp B — chuẩn hóa một hồ sơ nghiên cứu thành dạng engineering-readable. Hàm thuần: không đọc tệp,
 * không sửa input. Giữ provenance, school/profile và mâu thuẫn; KHÔNG chép văn xuôi diễn giải
 * (meaningVi, conditions, branches...) và không suy điều kiện có cấu trúc từ văn xuôi.
 */
import { getStarById } from '../../engine/starCatalog.js';
import { getPalaceById } from '../../engine/palaceCatalog.js';
import { evaluateRecordRelease } from './releasePolicy.js';

const RECORD_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const STATUS_FIELDS = ['collection', 'contextMapping', 'comparison', 'research', 'sourceReview', 'runtimeApproval', 'publicRelease'];
const LAYER_FIELDS = ['implementationStatus', 'formulaStatus', 'bibliographicStatus', 'interpretationStatus'];
const PROSE_LISTS = ['conditions', 'modifiers', 'exceptions', 'exclusions', 'uncertainties'];
const LOCATOR_KEYS = new Set(['path', 'startLine', 'endLine', 'sha256', 'hashMethod', 'url', 'paragraphLocator', 'kind',
    'pageObservationRef', 'paragraphAnchor', 'sourceTextRetained', 'observedDecodedHtmlSha256']);

const isText = (v) => typeof v === 'string' && v.length > 0;
const strings = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
// Free-text metadata carried into the projection is bounded: it is provenance, never a channel for prose.
export const MAX_METADATA_TEXT = 400;
const tooLong = (v) => typeof v === 'string' && v.length > MAX_METADATA_TEXT;
const sortedUnique = (values) => [...new Set(values)].sort();

function locatorOf(ref) {
    if (ref.location && typeof ref.location === 'object') {
        const locator = {};
        for (const key of Object.keys(ref.location).sort()) if (LOCATOR_KEYS.has(key)) locator[key] = ref.location[key];
        return { kind: isText(locator.path) ? 'repository_span' : (isText(locator.url) ? 'web_locator' : 'other'), locator };
    }
    if (isText(ref.url)) return { kind: 'web_locator', locator: { url: ref.url } };
    return { kind: 'none', locator: null };
}

/**
 * @param {object} record hồ sơ thô
 * @param {string} file tệp knowledge-records.json chứa hồ sơ
 * @param {{ batchId: string, sources: { sourceIds: Set<string>, editionSource: Map<string,string> },
 *           refExists: (relPath: string, root: 'research'|'knowledge') => boolean }} ctx
 * @returns {{ ok: true, value: object } | { ok: false, recordId: string|null, reasons: string[] }}
 */
export function normalizeRecord(record, file, ctx) {
    const reasons = [];
    const recordId = record?.recordId;
    if (!isText(recordId) || !RECORD_ID.test(recordId)) {
        return { ok: false, recordId: typeof recordId === 'string' ? recordId : null, reasons: ['INVALID_RECORD_ID'] };
    }
    if (record.schemaVersion !== undefined) reasons.push(`UNSUPPORTED_SCHEMA:${JSON.stringify(record.schemaVersion)}`);
    if (record.recordFile !== undefined && record.recordFile !== file) reasons.push('BROKEN_REFERENCE:recordFile');

    // Subject identity: reuse the runtime catalogs; never alias a research id to something else.
    const subject = record.subject;
    if (!subject || typeof subject !== 'object' || Array.isArray(subject)) reasons.push('INVALID_SUBJECT');
    const starId = subject?.starId ?? null;
    const palaceId = subject?.palaceId ?? null;
    if (starId !== null && !getStarById(starId)) reasons.push(`UNKNOWN_STAR_ID:${starId}`);
    if (palaceId !== null && getPalaceById(palaceId)?.kind !== 'function') reasons.push(`UNKNOWN_PALACE_ID:${palaceId}`);
    const terms = strings(subject?.terms);
    if (starId === null && palaceId === null && terms.length === 0) reasons.push('EMPTY_SUBJECT');

    if (!isText(record.claimType)) reasons.push('MISSING_CLAIM_TYPE');
    const status = record.status;
    for (const f of STATUS_FIELDS) if (!isText(status?.[f])) reasons.push(`MISSING_STATUS:${f}`);
    for (const f of LAYER_FIELDS) if (!isText(record.verificationStatus?.[f])) reasons.push(`MISSING_VERIFICATION:${f}`);
    if (!isText(record.researchStorage)) reasons.push('MISSING_RESEARCH_STORAGE');

    // Sources: registered identity, or an explicitly provisional witness; nothing anonymous.
    const refs = Array.isArray(record.sourceReferences) ? record.sourceReferences : [];
    if (refs.length === 0) reasons.push('NO_SOURCE_REFERENCES');
    const sources = refs.map((ref, i) => {
        const sourceId = ref?.sourceId ?? null;
        const editionId = ref?.editionId ?? null;
        const provisionalWitnessId = ref?.provisionalWitnessId ?? null;
        let identity = 'registered';
        if (sourceId === null) {
            identity = 'provisional_witness';
            if (!isText(provisionalWitnessId)) reasons.push(`UNKNOWN_SOURCE_IDENTITY:sourceReferences[${i}]`);
        } else if (!ctx.sources.sourceIds.has(sourceId)) {
            reasons.push(`UNKNOWN_SOURCE:${sourceId}`);
        }
        if (editionId !== null) {
            const owner = ctx.sources.editionSource.get(editionId);
            if (!owner) reasons.push(`UNKNOWN_EDITION:${editionId}`);
            else if (owner !== sourceId) reasons.push(`EDITION_SOURCE_MISMATCH:${editionId}`);
        }
        const { kind, locator } = locatorOf(ref || {});
        if (kind === 'repository_span') {
            try {
                if (!ctx.refExists(locator.path, 'knowledge')) reasons.push(`BROKEN_REFERENCE:${locator.path}`);
            } catch (error) {
                reasons.push(`${error.code || 'UNSAFE_PATH'}:${locator.path}`);
            }
        }
        return {
            sourceId,
            editionId,
            provisionalWitnessId,
            identity,
            section: ref?.section ?? null,
            page: ref?.page ?? null,
            language: ref?.language ?? ref?.originalLanguage ?? null,
            sourceLayer: ref?.sourceLayer ?? null,
            locatorKind: kind,
            locator
        };
    });

    const refsOut = {};
    for (const key of ['dossierRef', 'evidenceRef']) {
        const value = record[key];
        if (value === undefined || value === null) { refsOut[key] = null; continue; }
        const target = String(value).split('#')[0];
        try {
            if (!ctx.refExists(target, 'research')) reasons.push(`BROKEN_REFERENCE:${key}`);
        } catch (error) {
            reasons.push(`${error.code || 'UNSAFE_PATH'}:${key}`);
        }
        refsOut[key] = value;
    }

    const metadataText = [record.schoolScope, record.recordScope, ...terms, ...strings(record.sourceFamilyDependencies), ...strings(record.contradicts),
        ...refs.flatMap((ref) => [ref?.section, ref?.sourceLayer, ref?.provisionalWitnessId]), record.dossierRef, record.evidenceRef];
    if (metadataText.some(tooLong)) reasons.push('METADATA_TEXT_TOO_LONG');
    if (reasons.length) return { ok: false, recordId, reasons };

    const knowledge = { type: record.claimType, structuredConditions: null };
    for (const list of PROSE_LISTS) {
        knowledge[list] = { representation: 'unstructured_source_prose', count: strings(record[list]).length };
    }
    const releaseInput = {
        researchStorage: record.researchStorage,
        sourceReview: status.sourceReview,
        runtimeApproval: status.runtimeApproval,
        publicRelease: status.publicRelease,
        interpretationStatus: record.verificationStatus.interpretationStatus
    };

    return {
        ok: true,
        value: {
            recordId,
            recordFile: file,
            batchId: ctx.batchId,
            subject: { starId, palaceId, ...(terms.length ? { terms } : {}) },
            recordScope: isText(record.recordScope) ? record.recordScope : null,
            schoolProfile: { schoolId: record.schoolId ?? null, scopeStatement: isText(record.schoolScope) ? record.schoolScope : null },
            sources,
            sourceFamilyDependencies: strings(record.sourceFamilyDependencies),
            knowledge,
            relations: {
                contradicts: strings(record.contradicts),
                comparisonIds: sortedUnique(strings(record.comparisonIds)),
                extendsRecordIds: sortedUnique(strings(record.extendsRecordIds))
            },
            verification: {
                research: status.research,
                collection: status.collection,
                contextMapping: status.contextMapping,
                comparison: status.comparison,
                layers: Object.fromEntries(LAYER_FIELDS.map((f) => [f, record.verificationStatus[f]])),
                releaseInput
            },
            release: evaluateRecordRelease(releaseInput),
            refs: refsOut
        }
    };
}
