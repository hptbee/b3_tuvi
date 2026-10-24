#!/usr/bin/env node
// Local presentation only. No decision, source, release or production file is writable here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readInputs, PATHS } from '../../backend/scripts/buildStarRelease.mjs';
import { CONTENT_VERSION, STAR_IDS, buildPublicContent, canonicalJson, contentDigestOf } from '../../backend/src/knowledge/stars/starContent.js';
import { GATES, evaluateStarRelease, parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUTPUT_DIRECTORY = '.b3/star-review';
export const LABEL = 'INTERNAL REVIEW MATERIAL — NOT PUBLICLY RELEASED.';
const AUXILIARY = Object.freeze({ artifact: PATHS.artifact, sources: 'docs/knowledge/sources.json', provenance: 'docs/knowledge/provenance-contract.json' });
const missing = 'NOT RECORDED / UNAVAILABLE — requires human verification; no inference made.';
const list = (value) => Array.isArray(value) ? value : [];
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const read = (root, relative) => {
    try { return fs.readFileSync(path.join(root, relative), 'utf8').replace(/\r\n/g, '\n'); }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
};

/** Explicit root; intentionally ignores STAR_RELEASE_ROOT and accepts no output-path environment variable. */
export function readReviewInputs(root = REPO_ROOT) {
    const inputs = { ...readInputs(root), ...Object.fromEntries(Object.entries(AUXILIARY).map(([key, relative]) => [key, read(root, relative)])) };
    const library = parse(inputs.packet);
    inputs.sourceAvailability = {};
    for (const [key, definition] of Object.entries(library?.sourceFiles ?? {})) {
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
function sourceKeys(value, keys = new Set()) {
    if (Array.isArray(value)) for (const item of value) sourceKeys(item, keys);
    else if (object(value)) {
        if (typeof value.source === 'string') keys.add(value.source);
        for (const item of Object.values(value)) sourceKeys(item, keys);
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

function artifactStatus(artifact, starId) {
    if (!object(artifact) || artifact.schema !== 'b3.star-release/1') return 'UNKNOWN (artifact missing or malformed)';
    const matches = list(artifact.stars).filter((star) => star?.starId === starId);
    if (matches.length !== 1 || !['withheld', 'released'].includes(matches[0].publication)) return 'UNKNOWN (artifact entry missing, duplicate or malformed)';
    // This is the committed artifact field, not a new claim that the live service has published it.
    return matches[0].publication.toUpperCase();
}

function renderPacket(record, context) {
    const { library, registry, provenance, artifact, ledger, result, sourceAvailability } = context;
    let digest = null;
    let rederived = false;
    try {
        digest = contentDigestOf(record.publicContent);
        rederived = canonicalJson(buildPublicContent(record)) === canonicalJson(record.publicContent);
    } catch { /* explicitly displayed as invalid below */ }
    const entries = list(ledger?.entries).filter((entry) => entry?.starId === record.starId);
    const entry = entries.length === 1 ? entries[0] : null;
    const lines = [
        `# Star review: ${record.starId}\n\n**${LABEL}**\n`,
        'This packet presents existing evidence for authorized human review. It grants no authority and never approves, rebuilds or publishes anything. Local files must not be served or committed.\n',
        '[Review index](index.md)\n',
        '## A. Identity and digest\n',
        json({ starId: record.starId, nameVi: record.nameVi, recordId: record.recordId, contentVersion: CONTENT_VERSION,
            editorialVersion: record.editorialVersion, contentDigest: record.contentDigest, recomputedContentDigest: digest,
            digestMatches: digest !== null && digest === record.contentDigest, publicContentMatchesDerivation: rederived,
            sourceRevision: record.sourceRevision, committedArtifactPublication: artifactStatus(artifact, record.starId),
            evaluatedReleaseEligibility: result.eligible ? 'ELIGIBLE' : 'WITHHELD' }),
        'The committed artifact field, research status and evaluated eligibility are separate observations. This tool does not attest the live HTTP deployment or write an artifact.\n',
        '## B. Complete Vietnamese proposed content\n',
        textSection('Proposed public paragraphs (exact publicContent order; qualifications included)', record.publicContent?.paragraphs),
        '### Proposed structured facts\n\nNot approved by this workbench; inspect the human gates below.\n', json(record.publicContent?.facts),
        textSection('Traditional favorable themes (original labels)', list(record.themes).filter((theme) => theme.polarity === 'favourable').map((theme) => theme.labelVi)),
        textSection('Traditional unfavorable / cautionary themes (original labels)', list(record.themes).filter((theme) => ['unfavourable', 'cautionary'].includes(theme.polarity)).map((theme) => theme.labelVi)),
        '### All themes, polarity, confidence and precise evidence\n', json(record.themes),
        '### Disputed readings and explanations (including withdrawn / conditional notes)\n', json(record.disputedReadings),
        textSection('Limitations and qualifications (original wording)', record.limitationsVi),
        '## C. Evidence and verification\n',
        'The following definitions and locators are copied from existing records. The workbench does not authenticate editions, re-read source images or promote agreement to independent corroboration. Missing metadata is explicitly unavailable.\n',
        sourceSection(record, library, registry, sourceAvailability),
        '### Structured attributes, source readings, alternatives and existing locators\n', json(record.attributes),
        '### Exclusions, preconditions and source corrections\n', json({ excludedScopes: record.excludedScopes, sourceCorrections: record.sourceCorrections }),
        '### Record verification gaps\n', list(record.gaps).length ? json(record.gaps) : `${missing}\n`,
        '### Library verification policy and human image checks\n', json({ producedBy: library.sourceVerification?.producedBy,
            confidencePolicy: library.sourceVerification?.confidencePolicy, globalFindings: library.sourceVerification?.globalFindings,
            v1LocatorAudit: library.sourceVerification?.v1LocatorAudit }),
        '### Current provenance contract (status definitions, not publication permission)\n', provenance ? json(provenance) : `${missing}\n`,
        '## D. Editorial review questions — human judgment required\n',
        '- [ ] Is the Vietnamese faithful to the cited source and its precise locator?\n- [ ] Were strong classical judgments preserved?\n- [ ] Were unfavorable statements incorrectly softened?\n- [ ] Are preconditions and exclusions preserved?\n- [ ] Are source disagreements represented accurately?\n',
        'These are unanswered reviewer questions, never automatic approvals.\n',
        '### Existing editorial method, disputes, changes and second-review status\n', json(record.editorial),
        '## E. Rights review — human clearance required\n',
        'The editorial method and author declarations above describe existing provenance; they do not establish originality or copyright clearance. Source-derived facts and original wording must be assessed separately. Current registry copyright notes are shown for each source in section C; missing notes or editions mean restrictions are not recorded, not unrestricted. No copyright conclusion is inferred from age, availability, hashes or test success.\n',
        '- [ ] Confirm original versus copied or closely paraphrased wording against each source.\n- [ ] Identify applicable transcription, image, edition and reuse restrictions.\n- [ ] Resolve absent rights metadata and unresolved copyright concerns with the authorized rights reviewer.\n',
        '## F. Release readiness — canonical gate evaluation\n',
        `Explicit evaluated release eligibility: **${result.eligible ? 'ELIGIBLE' : 'WITHHELD'}**. No publication operation is performed.\n`,
        '### Four existing human gates\n'
    ];
    for (const gate of GATES) {
        const decisions = list(entry?.gates?.[gate]);
        lines.push(`#### ${gate}\n`, json({ recordedDecisionCount: decisions.length,
            latestRecordedDecision: decisions.at(-1) ?? null, recordedValidApproval: result.gates[gate].passed,
            canonicalEvaluation: result.gates[gate] }), 'Recorded decisions (history preserved):\n', decisions.length ? json(decisions) : 'NO RECORDED DECISION. Human review remains incomplete.\n');
    }
    lines.push('### Current blocker reasons\n', json(result.reasons),
        '### Existing ledger identity and research status\n', json({ ledgerIdentity: entry ? { recordId: entry.recordId, contentDigest: entry.contentDigest,
            sourceRevision: entry.sourceRevision, editorialVersion: entry.editorialVersion } : null, researchStatus: record.status }),
        'Canonical evaluator results include malformed metadata, reviewer authorization, timestamps, digest binding and separation of duties. A gate passing alone does not make the record eligible. Tests, generated packets and AI review do not grant approval.\n',
        'Policy and manual human procedure: `docs/tuvi/STAR_KNOWLEDGE_V2.md`, sections 5–7, in the repository. The workbench has no decision-writing command.\n');
    return `${lines.join('\n').trimEnd()}\n`;
}

/** Pure presentation of raw canonical input texts; no reads, writes, mutation or independent approval rules. */
export function buildReviewPackets(inputs, { now = Date.now() } = {}) {
    if (!Number.isFinite(now)) throw new Error('Invalid evaluation time');
    const library = parse(inputs.packet);
    if (!object(library) || !Array.isArray(library.records) || library.records.length !== STAR_IDS.length
        || new Set(library.records.map((record) => record?.starId)).size !== STAR_IDS.length
        || !STAR_IDS.every((id) => library.records.some((record) => record?.starId === id))) throw new Error('Expected exactly 14 canonical star records');
    const evaluation = evaluateStarRelease({ packet: inputs.packet, ledger: inputs.ledger, reviewers: inputs.reviewers, now });
    const context = { library, registry: parse(inputs.sources), provenance: parse(inputs.provenance), artifact: parse(inputs.artifact), ledger: parse(inputs.ledger), sourceAvailability: inputs.sourceAvailability };
    const packets = new Map();
    const rows = [];
    for (const starId of STAR_IDS) {
        const record = library.records.find((item) => item.starId === starId);
        const result = evaluation.records.find((item) => item.starId === starId);
        packets.set(`${starId}.md`, renderPacket(record, { ...context, result }));
        rows.push(`- [${starId}](${starId}.md) — artifact: ${artifactStatus(context.artifact, starId)}; eligibility: ${result.eligible ? 'ELIGIBLE' : 'WITHHELD'}; valid gates: ${GATES.filter((gate) => result.gates[gate].passed).length}/4; digest: ${typeof record.contentDigest === 'string' && /^[a-f0-9]{64}$/.test(record.contentDigest) ? record.contentDigest : 'INVALID'}.`);
    }
    packets.set('index.md', `# Star Knowledge V2 human review index\n\n**${LABEL}**\n\nAll ${STAR_IDS.length} canonical stars. Local review only: no auto-approval, publication, HTTP server or release artifact writes. Artifact publication is distinct from evaluated eligibility.\n\n${rows.join('\n')}\n\n## Human review workflow\n\n1. Select a star above and read every Vietnamese paragraph, fact, theme, dispute and qualification.\n2. Check source definitions, original locators, duplicate witness families, current registry status and human-verification gaps.\n3. Assess editorial fidelity and rights independently; absence of a restriction is not clearance.\n4. Review the exact content digest and all four existing gate decisions. Missing or invalid decisions remain blockers.\n5. Follow sections 5–7 of docs/tuvi/STAR_KNOWLEDGE_V2.md in a human-reviewed repository change. This tool cannot record a decision or publish.\n\nFile-level canonical evaluator blockers:\n\n${json(evaluation.fileReasons)}\nDo not commit or serve this directory. Tests and generated packets are not authorization.\n`);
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
    for (const [filename, content] of packets) {
        if (!(filename === 'index.md' || STAR_IDS.some((id) => filename === `${id}.md`)) || typeof content !== 'string') throw new Error('Invalid review output entry');
        const stat = statIfPresent(path.join(directory, filename));
        if (stat && (stat.isSymbolicLink() || !stat.isFile() || stat.nlink !== 1)) throw new Error('Refusing unsafe review output file');
    }
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    // Exclusive creation avoids following a file symlink created after preflight. Existing regular files are
    // unlinked first (unlink never follows a symlink); flags wx then prevent writing through a replacement.
    for (const [filename, content] of packets) {
        const target = path.join(directory, filename);
        if (statIfPresent(target)) fs.unlinkSync(target);
        fs.writeFileSync(target, content, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    }
    return [...packets.keys()];
}

export function runCli(args, { root = REPO_ROOT, now = Date.now() } = {}) {
    const all = args.length === 1 && args[0] === '--all';
    const one = args.length === 2 && args[0] === '--star' && STAR_IDS.includes(args[1]);
    if (!all && !one) throw new Error('Usage: node scripts/review/generate-star-review.mjs --all | --star <canonical_star_id>');
    const packets = buildReviewPackets(readReviewInputs(root), { now });
    if (all) return writeReviewPackets(root, packets);
    const filename = `${args[1]}.md`;
    const single = packets.get(filename).replace('[Review index](index.md)', 'For a navigable review index, run `node scripts/review/generate-star-review.mjs --all` and open `.b3/star-review/index.md` locally.');
    return writeReviewPackets(root, new Map([[filename, single]]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const names = runCli(process.argv.slice(2));
        console.log(`Generated ${names.length} local review file(s) in ${OUTPUT_DIRECTORY}/. No decisions or publication state changed.`);
    } catch {
        // Errors deliberately omit source strings, filesystem paths and generated private content.
        console.error('Review generation failed. Use --all or --star <canonical_star_id>; inputs must be readable canonical records and the fixed output path must contain no links.');
        process.exitCode = 1;
    }
}
