// Read-only integrity checks for the contextual-stars-v1 research packet. Writes nothing.
// Run from any directory: node docs/knowledge/research/contextual-stars-v1/validate-contextual-stars.mjs
// Structure and traceability only. A pass is not source verification, expert review or permission to publish:
// every contextual candidate stays disabled and WITHHELD in the internal profile, whatever this packet says.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PACKET_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(PACKET_DIR, '../../../..');
export const REQUIRED_FILES = ['README.md', 'COVERAGE_MATRIX.json', 'QUALIFIERS.json', 'MATRIX.md', 'PILOT_SPECS.json', 'PILOT.md', 'validate-contextual-stars.mjs'];
export const STATUSES = ['SOURCE_SUPPORTED', 'CONDITIONAL_SUPPORT', 'SOURCE_CONFLICT', 'INSUFFICIENT_EVIDENCE', 'NOT_APPLICABLE'];
export const POLICY_BLOCKED_PALACES = ['tu_tuc', 'tat_ach', 'phu_mau'];
export const PILOT_STARS = ['tu_vi', 'thien_phu'];
const PILOT_ID = /^CSI-v1-(tu_vi|thien_phu)-([a-z_]+)-\d{2}$/;
const PILOT_CLASSES = ['PILOT_READY', 'EXCLUDED'];
const DRAFT_VERDICTS = ['PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', 'CONTESTED'];
const DRAFT_CONFIDENCE = ['LOW', 'LOW-MEDIUM', 'MEDIUM'];
const EDITORIAL_FILE = 'inputs/editorial-vi.json';
const EDITORIAL_TEXT_KEYS = ['paragraphs', 'conditionNote', 'cautionNote', 'conflictNote'];
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/;
const FORBIDDEN = [
    /"(approved|verified|humanVerified|expertApproved|sourceVerified|rightsCleared|releaseAuthorized|publicRelease|enabled)"\s*:\s*true/,
    /"(SOURCE_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|HUMAN_VERIFIED|RELEASED|owner_released|human_reviewed)"/
];
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const HAN_ALLOWED = ['紫微斗數全書'];
const SHA = /^[a-f0-9]{64}$/;

const isPolicyBlocked = (palace) => POLICY_BLOCKED_PALACES.includes(palace);
const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const readJson = (dir, name, p) => {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) return null;
    try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { p.push(`${name}: invalid JSON (${e.message})`); return null; }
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

// Source key -> LF lines, after checking the file digest the packet recorded (fileSha256 or fileLfSha256).
function loadSources(sourceFiles, root, p, label) {
    const lines = new Map();
    if (!isObject(sourceFiles)) { p.push(`${label}: sourceFiles missing`); return lines; }
    for (const [key, entry] of Object.entries(sourceFiles)) {
        const file = path.join(root, entry?.path ?? '');
        if (!entry?.path || !fs.existsSync(file)) { p.push(`${label}: source ${key} not found`); continue; }
        const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
        if ((entry.fileSha256 ?? entry.fileLfSha256) !== sha256(text)) p.push(`${label}: source ${key} fileSha256 mismatch`);
        lines.set(key, text.replace(/\n$/, '').split('\n'));
    }
    return lines;
}

// Every range locator {source,startLine,endLine,lfSha256} and clause item {source,line,lfSha256} anywhere in the JSON.
// Anything else that names a source and a line must be a matrix clause slice whose line hash is in `lineHashes`;
// a locator without a hash is malformed, never skipped.
function checkLocators(value, sources, p, label, where = '$', lineHashes = null) {
    if (Array.isArray(value)) return value.reduce((n, v, i) => n + checkLocators(v, sources, p, label, `${where}[${i}]`, lineHashes), 0);
    if (!isObject(value)) return 0;
    let n = 0;
    const range = Number.isInteger(value.startLine) && 'lfSha256' in value;
    const single = !range && Number.isInteger(value.line) && 'lfSha256' in value;
    const locatorLike = typeof value.source === 'string' && ('startLine' in value || 'line' in value);
    if (locatorLike && !range && !single) {
        const slice = lineHashes && Number.isInteger(value.line) && Number.isInteger(value.clauseIndex) && !('startLine' in value);
        if (!slice || !lineHashes[`${value.source}:${value.line}`]) p.push(`${label} ${where}: locator without lfSha256`);
    }
    if (range || single) {
        n += 1;
        const lines = sources.get(value.source);
        const start = range ? value.startLine : value.line, end = range ? value.endLine : value.line;
        if (!lines) p.push(`${label} ${where}: unknown source ${value.source}`);
        else if (!SHA.test(value.lfSha256 ?? '')) p.push(`${label} ${where}: malformed lfSha256`);
        else if (!(start >= 1 && end >= start && end <= lines.length)) p.push(`${label} ${where}: lines ${start}-${end} out of range`);
        else if (sha256(lines.slice(start - 1, end).join('\n')) !== value.lfSha256) p.push(`${label} ${where}: lfSha256 mismatch (${value.source}:${start}-${end})`);
    }
    for (const [k, v] of Object.entries(value)) n += checkLocators(v, sources, p, label, `${where}.${k}`, lineHashes);
    return n;
}

