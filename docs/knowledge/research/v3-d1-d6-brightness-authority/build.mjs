// D-1/D-6 brightness authority: deterministic 168-cell evidence matrix, supporting-row inventory and M3 Wave 1 leaf
// evaluation. Inputs are read (never rewritten) and hash-pinned. The Qing (WQC) and Ming (W1C) charts are re-parsed
// here from the committed texts, independently of the frozen wave-2 matrix, and then compared with it.
// No value is ever taken from the runtime table to fill a source cell.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../../../..');
export const DIR = relative(ROOT, HERE).replaceAll('\\', '/');
export const OUTPUT = 'brightness-authority.json';
export const sha = (t) => createHash('sha256').update(t).digest('hex');
export const serialize = (x) => JSON.stringify(x, null, 2) + '\n';
export const text = (p) => readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n');

const R = 'docs/knowledge/research/';
export const INPUTS = {
    runtime: 'backend/src/data/starStatus.json',
    matrix: R + 'knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json',
    provenance: R + 'knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.json',
    ws2: R + 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
    w1c: R + 'knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
    profileWqc: 'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json',
    profileW2: 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
    j2: R + 'juan2-palace/foundational-family-packet/derived-juan2.txt',
    wave1a: R + 'v3-m3-menh-wave1a-units/menh-wave1a-units.json',
    wave1aSrc: R + 'v3-m3-menh-wave1a-units/units.mjs',
    wave1b: R + 'v3-m3-menh-wave1b-units/wave1b-units.json',
    wave1bSrc: R + 'v3-m3-menh-wave1b-units/units.src.mjs'
};

export const HAN = [...'子丑寅卯辰巳午未申酉戌亥'];
export const VN = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const MAJORS = [
    ['紫微', 'tu_vi'], ['天機', 'thien_co'], ['太陽', 'thai_duong'], ['武曲', 'vu_khuc'], ['天同', 'thien_dong'],
    ['廉貞', 'liem_trinh'], ['天府', 'thien_phu'], ['太陰', 'thai_am'], ['貪狼', 'tham_lang'], ['巨門', 'cu_mon'],
    ['天相', 'thien_tuong'], ['天梁', 'thien_luong'], ['七殺', 'that_sat'], ['破軍', 'pha_quan']];
const ZH_BY_ID = Object.fromEntries(MAJORS.map(([zh, id]) => [id, zh]));
const RT_LETTER = {'miếu': 'M', 'vượng': 'V', 'đắc': 'Đ', 'bình hòa': 'B', 'hãm': 'H'};

// One-character chart tokens. 月 and 陰 both read as 太陰 in W1C: an inference recorded in the AI transcriber's gloss
// (w1_juan3_K.txt, "月(太陰) 陰"), not printed by the Ming chart; cells read from 陰 keep a token note. 存 and 祿 name 祿存.
export const FAMILY = {WQC: 'QING', W2: 'QING', WS3: 'QING', WS1: 'QING', W1C: 'MING', W1V: 'MING'};
const WQC_TOKENS = {紫: '紫微', 机: '天機', 日: '太陽', 武: '武曲', 同: '天同', 廉: '廉貞', 府: '天府', 月: '太陰', 贪: '貪狼', 巨: '巨門',
    相: '天相', 梁: '天梁', 杀: '七殺', 破: '破軍', 昌: '文昌', 曲: '文曲', 禄: '祿存', 羊: '擎羊', 陀: '陀羅', 火: '火星', 铃: '鈴星'};
const W1C_TOKENS = {紫: '紫微', 机: '天機', 日: '太陽', 武: '武曲', 同: '天同', 貞: '廉貞', 府: '天府', 月: '太陰', 陰: '太陰', 貪: '貪狼',
    巨: '巨門', 相: '天相', 梁: '天梁', 殺: '七殺', 破: '破軍', 昌: '文昌', 曲: '文曲', 存: '祿存', 祿: '祿存', 馬: '天馬', 羊: '擎羊',
    陀: '陀羅', 火: '火星', 鈴: '鈴星'};
export const GRADES7 = ['廟', '旺', '得地', '利益', '平和', '不得地', '落陷'];

