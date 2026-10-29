#!/usr/bin/env node
// Research CI validator for the M3 Mệnh batch-1 plan (research only; no meaning is authored here).
// Checks, deterministically and without network or engine:
//  1. the cell set is exactly the 14 major stars x menh, in catalog order;
//  2. every JSON pointer resolves in its committed file and matches its assertion;
//  3. every J2 line span hashes to its recorded sha256 (LF lines joined with LF, no trailing newline);
//  4. every clause row equals the mechanical segmentation, literal-token flags, encodability class,
//     dependency tags and seat geometry recomputed here from the pinned J2 text;
//  5. every source-quality score equals its rubric recomputation, and the priority order is sorted by it.
// Run from the repository root: node docs/knowledge/research/v3-m3-menh-batch-1/validate-menh-batch.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const PACKET = 'docs/knowledge/research/v3-m3-menh-batch-1';
export const PLAN = `${PACKET}/menh-batch.authored.json`;
export const J2 = 'docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt';
export const J2_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';

// Catalog order of the chinh_tinh stars, as recorded in the frozen cell ledger's starOrder (checked in validatePlan).
export const LEDGER = 'docs/knowledge/research/v3-p2-cell-coverage-ledger/cell-ledger.generated.json';
export const MAJOR_STARS = ['tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am',
    'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan'];
export const HANZI = { tu_vi: '紫微', thien_co: '天機', thai_duong: '太陽', vu_khuc: '武曲', thien_dong: '天同',
    liem_trinh: '廉貞', thien_phu: '天府', thai_am: '太陰', tham_lang: '貪狼', cu_mon: '巨門', thien_tuong: '天相',
    thien_luong: '天梁', that_sat: '七殺', pha_quan: '破軍' };
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const BRANCH_VI = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const STEMS = { 甲: 'Giáp', 乙: 'Ất', 丙: 'Bính', 丁: 'Đinh', 戊: 'Mậu', 己: 'Kỷ', 庚: 'Canh', 辛: 'Tân', 壬: 'Nhâm', 癸: 'Quý' };