function checkMatrix(m, sources, p) {
    if (m.schema !== 'b3.contextual-coverage/1') p.push(`matrix: schema ${m.schema}`);
    const stars = (m.stars ?? []).map((s) => s.id), palaces = (m.palaces ?? []).map((x) => x.id);
    if (stars.length !== 14 || new Set(stars).size !== 14) p.push('matrix: expected 14 distinct stars');
    if (palaces.length !== 12 || new Set(palaces).size !== 12) p.push('matrix: expected 12 distinct palaces');
    const blocked = (m.palaces ?? []).filter((x) => x.policyBlocked === true).map((x) => x.id).sort();
    if (blocked.join() !== [...POLICY_BLOCKED_PALACES].sort().join()) p.push(`matrix: policy-blocked palaces ${blocked.join()}`);
    const disputes = new Map((m.disputes ?? []).map((d) => [d.id, d]));
    if (disputes.size !== (m.disputes ?? []).length) p.push('matrix: duplicate dispute id');
    const cells = new Map();
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const c of m.cells ?? []) {
        if (cells.has(c.cellId)) p.push(`matrix: duplicate cell ${c.cellId}`);
        cells.set(c.cellId, c);
        if (c.cellId !== `${c.starId}:${c.palaceId}` || !stars.includes(c.starId) || !palaces.includes(c.palaceId)) p.push(`matrix: bad cell id ${c.cellId}`);
        if (!STATUSES.includes(c.status)) p.push(`matrix: ${c.cellId} status ${c.status}`); else counts[c.status] += 1;
        if (!STATUSES.includes(c.baseStatus) || c.baseStatus === 'SOURCE_CONFLICT') p.push(`matrix: ${c.cellId} baseStatus ${c.baseStatus}`);
        if (c.policyBlocked !== POLICY_BLOCKED_PALACES.includes(c.palaceId)) p.push(`matrix: ${c.cellId} policyBlocked flag`);
        if (c.policyBlocked && !c.policyReason) p.push(`matrix: ${c.cellId} policy-blocked without reason`);
        const hard = (c.disputeIds ?? []).filter((id) => disputes.get(id)?.severity === 'hard').length;
        for (const id of c.disputeIds ?? []) if (!disputes.has(id)) p.push(`matrix: ${c.cellId} unknown dispute ${id}`);
        if (hard !== c.hardDisputeCount) p.push(`matrix: ${c.cellId} hardDisputeCount ${c.hardDisputeCount} != ${hard}`);
        // A hard dispute always surfaces as a conflict; the matrix never silently picks a side.
        if ((hard > 0) !== (c.status === 'SOURCE_CONFLICT')) p.push(`matrix: ${c.cellId} conflict status disagrees with hard disputes`);
        if (c.status === 'SOURCE_SUPPORTED' && (c.conditionKindsRequired ?? []).length) p.push(`matrix: ${c.cellId} supported but conditions required`);
        for (const s of c.slices ?? []) {
            const key = `${s.source}:${s.line}`;
            if (!m.lineHashes?.[key]) p.push(`matrix: ${c.cellId} slice ${key} has no line hash`);
        }
    }
    if (cells.size !== 168) p.push(`matrix: ${cells.size} cells, expected 168`);
    for (const d of disputes.values()) for (const id of d.cells ?? []) if (!cells.has(id)) p.push(`matrix: dispute ${d.id} names unknown cell ${id}`);
    for (const s of STATUSES) if (m.counts?.overall?.[s] !== counts[s]) p.push(`matrix: counts.overall.${s} ${m.counts?.overall?.[s]} != ${counts[s]}`);
    for (const [key, hash] of Object.entries(m.lineHashes ?? {})) {
        const [src, line] = key.split(':'); const lines = sources.get(src); const n = Number(line);
        if (!lines || !(n >= 1 && n <= lines.length) || sha256(lines[n - 1]) !== hash) p.push(`matrix: lineHashes ${key} mismatch`);
    }
    return cells;
}

