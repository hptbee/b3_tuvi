// Assembles STAR_LIBRARY.json (b3.star-library/2) from the frozen V1 packet and the two V2 inputs.
// Run from any directory:
//   node docs/knowledge/research/star-library-v2/assemble-star-library.mjs           report only
//   node docs/knowledge/research/star-library-v2/assemble-star-library.mjs --write   write STAR_LIBRARY.json
//   node docs/knowledge/research/star-library-v2/assemble-star-library.mjs --check   exit 1 if the file is stale
// Inputs (each optional; an absent input falls back to the V1 values and is reported):
//   inputs/source-evidence.json  (b3.star-library-v2-source-evidence/1, Worker A; see SOURCES.md)
//   inputs/editorial-vi.json     (b3.star-library-v2-editorial/<n>, Worker B; see EDITORIAL.md)
// The inputs are read as they are on every run, so a new revision of either file (for example a new per-record
// editorialVersion) is picked up by re-running with --write; nothing about a revision is hard-coded here.
// Deterministic: the same inputs give byte-identical output. Writes nothing except with --write.
// Assembly grants nothing: every record keeps the non-granting status vocabulary and secondReview "pending".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
    CONTENT_DIGEST_METHOD, FACT_KEYS, NON_FLAGGING_NOTE_KINDS, STAR_IDS, STAR_LIBRARY_V2_ID, STAR_LIBRARY_V2_SCHEMA,
    buildPublicContent, canonicalJson, contentDigestOf, sha256Hex
} from '../../../../backend/src/knowledge/stars/starContent.js';

export const DIR = 'docs/knowledge/research/star-library-v2';
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const PACKET_DIR = path.join(REPO_ROOT, DIR);
export const LIBRARY_FILE = 'STAR_LIBRARY.json';
export const V1_PATH = 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json';
export const INPUT_FILES = Object.freeze({ sourceEvidence: 'inputs/source-evidence.json', editorial: 'inputs/editorial-vi.json' });
export const SOURCE_EVIDENCE_SCHEMA = /^b3\.star-library-v2-source-evidence\/1$/;
// Any revision number of the editorial schema is read with the same strict key lists below; a shape change
// shows up as an "unknown key" assembly error rather than being silently dropped.
export const EDITORIAL_SCHEMA = /^b3\.star-library-v2-editorial\/\d+$/;
// editorialVersion of a record whose text still comes from V1 (no editorial input for it).
export const V1_EDITORIAL_VERSION = 'star-library-v1.editorial';

const SOURCE_TOP_KEYS = ['schema', 'about', 'producedBy', 'inputPacket', 'hashMethod', 'sourceFiles', 'externalWitnesses', 'independenceLevels',
    'confidencePolicy', 'v1LocatorAudit', 'globalFindings', 'stars'];
const SOURCE_STAR_KEYS = ['starId', 'nameVi', 'spellingNote', 'attributes', 'transformationNote', 'themes', 'corrections', 'disputes',
    'excludedScopesAdded', 'externalExcludedScopes', 'gaps'];
const SOURCE_ATTR_KEYS = ['value', 'parse', 'confidence', 'v1Confidence', 'confidenceChange', 'evidence', 'addedVsV1', 'v1LocatorsChecked',
    'witnessAgreement', 'note', 'externalWitnesses'];
const SOURCE_THEME_KEYS = ['key', 'check', 'confidence', 'v1Confidence', 'confidenceChange', 'evidence', 'addedVsV1', 'note', 'externalWitnesses'];
const SOURCE_DISPUTE_KEYS = ['v1Topic', 'topic', 'change', 'state', 'affects', 'alternatives', 'evidence', 'externalEvidence', 'note'];
const SOURCE_FILE_IDENTITY = ['path', 'sourceId', 'editionId', 'fileLfSha256'];
const EDITORIAL_TOP_KEYS = ['schema', 'shapeDoc', 'method', 'sourceTextVisibleToAuthor', 'author', 'authorModel', 'secondReview', 'createdAt',
    'revision', 'revisedAt', 'changes', 'inputs', 'paragraphLimits', 'editorialNotes', 'glossary', 'records'];
const EDITORIAL_RECORD_KEYS = ['starId', 'v1RecordId', 'nameVi', 'editorialVersion', 'summaryVi', 'explainerVi', 'limitationsVi', 'disputeNotes',
    'paragraphCount', 'themeLabelsVi', 'otherVi', 'revisionNote', 'changeLog', 'withdrawnDisputes'];

