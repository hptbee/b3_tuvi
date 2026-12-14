#!/usr/bin/env node
// Release policy V2 (docs/tuvi/RELEASE_GOVERNANCE_V2.md section 6, step 1): writes the review bundle of ONE record for an
// independent AI editorial review session.
//   node scripts/release/prepare-ai-review.mjs --library main|supporting|contextual --star <starId or candidate id>
// Output: the Git-ignored local file .b3/ai-review/<library>/<starId>.json, nothing else. The bundle carries the exact
// publicContent and contentDigest, the cited locators with their source line text (read from the packet's sourceFiles,
// as scripts/review does), the claims and disputes, rubric b3-ai-editorial-rubric/1 and a b3.ai-review-report/1
// template. It grants nothing, records nothing and publishes nothing. Symlinked or non-regular output paths are
// refused (no write happens). STAR_RELEASE_ROOT points it at another checkout (tests use a temporary copy).
// `--library contextual` (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md) bundles one contextual RELEASE UNIT instead: the
// profile entry (trees, labels, locators, disputes), the full editorial entry, the exact publicContent and unit digest,
// the cited source lines (checked against each locator's lfLineSha256) and the public serving rules.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { LIBRARIES, REPO_ROOT, readLibraryInputs, serialize } from '../../backend/scripts/buildStarRelease.mjs';
import { CONTEXTUAL_LIBRARY } from '../../backend/scripts/buildContextualRelease.mjs';
import { sha256Hex } from '../../backend/src/knowledge/stars/starContent.js';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {
    AI_REVIEW_REPORT_SCHEMA, AI_RUBRIC_VERSION, BLOCKING_SEVERITIES, DIMENSIONS, FINDING_SEVERITIES, RELEASE_POLICY, VERDICTS, aiReportPath
} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';

import {V3_LIBRARY} from '../../backend/scripts/buildV3Release.mjs';

export const OUTPUT_DIRECTORY = '.b3/ai-review';
export const BUNDLE_SCHEMA = 'b3.ai-review-bundle/1';
/** CLI library names -> buildStarRelease LIBRARIES entries. */
export const REVIEW_LIBRARIES = Object.freeze({ main: LIBRARIES.starLibraryV2, supporting: LIBRARIES.supportingStarsV1, contextual: CONTEXTUAL_LIBRARY, v3: V3_LIBRARY });
export const LIBRARY_USAGE = 'main|supporting|contextual|v3';
/** The raw inputs of a review library (the contextual library derives its packet; the star libraries read a file). */
export const inputsOf = (library, root) => (library.readInputs ? library.readInputs(library, root) : readLibraryInputs(library, root));

// Rubric b3-ai-editorial-rubric/1 (RELEASE_GOVERNANCE_V2.md section 3), verbatim meaning of PASS per dimension.
export const RUBRIC = Object.freeze({
    version: AI_RUBRIC_VERSION,
    dimensions: Object.freeze([
        { key: 'source_fidelity', passMeans: 'Every statement is supported by the cited source lines. Nothing is invented, and nothing is copied at length.' },
        { key: 'conditional_applicability', passMeans: 'The conditions the source states (star, palace, branch, stem, co-host, sex, brightness, Tứ Hóa, zone) are kept exactly. Nothing is generalised beyond them, and no condition is invented.' },
        { key: 'polarity_preservation', passMeans: "Favourable and unfavourable readings keep the source's polarity and strength. Nothing is softened, euphemised, omitted or amplified." },
        { key: 'vietnamese_accuracy', passMeans: 'The Vietnamese is accurate, natural and correctly toned, with meaningful classical terms kept.' },
        { key: 'disputes_and_gaps', passMeans: 'Source and school disagreements are shown neutrally, and missing evidence is acknowledged.' },
        { key: 'unsupported_assertions', passMeans: 'There is no claim beyond the sources. Nothing is presented as scientific fact or diagnosis, and there is no certain prediction about the reader.' },
        { key: 'provenance_and_rights_constraints', passMeans: 'Attribution is correct. Every documented rights or provenance constraint is respected; for example, a no-reproduction constraint means paraphrase only. The open rights and authentication statuses are recorded as unresolved, not claimed.' }
    ]),
    verdicts: VERDICTS,
    severities: FINDING_SEVERITIES,
    rules: Object.freeze([
        'Evaluate each dimension independently; record a verdict and the findings for each.',
        `A dimension marked PASS or NOT_APPLICABLE may not keep a ${BLOCKING_SEVERITIES.join(' or ')} finding; such a finding means FAIL.`,
        'decision is "approved" only when every dimension is PASS or NOT_APPLICABLE; otherwise "rejected".',
        'unresolved.sourceAuthentication and unresolved.rights are always "UNRESOLVED": an AI review never authenticates a source or clears rights.',
        'Review only this bundle, in a session separate from the authoring of the content. Do not rewrite the content.',
        'Reviewer choice (revision 3, OD-P2-03): the default-tier profile reviews every record. Use an escalation-tier profile only on a documented criterion: ambiguous classical Chinese, conflicting traditions, important missing conditions, severe mistranslation, unresolved cát/hung polarity, a high-impact fidelity dispute, or an ordinary review that cannot reach a verdict. One targeted call per case, on the disputed spans where possible.',
        'The template is for the default tier and has no escalationReason key. Only an escalation-tier review (profile tier escalation, model claude-fable-5-1) adds escalationReason: the criterion above and the disputed spans; without it the review is refused (AI_ESCALATION_REASON_MISSING).'
    ])
});

