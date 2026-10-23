// Read-only integrity checks for the star-library-v2 research packet. Writes nothing.
// Run from any directory: node docs/knowledge/research/star-library-v2/validate-star-library-v2.mjs
// Structure, traceability, rights, public-content and release guards only. A pass is not source verification,
// expert review, rights clearance or permission to publish: release is decided per record by the human review
// ledger in docs/knowledge/releases/ (backend/src/knowledge/stars/starReleaseGates.js), never by this packet.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { evaluateRecordRelease } from '../../../../backend/src/knowledge/projection/releasePolicy.js';
import {
    NON_FLAGGING_NOTE_KINDS, STAR_IDS, STAR_LIBRARY_V2_SCHEMA, STAR_LIBRARY_V2_ID, buildPublicContent, canonicalJson, contentDigestOf, publicContentProblems, sha256Hex
} from '../../../../backend/src/knowledge/stars/starContent.js';
import {
    ATTRIBUTES, CONFIDENCE, DIPPERS, DISPUTE_STATES, EDITORIAL_METHOD, ELEMENTS, EXCLUDED_KINDS, EXPECTED_STATUS, PALACES, PARSES, POLARITY, rangeSha256
} from '../star-library-v1/validate-star-library.mjs';
import { LIBRARY_FILE, PACKET_DIR, REPO_ROOT, V1_EDITORIAL_VERSION, assembleLibrary, lfText, serializeLibrary, sourceRevisionOf } from './assemble-star-library.mjs';

export { PACKET_DIR, REPO_ROOT };
export const REQUIRED_FILES = ['README.md', LIBRARY_FILE, 'assemble-star-library.mjs', 'validate-star-library-v2.mjs'];
const FORBIDDEN = [
    /"(approved|verified|humanVerified|expertApproved|sourceVerified|rightsCleared|releaseAuthorized|publicRelease|personalized)"\s*:\s*true/,
    /"(SOURCE_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|HUMAN_VERIFIED|owner_released|human_reviewed)"/
];
// Governance lives in docs/knowledge/releases/, never inside the frozen packet.
const GOVERNANCE_KEY = /^(reviewerId|reviewedDigest|reviewedAt|decision|decisions|gates|approval|approvals|approvedBy|ledger|releaseState)$/;
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const HAN_ALLOWED = ['紫微斗數全書'];
const LEGACY = 'backend/src/data/meanings/legacy-stars.v1.json';
const SOURCES = 'docs/knowledge/sources.json';
const VERSION = /^[\w.:-]{1,80}$/;
// V1's method and Worker B's clean-room revision method; both mean the author never saw the source text.
export const EDITORIAL_METHODS = [EDITORIAL_METHOD, 'clean_room_from_structured_facts'];

const linesOf = (file) => lfText(file).replace(/\n$/, '').split('\n');
const words = (text) => text.toLocaleLowerCase('vi').normalize('NFC').match(/[\p{L}\p{N}]+/gu) || [];
const shingles = (text, n = 8) => { const w = words(text); const s = new Set(); for (let i = 0; i + n <= w.length; i += 1) s.add(w.slice(i, i + n).join(' ')); return s; };
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function legacyShingles(root) {
    const file = path.join(root, LEGACY);
    if (!fs.existsSync(file)) return null; // fail closed: the rights check cannot run
    const all = new Set();
    const visit = (v) => { if (typeof v === 'string') shingles(v).forEach((s) => all.add(s)); else if (v && typeof v === 'object') Object.values(v).forEach(visit); };
    visit(JSON.parse(fs.readFileSync(file, 'utf8')));
    return all;
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

function checkFiles(dir) {
    const p = [];
    for (const file of walk(dir)) {
        const f = path.relative(dir, file).split(path.sep).join('/');
        const buf = fs.readFileSync(file); const s = buf.toString('utf8');
        if (buf.includes(13)) p.push(`CR line ending: ${f}`);
        if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${f}`);
        if (!/\.(md|json|mjs)$/.test(f)) p.push(`unexpected file type: ${f}`);
        if (!f.endsWith('.mjs')) {
            for (const re of FORBIDDEN) if (re.test(s)) p.push(`forbidden claim in ${f}`);
            let h = s; for (const a of HAN_ALLOWED) h = h.split(a).join(' ');
            for (const m of h.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${f}`);
        }
    }
    return p;
}

