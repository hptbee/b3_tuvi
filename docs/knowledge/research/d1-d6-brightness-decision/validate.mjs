// Research-only validator for the D-1/D-6 brightness decision package (offline, read-only).
//
// It recomputes from committed repository files, never from the package's own claims:
//   1. the input pins (W2 / WQC / T1 table file sha256 and profile content sha256, source transcriptions);
//   2. every non-TB witness status of brightness-matrix.json (WQC and W1C re-parsed from the chart transcriptions, J2 from the W2
//      profile, IZ3/W1V from the frozen wave-2 matrix), the TB codes from starStatus.json, and the iztro copy from stars.ts;
//   3. the per-cell classification, its counts and the hard-conflict counts, with this file's own copy of the rule;
//   4. that no profile is applied implicitly: the committed createD1Hook still refuses non-Mệnh targets and D-1 is not a P2 key;
//   5. that runtime, adoption and planning files are unchanged against the base commit (git), and the change is additive;
//   6. the 27 BLOCKED_D1 cells: rebuilt from committed files by build-p2.mjs (byte-identical), plus the coverage set, J2 line and clause
//      sha256, release state, class counts, reversal seats, short-quote limit and "not sufficient alone";
//   7. every chart witness (recast with the real engine; W2_FOLD, the decided W2_FOLD_P2 (strict 閑, OD-D1D6-P2-01a) and T1 results
//      recomputed);
//   8. that no Tân Biên text is in this folder (6-word shingles against the private text, only when TANBIEN_TXT names it).
// It writes nothing. Run from anywhere:  node docs/knowledge/research/d1-d6-brightness-decision/validate.mjs
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dirname, relative, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseW1c, parseWqc} from '../v3-d1-d6-brightness-authority/build.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../../../..');
export const DIR = relative(ROOT, HERE).replaceAll('\\', '/');
export const BASELINE = '9c85cdc37ec267e92b21949a04abdbf3c27f02fd';
export const sha = (t) => createHash('sha256').update(t).digest('hex');
export const text = (p) => readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
export const json = (p) => JSON.parse(text(p));
const fail = (code) => { throw Error(code); };

export const VN = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const HAN = [...'子丑寅卯辰巳午未申酉戌亥'];
export const MAJORS = [['紫微', 'tu_vi', 'Tử Vi', 'ziweiMaj'], ['天機', 'thien_co', 'Thiên Cơ', 'tianjiMaj'], ['太陽', 'thai_duong', 'Thái Dương', 'taiyangMaj'],
    ['武曲', 'vu_khuc', 'Vũ Khúc', 'wuquMaj'], ['天同', 'thien_dong', 'Thiên Đồng', 'tiantongMaj'], ['廉貞', 'liem_trinh', 'Liêm Trinh', 'lianzhenMaj'],
    ['天府', 'thien_phu', 'Thiên Phủ', 'tianfuMaj'], ['太陰', 'thai_am', 'Thái Âm', 'taiyinMaj'], ['貪狼', 'tham_lang', 'Tham Lang', 'tanlangMaj'],
    ['巨門', 'cu_mon', 'Cự Môn', 'jumenMaj'], ['天相', 'thien_tuong', 'Thiên Tướng', 'tianxiangMaj'], ['天梁', 'thien_luong', 'Thiên Lương', 'tianliangMaj'],
    ['七殺', 'that_sat', 'Thất Sát', 'qishaMaj'], ['破軍', 'pha_quan', 'Phá Quân', 'pojunMaj']];
export const WITNESSES = ['TB', 'WQC', 'W1C', 'J2', 'IZ3', 'W1V'];
export const FAMILY = {TB: 'VN', WQC: 'QING', J2: 'QING', IZ3: 'QING', W1C: 'MING', W1V: 'MING'};
const TB_LABEL = {M: 'Miếu địa', V: 'Vượng địa', Đ: 'Đắc địa', B: 'Bình hòa', H: 'Hãm địa'};
const IZT_GLOSS = {miao: '廟', wang: '旺', de: '得', li: '利', ping: '平', bu: '不', xian: '陷'};

export const FILES = {
    runtime: 'backend/src/data/starStatus.json',
    rt: 'backend/src/data/brightness-profiles/rt-engine-convention.v1.json',
    w2: 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
    wqc: 'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json',
    ws2: 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
    w1c: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
    j2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
    bsm: 'docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json',
    iztro: 'docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/data/stars.ts',
    authority: 'docs/knowledge/research/v3-d1-d6-brightness-authority/brightness-authority.json',
    coverage: 'docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md',
    release: 'backend/src/knowledge/v3Release/v3-release.v1.json',
    matrix: DIR + '/brightness-matrix.json',
    p2: DIR + '/p2-impact.json',
    witnesses: DIR + '/witnesses.json',
    notes: DIR + '/p2-notes.json',
    fable: DIR + '/fable-escalations.json',
};

// ---------- the classification rule (this file's own copy; brightness-matrix.json states it in words) ----------
const CLASS = {};
for (const w of ['廟', '入廟', '庙', '旺', '旺地', '旺宮', '得地', '地', 'Miếu địa', 'Vượng địa', 'Đắc địa']) CLASS[w] = '+';
for (const w of ['利', '利益']) CLASS[w] = '+?';
for (const w of ['平', '平和', '和平', 'Bình hòa']) CLASS[w] = '0';
CLASS['不得地'] = '0?';
for (const w of ['陷', '陷地', '陷宮', '落陷', 'Hãm địa']) CLASS[w] = '-';
export const detectionClass = (label) => CLASS[label] ?? fail('UNCLASSED_LABEL ' + label);
const FOLD = {入廟: '廟', 庙: '廟', 旺地: '旺', 旺宮: '旺', 陷地: '陷', 陷宮: '陷', 和平: '平和'};
const ABBR = {得地: '得', 地: '得', 利益: '利', 平和: '平', 不得地: '不', 落陷: '陷'};
export const labelKey = (l) => { const f = FOLD[l] ?? l; return ABBR[f] ?? f; };
// The Sino-Vietnamese reading of each TB grade name's first word (Miếu = 廟 …). It only tells whether TB prints the same grade WORD
// as the Chinese witnesses; it does not claim the two books grade on one scale, and it never creates or removes a hard pair.
export const TB_WORD = {'Miếu địa': '廟', 'Vượng địa': '旺', 'Đắc địa': '得', 'Bình hòa': '平', 'Hãm địa': '陷'};
export const CLASSES = ['LABEL_AGREEMENT', 'POLARITY_AGREEMENT_LABEL_DIFFERS', 'VARIANT', 'HARD_CONFLICT', 'INSUFFICIENT_EVIDENCE'];
export const isHard = (a, b) => (a === '+' && b === '-') || (a === '-' && b === '+');