// Crosswalk classes of the frozen wave-2 matrix §C, used only to detect contradictions. 嫌 is a verse word, not a grade
// (wave-3 polarityRule), so it is left unclassified here.
const CLASS = {};
for (const w of ['廟', '入廟', '庙', '旺', '旺地', '旺宮', '得地', '得垣', '地', '初升', '升殿', '日麗中天', 'miếu', 'vượng', 'đắc']) CLASS[w] = '+';
for (const w of ['利', '利益', 'lợi']) CLASS[w] = '+?';
for (const w of ['平', '平和', '和平', '偏垣', '西沒', 'bình hòa', 'bình thường']) CLASS[w] = '0';
for (const w of ['不得地']) CLASS[w] = '0?';
for (const w of ['陷', '陷地', '陷宮', '失陷', '落陷', '失輝', 'hãm']) CLASS[w] = '-';
/** Components of a recorded label, by the frozen comparison rule; null when the cell is unusable. */
export function components(label) {
    if (typeof label !== 'string' || !label.trim()) return null;
    if (label.includes('?') || label.includes('無標')) return null;
    const parts = label.replace(/\([^)]*\)/g, '').split(/[\/;]/).map((s) => s.trim()).filter((s) => s && s !== '閑');
    return parts.length ? parts : null;
}
export function polarity(label) {
    const parts = components(label);
    if (!parts) return null;
    const classes = [...new Set(parts.map((p) => CLASS[p] ?? '?'))];
    return classes.length === 1 ? classes[0] : 'MIXED';
}
export const hard = (a, b) => (a === '+' && b === '-') || (a === '-' && b === '+');

/** Re-parse the WS2 十二宮廟旺 chart (simplified characters, branch labels printed). */
export function parseWqc(source) {
    const lines = source.split('\n'), start = lines.findIndex((l) => l.startsWith('@@ rev=1963110 lines=517-565'));
    if (start < 0) throw Error('WQC_CHART_NOT_FOUND');
    const header = lines[start + 1].split('|').map((s) => s.trim());
    const cols = header.slice(2, 9).map((g) => (g === '庙' ? '廟' : g));
    if (JSON.stringify(cols) !== JSON.stringify(GRADES7)) throw Error('WQC_HEADER ' + cols);
    const rows = {}, extras = [];
    let block = [];
    const flush = () => {
        if (!block.length) return;
        const branch = block.map(({cells}) => cells[1]).find((c) => HAN.includes(c));
        if (!branch) throw Error('WQC_ROW_WITHOUT_BRANCH');
        const grades = {};
        for (let c = 0; c < 7; c += 1) for (const ch of block.map(({cells}) => cells[c + 2] || '').join('')) {
            const star = WQC_TOKENS[ch];
            if (!star) { extras.push({branch, char: ch}); continue; }
            (grades[star] ||= []).push(GRADES7[c]);
        }
        rows[branch] = {grades, lines: block.map(({n}) => n)};
        block = [];
    };
    for (let i = start + 3; i < lines.length; i += 1) {
        const l = lines[i];
        if (l.startsWith(' ---')) { flush(); continue; }
        if (!l.startsWith('|')) { flush(); break; }
        block.push({n: i + 1, cells: l.split('|').map((s) => s.replace(/\s+/g, ''))});
    }
    flush();
    if (Object.keys(rows).length !== 12) throw Error('WQC_ROW_COUNT ' + Object.keys(rows).length);
    return {rows, extras};
}

/** Re-parse the W1C chart transcription (Ming, single-pass AI read). */
export function parseW1c(source) {
    const lines = source.split('\n'), rows = {}, notes = [];
    lines.forEach((l, i) => {
        const m = /^ {2}([子丑寅卯辰巳午未申酉戌亥]): (廟 .*)$/.exec(l);
        if (!m) return;
        const branch = m[1], grades = {};
        for (const seg of m[2].split('|').map((s) => s.trim())) {
            const g = GRADES7.find((x) => seg === x || seg.startsWith(x + ' '));
            if (!g) throw Error('W1C_SEGMENT ' + seg);
            let body = seg.slice(g.length);
            if (/\(.*\)/.test(body)) notes.push({branch, grade: g, note: /\(([^)]*)\)/.exec(body)[1]});
            body = body.replace(/\([^)]*\)/g, '').replace(/—/g, '');
            const ambiguous = [...body.matchAll(/\[([^\]]+)\]/g)].map((x) => x[1].split('/'));
            body = body.replace(/\[[^\]]+\]/g, '');
            for (const ch of body.replace(/\s+/g, '')) {
                const star = W1C_TOKENS[ch];
                if (!star) throw Error('W1C_TOKEN ' + ch);
                (grades[star] ||= []).push(g);
                if (ch === '陰') notes.push({branch, grade: g, token: '陰', readAs: star});
            }
            for (const alt of ambiguous) notes.push({branch, grade: g, ambiguous: alt.map((c) => W1C_TOKENS[c])});
        }
        rows[branch] = {grades, line: i + 1};
    });
    if (Object.keys(rows).length !== 12) throw Error('W1C_ROW_COUNT');
    // An ambiguous token leaves every candidate star's cell ambiguous. Elimination within the row is reported as a
    // suggestion for the human reader, never used as a reading.
    const ambiguities = [];
    for (const n of notes.filter((x) => x.ambiguous)) {
        const absent = n.ambiguous.filter((s) => !rows[n.branch].grades[s]);
        for (const s of n.ambiguous) (rows[n.branch].ambiguous ||= {})[s] = n.grade;
        ambiguities.push({...n, eliminationSuggests: absent.length === 1 ? absent[0] : null, usedAsReading: false});
    }
    return {rows, notes: notes.filter((x) => !x.ambiguous), ambiguities};
}

