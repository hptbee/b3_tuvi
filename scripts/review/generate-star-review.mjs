#!/usr/bin/env node
// Local presentation only. No decision, source, release or production file is writable here.
// Release follows policy V2 (docs/tuvi/RELEASE_GOVERNANCE_V2.md): the evaluated eligibility and the committed-artifact
// comparison use the canonical V2 build (deriveRelease); the four human gates are shown as legacy V1 history
// (LIBRARIES[...].legacyEvaluator), which the build no longer consults. For the V2 AI review bundle use
// scripts/release/prepare-ai-review.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readLibraryInputs, LIBRARIES, deriveRelease } from '../../backend/scripts/buildStarRelease.mjs';
import { RELEASE_POLICY, STAR_LIBRARY_V2_SCHEMA, STAR_RELEASE_SCHEMA, buildPublicContent, canonicalJson, contentDigestOf } from '../../backend/src/knowledge/stars/starContent.js';
import { GATES, parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';

import { SUPPORTING_LIBRARY_SCHEMA, buildSupportingPublicContent, SECTION_KEYS, SECTION_TITLES } from '../../backend/src/knowledge/stars/supportingStarContent.js';

// Only presentation differs here. Identity lists, file paths, versions and gate logic belong to the canonical builder.
export const REVIEW_LIBRARIES = Object.freeze({
    main: Object.freeze({ canonical: LIBRARIES.starLibraryV2, schema: STAR_LIBRARY_V2_SCHEMA, name: 'Main Stars V2', directory: '',
        deriveContent: buildPublicContent, guide: 'STAR_KNOWLEDGE_V2.md' }),
    supporting: Object.freeze({ canonical: LIBRARIES.supportingStarsV1, schema: SUPPORTING_LIBRARY_SCHEMA, name: 'Supporting Stars V1', directory: 'supporting/',
        deriveContent: buildSupportingPublicContent, guide: 'SUPPORTING_STAR_KNOWLEDGE_V1.md' })
});
function configuration(library) {
    if (!Object.hasOwn(REVIEW_LIBRARIES, library)) throw new Error('Unknown review library');
    return REVIEW_LIBRARIES[library];
}

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUTPUT_DIRECTORY = '.b3/star-review';
export const LABEL = 'INTERNAL REVIEW MATERIAL — NOT PUBLICLY RELEASED.';
const AUXILIARY = Object.freeze({ sources: 'docs/knowledge/sources.json', provenance: 'docs/knowledge/provenance-contract.json' });
const missing = 'NOT RECORDED / UNAVAILABLE — requires human verification; no inference made.';
const list = (value) => Array.isArray(value) ? value : [];
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const read = (root, relative) => {
    try { return fs.readFileSync(path.join(root, relative), 'utf8').replace(/\r\n/g, '\n'); }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
};

/** Explicit root; intentionally ignores STAR_RELEASE_ROOT and accepts no output-path environment variable. */
export function readReviewInputs(root = REPO_ROOT, library = 'main') {
    const config = configuration(library);
    const inputs = { ...readLibraryInputs(config.canonical, root), artifact: read(root, config.canonical.paths.artifact), ...Object.fromEntries(Object.entries(AUXILIARY).map(([key, relative]) => [key, read(root, relative)])) };
    const packet = parse(inputs.packet);
    inputs.sourceAvailability = {};
    for (const [key, definition] of Object.entries(packet?.sourceFiles ?? {})) {
        const relative = definition?.path;
        const resolved = typeof relative === 'string' ? path.resolve(root, relative) : null;
        const inside = resolved && path.relative(path.resolve(root), resolved);
        if (!relative || path.isAbsolute(relative) || !inside || inside.startsWith(`..${path.sep}`) || inside === '..') {
            inputs.sourceAvailability[key] = 'UNAVAILABLE: missing or unsafe source path';
            continue;
        }
        try {
            const stat = fs.lstatSync(resolved);
            inputs.sourceAvailability[key] = stat.isFile() && !stat.isSymbolicLink() ? 'LOCAL FILE EXISTS (not re-verified by this workbench)' : 'UNAVAILABLE: not a regular source file';
        } catch (error) {
            if (error.code !== 'ENOENT') throw error;
            inputs.sourceAvailability[key] = 'UNAVAILABLE: cited local source file is missing';
        }
    }
    return inputs;
}

function parse(text) {
    try { return parseStrictJson(text); } catch { return null; }
}

// Fenced text retains editorial words verbatim and prevents source strings becoming Markdown links/HTML.
function block(value, language = '') {
    const text = typeof value === 'string' ? value : JSON.stringify(value ?? null, null, 2);
    const longest = Math.max(2, ...[...text.matchAll(/`+/g)].map((match) => match[0].length));
    const fence = '`'.repeat(longest + 1);
    return `${fence}${language}\n${text}\n${fence}\n`;
}
const json = (value) => block(value, 'json');
const textSection = (title, values) => `### ${title}\n\n${list(values).length ? values.map((value) => block(value)).join('\n') : `${missing}\n`}`;
function sourceKeys(value, keys = new Set(), status = value?.status) {
    if (Array.isArray(value)) for (const item of value) sourceKeys(item, keys, status);
    else if (object(value)) {
        // Record status.source is a disposition, not a witness ID; unresolved citations elsewhere remain visible.
        if (value !== status && typeof value.source === 'string') keys.add(value.source);
        for (const item of Object.values(value)) sourceKeys(item, keys, status);
    }
    return keys;
}

function sourceSection(record, library, registry, availability) {
    const sections = [];
    const keys = [...sourceKeys(record)].sort();
    for (const key of keys) {
        const definition = library.sourceFiles?.[key];
        sections.push(`### Witness\n\n${block(key)}\nPacket source definition (including family, independence and any verification caveat):\n\n${definition ? json(definition) : missing}\n`);
        sections.push(`Local source availability:\n\n${block(availability?.[key] ?? 'NOT CHECKED: no local file observation supplied')}\n`);
        const source = list(registry?.sources).find((item) => item.sourceId === definition?.sourceId);
        sections.push(`Current source registry entry (bibliographic status and rights notes are not a release grant):\n\n${source ? json(source) : missing}\n`);
        const edition = list(registry?.editions).find((item) => definition?.editionId && item.editionId === definition.editionId);
        sections.push(`Current edition record:\n\n${edition ? json(edition) : missing}\n`);
        if (definition?.independence) {
            sections.push(`Recorded independence definition:\n\n${block(library.sourceVerification?.independenceLevels?.[definition.independence] ?? missing)}\n`);
        }
        // External witness metadata may carry verification/committed-excerpt limitations absent from sourceFiles.
        const external = library.sourceVerification?.externalWitnesses?.[key];
        if (external) sections.push(`External witness metadata:\n\n${json(external)}\n`);
    }
    return sections.length ? sections.join('\n') : missing;
}

function artifactStatus(artifact, starId, config, consistent, record = null) {
    if (!object(artifact) || artifact.schema !== STAR_RELEASE_SCHEMA || artifact.libraryId !== config.canonical.libraryId
        || artifact.contentVersion !== config.canonical.contentVersion) return 'UNKNOWN (artifact missing or malformed)';
    const matches = list(artifact.stars).filter((star) => star?.starId === starId);
    if (matches.length !== 1 || !['withheld', 'released'].includes(matches[0].publication)) return 'UNKNOWN (artifact entry missing, duplicate or malformed)';
    // This is the committed artifact field, not a new claim that the live service has published it.
    // A star is served from at most one record: a record is RELEASED only when the artifact carries its digest.
    const served = matches[0].publication === 'released' && (record === null || matches[0].contentDigest === record.contentDigest);
    const state = served ? 'RELEASED' : 'WITHHELD';
    return consistent ? state : `${state} (INVALID / CONFLICT with canonical inputs)`;
}

function renderPacket(record, context) {
    const { library, registry, provenance, artifact, ledger, result, legacy, sourceAvailability, config, artifactConsistent } = context;
    let digest = null;
    let rederived = false;
    try {
        digest = contentDigestOf(record.publicContent);
        rederived = canonicalJson(config.deriveContent(record)) === canonicalJson(record.publicContent);
    } catch { /* explicitly displayed as invalid below */ }
    const entries = list(ledger?.entries).filter((entry) => entry?.starId === record.starId && entry?.recordId === record.recordId);
    const entry = entries.length === 1 ? entries[0] : null;
    const lines = [
        `# Star review: ${record.starId}\n\n**${LABEL}**\n`,
        'This packet presents existing evidence for authorized human review. It grants no authority and never approves, rebuilds or publishes anything. Local files must not be served or committed.\n',
        '[Review index](index.md)\n',
        '## A. Identity and digest\n',
        json({ libraryId: config.canonical.libraryId, starId: record.starId, nameVi: record.nameVi, recordId: record.recordId, contentVersion: config.canonical.contentVersion,
            editorialVersion: record.editorialVersion, contentDigest: record.contentDigest, recomputedContentDigest: digest,
            digestMatches: digest !== null && digest === record.contentDigest, publicContentMatchesDerivation: rederived,
            sourceRevision: record.sourceRevision, committedArtifactPublication: artifactStatus(artifact, record.starId, config, artifactConsistent, record),
            evaluatedReleaseEligibility: result.eligible ? 'ELIGIBLE' : 'WITHHELD',
            artifactConsistentWithCanonicalInputs: artifactConsistent,
            publicationReadiness: result.eligible && artifactConsistent ? 'ELIGIBLE — no publication performed' : 'WITHHELD' }),
        'The committed artifact field, research status and evaluated eligibility are separate observations. This tool does not attest the live HTTP deployment or write an artifact.\n',
        '## B. Complete Vietnamese proposed content\n',
        ...(config.directory ? supportingContent(record) : [textSection('Proposed public paragraphs (exact publicContent order; qualifications included)', record.publicContent?.paragraphs)]),
        '### Proposed structured facts\n\nNot approved by this workbench; inspect the human gates below.\n', json(record.publicContent?.facts),
        textSection('Traditional favorable themes (original labels)', list(record.themes).filter((theme) => theme.polarity === 'favourable').map((theme) => theme.labelVi)),
        textSection('Traditional unfavorable / cautionary themes (original labels)', list(record.themes).filter((theme) => ['unfavourable', 'cautionary'].includes(theme.polarity)).map((theme) => theme.labelVi)),
        '### All themes, polarity, confidence and precise evidence\n', json(record.themes),
        '### Disputed readings and explanations (including withdrawn / conditional notes)\n', json(record.disputedReadings),
        ...(config.directory ? [] : [textSection('Limitations and qualifications (original wording)', record.limitationsVi)]),
        '## C. Evidence and verification\n',
        'The following definitions and locators are copied from existing records. The workbench does not authenticate editions, re-read source images or promote agreement to independent corroboration. Missing metadata is explicitly unavailable.\n',
        sourceSection(record, library, registry, sourceAvailability),
        '### Library witness catalog (includes uncited witnesses, not independent corroboration)\n', json(library.sourceFiles),
        '### Structured attributes, source readings, alternatives and existing locators\n', json(record.attributes),
        '### Exclusions, preconditions and source corrections\n', json({ excludedScopes: record.excludedScopes, sourceCorrections: record.sourceCorrections }),
        ...(config.directory ? ['### Complete recorded supporting-star conditions and source families\n', json({ conditions: record.conditions, sourceFamilies: record.sourceFamilies })] : []),
        '### Record verification gaps\n', list(record.gaps).length ? json(record.gaps) : `${missing}\n`,
        '### Library verification policy and human image checks\n', json({ producedBy: library.sourceVerification?.producedBy,
            confidencePolicy: library.sourceVerification?.confidencePolicy, globalFindings: library.sourceVerification?.globalFindings,
            v1LocatorAudit: library.sourceVerification?.v1LocatorAudit,
            recordedPolicy: library.sourceVerification ?? missing }),
        '### Complete canonical research record (all original fields; no inferred attributes)\n', json(record),
        '### Current provenance contract (status definitions, not publication permission)\n', provenance ? json(provenance) : `${missing}\n`,
        '## D. Editorial review questions — human judgment required\n',
        '- [ ] Is the Vietnamese faithful to the cited source and its precise locator?\n- [ ] Were strong classical judgments preserved?\n- [ ] Were unfavorable statements incorrectly softened?\n- [ ] Are preconditions and exclusions preserved?\n- [ ] Are source disagreements represented accurately?\n- [ ] Are identity, aliases and traditional terminology accurate?\n- [ ] Are unverified attributes, sensitive claims and unsupported generalizations clearly qualified?\n- [ ] What editorial revisions remain necessary?\n',
        'These are unanswered reviewer questions, never automatic approvals.\n',
        '### Existing editorial method, disputes, changes and second-review status\n', json(record.editorial),
        '## E. Rights review — human clearance required\n',
        'The editorial method and author declarations above describe existing provenance; they do not establish originality or copyright clearance. Source-derived facts and original wording must be assessed separately. Current registry copyright notes are shown for each source in section C; missing notes or editions mean restrictions are not recorded, not unrestricted. No copyright conclusion is inferred from age, availability, hashes or test success. An open-source software license does not clear underlying books, transcriptions or images; adaptation originality and attribution require human examination.\n',
        '- [ ] Confirm original versus copied or closely paraphrased wording against each source.\n- [ ] Identify applicable transcription, image, edition and reuse restrictions.\n- [ ] Resolve absent rights metadata and unresolved copyright concerns with the authorized rights reviewer.\n',
        '## F. Release readiness — canonical gate evaluation\n',
        `Explicit evaluated release eligibility: **${result.eligible ? 'ELIGIBLE' : 'WITHHELD'}**. No publication operation is performed.\n`,
        `Committed artifact consistency: **${artifactConsistent ? 'MATCHES CANONICAL INPUTS' : 'INVALID / UNAVAILABLE / CONFLICT — never use as publication authority'}**.\n`,
        `### Release policy V2 evaluation (${RELEASE_POLICY})\n`, json({ reasons: result.reasons, checks: result.checks, provenance: result.provenance }),
        '### Four legacy human gates (policy V1 history; no longer consulted by the build)\n'
    ];
    for (const gate of GATES) {
        const decisions = list(entry?.gates?.[gate]);
        lines.push(`#### ${gate}\n`, json({ recordedDecisionCount: decisions.length,
            latestRecordedDecision: decisions.at(-1) ?? null, recordedValidApproval: legacy.gates[gate].passed,
            canonicalEvaluation: legacy.gates[gate] }), 'Recorded decisions (history preserved):\n', decisions.length ? json(decisions) : 'NO RECORDED DECISION. Human review remains incomplete.\n');
    }
    lines.push('### Current blocker reasons\n', json(result.reasons), '### Legacy V1 gate reasons (history)\n', json(legacy.reasons),
        '### Existing ledger identity and research status\n', json({ ledgerIdentity: entry ? { recordId: entry.recordId, contentDigest: entry.contentDigest,
            sourceRevision: entry.sourceRevision, editorialVersion: entry.editorialVersion } : null, researchStatus: record.status }),
        'Eligibility is the release policy V2 evaluation (integrity, regression validation, AI editorial verification bound to the digest, owner-recorded statuses). The legacy V1 gates above are history and no longer consulted. Tests and generated packets grant nothing.\n',
        'Policy: docs/tuvi/RELEASE_GOVERNANCE_V2.md. The AI review bundle and recording tools are scripts/release/prepare-ai-review.mjs and scripts/release/record-ai-review.mjs. The workbench has no decision-writing command.\n');
    return `${lines.join('\n').trimEnd()}\n`;
}

function supportingContent(record) {
    return [
        ...SECTION_KEYS.map(key => textSection(SECTION_TITLES[key], list(record.publicContent?.sections).find(section => section?.key === key)?.paragraphs)),
        '### Complete recorded public content (including section structure)\n', json(record.publicContent),
        '### Classification and aliases with original evidence and qualifications\n', json({ classification: record.classification, aliases: record.aliases })
    ];
}

function buildLibrary(inputs, { now, library }) {
    if (!Number.isFinite(now)) throw new Error('Invalid evaluation time');
    const config = configuration(library);
    const ids = config.canonical.starIds;
    const packet = parse(inputs.packet);
    // One review packet per record: each star's primary record (`<starId>.md`), then any declared secondary record
    // present in the packet (`<starId>.<scope>.md`, OD-SUP-TQ-01).
    const evaluator = config.canonical.evaluator;
    const keyOf = record => evaluator.recordKeyOf(record);
    const primary = Array.isArray(packet?.records) ? packet.records.filter(record => keyOf(record) === record?.starId) : [];
    const secondary = Array.isArray(packet?.records) ? packet.records.filter(record => keyOf(record) !== record?.starId) : [];
    const keys = [...ids, ...(evaluator.recordKeys ?? ids).filter(key => !ids.includes(key) && secondary.some(record => keyOf(record) === key))];
    if (!object(packet) || packet.schema !== config.schema || packet.libraryId !== config.canonical.libraryId
        || !Array.isArray(packet.records) || packet.records.length !== keys.length || primary.length !== ids.length
        || new Set(primary.map(record => record?.starId)).size !== ids.length
        || !ids.every(id => primary.some(record => record?.starId === id))) throw new Error('Invalid canonical library packet');
    // The existing canonical builder evaluates the correct library profile and derives its expected artifact.
    // Comparing artifacts is an integrity observation, not another approval policy.
    const derived = deriveRelease(config.canonical, inputs, { now });
    // The legacy V1 ledger is history: it is compared with the RAW frozen packet, from which a revised record drifts.
    const legacy = config.canonical.legacyEvaluator.evaluate({ packet: inputs.rawPacket ?? inputs.packet, ledger: inputs.ledger, reviewers: inputs.reviewers, now });
    const artifact = parse(inputs.artifact);
    const artifactConsistent = object(artifact) && canonicalJson(artifact) === canonicalJson(derived.artifact);
    const context = { library: packet, registry: parse(inputs.sources), provenance: parse(inputs.provenance), artifact,
        ledger: parse(inputs.ledger), sourceAvailability: inputs.sourceAvailability, config, artifactConsistent };
    const packets = new Map();
    const rows = [];
    for (const key of keys) {
        const record = packet.records.find(item => keyOf(item) === key);
        const starId = record.starId;
        const result = derived.evaluation.records.find(item => (item.recordKey ?? item.starId) === key);
        // The legacy V1 human ledger is per star and covers primary records only.
        const legacyResult = key === starId ? legacy.records.find(item => item.starId === starId) : { reasons: ['NOT_IN_LEGACY_LEDGER'], gates: Object.fromEntries(GATES.map(gate => [gate, { passed: false, reason: 'NOT_IN_LEGACY_LEDGER' }])) };
        const filename = `${config.directory}${key}.md`;
        packets.set(filename, renderPacket(record, { ...context, result, legacy: legacyResult }));
        rows.push({ starId: key, name: record.nameVi, filename, artifact: artifactStatus(artifact, starId, config, artifactConsistent, record),
            digest: typeof record.contentDigest === 'string' && /^[a-f0-9]{64}$/.test(record.contentDigest) ? record.contentDigest : 'INVALID',
            eligibility: result.eligible ? 'ELIGIBLE' : 'WITHHELD', validGates: GATES.filter(gate => legacyResult.gates[gate].passed).length,
            artifactConsistent });
    }
    const indexRows = rows.map(row => indexRow(row, config, true)).join('\n');
    packets.set(`${config.directory}index.md`, `# ${config.name} human review index\n\n**${LABEL}**\n\nAll ${ids.length} canonical stars. Local review only: no auto-approval, publication, HTTP server or release artifact writes. Artifact publication is distinct from evaluated eligibility.\n\n${indexRows}\n\n${workflow(config)}\nFile-level canonical evaluator blockers:\n\n${json(derived.evaluation.fileReasons)}\nDo not commit or serve this directory. Tests and generated packets are not authorization.\n`);
    return { packets, rows, config };
}

function indexRow(row, config, relative = false) {
    const target = relative ? `${row.starId}.md` : row.filename;
    return `- [${row.starId}](${target}) — library: ${config.canonical.libraryId}; artifact: ${row.artifact}; eligibility: ${row.eligibility}; valid legacy gates: ${row.validGates}/4; digest: ${row.digest}; artifact consistency: ${row.artifactConsistent ? 'MATCH' : 'INVALID / UNAVAILABLE / CONFLICT'}.\n\n${block(row.name ?? missing)}`;
}
function workflow(config) {
    return `## Review workflow (release policy V2)\n\n1. Select a star above and read every Vietnamese section, fact, theme, dispute and qualification.\n2. Check source definitions, original locators, related witness families and verification gaps.\n3. Assess editorial fidelity independently; rights and source authentication are separate statuses that only the owner records, and absence of a restriction is not clearance.\n4. Review the exact content digest and the V2 evaluation. The four legacy V1 gates are shown as history only.\n5. Release follows docs/tuvi/RELEASE_GOVERNANCE_V2.md (AI editorial verification recorded with scripts/release/record-ai-review.mjs in a reviewed pull request; library contract docs/tuvi/${config.guide}). This tool cannot record a decision or publish.\n`;
}

/** Pure per-library presentation; defaults preserve the legacy main-star API and output paths. */
export function buildReviewPackets(inputs, { now = Date.now(), library = 'main' } = {}) {
    return buildLibrary(inputs, { now, library }).packets;
}

/** Build both libraries completely before any write; a failure in either leaves output untouched. */
export function buildUnifiedReviewPackets(inputs, { now = Date.now() } = {}) {
    const main = buildLibrary(inputs.main, { now, library: 'main' });
    const supporting = buildLibrary(inputs.supporting, { now, library: 'supporting' });
    const packets = new Map([...main.packets, ...supporting.packets]);
    const groups = [main, supporting].map(({ config, rows }) => `## ${config.name} — ${rows.length} records\n\n${rows.map(row => indexRow(row, config)).join('\n')}`);
    packets.set('index.md', `# Unified Star Knowledge human review index\n\n**${LABEL}**\n\nAll 26 canonical stars, grouped by library. Artifact states, canonical eligibility and actual deployment are distinct. No publication or approval operation.\n\n${groups.join('\n')}\n${workflow(main.config)}\nSupporting-library procedure: docs/tuvi/${supporting.config.guide}.\n`);
    return packets;
}

function statIfPresent(target) {
    try { return fs.lstatSync(target); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
function checkDirectory(target) {
    const stat = statIfPresent(target);
    if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) throw new Error('Refusing unsafe review output directory');
}
function checkAncestors(target) {
    let current = path.resolve(target);
    for (;;) {
        checkDirectory(current);
        const parent = path.dirname(current);
        if (parent === current) break;
        current = parent;
    }
}

/** All output entries and ancestors are preflighted before creating any directory or writing any packet. */
export function writeReviewPackets(root, packets) {
    const directory = path.join(path.resolve(root), OUTPUT_DIRECTORY);
    checkAncestors(directory);
    const allowed = new Set(['index.md', ...Object.values(REVIEW_LIBRARIES).flatMap(config =>
        [`${config.directory}index.md`, ...(config.canonical.evaluator.recordKeys ?? config.canonical.starIds).map(id => `${config.directory}${id}.md`)])]);
    for (const [filename, content] of packets) {
        if (!allowed.has(filename) || typeof content !== 'string') throw new Error('Invalid review output entry');
        const target = path.join(directory, filename);
        checkAncestors(path.dirname(target));
        const stat = statIfPresent(target);
        if (stat && (stat.isSymbolicLink() || !stat.isFile() || stat.nlink !== 1)) throw new Error('Refusing unsafe review output file');
    }
    const indexes = [...packets.keys()].filter(name => path.posix.basename(name) === 'index.md');
    const entries = [...packets].sort(([a], [b]) => Number(indexes.includes(a)) - Number(indexes.includes(b))
        || Number(a === 'index.md') - Number(b === 'index.md'));
    for (const [filename] of entries) fs.mkdirSync(path.dirname(path.join(directory, filename)), { recursive: true, mode: 0o700 });
    // Preflight finishes before any modification. Invalidate selected indexes before refreshing packets;
    // install indexes last, with the unified root last of all, so I/O failure never leaves a new success index.
    for (const filename of indexes) if (statIfPresent(path.join(directory, filename))) fs.unlinkSync(path.join(directory, filename));
    try {
        for (const [filename, content] of entries) {
            const target = path.join(directory, filename);
            if (statIfPresent(target)) fs.unlinkSync(target);
            fs.writeFileSync(target, content, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
        }
    } catch (error) {
        for (const filename of indexes) if (statIfPresent(path.join(directory, filename))) fs.unlinkSync(path.join(directory, filename));
        throw error;
    }
    return [...packets.keys()];
}

function selection(args) {
    let library = 'main';
    let mode = null;
    let starId = null;
    const seen = new Set();
    for (let i = 0; i < args.length; i++) {
        const flag = args[i];
        if (!['--library', '--all', '--star'].includes(flag) || seen.has(flag)) throw new Error('Invalid arguments');
        seen.add(flag);
        if (flag === '--library') {
            library = args[++i];
            if (!['main', 'supporting', 'all'].includes(library)) throw new Error('Invalid library');
        } else {
            if (mode) throw new Error('Conflicting selection');
            mode = flag;
            if (flag === '--star') starId = args[++i];
        }
    }
    if (!mode || (library === 'all' && mode !== '--all')
        || (mode === '--star' && !configuration(library).canonical.starIds.includes(starId))) throw new Error('Invalid selection');
    return { library, mode, starId };
}

export function runCli(args, { root = REPO_ROOT, now = Date.now() } = {}) {
    const { library, mode, starId } = selection(args);
    if (library === 'all') return writeReviewPackets(root, buildUnifiedReviewPackets({
        main: readReviewInputs(root, 'main'), supporting: readReviewInputs(root, 'supporting')
    }, { now }));
    const config = configuration(library);
    const packets = buildReviewPackets(readReviewInputs(root, library), { now, library });
    if (mode === '--all') return writeReviewPackets(root, packets);
    const filename = `${config.directory}${starId}.md`;
    const command = library === 'main' ? '--all' : '--library supporting --all';
    const single = packets.get(filename).replace('[Review index](index.md)', `For a navigable review index, run \`node scripts/review/generate-star-review.mjs ${command}\` and open \`.b3/star-review/${config.directory}index.md\` locally.`);
    return writeReviewPackets(root, new Map([[filename, single]]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const names = runCli(process.argv.slice(2));
        console.log(`Generated ${names.length} local review file(s) in ${OUTPUT_DIRECTORY}/. No decisions or publication state changed.`);
    } catch {
        // Errors deliberately omit source strings, filesystem paths and generated private content.
        console.error('Review generation failed. Use [--library main|supporting|all] --all or --library main|supporting --star <canonical_star_id>; inputs must be readable canonical records and the fixed output path must contain no links.');
        process.exitCode = 1;
    }
}