function checkLocators(where, evidence, ctx, p) {
    if (!Array.isArray(evidence) || !evidence.length) return p.push(`${where}: no evidence`);
    for (const loc of evidence) {
        if (!ctx.sources[loc?.source]) { p.push(`${where}: unknown source ${loc?.source}`); continue; }
        const lines = ctx.cache.get(loc.source);
        if (!lines) continue;
        if (!Number.isInteger(loc.startLine) || !Number.isInteger(loc.endLine) || loc.startLine < 1 || loc.endLine < loc.startLine || loc.endLine > lines.length) {
            p.push(`${where}: line range out of bounds in ${loc.source}`); continue;
        }
        if (loc.endLine - loc.startLine > 20) p.push(`${where}: locator spans more than 21 lines`);
        if (loc.lfSha256 !== rangeSha256(lines, loc.startLine, loc.endLine)) p.push(`${where}: lfSha256 does not match ${loc.source} ${loc.startLine}-${loc.endLine}`);
    }
}

/** Vietnamese public text: Han runs of at most 4 characters, no 8-word overlap with the legacy seed or a cited source. */
function checkVietnamese(where, text, ctx, p) {
    if (typeof text !== 'string') return;
    for (const m of text.matchAll(HAN_RUN)) p.push(`${where}: Han run of ${m[0].length} characters in Vietnamese text`);
    if (text !== text.normalize('NFC')) p.push(`${where}: text must be NFC`);
    for (const s of shingles(text)) {
        if (ctx.legacy.has(s)) { p.push(`${where}: repeats legacy prose (8-word overlap)`); break; }
        if (ctx.sourceShingles.has(s)) { p.push(`${where}: repeats source text (8-word overlap)`); break; }
    }
}

function scanGovernanceKeys(value, where, p) {
    if (Array.isArray(value)) value.forEach((item, i) => scanGovernanceKeys(item, `${where}[${i}]`, p));
    else if (isObject(value)) {
        for (const [key, child] of Object.entries(value)) {
            if (GOVERNANCE_KEY.test(key)) p.push(`${where}: governance key ${key} does not belong in the packet`);
            scanGovernanceKeys(child, `${where}.${key}`, p);
        }
    }
}