/** A star's single grade in a parsed chart row, or a status explaining why there is none. */
function chartCell(row, star) {
    if (row.ambiguous?.[star]) return {label: null, status: 'AMBIGUOUS_TOKEN', candidates: [...(row.grades[star] || []), row.ambiguous[star]]};
    const g = row.grades[star];
    if (!g) return {label: null, status: 'MISSING_IN_ROW'};
    if (g.length > 1) return {label: null, status: 'DUPLICATE_IN_ROW', candidates: g};
    return {label: g[0], status: 'READ'};
}

/** A re-read cell and a frozen record agree when both give the same single grade, or both mark the cell uncertain. */
function sameReading(cell, frozen) {
    const f = typeof frozen === 'string' ? frozen.replace(/\([^)]*\)/g, '') : null;
    const frozenUncertain = !f || /[?\/]/.test(f);
    if (cell.status !== 'READ') return frozenUncertain || cell.status === 'MISSING_IN_ROW' && !f;
    return !frozenUncertain && f === cell.label;
}

const FOLD = {入廟: '廟', 庙: '廟', 旺地: '旺', 旺宮: '旺', 陷地: '陷', 陷宮: '陷', 和平: '平和'};
const LETTER_FAMILY = {M: '廟', V: '旺', Đ: '得地', B: '平和', H: '陷'};
/** Same-source evaluation of an RT-letter leaf against a J2 seat label: the leaf's word family, never a crosswalk. */
export function j2Result(label, grades) {
    const parts = components(label);
    if (!parts) return 'UNKNOWN';
    // A leaf listing three or more letters is the complement form of a negated word (不入廟 = every letter but M).
    // In J2's seven-grade vocabulary it means "not that word", so 不得地 / 利益 seats satisfy it.
    const negated = grades.length >= 3;
    const family = new Set((negated ? Object.keys(LETTER_FAMILY).filter((g) => !grades.includes(g)) : grades).map((g) => LETTER_FAMILY[g]));
    // A seat carrying the 閑 overlay stays pending Q-BR-01 part A when a reading of 閑 could change the result: the word
    // is the printed grade or 陷 (reading A3: 閑 = 陷). No reading A1–A4 makes a seat 廟/旺/得地/平和, so otherwise the
    // printed grade decides. (The polarity comparison drops 閑 only to detect contradictions.)
    // (For a complement leaf the family is the excluded word set, so the same test applies.)
    if (label.includes('閑') && (family.has('陷') || parts.some((p) => family.has(FOLD[p] ?? p)))) return 'OVERLAY';
    const hits = parts.map((p) => family.has(FOLD[p] ?? p) !== negated);
    return hits.every(Boolean) ? 'MATCH' : hits.some(Boolean) ? 'CONTESTED' : 'NO_MATCH';
}