function checkQualifiers(q, p) {
    if (q.schema !== 'b3.contextual-qualifiers/1') p.push(`qualifiers: schema ${q.schema}`);
    for (const k of ['brightness', 'tuHoa', 'birthStem', 'coHost', 'malefic', 'tamHopOpposite', 'engineStatus']) if (!(k in q)) p.push(`qualifiers: missing ${k}`);
}

function checkPilot(specs, root, p) {
    if (specs.schema !== 'b3.contextual-pilot-specs/1') p.push(`pilot: schema ${specs.schema}`);
    const sources = loadSources(specs.sources, root, p, 'pilot');
    if (checkLocators(specs, sources, p, 'pilot') === 0) p.push('pilot: no locators');
    const groups = new Map((specs.groups ?? []).map((g) => [g.id, g]));
    if (groups.size !== (specs.groups ?? []).length) p.push('pilot: duplicate group id');
    const ids = new Set(); const ready = new Set(); const fileLines = new Map();
    for (const c of specs.candidates ?? []) {
        const m = PILOT_ID.exec(c.id ?? '');
        if (ids.has(c.id)) p.push(`pilot: duplicate candidate ${c.id}`);
        ids.add(c.id);
        if (!m || m[1] !== c.starId || m[2] !== c.palaceRole) { p.push(`pilot: bad candidate id ${c.id}`); continue; }
        if (isPolicyBlocked(c.palaceRole)) p.push(`pilot: ${c.id} is in a policy-blocked palace`);
        if (!PILOT_CLASSES.includes(c.classification)) p.push(`pilot: ${c.id} classification ${c.classification}`);
        if (c.enabled !== false) p.push(`pilot: ${c.id} not disabled`);
        if (c.mutualExclusionGroup != null && !groups.has(c.mutualExclusionGroup)) p.push(`pilot: ${c.id} unknown group ${c.mutualExclusionGroup}`);
        if (c.classification === 'EXCLUDED') {
            if (!c.exclusionReason?.code || !c.exclusionReason?.detail) p.push(`pilot: ${c.id} excluded without a reason`);
            if (c.entryDraft) p.push(`pilot: ${c.id} excluded but carries an entry draft`);
            continue;
        }
        ready.add(c.id);
        const d = c.entryDraft;
        if (!isObject(d) || d.entryId !== c.id || d.enabled !== false || d.starId !== c.starId || d.palaceRole !== c.palaceRole) { p.push(`pilot: ${c.id} entry draft identity or enabled flag`); continue; }
        if (!(d.locators ?? []).length) p.push(`pilot: ${c.id} entry draft has no locators`);
        // The draft is what the engine profile is generated from: it must carry the candidate's own trees and
        // only non-granting verdict vocabulary (an AI proposal, never a board ruling).
        if (JSON.stringify(d.condition) !== JSON.stringify(c.condition) || JSON.stringify(d.exclusion) !== JSON.stringify(c.exclusion)) p.push(`pilot: ${c.id} entry draft trees differ from the candidate`);
        if (!DRAFT_VERDICTS.includes(d.boardVerdict)) p.push(`pilot: ${c.id} entry draft boardVerdict ${d.boardVerdict}`);
        if (!DRAFT_CONFIDENCE.includes(d.confidence)) p.push(`pilot: ${c.id} entry draft confidence ${d.confidence}`);
        if (d.qualifiers?.brightness?.status === 'ENCODED') p.push(`pilot: ${c.id} entry draft claims brightness is encoded`);
        // Engine-form locators hash the single line plus one LF (K_DOMAIN_CANDIDATES §2).
        for (const l of d.locators ?? []) {
            if (!fileLines.has(l.file)) {
                const f = path.join(root, l.file ?? '');
                fileLines.set(l.file, fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n') : null);
            }
            const lines = fileLines.get(l.file); const line = lines?.[l.line - 1];
            if (line === undefined || sha256(`${line}\n`) !== l.lfLineSha256 || [...line].length !== l.lineChars) p.push(`pilot: ${c.id} entry draft locator ${l.file}:${l.line} mismatch`);
        }
    }
    for (const g of groups.values()) for (const id of g.members ?? []) if (!ids.has(id)) p.push(`pilot: group ${g.id} names unknown candidate ${id}`);
    if (specs.counts?.candidates !== ids.size || specs.counts?.pilotReady !== ready.size || specs.counts?.excluded !== ids.size - ready.size) p.push('pilot: counts disagree with candidates');
    return ready;
}

function checkEditorial(ed, ready, p) {
    if (ed.schema !== 'b3.contextual-editorial-vi/1') p.push(`editorial: schema ${ed.schema}`);
    if (ed.method !== 'clean_room_from_structured_facts') p.push(`editorial: method ${ed.method}`);
    if (ed.secondReview !== 'pending') p.push('editorial: secondReview must stay pending');
    const keys = Object.keys(ed.entries ?? {});
    for (const id of keys) if (!ready.has(id)) p.push(`editorial: entry ${id} is not a PILOT_READY candidate`);
    for (const id of ready) if (!keys.includes(id)) p.push(`editorial: no entry for ${id}`);
    for (const [id, e] of Object.entries(ed.entries ?? {})) {
        const paragraphs = e?.paragraphs;
        if (!Array.isArray(paragraphs) || paragraphs.length < 1 || paragraphs.length > 3) p.push(`editorial: ${id} paragraphs`);
        for (const k of EDITORIAL_TEXT_KEYS) {
            const values = k === 'paragraphs' ? (Array.isArray(paragraphs) ? paragraphs : []) : (e?.[k] === undefined ? [] : [e[k]]);
            for (const v of values) {
                if (typeof v !== 'string' || !v.trim()) p.push(`editorial: ${id}.${k} empty or not text`);
                else if (CONTROL.test(v) || v.normalize('NFC') !== v) p.push(`editorial: ${id}.${k} has markup, control characters or non-NFC text`);
            }
        }
        if (typeof e?.conditionNote !== 'string') p.push(`editorial: ${id} has no conditionNote`);
    }
}

export function checkPacket(dir = PACKET_DIR, { root = REPO_ROOT } = {}) {
    const p = checkFiles(dir);
    const m = readJson(dir, 'COVERAGE_MATRIX.json', p), q = readJson(dir, 'QUALIFIERS.json', p);
    if (!m || !q) return p.length ? p : ['matrix or qualifiers unreadable'];
    const sources = loadSources(m.sourceFiles, root, p, 'matrix');
    if (JSON.stringify(q.sourceFiles) !== JSON.stringify(m.sourceFiles)) p.push('qualifiers: sourceFiles differ from the matrix');
    checkMatrix(m, sources, p);
    checkQualifiers(q, p);
    if (checkLocators(m, sources, p, 'matrix', '$', m.lineHashes ?? {}) === 0) p.push('matrix: no locators');
    if (checkLocators(q, sources, p, 'qualifiers') === 0) p.push('qualifiers: no locators');
    const specs = readJson(dir, 'PILOT_SPECS.json', p);
    if (!specs) { p.push('PILOT_SPECS.json missing or unreadable'); return p; }
    const ready = checkPilot(specs, root, p);
    const ed = readJson(dir, EDITORIAL_FILE, p);
    if (ed) checkEditorial(ed, ready, p);
    else if (fs.existsSync(path.join(dir, 'EDITORIAL.md'))) p.push(`${EDITORIAL_FILE} missing`);
    return p;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const problems = checkPacket();
    for (const x of problems) console.error(`FAIL ${x}`);
    if (problems.length) process.exit(1);
    console.log('contextual-stars-v1: OK');
}