const list = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Every locator { source, startLine, endLine, lfSha256? } anywhere under `value`, with the JSON path where it was cited. */
export function collectLocators(value, at = '$', out = []) {
    if (Array.isArray(value)) value.forEach((item, i) => collectLocators(item, `${at}[${i}]`, out));
    else if (isObject(value)) {
        if (typeof value.source === 'string' && Number.isInteger(value.startLine) && Number.isInteger(value.endLine)) out.push({ citedAt: at, locator: value });
        for (const [key, child] of Object.entries(value)) collectLocators(child, `${at}.${key}`, out);
    }
    return out;
}

/** Source lines of one locator, read from the packet's sourceFiles (regular files inside the root only). */
function citation(locator, sourceFiles, root, cache) {
    const definition = sourceFiles?.[locator.source];
    const relative = definition?.path;
    const base = { source: locator.source, startLine: locator.startLine, endLine: locator.endLine, lfSha256: locator.lfSha256 ?? null, sourceDefinition: definition ?? null };
    const resolved = typeof relative === 'string' && !path.isAbsolute(relative) ? path.resolve(root, relative) : null;
    const inside = resolved && path.relative(path.resolve(root), resolved);
    if (!resolved || !inside || inside.startsWith('..') || path.isAbsolute(inside)) return { ...base, lines: null, unavailable: 'missing or unsafe source path' };
    if (!cache.has(resolved)) {
        let text = null;
        try { const stat = fs.lstatSync(resolved); if (stat.isFile() && !stat.isSymbolicLink()) text = fs.readFileSync(resolved, 'utf8').replace(/\r\n/g, '\n'); } catch { /* unavailable */ }
        cache.set(resolved, text);
    }
    const text = cache.get(resolved);
    if (text === null) return { ...base, lines: null, unavailable: 'source file missing or not a regular file' };
    const all = text.split('\n');
    if (locator.startLine < 1 || locator.endLine < locator.startLine || locator.endLine > all.length) return { ...base, lines: null, unavailable: 'line range outside the source file' };
    const lines = all.slice(locator.startLine - 1, locator.endLine);
    return { ...base, lines: lines.map((line, i) => ({ line: locator.startLine + i, text: line })), lfSha256Matches: locator.lfSha256 ? sha256Hex(lines.join('\n')) === locator.lfSha256 : null };
}

/** A complete-source requirement belongs to the cited source as well as the record. */
export function requiresFullOriginalContext(record, citations) {
    return record.sourceEvidence?.fullOriginalReviewRequired === true || citations.some(c =>
        /^FULL_ORIGINAL_(?:PDF_SECTION|SECTION)_REQUIRED_FOR_EDITORIAL_REVIEW(?:;|$)/u.test(c.sourceDefinition?.originalContext?.requirement ?? ''));
}

