// Research-only generator for the P2 impact layer of the D-1/D-6 brightness decision package. It uses committed repository files
// only (no Tân Biên text): derived-juan2.txt, the three brightness profiles, the real engine, the inactive createD1Hook, the release
// artifact and this folder's p2-notes.json. It writes p2-impact.json, witnesses.json, P2_IMPACT.md and CHART_WITNESSES.md only with
// --write; without it (and from validate.mjs) it rebuilds them in memory for comparison.
//
// W2 options are evaluated by the production createD1Hook with a SYNTHETIC in-memory approval of w2-iztro-juan2 (covering
// INF-W2-FOLD-01) and the J2 binding set to adopted, on a copy of each real chart whose function palace is relabelled 'menh'. That
// simulates the unresolved "DK.D1 extension to P2 palace units"; nothing is approved, adopted, registered or served.
//   node docs/knowledge/research/d1-d6-brightness-decision/build-p2.mjs          (check: exits 1 if a committed output differs)
//   node docs/knowledge/research/d1-d6-brightness-decision/build-p2.mjs --write  (regenerate the four outputs)
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname, relative, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../..');
const DIR = relative(ROOT, HERE).replaceAll('\\', '/');
const sha = (t) => createHash('sha256').update(t).digest('hex');
const text = (p) => readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = (p) => JSON.parse(text(p));
const ser = (x) => JSON.stringify(x, null, 2) + '\n';
export const BASELINE = '9c85cdc37ec267e92b21949a04abdbf3c27f02fd';
export const OUTPUTS = {p2: 'p2-impact.json', witnesses: 'witnesses.json', p2Md: 'P2_IMPACT.md', witnessesMd: 'CHART_WITNESSES.md'};
const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const BRN = ['', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const PROFILES = ['W2_FOLD', 'W2_FOLD_DN', 'W2_FOLD_P2', 'W2_RAW', 'T1', 'WQC', 'AGREE'];
/** The rule the owner chose for P2 (OD-D1D6-P2-01 option B with Q3, clarified by OD-D1D6-P2-01a: every leaf at a 閑 seat is UNRESOLVED). */
export const DECIDED_PROFILE = 'W2_FOLD_P2';

// The 27 BLOCKED_D1 cells: [palace, star, J2 entry line, grade-keyed clauses]. A clause is located in its J2 line by a short quote
// of its grade-keyed opening (first occurrence) and its length in characters; only the quote is stored here, the full clause is
// hashed in the output. words: grade words of the clause (入廟 → 廟; 廟旺 → 廟 or 旺; 陷地/陷宮 → 陷). other: a non-brightness
// operand inside the same clause (null = none). The clause split is a research reading of the J2 entries (independent AI audit, re-checked at integration).
export const CELLS = [
    ["phu_mau", "cu_mon", 830, [
        {line: 830, quote: "巨門陷地傷克棄祖過房", length: 10, words: ["陷"], polarity: "-", other: null}]],
    ["dien_trach", "thai_am", 774, [
        {line: 774, quote: "太陰入廟田多", length: 6, words: ["廟"], polarity: "+", other: null},
        {line: 774, quote: "陷地加忌及羊陀火鈴空", length: 14, words: ["陷"], polarity: "-", other: "D-3 化忌 (加忌) + 羊陀火鈴空劫 rider; conjunction/disjunction of 加…及… not ruled"}]],
    ["dien_trach", "tham_lang", 775, [
        {line: 775, quote: "貪狼陷宮退祖一世田少", length: 10, words: ["陷"], polarity: "-", other: null},
        {line: 775, quote: "廟旺有祖業", length: 13, words: ["廟","旺"], polarity: "mixed", other: null}]],
    ["dien_trach", "cu_mon", 776, [
        {line: 776, quote: "巨門廟旺橫發置買", length: 8, words: ["廟","旺"], polarity: "+", other: null},
        {line: 776, quote: "陷地無分", length: 10, words: ["陷"], polarity: "-", other: null}]],
    ["quan_loc", "thai_am", 746, [
        {line: 746, quote: "太陰入廟多貴", length: 6, words: ["廟"], polarity: "+", other: null},
        {line: 746, quote: "陷地氣高橫破難顯達", length: 9, words: ["陷"], polarity: "-", other: null}]],
    ["quan_loc", "tham_lang", 747, [
        {line: 747, quote: "貪狼入廟遇火鈴武職掌", length: 12, words: ["廟"], polarity: "+", other: "遇火鈴 (火星/鈴星 meeting; 遇 geometry not ruled)"},
        {line: 747, quote: "陷宮貪汙之官", length: 6, words: ["陷"], polarity: "-", other: null}]],
    ["quan_loc", "cu_mon", 748, [
        {line: 748, quote: "巨門入廟武職權貴", length: 14, words: ["廟"], polarity: "mixed", other: "武職/文人 occupation split is not chart-computable"},
        {line: 749, quote: "陷宮遭悔吝", length: 5, words: ["陷"], polarity: "-", other: null}]],
    ["quan_loc", "thien_co", 739, [
        {line: 739, quote: "天機入廟權貴", length: 6, words: ["廟"], polarity: "+", other: null},
        {line: 739, quote: "陷宮退官失職", length: 11, words: ["陷"], polarity: "-", other: null}]],
    ["no_boc", "thai_duong", 715, [
        {line: 715, quote: "太陽入廟旺主發", length: 7, words: ["廟","旺"], polarity: "+", other: null},
        {line: 715, quote: "陷宮無分", length: 9, words: ["陷"], polarity: "-", other: null}]],
    ["no_boc", "thai_am", 720, [
        {line: 720, quote: "太陰廟地得力成行", length: 8, words: ["廟"], polarity: "+", other: null},
        {line: 720, quote: "陷地全無", length: 4, words: ["陷"], polarity: "-", other: null}]],
    ["no_boc", "tham_lang", 721, [
        {line: 721, quote: "陷地全無", length: 4, words: ["陷"], polarity: "-", other: null}]],
    ["no_boc", "cu_mon", 722, [
        {line: 722, quote: "巨門入廟早年不得力", length: 18, words: ["廟"], polarity: "-", other: null}]],
    ["no_boc", "thien_co", 714, [
        {line: 714, quote: "天機入廟得力", length: 6, words: ["廟"], polarity: "+", other: null},
        {line: 714, quote: "陷空怨主", length: 4, words: ["陷"], polarity: "-", other: "空 operand (陷空) identity undefined (HAO_KHONGVONG / 空)"}]],
    ["no_boc", "pha_quan", 726, [
        {line: 726, quote: "破軍入廟得力", length: 6, words: ["廟"], polarity: "+", other: null},
        {line: 726, quote: "陷宮招怨背主", length: 6, words: ["陷"], polarity: "-", other: null}]],
    ["thien_di", "thai_am", 695, [
        {line: 695, quote: "太陰入廟出外遇貴發財", length: 10, words: ["廟"], polarity: "+", other: null},
        {line: 695, quote: "陷宮招是非", length: 5, words: ["陷"], polarity: "-", other: null}]],
    ["thien_di", "pha_quan", 701, [
        {line: 701, quote: "入廟在外崢嶸", length: 6, words: ["廟"], polarity: "+", other: null}]],
    ["tat_ach", "thai_am", 672, [
        {line: 672, quote: "太陰廟旺無災", length: 6, words: ["廟","旺"], polarity: "+", other: null},
        {line: 672, quote: "陷地災多主勞傷之癥", length: 9, words: ["陷"], polarity: "-", other: null}]],
    ["tat_ach", "thien_co", 666, [
        {line: 666, quote: "陷地頭面破相", length: 6, words: ["陷"], polarity: "-", other: null}]],
    ["tai_bach", "thai_duong", 637, [
        {line: 637, quote: "太陽入廟豐足", length: 6, words: ["廟"], polarity: "+", other: null},
        {line: 637, quote: "陷宮勞碌不遂", length: 6, words: ["陷"], polarity: "-", other: null}]],
    ["tai_bach", "thai_am", 644, [
        {line: 644, quote: "太陰入廟富足倉箱", length: 8, words: ["廟"], polarity: "+", other: null},
        {line: 644, quote: "陷宮成敗不聚", length: 6, words: ["陷"], polarity: "-", other: null}]],
    ["tai_bach", "tham_lang", 645, [
        {line: 645, quote: "貪狼廟旺橫發", length: 6, words: ["廟","旺"], polarity: "+", other: null},
        {line: 645, quote: "陷地貧窮", length: 4, words: ["陷"], polarity: "-", other: null}]],
    ["tai_bach", "thien_luong", 649, [
        {line: 649, quote: "入廟上等富貴", length: 6, words: ["廟"], polarity: "+", other: null},
        {line: 649, quote: "陷宮辛勤求財度日", length: 8, words: ["陷"], polarity: "-", other: null}]],
    ["tu_tuc", "tham_lang", 616, [
        {line: 616, quote: "貪狼廟旺二人", length: 11, words: ["廟","旺"], polarity: "mixed", other: null}]],
    ["huynh_de", "tham_lang", 562, [
        {line: 562, quote: "貪狼廟旺二人", length: 6, words: ["廟","旺"], polarity: "+", other: null},
        {line: 562, quote: "陷地宜各胞", length: 5, words: ["陷"], polarity: "-", other: null}]],
    ["huynh_de", "cu_mon", 563, [
        {line: 563, quote: "巨門廟旺二人", length: 6, words: ["廟","旺"], polarity: "+", other: null},
        {line: 563, quote: "陷地", length: 10, words: ["陷"], polarity: "-", other: null}]],
    ["huynh_de", "thien_co", 555, [
        {line: 555, quote: "天機廟旺有二人", length: 7, words: ["廟","旺"], polarity: "+", other: null},
        {line: 555, quote: "陷地", length: 8, words: ["陷"], polarity: "-", other: "陷地 follows 與巨門同二人: host vs pair scope of 陷地 is a reading choice"}]],
    ["huynh_de", "thien_luong", 565, [
        {line: 565, quote: "天梁廟旺二人和順", length: 8, words: ["廟","旺"], polarity: "+", other: null},
        {line: 565, quote: "陷宮全無", length: 4, words: ["陷"], polarity: "-", other: null}]],
];

export const CLASS_LEGEND = {1: 'D-1 only (an executable solo-seat clause with no other operand; still needs the DK.D1 P2 extension and runtime activation)',
    2: 'D-1 + another ruling', 3: 'source too ambiguous (no referent for the word in the bound table)', 4: 'no executable source-backed condition under this option',
    5: 'already RELEASED but not runtime-served'};
const PROFILE_TEXT = {
    W2_FOLD: 'w2-iztro-juan2 v1, SYNTHETIC approval covering INF-W2-FOLD-01, J2 binding adopted (D1-B), via createD1Hook on a chart copy with the function palace relabelled menh (simulates the unresolved DK.D1 P2 extension); BR-CONTEST/1 agreement, Q-BR-01a overlay held, R13 no-referent held; Thai Duong DN_GRADE_OPEN',
    W2_FOLD_DN: 'W2_FOLD plus DN-COMBINED (S2) extended to the P2 palace (decides Thai Duong only at Tý/Ngọ hours)',
    W2_FOLD_P2: 'DECIDED P2 RULE (owner decision OD-D1D6-P2-01 option B with Q1a-Q1e and Q3, clarified by OD-D1D6-P2-01a): W2_FOLD_DN with the strict 閑 rule, every brightness leaf at a seat carrying the 閑 overlay is UNRESOLVED (OVERLAY_PENDING_QBR01A); the printed base grade of a 閑 seat is never used. DN-COMBINED for Nô Bộc / Tài Bạch is decided by Q3, so it is not counted as a further ruling',
    W2_RAW: 'w2-iztro-juan2 approved WITHOUT the fold (covers [])',
    T1: 'rt-engine-convention table (= engine display = Tân Biên T1 §3), word map 廟→M 旺→V 陷→H (d1-options D1-C style, cross-profile for J2 clauses)',
    WQC: 'wqc-qing-ws2 comparison table, 陷→落陷; INFERRED cells UNRESOLVED (d1-options rule)',
    AGREE: 'decided only where W2_FOLD, T1 and WQC give the same result',
};
const CROSS = {T1: 'Q-BR-01C cross-profile binding (T1 table on a J2 clause; D1-C)', WQC: 'Q-BR-01C cross-profile binding + WQC registration (Q-BR-03/INF-WQC-01)', AGREE: 'Q-BR-01C cross-profile agreement rule'};
const CAST = 'solarToLunar(day, month, year) -> hourBranchIndex(hour) -> calculateTuVi(canIndex, chiIndex, lunarDay, lunarMonth, hourBranch, gender, isLeapMonth) -> normalizeChart({tuviInfo, lunarInfo, input:{}})';
const GRID = 'solar days 15, 3 and 25 × years 1984-1995 × months 1-12 × hours 0/6/12/18 × gender -1/+1 (day-15 subset = the frozen 1,152-chart grid)';

export function gridInputs() {
    const inputs = [];
    for (const day of [15, 3, 25]) for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++) for (const hour of [0, 6, 12, 18]) for (const gender of [-1, 1]) inputs.push({day, month, year, hour, gender});
    return inputs;
}

