// Assembles STAR_LIBRARY.json (b3.star-library/2) from the frozen V1 packet and the two V2 inputs.
// Run from any directory:
//   node docs/knowledge/research/star-library-v2/assemble-star-library.mjs           report only
//   node docs/knowledge/research/star-library-v2/assemble-star-library.mjs --write   write STAR_LIBRARY.json
//   node docs/knowledge/research/star-library-v2/assemble-star-library.mjs --check   exit 1 if the file is stale
// Inputs (both optional; an absent input falls back to the V1 values and is reported):
//   inputs/source-evidence.json  (b3.star-source-evidence/1) verified or added locators, disputes, gaps
//   inputs/editorial-vi.json     (b3.star-editorial-vi/1)    revised Vietnamese text
// Deterministic: the same inputs give byte-identical output. Writes nothing except with --write.
// Assembly grants nothing: every record keeps the non-granting status vocabulary and secondReview "pending".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
    CONTENT_DIGEST_METHOD, FACT_KEYS, STAR_IDS, STAR_LIBRARY_V2_ID, STAR_LIBRARY_V2_SCHEMA,
    buildPublicContent, canonicalJson, contentDigestOf, sha256Hex
} from '../../../../backend/src/knowledge/stars/starContent.js';

export const DIR = 'docs/knowledge/research/star-library-v2';
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const PACKET_DIR = path.join(REPO_ROOT, DIR);
export const LIBRARY_FILE = 'STAR_LIBRARY.json';
export const V1_PATH = 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json';
export const INPUT_FILES = Object.freeze({ sourceEvidence: 'inputs/source-evidence.json', editorial: 'inputs/editorial-vi.json' });
export const SOURCE_EVIDENCE_SCHEMA = 'b3.star-source-evidence/1';
export const EDITORIAL_SCHEMA = 'b3.star-editorial-vi/1';
// editorialVersion of a record whose text still comes from V1 (no editorial input for it).
export const V1_EDITORIAL_VERSION = 'star-library-v1.editorial';

const SOURCE_TOP_KEYS = ['schema', 'sourceFiles', 'records', 'notes'];
const SOURCE_RECORD_KEYS = ['starId', 'attributes', 'themes', 'disputedReadings', 'excludedScopes', 'gaps', 'sourceIndependence'];
const EDITORIAL_TOP_KEYS = ['schema', 'editorialVersion', 'method', 'sourceTextVisibleToAuthor', 'author', 'records', 'notes'];
const EDITORIAL_RECORD_KEYS = ['starId', 'summaryVi', 'explainerVi', 'limitationsVi', 'themeLabelsVi', 'transformationTermVi', 'governsOtherVi', 'revision'];

export const lfText = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const unknownKeys = (value, allowed) => (isObject(value) ? Object.keys(value).filter((key) => !allowed.includes(key)) : []);

function readInput(dir, rel, schema, topKeys, problems) {
    const file = path.join(dir, rel);
    if (!fs.existsSync(file)) return null;
    const text = lfText(file);
    let json;
    try { json = JSON.parse(text); } catch { problems.push(`${rel}: invalid JSON`); return null; }
    if (!isObject(json) || json.schema !== schema) { problems.push(`${rel}: schema must be ${schema}`); return null; }
    for (const key of unknownKeys(json, topKeys)) problems.push(`${rel}: unknown top-level key ${key}`);
    return { rel, json, sha256LF: sha256Hex(text) };
}

function recordsByStar(input, allowedKeys, problems) {
    const map = new Map();
    if (!input) return map;
    const list = Array.isArray(input.json.records) ? input.json.records : null;
    if (!list) { problems.push(`${input.rel}: records must be an array`); return map; }
    for (const item of list) {
        if (!isObject(item) || !STAR_IDS.includes(item.starId)) { problems.push(`${input.rel}: record with unknown starId ${JSON.stringify(item?.starId)}`); continue; }
        if (map.has(item.starId)) { problems.push(`${input.rel}: duplicate record for ${item.starId}`); continue; }
        for (const key of unknownKeys(item, allowedKeys)) problems.push(`${input.rel}: ${item.starId}: unknown key ${key}`);
        map.set(item.starId, item);
    }
    return map;
}

