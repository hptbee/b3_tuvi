#!/usr/bin/env node
// Research validator for the M2 first release-candidate packet (Vũ Khúc / Thiên Di). Read-only.
// Checkpoint-bound: it asserts the canonical V3 inputs at the packet baseline. It imports only pure backend
// modules (no npm dependencies), runs no chart engine, writes nothing and records nothing.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { deriveV3Packet } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import { recordOf, digestOf, validEditorial, validPublicContent, servedTexts, EDITORIAL_FIELDS, tokenOf, V3_LIBRARY_ID } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { aiReportPath, textRegressionReasons } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';

export const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
export const HERE = fileURLToPath(new URL('./', import.meta.url));
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
// LF-normalized, like the builder's readV3Text, so a CRLF checkout derives the same packet.
export const readRepo = (p) => { try { return fs.readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n'); } catch { return null; } };
export const readHere = (name) => JSON.parse(fs.readFileSync(resolve(HERE, name), 'utf8'));

export const UNIT = 'P2:vu_khuc:thien_di:2';
export const TOKEN = 'v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy';
export const PINNED_CURRENT_DIGEST = '8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538';
export const J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const SOURCE_PINS = Object.freeze({
    file: 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7',
    lines: { 687: 'ec643a8830d95673c743056633f78928bdf48201b90f39753a698ee33c7a0974', 690: '8f489cb0d357d194', 691: '9d94b06bf308a28c355df80364948e48a517da1ea8446726a231b409c07fad87', 700: 'a0f845c065defaa32f3c3983b9b05f1750428c091021894d14cce6d2c64ca126', 701: 'ee0a3453298a0364' }
});
export const KNOWN_SOURCE_IDS = Object.freeze(['J2-691', 'J2-THIEN-DI', 'J2-THIEN-DI-CONTEXT', 'J2-700', 'P2-UNITS', 'EDITORIAL-POLICY', 'P1-RELATIONS', 'P1-RELATION-RULINGS', 'P1-SCOPE-RULINGS', 'J2-IDENTITY']);
// Internal workflow vocabulary that must never reach public prose (MASTER_ROADMAP M2 "Do not").
export const INTERNAL_VOCABULARY = /MIXED|DIRECTIONAL|SCOPE-1|D-8a|hồ sơ|đơn vị|đề xuất|danh tính|sao chủ quản|chính sách công bố|P[1-7]:|v3u-|REL-R-|\bĐuôi\b/iu;
// Identifiers that must never be copied into the repository from local review sessions.
export const FORBIDDEN_TRACE = /req_[A-Za-z0-9]{8,}|[A-Za-z]:[\\/]Users[\\/]|AppData|side-session|scratchpad id|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b|\bagent id [0-9a-f]{6,}/iu;
export const OUTCOMES = Object.freeze(['released', 'no_applicable', 'not_evaluable']);

export function checkSource(read = readRepo) {
    const problems = [];
    const raw = read(J2);
    if (typeof raw !== 'string') return ['source transcription unreadable'];
    const t = raw.replaceAll('\r\n', '\n');
    if (sha(t) !== SOURCE_PINS.file) problems.push('derived-juan2.txt LF hash changed');
    const lines = t.split('\n');
    for (const [n, h] of Object.entries(SOURCE_PINS.lines)) if (!sha(lines[Number(n) - 1]).startsWith(h)) problems.push(`J2:${n} hash mismatch`);
    if (!lines[690].includes('七殺破軍同身心不得靜守')) problems.push('J2:691 does not contain the clause');
    if (!lines[686].startsWith('遷移宮')) problems.push('J2:687 is not the 遷移宮 heading');
    if (!lines[699].includes('武曲同動中則吉')) problems.push('J2:700 does not contain the peer clause');
    return problems;
}

export function checkCandidate(c = readHere('candidate.proposed.json'), read = readRepo) {
    const problems = [];
    const p = (cond, msg) => { if (!cond) problems.push(msg); };
    p(c.schema === 'b3.m2-first-release-candidate/1', 'schema');
    p(c.status === 'PROPOSED_NOT_CANONICAL' && /PROPOSED/.test(c.label) && c.publication === 'WITHHELD', 'must be labelled PROPOSED and WITHHELD');
    p(c.registeredReviewCompleted === false && c.publicationAuthorized === false && c.reviewStatus === 'REVIEW_PENDING', 'no review or authorization may be claimed');
    p(c.unit?.unitId === UNIT && c.unit?.token === TOKEN && tokenOf(UNIT) === TOKEN, 'unit identity');
    p(JSON.stringify(c.unit?.cohostStarIds) === '["that_sat","pha_quan"]' && c.unit?.cohostMode === 'ANY_OF', 'disjunctive cohost must be preserved');
    p(c.unit?.polarity === 'unfavourable', 'polarity must stay unfavourable');
    p(c.source?.clause === '七殺破軍同身心不得靜守' && c.source?.clauseSha256 === sha(c.source.clause), 'clause or clause hash');
    p(c.source?.sourceAuthentication === 'UNRESOLVED' && c.source?.rights === 'UNRESOLVED', 'authentication and rights stay UNRESOLVED');
    const ed = c.proposedEditorial;
    p(validEditorial(ed), 'proposed editorial fails the canonical editorial shape');
    for (const f of EDITORIAL_FIELDS) {
        p(c.fieldSha256?.[f] === digestOf(ed?.[f]), `fieldSha256 ${f}`);
        const key = f === 'paragraphs' ? 'paragraphs[0]' : f;
        const sentences = (c.sentenceMap ?? []).filter((m) => m.field === key);
        p(sentences.length > 0, `no sentence mapping for ${f}`);
        const actual = f === 'paragraphs' ? ed?.paragraphs?.join(' ') : ed?.[f];
        p(sentences.map((m) => m.textVi).join(' ') === actual, `sentence map does not reproduce ${f}`);
    }
    for (const m of c.sentenceMap ?? []) {
        p(m.sha256 === sha(m.textVi), `sentence hash ${m.field}[${m.index}]`);
        p(Array.isArray(m.sourceIds) && m.sourceIds.length > 0 && m.sourceIds.every((id) => KNOWN_SOURCE_IDS.includes(id)), `sentence sources ${m.field}[${m.index}]`);
    }
    for (const m of c.revisionSentenceMap ?? []) p(m.sha256 === digestOf(ed?.[m.field]) && m.sourceIds.every((id) => KNOWN_SOURCE_IDS.includes(id)), `revision sentence map ${m.field}`);
    p((c.revisionSentenceMap ?? []).length === EDITORIAL_FIELDS.length, 'revision sentence map must cover every editorial field');
    // Canonical derivation: current record and the would-be digest, recomputed with pure helpers.
    const derived = deriveV3Packet(read);
    if (!derived.packet) { problems.push('canonical V3 packet not derivable'); return problems; }
    const cur = derived.packet.records.find((r) => r.starId === TOKEN);
    p(cur?.contentDigest === PINNED_CURRENT_DIGEST && c.current?.contentDigest === cur?.contentDigest, 'current canonical digest differs from the packet baseline');
    p(c.current?.sourceRevision === cur?.sourceRevision && c.current?.editorialVersion === cur?.editorialVersion, 'current revisions');
    p(['Toàn Thư', 'iztro', 'quyển 2', 'Thiên Di', 'Vũ Khúc'].every((w) => ed?.attributionVi?.includes(w)), 'attribution must name the same witness, juan, section and line');
    p(ed?.sourceDisclosureVi === cur?.publicContent.sourceDisclosureVi, 'canonical disclosure must stay unchanged');
    const ids = new Set(cur.definition.lineage.sourceRefs.map((s) => s.id));
    p(KNOWN_SOURCE_IDS.every((id) => ids.has(id)), 'known source ids must exist in the canonical lineage');
    const w = c.wouldBeDigest ?? {};
    p(w.conditional === true && /BLOCKED/.test(w.reachability ?? ''), 'would-be digest must be marked conditional and blocked');
    p(w.motivatedBy === aiReportPath(V3_LIBRARY_ID, TOKEN, cur.contentDigest) && w.baseDigest === cur.contentDigest, 'would-be motivation path');
    const rev = recordOf(cur.definition, { candidateVersion: w.candidateVersion, editorial: ed, sentenceMap: c.revisionSentenceMap,
        revision: { revision: 1, baseDigest: w.baseDigest, motivatedBy: w.motivatedBy, rationale: w.rationale } });
    p(rev.contentDigest === w.contentDigest && rev.editorialVersion === w.editorialVersion && rev.sourceRevision === w.sourceRevision, 'would-be digest does not recompute');
    p(rev.sourceRevision === cur.sourceRevision, 'a text revision must not change the source definition');
    p(validPublicContent(rev.publicContent), 'proposed public content invalid');
    for (const t of servedTexts(rev.publicContent)) {
        p(textRegressionReasons(t).length === 0, `release regression in served text: ${t.slice(0, 40)}`);
        p(!INTERNAL_VOCABULARY.test(t), `internal vocabulary in served text: ${t.slice(0, 40)}`);
    }
    p(/hoặc/.test(ed.conditionVi) && /Thất Sát/.test(ed.conditionVi) && /Phá Quân/.test(ed.conditionVi), 'condition must keep the Thất Sát OR Phá Quân disjunction');
    p(/bất lợi|không thuận lợi/.test(ed.paragraphs[0]) &&/bất lợi/.test(ed.cautionVi), 'adverse polarity must be stated');
    p(/Kình/.test(ed.detailVi) && /thị phi/.test(ed.detailVi), 'adverse tail must stay disclosed');
    return problems;
}

const isPositiveGeometry = (f) => f && f.vuKhucPalace === 'thien_di' && f.thienDiMain.includes('vu_khuc') && (f.thienDiMain.includes('that_sat') !== f.thienDiMain.includes('pha_quan'));

export function checkScenarios(s = readHere('scenarios.json')) {
    const problems = [];
    const p = (cond, msg) => { if (!cond) problems.push(msg); };
    p(s.schema === 'b3.m2-first-release-candidate-scenarios/1' && s.unitId === UNIT && s.token === TOKEN, 'scenario identity');
    const ids = new Set();
    for (const x of s.scenarios ?? []) {
        p(!ids.has(x.id), `duplicate ${x.id}`); ids.add(x.id);
        const e = x.expectedGatewayAfterM2Prerequisite;
        p(OUTCOMES.includes(e), `${x.id}: unknown outcome`);
        p(Number.isInteger(x.input?.day) && Number.isInteger(x.input?.month) && Number.isInteger(x.input?.year) && Number.isInteger(x.input?.hour) && [0, 1].includes(x.input?.gender), `${x.id}: input`);
        const uncertain = x.calendar?.certainty === 'BOUNDARY_UNCERTAIN';
        if (uncertain || x.kind === 'unknown') p(e === 'not_evaluable', `${x.id}: uncertain or unknown must be not_evaluable`);
        if (e === 'released') {
            p(x.kind === 'positive' && x.calendar?.certainty === 'COMPUTED', `${x.id}: released needs a certain date`);
            p(x.selection?.starId === 'vu_khuc' && x.selection?.palaceId === 'thien_di', `${x.id}: released only for the unit selection`);
            p(isPositiveGeometry(x.observedFacts) && x.observedExecutor?.result === 'APPLIES' && x.observedExecutor.conventions.length === 0, `${x.id}: positive facts`);
        }
        if (x.kind === 'negative') {
            const sel = x.selection?.starId === 'vu_khuc' && x.selection?.palaceId === 'thien_di';
            p(e === 'no_applicable', `${x.id}: negative must be no_applicable`);
            p(!sel || !isPositiveGeometry(x.observedFacts), `${x.id}: negative with matching selection must fail geometry`);
        }
    }
    const kinds = (k) => (s.scenarios ?? []).filter((x) => x.kind === k);
    p(kinds('positive').some((x) => x.observedFacts?.thienDiMain.includes('that_sat')) && kinds('positive').some((x) => x.observedFacts?.thienDiMain.includes('pha_quan')), 'both disjunct branches need a positive');
    p(kinds('positive').some((x) => x.input.gender === 0), 'a female positive is required');
    p(kinds('positive').some((x) => x.observedFacts?.thienDiMalefics.length > 0), 'a positive with a malefic present is required (tail is not an exclusion)');
    p(kinds('unknown').filter((x) => x.calendar?.certainty === 'BOUNDARY_UNCERTAIN' && isPositiveGeometry(x.observedFacts)).length >= 2, 'two uncertain positives are required');
    p(kinds('unknown').some((x) => x.legacyAlternativeFacts?.executor === 'APPLIES' && x.observedExecutor?.result !== 'APPLIES'), 'an uncertain value-flip case is required');
    for (const d of ['1967-07-20', '2031-05-01']) p(kinds('unknown').some((x) => `${x.input.year}-${String(x.input.month).padStart(2, '0')}-${String(x.input.day).padStart(2, '0')}` === d), `boundary fixture ${d} missing`);
    return problems;
}

export function checkHygiene(dir = HERE) {
    const problems = [];
    for (const f of fs.readdirSync(dir)) {
        if (!/\.(md|json)$/.test(f)) continue;
        const t = fs.readFileSync(resolve(dir, f), 'utf8');
        if (FORBIDDEN_TRACE.test(t)) problems.push(`${f}: contains a local path, request id, session or agent identifier`);
    }
    return problems;
}

export function validate() {
    return [...checkSource(), ...checkCandidate(), ...checkScenarios(), ...checkHygiene()];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = validate();
    for (const x of problems) console.error(x);
    console.log(JSON.stringify({ packet: 'v3-m2-first-release-candidate', problems: problems.length }));
    process.exit(problems.length ? 1 : 0);
}