/** Clause classification per profile (the independent audit's rule, unchanged; same thresholds as chinhtinh-d1/d1-options.mjs). */
function clauseStatus(k, p, star) {
    const v = k.perProfile[p];
    const needs = [];
    if (k.otherOperands) needs.push(`non-D-1 operand: ${k.otherOperands}`);
    if (p === 'W2_FOLD_DN' && star === 'thai_duong') needs.push('DN-COMBINED (S2) extended beyond Menh (J2:164 day/night) + a set-valued grade leaf');
    if (v.applicable === 'YES_SOLO') return {cls: needs.length ? 2 : 1, needs};
    if (v.applicable === 'PAIR_SEATS_ONLY') {
        needs.push('pair scope: does the host opening govern the co-host seats where it MATCHes (entry vs 同 pair clauses; no ruling)');
        const kinds = v.undecidedSeatKinds.join(';');
        if (kinds.includes('CROSS_LINE_GRADE_CONTEST')) needs.push('BR-CONTEST cross-line preference (solo seats CONTESTED)');
        if (kinds.includes('OVERLAY_PENDING_QBR01A')) needs.push('Q-BR-01a 閑 overlay (some seats held)');
        return {cls: 2, needs};
    }
    const kinds = v.undecidedSeatKinds.join(';');
    if (kinds.includes('NO_REFERENT')) return {cls: 3, needs: [...needs, 'NO_REFERENT: the word has no seat in the star\'s own bound table (new Q-BR-01 part B group needed)']};
    if (kinds.includes('DN_GRADE_OPEN')) return {cls: 2, needs: [...needs, 'DN-COMBINED (Thái Dương day/night, J2:164), not active and Menh-scoped']};
    if (kinds.includes('DN_GRADE_DISAGREE')) return {cls: 4, needs: [...needs, '入廟 alone is never decided under COMBINED (B = {廟,旺} by day)']};
    if (kinds.includes('CROSS_LINE_GRADE_CONTEST') && !/INFERRED|FOLD_NOT/.test(kinds)) return {cls: 2, needs: [...needs, 'BR-CONTEST cross-line preference (every MATCH candidate seat CONTESTED)']};
    if (kinds.includes('OPTIONS_DISAGREE')) return {cls: 4, needs: [...needs, 'no seat where W2, T1 and WQC agree on MATCH']};
    return {cls: 4, needs: [...needs, `never decided under this option (${kinds})`]};
}

