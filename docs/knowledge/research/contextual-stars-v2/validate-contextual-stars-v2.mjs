// Read-only integrity checks for the contextual-stars-v2 research packet. Writes nothing.
// Run from any directory: node docs/knowledge/research/contextual-stars-v2/validate-contextual-stars-v2.mjs
// Structure, traceability and policy-vocabulary checks only. A pass is not source verification, expert review or
// permission to publish: every contextual candidate stays disabled and WITHHELD in the internal profile.
// Policy: docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md (OD-INTERP-01). The V1 packet is an immutable input.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PACKET_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(PACKET_DIR, '../../../..');
export const V1_SPECS = 'docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json';
export const REQUIRED_FILES = ['README.md', 'RECLASSIFICATION.json', 'RECLASSIFICATION.md', 'CLAIMS.json', 'EDITORIAL_AUDIT.md', 'validate-contextual-stars-v2.mjs'];
// Policy §3 vocabulary; UNCHANGED_DUPLICATE marks an exact duplicate of an existing withheld claim.
export const CLASSIFICATIONS = ['ELIGIBLE_CONTEXTUAL_CANDIDATE', 'CONDITIONAL_CANDIDATE', 'SOURCE_DISPUTED', 'OPERAND_BLOCKED',
    'EVIDENCE_INSUFFICIENT', 'POLICY_RESTRICTED_FROM_PUBLICATION'];
export const RECLASSIFICATIONS = [...CLASSIFICATIONS, 'UNCHANGED_DUPLICATE'];
export const ENCODABLE = ['ELIGIBLE_CONTEXTUAL_CANDIDATE', 'CONDITIONAL_CANDIDATE', 'SOURCE_DISPUTED', 'POLICY_RESTRICTED_FROM_PUBLICATION'];
export const POLARITIES = ['TRADITIONAL_FAVOURABLE', 'TRADITIONAL_UNFAVOURABLE', 'MIXED', 'TRADITIONAL_NEUTRAL'];
export const RESTRICTION_CODES = ['KIN', 'HEALTH', 'LONGEVITY', 'FERTILITY'];
const POLICY_BLOCKED_PALACES = ['tu_tuc', 'tat_ach', 'phu_mau'];
const CANDIDATE_ID = /^CSI-v[12]-([a-z_]+?)-(menh|huynh_de|phu_the|tai_bach|thien_di|no_boc|quan_loc|dien_trach|phuc_duc|tu_tuc|tat_ach|phu_mau)-\d{2}$/;
// A topic is never a reason (Rule F). These codes may describe content, never block it.
const TOPIC_CODE = /^SENSITIVITY_|CHARACTER|FATE|MORAL/;
const FORBIDDEN = [
    /"(approved|verified|humanVerified|expertApproved|sourceVerified|rightsCleared|releaseAuthorized|publicRelease|enabled)"\s*:\s*true/,
    /"(SOURCE_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|HUMAN_VERIFIED|RELEASED|owner_released|human_reviewed)"/
];
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const HAN_ALLOWED = ['紫微斗數全書'];
const SHA = /^[a-f0-9]{64}$/;

const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const readJson = (file, p, label) => {
    if (!fs.existsSync(file)) return null;
    try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { p.push(`${label}: invalid JSON (${e.message})`); return null; }
};

