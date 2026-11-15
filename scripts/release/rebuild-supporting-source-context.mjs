#!/usr/bin/env node
// Private source-context reproduction for supporting records whose review needs the complete original section
// (Path B: locator + transform + hash; no source text is committed). It grants no review, authentication, rights
// clearance or publication.
//   node scripts/release/rebuild-supporting-source-context.mjs --check        tracked manifest vs committed source definitions
//   node scripts/release/rebuild-supporting-source-context.mjs --pdf <path>   rebuild the private contexts from an authorized PDF
//   node scripts/release/rebuild-supporting-source-context.mjs --verify       rebuild each review bundle and compare reviewInputSha256
// `--pdf` writes only <root>/.b3/ai-review/source-context/<sha256>.txt (Git-ignored), all or nothing, after every output
// hash matches the manifest and the committed source definition. There is no output-path argument. Page text comes from
// scripts/release/extract-supporting-source-pages.py (pypdf, run with `python -I`; B3_PYTHON overrides the interpreter).
// No pypdf version is required: the output sha256 is the guarantee.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {REPO_ROOT, readSupportingInputs} from '../../backend/scripts/buildStarRelease.mjs';
import {canonicalJson, sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {recordLocatorIds} from '../../backend/src/knowledge/stars/recordRevisions.js';
import {OUTPUT_DIRECTORY, buildBundle, checkAncestors, withCompleteSourceContext} from './prepare-ai-review.mjs';

export const MANIFEST_PATH = 'docs/engineering/release-preparation/supporting-release-audit/source-context-manifest.json';
export const MANIFEST_SCHEMA = 'b3.supporting-private-context-reproduction/2';
export const LIBRARY_ID = 'supporting-stars-v1';
/** Review-input reproducibility, computed from tracked files only (host-independent). */
export const REPRODUCIBILITY = Object.freeze({
    NOT_REQUIRED: 'NOT_REQUIRED', // the record carries no complete-original-context requirement
    CLEAN_CHECKOUT: 'CLEAN_CHECKOUT', // reserved; never yielded: Tân Biên text committed before OD-SRC-TB-01 is not relied on
    REPRODUCIBLE_WITH_AUTHORIZED_SOURCE: 'REPRODUCIBLE_WITH_AUTHORIZED_SOURCE', // manifest rebuild from the authorized PDF
    NOT_REPRODUCIBLE: 'NOT_REPRODUCIBLE'
});
const EXTRACTOR = fileURLToPath(new URL('./extract-supporting-source-pages.py', import.meta.url));
const HEX = /^[a-f0-9]{64}$/u;
// A heading locator is a section number only ("3.56."), never prose.
const HEADING = /^\d{1,2}(?:\.\d{1,3}){1,3}\.$/u;
const MAX_PDF_BYTES = 64 * 1024 * 1024;
const MAX_EXTRACT_BYTES = 16 * 1024 * 1024;
// Free-text manifest fields: printable ASCII only, bounded. Tan Bien text is Vietnamese, so it cannot fit (OD-SRC-TB-01).
const ASCII_TEXT = /^[\x20-\x7e]+$/u;
const freeText = (value, max) => typeof value === 'string' && value.length <= max && ASCII_TEXT.test(value);
/** How far reviewInputSha256 is verified: tracked checks bind the row to an approved current digest, but only --verify
 * with the private contexts recomputes the hash. CI never recomputes it. */
export const REVIEW_INPUT_BINDING = 'MANIFEST_CLAIM_VERIFIED_LOCALLY_ONLY';
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && canonicalJson(Object.keys(value).sort()) === canonicalJson([...keys].sort());
const positive = value => Number.isInteger(value) && value >= 1;

/** sha256 of the complete review bundle minus its evaluation snapshot, so it is the same before and after a decision. */
export function reviewInputSha256(bundle) {
    const {currentEvaluation, ...input} = bundle;
    return sha256Hex(canonicalJson(input));
}

// Python str.strip()/rstrip() whitespace (str.isspace), so the JS transform matches the retained capture rule exactly.
const PY_SPACE = '\\t\\n\\v\\f\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000';
const pyRstrip = text => text.replace(new RegExp(`[${PY_SPACE}]+$`, 'u'), '');
const pyStrip = text => pyRstrip(text).replace(new RegExp(`^[${PY_SPACE}]+`, 'u'), '');

/** Applies one manifest transform to the LF page text of its page. Throws TRANSFORM_* when a locator is absent. */
export function applyTransform(pageText, transform) {
    if (typeof pageText !== 'string') throw Error('TRANSFORM_PAGE');
    if (transform.kind === 'headingSubstring') {
        const start = pageText.indexOf(transform.start);
        if (start < 0) throw Error('TRANSFORM_LOCATOR');
        let text = pageText.slice(start);
        if (transform.endExclusive !== null) {
            const end = text.indexOf(transform.endExclusive);
            if (end < 0) throw Error('TRANSFORM_LOCATOR');
            text = text.slice(0, end);
        }
        return pyStrip(text);
    }
    if (transform.kind === 'pageLines') {
        const all = pageText.split('\n'), [first, last] = transform.lines;
        if (last > all.length) throw Error('TRANSFORM_RANGE');
        const lines = all.slice(first - 1, last).map(pyRstrip);
        // Each listed page line is joined to the next one with a single space (one retained line wrap); nothing else changes.
        for (const at of [...transform.joinWithSpace].sort((a, b) => b - a)) {
            const i = at - first;
            if (i < 0 || i + 1 >= lines.length) throw Error('TRANSFORM_RANGE');
            lines.splice(i, 2, `${lines[i]} ${lines[i + 1]}`);
        }
        return lines.join('\n');
    }
    throw Error('TRANSFORM_KIND');
}

function transformProblem(transform) {
    if (transform?.kind === 'headingSubstring') {
        if (!exactKeys(transform, ['kind', 'start', 'endExclusive', 'trim']) || transform.trim !== 'strip' || !HEADING.test(transform.start)
            || !(transform.endExclusive === null || HEADING.test(transform.endExclusive))) return 'headingSubstring fields';
        return null;
    }
    if (transform?.kind === 'pageLines') {
        const {lines, joinWithSpace} = transform;
        if (!exactKeys(transform, ['kind', 'lines', 'trim', 'joinWithSpace']) || transform.trim !== 'rstrip'
            || !Array.isArray(lines) || lines.length !== 2 || !positive(lines[0]) || !positive(lines[1]) || lines[1] < lines[0] || lines[1] - lines[0] > 128
            || !Array.isArray(joinWithSpace) || new Set(joinWithSpace).size !== joinWithSpace.length
            || joinWithSpace.some(at => !Number.isInteger(at) || at < lines[0] || at >= lines[1])) return 'pageLines fields';
        return null;
    }
    return 'transform kind';
}

/** Structural problems of the manifest (empty = valid). Only locators, transforms and hashes are allowed: no prose. */
export function manifestProblems(manifest) {
    const problems = [];
    const top = ['schema', 'notice', 'source', 'extractor', 'reviewInput', 'verification', 'sourceAuthentication', 'rights', 'contexts', 'notReproducible'];
    if (!exactKeys(manifest, top)) return ['manifest keys'];
    if (manifest.schema !== MANIFEST_SCHEMA) problems.push('schema');
    if (manifest.verification !== 'BYTE_AND_PARSED_TEXT_INTEGRITY_ONLY') problems.push('verification');
    if (manifest.sourceAuthentication !== 'UNRESOLVED' || manifest.rights !== 'UNRESOLVED') problems.push('authentication and rights must stay UNRESOLVED');
    if (!freeText(manifest.notice, 1200)) problems.push('notice text');
    if (!freeText(manifest.reviewInput, 600)) problems.push('reviewInput text');
    const source = manifest.source;
    if (!exactKeys(source, ['sourceId', 'editionId', 'pdf', 'acquisition']) || !exactKeys(source.pdf, ['url', 'sha256', 'pageCount'])
        || !/^https:\/\//u.test(source.pdf.url) || !freeText(source.pdf.url, 300) || !HEX.test(source.pdf.sha256) || !positive(source.pdf.pageCount)
        || !freeText(source.acquisition, 600) || !freeText(source.sourceId, 80) || !freeText(source.editionId, 80)) problems.push('source');
    const extractor = manifest.extractor;
    if (!exactKeys(extractor, ['name', 'pageText', 'versionPolicy', 'observedReproducing']) || extractor.name !== 'pypdf'
        || !freeText(extractor.pageText, 300) || !freeText(extractor.versionPolicy, 300)
        || !Array.isArray(extractor.observedReproducing) || extractor.observedReproducing.length > 8
        || extractor.observedReproducing.some(v => !freeText(v, 120))) problems.push('extractor');
    if (!Array.isArray(manifest.contexts) || !Array.isArray(manifest.notReproducible)) return [...problems, 'lists'];
    const contextHashes = new Set(), recordRows = new Map();
    for (const context of manifest.contexts) {
        if (!exactKeys(context, ['contextSha256', 'format', 'page1Based', 'section', 'transform', 'records'])) {problems.push('context keys'); continue;}
        const id = context.contextSha256;
        if (!HEX.test(id) || contextHashes.has(id)) problems.push(`contextSha256 ${id}`);
        contextHashes.add(id);
        if (!['pdfSection', 'parsedSection'].includes(context.format)) problems.push(`format ${id}`);
        if (!positive(context.page1Based) || (source?.pdf && context.page1Based > source.pdf.pageCount)) problems.push(`page ${id}`);
        if (typeof context.section !== 'string' || !/^\d{1,2}(?:\.\d{1,3}){1,3}(?: [a-z ]{1,40})?$/iu.test(context.section)) problems.push(`section ${id}`);
        const transformIssue = transformProblem(context.transform);
        if (transformIssue) problems.push(`${transformIssue} ${id}`);
        // A pdfSection is the retained substring capture; a parsedSection is the retained parser-line capture.
        if (!transformIssue && (context.format === 'pdfSection') !== (context.transform.kind === 'headingSubstring')) problems.push(`format/transform ${id}`);
        if (!Array.isArray(context.records) || !context.records.length) {problems.push(`records ${id}`); continue;}
        for (const row of context.records) {
            if (!exactKeys(row, ['recordId', 'reviewedDigest', 'reviewInputSha256']) || typeof row.recordId !== 'string' || !row.recordId.startsWith(`${LIBRARY_ID}.`)
                || !HEX.test(row.reviewedDigest) || !HEX.test(row.reviewInputSha256)) {problems.push(`record row ${id}`); continue;}
            const prior = recordRows.get(row.recordId);
            if (prior && (prior.reviewedDigest !== row.reviewedDigest || prior.reviewInputSha256 !== row.reviewInputSha256)) problems.push(`record rows disagree ${row.recordId}`);
            recordRows.set(row.recordId, row);
        }
    }
    for (const row of manifest.notReproducible) {
        if (!exactKeys(row, ['recordId', 'contextSha256', 'reason']) || !HEX.test(row.contextSha256) || !freeText(row.reason, 400)
            || typeof row.recordId !== 'string' || !row.recordId.startsWith(`${LIBRARY_ID}.`)) problems.push('notReproducible row');
        else if (recordRows.has(row.recordId) || contextHashes.has(row.contextSha256)) problems.push(`both reproducible and not ${row.recordId}`);
    }
    return problems;
}

export function readManifest(root = REPO_ROOT) {
    let manifest;
    try { manifest = JSON.parse(fs.readFileSync(path.join(root, MANIFEST_PATH), 'utf8')); } catch { throw Error('SOURCE_CONTEXT_MANIFEST_UNREADABLE'); }
    const problems = manifestProblems(manifest);
    if (problems.length) throw Error(`SOURCE_CONTEXT_MANIFEST_INVALID: ${problems.join('; ')}`);
    return manifest;
}

/** Committed complete-context definitions cited by a record: Map contextSha256 -> identity (no text). */
export function committedContexts(citations) {
    const out = new Map();
    for (const citation of citations) {
        const definition = citation.sourceDefinition, original = definition?.originalContext;
        const pdfSection = original?.sectionLfSha256, parsed = original?.parsedSectionLfSha256;
        if (!pdfSection && !parsed) continue;
        const identity = {format: pdfSection ? 'pdfSection' : 'parsedSection', page1Based: original.pdfPage1Based, section: original.section,
            url: original.pdfUrl ?? original.url ?? null, pdfSha256: original.pdfSha256 ?? null,
            sourceId: definition.sourceId ?? null, editionId: definition.editionId ?? null};
        const id = pdfSection ?? parsed, prior = out.get(id);
        if (prior && canonicalJson(prior) !== canonicalJson(identity)) throw Error(`SOURCE_DEFINITION_CONFLICT:${id}`);
        out.set(id, identity);
    }
    return out;
}

/** Citations of a record from its source definitions only (used when no review bundle can be built). */
export function definitionCitations(record, sourceFiles) {
    return [...recordLocatorIds(record)].map(id => ({sourceDefinition: sourceFiles?.[id.slice(0, id.lastIndexOf(':'))] ?? null}));
}

function definitionMismatch(manifest, context, identity) {
    if (!identity) return 'context not cited by the record';
    if (identity.format !== context.format || identity.page1Based !== context.page1Based || identity.section !== context.section) return 'format, page or section';
    if (identity.url !== manifest.source.pdf.url || (identity.pdfSha256 !== null && identity.pdfSha256 !== manifest.source.pdf.sha256)) return 'PDF identity';
    if (identity.sourceId !== manifest.source.sourceId || identity.editionId !== manifest.source.editionId) return 'source or edition';
    return null;
}

/**
 * Tracked-only reproducibility of one record's review input: {status, basis, contextSha256[], reviewInputSha256}.
 * `required` is whether the record (or a cited source) requires the complete original context.
 */
export function sourceReproducibility({record, citations, required, manifest}) {
    const committed = committedContexts(citations), contextSha256 = [...committed.keys()].sort();
    const result = (status, basis, extra = {}) => ({status, basis, contextSha256, ...extra});
    if (!required) return result(REPRODUCIBILITY.NOT_REQUIRED, 'NO_COMPLETE_CONTEXT_REQUIREMENT');
    if (manifest.notReproducible.some(row => row.recordId === record.recordId)) return result(REPRODUCIBILITY.NOT_REPRODUCIBLE, 'MANIFEST_NOT_REPRODUCIBLE');
    const serving = manifest.contexts.filter(context => context.records.some(row => row.recordId === record.recordId));
    if (!serving.length) return result(REPRODUCIBILITY.NOT_REPRODUCIBLE, 'NO_MANIFEST_ENTRY');
    const rows = serving.map(context => context.records.find(row => row.recordId === record.recordId));
    if (rows.some(row => row.reviewedDigest !== record.contentDigest)) return result(REPRODUCIBILITY.NOT_REPRODUCIBLE, 'MANIFEST_DIGEST_STALE');
    if (!contextSha256.length || canonicalJson(serving.map(c => c.contextSha256).sort()) !== canonicalJson(contextSha256)
        || serving.some(context => definitionMismatch(manifest, context, committed.get(context.contextSha256)))) return result(REPRODUCIBILITY.NOT_REPRODUCIBLE, 'MANIFEST_CONTEXT_MISMATCH');
    return result(REPRODUCIBILITY.REPRODUCIBLE_WITH_AUTHORIZED_SOURCE, 'MANIFEST_ENTRY', {reviewInputSha256: rows[0].reviewInputSha256});
}

const recordKeyOf = recordId => recordId.slice(LIBRARY_ID.length + 1);

/**
 * Every manifest context must equal the committed source definition of every record it serves, and every row's
 * reviewedDigest must be the record's current digest with an approved decision in the supporting ledger whose committed
 * report is present with the pinned sha256. Throws on any gap. This binds the row to an approval; it does not recompute
 * reviewInputSha256 (only --verify, with the private contexts, does: REVIEW_INPUT_BINDING).
 */
export function checkManifestAgainstDefinitions({root = REPO_ROOT, manifest = readManifest(root), inputs = readSupportingInputs(root)} = {}) {
    const packet = JSON.parse(inputs.packet), ledger = JSON.parse(inputs.aiLedger);
    const rows = [];
    for (const context of manifest.contexts) for (const row of context.records) {
        const record = packet.records.find(r => r.recordId === row.recordId);
        if (!record) throw Error(`SOURCE_DEFINITION_MISMATCH:${row.recordId}: record missing`);
        const problem = definitionMismatch(manifest, context, committedContexts(buildBundle('supporting', recordKeyOf(row.recordId), {root}).citations).get(context.contextSha256));
        if (problem) throw Error(`SOURCE_DEFINITION_MISMATCH:${row.recordId}: ${problem}`);
        if (row.reviewedDigest !== record.contentDigest) throw Error(`MANIFEST_REVIEW_BINDING:${row.recordId}: reviewedDigest is not the current digest`);
        const decisions = ledger.entries?.find(e => e.recordId === row.recordId)?.aiVerification ?? [];
        const approved = decisions.filter(d => d.reviewedDigest === row.reviewedDigest).at(-1);
        if (approved?.decision !== 'approved') throw Error(`MANIFEST_REVIEW_BINDING:${row.recordId}: no approved decision at reviewedDigest`);
        const report = inputs.reports?.[approved.reportPath];
        if (typeof report !== 'string' || sha256Hex(report) !== approved.reportSha256) throw Error(`MANIFEST_REVIEW_BINDING:${row.recordId}: approval report missing or sha mismatch`);
        rows.push({recordId: row.recordId, contextSha256: context.contextSha256, reviewedDigestCurrent: true, approvalReport: approved.reportPath,
            reviewInputBinding: REVIEW_INPUT_BINDING});
    }
    for (const row of manifest.notReproducible) {
        const record = packet.records.find(r => r.recordId === row.recordId);
        if (!record || !committedContexts(definitionCitations(record, packet.sourceFiles)).has(row.contextSha256)) throw Error(`SOURCE_DEFINITION_MISMATCH:${row.recordId}: not-reproducible context not cited`);
    }
    return rows;
}

/** Default extractor: the authorized PDF bytes go to pypdf on stdin; returns {version, pdfSha256, pageCount, pages}. */
export function extractPagesWithPython(bytes, expectedSha256, pages, {spawn = spawnSync} = {}) {
    const configured = process.env.B3_PYTHON;
    if (configured !== undefined && configured !== '') {
        let stat = null;
        try { stat = path.isAbsolute(configured) ? fs.statSync(configured) : null; } catch { /* reported below */ }
        if (!stat?.isFile()) throw Error('EXTRACTOR_UNAVAILABLE: B3_PYTHON must be an absolute path to an existing interpreter');
    }
    const python = configured || (process.platform === 'win32' ? 'python' : 'python3');
    // A neutral cwd: on Windows a bare command name is searched in the cwd before PATH, so never in the checkout.
    const run = spawn(python, ['-I', EXTRACTOR, expectedSha256, ...pages.map(String)], {input: bytes, maxBuffer: MAX_EXTRACT_BYTES, cwd: os.tmpdir()});
    if (run.error?.code === 'ENOBUFS') throw Error('EXTRACTOR_OUTPUT_LIMIT');
    if (run.error) throw Error(`EXTRACTOR_UNAVAILABLE: ${run.error.code ?? run.error.message}`);
    if (run.status !== 0) throw Error(`EXTRACTOR_FAILED: ${String(run.stderr).trim().split('\n').at(-1)}`);
    return JSON.parse(run.stdout.toString('utf8'));
}

/** Bounded read of the opened file itself (no stat-then-read race): at most `maxBytes`. */
export function readPdf(pdfPath, maxBytes = MAX_PDF_BYTES) {
    if (typeof pdfPath !== 'string' || !pdfPath) throw Error('PDF_PATH');
    let fd;
    try { fd = fs.openSync(pdfPath, 'r'); } catch { throw Error('PDF_UNAVAILABLE'); }
    try {
        const stat = fs.fstatSync(fd);
        if (!stat.isFile()) throw Error('PDF_UNAVAILABLE');
        if (stat.size > maxBytes) throw Error('PDF_TOO_LARGE');
        const buffer = Buffer.alloc(maxBytes + 1);
        let count = 0;
        for (;;) {
            const n = fs.readSync(fd, buffer, count, buffer.length - count, null);
            count += n;
            if (!n || count === buffer.length) break;
        }
        if (count > maxBytes) throw Error('PDF_TOO_LARGE');
        return buffer.subarray(0, count);
    } finally { fs.closeSync(fd); }
}

function statIfPresent(target) {
    try { return fs.lstatSync(target); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

/** All-or-nothing exclusive writes into <root>/.b3/ai-review/source-context only. `hooks` exist for tests only. */
function writeContexts(root, outputs, hooks = {}) {
    const directory = path.join(path.resolve(root), OUTPUT_DIRECTORY, 'source-context');
    let current = path.resolve(root);
    for (const component of [...OUTPUT_DIRECTORY.split('/'), 'source-context']) {
        current = path.join(current, component);
        const stat = statIfPresent(current);
        if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) throw Error('OUTPUT_SYMLINK');
    }
    try { checkAncestors(directory); } catch { throw Error('OUTPUT_SYMLINK'); }
    // Plan every target before creating anything: a differing or unsafe existing file refuses the whole run.
    const plan = outputs.map(({contextSha256, bytes}) => {
        const target = path.join(directory, `${contextSha256}.txt`), stat = statIfPresent(target);
        // Size first, so an unexpected large existing file is never read.
        if (stat && (stat.isSymbolicLink() || !stat.isFile() || stat.nlink !== 1 || stat.size !== bytes.length || !fs.readFileSync(target).equals(bytes))) throw Error(`OUTPUT_CONFLICT:${contextSha256}`);
        return {contextSha256, target, bytes, exists: Boolean(stat)};
    });
    fs.mkdirSync(directory, {recursive: true, mode: 0o700});
    try { checkAncestors(directory); } catch { throw Error('OUTPUT_SYMLINK'); }
    const realDirectory = fs.realpathSync(directory), created = [];
    // Remove only files this run created, by the real path each had right after its exclusive create.
    const rollback = () => {
        for (const {real, bytes} of created.reverse()) {
            const stat = statIfPresent(real);
            if (stat?.isFile() && !stat.isSymbolicLink() && stat.nlink === 1 && stat.size === bytes.length) fs.rmSync(real, {force: true});
        }
    };
    for (const [index, item] of plan.filter(p => !p.exists).entries()) {
        try {
            hooks.beforeWrite?.(index, item.target);
            fs.writeFileSync(item.target, item.bytes, {flag: 'wx', mode: 0o600});
        } catch (error) { rollback(); throw Error(`OUTPUT_WRITE:${error.code ?? error.message}`); }
        let real;
        try { real = fs.realpathSync(item.target); } catch { real = null; }
        if (real) created.push({real, bytes: item.bytes});
        // An ancestor swapped to a link between the check and the create is caught here and the whole run rolled back.
        let safe = real === path.join(realDirectory, path.basename(item.target));
        try { checkAncestors(directory); } catch { safe = false; }
        if (!safe) { rollback(); throw Error('OUTPUT_SYMLINK'); }
    }
    return {written: plan.filter(p => !p.exists).map(p => p.contextSha256), unchanged: plan.filter(p => p.exists).map(p => p.contextSha256)};
}

/**
 * Rebuilds every manifest context from the authorized PDF. Verifies everything before any write. `root` supplies the
 * tracked manifest and source definitions; the CLI writes into the same checkout. Tests inject a synthetic manifest,
 * extractor and definition check, and a temporary output root.
 */
export function rebuildSourceContexts({root = REPO_ROOT, outputRoot = root, pdfPath, extract = extractPagesWithPython,
    manifest = readManifest(root), checkDefinitions = checkManifestAgainstDefinitions, hooks = {}} = {}) {
    const problems = manifestProblems(manifest);
    if (problems.length) throw Error(`SOURCE_CONTEXT_MANIFEST_INVALID: ${problems.join('; ')}`);
    checkDefinitions({root, manifest});
    const bytes = readPdf(pdfPath), pdf = manifest.source.pdf;
    if (crypto.createHash('sha256').update(bytes).digest('hex') !== pdf.sha256) throw Error('PDF_HASH_MISMATCH');
    const pages = [...new Set(manifest.contexts.map(c => c.page1Based))].sort((a, b) => a - b);
    const extracted = extract(bytes, pdf.sha256, pages);
    if (extracted?.pdfSha256 !== pdf.sha256) throw Error('PDF_HASH_MISMATCH');
    if (extracted.pageCount !== pdf.pageCount) throw Error('PDF_PAGE_COUNT');
    const outputs = manifest.contexts.map(context => {
        const text = applyTransform(extracted.pages?.[String(context.page1Based)], context.transform);
        if (sha256Hex(text) !== context.contextSha256) throw Error(`CONTEXT_HASH:${context.records.map(r => r.recordId).join(',')}`);
        return {contextSha256: context.contextSha256, bytes: Buffer.from(text, 'utf8')};
    });
    return {extractor: {name: 'pypdf', version: extracted.version ?? null}, ...writeContexts(outputRoot, outputs, hooks),
        verification: manifest.verification, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED', review: 'REVIEW_NOT_PERFORMED'};
}

/** Rebuilds each manifest record's complete review bundle from the private contexts and compares reviewInputSha256. */
export function verifyReviewInputs({root = REPO_ROOT, cacheRoot = root, manifest = readManifest(root)} = {}) {
    const problems = manifestProblems(manifest);
    if (problems.length) throw Error(`SOURCE_CONTEXT_MANIFEST_INVALID: ${problems.join('; ')}`);
    checkManifestAgainstDefinitions({root, manifest});
    const records = new Map();
    for (const context of manifest.contexts) for (const row of context.records) {
        const entry = records.get(row.recordId) ?? {row, contexts: []};
        entry.contexts.push(context.contextSha256);
        records.set(row.recordId, entry);
    }
    const results = [...records.values()].map(({row, contexts}) => {
        const out = {recordId: row.recordId, reviewedDigest: row.reviewedDigest};
        try {
            const bundle = buildBundle('supporting', recordKeyOf(row.recordId), {root});
            if (bundle.contentDigest !== row.reviewedDigest) return {...out, status: 'REVIEWED_DIGEST_STALE'};
            const complete = withCompleteSourceContext(bundle, {root: cacheRoot});
            if (canonicalJson(complete.sourceContexts.map(c => c.sha256).sort()) !== canonicalJson([...contexts].sort())) return {...out, status: 'CONTEXT_SET_MISMATCH'};
            const actual = reviewInputSha256(complete);
            return {...out, reviewInputSha256: actual, status: actual === row.reviewInputSha256 ? 'MATCH' : 'REVIEW_INPUT_MISMATCH'};
        } catch (error) { return {...out, status: error.message}; }
    });
    return {ok: results.every(r => r.status === 'MATCH'), records: results, notReproducible: manifest.notReproducible.map(r => r.recordId),
        review: 'REVIEW_NOT_PERFORMED', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED'};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const args = process.argv.slice(2);
    try {
        let output;
        if (args.length === 1 && args[0] === '--check') output = {manifest: MANIFEST_PATH, rows: checkManifestAgainstDefinitions()};
        else if (args.length === 2 && args[0] === '--pdf') output = rebuildSourceContexts({pdfPath: args[1]});
        else if (args.length === 1 && args[0] === '--verify') output = verifyReviewInputs();
        else throw Error('Usage: rebuild-supporting-source-context.mjs --check | --pdf <authorized PDF path> | --verify');
        console.log(JSON.stringify(output, null, 2));
        if (output.ok === false) process.exit(1);
    } catch (error) {
        console.error(`FAIL ${error.message}`);
        process.exit(1);
    }
}