export const lfText = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const unknownKeys = (value, allowed) => (isObject(value) ? Object.keys(value).filter((key) => !allowed.includes(key)) : []);
const pick = (value, keys) => Object.fromEntries(keys.filter((key) => value[key] !== undefined).map((key) => [key, clone(value[key])]));
const omit = (value, keys) => Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key)).map(([key, v]) => [key, clone(v)]));

function readInput(dir, rel, schema, topKeys, problems) {
    const file = path.join(dir, rel);
    if (!fs.existsSync(file)) return null;
    const text = lfText(file);
    let json;
    try { json = JSON.parse(text); } catch { problems.push(`${rel}: invalid JSON`); return null; }
    if (!isObject(json) || !schema.test(json.schema ?? '')) { problems.push(`${rel}: unexpected schema ${JSON.stringify(json?.schema)}`); return null; }
    for (const key of unknownKeys(json, topKeys)) problems.push(`${rel}: unknown top-level key ${key}`);
    return { rel, json, sha256LF: sha256Hex(text) };
}

function byStar(input, listKey, allowedKeys, problems) {
    const map = new Map();
    if (!input) return map;
    const list = input.json[listKey];
    if (!Array.isArray(list)) { problems.push(`${input.rel}: ${listKey} must be an array`); return map; }
    for (const item of list) {
        if (!isObject(item) || !STAR_IDS.includes(item.starId)) { problems.push(`${input.rel}: entry with unknown starId ${JSON.stringify(item?.starId)}`); continue; }
        if (map.has(item.starId)) { problems.push(`${input.rel}: duplicate entry for ${item.starId}`); continue; }
        for (const key of unknownKeys(item, allowedKeys)) problems.push(`${input.rel}: ${item.starId}: unknown key ${key}`);
        map.set(item.starId, item);
    }
    return map;
}

/** Keys that are wording (editorial) or derived; everything else in a record is source-derived. */
const NON_SOURCE_KEYS = ['recordId', 'derivedFrom', 'editorial', 'limitationsVi', 'editorialVersion', 'sourceRevision', 'publicContent', 'contentDigest'];

/** Evidence projection of a record: everything source-derived, without editorial wording or derived fields. */
export function sourceProjection(record, sourceFiles) {
    const strip = (attr) => (attr === null ? null : omit(attr, ['termVi', 'otherVi']));
    const projection = omit(record, NON_SOURCE_KEYS);
    projection.attributes = Object.fromEntries(Object.entries(record.attributes).map(([key, attr]) => [key, strip(attr)]));
    projection.themes = record.themes.map((theme) => omit(theme, ['labelVi']));
    projection.disputedReadings = record.disputedReadings.map((d) => omit(d, ['editorialAffects', 'editorialKind']));
    const used = new Set();
    const visit = (value) => {
        if (Array.isArray(value)) value.forEach(visit);
        else if (isObject(value)) { if (typeof value.source === 'string' && Number.isInteger(value.startLine)) used.add(value.source); Object.values(value).forEach(visit); }
    };
    visit(projection);
    projection.sourceFiles = Object.fromEntries([...used].sort().map((key) => [key, sourceFiles?.[key]?.fileLfSha256 ?? null]));
    return projection;
}

export const sourceRevisionOf = (record, sourceFiles) => sha256Hex(canonicalJson(sourceProjection(record, sourceFiles)));

/** V1 attribute with Worker A's verified value, parse, confidence and complete evidence; A's audit goes to sourceCheck. */
function mergeAttribute(key, base, src, starId, problems) {
    if (src === null) return null;
    if (base === null) { problems.push(`${starId}.${key}: source evidence gives a value where V1 has null`); return null; }
    for (const k of unknownKeys(src, SOURCE_ATTR_KEYS)) problems.push(`${starId}.${key}: unknown source attribute key ${k}`);
    const attr = clone(base);
    const v = src.value;
    if (key === 'element') { attr.values = clone(v); if (attr.legacyEngineElement !== null && attr.legacyEngineElement !== undefined) attr.agreesWithLegacy = Array.isArray(v) && v.includes(attr.legacyEngineElement); }
    else if (key === 'dipper') attr.value = v;
    else if (key === 'transformation') { attr.term = v?.term; attr.termVi = v?.termVi; }
    else if (key === 'governs') attr.palaceIds = clone(v?.palaceIds);
    attr.parse = src.parse;
    attr.confidence = src.confidence;
    attr.evidence = clone(src.evidence);
    attr.sourceCheck = omit(src, ['value', 'parse', 'confidence', 'evidence']);
    return attr;
}