/** Classify one cell from its witness entries ({status, explicit}). Returns the class, its reason and the hard pairs. */
export function classify(wit) {
    const ex = WITNESSES.filter((w) => wit[w]?.explicit && wit[w].status && wit[w].status !== 'NOT_STATED');
    const cls = Object.fromEntries(ex.map((w) => [w, detectionClass(wit[w].status)]));
    const hardPairs = [];
    for (let i = 0; i < ex.length; i++) for (let j = i + 1; j < ex.length; j++) if (isHard(cls[ex[i]], cls[ex[j]])) hardPairs.push(`${ex[i]}~${ex[j]}`);
    const families = new Set(ex.map((w) => FAMILY[w]));
    const plus = ex.filter((w) => cls[w] === '+'), minus = ex.filter((w) => cls[w] === '-');
    const lone = hardPairs.length ? [plus, minus].find((s) => s.length === 1 && s[0] !== 'TB') : null;
    const keys = new Set(ex.filter((w) => w !== 'TB').map((w) => labelKey(wit[w].status)));
    let classification;
    if (families.size < 2 || lone) classification = 'INSUFFICIENT_EVIDENCE';
    else if (hardPairs.length) classification = 'HARD_CONFLICT';
    else if (new Set(Object.values(cls)).size > 1 || keys.size > 1) classification = 'VARIANT';
    // Same class and one Chinese label: label agreement only when TB prints the same grade word; otherwise class-level only.
    else classification = TB_WORD[wit.TB?.status] === [...keys][0] ? 'LABEL_AGREEMENT' : 'POLARITY_AGREEMENT_LABEL_DIFFERS';
    const kinds = [...new Set(hardPairs.map((p) => { const [a, b] = p.split('~'); return a === 'TB' || b === 'TB' ? 'SCHOOL' : FAMILY[a] !== FAMILY[b] ? 'EDITION' : 'INTRA_' + FAMILY[a]; }))].sort();
    return {classification, hardPairs, hardKinds: kinds, explicit: ex, classes: cls};
}

// ---------- 1. input pins ----------
export async function checkPins(m) {
    for (const {path, sha256Lf} of m.inputs) if (sha(text(path)) !== sha256Lf) fail('INPUT_PIN_STALE ' + path);
    const {profileContentSha256} = await import(pathToFileURL(resolve(ROOT, 'backend/src/knowledge/semantics/brightnessProfiles.js')).href);
    const {D1_PROFILE_PIN} = await import(pathToFileURL(resolve(ROOT, 'backend/src/knowledge/semantics/domainContracts/contracts.js')).href);
    for (const [id, want] of Object.entries(m.tableContentSha256)) {
        const p = json(`backend/src/data/brightness-profiles/${id}.v1.json`);
        if (p.contentSha256 !== want || profileContentSha256(p) !== want) fail('TABLE_CONTENT_SHA ' + id);
    }
    if (D1_PROFILE_PIN.profileContentSha256 !== m.tableContentSha256['w2-iztro-juan2']) fail('W2_NOT_THE_D1_PIN');
    return {inputs: m.inputs.length, tables: Object.keys(m.tableContentSha256)};
}