/** Evidence projection of a record: everything source-derived, without editorial wording. */
export function sourceProjection(record, sourceFiles) {
    const strip = (attr) => (attr === null ? null : Object.fromEntries(Object.entries(attr).filter(([key]) => key !== 'termVi' && key !== 'otherVi')));
    const projection = {
        attributes: Object.fromEntries(Object.entries(record.attributes).map(([key, attr]) => [key, strip(attr)])),
        themes: record.themes.map(({ labelVi, ...rest }) => rest),
        disputedReadings: record.disputedReadings,
        excludedScopes: record.excludedScopes,
        gaps: record.gaps,
        sourceIndependence: record.sourceIndependence ?? null
    };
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

/** Builds the V2 library. Returns { library, report, problems }; problems are merge errors, not validation. */
export function assembleLibrary({ root = REPO_ROOT, dir = PACKET_DIR } = {}) {
    const problems = [];
    const v1Text = lfText(path.join(root, V1_PATH));
    const v1 = JSON.parse(v1Text);
    const sourceInput = readInput(dir, INPUT_FILES.sourceEvidence, SOURCE_EVIDENCE_SCHEMA, SOURCE_TOP_KEYS, problems);
    const editorialInput = readInput(dir, INPUT_FILES.editorial, EDITORIAL_SCHEMA, EDITORIAL_TOP_KEYS, problems);
    const sourceMap = recordsByStar(sourceInput, SOURCE_RECORD_KEYS, problems);
    const editorialMap = recordsByStar(editorialInput, EDITORIAL_RECORD_KEYS, problems);
    if (editorialInput && (typeof editorialInput.json.editorialVersion !== 'string' || !/^[\w.:-]{1,80}$/.test(editorialInput.json.editorialVersion))) {
        problems.push(`${INPUT_FILES.editorial}: editorialVersion must be 1-80 characters of [A-Za-z0-9_.:-]`);
    }

    const sourceFiles = clone(v1.sourceFiles);
    for (const [key, entry] of Object.entries(sourceInput?.json.sourceFiles ?? {})) {
        if (Object.hasOwn(sourceFiles, key) && canonicalJson(sourceFiles[key]) !== canonicalJson(entry)) problems.push(`${INPUT_FILES.sourceEvidence}: source ${key} redefines a V1 source`);
        else sourceFiles[key] = clone(entry);
    }

    const records = STAR_IDS.map((starId) => {
        const base = v1.records.find((item) => item?.starId === starId);
        if (!base) { problems.push(`V1 has no record for ${starId}`); return null; }
        const src = sourceMap.get(starId) ?? {};
        const ed = editorialMap.get(starId) ?? null;
        const attributes = clone(base.attributes);
        for (const [key, attr] of Object.entries(src.attributes ?? {})) {
            if (!FACT_KEYS.includes(key)) { problems.push(`${starId}: unknown attribute ${key} in source evidence`); continue; }
            attributes[key] = clone(attr);
        }
        const themes = clone(src.themes ?? base.themes);
        const disputedReadings = clone(src.disputedReadings ?? base.disputedReadings);
        const excludedScopes = clone(src.excludedScopes ?? base.excludedScopes);
        const gaps = clone(src.gaps ?? base.gaps);
        // Theme labels: V1 label for a V1 key unless the editorial input relabels it; a new key needs an editorial label.
        for (const theme of themes) {
            const label = ed?.themeLabelsVi?.[theme.key] ?? theme.labelVi ?? base.themes.find((t) => t.key === theme.key)?.labelVi;
            if (typeof label !== 'string') problems.push(`${starId}: theme ${theme.key} has no Vietnamese label`);
            theme.labelVi = label;
        }
        for (const key of Object.keys(ed?.themeLabelsVi ?? {})) if (!themes.some((t) => t.key === key)) problems.push(`${starId}: editorial label for unknown theme ${key}`);
        if (ed?.transformationTermVi !== undefined) {
            if (attributes.transformation === null) problems.push(`${starId}: transformationTermVi given but transformation is null`);
            else attributes.transformation.termVi = ed.transformationTermVi;
        }
        if (ed?.governsOtherVi !== undefined) {
            if (attributes.governs === null) problems.push(`${starId}: governsOtherVi given but governs is null`);
            else attributes.governs.otherVi = ed.governsOtherVi;
        }
        const summaryVi = ed?.summaryVi ?? base.editorial.summaryVi;
        const explainerVi = ed?.explainerVi === undefined ? [] : (Array.isArray(ed.explainerVi) ? [...ed.explainerVi] : [ed.explainerVi]);
        const editorial = ed
            ? {
                summaryVi, explainerVi,
                method: editorialInput.json.method ?? base.editorial.method,
                sourceTextVisibleToAuthor: editorialInput.json.sourceTextVisibleToAuthor ?? base.editorial.sourceTextVisibleToAuthor,
                author: editorialInput.json.author ?? 'ai_editorial_agent',
                secondReview: 'pending',
                wordingSha256: sha256Hex(summaryVi),
                ...(ed.revision === undefined ? {} : { revision: ed.revision })
            }
            : { ...clone(base.editorial), explainerVi: [], secondReview: 'pending', wordingSha256: sha256Hex(summaryVi) };
        const record = {
            recordId: `${STAR_LIBRARY_V2_ID}.${starId}`,
            starId,
            derivedFrom: base.recordId,
            nameVi: base.nameVi,
            nameHan: base.nameHan,
            sourceSpellings: clone(base.sourceSpellings),
            entryScope: base.entryScope,
            contentKind: base.contentKind,
            personalized: false,
            attributes,
            themes,
            editorial,
            limitationsVi: clone(ed?.limitationsVi ?? base.limitationsVi),
            disputedReadings,
            excludedScopes,
            gaps,
            ...(src.sourceIndependence === undefined ? {} : { sourceIndependence: clone(src.sourceIndependence) }),
            status: clone(base.status),
            editorialVersion: ed ? editorialInput.json.editorialVersion : V1_EDITORIAL_VERSION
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
            sourceEvidence: sourceInput ? { path: `${DIR}/${INPUT_FILES.sourceEvidence}`, sha256LF: sourceInput.sha256LF } : null,
            editorial: editorialInput ? { path: `${DIR}/${INPUT_FILES.editorial}`, sha256LF: editorialInput.sha256LF } : null
        },
        sourceFiles,
        records
    };
    const report = {
        sourceEvidence: sourceInput ? `applied to ${sourceMap.size} records` : 'absent: V1 evidence used for all 14 records',
        editorial: editorialInput ? `applied to ${editorialMap.size} records` : 'absent: V1 text used for all 14 records'
    };
    return { library, report, problems };
}

export const serializeLibrary = (library) => `${JSON.stringify(library, null, 2)}\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { library, report, problems } = assembleLibrary();
    console.log(`source evidence: ${report.sourceEvidence}`);
    console.log(`editorial: ${report.editorial}`);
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