function mergeDisputes(base, src, starId, problems, notes) {
    const result = clone(base.disputedReadings);
    const withdrawn = [];
    const sourceNotes = [];
    for (const d of src?.disputes ?? []) {
        for (const k of unknownKeys(d, SOURCE_DISPUTE_KEYS)) problems.push(`${starId}: unknown dispute key ${k}`);
        if (!['new', 'amended', 'unchanged_with_note', 'withdrawn_as_source_dispute'].includes(d.change)) { problems.push(`${starId}: unknown dispute change ${JSON.stringify(d.change)}`); continue; }
        const extra = { change: d.change, ...(d.note === undefined ? {} : { note: d.note }) };
        if (d.change === 'new') {
            if (typeof d.topic !== 'string') { problems.push(`${starId}: a new dispute needs a topic`); continue; }
            result.push({ topic: d.topic, state: d.state, alternatives: clone(d.alternatives), evidence: clone(d.evidence), affects: clone(d.affects),
                ...(d.externalEvidence === undefined ? {} : { externalEvidence: clone(d.externalEvidence) }), sourceCheck: extra });
            continue;
        }
        const index = result.findIndex((item) => item.topic === d.v1Topic);
        if (index < 0) {
            // Not a V1 dispute: kept as a source note, never as a dispute, and reported.
            sourceNotes.push({ topic: d.v1Topic, ...pick(d, ['state', 'affects', 'evidence']), ...extra });
            notes.push(`${starId}: source dispute "${d.v1Topic}" (${d.change}) matches no V1 dispute; recorded under sourceNotes`);
            continue;
        }
        if (d.change === 'amended') {
            const v1 = result[index];
            result[index] = { topic: v1.topic, state: d.state, alternatives: clone(d.alternatives ?? v1.alternatives), evidence: clone(d.evidence ?? v1.evidence),
                affects: clone(d.affects ?? v1.affects), ...(d.externalEvidence === undefined ? {} : { externalEvidence: clone(d.externalEvidence) }), sourceCheck: extra };
        } else if (d.change === 'unchanged_with_note') {
            result[index].sourceCheck = extra;
        } else if (d.change === 'withdrawn_as_source_dispute') {
            withdrawn.push({ topic: result[index].topic, affects: clone(result[index].affects), evidence: clone(d.evidence ?? result[index].evidence), sourceCheck: extra });
            result.splice(index, 1);
        } else {
            problems.push(`${starId}: unknown dispute change ${JSON.stringify(d.change)}`);
        }
    }
    return { disputedReadings: result, withdrawnDisputes: withdrawn, sourceNotes };
}