/** The review bundle of one record (pure apart from reading the cited source files under `root`). */
export function buildBundle(libraryName, recordKey, { root = REPO_ROOT, precomputed = null } = {}) {
    if (!Object.hasOwn(REVIEW_LIBRARIES, libraryName)) throw new Error(`Unknown library (${LIBRARY_USAGE})`);
    const library = REVIEW_LIBRARIES[libraryName];
    if (library === CONTEXTUAL_LIBRARY && library.starIds.includes(recordKey)) return buildContextualBundle(recordKey, { root });
    if (library === V3_LIBRARY && library.starIds.includes(recordKey)) return buildV3Bundle(recordKey, { root, precomputed });
    // A general library accepts a starId (its primary record) or a declared secondary record key `<starId>.<scope>`.
    const recordKeys = library.evaluator?.recordKeys ?? library.starIds;
    if (!recordKeys.includes(recordKey)) throw new Error(`Unknown star for ${libraryName}`);
    const starId = library.evaluator?.starIdOf ? library.evaluator.starIdOf(recordKey) : recordKey;
    const keyOf = (r) => (library.evaluator?.recordKeyOf ? library.evaluator.recordKeyOf(r) : r?.starId);
    const inputs = readLibraryInputs(library, root);
    let packet;
    try { packet = parseStrictJson(inputs.packet); } catch { throw new Error('Packet missing or malformed'); }
    const record = list(packet?.records).find((r) => keyOf(r) === recordKey);
    if (!record) throw new Error('Record missing from the packet');
    const evaluation = library.evaluator.evaluate({ ...inputs, now: Date.now() });
    const result = evaluation.records.find((r) => (r.recordKey ?? r.starId) === recordKey);
    if (evaluation.fileReasons.length || !result.checks.integrity) throw new Error(`Record is not intact (${result.reasons.join(', ')}); nothing to review`);
    const claims = Object.fromEntries(['nameVi', 'nameHan', 'aliases', 'classification', 'attributes', 'themes', 'conditions', 'limitationsVi', 'excludedScopes', 'gaps', 'sourceCorrections']
        .filter((key) => Object.hasOwn(record, key)).map((key) => [key, record[key]]));
    const cache = new Map();
    const citations = [];
    for (const { citedAt, locator } of collectLocators({ claims, disputes: record.disputedReadings ?? [] })) {
        const key = `${locator.source}:${locator.startLine}-${locator.endLine}`;
        const existing = citations.find((c) => c.key === key);
        if (existing) { existing.citedAt.push(citedAt); continue; }
        citations.push({ key, citedAt: [citedAt], ...citation(locator, packet.sourceFiles, root, cache) });
    }
    return {
        schema: BUNDLE_SCHEMA,
        notice: 'INTERNAL REVIEW MATERIAL - NOT PUBLICLY RELEASED. Review input only: it grants nothing, records nothing and publishes nothing. Do not commit or serve this file.',
        policy: RELEASE_POLICY,
        libraryId: library.libraryId,
        starId,
        recordId: record.recordId,
        contentDigest: record.contentDigest,
        sourceRevision: record.sourceRevision,
        editorialVersion: record.editorialVersion,
        currentEvaluation: { reasons: result.reasons, checks: result.checks },
        ...(requiresFullOriginalContext(record, citations) ? {reviewInputReadiness: 'BLOCKED_FULL_ORIGINAL_CONTEXT'} : {}),
        publicContent: record.publicContent,
        claims,
        disputes: record.disputedReadings ?? [],
        citations,
        rubric: RUBRIC,
        reportPath: aiReportPath(library.libraryId, starId, record.contentDigest),
        reportTemplate: {
            schema: AI_REVIEW_REPORT_SCHEMA, libraryId: library.libraryId, starId, reviewedDigest: record.contentDigest,
            profileId: '<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: gemini-4-carbon-high or gemini-4-hydrogen-high)>', model: '<the exact model id of that profile>',
            rubricVersion: AI_RUBRIC_VERSION, reviewedAt: '<UTC ISO-8601 time of the review, e.g. 2026-10-24T12:00:00Z>', decision: '<approved|rejected>',
            dimensions: Object.fromEntries(DIMENSIONS.map((key) => [key, { verdict: '<PASS|FAIL|NOT_APPLICABLE>', findings: [] }])),
            summary: '<one paragraph: what was checked and the outcome>',
            provenanceEvidence: '<required for an approval: the review session or transcript reference and the API request id; a claim the owner checks in the pull request>',
            unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' }
        },
        findingShape: { severity: '<HIGH|MEDIUM|LOW|INFO>', text: '<the finding>', locator: '<optional: e.g. W2:66-66 or sections[2].paragraphs[0]>' },
        next: 'Return the completed report as JSON; record it with node scripts/release/record-ai-review.mjs --library <main|supporting> <report.json>.'
    };
}

/** Source line of one contextual locator { file, entry, line, lfLineSha256, role }, read under the root (regular files only). */
function contextualCitation(locator, root, cache) {
    const base = { file: locator?.file ?? null, entry: locator?.entry ?? null, line: locator?.line ?? null, role: locator?.role ?? null, lfLineSha256: locator?.lfLineSha256 ?? null };
    const relative = locator?.file;
    const resolved = typeof relative === 'string' && !path.isAbsolute(relative) ? path.resolve(root, relative) : null;
    const inside = resolved && path.relative(path.resolve(root), resolved);
    if (!resolved || !inside || inside.startsWith('..') || path.isAbsolute(inside) || !Number.isInteger(locator.line)) return { ...base, text: null, unavailable: 'missing or unsafe source path or line' };
    if (!cache.has(resolved)) {
        let text = null;
        try { const stat = fs.lstatSync(resolved); if (stat.isFile() && !stat.isSymbolicLink()) text = fs.readFileSync(resolved, 'utf8').replace(/\r\n/g, '\n'); } catch { /* unavailable */ }
        cache.set(resolved, text);
    }
    const all = cache.get(resolved)?.split('\n') ?? null;
    if (all === null) return { ...base, text: null, unavailable: 'source file missing or not a regular file' };
    if (locator.line < 1 || locator.line > all.length) return { ...base, text: null, unavailable: 'line outside the source file' };
    const text = all[locator.line - 1];
    return { ...base, text, lfLineSha256Matches: typeof locator.lfLineSha256 === 'string' ? sha256Hex(`${text}\n`) === locator.lfLineSha256 : null };
}