export async function buildP2() {
    const imp = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
    const {solarToLunar} = await imp('backend/src/engine/lunar.js');
    const {hourBranchIndex} = await imp('backend/src/engine/hourBranch.js');
    const {calculateTuVi} = await imp('backend/src/engine/tuviRules.mjs');
    const {normalizeChart} = await imp('backend/src/engine/normalizeChart.js');
    const {loadSourceProfiles} = await imp('backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js');
    const {profileContentSha256} = await imp('backend/src/knowledge/semantics/brightnessProfiles.js');
    const {PROPOSED_CLAUSE_BINDINGS} = await imp('backend/src/knowledge/semantics/sourceBrightness/bindings.js');
    const {createD1Hook, combinedThaiDuongLeaf, dnAgree} = await imp('backend/src/knowledge/semantics/domainContracts/d1Brightness.js');

    const J2 = text(J2_PATH), J2SHA = sha(J2), J2L = J2.split('\n');
    const load = (n) => json(`backend/src/data/brightness-profiles/${n}.v1.json`);
    const RT = load('rt-engine-convention'), WQC = load('wqc-qing-ws2');
    const committed = loadSourceProfiles();
    const synthW2 = (covers) => {
        const c = structuredClone(committed['w2-iztro-juan2']);
        c.approval = {status: 'approved', ref: 'synthetic-research', decisionRef: 'Q-BR-99', reviewers: ['synthetic-a', 'synthetic-b'], version: c.version, contentSha256: profileContentSha256(c), covers};
        return {profiles: {[c.profileId]: c}, bindings: [{...PROPOSED_CLAUSE_BINDINGS[0], adopted: true}, ...PROPOSED_CLAUSE_BINDINGS.slice(1)]};
    };
    const hookFold = createD1Hook(synthW2(['INF-W2-FOLD-01'])), hookFoldDn = createD1Hook({...synthW2(['INF-W2-FOLD-01']), dnCombined: true});
    const hookRaw = createD1Hook(synthW2([])), hookToday = createD1Hook({profiles: committed, bindings: PROPOSED_CLAUSE_BINDINGS});
    const LETTER = {廟: 'M', 旺: 'V', 陷: 'H'}, RT_MAP = {廟: 'M', 旺: 'V', 陷: 'H'}, WQC_MAP = {廟: '廟', 旺: '旺', 陷: '落陷'};
    const relabel = (normalized, fn) => {
        const c = structuredClone(normalized);
        for (const p of c.palaces) if (p.functionId === 'menh') p.functionId = '__real_menh';
        for (const p of c.palaces) if (p.functionId === fn) p.functionId = 'menh';
        return c;
    };
    const hookWord = (hook, env, star, w) => {
        const r = hook({op: 'brightness', star, target: 'menh', grades: [LETTER[w]]}, 'condition', '/condition', env);
        if (r.status === 'MATCH' || r.status === 'NO_MATCH') return {r: r.status, why: []};
        return {r: r.detail.state === 'CONTESTED' ? 'CONTESTED' : 'UNRESOLVED', why: r.detail.reasons};
    };
    const tableWord = (p, map, star, b, w) => { // same rule as chinhtinh-d1/d1-options.mjs table()
        const row = p.cells[star], cell = row?.[String(b)];
        if (!cell || cell.status === 'UNRESOLVED' || cell.status === 'INFERRED') return {r: 'UNRESOLVED', why: [cell ? `CELL_${cell.status}` : 'NO_CELL']};
        const m = map[w];
        if (!m || !Object.values(row).some((c) => c.grade === m)) return {r: 'UNRESOLVED', why: ['WORD_HAS_NO_SEAT_IN_OWN_TABLE']};
        return {r: cell.grade === m ? 'MATCH' : 'NO_MATCH', why: []};
    };
    const orWords = (parts) => {
        if (parts.some((p) => p.r === 'MATCH')) return {r: 'MATCH', why: []};
        if (parts.every((p) => p.r === 'NO_MATCH')) return {r: 'NO_MATCH', why: []};
        return {r: parts.some((p) => p.r === 'CONTESTED') ? 'CONTESTED' : 'UNRESOLVED', why: [...new Set(parts.flatMap((p) => p.why))]};
    };
    // DN-COMBINED for Thái Dương with the clause's word set (廟旺 = {廟,旺}); same rule as combinedThaiDuongLeaf.
    const W2C = committed['w2-iztro-juan2'];
    const dnSet = (b, hourBranch, words) => {
        const cell = W2C.cells.thai_duong[String(b)];
        if (cell.status !== 'DOCUMENTED' || (cell.overlay ?? []).length) return {r: 'UNRESOLVED', why: ['UNKNOWN_OR_OVERLAY']};
        const dn = dnAgree({hourBranch});
        if (dn.reason) return {r: 'UNRESOLVED', why: [dn.reason]};
        const c = combinedThaiDuongLeaf({seatGrade: cell.grade, birth: dn.birth, evaluateUnder: (x) => (words.includes(x) ? 'MATCH' : 'NO_MATCH')});
        return c.result === 'UNRESOLVED' ? {r: 'UNRESOLVED', why: [c.reason]} : {r: c.result, why: []};
    };
    // OD-D1D6-P2-01a: at a seat carrying the 閑 overlay every P2 leaf is UNRESOLVED, whatever the printed base grade (a contest that
    // disagrees stays CONTESTED: it is undecided either way).
    const strictIdle = (star, b, r) => ((W2C.cells[star]?.[String(b)]?.overlay ?? []).length && (r.r === 'MATCH' || r.r === 'NO_MATCH') ? {r: 'UNRESOLVED', why: ['OVERLAY_PENDING_QBR01A']} : r);
    const evalAll = (chart, fn, star, words) => {
        const env = {normalized: relabel(chart.normalized, fn), chartRef: {hourBranch: chart.hourBranch}, inputMissing: false};
        const b = chart.normalized.palaces.find((p) => p.functionId === fn).branchId;
        const out = {
            TODAY: orWords(words.map((w) => hookWord(hookToday, env, star, w))),
            W2_FOLD: orWords(words.map((w) => hookWord(hookFold, env, star, w))),
            W2_FOLD_DN: star === 'thai_duong' ? dnSet(b, chart.hourBranch, words) : orWords(words.map((w) => hookWord(hookFoldDn, env, star, w))),
            W2_FOLD_P2: star === 'thai_duong' ? strictIdle(star, b, dnSet(b, chart.hourBranch, words)) : orWords(words.map((w) => strictIdle(star, b, hookWord(hookFoldDn, env, star, w)))),
            W2_RAW: orWords(words.map((w) => hookWord(hookRaw, env, star, w))),
            T1: orWords(words.map((w) => tableWord(RT, RT_MAP, star, b, w))),
            WQC: orWords(words.map((w) => tableWord(WQC, WQC_MAP, star, b, w))),
        };
        const ag = [out.W2_FOLD.r, out.T1.r, out.WQC.r];
        out.AGREE = ag.every((x) => x === ag[0]) ? {r: ag[0], why: []} : {r: 'UNRESOLVED', why: ['OPTIONS_DISAGREE']};
        return out;
    };
    const fmt = (r) => r.r + (r.why.length ? `(${r.why.join(',')})` : '');

    const inputs = gridInputs();
    const charts = inputs.map((input) => {
        const l = solarToLunar(input.day, input.month, input.year), hb = hourBranchIndex(input.hour);
        const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hb, input.gender, l.isLeapMonth);
        const n = normalizeChart({tuviInfo: t, lunarInfo: l, input: {}});
        return {input, hourBranch: hb, normalized: n.chart ?? n};
    });
    const notes = json(DIR + '/p2-notes.json').cells;
    const decode = (id) => Buffer.from(id.replace(/^v3u-/, ''), 'base64url').toString('utf8');
    const units = json('backend/src/knowledge/v3Release/v3-release.v1.json').candidates.map((c) => ({id: decode(c.candidateId), publication: c.publication}));
    let t1DisplayMismatch = 0;
    const cells = [], wcells = [];
    for (const [fn, star, line, specs] of CELLS) {
        const seats = new Map();
        for (const ch of charts) {
            const pal = ch.normalized.palaces.find((p) => p.functionId === fn);
            const majors = pal.stars.filter((s) => s.list === 'major').map((s) => s.starId).sort();
            if (!majors.includes(star)) continue;
            const shown = pal.stars.find((s) => s.starId === star).brightness;
            if (RT.cells[star][String(pal.branchId)].grade !== shown) t1DisplayMismatch++;
            const hourClass = ch.hourBranch === 1 ? 'Tí' : ch.hourBranch === 7 ? 'Ngọ' : 'other';
            const key = `${pal.branchId}|${majors.join('+')}|${star === 'thai_duong' ? hourClass : '-'}`;
            if (!seats.has(key)) seats.set(key, {branchId: pal.branchId, branch: BRN[pal.branchId], majors, solo: majors.length === 1, hourBranch: ch.hourBranch, displayedT1: shown, chart: ch, count: 0});
            seats.get(key).count++;
        }
        const clauses = [], wclauses = [];
        specs.forEach((s, k) => {
            const ln = J2L[s.line - 1], start = ln.indexOf(s.quote);
            if (start < 0) throw Error(`quote not on J2:${s.line}: ${s.quote}`);
            const clause = ln.slice(start, start + s.length);
            const clauseId = `J2:${s.line}#${k + 1}`;
            const evals = [...seats.values()].map((e) => {
                const ev = evalAll(e.chart, fn, star, s.words);
                if (ev.TODAY.r !== 'UNRESOLVED') throw Error('committed state decided a leaf');
                return {...e, results: Object.fromEntries(PROFILES.map((p) => [p, ev[p]]))};
            });
            const pick = (p, want) => evals.filter((e) => e.results[p].r === want).sort((a, b) => (b.solo - a.solo) || (a.branchId - b.branchId))[0] ?? null;
            const w = (e, p) => e && {input: e.chart.input, functionPalaceBranch: e.branch, branchId: e.branchId, majors: e.majors, solo: e.solo, hourBranch: e.hourBranch, displayedT1: e.displayedT1, result: e.results[p].r, why: e.results[p].why};
            const perProfile = {}, wper = {};
            for (const p of PROFILES) {
                const tally = {};
                for (const e of evals) { const kk = fmt(e.results[p]); tally[kk] = (tally[kk] ?? 0) + 1; }
                const undecided = evals.filter((e) => e.results[p].r !== 'MATCH' && e.results[p].r !== 'NO_MATCH');
                const soloMatch = evals.some((e) => e.solo && e.results[p].r === 'MATCH'), anyMatch = evals.some((e) => e.results[p].r === 'MATCH');
                perProfile[p] = {applicable: soloMatch ? 'YES_SOLO' : anyMatch ? 'PAIR_SEATS_ONLY' : 'NEVER_MATCHES',
                    matchBranches: [...new Set(evals.filter((e) => e.results[p].r === 'MATCH').map((e) => e.branch))],
                    undecidedSeatKinds: [...new Set(undecided.map((e) => e.results[p].why.join(',') || e.results[p].r))],
                    undecidedSeats: undecided.length, seatsTotal: evals.length, tally};
                wper[p] = {positive: w(pick(p, 'MATCH'), p), negative: w(pick(p, 'NO_MATCH'), p)};
            }
            const unc = evals.filter((e) => new Set(['W2_FOLD', 'W2_FOLD_DN', 'W2_FOLD_P2', 'T1', 'WQC'].map((p) => e.results[p].r)).size > 1).sort((a, b) => (b.solo - a.solo) || (a.branchId - b.branchId));
            const byBranch = Object.fromEntries([...new Set(evals.map((e) => e.branchId))].sort((a, b) => a - b).map((b) => [BRN[b], Object.fromEntries(PROFILES.map((p) => [p, evals.find((x) => x.branchId === b).results[p].r]))]));
            clauses.push({clauseId, j2Line: s.line, locator: `derived-juan2.txt:${s.line}`, quote: s.quote, start, length: s.length, clauseSha256: sha(clause), words: s.words, polarity: s.polarity, otherOperands: s.other,
                predicate: {op: 'brightness', star, target: fn, gradeWords: s.words, combination: s.words.length > 1 ? 'ANY_OF' : 'ONE', location: 'branch of the function palace holding the star (host seat)'},
                perProfile, byBranch});
            wclauses.push({clauseId, quote: s.quote, polarity: s.polarity, perProfile: wper,
                uncertain: unc.slice(0, 3).map((e) => ({input: e.chart.input, functionPalaceBranch: e.branch, branchId: e.branchId, majors: e.majors, solo: e.solo, hourBranch: e.hourBranch, displayedT1: e.displayedT1, results: Object.fromEntries(PROFILES.map((p) => [p, fmt(e.results[p])]))})),
                uncertainSeatCount: unc.length});
        });
        const classification = {};
        for (const p of PROFILES) {
            const per = clauses.map((k) => ({clauseId: k.clauseId, ...clauseStatus(k, p, star)}));
            const best = Math.min(...per.map((x) => x.cls));
            classification[p] = {class: best, bestClauses: per.filter((x) => x.cls === best).map((x) => x.clauseId), clauses: per, profileLevelRulings: CROSS[p] ? [CROSS[p]] : []};
        }
        const fav = clauses.filter((k) => k.polarity === '+' || k.polarity === 'mixed'), adv = clauses.filter((k) => k.polarity === '-');
        const polarityReversals = {};
        for (const [a, b] of [['W2_FOLD', 'T1'], ['W2_FOLD', 'WQC'], ['T1', 'WQC']]) {
            const rev = new Set();
            for (const F of fav) for (const A of adv) for (const br of Object.keys(F.byBranch)) {
                const fa = F.byBranch[br], aa = A.byBranch[br];
                if ((fa[a] === 'MATCH' && aa[b] === 'MATCH') || (fa[b] === 'MATCH' && aa[a] === 'MATCH')) rev.add(br);
            }
            polarityReversals[`${a}~${b}`] = [...rev];
        }
        const k = classification.W2_FOLD;
        const full = k.class === 1 && clauses.some((cl) => k.bestClauses.includes(cl.clauseId) && cl.perProfile.W2_FOLD.undecidedSeats === 0);
        const kd = classification[DECIDED_PROFILE];
        const fullDecided = kd.class === 1 && clauses.some((cl) => kd.bestClauses.includes(cl.clauseId) && cl.perProfile[DECIDED_PROFILE].undecidedSeats === 0);
        const rel = units.filter((u) => u.id.startsWith(`P2:${star}:${fn}:`));
        const note = notes[`${fn}:${star}`] ?? (() => { throw Error('note ' + fn + star); })();
        cells.push({
            cell: `${fn}:${star}`, star, palace: fn, j2EntryLine: line, j2Locator: `derived-juan2.txt:${line}`, entryLineSha256: sha(J2L[line - 1]), seatsFound: seats.size,
            coverageClass: 'BLOCKED_D1',
            schoolDependency: 'J2 is 全書 Qing-family text (iztro Juan2 transcription, edition iztro-juan2-2f00e2ab0c80); its own table is W2. Reading it with T1 (Tân Biên) or WQC is cross-profile (Q-BR-01 part C).',
            otherBlockers: note.other,
            clauses,
            classByProfile: Object.fromEntries(PROFILES.map((p) => [p, classification[p].class])),
            bestClauses: Object.fromEntries(PROFILES.map((p) => [p, classification[p].bestClauses])),
            needsByProfile: Object.fromEntries(PROFILES.map((p) => [p, {clauses: classification[p].clauses, profileLevelRulings: classification[p].profileLevelRulings}])),
            w2FoldBestClauseDecidedAtEverySeat: full,
            decidedRuleBestClauseDecidedAtEverySeat: fullDecided,
            polarityReversals,
            release: {releasedUnits: rel.filter((u) => u.publication === 'released').map((u) => u.id), withheldUnits: rel.filter((u) => u.publication !== 'released').map((u) => `${u.id} (${u.publication})`), runtimeServed: false, countedAsReleased: false},
            decisionNeeded: note.decision,
            profileAloneSufficient: false,
            profileAloneReasons: ['U1: no D-1 profile is active at runtime (V3_DOMAIN_AUTHORITY_BASE=57eee207 carries no D-1 pin; V3_DOMAIN_AUTHORITY_V2_BASE=null)',
                'U2: createD1Hook decides only Mệnh targets; a palace target returns PALACE_BRIGHTNESS_NOT_DECIDED (DN_GRADE_OPEN for thai_duong), and the DK.D1 extension to P2 palace units is left UNRESOLVED by the delegated record'],
            sourceLevelNote: note.alone,
            witnessCounts: {chartsCast: charts.length, seatsFound: seats.size, perClauseTally: clauses.map((cl) => ({clauseId: cl.clauseId, W2_FOLD: cl.perProfile.W2_FOLD.tally, T1: cl.perProfile.T1.tally}))},
        });
        wcells.push({cell: `${fn}:${star}`, star, palace: fn, clauses: wclauses});
    }
    const classCounts = Object.fromEntries(PROFILES.map((p) => [p, Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, cells.filter((c) => c.classByProfile[p] === n).length]))]));
    const reversalCells = Object.fromEntries(['W2_FOLD~T1', 'W2_FOLD~WQC', 'T1~WQC'].map((k) => [k, cells.filter((c) => c.polarityReversals[k].length).length]));
    // The reversal cells grouped by star and seat branch (M4: 11 cells concentrate on few seats).
    const reversalSeats = {};
    for (const k of ['W2_FOLD~T1', 'T1~WQC']) {
        const m = {};
        for (const c of cells) for (const b of c.polarityReversals[k]) (m[`${c.star}:${b}`] ||= []).push(c.cell);
        reversalSeats[k] = m;
    }
    const full10 = cells.filter((c) => c.w2FoldBestClauseDecidedAtEverySeat).map((c) => c.cell);
    const fullDecided = cells.filter((c) => c.decidedRuleBestClauseDecidedAtEverySeat).map((c) => c.cell);
    const p2 = {
        schema: 'research.d1-d6-brightness-decision.p2-impact/2',
        status: {research: 'RESEARCH_ONLY_SIMULATED', decision: 'NOTHING_ADOPTED', runtimeChange: 'NONE', release: 'NONE_OF_THE_27_COUNTED_AS_RELEASED'},
        baseline: BASELINE,
        generator: DIR + '/build-p2.mjs',
        j2Sha256: J2SHA,
        method: {charts: charts.length, gridSha256: sha(JSON.stringify(inputs)), t1DisplayMismatch, grid: GRID, cast: CAST, profiles: PROFILE_TEXT,
            simulation: 'W2 options run the production createD1Hook with a SYNTHETIC in-memory approval and binding on a chart copy whose function palace is relabelled menh. This simulates the unresolved DK.D1 P2 extension; it is not an approval or adoption.',
            quoting: 'J2 entries are cited by line and line sha256. Each clause is cited by line, a short quote of its grade-keyed opening, its character offset and length, and the sha256 of the full clause.',
            classLegend: CLASS_LEGEND},
        classCounts,
        polarityReversalCellCounts: reversalCells,
        polarityReversalSeats: reversalSeats,
        w2FoldClass1DecidedAtEverySeat: full10,
        decidedRule: {profile: DECIDED_PROFILE, ownerDecision: 'docs/planning/adoption/OD-D1D6-P2-01.decision.md', clarification: 'docs/planning/adoption/OD-D1D6-P2-01a.clarification.md',
            classCounts: classCounts[DECIDED_PROFILE], class1DecidedAtEverySeat: fullDecided},
        unlockedByBrightnessAlone: [],
        cells,
    };
    const witnesses = {
        schema: 'research.d1-d6-brightness-decision.witnesses/2',
        status: 'RESEARCH_ONLY_SIMULATED_NOT_ADOPTED',
        baseline: BASELINE,
        generator: DIR + '/build-p2.mjs',
        cast: CAST,
        engineModules: ['backend/src/engine/lunar.js (solarToLunar)', 'backend/src/engine/hourBranch.js (hourBranchIndex)', 'backend/src/engine/tuviRules.mjs (calculateTuVi)', 'backend/src/engine/normalizeChart.js (normalizeChart)', 'backend/src/knowledge/semantics/domainContracts/d1Brightness.js (createD1Hook, W2 options only, synthetic approval)'],
        inputNote: 'input.day/month/year are solar (Gregorian); hour is clock hour 0-23; gender -1 or 1 as passed to calculateTuVi. functionPalaceBranch is the branch of the palace whose functionId is the cell palace.',
        cells: wcells,
    };
    return {p2, witnesses, p2Md: renderP2(p2), witnessesMd: renderWitnesses(witnesses)};
}