function brightnessLeaves(tree, side, path = '$', out = []) {
    if (!tree || typeof tree !== 'object') return out;
    if (tree.op === 'brightness') out.push({side, path, star: tree.star, grades: tree.grades, target: tree.target});
    (tree.items || []).forEach((x, i) => brightnessLeaves(x, side, `${path}.items[${i}]`, out));
    return out;
}
function seatLabelLines(src) {
    const out = {};
    for (const m of src.matchAll(/^\s+(\w+): \{ lines: \[([\d, ]+)\], seats: \{([^}]*)\}/gm)) {
        out[m[1]] = {lines: m[2].split(',').map(Number), seats: Object.fromEntries([...m[3].matchAll(/([^\s:,]+): '([^']+)'/g)].map((x) => [x[1], x[2]]))};
    }
    return out;
}
// SEAT_LABELS letters as the Wave 1 packets wrote them, against the J2 printed label (after fold).
const SEAT_LETTER = {M: '廟', V: '旺', Đ: '得地', B: '平和', H: '陷', LI: '利益', BDD: '不得地'};

export function build() {
    const files = Object.fromEntries(Object.entries(INPUTS).map(([k, p]) => [k, text(p)]));
    const json = (k) => JSON.parse(files[k]);
    const rt = json('runtime'), matrix = json('matrix'), prov = json('provenance'), pWqc = json('profileWqc'), pW2 = json('profileW2');
    const wqc = parseWqc(files.ws2), w1c = parseW1c(files.w1c);
    const findings = [];

    // Independent checks of the parsed charts.
    for (const b of HAN) for (const [zh] of MAJORS) {
        const n = (wqc.rows[b].grades[zh] || []).length;
        if (n !== 1) findings.push({kind: 'WQC_MAJOR_NOT_ONCE_PER_ROW', star: zh, branch: b, count: n});
    }

    const cells = [];
    for (const [zh, id] of MAJORS) {
        const star = matrix.stars[zh], rtName = star.vn, t1Prov = prov.majorTable.t1[rtName]?.cells;
        for (let i = 0; i < 12; i += 1) {
            const b = HAN[i], box = String(i + 1), rtValue = rt[rtName]?.[box] ?? null;
            const t1 = star.matrices.T1?.cells[b] ?? null;
            const wq = chartCell(wqc.rows[b], zh), w1 = chartCell(w1c.rows[b], zh);
            const frozenWqc = star.matrices.WQC?.cells[b] ?? null, frozenW1c = star.matrices.W1C?.cells[b] ?? null;
            const profileWqc = pWqc.cells[id]?.[box]?.grade ?? null, profileW2 = pW2.cells[id]?.[box] ?? null;
            const recorded = (k) => star.matrices[k]?.cells[b] ?? null;
            const witnesses = {
                T1: {label: t1, polarity: polarity(t1), ref: star.matrices.T1?.loc},
                WQC: {label: wq.label, status: wq.status, candidates: wq.candidates, polarity: polarity(wq.label), ref: `${INPUTS.ws2}:${wqc.rows[b].lines.join(',')}`, reparse: 'THIS_PACKET'},
                W1C: {label: w1.label, status: w1.status, candidates: w1.candidates, polarity: polarity(w1.label), ref: `${INPUTS.w1c}:${w1c.rows[b].line}`, reparse: 'THIS_PACKET'},
                ...Object.fromEntries(['W2', 'W1V', 'WS3', 'WS1', 'V1', 'H1'].map((k) => [k, {label: recorded(k), polarity: polarity(recorded(k)), ref: star.matrices[k]?.loc ?? null, reparse: 'FROZEN_WAVE2_RECORD'}]))
            };
            // Cross-checks: re-parse vs frozen record, frozen T1 vs independent wave-3 T1, runtime vs T1, profiles vs record.
            const checks = {
                runtimeEqualsT1: RT_LETTER[t1] !== undefined && RT_LETTER[t1] === rtValue,
                t1EqualsWave3: t1Prov ? RT_LETTER[t1] === t1Prov[b] : null,
                wqcReparseEqualsFrozen: sameReading(wq, frozenWqc),
                w1cReparseEqualsFrozen: sameReading(w1, frozenW1c),
                wqcProfileEqualsReparse: (profileWqc ?? null) === (wq.label ?? null),
                w2ProfileEqualsFrozen: (profileW2?.grade ?? null) === (components(recorded('W2'))?.length === 1 ? components(recorded('W2'))[0] : profileW2?.grade ?? null)
            };
            for (const [k, ok] of Object.entries(checks)) if (ok === false) findings.push({kind: 'CHECK_FAILED', check: k, star: zh, branch: b,
                values: {rt: rtValue, t1, wqcReparse: wq.label, wqcFrozen: frozenWqc, w1cReparse: w1.label, w1cFrozen: frozenW1c, profileWqc, profileW2: profileW2?.grade ?? null}});

            const family = ['WQC', 'W1C', 'W2', 'W1V', 'WS3', 'WS1'];
            const usable = family.filter((k) => witnesses[k].polarity && witnesses[k].polarity !== 'MIXED' && witnesses[k].polarity !== '?');
            const hardWith = usable.filter((k) => hard(witnesses.T1.polarity, witnesses[k].polarity));
            const sameClass = usable.filter((k) => witnesses[k].polarity === witnesses.T1.polarity);
            const otherClass = usable.filter((k) => !hardWith.includes(k) && !sameClass.includes(k));
            // Witnesses are counted by source family, not one by one: the Qing layers are one family (wave-2 §A).
            const families = [...new Set(hardWith.map((k) => FAMILY[k]))];
            let disposition, reason;
            if (!checks.runtimeEqualsT1) [disposition, reason] = ['INSUFFICIENT_EVIDENCE', 'RUNTIME_DIFFERS_FROM_T1'];
            else if (hardWith.length && sameClass.length) [disposition, reason] = ['INSUFFICIENT_EVIDENCE', 'QUANSHU_FAMILY_SPLIT'];
            else if (hardWith.length === 1) [disposition, reason] = ['INSUFFICIENT_EVIDENCE', 'SINGLE_WITNESS_CONFLICT'];
            else if (families.length === 1) [disposition, reason] = ['INSUFFICIENT_EVIDENCE', `SINGLE_FAMILY_CONFLICT_${families[0]}`];
            else if (hardWith.length) [disposition, reason] = ['OWNER_DECISION_REQUIRED', 'TRADITION_DIFFERENCE'];
            else if (otherClass.length) [disposition, reason] = ['SOURCE_VARIANT', 'NON_POLAR_CLASS_DIFFERENCE'];
            else if (sameClass.length) [disposition, reason] = ['SOURCE_CONFIRMED', 'ALL_USABLE_SAME_POLARITY'];
            else [disposition, reason] = ['INSUFFICIENT_EVIDENCE', 'NO_USABLE_QUANSHU_WITNESS'];
            // SOURCE_CONFIRMED is scoped: the runtime value is T1's, and no 全書 witness contradicts its polarity.
            // It never means that a 全書 source gives the same grade (the scales are not equated).
            const confirmationScope = disposition === 'SOURCE_CONFIRMED' ? 'T1_VALUE_AND_CROSS_TRADITION_POLARITY_ONLY' : null;
            const notes = [];
            if (hardWith.some((k) => /閑/.test(witnesses[k].label || ''))) notes.push('A conflicting W2 label carries the unglossed 閑 overlay; it is dropped for polarity only.');
            if (disposition === 'OWNER_DECISION_REQUIRED' && ['WQC', 'W1C'].every((k) => !hardWith.includes(k))) notes.push('Neither 7-grade chart conflicts; the conflict rests on prose (W2) and verse-table (W1V) layers.');
            const limits = ['T1_TEXT_LAYER_ONLY_PAGE_IMAGE_NOT_CHECKED', 'T1_EDITION_NOT_HISTORICALLY_AUTHENTICATED', 'W1C_SINGLE_PASS_AI_READ', 'WQC_QING_DIGITAL_TRANSCRIPTION_SAME_FAMILY_AS_W2_WS1_WS3'];
            if (wq.status !== 'READ') limits.push('WQC_CELL_' + wq.status);
            if (w1.status !== 'READ') limits.push('W1C_CELL_' + w1.status);
            cells.push({
                cellId: `${id}:${VN[i]}`, starId: id, star: zh, branch: VN[i], branchHan: b, box: i + 1, runtime: rtValue,
                witnesses, checks, t1Profile: checks.runtimeEqualsT1 ? 'RUNTIME_EQUALS_T1' : 'RUNTIME_DIFFERS_FROM_T1',
                comparison: {hardConflictWith: hardWith, samePolarityAs: sameClass, otherPolarityAs: otherClass,
                    missing: family.filter((k) => !usable.includes(k)), internalQuanshuSplit: usable.some((a) => usable.some((c) => hard(witnesses[a].polarity, witnesses[c].polarity)))},
                disposition, dispositionReason: reason, confirmationScope, notes, limits, schoolConvention: 'T1_TAN_BIEN_PROFILE (runtime); 全書 family values are a separate tradition, not a correction',
                p2Effect: []
            });
        }
    }

    // M3 Wave 1 brightness leaves, evaluated under T1 (runtime letters) and under J2's own seat table (W2 cells).
    const seat = {...seatLabelLines(files.wave1aSrc), ...seatLabelLines(files.wave1bSrc)};
    const units = [...json('wave1a').units, ...json('wave1b').units];
    const j2Lines = files.j2.split('\n');
    const handoff = [];
    for (const u of units) {
        const leaves = [...brightnessLeaves(u.condition, 'condition'), ...brightnessLeaves(u.exclusion, 'exclusion')];
        const d1 = (u.blockers || []).some((x) => /^D-1\b/.test(x));
        if (!leaves.length && !d1) continue;
        const evaluated = leaves.map((leaf) => {
            const zh = ZH_BY_ID[leaf.star], rtName = matrix.stars[zh].vn;
            const per = HAN.map((b, i) => {
                const t1 = leaf.grades.includes(rt[rtName][String(i + 1)]) ? 'MATCH' : 'NO_MATCH';
                const j2 = j2Result(matrix.stars[zh].matrices.W2?.cells[b] ?? null, leaf.grades);
                return {branch: VN[i], t1, j2, j2Label: matrix.stars[zh].matrices.W2?.cells[b] ?? null};
            });
            const pick = (k, v) => per.filter((r) => r[k] === v).map((r) => r.branch);
            // When the host's own table grades no seat with the leaf's word (e.g. 巨門 or 武曲 陷), the leaf has no
            // referent in its own source: which seats the word means is a reading question (cf. Q-BR-01 part B).
            const ownTableHasWord = per.some((r) => r.j2 === 'MATCH' || r.j2 === 'CONTESTED');
            return {...leaf, starHan: zh, ownTableHasWord,
                t1: {match: pick('t1', 'MATCH'), noMatch: pick('t1', 'NO_MATCH')},
                j2SeatTable: {match: pick('j2', 'MATCH'), noMatch: pick('j2', 'NO_MATCH'), unknown: pick('j2', 'UNKNOWN'), contested: pick('j2', 'CONTESTED'),
                    overlayPendingQbr01A: pick('j2', 'OVERLAY'),
                    // Seat rows only: SEAT_LABELS lines that are also W2 position lines (excludes general clauses such as J2:368).
                    lines: seat[leaf.star]?.lines.filter((n) => matrix.stars[zh].matrices.W2.loc.some((x) => x === `W2 L${n}`)) ?? null},
                decisiveBranches: per.filter((r) => r.t1 !== r.j2).map((r) => ({branch: r.branch, t1: r.t1, j2: r.j2, j2Label: r.j2Label}))};
        });
        const otherBlockers = (u.blockers || []).filter((x) => !/^D-1\b/.test(x));
        const otherNotComputable = (u.notComputable || []).filter((x) => !/SCH\.BRIGHTNESS/.test(x));
        const line = u.locator?.line, word = /廟|旺|陷|得地|平/.exec(u.clause || '')?.[0] ?? null;
        handoff.push({unitId: u.unitId, starId: u.starId, encodeStatus: u.encodeStatus, kind: u.kind, clause: u.clause,
            locator: u.locator ? {source: u.locator.source, line, lfLineSha256: sha(j2Lines[line - 1] ?? '')} : null,
            clauseGradeWord: word, leaves: evaluated, blockers: u.blockers, otherBlockers, otherNotComputable,
            brightnessForm: leaves.length ? 'BRIGHTNESS_LEAF' : 'SEAT_LABEL_ROW_GRADE_AS_CONDITION',
            referentRulingRequired: evaluated.some((l) => !l.ownTableHasWord),
            overlayDependent: evaluated.some((l) => l.j2SeatTable.overlayPendingQbr01A.length > 0),
            implementableAfterD1: otherBlockers.length === 0 && otherNotComputable.length === 0 && evaluated.every((l) => l.ownTableHasWord && !l.j2SeatTable.overlayPendingQbr01A.length),
            decisive: evaluated.some((l) => l.decisiveBranches.length > 0)});
        for (const l of evaluated) for (const d of l.decisiveBranches) {
            const c = cells.find((x) => x.starId === l.star && x.branch === d.branch);
            if (c && !c.p2Effect.includes(u.unitId)) c.p2Effect.push(u.unitId);
        }
    }
    // The J2 seat rows the units cite and the W2 profile cells are the same lines (checked, not assumed).
    // Seat by seat: the frozen W2 label (閑 dropped, folded) equals the SEAT_LABELS letter, and unmarked seats are absent.
    for (const [id, {lines, seats}] of Object.entries(seat)) {
        const w2 = matrix.stars[ZH_BY_ID[id]].matrices.W2;
        const loc = w2.loc.map((x) => Number(/L(\d+)/.exec(x)[1]));
        if (!lines.some((n) => loc.includes(n))) findings.push({kind: 'SEAT_TABLE_NOT_W2_LINES', starId: id, seatLines: lines, w2Lines: loc});
        HAN.forEach((b, i) => {
            const parts = components(w2.cells[b] ?? null), letter = seats[VN[i]];
            const printed = parts?.length === 1 ? (FOLD[parts[0]] ?? parts[0]) : null;
            if ((printed ?? null) !== (letter ? SEAT_LETTER[letter] : null)) findings.push({kind: 'SEAT_LABEL_DIFFERS_FROM_W2', starId: id, branch: VN[i], w2: w2.cells[b] ?? null, seatLabel: letter ?? null});
        });
    }

    // The eight supporting runtime rows (D-6), with this packet's chart re-reads where the charts grade them.
    const SUPPORT = {'Văn Xương': '文昌', 'Văn Khúc': '文曲', 'Lộc Tồn': '祿存', 'Thiên Mã': '天馬', 'Hóa Kỵ': '化忌', 'Hóa Lộc': null, 'Hóa Quyền': null, 'Hóa Khoa': null};
    const supportingRows = Object.entries(SUPPORT).map(([rtName, zh]) => {
        const frozen = prov.supportingRows.find((r) => r.runtimeKey === rtName);
        const cellsRt = rt[rtName] ? Object.fromEntries(Object.entries(rt[rtName]).map(([k, v]) => [VN[Number(k) - 1], v])) : null;
        const reread = zh ? Object.fromEntries(HAN.map((b, i) => [VN[i], {WQC: chartCell(wqc.rows[b], zh), W1C: chartCell(w1c.rows[b], zh)}])) : null;
        let hardVsWqc = 0, gradedByWqc = 0;
        if (reread && cellsRt) for (let i = 0; i < 12; i += 1) {
            const r = cellsRt[VN[i]], w = reread[VN[i]].WQC.label;
            if (w) gradedByWqc += 1;
            const rp = r ? ({M: '+', V: '+', Đ: '+', B: '0', H: '-'}[r]) : null;
            if (rp && w && hard(rp, polarity(w))) hardVsWqc += 1;
        }
        return {runtimeKey: rtName, zh, runtimeCells: cellsRt, runtimeCellCount: cellsRt ? Object.keys(cellsRt).length : 0,
            frozenVerdict: frozen?.verdict ?? frozen?.classification ?? null, chartReread: reread,
            hardConflictsVsWqcReread: hardVsWqc, branchesGradedByWqcReread: gradedByWqc,
            disposition: 'INSUFFICIENT_EVIDENCE', d6: 'NO_SINGLE_SOURCE_FOR_ROW'};
    });

    const count = (f) => cells.filter(f).length;
    const counts = {
        cells: cells.length,
        runtimeEqualsT1: count((c) => c.checks.runtimeEqualsT1),
        hardT1vsWqc: count((c) => c.comparison.hardConflictWith.includes('WQC')),
        hardT1vsW1c: count((c) => c.comparison.hardConflictWith.includes('W1C')),
        hardT1vsW2: count((c) => c.comparison.hardConflictWith.includes('W2')),
        hardT1vsAnyQuanshu: count((c) => c.comparison.hardConflictWith.length > 0),
        w1cVsWqcPolarityReversal: count((c) => hard(c.witnesses.W1C.polarity, c.witnesses.WQC.polarity)),
        dispositions: Object.fromEntries(['SOURCE_CONFIRMED', 'SOURCE_VARIANT', 'TRANSCRIPTION_ERROR_CONFIRMED', 'INSUFFICIENT_EVIDENCE', 'OWNER_DECISION_REQUIRED'].map((d) => [d, count((c) => c.disposition === d)])),
        wave1D1OrBrightnessUnits: handoff.length,
        wave1BrightnessLeafUnits: handoff.filter((h) => h.leaves.length).length,
        wave1SeatLabelRowUnits: handoff.filter((h) => !h.leaves.length).length,
        wave1DecisiveUnits: handoff.filter((h) => h.decisive).length,
        wave1ImplementableAfterD1: handoff.filter((h) => h.implementableAfterD1).length,
        wave1ReferentRulingRequired: handoff.filter((h) => h.referentRulingRequired).length
    };
    return {
        schemaVersion: 'b3.v3-d1-d6-brightness-authority/1',
        status: {decision: 'PROPOSAL_NOT_ADOPTED', runtimeChange: 'NONE', sourceAuthentication: 'UNRESOLVED', expertReview: 'NONE'},
        inputs: Object.entries(INPUTS).map(([key, path]) => ({key, path, sha256: sha(files[key])})),
        method: {
            reparsed: ['WQC (WS2 rev 1963110 chart, simplified characters, branch labels printed)', 'W1C (Ming NAJ 冊1 f88L-89R, single-pass AI transcription)'],
            recordedNotReparsed: ['T1 (frozen wave-2 record, checked against the independent wave-3 T1 parse)', 'W2', 'W1V', 'WS3', 'WS1', 'V1', 'H1'],
            polarityRule: 'Frozen wave-2 §C crosswalk classes; a hard conflict needs + against −. 利益, 不得地 and 平和 never make one. The crosswalk detects contradictions only; it does not equate grades.',
            dispositionRule: {
                OWNER_DECISION_REQUIRED: 'T1 (= runtime) hard-conflicts with two or more 全書-family witnesses and no usable 全書 witness shares T1 polarity: a tradition difference that only a profile choice settles.',
                INSUFFICIENT_EVIDENCE: 'Hard conflict while the 全書 family is itself split (QUANSHU_FAMILY_SPLIT) or rests on one witness (SINGLE_WITNESS_CONFLICT); runtime differs from T1; or no 全書 witness is usable.',
                SOURCE_VARIANT: 'No hard conflict, but some 全書 witness is in a different crosswalk class (e.g. + vs 0 or +?).',
                SOURCE_CONFIRMED: 'Every usable 全書 witness shares T1 polarity.',
                TRANSCRIPTION_ERROR_CONFIRMED: 'A frozen research transcription contradicts an unambiguous re-read of the same committed text.'
            }
        },
        counts, findings, w1cAmbiguities: w1c.ambiguities, w1cNotes: w1c.notes, wqcUnmappedTokens: wqc.extras,
        cells, supportingRows, wave1Handoff: handoff
    };
}

export const MATRIX = 'MATRIX.md';
const show = (w) => w.label ?? (w.status && w.status !== 'READ' ? `(${w.status})` : '—');
/** Human-readable rendering of the generated JSON. Generated; do not edit by hand. */
export function render(d) {
    const out = ['# D-1/D-6 brightness evidence matrix (generated)', '',
        `Generated by \`build.mjs\` from [${OUTPUT}](${OUTPUT}). Do not edit by hand. Labels are each witness's own words. RT = runtime \`starStatus.json\`. WQC and W1C are this packet's re-reads; the other columns are the frozen wave-2 records.`, '',
        '## Counts', '', '| Measure | Value |', '| --- | --- |',
        ...Object.entries(d.counts).flatMap(([k, v]) => typeof v === 'object' ? Object.entries(v).map(([a, b]) => `| ${k}.${a} | ${b} |`) : [`| ${k} | ${v} |`]), '',
        '## Disputed cells', '', '| Cell | RT | T1 | WQC | W1C | W2 | Hard conflict with | Same polarity as T1 | Disposition | Wave 1 units affected |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
    for (const c of d.cells.filter((x) => x.comparison.hardConflictWith.length)) out.push(`| ${c.star} ${c.branchHan} (${c.branch}) | ${c.runtime} | ${c.witnesses.T1.label} | ${show(c.witnesses.WQC)} | ${show(c.witnesses.W1C)} | ${c.witnesses.W2.label ?? '—'} | ${c.comparison.hardConflictWith.join(', ')} | ${c.comparison.samePolarityAs.join(', ') || '—'} | ${c.disposition} (${c.dispositionReason}) | ${c.p2Effect.length} |`);
    for (const [zh] of MAJORS) {
        const rows = d.cells.filter((c) => c.star === zh);
        out.push('', `## ${zh} (${rows[0].starId})`, '', '| Branch | RT | T1 | WQC | W1C | W2 | W1V | WS3 | Disposition | Wave 1 units affected |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
        for (const c of rows) out.push(`| ${c.branchHan} ${c.branch} | ${c.runtime} | ${c.witnesses.T1.label} | ${show(c.witnesses.WQC)} | ${show(c.witnesses.W1C)} | ${c.witnesses.W2.label ?? '—'} | ${c.witnesses.W1V.label ?? '—'} | ${c.witnesses.WS3.label ?? '—'} | ${c.disposition} | ${c.p2Effect.join(', ') || '—'} |`);
    }
    out.push('', '## Supporting runtime rows (D-6)', '', 'The re-read columns cover only the 十二宮廟旺 chart. The 祿權科忌 charts (WS2 L489–513; W1C f88R), which give 忌 phrases per cell, were not re-read here; their frozen wave-2 record stands (e.g. a hard conflict at 卯 for 化忌).', '', '| Row | Runtime cells | Frozen verdict | Branches the WQC re-read grades | Hard conflicts vs WQC re-read | Disposition |', '| --- | --- | --- | --- | --- | --- |');
    for (const r of d.supportingRows) out.push(`| ${r.runtimeKey}${r.zh ? ` (${r.zh})` : ''} | ${r.runtimeCellCount} | ${r.frozenVerdict ?? '—'} | ${r.zh ? r.branchesGradedByWqcReread : 'no chart row'} | ${r.zh ? r.hardConflictsVsWqcReread : '—'} | ${r.disposition} |`);
    out.push('', '## Wave 1 units blocked by D-1', '', 'T1 = runtime letters; J2 = the unit\'s own J2 seat table (same source as the clause). "Decisive" = branches where the two give different results.', '',
        '| Unit | Status | Form | Grades | T1 match | J2 match | J2 unknown | J2 閑 pending Q-BR-01 A | Decisive branches | Other blockers |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const u of d.wave1Handoff) {
        const l = u.leaves[0];
        const others = [...u.otherBlockers, ...u.otherNotComputable].length;
        out.push(`| ${u.unitId} | ${u.encodeStatus} | ${u.brightnessForm}${u.leaves.length > 1 ? ` ×${u.leaves.length}` : ''} | ${l ? l.side + ' ' + l.grades.join('') : '—'} | ${l ? l.t1.match.join(' ') : '—'} | ${l ? l.j2SeatTable.match.join(' ') : '—'} | ${l ? l.j2SeatTable.unknown.join(' ') || '—' : '—'} | ${l ? l.j2SeatTable.overlayPendingQbr01A.join(' ') || '—' : '—'} | ${l ? l.decisiveBranches.map((x) => x.branch).join(' ') || '—' : '—'} | ${others ? others : 'none'}${u.referentRulingRequired ? ' + referent ruling' : ''}${u.overlayDependent ? ' + Q-BR-01 A' : ''} |`);
    }
    return out.join('\n') + '\n';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const data = build(), content = serialize(data), md = render(data);
    if (process.argv.includes('--check')) {
        if (text(DIR + '/' + OUTPUT) !== content) throw Error('Stale ' + OUTPUT);
        if (text(DIR + '/' + MATRIX) !== md) throw Error('Stale ' + MATRIX);
    } else { writeFileSync(resolve(HERE, OUTPUT), content); writeFileSync(resolve(HERE, MATRIX), md); }
}