export function checkRecord(r, ctx) {
    const p = [];
    const at = r?.recordId || r?.starId || '?';
    if (r?.recordId !== `${STAR_LIBRARY_V2_ID}.${r?.starId}`) p.push(`${at}: recordId must be ${STAR_LIBRARY_V2_ID}.<starId>`);
    if (r?.derivedFrom !== `star-library-v1.${r?.starId}`) p.push(`${at}: derivedFrom must be star-library-v1.<starId>`);
    if (typeof r?.nameVi !== 'string' || !r.nameVi.trim()) p.push(`${at}: missing nameVi`);
    if (typeof r?.nameHan !== 'string' || !/^[㐀-鿿豈-﫿]{2}$/.test(r.nameHan)) p.push(`${at}: nameHan must be two Han characters`);
    if (r?.entryScope !== 'star_general' || r?.contentKind !== 'general_educational' || r?.personalized !== false) p.push(`${at}: must be a general educational, non-personalized entry`);
    const a = isObject(r?.attributes) ? r.attributes : {};
    if (JSON.stringify(Object.keys(a).sort()) !== JSON.stringify([...ATTRIBUTES].sort())) p.push(`${at}: attributes must be exactly ${ATTRIBUTES.join(', ')}`);
    const el = a.element;
    if (!el || !Array.isArray(el.values) || !el.values.length || !el.values.every((v) => ELEMENTS.includes(v))) p.push(`${at}: element values invalid`);
    else if (el.legacyEngineElement !== null && el.legacyEngineElement !== undefined && el.agreesWithLegacy !== el.values.includes(el.legacyEngineElement)) p.push(`${at}: agreesWithLegacy inconsistent with values`);
    if (!DIPPERS.includes(a.dipper?.value)) p.push(`${at}: dipper value invalid`);
    if (a.transformation !== null && (typeof a.transformation?.termVi !== 'string' || !a.transformation.termVi.trim())) p.push(`${at}: transformation needs termVi or null`);
    if (a.governs !== null && (!Array.isArray(a.governs?.palaceIds) || !a.governs.palaceIds.every((id) => PALACES.includes(id)))) p.push(`${at}: governs palaceIds invalid`);
    for (const [key, attr] of Object.entries(a)) {
        if (attr === null) continue;
        if (!PARSES.includes(attr?.parse)) p.push(`${at}.${key}: parse must be unambiguous|ambiguous`);
        if (!CONFIDENCE.includes(attr?.confidence)) p.push(`${at}.${key}: confidence must be MEDIUM or LOW`);
        if (attr?.parse === 'ambiguous' && attr?.confidence !== 'LOW') p.push(`${at}.${key}: an ambiguous parse must have LOW confidence`);
        checkLocators(`${at}.${key}`, attr?.evidence, ctx, p);
    }
    checkVietnamese(`${at}.transformation.termVi`, a.transformation?.termVi, ctx, p);
    checkVietnamese(`${at}.governs.otherVi`, a.governs?.otherVi ?? undefined, ctx, p);

    const themes = Array.isArray(r?.themes) ? r.themes : [];
    if (themes.length < 3 || themes.length > 8) p.push(`${at}: needs 3-8 themes`);
    const keys = new Set();
    for (const t of themes) {
        if (!/^[a-z][a-z0-9_]{2,40}$/.test(t?.key || '') || keys.has(t.key)) p.push(`${at}: theme key invalid or duplicate: ${t?.key}`);
        keys.add(t?.key);
        if (typeof t?.labelVi !== 'string' || !t.labelVi.trim()) p.push(`${at}.${t?.key}: labelVi missing`);
        checkVietnamese(`${at}.${t?.key}.labelVi`, t?.labelVi, ctx, p);
        if (!POLARITY.includes(t?.polarity)) p.push(`${at}.${t?.key}: polarity invalid`);
        if (!CONFIDENCE.includes(t?.confidence)) p.push(`${at}.${t?.key}: confidence must be MEDIUM or LOW`);
        checkLocators(`${at}.${t?.key}`, t?.evidence, ctx, p);
    }

    const e = isObject(r?.editorial) ? r.editorial : {};
    if (typeof e.summaryVi !== 'string' || e.summaryVi.length < 200 || e.summaryVi.length > 1400) p.push(`${at}: summaryVi must be 200-1400 characters`);
    else if (e.wordingSha256 !== sha256Hex(e.summaryVi)) p.push(`${at}: wordingSha256 does not match summaryVi`);
    if (!Array.isArray(e.explainerVi) || !e.explainerVi.every((x) => typeof x === 'string' && x.trim())) p.push(`${at}: explainerVi must be an array of non-empty strings`);
    if (!EDITORIAL_METHODS.includes(e.method) || e.sourceTextVisibleToAuthor !== false) p.push(`${at}: editorial must be independent wording without source text visible`);
    if (!['pending', 'ai_reviewed'].includes(e.secondReview)) p.push(`${at}: secondReview must be pending or ai_reviewed`);
    if (!Array.isArray(r?.limitationsVi) || !r.limitationsVi.length || r.limitationsVi.some((x) => typeof x !== 'string' || !x.trim())) p.push(`${at}: limitationsVi required`);
    for (const [i, text] of [e.summaryVi, ...(Array.isArray(e.explainerVi) ? e.explainerVi : []), ...(Array.isArray(r?.limitationsVi) ? r.limitationsVi : [])].entries()) {
        checkVietnamese(`${at}.paragraph[${i}]`, text, ctx, p);
    }

    for (const d of Array.isArray(r?.disputedReadings) ? r.disputedReadings : []) {
        if (!Array.isArray(d?.affects) || !d.affects.every((k) => ATTRIBUTES.includes(k) || (/^theme:/.test(k) && keys.has(k.slice(6))))) {
            p.push(`${at}: disputed reading affects must be attribute keys or theme:<key of this record>`);
        }
        if (d?.editorialAffects !== undefined && (!Array.isArray(d.editorialAffects) || !d.editorialAffects.every((k) => /^theme:/.test(k) && keys.has(k.slice(6))))) {
            p.push(`${at}: editorialAffects must be theme:<key of this record>`);
        }
        if (!DISPUTE_STATES.includes(d?.state) || !Array.isArray(d?.alternatives) || d.alternatives.length < 2) p.push(`${at}: disputed reading needs a known state and two alternatives`);
        checkLocators(`${at}.dispute`, d?.evidence, ctx, p);
    }
    if (!Array.isArray(r?.disputedReadings)) p.push(`${at}: disputedReadings must be an array`);
    for (const d of Array.isArray(r?.disputedReadings) ? r.disputedReadings : []) {
        if (d?.editorialKind !== undefined && !NON_FLAGGING_NOTE_KINDS.includes(d.editorialKind)) p.push(`${at}: unknown editorialKind ${d.editorialKind}`);
    }
    // M1: once the editorial revision is applied, every served theme label and otherVi comes from it, none carried
    // over from V1 unrevised.
    if (r?.editorialVersion !== V1_EDITORIAL_VERSION) {
        const labels = isObject(e.themeLabelsVi) ? e.themeLabelsVi : null;
        if (!labels || JSON.stringify(Object.keys(labels).sort()) !== JSON.stringify(themes.map((t) => t?.key).sort())) p.push(`${at}: the editorial revision must label every theme (themeLabelsVi)`);
        else for (const t of themes) if (t.labelVi !== labels[t.key]) p.push(`${at}.${t.key}: served label is not the editorial label`);
        if (!Object.hasOwn(e, 'otherVi')) p.push(`${at}: the editorial revision must give otherVi (a string, or null)`);
        else if ((a.governs?.otherVi ?? null) !== e.otherVi) p.push(`${at}: served otherVi is not the editorial otherVi`);
    }
    // Withdrawn disputes, source notes and the transformation note keep their locators checkable; they flag nothing.
    for (const d of Array.isArray(r?.withdrawnDisputes) ? r.withdrawnDisputes : []) checkLocators(`${at}.withdrawnDispute`, d?.evidence, ctx, p);
    for (const d of Array.isArray(r?.sourceNotes) ? r.sourceNotes : []) checkLocators(`${at}.sourceNote`, d?.evidence, ctx, p);
    if (r?.transformationNote !== undefined) checkLocators(`${at}.transformationNote`, r.transformationNote?.evidence, ctx, p);
    for (const [key, note] of Object.entries(isObject(e.disputeNotes) ? e.disputeNotes : {})) checkVietnamese(`${at}.disputeNotes.${key}`, note?.textVi, ctx, p);
    for (const x of Array.isArray(r?.excludedScopes) ? r.excludedScopes : []) {
        if (!EXCLUDED_KINDS.includes(x?.kind)) p.push(`${at}: unknown excluded scope kind ${x?.kind}`);
        checkLocators(`${at}.excluded`, x?.evidence, ctx, p);
    }
    if (!Array.isArray(r?.gaps)) p.push(`${at}: gaps must be an array`);

    // Release guards: non-granting vocabulary only; the record policy withholds; no governance inside the packet.
    if (JSON.stringify(r?.status) !== JSON.stringify(EXPECTED_STATUS)) p.push(`${at}: status must be the non-granting research vocabulary`);
    const release = evaluateRecordRelease(r?.status, ctx.policy);
    if (release.publicAllowed || release.internalAllowed) p.push(`${at}: release policy must withhold this record`);
    scanGovernanceKeys(r, at, p);

    // Versions and digests.
    if (typeof r?.editorialVersion !== 'string' || !VERSION.test(r.editorialVersion)) p.push(`${at}: editorialVersion must be 1-80 characters of [A-Za-z0-9_.:-]`);
    try {
        if (r?.sourceRevision !== sourceRevisionOf(r, ctx.sources)) p.push(`${at}: sourceRevision does not match the record evidence`);
    } catch { p.push(`${at}: sourceRevision cannot be recomputed`); }
    let expected = null;
    try { expected = buildPublicContent(r); } catch { p.push(`${at}: publicContent cannot be derived from the record`); }
    if (!r?.publicContent) p.push(`${at}: missing publicContent`);
    else {
        for (const problem of publicContentProblems(r.publicContent)) p.push(`${at}: publicContent ${problem}`);
        if (expected && canonicalJson(expected) !== canonicalJson(r.publicContent)) p.push(`${at}: publicContent is not the deterministic derivation of the record`);
        let digest = null;
        try { digest = contentDigestOf(r.publicContent); } catch { /* reported below */ }
        if (r.contentDigest !== digest) p.push(`${at}: contentDigest does not match publicContent`);
    }
    return p;
}