const PN = {W2_FOLD: 'W2_FOLD (D1-B, J2 own table)', W2_FOLD_DN: 'W2_FOLD_DN', W2_FOLD_P2: 'W2_FOLD_P2 (decided P2 rule, strict 閑)', W2_RAW: 'W2_RAW', T1: 'T1 (Tân Biên, cross-profile)', WQC: 'WQC (Qing chart, cross-profile)', AGREE: 'AGREE'};
const ZH = {thai_am: '太陰', tham_lang: '貪狼', cu_mon: '巨門', thien_luong: '天梁', thien_co: '天機', thai_duong: '太陽', pha_quan: '破軍'};
const seatName = (k) => { const [s, b] = k.split(':'); return `${ZH[s] ?? s} ${b}`; };

export function renderP2(p2) {
    const cc = p2.classCounts, full = p2.w2FoldClass1DecidedAtEverySeat, rs = p2.polarityReversalSeats['W2_FOLD~T1'];
    const seats = Object.entries(rs).sort((a, b) => b[1].length - a[1].length);
    const stars = new Set(seats.map(([k]) => k.split(':')[0]));
    const class2 = p2.cells.filter((c) => c.classByProfile.W2_FOLD === 2);
    let s = `# P2 impact of D-1/D-6: the 27 BLOCKED_D1 cells

Research only. Nothing here is adopted, approved, registered, released or served. **None of the 27 cells is counted as released, and none is unlocked by a brightness decision alone.**

Generated by \`build-p2.mjs\` from committed repository files only (no Tân Biên text). \`validate.mjs\` rebuilds this file, \`p2-impact.json\`, \`witnesses.json\` and \`CHART_WITNESSES.md\` in memory and requires them to be identical. That re-derives the class counts, the cells decided at every seat and the reversal counts from the ${p2.method.charts}-chart grid.

Toàn Thư entries are cited by \`derived-juan2.txt\` line and the line's sha256 (file sha256 \`${p2.j2Sha256}\`). Each clause is quoted only by the short grade-keyed opening; its full text is identified by offset, length and sha256 in \`p2-impact.json\`.

## Decided P2 rule (owner decision OD-D1D6-P2-01, clarified by OD-D1D6-P2-01a)

- The owner chose option B with Q1a-Q1e and Q3 ([OD-D1D6-P2-01](../../../planning/adoption/OD-D1D6-P2-01.decision.md)). The clarification ([OD-D1D6-P2-01a](../../../planning/adoption/OD-D1D6-P2-01a.clarification.md)) makes Q1b strict for P2: at every seat with the 閑 overlay, **every** brightness leaf is UNRESOLVED, favourable or 陷. The printed base grade of a 閑 seat is never used.
- Profile \`${p2.decidedRule.profile}\` applies that rule. It is W2_FOLD_DN with the strict 閑 rule. DN-COMBINED for Nô Bộc and Tài Bạch is decided by Q3, so it is not counted as a further ruling. The W2_FOLD and W2_FOLD_DN rows are kept for comparison; they hold the Mệnh R12 reading, which answers a favourable word at a 閑 seat from the printed grade.
- Under \`${p2.decidedRule.profile}\`: class counts ${[1, 2, 3, 4, 5].map((n) => p2.decidedRule.classCounts[n]).join(' / ')}. **${p2.decidedRule.class1DecidedAtEverySeat.length} of the ${p2.decidedRule.classCounts[1]} class-1 cells** have a best clause decided at every real seat: ${p2.decidedRule.class1DecidedAtEverySeat.join(', ')}.
- This is still not an adoption. No record, pin or release follows from it.

## Method

- **Cells.** The 27 \`BD1\` cells of \`docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md\` (count at line 19; grid rows 37-47).
- **Clauses.** Each J2 entry is split into grade-keyed clauses (\`build-p2.mjs\` \`CELLS\`). Each clause carries its own grade words (入廟 → 廟; 廟旺 → 廟 or 旺; 陷地/陷宮 → 陷) and any non-brightness operand in the same clause.
- **Predicate.** \`{op: brightness, star, target: <function palace>, gradeWords}\`, evaluated at the branch of the function palace that holds the star (the host seat). A palace that the star only governs is never treated as occupied.
- **Charts.** ${p2.method.charts} real engine charts: ${p2.method.grid}.
  - Cast as ${p2.method.cast}.
  - Grid sha256 \`${p2.method.gridSha256}\`.
  - The displayed engine letter equals the T1 table at every host seat (mismatch ${p2.method.t1DisplayMismatch}).
- **Profiles.** ${PROFILES.map((p) => `\`${p}\``).join(', ')}; definitions in \`p2-impact.json\` \`method.profiles\`. ${p2.method.simulation}
- **Classes.**
${Object.entries(p2.method.classLegend).map(([k, v]) => `  - ${k}: ${v}.`).join('\n')}

## Universal preconditions (all 27 cells, every profile)

- **U1. No D-1 profile is active at runtime.** \`backend/src/knowledge/v3Release/v3Runtime.js:24\` pins \`V3_DOMAIN_AUTHORITY_BASE=57eee207…\`, which predates the D-1 record; \`:28\` has \`V3_DOMAIN_AUTHORITY_V2_BASE=null\`.
- **U2. The D-1 hook decides only Mệnh.**
  - \`backend/src/knowledge/semantics/domainContracts/d1Brightness.js:132\` returns \`PALACE_BRIGHTNESS_NOT_DECIDED\` (or \`DN_GRADE_OPEN\` for Thái Dương) for any non-Mệnh target.
  - \`contracts.js:166\` keeps \`MDC-D1-D6/1#D1\` out of \`P2_REACHABLE_DECISION_KEYS\`.
  - The delegated record leaves "DK.D1 extension to P2 palace units" unresolved (\`docs/planning/adoption/M3-D1-D6.ai-delegated.json:29\`).
- **T1, WQC and AGREE** additionally need a cross-profile ruling (Q-BR-01 part C = C-LABELLED or C-POLARITY). WQC also needs registration (Q-BR-03).

So \`profileAloneSufficient\` is \`false\` for every cell, with reasons U1 and U2.

## Class counts per profile (27 cells each)

| Profile | 1 D-1 only | 2 D-1 + other ruling | 3 source ambiguous | 4 no executable condition | 5 released, not served |
|---|--:|--:|--:|--:|--:|
${PROFILES.map((p) => `| ${PN[p]} | ${[1, 2, 3, 4, 5].map((n) => cc[p][n]).join(' | ')} |`).join('\n')}

- **Fully decided seats.** Under W2_FOLD, only **${full.length} of the ${cc.W2_FOLD[1]} class-1 cells** have a best clause decided at every real seat: ${full.join(', ')}. The other ${cc.W2_FOLD[1] - full.length} keep fail-closed seats (BR-CONTEST, 閑, or W2 UNKNOWN).
- **Release.** No released unit exists for any of the 27 cells. One cell holds a WITHHELD unit (\`P2:thai_am:quan_loc:1\`). Class 5 is therefore 0 for every profile.

## Polarity reversals between profiles

A reversal is a seat where the favourable clause matches under one profile and the adverse clause under the other.
- W2_FOLD vs T1: ${p2.polarityReversalCellCounts['W2_FOLD~T1']} cells. T1 vs WQC: ${p2.polarityReversalCellCounts['T1~WQC']} cells.
- **The ${p2.polarityReversalCellCounts['W2_FOLD~T1']} W2_FOLD/T1 cells concentrate on ${seats.length} star-branch seats of ${stars.size} stars:**
${seats.map(([k, v]) => `  - ${seatName(k)}: ${v.length} cell${v.length > 1 ? 's' : ''} (${v.join(', ')})`).join('\n')}
- **太陰 寅 is an edition split, not only a school difference.** At that seat both Ming witnesses side with Tân Biên (\`w1_juan3_K.txt:189\` 落陷; \`w1_tongyuan_D.txt:120\` 陷), against the Qing J2:255 入廟. It is held for a Ming image read (HWF-05; DISPUTE_REGISTER DR-H06). So ${(rs['thai_am:Dần'] ?? []).length} of the ${p2.polarityReversalCellCounts['W2_FOLD~T1']} reversal cells rest on one seat whose Ming reading is pending.

## Class-2 cells under W2_FOLD: the rulings each needs

The categories overlap and some are alternatives: a cell is class 2 if any one of its best clauses needs another ruling. Exact mapping (best clauses only):

| Cell | Best clause(s) and the ruling each needs |
|---|---|
${class2.map((c) => `| ${c.cell} | ${c.needsByProfile.W2_FOLD.clauses.filter((x) => c.bestClauses.W2_FOLD.includes(x.clauseId)).map((x) => `${x.clauseId} 「${c.clauses.find((k) => k.clauseId === x.clauseId).quote}」: ${x.needs.join('; ')}`).join(' **or** ')} |`).join('\n')}

Counts by ruling (a cell counted once per ruling it can use): ${['pair scope', 'BR-CONTEST', 'DN-COMBINED', 'D-3', 'non-D-1 operand'].map((r) => `${r} ${class2.filter((c) => c.needsByProfile.W2_FOLD.clauses.some((x) => c.bestClauses.W2_FOLD.includes(x.clauseId) && x.needs.some((n) => n.includes(r) || (r === 'D-3' && n.includes('D-3'))))).length}`).join(', ')} (of ${class2.length} cells).

## Summary per cell

| Cell | J2 | W2_FOLD | W2_FOLD_DN | W2_FOLD_P2 | W2_RAW | T1 | WQC | AGREE | All seats decided (W2_FOLD) | All seats decided (W2_FOLD_P2) | Reversal W2/T1 | Release | Brightness alone? |
|---|---|--:|--:|--:|--:|--:|--:|--:|---|---|---|---|---|
${p2.cells.map((c) => `| ${c.cell} | J2:${c.j2EntryLine} | ${PROFILES.map((p) => c.classByProfile[p]).join(' | ')} | ${c.w2FoldBestClauseDecidedAtEverySeat ? 'yes' : 'no'} | ${c.decidedRuleBestClauseDecidedAtEverySeat ? 'yes' : 'no'} | ${c.polarityReversals['W2_FOLD~T1'].join(', ') || '—'} | ${c.release.withheldUnits.length ? 'withheld unit' : 'none'} | no (U1, U2) |`).join('\n')}

## Per cell

Cell format in the clause tables: where the clause applies (\`solo\` = the host is the only major star in the palace; \`pair only\` = it matches only at co-host seats; \`never\`), the matching branches, the undecided seats with their reasons, and the class \`cN\`.

`;
    for (const c of p2.cells) {
        s += `### ${c.cell} (J2:${c.j2EntryLine})\n\n`;
        s += `- **Entry:** \`derived-juan2.txt:${c.j2EntryLine}\`, line sha256 \`${c.entryLineSha256}\` (全書 Qing family).\n`;
        s += `- **School dependency:** ${c.schoolDependency}\n`;
        s += `- **Other blockers and caveats:** ${c.otherBlockers}\n`;
        s += `- **Release / runtime:** ${c.release.withheldUnits.length ? 'withheld ' + c.release.withheldUnits.join(', ') + '; ' : ''}no released unit; not runtime-served; not counted as released.\n`;
        s += `- **Decision needed:** ${c.decisionNeeded}\n`;
        s += `- **Profile alone sufficient?** No.\n  - ${c.profileAloneReasons.join('\n  - ')}\n  - Source level: ${c.sourceLevelNote}\n\n`;
        s += `| Clause | Words | Pol. | ${PROFILES.join(' | ')} |\n|---|---|---|${PROFILES.map(() => '---').join('|')}|\n`;
        for (const cl of c.clauses) {
            const op = cl.otherOperands ? ` [+ ${cl.otherOperands}]` : '';
            s += `| ${cl.clauseId} 「${cl.quote}」${cl.quote.length < cl.length ? '…' : ''}${op} | ${cl.words.join('∨')} | ${cl.polarity} | ${PROFILES.map((p) => {
                const r = cl.perProfile[p], cls = c.needsByProfile[p].clauses.find((x) => x.clauseId === cl.clauseId).cls;
                const where = r.applicable === 'NEVER_MATCHES' ? 'never' : r.applicable === 'YES_SOLO' ? 'solo' : 'pair only';
                return `${where}${r.matchBranches.length ? ' @' + r.matchBranches.join(',') : ''}; undecided ${r.undecidedSeats}/${r.seatsTotal}${r.undecidedSeatKinds.length ? ' (' + r.undecidedSeatKinds.join(', ') + ')' : ''}; c${cls}`;
            }).join(' | ')} |\n`;
        }
        s += '\n';
    }
    return s;
}