// How a released contextual unit is served (CONTEXTUAL_PUBLICATION_V1.md section 4); the reviewer judges the text against it.
export const CONTEXTUAL_SERVING_RULES = Object.freeze([
    'Only publicContent is served: starId, palace, polarity, paragraphs, conditionVi (the editorial conditionNote) and cautionVi (the editorial cautionNote). The attribution, conflictNote, ids, locators and labels are reviewed through the digest but never served.',
    'publicContent is served only for a chart on which the entry condition MATCHES, its exclusion does not fire and the star is present in its palace, and only when no related candidate of the same palace and star (same mutual-exclusion group, opposite valence, a declared dispute either way, or the same scope) MATCHES or is UNRESOLVED, unless this candidate wins by a strictly lower explicit precedence. UNRESOLVED is never served.',
    'Judge the text against the entry trees as they are: conditional_applicability fails if the text states a condition the trees do not encode, or omits one they do.',
    'While source authentication is UNRESOLVED the server adds the fixed provenance disclosure sentence; do not expect it in the text.'
]);

/** The review bundle of one contextual release unit (pure apart from reading the cited source files under `root`). */
export function buildContextualBundle(candidateId, { root = REPO_ROOT } = {}) {
    const library = CONTEXTUAL_LIBRARY;
    if (!library.starIds.includes(candidateId)) throw new Error('Unknown contextual candidate');
    const inputs = library.readInputs(library, root);
    if (inputs.derivation.fileProblem) throw new Error(`Release units not derivable (${inputs.derivation.fileProblem})`);
    const record = inputs.derivation.packet.records.find((r) => r.starId === candidateId);
    if (!record) throw new Error(`No release unit for this candidate (${inputs.derivation.problems.find((p) => p.candidateId === candidateId)?.problem ?? 'not derived'})`);
    const evaluation = library.evaluator.evaluate({ ...inputs, now: Date.now() });
    const result = evaluation.records.find((r) => r.starId === candidateId);
    if (evaluation.fileReasons.length || !result.checks.integrity) throw new Error(`Record is not intact (${result.reasons.join(', ')}); nothing to review`);
    const { enabled, ...entry } = parseStrictJson(inputs.profile).entries.find((e) => e.entryId === candidateId);
    const editorial = parseStrictJson(inputs.editorial).entries[candidateId];
    const cache = new Map();
    return {
        schema: BUNDLE_SCHEMA,
        notice: 'INTERNAL REVIEW MATERIAL - NOT PUBLICLY RELEASED. Review input only: it grants nothing, records nothing and publishes nothing. Do not commit or serve this file.',
        policy: RELEASE_POLICY,
        libraryId: library.libraryId,
        starId: candidateId,
        recordId: record.recordId,
        contentDigest: record.contentDigest,
        entrySha256: record.entrySha256,
        editorialSha256: record.editorialSha256,
        currentEvaluation: { reasons: result.reasons, checks: result.checks },
        publicContent: record.publicContent,
        releaseUnit: { entry, editorial },
        citations: list(entry.locators).map((locator, index) => ({ index, ...contextualCitation(locator, root, cache) })),
        servingRules: CONTEXTUAL_SERVING_RULES,
        rubric: RUBRIC,
        reportPath: aiReportPath(library.libraryId, candidateId, record.contentDigest),
        reportTemplate: {
            schema: AI_REVIEW_REPORT_SCHEMA, libraryId: library.libraryId, starId: candidateId, reviewedDigest: record.contentDigest,
            profileId: '<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: gemini-4-carbon-high or gemini-4-hydrogen-high)>', model: '<the exact model id of that profile>',
            rubricVersion: AI_RUBRIC_VERSION, reviewedAt: '<UTC ISO-8601 time of the review, e.g. 2026-10-24T12:00:00Z>', decision: '<approved|rejected>',
            dimensions: Object.fromEntries(DIMENSIONS.map((key) => [key, { verdict: '<PASS|FAIL|NOT_APPLICABLE>', findings: [] }])),
            summary: '<one paragraph: what was checked and the outcome>',
            provenanceEvidence: '<required for an approval: the review session or transcript reference and the API request id; a claim the owner checks in the pull request>',
            unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' }
        },
        findingShape: { severity: '<HIGH|MEDIUM|LOW|INFO>', text: '<the finding>', locator: '<optional: e.g. locator 2, paragraphs[1] or conditionVi>' },
        next: 'Return the completed report as JSON; record it with node scripts/release/record-ai-review.mjs --library contextual <report.json>.'
    };
}