export function checkPacket(dir = PACKET_DIR, { root = REPO_ROOT, policy } = {}) {
    const p = [];
    for (const f of REQUIRED_FILES) if (!fs.existsSync(path.join(dir, f))) p.push(`missing ${f}`);
    if (p.length) return p;
    p.push(...checkFiles(dir));
    let lib;
    try { lib = JSON.parse(fs.readFileSync(path.join(dir, LIBRARY_FILE), 'utf8')); } catch { return [...p, `invalid JSON: ${LIBRARY_FILE}`]; }
    if (lib?.schema !== STAR_LIBRARY_V2_SCHEMA) p.push(`schema must be ${STAR_LIBRARY_V2_SCHEMA}`);
    if (lib?.libraryId !== STAR_LIBRARY_V2_ID) p.push(`libraryId must be ${STAR_LIBRARY_V2_ID}`);
    const registry = fs.existsSync(path.join(root, SOURCES)) ? JSON.parse(fs.readFileSync(path.join(root, SOURCES), 'utf8')) : { sources: [], editions: [] };
    const sources = isObject(lib?.sourceFiles) ? lib.sourceFiles : {};
    const cache = new Map();
    const sourceShingles = new Set();
    for (const [key, src] of Object.entries(sources)) {
        const file = path.join(root, src?.path || '');
        if (!src?.path || !fs.existsSync(file)) { p.push(`source ${key}: file not found`); continue; }
        if (!registry.sources.some((s) => s.sourceId === src.sourceId)) p.push(`source ${key}: sourceId not registered`);
        if (src.editionId !== null && !registry.editions.some((e) => e.editionId === src.editionId && e.sourceId === src.sourceId)) p.push(`source ${key}: edition does not belong to source`);
        const lines = linesOf(file);
        if (src.fileLfSha256 !== sha256Hex(lines.join('\n'))) p.push(`source ${key}: file hash changed`);
        cache.set(key, lines);
        shingles(lines.join('\n')).forEach((s) => sourceShingles.add(s));
    }
    const records = Array.isArray(lib?.records) ? lib.records : [];
    if (JSON.stringify(records.map((r) => r?.starId)) !== JSON.stringify(STAR_IDS)) p.push('records must be the 14 main stars in catalog order');
    const legacy = legacyShingles(root);
    if (!legacy) return [...p, `legacy seed missing (${LEGACY}): rights overlap check cannot run`];
    const ctx = { sources, cache, legacy, sourceShingles, policy };
    for (const r of records) p.push(...checkRecord(r, ctx));
    const digests = records.map((r) => r?.contentDigest);
    if (new Set(digests).size !== digests.length) p.push('contentDigest values must be distinct per record');
    // Assembly drift: the committed library must equal a fresh assembly of V1 plus the committed inputs.
    try {
        const assembled = assembleLibrary({ root, dir });
        for (const problem of assembled.problems) p.push(`assembly: ${problem}`);
        if (!assembled.problems.length && serializeLibrary(assembled.library) !== lfText(path.join(dir, LIBRARY_FILE))) p.push(`${LIBRARY_FILE} is stale: rerun assemble-star-library.mjs --write`);
    } catch (error) {
        p.push(`assembly failed: ${error.message}`);
    }
    return [...new Set(p)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const problems = checkPacket();
    if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
    console.log('star-library-v2 checks PASSED');
}