/** Builds the V2 library. Returns { library, report, problems }; problems are merge errors, not validation. */
export function assembleLibrary({ root = REPO_ROOT, dir = PACKET_DIR } = {}) {
    const problems = [];
    const notes = [];
    const v1Text = lfText(path.join(root, V1_PATH));
    const v1 = JSON.parse(v1Text);
    const sourceInput = readInput(dir, INPUT_FILES.sourceEvidence, SOURCE_EVIDENCE_SCHEMA, SOURCE_TOP_KEYS, problems);
    const editorialInput = readInput(dir, INPUT_FILES.editorial, EDITORIAL_SCHEMA, EDITORIAL_TOP_KEYS, problems);
    const sourceMap = byStar(sourceInput, 'stars', SOURCE_STAR_KEYS, problems);
    const editorialMap = byStar(editorialInput, 'records', EDITORIAL_RECORD_KEYS, problems);
    // Worker A's packet hash follows the locator convention (LF lines joined, no trailing newline).
    if (sourceInput && sourceInput.json.inputPacket?.fileLfSha256 !== sha256Hex(v1Text.replace(/\n$/, ''))) problems.push(`${INPUT_FILES.sourceEvidence}: inputPacket hash does not match the V1 packet`);
    if (sourceInput && sourceInput.json.hashMethod !== v1.hashMethod) problems.push(`${INPUT_FILES.sourceEvidence}: hashMethod differs from V1`);
    if (editorialInput && (editorialInput.json.sourceTextVisibleToAuthor !== false || editorialInput.json.secondReview !== 'pending')) {
        problems.push(`${INPUT_FILES.editorial}: must be written without source text in view and with secondReview pending`);
    }

    const sourceFiles = clone(v1.sourceFiles);
    for (const [key, entry] of Object.entries(sourceInput?.json.sourceFiles ?? {})) {
        if (Object.hasOwn(sourceFiles, key) && SOURCE_FILE_IDENTITY.some((field) => sourceFiles[key][field] !== entry?.[field])) problems.push(`${INPUT_FILES.sourceEvidence}: source ${key} redefines a V1 source`);
        else sourceFiles[key] = clone(entry);
    }

    const records = STAR_IDS.map((starId) => {
        const base = v1.records.find((item) => item?.starId === starId);
        if (!base) { problems.push(`V1 has no record for ${starId}`); return null; }
        const src = sourceMap.get(starId) ?? null;
        const ed = editorialMap.get(starId) ?? null;
        for (const [label, input] of [['source evidence', src], ['editorial', ed]]) if (input?.nameVi !== undefined && input.nameVi !== base.nameVi) problems.push(`${starId}: ${label} nameVi differs from V1`);
        if (ed && ed.v1RecordId !== base.recordId) problems.push(`${starId}: editorial v1RecordId must be ${base.recordId}`);

        const attributes = clone(base.attributes);
        for (const [key, attr] of Object.entries(src?.attributes ?? {})) {
            if (!FACT_KEYS.includes(key)) { problems.push(`${starId}: unknown attribute ${key} in source evidence`); continue; }
            attributes[key] = mergeAttribute(key, base.attributes[key], attr, starId, problems);
        }
        const themes = clone(base.themes);
        for (const t of src?.themes ?? []) {
            for (const k of unknownKeys(t, SOURCE_THEME_KEYS)) problems.push(`${starId}: unknown source theme key ${k}`);
            const theme = themes.find((item) => item.key === t.key);
            if (!theme) { problems.push(`${starId}: source evidence for unknown theme ${t.key}`); continue; }
            theme.confidence = t.confidence;
            theme.evidence = clone(t.evidence);
            theme.sourceCheck = omit(t, ['key', 'confidence', 'evidence']);
        }
        for (const theme of themes) {
            const label = ed?.themeLabelsVi?.[theme.key];
            if (label !== undefined) theme.labelVi = label;
        }
        for (const key of Object.keys(ed?.themeLabelsVi ?? {})) if (!themes.some((t) => t.key === key)) problems.push(`${starId}: editorial label for unknown theme ${key}`);
        if (ed && Object.hasOwn(ed, 'otherVi')) {
            if (attributes.governs === null) { if (ed.otherVi !== null) problems.push(`${starId}: editorial otherVi given but governs is null`); }
            else attributes.governs.otherVi = ed.otherVi;
        }
        const { disputedReadings, withdrawnDisputes, sourceNotes } = mergeDisputes(base, src, starId, problems, notes);

        // Editorial dispute notes name the dispute they describe: a V1 dispute (basis v1_disputedReadings, v1Index) or a
        // Worker A dispute (basis a_source_evidence_disputes, aDisputeIndex); basis v1_gaps names none. A note keyed
        // theme.<key> links that dispute to a theme, whose fact is then flagged disputed for as long as the dispute
        // exists in the assembled record. Attribute flags come only from the source `affects` lists.
        const withdrawnTopics = new Set(withdrawnDisputes.map((d) => d.topic));
        for (const w of ed?.withdrawnDisputes ?? []) {
            const topic = base.disputedReadings[w?.v1Index]?.topic;
            if (!topic || !withdrawnTopics.has(topic)) problems.push(`${starId}: editorial withdrawnDisputes v1Index ${w?.v1Index} is not a dispute the source evidence withdrew`);
        }
        for (const topic of withdrawnTopics) {
            if (ed && !(ed.withdrawnDisputes ?? []).some((w) => base.disputedReadings[w?.v1Index]?.topic === topic)) notes.push(`${starId}: the source evidence withdrew "${topic}" but the editorial input does not list it as withdrawn`);
        }
        for (const [noteKey, note] of Object.entries(ed?.disputeNotes ?? {})) {
            let topic = null;
            if (note?.basis === 'v1_disputedReadings') topic = base.disputedReadings[note.v1Index]?.topic ?? null;
            else if (note?.basis === 'a_source_evidence_disputes') { const a = src?.disputes?.[note.aDisputeIndex]; topic = a ? (a.topic ?? a.v1Topic) : null; }
            else if (note?.basis !== 'v1_gaps') { problems.push(`${starId}: disputeNotes.${noteKey} has unknown basis ${JSON.stringify(note?.basis)}`); continue; }
            if (note.basis !== 'v1_gaps' && topic === null) { problems.push(`${starId}: disputeNotes.${noteKey} points at no dispute`); continue; }
            if (topic === null) continue;
            const current = disputedReadings.find((d) => d.topic === topic);
            const attribute = noteKey.split('.')[0];
            if (!current) { notes.push(`${starId}: editorial note ${noteKey} refers to a dispute that is not in the assembled record ("${topic}"); nothing flagged`); continue; }
            if (FACT_KEYS.includes(attribute) && !(current.affects ?? []).includes(attribute)) notes.push(`${starId}: editorial note ${noteKey} names ${attribute}, but that dispute's source affects is ${JSON.stringify(current.affects)}`);
            // A textual variant or a conditional exception is not a disagreement about the fact: it flags nothing.
            if (note.noteKind !== undefined) {
                if (!NON_FLAGGING_NOTE_KINDS.includes(note.noteKind)) { problems.push(`${starId}: disputeNotes.${noteKey} has unknown noteKind ${JSON.stringify(note.noteKind)}`); continue; }
                current.editorialKind = note.noteKind;
                continue;
            }
            if (!noteKey.startsWith('theme.')) continue;
            const themeKey = noteKey.slice('theme.'.length);
            if (!themes.some((t) => t.key === themeKey)) { problems.push(`${starId}: disputeNotes.${noteKey} names an unknown theme`); continue; }
            current.editorialAffects = [...new Set([...(current.editorialAffects ?? []), `theme:${themeKey}`])].sort();
        }
        if (ed) {
            const noted = new Set(Object.keys(ed.disputeNotes ?? {}).map((key) => key.split('.')[0]));
            for (const key of FACT_KEYS) if (disputedReadings.some((d) => (d.affects ?? []).includes(key)) && !noted.has(key)) notes.push(`${starId}: ${key} is disputed in the source evidence but the editorial input has no note for it`);
        }

        const summaryVi = ed?.summaryVi ?? base.editorial.summaryVi;
        const explainerVi = ed?.explainerVi === undefined ? [] : (Array.isArray(ed.explainerVi) ? [...ed.explainerVi] : [ed.explainerVi]);
        const editorial = ed
            ? {
                summaryVi, explainerVi,
                method: editorialInput.json.method,
                sourceTextVisibleToAuthor: editorialInput.json.sourceTextVisibleToAuthor,
                author: editorialInput.json.author ?? 'ai_editorial_agent',
                ...(editorialInput.json.authorModel === undefined ? {} : { authorModel: editorialInput.json.authorModel }),
                secondReview: 'pending',
                wordingSha256: sha256Hex(summaryVi),
                ...(ed.themeLabelsVi === undefined ? {} : { themeLabelsVi: clone(ed.themeLabelsVi) }),
                ...(Object.hasOwn(ed, 'otherVi') ? { otherVi: ed.otherVi } : {}),
                ...(ed.disputeNotes === undefined ? {} : { disputeNotes: clone(ed.disputeNotes) }),
                ...(ed.withdrawnDisputes === undefined ? {} : { withdrawnDisputes: clone(ed.withdrawnDisputes) }),
                ...(ed.changeLog === undefined ? {} : { changeLog: clone(ed.changeLog) }),
                ...(ed.revisionNote === undefined ? {} : { revision: ed.revisionNote })
            }
            : { ...clone(base.editorial), explainerVi: [], secondReview: 'pending', wordingSha256: sha256Hex(summaryVi) };
        const limitationsVi = clone(ed?.limitationsVi ?? base.limitationsVi);
        if (ed?.paragraphCount !== undefined && ed.paragraphCount !== 1 + explainerVi.length + limitationsVi.length) problems.push(`${starId}: editorial paragraphCount does not match its paragraphs`);
        if (ed && typeof ed.editorialVersion !== 'string') problems.push(`${starId}: editorial record needs an editorialVersion`);
        const editorialVersion = ed ? ed.editorialVersion : V1_EDITORIAL_VERSION;

        const record = {
            recordId: `${STAR_LIBRARY_V2_ID}.${starId}`,
            starId,
            derivedFrom: base.recordId,
            nameVi: base.nameVi,
            nameHan: base.nameHan,
            sourceSpellings: clone(base.sourceSpellings),
            ...(src?.spellingNote === undefined ? {} : { spellingNote: src.spellingNote }),
            entryScope: base.entryScope,
            contentKind: base.contentKind,
            personalized: false,
            attributes,
            ...(src?.transformationNote === undefined ? {} : { transformationNote: clone(src.transformationNote) }),
            themes,
            editorial,
            limitationsVi,
            disputedReadings,
            ...(withdrawnDisputes.length ? { withdrawnDisputes } : {}),
            ...(sourceNotes.length ? { sourceNotes } : {}),
            excludedScopes: [...clone(base.excludedScopes), ...clone(src?.excludedScopesAdded ?? [])],
            ...(src?.externalExcludedScopes === undefined ? {} : { externalExcludedScopes: clone(src.externalExcludedScopes) }),
            gaps: [...clone(base.gaps), ...clone(src?.gaps ?? [])],
            ...(src?.corrections === undefined ? {} : { sourceCorrections: clone(src.corrections) }),
            status: clone(base.status),
            editorialVersion
        };
        record.sourceRevision = sourceRevisionOf(record, sourceFiles);
        try {
            record.publicContent = buildPublicContent(record);
            record.contentDigest = contentDigestOf(record.publicContent);
        } catch (error) {
            problems.push(`${starId}: public content cannot be derived (${error.message})`);
        }
        return record;
    }).filter(Boolean);

    const library = {
        schema: STAR_LIBRARY_V2_SCHEMA,
        libraryId: STAR_LIBRARY_V2_ID,
        version: 2,
        predecessor: { libraryId: v1.libraryId, path: V1_PATH, sha256LF: sha256Hex(v1Text) },
        scope: v1.scope,
        hashMethod: v1.hashMethod,
        contentDigestMethod: CONTENT_DIGEST_METHOD,
        inputs: {
            sourceEvidence: sourceInput ? { path: `${DIR}/${INPUT_FILES.sourceEvidence}`, schema: sourceInput.json.schema, sha256LF: sourceInput.sha256LF } : null,
            editorial: editorialInput ? { path: `${DIR}/${INPUT_FILES.editorial}`, schema: editorialInput.json.schema, sha256LF: editorialInput.sha256LF } : null
        },
        ...(sourceInput ? { sourceVerification: pick(sourceInput.json, ['producedBy', 'independenceLevels', 'confidencePolicy', 'externalWitnesses', 'v1LocatorAudit', 'globalFindings']) } : {}),
        ...(editorialInput ? { editorialRevision: pick(editorialInput.json, ['method', 'author', 'authorModel', 'createdAt', 'revision', 'revisedAt', 'editorialNotes']) } : {}),
        sourceFiles,
        records
    };
    const versions = [...new Set(records.map((r) => r.editorialVersion))].join(', ');
    const report = {
        sourceEvidence: sourceInput ? `applied to ${sourceMap.size} records (${sourceInput.json.schema})` : 'absent: V1 evidence used for all 14 records',
        editorial: editorialInput ? `applied to ${editorialMap.size} records (${editorialInput.json.schema}; editorialVersion ${versions})` : 'absent: V1 text used for all 14 records',
        notes
    };
    return { library, report, problems };
}

export const serializeLibrary = (library) => `${JSON.stringify(library, null, 2)}\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { library, report, problems } = assembleLibrary();
    console.log(`source evidence: ${report.sourceEvidence}`);
    console.log(`editorial: ${report.editorial}`);
    for (const note of report.notes) console.log(`NOTE ${note}`);
    if (problems.length) { for (const item of problems) console.error(`FAIL ${item}`); process.exit(1); }
    const target = path.join(PACKET_DIR, LIBRARY_FILE);
    const text = serializeLibrary(library);
    if (process.argv.includes('--write')) {
        fs.writeFileSync(target, text);
        console.log(`wrote ${DIR}/${LIBRARY_FILE}`);
    } else if (process.argv.includes('--check')) {
        const current = fs.existsSync(target) ? lfText(target) : null;
        if (current !== text) { console.error(`FAIL ${DIR}/${LIBRARY_FILE} is stale; run with --write`); process.exit(1); }
        console.log(`${DIR}/${LIBRARY_FILE} is up to date`);
    }
}