/** Current source-derived V3 bundle, never a registered review or release decision. */
export function buildV3Bundle(token,{root=REPO_ROOT,precomputed=null}={}){
    const inputs=precomputed?.inputs??V3_LIBRARY.readInputs(V3_LIBRARY,root);
    if(inputs.revisionProblem)throw Error('V3 content not derivable; nothing to review');
    const evaluation=precomputed?.evaluation??V3_LIBRARY.evaluator.evaluate({...inputs,now:Date.now()});
    const result=precomputed?.resultsByStarId?precomputed.resultsByStarId.get(token):evaluation.records.find(r=>r.starId===token);
    if(!result?.checks.integrity)throw Error('V3 record is not intact; nothing to review');
    const record=precomputed?.recordsByStarId?precomputed.recordsByStarId.get(token):parseStrictJson(inputs.packet).records.find(r=>r.starId===token);
    // A hash-only external citation (OD-SRC-TB-01) carries no committed text: the bundle is blocked until the exact text is supplied
    // from the Git-ignored private source context (--complete-source-context).
    const external=record.definition.lineage.sourceRefs.some(r=>r.hashMethod==='EXTERNAL_PDF_TEXT_SHA256');
    return {schema:BUNDLE_SCHEMA,...(external?{reviewInputReadiness:'BLOCKED_FULL_ORIGINAL_CONTEXT'}:{}),notice:'INTERNAL REVIEW MATERIAL - NOT PUBLICLY RELEASED. Preparation only; no review was executed and no decision recorded.',
        policy:RELEASE_POLICY,libraryId:V3_LIBRARY.libraryId,starId:token,recordId:record.recordId,contentDigest:record.contentDigest,
        sourceRevision:record.sourceRevision,editorialVersion:record.editorialVersion,currentEvaluation:{reasons:result.reasons,checks:result.checks},
        publicContent:record.publicContent,definition:record.definition,editorialDefinition:record.editorialDefinition,
        // A post-release correction may add decision-mandated J2 locators under editorialDefinition.revision (H-D).
        citations:[...record.definition.lineage.sourceRefs,...(record.editorialDefinition.revision?.addedSourceRefs??[])],rubric:RUBRIC,reportPath:aiReportPath(V3_LIBRARY.libraryId,token,record.contentDigest),
        servingRules:['Publication and chart applicability are independent; neither general-star nor CSI approval transfers.',
            'Only this exact current unit and digest may be served, with complete conditions, exclusions, adverse polarity and all disclosures.',
            'The relation disclosure preserves open SCOPE-1 without quoting an unreleased peer. No P3 duplicate or private dossier is public.',
            'The server adds the canonical unverified-source disclosure; rights and reviewer provenance remain internal.'],
        reportTemplate:{schema:AI_REVIEW_REPORT_SCHEMA,libraryId:V3_LIBRARY.libraryId,starId:token,reviewedDigest:record.contentDigest,
            profileId:'<registered default-tier profileId>',model:'<exact registered model id>',rubricVersion:AI_RUBRIC_VERSION,
            reviewedAt:'<actual UTC review time>',decision:'<approved|rejected>',
            dimensions:Object.fromEntries(DIMENSIONS.map(key=>[key,{verdict:'<PASS|FAIL|NOT_APPLICABLE>',findings:[]}])),
            summary:'<actual independent review outcome>',provenanceEvidence:'<actual separate review session and request reference>',
            unresolved:{sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}},
        next:'Obtain a separately authorized independent registered review; do not treat this bundle or the research assessment as a review.'};
}