const sha = (t) => crypto.createHash('sha256').update(t, 'utf8').digest('hex');
const cache = new Map();
export function readText(p) {
    if (!cache.has(p)) cache.set(p, fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n'));
    return cache.get(p);
}
const jsonCache = new Map();
// Parsed once per process; callers must not mutate the returned committed documents.
export const readJson = (p) => { if (!jsonCache.has(p)) jsonCache.set(p, JSON.parse(readText(p))); return jsonCache.get(p); };
export const lines = (p) => readText(p).split('\n');
export const spanSha = (p, a, b) => sha(lines(p).slice(a - 1, b).join('\n'));
export const fileSha = (p) => sha(readText(p));

/** RFC 6901 JSON pointer lookup; undefined when any segment is missing. */
export function resolvePointer(doc, pointer) {
    if (pointer === '') return doc;
    if (typeof pointer !== 'string' || !pointer.startsWith('/')) return undefined;
    let x = doc;
    for (const raw of pointer.slice(1).split('/')) {
        const k = raw.replace(/~1/g, '/').replace(/~0/g, '~');
        if (x === null || typeof x !== 'object' || !Object.prototype.hasOwnProperty.call(x, k)) return undefined;
        x = x[k];
    }
    return x;
}

// ---------- Seat geometry (hand-derived formulas, recorded in v3-p4-palace-meaning-coverage/INDEPENDENT_WITNESSES.md) ----------
// Branch index Tí=0 … Hợi=11; z = Tử Vi branch; Thiên Phủ f = (4 − z) mod 12.
const OFFSETS_Z = { tu_vi: 0, thien_co: -1, thai_duong: -3, vu_khuc: -4, thien_dong: -5, liem_trinh: -8 };
const OFFSETS_F = { thien_phu: 0, thai_am: 1, tham_lang: 2, cu_mon: 3, thien_tuong: 4, thien_luong: 5, that_sat: 6, pha_quan: 10 };
const mod = (n) => ((n % 12) + 12) % 12;
export function placements(z) {
    const f = mod(4 - z), out = {};
    for (const [s, o] of Object.entries(OFFSETS_Z)) out[s] = mod(z + o);
    for (const [s, o] of Object.entries(OFFSETS_F)) out[s] = mod(f + o);
    return out;
}
/** Main stars sharing the seat with `host` when `host` sits at branch b. */
export function cohostsAt(host, b) {
    for (let z = 0; z < 12; z++) { const p = placements(z); if (p[host] === b) return MAJOR_STARS.filter((s) => s !== host && p[s] === b); }
    throw new Error(`no placement for ${host} at ${b}`);
}

// ---------- Literal-token flags (no interpretation: presence of a written token only) ----------
const RX = {
    YEAR_BRANCH: /[子丑寅卯辰巳午未申酉戌亥]{1,2}生人|生[子丑寅卯辰巳午未申酉戌亥]{1,2}人/g,
    BIRTH_STEM: /[甲乙丙丁戊己庚辛壬癸]+入?[子丑寅卯辰巳午未申酉戌亥]{0,2}生|六[甲乙丙丁戊己庚辛壬癸]|[甲乙丙丁戊己庚辛壬癸]人/,
    GRADE: /入廟|不入廟|廟旺|廟樂|廟|旺地|旺宮|旺|得地|不得地|利益|宮利|和平|陷地|陷宮|失陷|陷|反背/,
    IDLE_PALACE: /閑宮/,
    TU_HOA: /化祿|化權|化科|化忌|化為權|科權祿|權祿|科權|科祿|祿權|忌/,
    HUA_JI: /化吉/,
    COHOST: /同度|同宮|同垣|同行|同到|同在|同諧|同纏|與[^，。]{1,6}同|同(?=，|$)/,
    OPPOSITE: /對居|對宮/,
    MEETING: /會|拱|照|沖|湊|三方|三合|相逢|相遇|交加/,
    UNDEFINED_SET: /吉星|吉曜|諸吉|吉多|吉拱|吉聚|吉扶|會吉|逢吉|遇吉|加吉|兇殺|惡殺|惡星|兇曜|惡曜|殺星|諸殺|殺湊|加殺|逢殺|值殺|遇兇|殺強|二殺|四殺|殺破|耗殺|兇星|刑囚/,
    VOID: /空亡/,
    BODY: /命身|身命|身宮|身逢|身若|守身|和身/,
    DAY_NIGHT: /日生|夜生/,
    SOLO: /獨守|單守|單居|獨坐/,
    GEOGRAPHY: /西北|東南|水鄉|生鄉/,
    FOUR_TOMBS: /四墓/,
    SEX_TEXT_FEMALE: /女命|女人|婦人|女為/,
    SEX_TEXT_MALE: /男命|男子|男為/,
    SENSITIVE_TOPIC: /疾|夭|壽|死|亡|傷夫|克子|刑夫|克夫|刑子|克害|淫|娼|妾|妓|婢|偏房|孤寡|殘|破相|血|喪|病|貞潔|刑傷|傷克/,
    PAIR_LIST: /左右|昌曲|空劫|魁鉞|權祿|羊陀|火鈴/,
};
// Words in which a branch character is not a palace branch (child, not-yet, stars-and-hours).
export const NON_BRANCH_WORDS = /益子|克子|刑子|貴子|男子|妻子|子難|未免|星辰/g;
export const STAR_TOKENS = ['紫微', '天機', '太陽', '武曲', '天同', '廉貞', '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍',
    '左輔', '右弼', '文昌', '文曲', '天魁', '天鉞', '祿存', '天馬', '擎羊', '陀羅', '火星', '鈴星', '天刑',
    '左右', '昌曲', '魁鉞', '羊陀', '火鈴', '空劫', '府相', '紫府', '機梁', '機月', '日月',
    '貪破', '陀火', '羊火', '武破', '巨機', '梁月', '紫相', '殺破'];

export function flagsOf(text, host, layer) {
    const f = new Set();
    const noYear = text.replace(RX.YEAR_BRANCH, '').replace(NON_BRANCH_WORDS, '');
    if (RX.YEAR_BRANCH.test(text)) f.add('YEAR_BRANCH');
    RX.YEAR_BRANCH.lastIndex = 0;
    if (BRANCHES.some((b) => noYear.includes(b))) f.add('PALACE_BRANCH');
    if (RX.BIRTH_STEM.test(text)) f.add('BIRTH_STEM');
    const gradeText = text.replace(/旺夫|廟堂|廟廊/g, '');
    if (RX.GRADE.test(gradeText)) f.add('GRADE');
    const hoaText = text.replace(/權柄|所忌|祿存/g, '');
    if (RX.TU_HOA.test(hoaText)) f.add('TU_HOA');
    const cohostText = text.replace(new RegExp(HANZI[host], 'g'), '').replace(/天同/g, '');
    if (RX.COHOST.test(cohostText)) f.add('COHOST');
    for (const k of ['IDLE_PALACE', 'HUA_JI', 'OPPOSITE', 'MEETING', 'UNDEFINED_SET', 'VOID', 'BODY', 'DAY_NIGHT', 'SOLO',
        'GEOGRAPHY', 'FOUR_TOMBS', 'SEX_TEXT_FEMALE', 'SEX_TEXT_MALE', 'PAIR_LIST']) if (RX[k].test(text)) f.add(k);
    if (RX.SENSITIVE_TOPIC.test(text.replace(/空亡/g, ''))) f.add('SENSITIVE_TOPIC');
    if (layer === 'VERSE_MALE') f.add('SEX_HEADING_MALE');
    if (layer === 'VERSE_FEMALE') f.add('SEX_HEADING_FEMALE');
    const stars = STAR_TOKENS.filter((t) => t !== HANZI[host] && text.includes(t));
    // A meeting verb written directly before a named star (逢/遇/見/加 + star) is a meeting operand (SPECS EX-2 lists 遇).
    if (stars.some((t) => new RegExp('[逢遇見加喜]' + t).test(text))) f.add('MEETING');
    // Malefic names written without an explicit 與…同 co-host frame: the zone is unstated (EX-2), so treat as a meeting operand.
    if (/羊陀|火鈴|空劫|擎羊|陀羅|火星|鈴星/.test(text) && !/與(擎羊|陀羅|火星|鈴星|羊陀|火鈴)[^，。]{0,4}同/.test(text)) f.add('MEETING');
    return { flags: [...f].sort(), starTokens: stars };
}

export const ENCODABILITY = ['DETERMINATE', 'DETERMINATE_SEAT_LABEL', 'DECISION_DEPENDENT', 'PREDICATE_NEEDED', 'PLACEHOLDER_ONLY', 'NOT_COMPUTABLE'];
export function encodability(flags, layer, multiSeatGrade) {
    const h = (k) => flags.includes(k);
    if (h('GEOGRAPHY')) return 'NOT_COMPUTABLE';
    if (h('UNDEFINED_SET') || h('HUA_JI') || h('VOID') || h('IDLE_PALACE') || h('FOUR_TOMBS')) return 'PLACEHOLDER_ONLY';
    if (h('BODY') || h('DAY_NIGHT') || h('SOLO') || h('YEAR_BRANCH')) return 'PREDICATE_NEEDED';
    if (h('TU_HOA') || h('MEETING') || h('SEAT_UNSTATED') || multiSeatGrade || (h('GRADE') && layer !== 'BRANCH_TABLE')) return 'DECISION_DEPENDENT';
    if (h('GRADE')) return 'DETERMINATE_SEAT_LABEL';
    return 'DETERMINATE';
}
export function dependencyTags(flags, layer, multiSeatGrade, text) {
    const h = (k) => flags.includes(k), d = new Set();
    if (h('GRADE') || h('IDLE_PALACE')) d.add('D-1');
    if (h('GRADE') && layer === 'BRANCH_TABLE') d.add('DSP-29');
    if (multiSeatGrade) d.add('DSP-40');
    if (h('SEAT_UNSTATED')) d.add('ATTACHMENT_UNSTATED');
    if (h('TU_HOA')) d.add('D-3');
    if (h('MEETING')) { d.add('DSP-11'); d.add('DSP-59'); d.add('DSP-64'); }
    if (h('PAIR_LIST')) d.add('DSP-12');
    if (/權祿/.test(text)) d.add('DSP-65');
    if (h('SEX_HEADING_MALE') || h('SEX_HEADING_FEMALE')) d.add('DSP-58');
    if (!h('PALACE_BRANCH') && !h('COHOST') && !h('SOLO') && !h('SEAT_UNSTATED')) d.add('SCOPE-1');
    return [...d].sort();
}
export function predicateNeeds(flags) {
    const m = { BODY: 'body_palace', DAY_NIGHT: 'day_night_birth', SOLO: 'solo_host', YEAR_BRANCH: 'birth_year_branch', IDLE_PALACE: 'idle_palace_definition', FOUR_TOMBS: 'four_tombs_definition', VOID: 'void_marker_definition', GEOGRAPHY: 'birthplace_region (not computable)' };
    return Object.entries(m).filter(([k]) => flags.includes(k)).map(([, v]) => v).sort();
}

// ---------- Mechanical segmentation ----------
function trimRange(t, a, b) { while (a < b && /[\s​]/.test(t[a])) a++; while (b > a && /[\s​]/.test(t[b - 1])) b--; return [a, b]; }
function splitRanges(t, a, b, sep) {
    const out = []; let s = a;
    for (let i = a; i < b; i++) if (t[i] === sep) { out.push(trimRange(t, s, i)); s = i + 1; }
    out.push(trimRange(t, s, b));
    return out.filter(([x, y]) => y > x);
}
const STEM_PART = /[甲乙丙丁戊己庚辛壬癸]+入?[子丑寅卯辰巳午未申酉戌亥]{0,2}生|六[甲乙丙丁戊己庚辛壬癸]|[甲乙丙丁戊己庚辛壬癸]人/;
const hasSeat = (s) => BRANCHES.some((b) => s.replace(RX.YEAR_BRANCH, '').includes(b));
/** Returns [{segments: [[start,end],...]}] in line order. Verses: one clause per line. Prose: one per sentence (。). Table: per stem verdict part. */
export function segmentLine(text, layer) {
    if (layer.startsWith('VERSE')) return [{ segments: [trimRange(text, 0, text.length)] }];
    const out = [];
    for (const [sa, sb] of splitRanges(text, 0, text.length, '。')) {
        if (layer === 'PROSE') { out.push({ segments: [[sa, sb]] }); continue; }
        const parts = splitRanges(text, sa, sb, '，');
        const stemIdx = parts.map((p, i) => (STEM_PART.test(text.slice(...p)) ? i : -1)).filter((i) => i >= 0);
        if (!stemIdx.length) { out.push({ segments: [[sa, sb]] }); continue; }
        for (const k of stemIdx) {
            const ctx = parts.slice(0, k).filter((p, i) => !stemIdx.includes(i) || hasSeat(text.slice(...p)));
            out.push({ segments: [...ctx, parts[k]] });
        }
    }
    return out;
}
export const segText = (text, segs) => segs.map(([a, b]) => text.slice(a, b)).join('，');

/** Seat facts for a BRANCH_TABLE clause: seats, stated co-hosts/solo, stems, grade count, geometry. */
export function tableFacts(host, text, segs) {
    const ctxText = segs.length > 1 ? segs.slice(0, -1).map(([a, b]) => text.slice(a, b)).join('，') : text.slice(...segs[0]);
    const verdict = text.slice(...segs[segs.length - 1]);
    const seatSrc = (segs.length > 1 ? ctxText + '，' + verdict : ctxText).replace(RX.YEAR_BRANCH, '');
    const seats = BRANCHES.map((b, i) => (seatSrc.includes(b) ? i : -1)).filter((i) => i >= 0);
    const stated = MAJOR_STARS.filter((s) => s !== host && seatSrc.replace(/天同同/g, '天同').includes(HANZI[s]) && /同度|同宮|同垣/.test(seatSrc));
    const solo = /單守|獨守/.test(seatSrc);
    const stemSrc = verdict.replace(RX.YEAR_BRANCH, '');
    const m = stemSrc.match(/([甲乙丙丁戊己庚辛壬癸]+)入?[子丑寅卯辰巳午未申酉戌亥]{0,2}生|([甲乙丙丁戊己庚辛壬癸])人/g) || [];
    const stems = [...new Set(m.join('').split('').filter((c) => STEMS[c]))].map((c) => STEMS[c]);
    const sixStem = (verdict.match(/六([甲乙丙丁戊己庚辛壬癸])/g) || []).map((x) => STEMS[x[1]]);
    const gradeTokens = (ctxText.replace(/旺夫/g, '').match(/入廟|廟|旺地|旺宮|旺|得地|不得地|利益|宮利|和平|陷地|陷|反背/g) || []);
    const multiSeatGrade = seats.length > 1 && new Set(gradeTokens).size > 1;
    const geometry = seats.map((b) => {
        const actual = cohostsAt(host, b);
        let status;
        if (stated.length) status = stated.every((s) => actual.includes(s)) && actual.every((s) => stated.includes(s)) ? 'CONSISTENT' : (stated.some((s) => !actual.includes(s)) ? 'UNREACHABLE' : 'COHOST_PARTIAL');
        else if (solo) status = actual.length ? 'UNREACHABLE' : 'CONSISTENT';
        else status = actual.length ? 'COHOST_UNSTATED' : 'SOLO_SEAT';
        return { branch: BRANCH_VI[b], actualCohosts: actual, status };
    });
    return { seats: seats.map((b) => BRANCH_VI[b]), statedCohosts: stated, solo, stems: [...new Set([...stems, ...sixStem])], multiSeatGrade, geometry };
}

/** Recomputes every mechanical clause row for one cell from its authored block layout. */
export function buildClauses(cell) {
    const L = lines(J2), rows = [];
    let n = 0;
    for (const blk of cell.j2Layout.natal) {
        for (let ln = blk.startLine; ln <= blk.endLine; ln++) {
            const text = L[ln - 1];
            for (const seg of segmentLine(text, blk.layer)) {
                const t = segText(text, seg.segments);
                const facts = blk.layer === 'BRANCH_TABLE' ? tableFacts(cell.starId, text, seg.segments) : null;
                const { flags: f0, starTokens } = flagsOf(t, cell.starId, blk.layer);
                // A table verdict whose own sentence names no seat (e.g. a second sentence on the line) has an unstated attachment.
                const flags = facts && !facts.seats.length ? [...f0, 'SEAT_UNSTATED'].sort() : f0;
                const msg = facts ? facts.multiSeatGrade : false;
                n++;
                const row = {
                    clauseId: `M3B1-${cell.starId}-${String(n).padStart(2, '0')}`,
                    ref: `J2:${ln}`, line: ln, lineSha256: sha(text), layer: blk.layer,
                    segments: seg.segments, clauseSha256: sha(t), anchor: t.slice(0, Math.min(6, t.length)),
                    flags, starTokens, encodability: encodability(flags, blk.layer, msg),
                    dependencies: dependencyTags(flags, blk.layer, msg, t), predicateNeeds: predicateNeeds(flags),
                };
                if (facts) row.seat = facts;
                rows.push(row);
            }
        }
    }
    return rows;
}

// ---------- Source-quality rubric ----------
export function clarity(rows) {
    const det = rows.filter((r) => r.encodability === 'DETERMINATE' || r.encodability === 'DETERMINATE_SEAT_LABEL').length;
    const share = rows.length ? det / rows.length : 0;
    return { determinate: det, clauses: rows.length, share: Math.round(share * 1000) / 1000, score: share >= 0.5 ? 3 : share >= 0.3 ? 2 : share >= 0.15 ? 1 : 0 };
}
export function scoreOf(q, rows) {
    const S = q.crossWitnessComparisonRecorded ? q.stabilityRaw : Math.min(q.stabilityRaw, 2);
    const C = clarity(rows).score;
    return { W: q.witnessBreadth, D: q.researchDepth, S, C, total: q.witnessBreadth + q.researchDepth + S + C };
}

// ---------- Recomputed plan facts (completeness, lane, selection, waves) ----------
export const SPECS = 'docs/knowledge/research/contextual-stars-v2/SPECS.json';
export const STAR_SPECS = 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json';
export const CONTEXT_RELEASE = 'backend/src/knowledge/contextualRelease/contextual-release.v1.json';
/** The cell's own primary J2 spans: sourceReferences of its KRI records (as recorded in located.records[].sourceSpans). */
export const ownSpans = (cell) => cell.located.records.flatMap((r) => r.sourceSpans).filter((s) => s.path === J2).map((s) => [s.startLine, s.endLine]);
export function planFacts(cell, rows) {
    const star = cell.starId, specs = readJson(SPECS), ss = readJson(STAR_SPECS);
    const units = ss.units.filter((u) => u.starId === star && u.palace === 'menh');
    const cands = specs.candidates.filter((c) => c.starId === star && c.palaceRole === 'menh');
    const release = readJson(CONTEXT_RELEASE).candidates.filter((c) => c.candidateId.includes(`-${star}-menh-`)).length;
    const covered = [...new Set([...units.map((u) => u.locator?.line),
        ...cands.map((c) => (c.evidence || []).find((e) => e.role === 'primary')).filter((e) => e && e.source === 'J2').map((e) => e.startLine)].filter(Boolean))].sort((a, b) => a - b);
    const lane = units.length ? 'GAP_FILL_EXISTING' : cands.length ? 'MIGRATE_EXISTING' : 'NEW_AUTHORING';
    const own = ownSpans(cell);
    const dsp = specs.disputes.filter((d) => (d.evidence || []).some((e) => e.source === 'J2' && own.some(([a, b]) => a <= e.endLine && e.startLine <= b))).map((d) => d.id);
    const first = rows.filter((r) => (r.encodability === 'DETERMINATE' || r.encodability === 'DETERMINATE_SEAT_LABEL')
        && (r.layer === 'BRANCH_TABLE' ? r.seat.stems.length > 0 && r.seat.geometry.every((g) => g.status === 'CONSISTENT' || g.status === 'SOLO_SEAT')
            : (r.flags.includes('PALACE_BRANCH') || r.flags.includes('COHOST')))
        && !(lane !== 'NEW_AUTHORING' && covered.includes(r.line))).map((r) => r.clauseId);
    return { units: units.length, candidates: cands.length, release, covered, lane, dsp, first };
}
/** Wave 1 = the four highest-ranked NEW_AUTHORING cells whose stability S >= 1; wave 2 = other NEW_AUTHORING; others PARALLEL_EXISTING. */
export function waves(priorityOrder, cells) {
    const by = Object.fromEntries(cells.map((c) => [c.cellId, c]));
    const eligible = priorityOrder.filter((id) => by[id].lane === 'NEW_AUTHORING' && by[id].sourceQuality.score.S >= 1);
    const w1 = new Set(eligible.slice(0, 4));
    return Object.fromEntries(cells.map((c) => [c.cellId, c.lane !== 'NEW_AUTHORING' ? 'PARALLEL_EXISTING' : w1.has(c.cellId) ? 1 : 2]));
}

// ---------- Validation ----------
function* pointersIn(x, where = '') {
    if (Array.isArray(x)) { for (let i = 0; i < x.length; i++) yield* pointersIn(x[i], `${where}/${i}`); return; }
    if (!x || typeof x !== 'object') return;
    if (typeof x.path === 'string' && (typeof x.pointer === 'string' || Number.isInteger(x.startLine) || typeof x.fileSha256 === 'string')) yield [where, x];
    for (const [k, v] of Object.entries(x)) if (v && typeof v === 'object') yield* pointersIn(v, `${where}/${k}`);
}
export function checkPointer(e) {
    if (!fs.existsSync(path.join(ROOT, e.path))) return `missing file ${e.path}`;
    if (typeof e.pointer === 'string') {
        let d; try { d = readJson(e.path); } catch { return `unreadable JSON ${e.path}`; }
        const t = resolvePointer(d, e.pointer);
        if (t === undefined) return `unresolved ${e.path}#${e.pointer}`;
        if ('equals' in e) return t === e.equals ? null : `${e.path}#${e.pointer} is not ${JSON.stringify(e.equals)}`;
        if (!e.assert || !Object.keys(e.assert).length) return `pointer without assertion ${e.path}#${e.pointer}`;
        for (const [k, v] of Object.entries(e.assert)) if (JSON.stringify(t?.[k]) !== JSON.stringify(v)) return `${e.path}#${e.pointer}/${k} is ${JSON.stringify(t?.[k])}, not ${JSON.stringify(v)}`;
        return null;
    }
    if (Number.isInteger(e.startLine)) {
        const L = lines(e.path);
        if (e.startLine < 1 || e.endLine < e.startLine || e.endLine > L.length) return `line range out of file ${e.path}:${e.startLine}-${e.endLine}`;
        if (spanSha(e.path, e.startLine, e.endLine) !== e.sha256) return `span hash mismatch ${e.path}:${e.startLine}-${e.endLine}`;
        if (e.anchor && !L.slice(e.startLine - 1, e.endLine).join('\n').includes(e.anchor)) return `anchor not in span ${e.path}:${e.startLine}`;
        return null;
    }
    if (typeof e.fileSha256 === 'string') return fileSha(e.path) === e.fileSha256 ? null : `file hash mismatch ${e.path}`;
    return `unrecognised pointer ${JSON.stringify(e)}`;
}

export function validatePlan(plan) {
    const problems = [];
    let pointerCount = 0;
    for (const [k, v] of [['scope', 'RESEARCH_ONLY'], ['releaseAuthority', 'NONE'], ['method', 'NONE'], ['meaningAuthored', false]]) if (plan[k] !== v) problems.push(`${k} must be ${JSON.stringify(v)}`);
    if (fileSha(J2) !== J2_FILE_SHA256) problems.push('pinned J2 file hash changed');
    if (JSON.stringify(readJson(LEDGER).starOrder) !== JSON.stringify(MAJOR_STARS)) problems.push('star order differs from the frozen ledger starOrder');
    const ids = plan.cells.map((c) => c.cellId);
    const want = MAJOR_STARS.map((s) => `menh:${s}`);
    if (JSON.stringify(ids) !== JSON.stringify(want)) problems.push(`cell set is not exactly the 14 major stars x menh in catalog order: ${ids.join(',')}`);
    for (const c of plan.cells) {
        if (c.cellId !== `${c.palaceId}:${c.starId}` || c.palaceId !== 'menh') problems.push(`${c.cellId}: id mismatch`);
        const rows = buildClauses(c);
        if (JSON.stringify(rows) !== JSON.stringify(c.clauses)) {
            const i = rows.findIndex((r, k) => JSON.stringify(r) !== JSON.stringify(c.clauses[k]));
            problems.push(`${c.cellId}: clause rows differ from recomputation (first at index ${i}${rows.length !== c.clauses.length ? `; ${rows.length} vs ${c.clauses.length}` : ''})`);
        }
        const L = lines(J2);
        for (const b of [...c.j2Layout.natal, ...c.j2Layout.excludedTimeLimit, ...c.j2Layout.headings]) {
            if (spanSha(J2, b.startLine, b.endLine) !== b.sha256) problems.push(`${c.cellId}: layout span ${b.startLine}-${b.endLine} hash mismatch`);
        }
        const head = c.j2Layout.headings[0];
        if (!L[head.startLine - 1].startsWith(HANZI[c.starId])) problems.push(`${c.cellId}: block heading is not ${HANZI[c.starId]}`);
        for (const b of c.j2Layout.excludedTimeLimit) if (!L[b.startLine - 1].includes('入限')) problems.push(`${c.cellId}: excluded block does not start at an 入限 heading`);
        const sc = scoreOf(c.sourceQuality, rows);
        if (JSON.stringify(sc) !== JSON.stringify(c.sourceQuality.score)) problems.push(`${c.cellId}: score ${JSON.stringify(c.sourceQuality.score)} != recomputed ${JSON.stringify(sc)}`);
        if (JSON.stringify(clarity(rows)) !== JSON.stringify(c.sourceQuality.clarity)) problems.push(`${c.cellId}: clarity differs from recomputation`);
        const pf = planFacts(c, rows);
        if (c.existing.starSpecsUnits.length !== pf.units || c.existing.contextualSpecsCandidates.length !== pf.candidates || c.existing.releaseCandidates !== pf.release) problems.push(`${c.cellId}: existing encodings are incomplete`);
        if (c.lane !== pf.lane || c.authoringPlan.lane !== pf.lane) problems.push(`${c.cellId}: lane is not ${pf.lane}`);
        if (JSON.stringify(c.coveredLines) !== JSON.stringify(pf.covered)) problems.push(`${c.cellId}: coveredLines differ`);
        if (JSON.stringify(c.disputes.specsDisputes.map((d) => d.id)) !== JSON.stringify(pf.dsp)) problems.push(`${c.cellId}: specsDisputes are not the complete own-span set ${pf.dsp.join(',')}`);
        if (JSON.stringify(c.authoringPlan.firstClauses) !== JSON.stringify(pf.first)) problems.push(`${c.cellId}: firstClauses differ from the selection rule`);
        if (JSON.stringify(c.authoringPlan.engineCastWitnesses.map((w) => w.clauseId)) !== JSON.stringify(pf.first)) problems.push(`${c.cellId}: engine-cast witness needs do not cover exactly the first clauses`);
        const ledgerCell = readJson(LEDGER).cells.find((x) => x.cellId === c.cellId);
        if (c.disputes.ledgerDisputedState !== ledgerCell.DISPUTED.state) problems.push(`${c.cellId}: ledger DISPUTED state misquoted`);
    }
    const w = waves(plan.priorityOrder, plan.cells);
    for (const c of plan.cells) {
        if (c.authoringPlan.wave !== w[c.cellId]) problems.push(`${c.cellId}: wave ${c.authoringPlan.wave} is not ${w[c.cellId]}`);
        if (c.authoringPlan.rank !== plan.priorityOrder.indexOf(c.cellId) + 1) problems.push(`${c.cellId}: rank differs from priorityOrder`);
    }
    const ranked = [...plan.cells].sort((a, b) => b.sourceQuality.score.total - a.sourceQuality.score.total || b.sourceQuality.clarity.share - a.sourceQuality.clarity.share || MAJOR_STARS.indexOf(a.starId) - MAJOR_STARS.indexOf(b.starId)).map((c) => c.cellId);
    if (JSON.stringify(ranked) !== JSON.stringify(plan.priorityOrder)) problems.push('priorityOrder is not sorted by the rubric (total, then clarity share, then catalog order)');
    for (const [where, e] of pointersIn(plan)) { pointerCount++; const p = checkPointer(e); if (p) problems.push(`${where}: ${p}`); }
    return { problems, pointerCount };
}

export function validate() { return validatePlan(JSON.parse(readText(PLAN))); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { problems, pointerCount } = validate();
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log(`menh batch-1 plan: OK (${pointerCount} pointers resolved, 14 cells)`);
}
