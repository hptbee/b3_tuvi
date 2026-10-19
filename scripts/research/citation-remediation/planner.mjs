// Read-only diagnostics over the V3 inventory. Hashes establish consistency, never authorization.
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { jsonStrings, sha, SRC } from '../../../docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs';
import { createReader, resolveRepoPath, DEFAULT_REPO_ROOT, lfDigest, RESEARCH_CI_CONFIG } from '../../../backend/src/knowledge/projection/researchInputs.js';
import { WAVE3_FILES } from '../../../backend/src/knowledge/projection/wave3Formation.js';
import { SUPPORTING_FILES } from '../../../backend/src/knowledge/projection/wave3Supporting.js';

export const INVENTORY = 'docs/knowledge/research/source-reproducibility-v3/quotation-rights/QUOTATION_INVENTORY.json';
export const STRATEGIES = ['locator_hash', 'bounded_excerpt', 'canonical_reference', 'human_review'];
const ROOT = 'docs/knowledge/research';
const HASH = /^[a-f0-9]{64}$/;
const ROOT_KEYS = 'packet notLegalAdvice textWithheld scope method vocabulary reconciliationWithV2 sources filesScanned totals belowThreshold bibliographicTitleRunsExcluded asciiOnlyRunsExcluded structuralFieldsExcluded bySource byPacket byFile occurrences'.split(' ');
const ROW_KEYS = 'alsoMatches attribution coreChars coreSha256 dependents detection duplicates fieldKey file id isJsonKey line loc locatorPresent matchedCoreCharsInSource necessity nfcCodePoints packet packetEvidenceLayer purpose quoteContext range sha256 shareOfSourceCore source sourceLocator textKind words'.split(' ');
const fail = message => { throw new Error(`citation plan: ${message}`); };
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
function keys(x, allowed, label) {
    if (!object(x) || Object.keys(x).some(k => !allowed.includes(k))) fail(`unexpected fields or invalid object: ${label}`);
}
const core = s => [...s].filter(c => /[\p{L}\p{N}]/u.test(c)).join('').toLowerCase();
const sort = xs => [...new Set(xs)].sort();
const V1 = `${ROOT}/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json`;
const V2 = `${ROOT}/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json`;