export function renderWitnesses(wj) {
    let s = `# Chart witnesses for the 27 BLOCKED_D1 cells

Research only; simulated, nothing adopted. Generated by \`build-p2.mjs\` into \`witnesses.json\` and this file. Each witness is a real engine chart:
- a **positive** witness is a seat where the clause evaluates MATCH under the profile;
- a **negative** witness is a seat where it evaluates NO_MATCH;
- an **uncertain** witness is a seat where the profiles disagree, or where a W2 option leaves the seat UNRESOLVED or CONTESTED.

Clauses are named by id (\`J2:<line>#<n>\`) and the short quote of their grade-keyed opening; \`p2-impact.json\` holds the offset, length and sha256 of each clause.

## How each chart is cast (reproducible)

1. \`solarToLunar(day, month, year)\` (\`backend/src/engine/lunar.js\`), with the solar (Gregorian) date of the witness.
2. \`hourBranchIndex(hour)\` (\`backend/src/engine/hourBranch.js\`), clock hour 0-23.
3. \`calculateTuVi(canIndex, chiIndex, lunarDay, lunarMonth, hourBranch, gender, isLeapMonth)\` (\`backend/src/engine/tuviRules.mjs\`), gender -1 or 1.
4. \`normalizeChart({tuviInfo, lunarInfo, input: {}})\` (\`backend/src/engine/normalizeChart.js\`).
5. Take the palace whose \`functionId\` is the cell's palace. Its \`branchId\` is the seat, its major stars are the roster, and the host star's \`brightness\` is the displayed T1 letter.
6. Evaluate each option:
   - **W2 options:** call \`createD1Hook\` (\`backend/src/knowledge/semantics/domainContracts/d1Brightness.js:127\`) on a copy of the chart whose function palace is relabelled \`menh\`. The hook gets a SYNTHETIC in-memory approval of \`w2-iztro-juan2\` covering INF-W2-FOLD-01, with the J2 binding set to adopted. This simulates the unresolved P2 extension and is not an approval.
   - **T1 and WQC options:** read \`rt-engine-convention\` and \`wqc-qing-ws2\` directly (廟→M/廟, 旺→V/旺, 陷→H/落陷; WQC INFERRED cells UNRESOLVED).

\`validate.mjs\` rebuilds this file and \`witnesses.json\` exactly. It also recasts every witness chart independently, checks the seat, roster and displayed letter, recomputes the W2_FOLD, \`W2_FOLD_P2\` (the decided P2 rule: strict 閑, OD-D1D6-P2-01a) and T1 results, and checks that the committed hook still answers the unmodified chart \`PALACE_BRIGHTNESS_NOT_DECIDED\` (or \`DN_GRADE_OPEN\`).

Format: \`solar date, hour, gender → seat branch, roster (displayed T1 letter)\`.

`;
    const f = (w) => w ? `${w.input.year}-${String(w.input.month).padStart(2, '0')}-${String(w.input.day).padStart(2, '0')} ${String(w.input.hour).padStart(2, '0')}h g${w.input.gender > 0 ? '+' : '-'} → ${w.functionPalaceBranch} ${w.solo ? 'solo' : w.majors.join('+')} (${w.displayedT1})` : '—';
    for (const c of wj.cells) {
        s += `## ${c.cell}\n\n`;
        for (const cl of c.clauses) {
            s += `### ${cl.clauseId} 「${cl.quote}」 (polarity ${cl.polarity})\n\n| Profile | Positive (MATCH) | Negative (NO_MATCH) |\n|---|---|---|\n`;
            for (const p of PROFILES) s += `| ${p} | ${f(cl.perProfile[p].positive)} | ${f(cl.perProfile[p].negative)} |\n`;
            if (cl.uncertain.length) {
                s += `\nUncertain seats (${cl.uncertain.length} of ${cl.uncertainSeatCount}):\n\n`;
                for (const u of cl.uncertain) s += `- ${f(u)}: ${PROFILES.map((p) => `${p}=${u.results[p]}`).join(', ')}\n`;
            }
            s += '\n';
        }
    }
    return s;
}

export function serializeAll(b) { return {p2: ser(b.p2), witnesses: ser(b.witnesses), p2Md: b.p2Md, witnessesMd: b.witnessesMd}; }

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const out = serializeAll(await buildP2());
    if (process.argv.includes('--write')) for (const [k, f] of Object.entries(OUTPUTS)) writeFileSync(resolve(HERE, f), out[k]);
    else {
        const stale = Object.entries(OUTPUTS).filter(([k, f]) => readFileSync(resolve(HERE, f), 'utf8').replaceAll('\r\n', '\n') !== out[k]).map(([, f]) => f);
        if (stale.length) { console.error('Stale: ' + stale.join(', ')); process.exit(1); }
        console.log('P2 outputs up to date');
    }
}