function checkFiles(dir) {
    const p = [];
    const present = new Set(walk(dir).map((f) => path.relative(dir, f).split(path.sep).join('/')));
    for (const f of REQUIRED_FILES) if (!present.has(f)) p.push(`missing required file: ${f}`);
    for (const f of present) {
        const buf = fs.readFileSync(path.join(dir, f)); const s = buf.toString('utf8');
        if (buf.includes(13)) p.push(`CR line ending: ${f}`);
        if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${f}`);
        if (!/\.(md|json|mjs)$/.test(f)) p.push(`unexpected file type: ${f}`);
        if (f.endsWith('.mjs')) continue;
        for (const re of FORBIDDEN) if (re.test(s)) p.push(`forbidden granting value in ${f}`);
        let h = s; for (const a of HAN_ALLOWED) h = h.split(a).join(' ');
        const runs = h.match(HAN_RUN);
        if (runs) p.push(`Han run longer than 4 characters in ${f}: ${runs.length}`);
    }
    return p;
}

// Source key -> LF lines, after checking the recorded file digest (fileSha256 or fileLfSha256).
function loadSources(sources, root, p, label) {
    const lines = new Map();
    if (!isObject(sources)) { p.push(`${label}: sources missing`); return lines; }
    for (const [key, entry] of Object.entries(sources)) {
        const file = path.join(root, entry?.path ?? '');
        if (!entry?.path || !fs.existsSync(file)) { p.push(`${label}: source ${key} not found`); continue; }
        const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
        if ((entry.fileSha256 ?? entry.fileLfSha256) !== sha256(text)) p.push(`${label}: source ${key} file digest mismatch`);
        lines.set(key, text.replace(/\n$/, '').split('\n'));
    }
    return lines;
}

// Every {source,startLine,endLine,lfSha256} locator anywhere in the JSON is recomputed. An object naming a source and
// a line without a hash is malformed, never skipped.
function checkLocators(value, sources, p, label, where = '$') {
    if (Array.isArray(value)) return value.reduce((n, v, i) => n + checkLocators(v, sources, p, label, `${where}[${i}]`), 0);
    if (!isObject(value)) return 0;
    let n = 0;
    const locatorLike = typeof value.source === 'string' && ('startLine' in value || 'line' in value);
    if (locatorLike && !sources.has(value.source)) { p.push(`${label} ${where}: unknown source ${value.source}`); n += 1; }
    else if (locatorLike) {
        const start = value.startLine ?? value.line, end = value.endLine ?? value.line;
        const lines = sources.get(value.source);
        n += 1;
        if (!SHA.test(value.lfSha256 ?? '')) p.push(`${label} ${where}: locator without a valid lfSha256`);
        else if (!(Number.isInteger(start) && Number.isInteger(end) && start >= 1 && end >= start && end <= lines.length)) p.push(`${label} ${where}: lines ${start}-${end} out of range`);
        else if (sha256(lines.slice(start - 1, end).join('\n')) !== value.lfSha256) p.push(`${label} ${where}: lfSha256 mismatch (${value.source}:${start}-${end})`);
    }
    for (const [k, v] of Object.entries(value)) n += checkLocators(v, sources, p, `${label}`, `${where}.${k}`);
    return n;
}

const checkRestriction = (r, p, label) => {
    if (r == null) return;
    const codes = Array.isArray(r.codes) ? r.codes : (r.code ? [r.code] : []);
    if (!codes.length || codes.some((c) => !RESTRICTION_CODES.includes(c))) p.push(`${label}: publicationRestriction codes ${JSON.stringify(codes)}`);
};

function checkReclassification(rc, v1, sources, p) {
    if (rc.schema !== 'b3.contextual-reclassification/1') p.push(`reclassification: schema ${rc.schema}`);
    const v1Excluded = new Set((v1.candidates ?? []).filter((c) => c.classification === 'EXCLUDED').map((c) => c.id));
    const seen = new Set();
    for (const e of rc.entries ?? []) {
        const id = e.candidateId;
        if (seen.has(id)) p.push(`reclassification: duplicate ${id}`);
        seen.add(id);
        if (!v1Excluded.has(id)) p.push(`reclassification: ${id} is not a V1 EXCLUDED candidate`);
        if (!RECLASSIFICATIONS.includes(e.revisedClassification)) p.push(`reclassification: ${id} classification ${e.revisedClassification}`);
        if (TOPIC_CODE.test(String(e.revisedClassification))) p.push(`reclassification: ${id} uses a topic as its classification`);
        if (typeof e.revisedReason !== 'string' || !e.revisedReason.trim()) p.push(`reclassification: ${id} has no revised reason`);
        if (typeof e.topicDriven !== 'boolean') p.push(`reclassification: ${id} topicDriven must be boolean`);
        if (e.publicationEligibility !== 'WITHHELD') p.push(`reclassification: ${id} publicationEligibility must stay WITHHELD`);
        if (!(e.sourceRef ?? []).length) p.push(`reclassification: ${id} has no source reference`);
        if (!POLARITIES.includes(`TRADITIONAL_${e.classicalMeaning?.polarity}`) && e.classicalMeaning?.polarity !== 'MIXED') p.push(`reclassification: ${id} polarity ${e.classicalMeaning?.polarity}`);
        if (e.revisedClassification === 'UNCHANGED_DUPLICATE' && !e.duplicateOf) p.push(`reclassification: ${id} duplicate without duplicateOf`);
        // Unapproved brightness context never decides a result.
        for (const g of e.sourceSeatGrade ?? []) if (g.approved !== false) p.push(`reclassification: ${id} sourceSeatGrade must be approved:false`);
        checkRestriction(e.publicationRestriction, p, `reclassification: ${id}`);
    }
    for (const id of v1Excluded) if (!seen.has(id)) p.push(`reclassification: V1 exclusion ${id} not reclassified`);
    if (checkLocators(rc, sources, p, 'reclassification') === 0) p.push('reclassification: no locators');
    return seen;
}

function checkClaims(cl, candidateIds, sources, p) {
    if (cl.schema !== 'b3.contextual-claims/1') p.push(`claims: schema ${cl.schema}`);
    const ids = new Set();
    for (const c of cl.claims ?? []) {
        if (ids.has(c.claimId)) p.push(`claims: duplicate ${c.claimId}`);
        ids.add(c.claimId);
        if (c.claimId !== `CLM-${c.candidateId}`) p.push(`claims: ${c.claimId} does not name its candidate`);
        if (!candidateIds.has(c.candidateId)) p.push(`claims: ${c.claimId} names an unknown candidate`);
        if (!POLARITIES.includes(c.polarity)) p.push(`claims: ${c.claimId} polarity ${c.polarity}`);
        if (typeof c.claim !== 'string' || !c.claim.trim()) p.push(`claims: ${c.claimId} has no claim text`);
        if (!c.attribution) p.push(`claims: ${c.claimId} has no attribution`);
        if (!(c.sourceRef ?? []).length) p.push(`claims: ${c.claimId} has no source reference`);
    }
    if (checkLocators(cl, sources, p, 'claims') === 0) p.push('claims: no locators');
    return ids;
}

export function checkPacket(dir = PACKET_DIR, { root = REPO_ROOT } = {}) {
    const p = checkFiles(dir);
    const rc = readJson(path.join(dir, 'RECLASSIFICATION.json'), p, 'reclassification');
    const cl = readJson(path.join(dir, 'CLAIMS.json'), p, 'claims');
    const v1 = readJson(path.join(root, V1_SPECS), p, 'v1 specs');
    if (!rc || !cl || !v1) return p.length ? p : ['reclassification, claims or V1 specs unreadable'];
    const sources = loadSources(rc.sources, root, p, 'reclassification');
    checkReclassification(rc, v1, sources, p);
    const candidateIds = new Set((v1.candidates ?? []).map((c) => c.id));
    const specs = readJson(path.join(dir, 'SPECS.json'), p, 'specs');
    if (specs) {
        const extra = checkSpecs(specs, sources, root, p);
        extra.forEach((id) => candidateIds.add(id));
    }
    checkClaims(cl, candidateIds, sources, p);
    return p;
}

// SPECS.json (Worker B, schema b3.contextual-specs/2): classified candidates with disabled engine drafts.
function checkSpecs(specs, sources, root, p) {
    if (specs.schema !== 'b3.contextual-specs/2') p.push(`specs: schema ${specs.schema}`);
    const specSources = specs.sources ? loadSources(specs.sources, root, p, 'specs') : sources;
    const ids = new Set();
    for (const c of specs.candidates ?? []) {
        const m = CANDIDATE_ID.exec(c.id ?? '');
        if (ids.has(c.id)) p.push(`specs: duplicate ${c.id}`);
        ids.add(c.id);
        if (!m || m[1] !== c.starId || m[2] !== c.palaceRole) { p.push(`specs: bad candidate id ${c.id}`); continue; }
        if (POLICY_BLOCKED_PALACES.includes(c.palaceRole)) p.push(`specs: ${c.id} is in a policy-blocked palace`);
        if (!CLASSIFICATIONS.includes(c.classification)) p.push(`specs: ${c.id} classification ${c.classification}`);
        if (!POLARITIES.includes(c.polarity)) p.push(`specs: ${c.id} polarity ${c.polarity}`);
        if (c.enabled !== false) p.push(`specs: ${c.id} not disabled`);
        checkRestriction(c.publicationRestriction, p, `specs: ${c.id}`);
        if (ENCODABLE.includes(c.classification)) {
            const d = c.entryDraft;
            if (!isObject(d)) { p.push(`specs: ${c.id} encodable without an entry draft`); continue; }
            if (d.entryId !== c.id || d.enabled !== false || d.classification !== c.classification || d.polarity !== c.polarity) p.push(`specs: ${c.id} entry draft identity, enabled flag, classification or polarity`);
            if (JSON.stringify(d.condition) !== JSON.stringify(c.condition) || JSON.stringify(d.exclusion) !== JSON.stringify(c.exclusion)) p.push(`specs: ${c.id} entry draft trees differ from the candidate`);
            if (d.qualifiers?.brightness?.status === 'ENCODED') p.push(`specs: ${c.id} entry draft claims brightness is encoded`);
        } else if (c.entryDraft) p.push(`specs: ${c.id} ${c.classification} must not carry an entry draft`);
    }
    if (checkLocators(specs, specSources, p, 'specs') === 0) p.push('specs: no locators');
    return ids;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const problems = checkPacket();
    for (const x of problems) console.error(`FAIL ${x}`);
    if (problems.length) process.exit(1);
    console.log('contextual-stars-v2: OK');
}