function loadContext(repoRoot) {
    const reader = createReader(repoRoot);
    const rootReal = fs.realpathSync(repoRoot);
    const insideRepo = absolute => {
        const real = fs.realpathSync(absolute);
        if (!real.startsWith(rootReal + path.sep)) fail('input resolves outside repository');
    };
    const bytes = reader.bytes.bind(reader);
    reader.bytes = (file, root) => {
        insideRepo(resolveRepoPath(repoRoot, file, root));
        return bytes(file, root);
    };
    const read = (file, root = ROOT) => reader.json(file, root).value;
    const config = read(RESEARCH_CI_CONFIG, 'scripts/research');
    const manifest = read(config.frozenManifest, 'scripts/research');
    if (!object(manifest.files)) fail('invalid frozen manifest');
    const sources = read(config.sourceRegistry, 'docs/knowledge');
    if (!Array.isArray(sources.sources)) fail('invalid source registry');
    const index = read(`${ROOT}/KNOWLEDGE_RECORD_INDEX.json`);
    if (!Array.isArray(index.recordFiles)) fail('invalid canonical record index');
    const projectionInputs = new Set([config.sourceRegistry, config.claimPins?.registry?.file,
        `${ROOT}/KNOWLEDGE_RECORD_INDEX.json`, ...index.recordFiles, ...WAVE3_FILES, ...Object.values(SUPPORTING_FILES).flat()]);
    for (const file of projectionInputs) reader.bytes(file, 'docs/knowledge');
    const dependencies = [
        ...read(V1).rows.filter(r => Object.hasOwn(SRC, r.witness)).map(r => ({ ref: `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json#${r.rowId}`, file: r.matrixRef.file, sha256: r.quoteSha256 })),
        ...read(V2).rows.filter(r => Object.hasOwn(SRC, r.scratchSource) && r.kind === 'QUOTE').map(r => ({ ref: `source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json#${r.rowId}`, file: r.file, loc: `${r.jsonPath}.excerpt`, sha256: r.quoteSha256 }))
    ];
    // Literal reference diagnostics, not a complete static dependency graph. No input scripts are executed.
    const consumers = [];
    for (const dir of ['backend/test', 'scripts/research', ROOT]) {
        insideRepo(path.join(repoRoot, dir));
        const walk = rel => {
            for (const entry of fs.readdirSync(path.join(repoRoot, rel), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) {
                const file = `${rel}/${entry.name}`;
                if (entry.isSymbolicLink()) fail('symlink in dependency scan');
                if (entry.isDirectory()) walk(file);
                else if (/\.(?:mjs|js)$/.test(file) && !file.startsWith('scripts/research/citation-remediation/')) {
                    consumers.push({ file, text: reader.bytes(file, dir).toString('utf8') });
                }
            }
        };
        walk(dir);
    }
    // Hash-pinned bindings may be consumed dynamically by tests rather than appear as test literals.
    const bindingsFile = 'docs/knowledge/formation-engineering-integration.json';
    const bindings = read(bindingsFile, 'docs/knowledge').bindings;
    return { reader, config, manifest, sources, projectionInputs, dependencies, consumers, bindings, bindingsFile };
}

function validateInventory(doc, ctx) {
    keys(doc, ROOT_KEYS, 'inventory');
    if (!Array.isArray(doc.occurrences) || !object(doc.byFile) || !object(doc.sources)) fail('missing inventory collections');
    for (const [key, source] of Object.entries(doc.sources)) {
        keys(source, 'bytes coreChars lines nfcCodePointsExclPageMarkers note scratchTextLayer sha256 sourceId words'.split(' '), 'source');
        if (!Object.hasOwn(SRC, key) || source.sourceId !== SRC[key].sourceId || source.sha256 !== SRC[key].sha256 || !ctx.sources.sources.some(s => s.sourceId === source.sourceId)) fail('invalid source identity or text-layer hash');
    }
    const ids = new Set();
    const units = new Map();
    for (const [file, info] of Object.entries(doc.byFile)) {
        keys(info, 'byPurpose bySource coreChars distinctSourceCoreCharsReproduced distinctTexts fileSha256Lf largestCoreChars largestId nfcCodePoints occurrences words'.split(' '), 'file metadata');
        const bytes = ctx.reader.bytes(file, ROOT);
        if (!HASH.test(info.fileSha256Lf) || lfDigest(bytes) !== info.fileSha256Lf) fail(`stale file hash: ${file}`);
        const raw = bytes.toString('utf8').replace(/\r\n/g, '\n');
        let strings;
        if (file.endsWith('.json')) { JSON.parse(raw); strings = jsonStrings(raw); }
        else strings = raw.split('\n').map((value, i) => ({ path: `L${i + 1}`, line: i + 1, value }));
        // Fail on collapsed/hash-key path collisions instead of guessing a JSON value.
        const byLoc = new Map();
        for (const unit of strings) {
            if (byLoc.has(unit.path)) fail(`ambiguous occurrence path: ${file}`);
            byLoc.set(unit.path, unit);
        }
        units.set(file, byLoc);
    }
    for (const row of doc.occurrences) {
        keys(row, ROW_KEYS, 'occurrence');
        if (ids.has(row.id)) fail('duplicate quotation ID');
        ids.add(row.id);
        if (!Object.hasOwn(doc.sources, row.source) || !Object.hasOwn(doc.byFile, row.file)) fail('invalid source or file reference');
        if (!Array.isArray(row.range) || row.range.length !== 2 || !row.range.every(Number.isSafeInteger) || row.range[0] < 0 || row.range[1] <= row.range[0]) fail('invalid occurrence offsets');
        const id = 'QR-' + sha(`${row.file}|${row.loc}|${row.range[0]}|${row.range[1]}|${row.source}`).slice(0, 12);
        if (row.id !== id) fail('unstable quotation ID');
        const unit = units.get(row.file)?.get(row.loc);
        if (!unit || unit.line !== row.line || Boolean(unit.isKey) !== Boolean(row.isJsonKey)) fail(`stale occurrence locator: ${row.id}`);
        const value = unit.value.normalize('NFC');
        if (row.range[1] > value.length) fail(`stale occurrence offsets: ${row.id}`);
        const text = value.slice(...row.range);
        if (!HASH.test(row.sha256) || sha(text) !== row.sha256 || !HASH.test(row.coreSha256) || sha(core(text)) !== row.coreSha256 || [...text].length !== row.nfcCodePoints) fail(`stale quotation hash or offsets: ${row.id}`);
        for (const field of ['purpose', 'textKind', 'necessity', 'attribution']) {
            if (!Object.hasOwn(doc.vocabulary?.[field] ?? {}, row[field])) fail(`invalid classification ${field}`);
        }
        if (row.sourceLocator !== null) {
            keys(row.sourceLocator, ['basis', 'contiguousInSource', 'exactMatchesInSource', 'pdfPage', 'scratchLine'], 'source locator');
            const loc = row.sourceLocator;
            if (typeof loc.contiguousInSource !== 'boolean' || !Number.isSafeInteger(loc.exactMatchesInSource) || loc.exactMatchesInSource < 0 ||
                !['FIRST_EXACT_MATCH_OF_WHOLE_CORE', 'FIRST_OCCURRENCE_OF_FIRST_MATCHED_WINDOW'].includes(loc.basis) ||
                (loc.contiguousInSource !== (loc.exactMatchesInSource > 0)) || !Number.isSafeInteger(loc.scratchLine) || loc.scratchLine < 1 ||
                !(loc.pdfPage === null || (Number.isSafeInteger(loc.pdfPage) && loc.pdfPage > 0))) fail('inconsistent source locator');
        }
        if (!Array.isArray(row.dependents) || !Array.isArray(row.alsoMatches)) fail('invalid reference collections');
        for (const match of row.alsoMatches) {
            keys(match, ['source', 'matchedCoreChars'], 'alsoMatches');
            if (!Object.hasOwn(doc.sources, match.source)) fail('invalid alternate source');
        }
        const expected = ctx.dependencies.filter(d => d.file === row.file && d.sha256 === row.sha256 && (!d.loc || d.loc === row.loc)).map(d => d.ref).sort();
        if (!isDeepStrictEqual(row.dependents, expected)) fail(`dependent hash reference mismatch: ${row.id}`);
        keys(row.duplicates, ['sameTextElsewhere', 'inOtherFiles', 'otherIds'], 'duplicates');
        const same = doc.occurrences.filter(r => r.id !== row.id && r.coreSha256 === row.coreSha256);
        // V3 stores only the first eight example IDs; recompute complete groups for the plan.
        if (row.duplicates.sameTextElsewhere !== same.length || !isDeepStrictEqual(row.duplicates.otherIds, same.slice(0, 8).map(r => r.id)) ||
            row.duplicates.inOtherFiles !== new Set(same.filter(r => r.file !== row.file).map(r => r.file)).size) fail(`duplicate reference mismatch: ${row.id}`);
    }
    if (Object.keys(doc.byFile).some(file => doc.byFile[file].occurrences !== doc.occurrences.filter(r => r.file === file).length) ||
        doc.totals?.occurrences !== doc.occurrences.length || doc.totals?.files !== units.size) fail('inventory count mismatch');
    if (ctx.dependencies.some(d => !doc.occurrences.some(r => r.dependents.includes(d.ref)))) fail('unmapped earlier quotation hash');
}

export function buildCitationPlan({ repoRoot = DEFAULT_REPO_ROOT, inventoryPath = INVENTORY, source, packet, file, strategy } = {}) {
    if (strategy !== undefined && !STRATEGIES.includes(strategy)) fail('unsupported remediation strategy');
    if (source !== undefined && !Object.hasOwn(SRC, source)) fail('invalid source filter');
    const ctx = loadContext(repoRoot);
    const { bytes, value: inventory } = ctx.reader.json(inventoryPath, ROOT);
    validateInventory(inventory, ctx); // Validate the entire inventory before applying filters.
    if (file !== undefined) ctx.reader.bytes(file, ROOT);
    const rows = inventory.occurrences.filter(r => (!source || r.source === source) && (!packet || r.packet === packet) && (!file || r.file === file)).map(row => {
        const projectionInput = ctx.projectionInputs.has(row.file);
        const proposedStrategy = strategy ?? (row.duplicates.sameTextElsewhere ? 'canonical_reference' : row.purpose === 'COMPARISON' ? 'bounded_excerpt' : 'locator_hash');
        const direct = ctx.consumers.flatMap(c => {
            const literal = c.text.includes(row.sha256) || c.text.includes(inventory.byFile[row.file].fileSha256Lf);
            const reference = c.text.includes(row.file) || c.text.includes(path.posix.basename(row.file));
            return literal || reference ? [{ file: c.file, kind: literal ? 'HASH_PIN_LITERAL' : 'FILE_REFERENCE_LITERAL' }] : [];
        });
        const bound = Object.values(ctx.bindings ?? {}).filter(b => b.file === row.file).map(b => ({ file: ctx.bindingsFile, kind: 'HASH_PIN_BINDING', sha256: b.sha256 }));
        const frozen = (ctx.config.frozenScope ?? [ROOT]).some(p => row.file === p || row.file.startsWith(`${p}/`)) && !(ctx.config.mutablePaths ?? []).includes(row.file);
        const blockers = [
            ...(row.sourceLocator?.exactMatchesInSource > 1 ? ['AMBIGUOUS_LOCATOR'] : []),
            'MISSING_SOURCE_OFFSETS', 'COPYRIGHT_DECISION_REQUIRED',
            ...(/\.json$/.test(row.file) ? ['SCHEMA_CHANGE_REQUIRED'] : []),
            ...(projectionInput ? ['PROJECTION_TRUST_BLOCKED'] : []), 'HUMAN_REVIEW_REQUIRED'
        ];
        return {
            quotationId: row.id, file: row.file, occurrence: { loc: row.loc, line: row.line, range: row.range, units: 'UTF16_NFC', isJsonKey: row.isJsonKey ?? false },
            source: { key: row.source, sourceId: inventory.sources[row.source].sourceId, textLayerSha256: inventory.sources[row.source].sha256, revision: null },
            existingQuotationSha256: row.sha256, existingFileSha256Lf: inventory.byFile[row.file].fileSha256Lf,
            sourceLocator: row.sourceLocator, classification: { purpose: row.purpose, textKind: row.textKind, necessity: row.necessity, attribution: row.attribution },
            proposedStrategy, duplicateIds: inventory.occurrences.filter(r => r.id !== row.id && r.coreSha256 === row.coreSha256).map(r => r.id).sort(), exactDuplicateIds: inventory.occurrences.filter(r => r.id !== row.id && r.sha256 === row.sha256).map(r => r.id).sort(),
            canonicalEvidenceReference: null, // No canonical quotation authority is selected by the planner.
            dependents: row.dependents, engineeringDependents: [...direct, ...bound].sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : a.kind < b.kind ? -1 : 1),
            reconstruction: { independentlyReconstructed: false, sourceAccess: 'not_loaded', exactOffsetsAvailable: false, multipleSourcePositions: (row.sourceLocator?.exactMatchesInSource ?? 0) > 1, locatorIsLeadOnly: row.sourceLocator?.contiguousInSource !== true },
            requiredOwnerAuthorization: frozen ? [row.file.endsWith('.md') ? 'FROZEN_MARKDOWN_OVERRIDE_REVIEW' : 'FROZEN_NON_MARKDOWN_ADDENDUM_OR_POLICY_EXCEPTION', 'RIGHTS_AND_SCOPE_DECISION'] : ['RIGHTS_AND_SCOPE_DECISION'],
            requiredHumanReview: ['SOURCE_OFFSETS_AND_EDITION', 'REPLACEMENT_SCOPE_AND_EXCEPTIONS', 'RIGHTS'],
            frozen: { inProtectedScope: frozen, manifestHash: ctx.manifest.files[row.file] ?? null, overrideDeclared: Object.hasOwn(ctx.config.frozenOverrides ?? {}, row.file), overrideAuthorizedByPlanner: false },
            expectedValidatorImpact: { frozenHistory: frozen ? 'REQUIRES_SEPARATE_OWNER_AUTHORIZATION' : 'not_in_protected_scope', evidenceSchema: row.file.endsWith('.json') ? 'TYPED_REFERENCE_VERSION_REQUIRED' : 'MANUAL_REVIEW', historicalHashReferences: row.dependents.length ? 'PRESERVE_OLD_HASH_AND_RECONSTRUCTION' : 'no_inventory_dependents', literalDiagnosticsComplete: false },
            expectedProjectionImpact: projectionInput ? 'FROZEN_INPUT_HASH_AND_CONTENT_DIGEST_CHANGE; OVERRIDE_TRUST_NOT_SUPPORTED' : 'not_a_declared_projection_input',
            readiness: projectionInput ? 'PROJECTION_TRUST_BLOCKED' : blockers[0], blockers,
            transformationAuthorized: false, sourceVerified: false, publicReleaseAuthorized: false
        };
    }).sort((a, b) => a.quotationId < b.quotationId ? -1 : 1);
    const count = field => Object.fromEntries(sort(rows.map(r => r[field])).map(k => [k, rows.filter(r => r[field] === k).length]));
    return {
        formatVersion: 'b3.citation-remediation-plan/1', mode: 'dry_run', contentIncluded: false,
        inputs: { inventory: inventoryPath, inventorySha256Lf: lfDigest(bytes), trust: 'working_tree_diagnostics_only', configSha256Lf: lfDigest(ctx.reader.bytes(RESEARCH_CI_CONFIG, 'scripts/research')) },
        summary: { inventoryOccurrences: inventory.occurrences.length, selectedOccurrences: rows.length, files: new Set(rows.map(r => r.file)).size,
            projectionInputFiles: new Set(rows.filter(r => r.expectedProjectionImpact !== 'not_a_declared_projection_input').map(r => r.file)).size,
            earlierDependentRows: new Set(rows.flatMap(r => r.dependents)).size, readyForProposal: 0, byReadiness: count('readiness'), byStrategy: count('proposedStrategy') },
        rows
    };
}