function statIfPresent(target) {
    try { return fs.lstatSync(target); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
/** Refuses a symlinked or non-directory output directory or ancestor (the same rule as scripts/review). */
export function checkAncestors(target) {
    let current = path.resolve(target);
    for (;;) {
        const stat = statIfPresent(current);
        if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) throw new Error('Refusing unsafe review output directory');
        const parent = path.dirname(current);
        if (parent === current) break;
        current = parent;
    }
}

/** Bounded private cache read shared by both retained source-coordinate formats. */
function readPrivateSourceContext(root, digest) {
    const directory = path.join(path.resolve(root), OUTPUT_DIRECTORY, 'source-context');
    checkAncestors(directory);
    const target = path.join(directory, digest + '.txt');
    let fd;
    let text;
    try {
        const prior = fs.lstatSync(target);
        if (!prior.isFile() || prior.isSymbolicLink() || prior.nlink !== 1 || prior.size > 65536) throw Error();
        fd = fs.openSync(target, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
        const stat = fs.fstatSync(fd);
        if (!stat.isFile() || stat.nlink !== 1 || stat.size > 65536) throw Error();
        const bytes = Buffer.alloc(65537);
        let count = 0;
        for (;;) {const n = fs.readSync(fd, bytes, count, bytes.length - count, null);count += n;if (!n || count === bytes.length) break;}
        if (count > 65536) throw Error();
        text = bytes.subarray(0, count).toString('utf8').replace(/\r\n/g, '\n');
    } catch {throw Error('SOURCE_CONTEXT_UNAVAILABLE');}
    finally {if (fd !== undefined) fs.closeSync(fd);}
    if (sha256Hex(text) !== digest) throw Error('SOURCE_CONTEXT_HASH');
    return text;
}

/** The existing pypdf section schema uses clause indices and codepoint offsets, never global parser lines. */
function completePdfSectionCitation(citation, original, contexts, root) {
    const digest = original.sectionLfSha256;
    if (!/^[a-f0-9]{64}$/.test(digest ?? '') || original.parsedSectionLfSha256 !== undefined
        || !/^[a-f0-9]{64}$/.test(original.pdfSha256 ?? '')
        || typeof original.pdfUrl !== 'string' || !/^https?:\/\//u.test(original.pdfUrl)
        || !Number.isInteger(original.pdfPage1Based) || original.pdfPage1Based < 1
        || typeof original.section !== 'string' || !original.section.trim()
        || typeof original.extractor !== 'string' || !original.extractor.startsWith('pypdf 6.10.0;')
        || !original.requirement?.startsWith('FULL_ORIGINAL_PDF_SECTION_REQUIRED_FOR_EDITORIAL_REVIEW')) throw Error('SOURCE_CONTEXT_IDENTITY');
    const identity = {url: original.pdfUrl, pdfSha256: original.pdfSha256, section: original.section,
        pdfPage1Based: original.pdfPage1Based, extractor: original.extractor,
        sourceId: citation.sourceDefinition.sourceId ?? null, editionId: citation.sourceDefinition.editionId ?? null};
    let context = contexts.get(digest);
    if (!context) {
        if (contexts.size >= 4) throw Error('SOURCE_CONTEXT_LIMIT');
        const text = readPrivateSourceContext(root, digest), lines = text.split('\n');
        if (lines.length > 129) throw Error('SOURCE_CONTEXT_RANGE');
        context = {sha256: digest, ...identity,
            sectionLines: lines.map((text, i) => ({sectionLine: i + 1, text})),
            verification: 'SECTION_TEXT_HASH_ONLY_NOT_AUTHENTICATION'};
        contexts.set(digest, context);
    } else if (!context.sectionLines || Object.entries(identity).some(([key, value]) => context[key] !== value)) throw Error('SOURCE_CONTEXT_IDENTITY');
    // This exact retained segmentation reproduces all existing clause hashes: heading, then LF + '- ' bullets; trim each chunk.
    const clauses = context.sectionLines.map(line => line.text).join('\n').split('\n- ').map(clause => clause.trim());
    if (!Number.isInteger(original.clauseIndex) || original.clauseIndex < 0 || original.clauseIndex >= clauses.length) throw Error('SOURCE_CONTEXT_CLAUSE');
    const clause = clauses[original.clauseIndex];
    if (sha256Hex(clause) !== original.clauseLfSha256) throw Error('SOURCE_CONTEXT_CLAUSE');
    const offset = original.anchorCodepointOffset;
    if (!Number.isInteger(offset) || offset < 0 || citation.lfSha256Matches !== true || !Array.isArray(citation.lines)
        || citation.lines.some(line => typeof line.text !== 'string')) throw Error('SOURCE_CONTEXT_ANCHOR');
    const anchor = citation.lines.map(line => line.text).join('\n'), codepoints = Array.from(clause), length = Array.from(anchor).length;
    if (!length || offset + length > codepoints.length || codepoints.slice(offset, offset + length).join('') !== anchor) throw Error('SOURCE_CONTEXT_ANCHOR');
    return {...citation, sourceContextSha256: digest};
}

/** V3 hash-only external citations: the exact text is read from .b3/ai-review/source-context/<sha256>.txt (Git-ignored, rebuilt
 * locally from the working PDF) and accepted only when its LF sha256 equals the committed citation hash and its line count equals the
 * cited physical line range. Never a review, authentication or release grant; no caller-selected path. */
export function withV3ExternalSourceContext(bundle, {root = REPO_ROOT} = {}) {
    if (bundle.libraryId !== V3_LIBRARY.libraryId || bundle.reviewInputReadiness !== 'BLOCKED_FULL_ORIGINAL_CONTEXT') throw Error('SOURCE_CONTEXT_SELECTION');
    const contexts = [];
    const citations = bundle.citations.map(citation => {
        if (citation.hashMethod !== 'EXTERNAL_PDF_TEXT_SHA256') return citation;
        const digest = citation.sha256, lines = citation.physicalLines;
        if (!/^[a-f0-9]{64}$/.test(digest ?? '') || !Array.isArray(lines) || lines.length !== 2 || !lines.every(Number.isInteger) || lines[1] < lines[0]) throw Error('SOURCE_CONTEXT_IDENTITY');
        if (contexts.length >= 4) throw Error('SOURCE_CONTEXT_LIMIT');
        const text = readPrivateSourceContext(root, digest), split = text.split('\n');
        if (split.length !== lines[1] - lines[0] + 1) throw Error('SOURCE_CONTEXT_RANGE');
        contexts.push({sha256: digest, url: citation.sourceUrl, pdfSha256: citation.pdfSha256, section: citation.section, pdfPage1Based: citation.pdfPage1Based,
            physicalLines: [...lines], transform: citation.transform, lines: split.map((line, i) => ({line: lines[0] + i, text: line})),
            verification: 'SECTION_TEXT_HASH_ONLY_NOT_AUTHENTICATION'});
        return {...citation, sourceContextSha256: digest};
    });
    if (!contexts.length) throw Error('SOURCE_CONTEXT_MISSING');
    return {...bundle, citations, sourceContexts: contexts, reviewInputReadiness: 'COMPLETE_EXTERNAL_SOURCE_CONTEXT'};
}

/** Optional private source completion, never a review, authentication or release grant.
 * Only canonical parsed-section hashes select files; no caller-selected source path.
 * Default bundle generation remains inspection-only when complete context is absent.
 */
export function withCompleteSourceContext(bundle, {root = REPO_ROOT} = {}) {
    if (bundle.libraryId !== 'supporting-stars-v1' || bundle.reviewInputReadiness !== 'BLOCKED_FULL_ORIGINAL_CONTEXT') throw Error('SOURCE_CONTEXT_SELECTION');
    const contexts = new Map();
    const citations = bundle.citations.map(citation => {
        const original = citation.sourceDefinition?.originalContext;
        if (original?.sectionLfSha256 !== undefined) return completePdfSectionCitation(citation, original, contexts, root);
        if (!original?.parsedSectionLfSha256) {
            if (citation.sourceDefinition?.witnessKind?.startsWith('PARSED_PDF_TEXT_') || /^FULL_ORIGINAL_/u.test(original?.requirement ?? '')) throw Error('SOURCE_CONTEXT_IDENTITY');
            return citation; // Existing complete Qing/placement citations stay intact.
        }
        const digest = original.parsedSectionLfSha256;
        if (!/^[a-f0-9]{64}$/.test(digest) || !Array.isArray(original.parserLinesInclusive)) throw Error('SOURCE_CONTEXT_IDENTITY');
        const [start, end] = original.parserLinesInclusive;
        if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end - start > 128) throw Error('SOURCE_CONTEXT_RANGE');
        let context = contexts.get(digest);
        if (!context) {
            if (contexts.size >= 4) throw Error('SOURCE_CONTEXT_LIMIT');
            const text = readPrivateSourceContext(root, digest);
            const lines = text.split('\n');
            if (lines.length !== end - start + 1) throw Error('SOURCE_CONTEXT_RANGE');
            context = {sha256: digest, url: original.url, section: original.section,
                pdfPage1Based: original.pdfPage1Based, parserLinesInclusive: [start, end],
                lines: lines.map((text, i) => ({line: start + i, text})),
                verification: 'PARSED_TEXT_HASH_ONLY_NOT_AUTHENTICATION'};
            contexts.set(digest, context);
        } else if (JSON.stringify(context.parserLinesInclusive) !== JSON.stringify([start, end]) || context.url !== original.url || context.section !== original.section || context.pdfPage1Based !== original.pdfPage1Based) throw Error('SOURCE_CONTEXT_IDENTITY');
        const bounds = original.clauseParserLinesInclusive;
        if (!Array.isArray(bounds) || !Number.isInteger(bounds[0]) || !Number.isInteger(bounds[1]) || bounds[0] < start || bounds[1] > end || bounds[1] < bounds[0]) throw Error('SOURCE_CONTEXT_CLAUSE');
        const clause = context.lines.slice(bounds[0] - start, bounds[1] - start + 1).map(l => l.text).join('\n');
        if (sha256Hex(clause) !== original.parsedClauseLfSha256) throw Error('SOURCE_CONTEXT_CLAUSE');
        const offset = original.anchorUtf8Offset, length = original.anchorUtf8Length, bytes = Buffer.from(clause);
        if (!Number.isInteger(offset) || offset < 0 || !Number.isInteger(length) || length < 1 || offset + length > bytes.length || citation.lfSha256Matches !== true || !Array.isArray(citation.lines)
            || bytes.subarray(offset, offset + length).toString('utf8') !== citation.lines.map(l => l.text).join('\n')) throw Error('SOURCE_CONTEXT_ANCHOR');
        return {...citation, sourceContextSha256: digest};
    });
    if (!contexts.size) throw Error('SOURCE_CONTEXT_MISSING');
    return {...bundle, citations, sourceContexts: [...contexts.values()], reviewInputReadiness: 'COMPLETE_PARSED_SOURCE_CONTEXT'};
}

/** The selectable keys of a review library: its starIds, plus any declared secondary record key `<starId>.<scope>`. */
const reviewKeys = (library) => library.evaluator?.recordKeys ?? library.starIds;

/** Writes the bundle to <root>/.b3/ai-review/<library>/<starId>.json only; returns the repository-relative path. */
export function writeBundle(root, libraryName, starId, bundle) {
    if (!Object.hasOwn(REVIEW_LIBRARIES, libraryName) || !reviewKeys(REVIEW_LIBRARIES[libraryName]).includes(starId)) throw new Error('Invalid review output entry');
    if (bundle.reviewInputReadiness === 'BLOCKED_FULL_ORIGINAL_CONTEXT') throw new Error('Full original source context is required before writing a review bundle');
    const directory = path.join(path.resolve(root), OUTPUT_DIRECTORY, libraryName);
    checkAncestors(directory);
    const target = path.join(directory, `${starId}.json`);
    const stat = statIfPresent(target);
    if (stat && (stat.isSymbolicLink() || !stat.isFile() || stat.nlink !== 1)) throw new Error('Refusing unsafe review output file');
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    checkAncestors(directory);
    if (stat) fs.unlinkSync(target);
    fs.writeFileSync(target, serialize(bundle), { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    return `${OUTPUT_DIRECTORY}/${libraryName}/${starId}.json`;
}

function selection(args) {
    const seen = new Set();
    let libraryName = null;
    let starId = null;
    let dryRun = false;
    let completeSourceContext = false;
    for (let i = 0; i < args.length; i += 1) {
        const flag = args[i];
        if(flag==='--dry-run'&&!dryRun){dryRun=true;continue;}
        if(flag==='--complete-source-context'&&!completeSourceContext){completeSourceContext=true;continue;}
        if (!['--library', '--star'].includes(flag) || seen.has(flag) || i + 1 >= args.length) throw new Error(`Usage: prepare-ai-review.mjs --library ${LIBRARY_USAGE} --star <starId>`);
        seen.add(flag);
        if (flag === '--library') libraryName = args[++i]; else starId = args[++i];
    }
    if (!Object.hasOwn(REVIEW_LIBRARIES, libraryName ?? '') || typeof starId !== 'string' || !reviewKeys(REVIEW_LIBRARIES[libraryName]).includes(starId)) {
        throw new Error(`Invalid selection: --library ${LIBRARY_USAGE} and a star (or contextual candidate) of that library`);
    }
    return { libraryName, starId, dryRun, completeSourceContext };
}

export function runPrepare(args, { root = REPO_ROOT } = {}) {
    const { libraryName, starId, dryRun, completeSourceContext } = selection(args);
    let bundle = buildBundle(libraryName, starId, {root});
    if (completeSourceContext) bundle = libraryName === 'v3' ? withV3ExternalSourceContext(bundle, {root}) : withCompleteSourceContext(bundle, {root});
    if(dryRun){const b=bundle;return {libraryId:b.libraryId,recordId:b.recordId,contentDigest:b.contentDigest,reportPath:b.reportPath,currentEvaluation:b.currentEvaluation,...(b.reviewInputReadiness ? {reviewInputReadiness:b.reviewInputReadiness} : {})};}
    return writeBundle(root, libraryName, starId, bundle);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const written = runPrepare(process.argv.slice(2));
        console.log(typeof written==='string'?`wrote ${written} (local review bundle; nothing recorded or published)`:JSON.stringify({dryRun:true,...written}));
    } catch (error) {
        console.error(`FAIL ${error.message}`);
        process.exit(1);
    }
}