// ---------- 2-3. matrix recomputation ----------
function readingsOf(e) { return e.status === 'NOT_STATED' ? [] : e.status ? [e.status] : e.candidates; }
function fromFrozen(label) {
    // BRIGHTNESS_SOURCE_MATRIX.json convention: null = not listed; "x?" uncertain; "a/b" two readings; "(…)" token notes.
    if (label == null) return {explicit: false, readings: []};
    const parts = String(label).replace(/\([^)]*\)/g, '').split('/').map((s) => s.trim()).filter(Boolean);
    if (parts.length === 1 && !parts[0].includes('?')) return {explicit: true, readings: parts};
    return {explicit: false, readings: parts.map((p) => p.replace('?', ''))};
}
export function recompute() {
    const runtime = json(FILES.runtime), w2 = json(FILES.w2).cells, wqcProfile = json(FILES.wqc).cells, bsm = json(FILES.bsm).stars;
    const wqc = parseWqc(text(FILES.ws2)).rows, w1c = parseW1c(text(FILES.w1c)).rows;
    const iz = text(FILES.iztro);
    const out = {};
    for (const [zh, id, vn, iztKey] of MAJORS) {
        const arr = new RegExp(`${iztKey}: \\{\\s*brightness: \\[([^\\]]+)\\]`).exec(iz);
        if (!arr) fail('IZTRO_ROW ' + id);
        const iztRow = arr[1].split(',').map((s) => s.trim().replace(/'/g, '')); // index 0 = 寅
        HAN.forEach((h, i) => {
            const r = {};
            r.TB = {explicit: true, readings: [TB_LABEL[runtime[vn][String(i + 1)]]]};
            const g = wqc[h].grades[zh] ?? [];
            if (g.length !== 1) fail('WQC_REPARSE ' + id + h);
            r.WQC = {explicit: wqcProfile[id][String(i + 1)].status !== 'INFERRED', readings: g};
            const row = w1c[h];
            const cand = [...(row.grades[zh] ?? []), ...(row.ambiguous?.[zh] ? [row.ambiguous[zh]] : [])];
            r.W1C = {explicit: cand.length === 1 && !row.ambiguous?.[zh], readings: cand};
            const c = w2[id][String(i + 1)];
            r.J2 = {explicit: c.status === 'DOCUMENTED', readings: c.status === 'DOCUMENTED' ? [c.rawLabel] : [], overlay: c.overlay ?? null, profileStatus: c.status};
            r.IZ3 = fromFrozen(bsm[zh].matrices.WS3?.cells?.[h] ?? null);
            r.W1V = fromFrozen(bsm[zh].matrices.W1V?.cells?.[h] ?? null);
            r.IZT = iztRow[(i + 10) % 12];
            out[`${id}:${VN[i]}`] = r;
        });
    }
    return out;
}
export function validateMatrix(m, re = recompute()) {
    if (m.status?.decision !== 'NOTHING_ADOPTED' || m.status.runtimeChange !== 'NONE' || m.status.expertReview !== 'NONE') fail('STATUS_PROMOTED');
    if (m.cells.length !== 168 || new Set(m.cells.map((c) => c.cellId)).size !== 168) fail('CELL_COUNT');
    const wqcRows = parseWqc(text(FILES.ws2)).rows;
    for (const c of m.cells) {
        const r = re[c.cellId] ?? fail('UNKNOWN_CELL ' + c.cellId);
        for (const w of WITNESSES) {
            const e = c.witnesses[w], got = readingsOf(e).map(labelKey).sort().join('/'), want = r[w].readings.map(labelKey).sort().join('/');
            if (got !== want) fail(`STATUS ${c.cellId} ${w} ${got} != ${want}`);
            if (Boolean(e.explicit) !== r[w].explicit) fail(`EXPLICIT ${c.cellId} ${w}`);
            if (w !== 'TB' && typeof e.locator !== 'string') fail('LOCATOR ' + c.cellId + w);
        }
        // Raw labels, not only keys, for the two registered profiles and the TB codes.
        if (c.witnesses.J2.explicit && c.witnesses.J2.status !== r.J2.readings[0]) fail('J2_RAW ' + c.cellId);
        if (JSON.stringify(c.witnesses.J2.overlay ?? null) !== JSON.stringify(r.J2.overlay)) fail('J2_OVERLAY ' + c.cellId);
        if (c.witnesses.J2.w2ProfileStatus !== r.J2.profileStatus) fail('J2_PROFILE_STATUS ' + c.cellId);
        if (c.witnesses.TB.status !== r.TB.readings[0] || TB_LABEL[c.witnesses.TB.code] !== c.witnesses.TB.status) fail('TB_CODE ' + c.cellId);
        if (!/^[0-9a-f]{64}$/.test(c.witnesses.TB.locator.lineSha256) || !Number.isInteger(c.witnesses.TB.locator.line) || !Number.isInteger(c.witnesses.TB.locator.page)) fail('TB_LOCATOR ' + c.cellId);
        if (c.witnesses.WQC.inferred && c.witnesses.WQC.explicit) fail('INFERRED_PROMOTED ' + c.cellId);
        if (c.dependent.IZT.key !== r.IZT) fail('IZTRO ' + c.cellId);
        // B's finding: the iztro default table is a label-for-label copy of the WQC chart.
        if (IZT_GLOSS[r.IZT] !== labelKey(wqcRows[c.branchHan].grades[c.starHan][0])) fail('IZTRO_NOT_WQC_COPY ' + c.cellId);
        const k = classify(c.witnesses);
        if (k.classification !== c.classification) fail(`CLASS ${c.cellId} ${c.classification} != ${k.classification}`);
        if (JSON.stringify(k.hardPairs) !== JSON.stringify(c.hardPairs) || JSON.stringify(k.hardKinds) !== JSON.stringify(c.hardKinds)) fail('HARD_PAIRS ' + c.cellId);
        // A cell is never released from a witness that the matrix itself marks non-explicit.
        if (c.explicitWitnesses.some((w) => !c.witnesses[w].explicit)) fail('EXPLICIT_LIST ' + c.cellId);
    }
    if (JSON.stringify(Object.keys(m.counts.classification)) !== JSON.stringify(CLASSES)) fail('CLASS_SET');
    for (const [k, v] of Object.entries(m.counts.classification)) if (m.cells.filter((c) => c.classification === k).length !== v) fail('COUNT ' + k);
    if (Object.values(m.counts.classification).reduce((a, b) => a + b, 0) !== 168) fail('COUNT_TOTAL');
    if (m.counts.cellsWithAnyHardPair !== m.cells.filter((c) => c.hardPairs.length).length) fail('COUNT_HARD_CELLS');
    // TB against each witness, inferred WQC included (the frozen 16/17/13/12/10 of the earlier packets).
    const vs = {};
    for (const c of m.cells) for (const w of WITNESSES.slice(1)) {
        const e = c.witnesses[w];
        if (!e.status || e.status === 'NOT_STATED' || !(e.explicit || e.inferred)) continue;
        if (isHard(detectionClass(c.witnesses.TB.status), detectionClass(e.status))) vs['TB~' + w] = (vs['TB~' + w] ?? 0) + 1;
    }
    if (JSON.stringify(Object.fromEntries(Object.entries(vs).sort())) !== JSON.stringify(m.counts.hardPairsVsTB_inferredWqcIncluded)) fail('HARD_VS_TB');
    const frozen = {'TB~WQC': 16, 'TB~J2': 17, 'TB~W1C': 13, 'TB~IZ3': 12, 'TB~W1V': 10};
    for (const [k, v] of Object.entries(frozen)) if (vs[k] !== v) fail('FROZEN_HARD_NOT_REPRODUCED ' + k);
    // The 16 TB/WQC hard cells are exactly the earlier authority packet's list.
    const auth = json(FILES.authority);
    const authWqc = auth.cells.filter((c) => c.comparison.hardConflictWith.includes('WQC')).map((c) => c.cellId).sort();
    const mineWqc = m.cells.filter((c) => c.witnesses.WQC.status && isHard(detectionClass(c.witnesses.TB.status), detectionClass(c.witnesses.WQC.status))).map((c) => c.cellId).sort();
    if (JSON.stringify(authWqc) !== JSON.stringify(mineWqc)) fail('AUTHORITY_WQC_LIST');
    for (const c of m.cells) if (auth.cells.find((x) => x.cellId === c.cellId)?.disposition !== c.priorAuthorityDisposition) fail('AUTHORITY_DISPOSITION ' + c.cellId);
    // Overlay, gaps and contests of the W2 profile.
    if (m.counts.j2Overlay !== 15 || m.counts.j2Unresolved !== 9) fail('W2_CLASSES');
    const documentedOverlay = m.cells.filter((c) => c.witnesses.J2.overlay && c.witnesses.J2.w2ProfileStatus === 'DOCUMENTED').length;
    return {cells: m.cells.length, classification: m.counts.classification, cellsWithAnyHardPair: m.counts.cellsWithAnyHardPair, hardVsTB: vs, documentedOverlay};
}

// ---------- L4: each cited Toàn Thư line carries what is cited ----------
const WQC_TOKEN = {tu_vi: '紫', thien_co: '机', thai_duong: '日', vu_khuc: '武', thien_dong: '同', liem_trinh: '廉', thien_phu: '府', thai_am: '月', tham_lang: '贪', cu_mon: '巨', thien_tuong: '相', thien_luong: '梁', that_sat: '杀', pha_quan: '破'};
export function checkLocators(m, read = text) {
    const cache = {};
    const lineOf = (loc) => { const i = loc.lastIndexOf(':'), f = loc.slice(0, i), n = Number(loc.slice(i + 1)); cache[f] ??= read(f).split('\n'); return {lines: cache[f], n, line: cache[f][n - 1] ?? fail('LOCATOR_LINE ' + loc)}; };
    let checked = 0;
    for (const c of m.cells) for (const w of ['WQC', 'W1C', 'J2', 'IZ3', 'W1V']) {
        const e = c.witnesses[w];
        if (!(e.explicit || e.inferred) || !e.status || e.status === 'NOT_STATED') continue;
        const {lines, n, line} = lineOf(e.locator);
        if (w === 'WQC') {
            // A chart row spans three lines from the cited one; the star token and the branch label must be in it.
            const block = lines.slice(n - 1, n + 2).join('\n');
            if (!block.includes(WQC_TOKEN[c.star]) || !block.includes(c.branchHan)) fail(`LOCATOR_CONTENT ${c.cellId} WQC`);
        } else if (!line.includes(e.status)) fail(`LOCATOR_CONTENT ${c.cellId} ${w} ${e.status}`);
        checked++;
    }
    return {locatorLinesChecked: checked};
}

// ---------- errata reproduced (DISPUTE_REGISTER.md DR-E01, DR-E02) ----------
export function checkErrata(m) {
    // DR-E01: the decision contract says 13 DOCUMENTED cells carry 閑; the W2 profile has 12 (plus 3 on UNRESOLVED cells, 15 in all).
    const line84 = text('docs/planning/M3_DECISION_CONTRACT_D1_D6.md').split('\n')[83];
    if (!line84.includes('13 DOCUMENTED cells carry 閑')) fail('ERRATUM_E01_TEXT_MOVED');
    const w2 = json(FILES.w2).cells;
    let documented = 0, all = 0;
    for (const row of Object.values(w2)) for (const c of Object.values(row)) if (c.overlay?.length) { all++; if (c.status === 'DOCUMENTED') documented++; }
    if (documented !== 12 || all !== 15 || m.cells.filter((c) => c.witnesses.J2.overlay).length !== all) fail('ERRATUM_E01_COUNT');
    // DR-E02: d1-options counts 不得地 as adverse and reports 18 HARD; under the frozen rule (不得地 = 0?, never hard) the same three
    // tables give 17, and the extra cell is thai_am Mùi.
    const opt = json('docs/knowledge/research/chinhtinh-d1/d1-options.generated.json');
    const theirs = opt.contradictions.filter((x) => x.kind === 'HARD').map((x) => `${x.star}:${VN[x.branch - 1]}`).sort();
    const mine = m.cells.filter((c) => c.hardPairs.some((p) => p === 'TB~J2') || (c.witnesses.WQC.status && isHard(detectionClass(c.witnesses.TB.status), detectionClass(c.witnesses.WQC.status)))).map((c) => c.cellId).sort();
    const extra = theirs.filter((x) => !mine.includes(x)), missing = mine.filter((x) => !theirs.includes(x));
    if (theirs.length !== 18 || mine.length !== 17 || JSON.stringify(extra) !== '["thai_am:Mùi"]' || missing.length) fail('ERRATUM_E02');
    return {contractLine84Says: 13, documentedOverlay: documented, overlayTotal: all, d1OptionsHard: theirs.length, frozenRuleHard: mine.length, extra};
}

// ---------- 4. no profile applied implicitly ----------
export async function checkNoImplicitProfile() {
    const imp = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
    const {createD1Hook} = await imp('backend/src/knowledge/semantics/domainContracts/d1Brightness.js');
    const {P2_REACHABLE_DECISION_KEYS, DK} = await imp('backend/src/knowledge/semantics/domainContracts/contracts.js');
    const {PROPOSED_CLAUSE_BINDINGS} = await imp('backend/src/knowledge/semantics/sourceBrightness/bindings.js');
    const hook = createD1Hook();
    const r1 = hook({op: 'brightness', star: 'cu_mon', target: 'dien_trach', grades: ['M']}, 'condition', '/condition', {normalized: {palaces: []}});
    const r2 = hook({op: 'brightness', star: 'thai_duong', target: 'tai_bach', grades: ['M']}, 'condition', '/condition', {normalized: {palaces: []}});
    if (r1.status !== 'UNRESOLVED' || r1.detail.reasons.join() !== 'PALACE_BRIGHTNESS_NOT_DECIDED') fail('PALACE_GUARD_CHANGED');
    if (r2.status !== 'UNRESOLVED' || r2.detail.reasons.join() !== 'DN_GRADE_OPEN') fail('DN_GUARD_CHANGED');
    if (P2_REACHABLE_DECISION_KEYS.includes('MDC-D1-D6/1#D1') || P2_REACHABLE_DECISION_KEYS.some((k) => k.startsWith('MDC-D1-D6/'))) fail('D1_REACHABLE_FROM_P2');
    if (DK.D1 !== 'MDC-D1-D6/1#D1') fail('DK_D1');
    if (PROPOSED_CLAUSE_BINDINGS.some((b) => b.adopted !== false)) fail('BINDING_ADOPTED');
    const pins = json('backend/src/knowledge/semantics/domainContracts/adoptionPins.json');
    const runtime = text('backend/src/knowledge/v3Release/v3Runtime.js');
    if (!/V3_DOMAIN_AUTHORITY_V2_BASE=null;/.test(runtime)) fail('V2_LANE_ON');
    const base = /V3_DOMAIN_AUTHORITY_BASE='([0-9a-f]{40})'/.exec(runtime)?.[1] ?? fail('RUNTIME_BASE');
    const release = json(FILES.release);
    if (/brightness|MDC-D1/.test(JSON.stringify(release))) fail('RELEASE_USES_BRIGHTNESS');
    for (const p of ['wqc-qing-ws2', 'w2-iztro-juan2', 'rt-engine-convention']) if (json(`backend/src/data/brightness-profiles/${p}.v1.json`).approval.status !== 'unapproved') fail('PROFILE_APPROVED ' + p);
    if (existsSync(resolve(ROOT, 'docs/planning/adoption/M3-D1-D6.adoption.json'))) fail('OWNER_ADOPTION_RECORD_APPEARED');
    return {palaceGuard: 'PALACE_BRIGHTNESS_NOT_DECIDED', thaiDuongGuard: 'DN_GRADE_OPEN', adoptionPins: pins.length, runtimeBase: base};
}

// ---------- 5. git: runtime unchanged against the base; the change is additive ----------
export const GUARDED = ['backend', 'docs/planning', 'docs/tuvi', 'docs/engineering/D1_D6_IMPLEMENTATION_SPEC.md', 'docs/knowledge/sources.json', 'scripts'];
const INVENTORY = 'docs/engineering/meta/DOCUMENTATION_INVENTORY.json';
// The verbatim owner record is pinned by its LF sha256, so any later edit of the owner text fails the guard.
export const ALLOWED_ADDITION_SHA256 = Object.freeze({
    'docs/planning/adoption/OD-D1D6-P2-01.decision.md': '0e989d981a73a8379cee43fcccaca824e7836fafc749ca107a60e74622d70fa1',
    'docs/planning/adoption/OD-D1D6-P2-01a.clarification.md': '46df46ec9dde08d519c3792081f96de9c73e67435132e41699cc77842b2419f6'
});
export const ALLOWED_ADDITIONS = Object.freeze(Object.keys(ALLOWED_ADDITION_SHA256));
const allowedAdditionIntact = (p) => {
    try { return createHash('sha256').update(readFileSync(resolve(ROOT, p), 'utf8').replace(/\r\n/g, '\n')).digest('hex') === ALLOWED_ADDITION_SHA256[p]; } catch { return false; }
};
export function gitBase(run = (args) => execFileSync('git', args, {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']})) {
    const ok = (args) => { try { return run(args).trim(); } catch { return null; } };
    if (ok(['rev-parse', '--is-inside-work-tree']) !== 'true') return {base: null, note: 'not a git work tree; git checks skipped'};
    if (process.env.RESEARCH_CI_BASE && /^[0-9a-f]{40}$/.test(process.env.RESEARCH_CI_BASE)) return {base: process.env.RESEARCH_CI_BASE, via: 'RESEARCH_CI_BASE', run};
    const mb = ok(['merge-base', 'HEAD', 'refs/remotes/origin/main']);
    if (mb) return {base: mb, via: 'merge-base HEAD origin/main', run};
    if (ok(['cat-file', '-e', BASELINE + '^{commit}']) !== null) return {base: BASELINE, via: 'package baseline', run};
    return {base: null, note: 'no origin/main and no baseline commit; git checks skipped'};
}
export function checkGit(g = gitBase()) {
    if (!g.base) return {skipped: g.note};
    const changed = g.run(['diff', '--name-status', '--no-renames', g.base, '--']).split('\n').filter(Boolean).map((l) => l.split('\t'));
    const untracked = g.run(['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean).map((p) => ['A', p]);
    // Reviewed allowance: the owner decision record OD-D1D6-P2-01 (answers to this package) is the one guarded
    // addition; only as a new file ('A'), never a modification of an existing record.
    const all = [...changed, ...untracked].filter(([s, p]) => !(s === 'A' && ALLOWED_ADDITIONS.includes(p) && allowedAdditionIntact(p)));
    const guarded = all.filter(([, p]) => GUARDED.some((x) => p === x || p.startsWith(x + '/')));
    if (guarded.length) fail('GUARDED_PATH_CHANGED ' + guarded.map((x) => x.join(' ')).join(', '));
    const outside = all.filter(([s, p]) => !(p.startsWith(DIR + '/') && s === 'A') && !(p === INVENTORY && s === 'M'));
    if (outside.length) fail('NOT_ADDITIVE ' + outside.map((x) => x.join(' ')).join(', '));
    return {base: g.base, via: g.via, changed: all.length};
}

// ---------- 6. the 27 BLOCKED_D1 cells ----------
// Longest run of consecutive Han characters (with ， 、 …) allowed in the P2 files: grade clauses are quoted short (M2).
export const MAX_HAN_RUN = 15;
export function longestHanRun(s) { return Math.max(0, ...(s.match(/[㐀-鿿，、…]+/g) ?? []).map((r) => r.length)); }
export function validateP2(p2) {
    if (p2.status?.decision !== 'NOTHING_ADOPTED' || p2.status.runtimeChange !== 'NONE') fail('P2_STATUS');
    const cov = text(FILES.coverage).split('\n');
    const bd1 = [...new Set(cov.map((l) => /^\| ([a-z_]+) \| ([a-z_]+) \| BD1 \|/.exec(l)).filter(Boolean).map((m) => `${m[1]}:${m[2]}`))].sort();
    if (bd1.length !== 27 || !cov.some((l) => /^\| BD1 \| BLOCKED_D1 \| 27 \|/.test(l))) fail('COVERAGE_BD1_COUNT');
    if (JSON.stringify(p2.cells.map((c) => `${c.palace}:${c.star}`).sort()) !== JSON.stringify(bd1)) fail('P2_CELL_SET');
    const j2 = text(FILES.j2);
    if (sha(j2) !== p2.j2Sha256) fail('J2_SHA');
    const lines = j2.split('\n');
    const decode = (id) => Buffer.from(id.replace(/^v3u-/, ''), 'base64url').toString('utf8');
    const units = json(FILES.release).candidates.map((c) => ({id: decode(c.candidateId), publication: c.publication}));
    const PROFILES = Object.keys(p2.classCounts);
    for (const c of p2.cells) {
        if (sha(lines[c.j2EntryLine - 1]) !== c.entryLineSha256) fail('J2_ENTRY ' + c.cell);
        if ('entryText' in c) fail('ENTRY_TEXT_QUOTED ' + c.cell);
        for (const cl of c.clauses) {
            const ln = lines[cl.j2Line - 1], clause = ln.slice(cl.start, cl.start + cl.length);
            if (sha(clause) !== cl.clauseSha256 || !clause.startsWith(cl.quote) || 'verbatim' in cl) fail('J2_CLAUSE ' + c.cell + ' ' + cl.j2Line);
            if (cl.predicate.op !== 'brightness' || cl.predicate.star !== c.star || cl.predicate.target !== c.palace) fail('PREDICATE ' + c.cell);
            if (!cl.words.every((w) => ['廟', '旺', '陷'].includes(w))) fail('WORDS ' + c.cell);
            for (const p of PROFILES) {
                const r = cl.perProfile[p], n = Object.values(r.tally).reduce((a, b) => a + b, 0);
                if (n !== r.seatsTotal || r.seatsTotal !== c.seatsFound) fail('TALLY ' + c.cell + p);
                const undecided = Object.entries(r.tally).filter(([k]) => k !== 'MATCH' && k !== 'NO_MATCH').reduce((a, [, v]) => a + v, 0);
                if (undecided !== r.undecidedSeats) fail('UNDECIDED ' + c.cell + p);
            }
        }
        const rel = units.filter((u) => u.id.startsWith(`P2:${c.star}:${c.palace}:`));
        if (rel.some((u) => u.publication === 'released') || c.release.releasedUnits.length || c.release.countedAsReleased !== false || c.release.runtimeServed !== false) fail('RELEASED ' + c.cell);
        if (JSON.stringify(rel.map((u) => `${u.id} (${u.publication})`)) !== JSON.stringify(c.release.withheldUnits)) fail('WITHHELD ' + c.cell);
        if (c.profileAloneSufficient !== false || !c.profileAloneReasons.some((x) => x.startsWith('U1')) || !c.profileAloneReasons.some((x) => x.startsWith('U2'))) fail('ALONE ' + c.cell);
    }
    for (const p of PROFILES) for (const n of [1, 2, 3, 4, 5]) if (p2.cells.filter((c) => c.classByProfile[p] === n).length !== p2.classCounts[p][n]) fail(`P2_COUNT ${p} ${n}`);
    const want = {W2_FOLD: [19, 7, 1, 0, 0], W2_FOLD_DN: [19, 7, 1, 0, 0], W2_FOLD_P2: [21, 5, 1, 0, 0], W2_RAW: [0, 2, 0, 25, 0], T1: [25, 2, 0, 0, 0], WQC: [16, 3, 0, 8, 0], AGREE: [6, 8, 0, 13, 0]};
    for (const [p, v] of Object.entries(want)) if (JSON.stringify([1, 2, 3, 4, 5].map((n) => p2.classCounts[p][n])) !== JSON.stringify(v)) fail('P2_HEADLINE ' + p);
    const full = p2.cells.filter((c) => c.w2FoldBestClauseDecidedAtEverySeat).map((c) => c.cell);
    if (JSON.stringify(full) !== JSON.stringify(p2.w2FoldClass1DecidedAtEverySeat) || full.length !== 10) fail('FULL10');
    for (const c of p2.cells) {
        // "decided at every seat" means a class-1 best clause whose W2_FOLD tally has no undecided seat.
        const best = c.clauses.filter((cl) => c.bestClauses.W2_FOLD.includes(cl.clauseId));
        if (c.w2FoldBestClauseDecidedAtEverySeat !== (c.classByProfile.W2_FOLD === 1 && best.some((cl) => cl.perProfile.W2_FOLD.undecidedSeats === 0))) fail('FULL_FLAG ' + c.cell);
    }
    // The decided P2 rule (OD-D1D6-P2-01 + OD-D1D6-P2-01a): 7 class-1 cells decided at every seat, and no leaf decided at a 閑 seat.
    const dr = p2.decidedRule;
    if (!dr || dr.profile !== 'W2_FOLD_P2' || JSON.stringify(dr.classCounts) !== JSON.stringify(p2.classCounts.W2_FOLD_P2)) fail('DECIDED_RULE');
    const fullP2 = p2.cells.filter((c) => c.decidedRuleBestClauseDecidedAtEverySeat).map((c) => c.cell);
    if (JSON.stringify(fullP2) !== JSON.stringify(dr.class1DecidedAtEverySeat) || fullP2.length !== 7) fail('FULL_DECIDED');
    for (const c of p2.cells) {
        const best = c.clauses.filter((cl) => c.bestClauses.W2_FOLD_P2.includes(cl.clauseId));
        if (c.decidedRuleBestClauseDecidedAtEverySeat !== (c.classByProfile.W2_FOLD_P2 === 1 && best.some((cl) => cl.perProfile.W2_FOLD_P2.undecidedSeats === 0))) fail('FULL_FLAG_P2 ' + c.cell);
    }
    const w2cells = json(FILES.w2).cells;
    let idleSeats = 0;
    for (const c of p2.cells) for (const cl of c.clauses) for (const [br, r] of Object.entries(cl.byBranch)) {
        if (!(w2cells[c.star]?.[String(VN.indexOf(br) + 1)]?.overlay ?? []).length) continue;
        idleSeats++;
        if (r.W2_FOLD_P2 === 'MATCH' || r.W2_FOLD_P2 === 'NO_MATCH') fail('IDLE_SEAT_DECIDED ' + c.cell + ' ' + br);
    }
    if (!idleSeats) fail('IDLE_SEATS_NONE');
    const rev = p2.cells.filter((c) => c.polarityReversals['W2_FOLD~T1'].length).length;
    if (rev !== p2.polarityReversalCellCounts['W2_FOLD~T1'] || rev !== 11) fail('REVERSALS');
    // M4: the 11 reversal cells sit on 4 star-branch seats of 3 stars; 6 of them on 太陰 寅.
    const seats = p2.polarityReversalSeats['W2_FOLD~T1'];
    if (Object.keys(seats).length !== 4 || new Set(Object.keys(seats).map((k) => k.split(':')[0])).size !== 3 || seats['thai_am:Dần']?.length !== 6) fail('REVERSAL_SEATS');
    if (p2.unlockedByBrightnessAlone.length !== 0) fail('UNLOCKED_ALONE');
    for (const f of [FILES.p2, FILES.witnesses, FILES.notes, DIR + '/P2_IMPACT.md', DIR + '/CHART_WITNESSES.md']) if (longestHanRun(text(f)) > MAX_HAN_RUN) fail('LONG_HAN_QUOTE ' + f);
    return {cells: p2.cells.length, classCounts: p2.classCounts, fullyDecidedW2Fold: full.length, fullyDecidedP2: fullP2.length, idleSeatsHeld: idleSeats, reversalCells: rev, reversalSeats: Object.keys(seats), withheld: p2.cells.filter((c) => c.release.withheldUnits.length).map((c) => c.cell)};
}

/** M3: rebuild the P2 layer from committed files with build-p2.mjs and require byte-identical outputs. */
export async function checkP2Rebuild() {
    const {buildP2, serializeAll, OUTPUTS} = await import('./build-p2.mjs');
    const out = serializeAll(await buildP2());
    for (const [k, f] of Object.entries(OUTPUTS)) if (text(DIR + '/' + f) !== out[k]) fail('P2_REBUILD_DIFFERS ' + f);
    const p2 = JSON.parse(out.p2);
    return {rebuilt: Object.values(OUTPUTS), charts: p2.method.charts, classCountsW2Fold: p2.classCounts.W2_FOLD, fullyDecided: p2.w2FoldClass1DecidedAtEverySeat.length, reversalCells: p2.polarityReversalCellCounts};
}

// ---------- 7. chart witnesses ----------
export async function validateWitnesses(wj, p2) {
    const imp = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
    const {solarToLunar} = await imp('backend/src/engine/lunar.js');
    const {hourBranchIndex} = await imp('backend/src/engine/hourBranch.js');
    const {calculateTuVi} = await imp('backend/src/engine/tuviRules.mjs');
    const {normalizeChart} = await imp('backend/src/engine/normalizeChart.js');
    const {loadSourceProfiles} = await imp('backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js');
    const {profileContentSha256} = await imp('backend/src/knowledge/semantics/brightnessProfiles.js');
    const {PROPOSED_CLAUSE_BINDINGS} = await imp('backend/src/knowledge/semantics/sourceBrightness/bindings.js');
    const {createD1Hook} = await imp('backend/src/knowledge/semantics/domainContracts/d1Brightness.js');
    const rt = json(FILES.rt);
    const committed = loadSourceProfiles();
    // SYNTHETIC, in memory only: the simulation's approval of the W2 table with the fold, and the J2 binding set to adopted.
    const synth = structuredClone(committed['w2-iztro-juan2']);
    synth.approval = {status: 'approved', ref: 'synthetic-research', decisionRef: 'Q-BR-99', reviewers: ['synthetic-a', 'synthetic-b'], version: synth.version, contentSha256: profileContentSha256(synth), covers: ['INF-W2-FOLD-01']};
    const simHook = createD1Hook({profiles: {[synth.profileId]: synth}, bindings: [{...PROPOSED_CLAUSE_BINDINGS[0], adopted: true}, ...PROPOSED_CLAUSE_BINDINGS.slice(1)]});
    const committedHook = createD1Hook();
    const LETTER = {廟: 'M', 旺: 'V', 陷: 'H'};
    const cache = new Map();
    const cast = (input) => {
        const k = JSON.stringify(input);
        if (!cache.has(k)) {
            const l = solarToLunar(input.day, input.month, input.year), hb = hourBranchIndex(input.hour);
            const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hb, input.gender, l.isLeapMonth);
            const n = normalizeChart({tuviInfo: t, lunarInfo: l, input: {}});
            cache.set(k, {hourBranch: hb, normalized: n.chart ?? n});
        }
        return cache.get(k);
    };
    const fmt = (r) => r.r + (r.why.length ? `(${r.why.join(',')})` : '');
    const orWords = (parts) => parts.some((p) => p.r === 'MATCH') ? {r: 'MATCH', why: []} : parts.every((p) => p.r === 'NO_MATCH') ? {r: 'NO_MATCH', why: []}
        : {r: parts.some((p) => p.r === 'CONTESTED') ? 'CONTESTED' : 'UNRESOLVED', why: [...new Set(parts.flatMap((p) => p.why))]};
    const t1 = (star, b, words) => orWords(words.map((w) => {
        const row = rt.cells[star], m = LETTER[w];
        if (!Object.values(row).some((c) => c.grade === m)) return {r: 'UNRESOLVED', why: ['WORD_HAS_NO_SEAT_IN_OWN_TABLE']};
        return {r: row[String(b)].grade === m ? 'MATCH' : 'NO_MATCH', why: []};
    }));
    const w2fold = (chart, palace, star, words, strict = false) => {
        const c = structuredClone(chart.normalized);
        for (const p of c.palaces) if (p.functionId === 'menh') p.functionId = '__real_menh';
        for (const p of c.palaces) if (p.functionId === palace) p.functionId = 'menh';
        const env = {normalized: c, chartRef: {hourBranch: chart.hourBranch}, inputMissing: false};
        return orWords(words.map((w) => {
            const r = simHook({op: 'brightness', star, target: 'menh', grades: [LETTER[w]]}, 'condition', '/condition', env);
            const out = r.status === 'MATCH' || r.status === 'NO_MATCH' ? {r: r.status, why: []} : {r: r.detail.state === 'CONTESTED' ? 'CONTESTED' : 'UNRESOLVED', why: r.detail.reasons};
            // W2_FOLD_P2 (OD-D1D6-P2-01a): every leaf at a 閑 seat is UNRESOLVED, the printed base grade is never used.
            return strict && (W2CELLS[star]?.[String(hostBranch(c))]?.overlay ?? []).length && (out.r === 'MATCH' || out.r === 'NO_MATCH') ? {r: 'UNRESOLVED', why: ['OVERLAY_PENDING_QBR01A']} : out;
        }));
    };
    const W2CELLS = json(FILES.w2).cells;
    const hostBranch = (normalized) => normalized.palaces.find((x) => x.functionId === 'menh').branchId; // the relabelled function palace
    let checked = 0, recomputed = 0;
    for (const cell of wj.cells) {
        const pc = p2.cells.find((x) => x.cell === cell.cell) ?? fail('WITNESS_CELL ' + cell.cell);
        for (const cl of cell.clauses) {
            const pcl = pc.clauses.find((x) => x.clauseId === cl.clauseId && x.quote === cl.quote) ?? fail('WITNESS_CLAUSE ' + cl.clauseId);
            const seats = [];
            for (const [p, pr] of Object.entries(cl.perProfile)) for (const kind of ['positive', 'negative']) if (pr[kind]) seats.push({w: pr[kind], p, want: kind === 'positive' ? 'MATCH' : 'NO_MATCH'});
            for (const u of cl.uncertain) seats.push({w: u, uncertain: true});
            for (const s of seats) {
                const chart = cast(s.w.input);
                const pal = chart.normalized.palaces.find((x) => x.functionId === cell.palace) ?? fail('NO_PALACE ' + cell.cell);
                const majors = pal.stars.filter((x) => x.list === 'major').map((x) => x.starId).sort();
                const host = pal.stars.find((x) => x.starId === cell.star) ?? fail('HOST_ABSENT ' + cell.cell);
                if (pal.branchId !== s.w.branchId || VN[pal.branchId - 1] !== s.w.functionPalaceBranch || JSON.stringify(majors) !== JSON.stringify(s.w.majors) ||
                    host.brightness !== s.w.displayedT1 || chart.hourBranch !== s.w.hourBranch || (majors.length === 1) !== s.w.solo) fail('WITNESS_RECAST ' + cell.cell + ' ' + JSON.stringify(s.w.input));
                // Status quo: the committed hook does not decide this palace leaf.
                const today = committedHook({op: 'brightness', star: cell.star, target: cell.palace, grades: [LETTER[pcl.words[0]]]}, 'condition', '/condition', {normalized: chart.normalized, chartRef: {hourBranch: chart.hourBranch}});
                if (today.status !== 'UNRESOLVED' || !['PALACE_BRIGHTNESS_NOT_DECIDED', 'DN_GRADE_OPEN'].includes(today.detail.reasons[0])) fail('STATUS_QUO_DECIDED ' + cell.cell);
                const t1r = t1(cell.star, pal.branchId, pcl.words);
                const w2r = cell.star === 'thai_duong' ? null : w2fold(chart, cell.palace, cell.star, pcl.words);
                const p2r = cell.star === 'thai_duong' ? null : w2fold(chart, cell.palace, cell.star, pcl.words, true);
                if (s.uncertain) {
                    if (fmt(t1r) !== s.w.results.T1) fail('UNCERTAIN_T1 ' + cell.cell);
                    if (w2r && fmt(w2r) !== s.w.results.W2_FOLD) fail('UNCERTAIN_W2 ' + cell.cell);
                    if (p2r && fmt(p2r) !== s.w.results.W2_FOLD_P2) fail('UNCERTAIN_W2_P2 ' + cell.cell);
                    recomputed++;
                } else if (s.p === 'T1') { if (t1r.r !== s.want) fail('WITNESS_T1 ' + cell.cell); recomputed++; }
                else if (s.p === 'W2_FOLD') { if (!w2r || w2r.r !== s.want) fail('WITNESS_W2 ' + cell.cell); recomputed++; }
                else if (s.p === 'W2_FOLD_P2' && p2r) { if (p2r.r !== s.want) fail('WITNESS_W2_P2 ' + cell.cell); recomputed++; }
                checked++;
            }
        }
    }
    return {witnessSeatsChecked: checked, resultsRecomputed: recomputed, chartsCast: cache.size};
}

// ---------- 8. no Tân Biên text ----------
const words = (s) => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
// Domain vocabulary, not authored text: the twelve branch names, the five grade names and the words of the 14 star names. A shingle
// made only of these words (for example a list of branches) is not counted as reproduced text.
export const VOCAB = new Set(('tí tý sửu dần mão thìn tị tỵ ngọ mùi thân dậu tuất hợi miếu vượng đắc địa bình hòa hãm ' +
    'tử vi thiên cơ thái dương vũ khúc đồng liêm trinh phủ âm tham lang cự môn tướng lương thất sát phá quân').split(' '));
export function shingles(s, n = 6) { const w = words(s), out = new Set(); for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(' ')); return out; }
/** Shared 6-word shingles between a private text and packet files, ignoring shingles made only of domain vocabulary. */
export function findShingleHits(privateText, filesByName) {
    const tbSet = shingles(privateText), hits = [];
    let vocabOnly = 0;
    for (const [f, body] of Object.entries(filesByName)) for (const s of shingles(body)) if (tbSet.has(s)) { if (s.split(' ').every((w) => VOCAB.has(w))) vocabOnly++; else hits.push(`${f}: ${s}`); }
    return {hits, vocabOnly};
}
export function packetFiles() { return readdirSync(HERE).filter((f) => /\.(md|json|mjs)$/.test(f)).sort(); }
export function checkNoTanBienText(tbPath = process.env.TANBIEN_TXT, matrix = null) {
    if (!tbPath || !existsSync(tbPath)) return {skipped: 'private Tân Biên text not available (set TANBIEN_TXT to its path to run the 6-word shingle and line-sha checks)'};
    const tb = readFileSync(tbPath, 'utf8').replaceAll('\r\n', '\n');
    const {hits, vocabOnly} = findShingleHits(tb, Object.fromEntries(packetFiles().map((f) => [f, readFileSync(resolve(HERE, f), 'utf8')])));
    if (hits.length) fail('TAN_BIEN_TEXT ' + hits.slice(0, 5).join(' | '));
    let lines = 0;
    if (matrix) {
        const tl = tb.split('\n');
        for (const c of matrix.cells) {
            const loc = c.witnesses.TB.locator;
            const ln = tl[loc.line - 1].replace(/\r$/, '');
            if (sha(ln) !== loc.lineSha256) fail('TB_LINE_SHA ' + c.cellId);
            // L4: the cited line carries the grade name and the branch name (either spelling of Tí/Tý and Tị/Tỵ).
            const branch = {Tí: ['Tí', 'Tý'], Tị: ['Tị', 'Tỵ']}[c.branch] ?? [c.branch], nl = ln.normalize('NFC');
            if (!nl.includes(c.witnesses.TB.status) || !branch.some((x) => nl.includes(x))) fail('TB_LINE_CONTENT ' + c.cellId);
            lines++;
        }
        if (matrix.witnesses.TB.fileSha256 !== sha(tb) && matrix.witnesses.TB.fileSha256 !== sha(readFileSync(tbPath))) fail('TB_FILE_SHA');
    }
    return {files: packetFiles().length, shingleHits: 0, vocabularyOnlyShinglesIgnored: vocabOnly, tbLinesChecked: lines};
}

export async function validateAll() {
    const m = json(FILES.matrix), p2 = json(FILES.p2), wj = json(FILES.witnesses);
    return {
        pins: await checkPins(m),
        matrix: validateMatrix(m),
        locators: checkLocators(m),
        errata: checkErrata(m),
        noImplicitProfile: await checkNoImplicitProfile(),
        git: checkGit(),
        p2: validateP2(p2),
        p2Rebuild: await checkP2Rebuild(),
        witnesses: await validateWitnesses(wj, p2),
        tanBien: checkNoTanBienText(process.env.TANBIEN_TXT, m),
    };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    console.log(JSON.stringify(await validateAll(), null, 1));
}
