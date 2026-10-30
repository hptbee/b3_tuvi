// D-3 Tứ Hóa authority: deterministic 10 stems x 4 transformations = 40-cell evidence matrix.
// Every source value is re-parsed here from committed, hash-pinned witness bytes. No source cell is ever filled from
// the runtime table; the runtime is a comparison column only. Chart-level consequences are engine observations
// (calculateTuVi is imported read-only), never expectations. Run: node build.mjs --write
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname, relative, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../../../..');
export const DIR = relative(ROOT, HERE).replaceAll('\\', '/');
export const OUTPUT = 'tuhoa-authority.json';
export const MATRIX = 'MATRIX.md';
export const sha = (t) => createHash('sha256').update(t).digest('hex');
export const serialize = (x) => JSON.stringify(x, null, 2) + '\n';
export function text(p) {
    if (typeof p !== 'string' || !/^(docs|backend)\//.test(p) || p.includes('\\') || p.split('/').some((s) => !s || s === '.' || s === '..')) throw Error('UNSAFE_PATH ' + p);
    return readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
}
// Span digest convention shared with v3-f01-independent-placement-audit/common.mjs (checkSpans).
export const spanText = (p, a, b, read = text) => read(p).split('\n').slice(a - 1, b).join('\n') + '\n';
export const spanSha = (p, a, b, read = text) => sha(spanText(p, a, b, read));

const R = 'docs/knowledge/research/';
export const INPUTS = {
    w1k: R + 'knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
    w1j: R + 'knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt',
    ws2: R + 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
    ws2Index: R + 'source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json',
    iz3: R + 'juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    t1: R + 'v3-f01-independent-placement-audit/evidence/t1-calculation-spans.txt',
    t1Pins: R + 'v3-f01-independent-placement-audit/sources.authored.json',
    t1Acquisition: R + 'v3-f01-independent-placement-audit/evidence/acquisition.json',
    t1ImageCheck: R + 'v3-f01-independent-placement-audit/SOURCE_RULES.md',
    izDoc: R + 'fortune/modern-minor/review-context.txt',
    izCode: R + 'fortune/modern-decadal-mutagen/raw/src/data/heavenlyStems.ts',
    frozenMatrix: R + 'knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json',
    conflictDossier: R + 'knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.md',
    sources: 'docs/knowledge/sources.json',
    runtime: 'backend/src/data/tuHoaMap.json',
    researchTables: 'backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json',
    formulaV1: 'backend/src/data/formulaV1.mjs',
    wave1a: R + 'v3-m3-menh-wave1a-units/menh-wave1a-units.json',
    wave1b: R + 'v3-m3-menh-wave1b-units/wave1b-units.json'
};

export const STEMS_HAN = [...'甲乙丙丁戊己庚辛壬癸'];
export const STEMS_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const SLOTS = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];
export const SLOTS_HAN = ['祿', '權', '科', '忌'];
// One-character verse abbreviations (traditional and simplified). 弼 is expanded to 右弼 (Hữu Bật) by convention:
// both 全書 editions print 弼 without 左/右 (EXP-弼). 府 is 天府, 左 is 左輔.
export const ABBR = {廉: 'liem_trinh', 破: 'pha_quan', 武: 'vu_khuc', 陽: 'thai_duong', 阳: 'thai_duong', 日: 'thai_duong',
    機: 'thien_co', 机: 'thien_co', 梁: 'thien_luong', 紫: 'tu_vi', 月: 'thai_am', 陰: 'thai_am', 阴: 'thai_am', 同: 'thien_dong',
    昌: 'van_xuong', 巨: 'cu_mon', 貪: 'tham_lang', 贪: 'tham_lang', 弼: 'huu_bat', 右: 'huu_bat', 曲: 'van_khuc', 相: 'thien_tuong',
    府: 'thien_phu', 左: 'ta_phu'};
export const FULL_HAN = {貪狼: 'tham_lang', 天同: 'thien_dong', 天機: 'thien_co', 巨門: 'cu_mon', 太陽: 'thai_duong', 廉貞: 'liem_trinh', 武曲: 'vu_khuc'};
// Vietnamese display names: runtime spelling plus the T1 spelling Tả Phụ (same star, spelling normalised).
export const VI = {'Liêm Trinh': 'liem_trinh', 'Phá Quân': 'pha_quan', 'Vũ Khúc': 'vu_khuc', 'Thái Dương': 'thai_duong', 'Thiên Cơ': 'thien_co',
    'Thiên Lương': 'thien_luong', 'Tử Vi': 'tu_vi', 'Thái Âm': 'thai_am', 'Thiên Đồng': 'thien_dong', 'Văn Xương': 'van_xuong', 'Cự Môn': 'cu_mon',
    'Tham Lang': 'tham_lang', 'Hữu Bật': 'huu_bat', 'Văn Khúc': 'van_khuc', 'Thiên Tướng': 'thien_tuong', 'Thiên Phủ': 'thien_phu',
    'Tả Phù': 'ta_phu', 'Tả Phụ': 'ta_phu'};
export const IZ_ID = {lianzhenMaj: 'liem_trinh', pojunMaj: 'pha_quan', wuquMaj: 'vu_khuc', taiyangMaj: 'thai_duong', tianjiMaj: 'thien_co',
    tianliangMaj: 'thien_luong', ziweiMaj: 'tu_vi', taiyinMaj: 'thai_am', tiantongMaj: 'thien_dong', wenchangMin: 'van_xuong', jumenMaj: 'cu_mon',
    tanlangMaj: 'tham_lang', youbiMin: 'huu_bat', wenquMin: 'van_khuc', zuofuMin: 'ta_phu'};
const IZ_STEM = ['jia', 'yi', 'bing', 'ding', 'wu', 'ji', 'geng', 'xin', 'ren', 'gui'].map((s) => s + 'Heavenly');

// Witness locators: exact file, lines, and what the lines must contain. Hashes are computed, never typed.
export const LOCATORS = [
    {id: 'W1-HEADING', key: 'w1k', start: 51, end: 51, role: 'natal year-stem heading 論生年干挨次而化'},
    {id: 'W1-VERSE', key: 'w1k', start: 52, end: 57, role: 'Ming verse rows 甲..癸 (f76L c7-10, f77R c1); lines 55-56 are the frame break'},
    {id: 'W1-GLOSS', key: 'w1k', start: 58, end: 58, role: 'Ming gloss fixing slot order 祿權科忌 for 甲'},
    {id: 'WS2-HEADING', key: 'ws2', start: 21, end: 21, role: 'Qing heading 论生年干 (WS2 rev 1963110 line 76)'},
    {id: 'WS2-VERSE', key: 'ws2', start: 22, end: 27, role: 'Qing verse rows with their @@ headers (WS2 lines 78, 80, 82)'},
    {id: 'WS2-GLOSS', key: 'ws2', start: 29, end: 29, role: 'Qing gloss fixing slot order for 甲 (WS2 line 84)'},
    {id: 'T1-HOA', key: 't1', start: 18, end: 27, role: 'T1 §8.23 p14 table rows Giáp..Quý (pdftotext -layout of the working PDF)'},
    {id: 'T1-IMAGE-CHECK', key: 't1ImageCheck', start: 41, end: 41, role: 'prior audit: author and independent reviewer viewed p14 image; Tân Quyền prints Thiên Lương'},
    {id: 'IZD-TABLE', key: 'izDoc', start: 2529, end: 2533, role: 'iztro doc 安四化星訣 rows'},
    {id: 'IZD-LABEL', key: 'izDoc', start: 2535, end: 2535, role: 'iztro doc self-label 南派四化; 四化各派有所不同'},
    {id: 'IZC-MUTAGEN', key: 'izCode', start: 27, end: 84, role: 'iztro heavenlyStems mutagen arrays'},
    {id: 'W1J-XU-LIST', key: 'w1j', start: 177, end: 181, role: 'Ming 卷五 戌 不入廟化凶 list (冊2 f44R c4-8, AI)'},
    {id: 'IZ3-XU-LIST', key: 'iz3', start: 236, end: 237, role: 'Qing (iztro 卷三 transcription) 戌 化兇 list'},
    {id: 'T07-RULING', key: 'conflictDossier', start: 157, end: 179, role: 'wave-3.1 T07 internal-inconsistency analysis (research, AI)'}
];

const fail = (m) => { throw Error(m); };
const lines = (key, a, b, read) => read(INPUTS[key]).split('\n').slice(a - 1, b);

// ---- witness parsers (pure functions of the text) ----
export function parseW1(read = text) {
    const L = lines('w1k', 52, 57, read);
    if (L[3] !== '' || !/^== 冊1 frame 77 R/.test(L[4])) fail('W1_FRAME_BREAK');
    const body = [L[0], L[1], L[2], L[5]].map((l) => l.replace(/^\d+ /, '')).join('　');
    const phrases = body.split('　').filter(Boolean);
    if (phrases.length !== 10) fail('W1_PHRASES ' + phrases.length);
    return phrases.map((p, i) => {
        const glyph = p.startsWith('[己/巳]') ? '[己/巳]' : p[0];
        if (glyph !== STEMS_HAN[i] && !(i === 5 && glyph === '[己/巳]')) fail('W1_STEM ' + i);
        const raw = [...p.slice(glyph.length)].slice(0, 4).join('');
        return {stem: i, glyph, raw, phrase: p, stars: [...raw].map((c) => ABBR[c] ?? fail('W1_ABBR ' + c)), fileLine: i < 3 ? 52 : i < 6 ? 53 : i < 9 ? 54 : 57};
    });
}
export function parseWs2(read = text) {
    const L = lines('ws2', 22, 27, read);
    const headers = [L[0], L[2], L[4]].map((h) => h.match(/^@@ rev=1963110 lines=(\d+)-\1 sha1=([0-9a-f]{40})$/) ?? fail('WS2_HEADER'));
    const rows = [L[1], L[3], L[5]];
    const out = [];
    rows.forEach((row, r) => row.split(/[，。]/).filter(Boolean).forEach((p) => {
        const i = out.length;
        if (p[0] !== STEMS_HAN[i]) fail('WS2_STEM ' + i);
        const raw = [...p.slice(1)].slice(0, 4).join('');
        out.push({stem: i, glyph: p[0], raw, phrase: p, stars: [...raw].map((c) => ABBR[c] ?? fail('WS2_ABBR ' + c)), fileLine: 23 + 2 * r, ws2Line: Number(headers[r][1]), ws2Sha1: headers[r][2]});
    }));
    if (out.length !== 10) fail('WS2_ROWS');
    return out;
}
export function parseT1(read = text) {
    const L = lines('t1', 18, 27, read);
    return L.map((l, i) => {
        const cols = l.trim().split(/\s{2,}/);
        const stem = cols[0].replace('Qúy', 'Quý');
        if (stem !== STEMS_VI[i] || cols.length !== 5) fail('T1_ROW ' + i);
        return {stem: i, glyph: cols[0], raw: cols.slice(1).join(' | '), stars: cols.slice(1).map((n) => VI[n] ?? fail('T1_NAME ' + n)), fileLine: 18 + i,
            spelling: cols.includes('Tả Phụ') ? 'T1 prints Tả Phụ; normalised to ta_phu (runtime spelling Tả Phù)' : null};
    });
}
export function parseIzDoc(read = text) {
    const L = lines('izDoc', 2529, 2533, read);
    const out = [];
    L.forEach((l, r) => l.split(/[，。]/).map((s) => s.trim()).filter(Boolean).forEach((p) => {
        const i = out.length;
        if (p[0] !== STEMS_HAN[i] || [...p].length !== 5) fail('IZD_ROW ' + i);
        out.push({stem: i, glyph: p[0], raw: p.slice(1), phrase: p, stars: [...p.slice(1)].map((c) => ABBR[c] ?? fail('IZD_ABBR ' + c)), fileLine: 2529 + r});
    }));
    if (out.length !== 10) fail('IZD_ROWS');
    return out;
}
export function parseIzCode(read = text) {
    const L = read(INPUTS.izCode).split('\n');
    return IZ_STEM.map((key, i) => {
        const at = L.findIndex((l) => l.trim() === key + ': {');
        if (at < 0) fail('IZC_KEY ' + key);
        const off = L.slice(at, at + 7).findIndex((l) => /^\s*mutagen: \[/.test(l));
        const line = L[at + off], ids = [...line.matchAll(/'(\w+)'/g)].map((m) => m[1]);
        if (off < 0 || ids.length !== 4) fail('IZC_MUTAGEN ' + key);
        return {stem: i, glyph: key, raw: ids.join(','), stars: ids.map((x) => IZ_ID[x] ?? fail('IZC_ID ' + x)), fileLine: at + off + 1};
    });
}
export function parseRuntime(read = text) {
    const t = JSON.parse(read(INPUTS.runtime));
    if (JSON.stringify(Object.keys(t)) !== JSON.stringify(STEMS_HAN.map((_, i) => String(i)))) fail('RUNTIME_KEYS');
    return STEMS_HAN.map((_, i) => ({stem: i, glyph: String(i), raw: t[String(i)].join(' | '), stars: t[String(i)].map((n) => VI[n] ?? fail('RT_NAME ' + n))}));
}
// The 甲 gloss in both 全書 editions fixes the slot order.
export function parseGloss(line) {
    const m = [...line.matchAll(/(廉貞|廉贞|破軍|破军|武曲|太陽|太阳)化(祿|禄|權|权|科|忌)/g)].map((x) => x[2].replace('禄', '祿').replace('权', '權'));
    return m;
}
// 戌 化凶 lists: star + stems + 生人不宜.
export function parseXuList(raw) {
    return [...raw.matchAll(/(貪狼|天同|天機|巨門|太陽|廉貞|武曲)([甲乙丙丁戊己庚辛壬癸]+)生人不宜/g)]
        .flatMap((m) => [...m[2]].map((s) => ({star: FULL_HAN[m[1]], stem: STEMS_HAN.indexOf(s)})));
}

export const WITNESSES = {
    MING_W1_AI: {profileId: 'quanshu-ming-w1-ai', parse: parseW1, locator: 'W1-VERSE', sourceId: 'ziwei-quanshu-tradition', family: 'QUANSHU',
        edition: 'Ming print, Naikaku Bunko 子060-0001, 冊1 卷之三 f76L c7-10 / f77R c1 (image frames not committed)',
        sourceClass: 'AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED',
        limits: ['four AI reads by one model family; no human paleographic read (HW-01, HWF-13)', 'edition not authenticated', 'stem glyph of row 6 prints [己/巳]; read 己 by verse order', '弼 printed without 左/右; expanded to 右弼 by convention', 'internally inconsistent on 庚 with its own 卷五 戌 list (T07)']},
    QING_WS2: {profileId: 'quanshu-qing-ws2', parse: parseWs2, locator: 'WS2-VERSE', sourceId: 'ziwei-quanshu-tradition', family: 'QUANSHU',
        edition: 'Wikisource 紫微斗數全書/卷二 revision 1963110 (MediaWiki sha1 0e567caa…b400), committed bounded excerpt',
        sourceClass: 'UNAUTHENTICATED_TRANSCRIPTION',
        limits: ['online transcription of an unidentified Qing edition; not collated with a print', 'same text family as MING_W1_AI: agreement is reproducibility, not independent corroboration', '弼 printed without 左/右; expanded to 右弼 by convention']},
    T1_TANBIEN: {profileId: 't1-tan-bien-8-23', parse: parseT1, locator: 'T1-HOA', sourceId: 'thai-thu-lang-tan-bien', family: 'VN_T1',
        edition: 'tan-bien-retypeset-277-cover-1956 (PDF sha256 941b1045…4458), §8.23 p14, pdftotext -layout',
        sourceClass: 'DIGITAL_WORKING_EDITION_NOT_AUTHENTICATED_ORIGINAL',
        limits: ['2014 InDesign re-typeset digital file; the 1956 print is not authenticated and not collated', 'p14 page image viewed by two prior reviewers (T1-IMAGE-CHECK); the archive scan (tan-bien-archive-2017-multipart) is not collated', 'a typesetting error cannot be excluded for 辛權']},
    IZTRO_DOC: {profileId: 'iztro-nanpai-2f00e2ab', parse: parseIzDoc, locator: 'IZD-TABLE', sourceId: 'iztro-modern-software', family: 'MODERN_IZTRO',
        edition: 'iztro docs zh_TW learn/setup at commit 2f00e2ab0c80 (bundled in fortune/modern-minor/review-context.txt)',
        sourceClass: 'MODERN_SOFTWARE_DOCUMENTATION',
        limits: ['modern, self-labelled 南派四化 (IZD-LABEL); not a 全書 witness', 'no source or edition named for the table']},
    IZTRO_CODE: {profileId: 'iztro-nanpai-2f00e2ab', parse: parseIzCode, locator: 'IZC-MUTAGEN', sourceId: 'iztro-modern-software', family: 'MODERN_IZTRO',
        edition: 'iztro src/data/heavenlyStems.ts at commit 2f00e2ab0c80',
        sourceClass: 'MODERN_SOFTWARE_IMPLEMENTATION',
        limits: ['the same project and profile as IZTRO_DOC; not a second witness']}
};
export const SOURCE_KEYS = Object.keys(WITNESSES);
export const FILE_KEY = {MING_W1_AI: 'w1k', QING_WS2: 'ws2', T1_TANBIEN: 't1', IZTRO_DOC: 'izDoc', IZTRO_CODE: 'izCode'};
export const PROFILE_KEYS = ['MING_W1_AI', 'QING_WS2', 'T1_TANBIEN', 'IZTRO_DOC']; // IZTRO_CODE folds into IZTRO_DOC

const BRANCH_NAMES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const DISPLAY = Object.fromEntries(Object.entries(VI).filter(([n]) => n !== 'Tả Phụ').map(([n, id]) => [id, n]));

async function chartImpact(tables) {
    const {calculateTuVi} = await import(pathToFileURL(resolve(ROOT, 'backend/src/engine/tuviRules.mjs')).href);
    const {findStarOnChart} = await import(pathToFileURL(resolve(ROOT, 'backend/src/engine/starNames.js')).href);
    const out = [];
    for (let stem = 0; stem < 10; stem++) {
        const diffs = [];
        for (let slot = 0; slot < 4; slot++) for (const k of PROFILE_KEYS) if (tables[k][stem][slot] !== tables.RUNTIME[stem][slot]) diffs.push({slot, k});
        if (!diffs.length) continue;
        const counts = Object.fromEntries(diffs.map((d) => [`${d.k}:${SLOTS[d.slot]}`, 0]));
        let n = 0, markerMismatch = 0;
        for (let month = 1; month <= 12; month++) for (let day = 1; day <= 30; day++) for (let hour = 1; hour <= 12; hour++) {
            const c = calculateTuVi(stem, stem % 2 === 0 ? 1 : 2, day, month, hour, 1);
            const pos = (id) => findStarOnChart(c.boxes, DISPLAY[id]).map((h) => h.index);
            n++;
            for (const d of diffs) {
                const a = pos(tables.RUNTIME[stem][d.slot]), b = pos(tables[d.k][stem][d.slot]);
                if (a.length !== 1 || b.length !== 1) fail('CARRIER_NOT_UNIQUE');
                if (a[0] !== b[0]) counts[`${d.k}:${SLOTS[d.slot]}`]++;
            }
            const hoa = findStarOnChart(c.boxes, ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'][diffs[0].slot]).map((h) => h.index);
            if (JSON.stringify(hoa) !== JSON.stringify(pos(tables.RUNTIME[stem][diffs[0].slot]))) markerMismatch++;
        }
        out.push({stem: STEMS_VI[stem], stemIndex: stem, grid: 'lunar month 1-12 x day 1-30 x hour branch 1-12, year branch fixed, male; uniform grid, not population-weighted',
            charts: n, carrierPalaceChangedVsRuntime: counts, runtimeMarkerOnRuntimeCarrierMismatches: markerMismatch});
    }
    return out;
}

function m3Impact(tables, read) {
    const units = [...JSON.parse(read(INPUTS.wave1a)).units.map((u) => ({...u, wave: '1a'})), ...JSON.parse(read(INPUTS.wave1b)).units.map((u) => ({...u, wave: '1b'}))];
    const walk = (t, acc) => {
        if (!t || typeof t !== 'object') return acc;
        if (Array.isArray(t)) { t.forEach((x) => walk(x, acc)); return acc; }
        if (t.op === 'tu_hoa') acc.leaves.add(`${t.star}/${t.hoa}`);
        for (const k of ['starId', 'star']) if (SLOTS.includes(t[k])) acc.markers.add(t[k]);
        if (Array.isArray(t.starIds)) t.starIds.filter((x) => SLOTS.includes(x)).forEach((x) => acc.markers.add(x));
        Object.values(t).forEach((v) => walk(v, acc));
        return acc;
    };
    const profileKeys = [...PROFILE_KEYS, 'RUNTIME'];
    return units.filter((u) => (u.blockers || []).some((b) => /^D-3\b/.test(b)) || walk([u.condition, u.exclusion], {leaves: new Set(), markers: new Set()}).leaves.size
        || walk([u.condition, u.exclusion], {leaves: new Set(), markers: new Set()}).markers.size).map((u) => {
        const acc = walk([u.condition, u.exclusion, u.alternatives], {leaves: new Set(), markers: new Set()});
        const top = u.condition?.op === 'and' ? u.condition.items.filter((x) => x.op === 'birth_stem') : u.condition?.op === 'birth_stem' ? [u.condition] : [];
        let gate = STEMS_VI.map((_, i) => i);
        for (const g of top) gate = gate.filter((i) => g.stems.includes(STEMS_VI[i]));
        const sensitive = new Map();
        const note = (stem, why) => { if (gate.includes(stem)) sensitive.set(stem, [...(sensitive.get(stem) || []), why]); };
        for (const m of acc.markers) {
            const slot = SLOTS.indexOf(m);
            for (let s = 0; s < 10; s++) {
                const vals = new Set(profileKeys.map((k) => tables[k][s][slot]));
                if (vals.size > 1) note(s, `${m} carrier differs: ` + profileKeys.map((k) => `${k}=${tables[k][s][slot]}`).join(', '));
            }
        }
        for (const l of acc.leaves) {
            const [star, hoa] = l.split('/'), slot = SLOTS.indexOf(hoa);
            for (let s = 0; s < 10; s++) {
                const vals = new Set(profileKeys.map((k) => tables[k][s][slot] === star));
                if (vals.size > 1) note(s, `${star} carries ${hoa} under some profiles only`);
            }
        }
        const sens = [...sensitive.keys()].sort((a, b) => a - b);
        return {unitId: u.unitId, wave: u.wave, starId: u.starId, blockers: (u.blockers || []).filter((b) => /^D-3\b/.test(b)),
            tuHoaLeaves: [...acc.leaves].sort(), hoaMarkerOperands: [...acc.markers].sort(), birthStemGate: gate.length === 10 ? null : gate.map((i) => STEMS_VI[i]),
            profileSensitiveStems: sens.map((i) => STEMS_VI[i]), sensitivity: Object.fromEntries(sens.map((i) => [STEMS_VI[i], sensitive.get(i)])),
            tableChoiceDecisive: sens.length > 0,
            note: sens.length ? 'Result can differ by complete Tứ Hóa profile on the listed stems; evaluate per profile and report UNRESOLVED when they disagree.'
                : 'Every registered complete profile gives the same carrier for every operand on every admissible stem; the table choice is not decisive. The TU_HOA_BINDING_UNRESOLVED (carrier-binding / lexical) guard is a separate blocker and is not lifted by this.'};
    });
}

function m5Impact(tables, read) {
    const L = read(INPUTS.formulaV1).split('\n');
    const SAT_HAS_KY = /const SAT = \[[^\]]*'Hóa Kỵ'[^\]]*\]/.test(L.join('\n'));
    const reads = {};
    let cur = null;
    L.forEach((l) => {
        const c = l.match(/catalogIndex:\s*(\d+)/);
        if (c) cur = 'combo_' + c[1].padStart(2, '0');
        if (!cur) return;
        for (const [re, slot] of [[/Hóa Lộc|\bLOC\b/, 'hoa_loc'], [/Hóa Quyền/, 'hoa_quyen'], [/Hóa Khoa/, 'hoa_khoa'], [/Hóa Kỵ/, 'hoa_ky'], [/\bSAT\b/, SAT_HAS_KY ? 'hoa_ky' : null]]) {
            if (slot && re.test(l)) (reads[cur] ??= new Set()).add(slot);
        }
    });
    const disputedStems = (slot) => STEMS_VI.filter((_, s) => new Set([...PROFILE_KEYS, 'RUNTIME'].map((k) => tables[k][s][SLOTS.indexOf(slot)])).size > 1);
    return Object.entries(reads).sort().map(([combo, set]) => {
        const slots = SLOTS.filter((s) => set.has(s));
        const stems = [...new Set(slots.flatMap(disputedStems))];
        return {combo, readsSlots: slots, profileSensitiveStems: STEMS_VI.filter((s) => stems.includes(s))};
    });
}

const LABELS = [
    ['L-01', 'SOURCE_FACT', 'In every committed witness 36 of the 40 cells name the same carrier.'],
    ['L-02', 'SOURCE_FACT', 'The Ming W1 AI transcription reads 庚日武同相 (庚 科 天同, 忌 天相); the Qing WS2 excerpt reads 庚日武阴同; T1 and iztro read Thái Âm / Thiên Đồng.'],
    ['L-03', 'SOURCE_FACT', 'Both 全書 witnesses read 壬梁紫府武 (科 天府); T1 prints Tả Phụ and iztro 左 (左輔) for 壬 科.'],
    ['L-04', 'SOURCE_FACT', 'The T1 working PDF prints Thiên Lương for Tân Quyền (text layer and page image); every other witness has 太陽.'],
    ['L-05', 'SOURCE_FACT', 'The Ming 卷五 戌 list pairs 天同 with 庚; all seven of its pairs are 化忌 pairs under the Qing/T1/iztro tables, six of seven under the Ming verse row.'],
    ['L-06', 'SOURCE_FACT', 'The runtime table equals the iztro table in all 40 cells. iztro labels it 南派四化 and says the schools differ.'],
    ['L-07', 'DOMAIN_RECOMMENDATION', '庚: treat the Ming verse reading as a print or transcription variant of that edition, not as evidence of a separate school. It stays a registered research profile, flagged INTERNALLY_INCONSISTENT. Not a default candidate until HW-01/HW31-B-03 are read by a human.'],
    ['L-08', 'DOMAIN_RECOMMENDATION', '壬: a tradition-level text difference (全書 family vs T1 + modern iztro). Neither side can be called a copying error on the evidence. The 府/輔 homophone idea is a hypothesis only.'],
    ['L-09', 'DOMAIN_RECOMMENDATION', '辛: a T1-only reading, confirmed in the working PDF but not in an authenticated print. Keep it inside the T1 profile only. A typesetting error is possible (the file is a 2014 re-typeset).'],
    ['L-10', 'DOMAIN_RECOMMENDATION', 'For interpretation, evaluate Hóa-keyed predicates under each registered complete profile. Determinate only when every profile agrees, otherwise UNRESOLVED. Never pick a profile per clause.'],
    ['L-11', 'ENGINEERING_DECISION', 'Architecture: a registry of complete, single-source, versioned Tứ Hóa profiles. Selection by exact profile id only, no per-cell override, no fallback, content hash as convention identity. RUNTIME_ENGINE stays the only chart-casting profile.'],
    ['L-12', 'ENGINEERING_DECISION', 'Now: build only the non-output-changing infrastructure. Existing chart output stays byte-identical, and tuHoaMap.json, tuviRules.mjs and schoolProfile.js are untouched.'],
    ['L-13', 'OWNER_ADOPTION_REQUIRED', 'Any change of the default chart-casting table (to 全書 Qing, Ming, T1 or any mix), or making the table user-selectable on public charts (HW-10).'],
    ['L-14', 'OWNER_ADOPTION_REQUIRED', 'Naming the runtime table as a B3 school convention (today it is an undocumented match to the iztro 南派 table).'],
    ['L-15', 'BLOCKED', '庚 resolution: needs a human paleographic read of 冊1 f76L c10 and the 卷五 lists (HW-01, HW31-B-03).'],
    ['L-16', 'BLOCKED', '辛 resolution: needs the archive scan or an authenticated T1 print (HW-09 residual).'],
    ['L-17', 'BLOCKED', 'Independent Ming/Qing corroboration: only one Ming edition is read, and only by AI. No second Vietnamese source (V1, H1) or Trung Châu table was read.']
];

export async function build(read = text) {
    for (const loc of LOCATORS) if (loc.end < loc.start) fail('LOCATOR ' + loc.id);
    const parsed = Object.fromEntries(SOURCE_KEYS.map((k) => [k, WITNESSES[k].parse(read)]));
    const runtime = parseRuntime(read);
    const tables = Object.fromEntries([...SOURCE_KEYS.map((k) => [k, parsed[k].map((r) => r.stars)]), ['RUNTIME', runtime.map((r) => r.stars)]]);
    // Glosses: slot order 祿權科忌, matching the parsed 甲 row.
    const glossW1 = parseGloss(lines('w1k', 58, 58, read)[0]), glossWs2 = parseGloss(lines('ws2', 29, 29, read)[0]);
    const xuMing = parseXuList(lines('w1j', 177, 181, read).join('\n')), xuQing = parseXuList(lines('iz3', 236, 237, read).join('\n'));
    const fit = (list) => Object.fromEntries([...PROFILE_KEYS, 'RUNTIME'].map((k) => [k, list.filter((p) => tables[k][p.stem][3] === p.star).length]));
    const misfit = (list, k) => list.filter((p) => tables[k][p.stem][3] !== p.star).map((p) => `${p.star}+${STEMS_HAN[p.stem]}`);

    const cells = [];
    for (let s = 0; s < 10; s++) for (let slot = 0; slot < 4; slot++) {
        const values = Object.fromEntries(SOURCE_KEYS.map((k) => [k, tables[k][s][slot]]));
        const distinct = [...new Set(Object.values(values))].sort();
        const rt = tables.RUNTIME[s][slot];
        const id = `${STEMS_VI[s]}:${SLOTS[slot]}`;
        let classification, confidence, explanation, missing = [];
        if (distinct.length === 1) {
            classification = 'ALL_WITNESSES_AGREE';
            confidence = 'HIGH_WITHIN_WITNESS_SET';
            explanation = 'All committed witnesses agree. This is agreement of unauthenticated reproductions in three families (全書, T1, iztro); it is not historical authentication.';
        } else if (s === 6) {
            classification = 'MING_PRINT_INTERNALLY_INCONSISTENT';
            confidence = 'LOW_FOR_MING_READING';
            explanation = 'Only the Ming verse (AI read) differs. The same Ming print\'s 卷五 戌 list pairs 天同 with 庚 as a 化凶 entry, which only the 陰同 table explains (L-05). This looks like a print or transcription variant of the verse row, not a school.';
            missing = ['human read of 冊1 f76L c10 (HW-01, HWF-13)', 'human read of the 卷五 化凶 lists (HW31-B-03)', 'a second Ming edition'];
        } else if (s === 8) {
            classification = 'QUANSHU_VS_T1_AND_MODERN';
            confidence = 'MEDIUM_TEXT_FAMILY_DIFFERENCE';
            explanation = 'Both 全書 witnesses (one family) read 天府. T1 and iztro, two different later transmissions, read 左輔/Tả Phụ, as does the runtime. No witness explains the difference. 府/輔 (fǔ) homophony is only a hypothesis.';
            missing = ['an authenticated 全書 print image for 壬 (only the AI-read Ming and an online Qing text)', 'a dated source for the 左輔 reading older than T1', 'Ming 卷五 gives no clean 壬 test: 天府壬 is favourable at 未 (J:132) and adverse at 酉 (J:164)'];
        } else if (s === 7) {
            classification = 'T1_SINGLE_WITNESS_READING';
            confidence = 'LOW_FOR_T1_READING';
            explanation = 'Only T1 differs: its working PDF prints Thiên Lương in both the text layer and the page image. No other Vietnamese witness was read. It may be a typesetting error of the 2014 re-typeset or a real T1 reading; no evidence decides.';
            missing = ['archive scan collation (tan-bien-archive-2017-multipart) of §8.23', 'another Vietnamese source (V1 Vũ Tài Lục, H1) table'];
        } else fail('UNEXPECTED_DISAGREEMENT ' + id);
        cells.push({cellId: id, stemIndex: s, stemHan: STEMS_HAN[s], stemVi: STEMS_VI[s], slot: SLOTS[slot], slotHan: SLOTS_HAN[slot],
            runtime: rt, sources: Object.fromEntries(SOURCE_KEYS.map((k) => {
                const r = parsed[k][s], line = r.fileLine;
                return [k, {starId: values[k], raw: k === 'T1_TANBIEN' || k === 'IZTRO_CODE' ? r.raw.split(/ \| |,/)[slot] : [...r.raw][slot],
                    path: INPUTS[FILE_KEY[k]],
                    line, lineSha256: spanSha(INPUTS[FILE_KEY[k]], line, line, read),
                    ...(k === 'QING_WS2' ? {ws2RevisionLine: r.ws2Line} : {}), sourceId: WITNESSES[k].sourceId, sourceClass: WITNESSES[k].sourceClass}];
            })),
            agreement: distinct.length === 1 ? 'AGREE' : 'DISAGREE', distinctCarriers: distinct,
            witnessesDifferingFromRuntime: SOURCE_KEYS.filter((k) => values[k] !== rt),
            familiesForRuntimeValue: [...new Set(SOURCE_KEYS.filter((k) => values[k] === rt).map((k) => WITNESSES[k].family))].sort(),
            classification, confidence, explanation, missingEvidence: missing,
            flags: [...(s === 4 && slot === 2 ? ['EXP-弼: 全書 prints 弼; expanded to 右弼 (Hữu Bật)'] : []), ...(s === 5 ? ['W1 stem glyph [己/巳]'] : []),
                ...(s === 8 && slot === 2 ? ['T1 spelling Tả Phụ normalised to ta_phu'] : [])]});
    }
    const differing = cells.filter((c) => c.agreement === 'DISAGREE').map((c) => c.cellId);
    const pairDiff = (a, b) => cells.filter((c) => (a === 'RUNTIME' ? c.runtime : c.sources[a].starId) !== (b === 'RUNTIME' ? c.runtime : c.sources[b].starId)).map((c) => c.cellId);

    // Re-check the frozen wave-3 matrix and the backend research tables against the re-parsed bytes.
    const frozen = JSON.parse(read(INPUTS.frozenMatrix));
    const frozenMismatch = [];
    frozen.rows.forEach((row, s) => {
        for (const k of [...SOURCE_KEYS, 'RUNTIME']) row.profiles[k].stars.forEach((n, slot) => { if (VI[n] !== tables[k][s][slot]) frozenMismatch.push(`${k}:${STEMS_VI[s]}:${SLOTS[slot]}`); });
    });
    const rt2 = JSON.parse(read(INPUTS.researchTables));
    const researchMismatch = [];
    for (const t of rt2.tables) {
        const k = t.tableId === 'IZTRO' || t.tableId === 'IZTRO_DOC' ? 'IZTRO_DOC' : t.tableId;
        if (!tables[k]) { researchMismatch.push('UNKNOWN_TABLE ' + t.tableId); continue; }
        STEMS_VI.forEach((st, s) => (t.rows[st] || []).forEach((id, slot) => { if (id !== tables[k][s][slot]) researchMismatch.push(`${t.tableId}:${st}:${SLOTS[slot]}`); }));
    }
    const t1Pin = JSON.parse(read(INPUTS.t1Pins)).find((p) => p.id === 'T1-HOA');

    const profiles = PROFILE_KEYS.concat('RUNTIME').map((k) => {
        const cellsOf = tables[k].map((row) => [...row]);
        const w = WITNESSES[k];
        return {profileId: k === 'RUNTIME' ? 'RUNTIME_ENGINE' : w.profileId, witness: k, version: 1,
            sourceId: k === 'RUNTIME' ? null : w.sourceId, sourceClass: k === 'RUNTIME' ? 'ENGINE_TABLE_NO_DECLARED_SOURCE' : w.sourceClass,
            locator: k === 'RUNTIME' ? INPUTS.runtime : w.locator,
            rows: Object.fromEntries(STEMS_VI.map((st, s) => [st, cellsOf[s]])),
            contentSha256: sha(JSON.stringify(STEMS_VI.map((st, s) => [st, cellsOf[s]]))),
            status: k === 'RUNTIME' ? 'DEFAULT_CHART_CASTING_UNCHANGED' : 'RESEARCH_PROFILE_NOT_ADOPTED',
            observedEqualTo: [...PROFILE_KEYS, 'IZTRO_CODE', 'RUNTIME'].filter((o) => o !== k && JSON.stringify(tables[o]) === JSON.stringify(tables[k])),
            limits: k === 'RUNTIME' ? ['no declared source; equal to the iztro 南派 table in all 40 cells (an observation, not provenance)'] : w.limits};
    });

    const impact = await chartImpact(tables);
    const d = {
        schema: 'b3/d3-tuhoa-authority/v1',
        status: {decision: 'NO_ADOPTION', runtimeChange: 'NONE', expertReview: 'NONE', humanPaleography: 'NONE',
            note: 'Research evidence and recommendations only. The user\'s delegation to the AI lead is not an authenticated owner decision.'},
        inputs: Object.entries(INPUTS).map(([key, path]) => ({key, path, sha256: sha(read(path))})),
        locators: LOCATORS.map((l) => ({...l, path: INPUTS[l.key], sha256: spanSha(INPUTS[l.key], l.start, l.end, read)})),
        witnesses: Object.fromEntries(SOURCE_KEYS.map((k) => {
            const w = WITNESSES[k];
            return [k, {profileId: w.profileId, sourceId: w.sourceId, family: w.family, edition: w.edition, sourceClass: w.sourceClass, locator: w.locator, limits: w.limits,
                rows: parsed[k].map((r) => ({stem: STEMS_VI[r.stem], glyph: r.glyph, raw: r.raw, line: r.fileLine, ...(r.ws2Line ? {ws2RevisionLine: r.ws2Line, ws2Sha1: r.ws2Sha1} : {}), ...(r.spelling ? {spelling: r.spelling} : {})}))}];
        })),
        independence: {
            families: {QUANSHU: ['MING_W1_AI', 'QING_WS2'], VN_T1: ['T1_TANBIEN'], MODERN_IZTRO: ['IZTRO_DOC', 'IZTRO_CODE']},
            rules: ['Agreement inside a family is reproducibility, not corroboration.', 'IZTRO_DOC and IZTRO_CODE are one profile.', 'Modern websites that repeat a table are dependent and are not proof.', 'The runtime is a comparison column, never a source.'],
            notRead: ['V1 Vũ Tài Lục, H1 and DZ give no stem table (wave-2 TU_HOA_RESEARCH §0)', 'no Trung Châu (Vương Đình Chi) table was read', 'no second Ming edition was read', 'no human has read the Ming images']
        },
        cells,
        glosses: {W1: glossW1, WS2: glossWs2, expected: [...SLOTS_HAN], jiaRow: tables.MING_W1_AI[0]},
        internalEvidence: {
            mingXuList: {locator: 'W1J-XU-LIST', pairs: xuMing.map((p) => `${p.star}+${STEMS_HAN[p.stem]}`), kyFitByProfile: fit(xuMing), mingMisfit: misfit(xuMing, 'MING_W1_AI')},
            qingXuList: {locator: 'IZ3-XU-LIST', pairs: xuQing.map((p) => `${p.star}+${STEMS_HAN[p.stem]}`), kyFitByProfile: fit(xuQing), mingMisfit: misfit(xuQing, 'MING_W1_AI')},
            reading: 'Both 戌 lists are identical. Every pair is a 化忌 pair under QING_WS2, T1 and iztro; under MING_W1_AI 天同+庚 is unexplained. This narrows 庚 toward a Ming verse print/transcription variant; it does not authenticate either table.',
            notReDerived: 'The wave-3.1 T07 aggregate (39/95 vs 35/95 pairs across all twelve 化凶 lists) was not re-derived here; only the clean 戌 list is re-checked.'
        },
        counts: {
            cells: cells.length, agree: cells.length - differing.length, disagree: differing.length, differingCells: differing,
            runtimeEqualsIztroCode: 40 - pairDiff('RUNTIME', 'IZTRO_CODE').length, runtimeEqualsIztroDoc: 40 - pairDiff('RUNTIME', 'IZTRO_DOC').length,
            vsRuntime: Object.fromEntries(SOURCE_KEYS.map((k) => [k, pairDiff(k, 'RUNTIME')])),
            mingVsQing: pairDiff('MING_W1_AI', 'QING_WS2'), qingVsT1: pairDiff('QING_WS2', 'T1_TANBIEN'), iztroDocVsCode: pairDiff('IZTRO_DOC', 'IZTRO_CODE'),
            stemsFullyInvariant: STEMS_VI.filter((_, s) => cells.filter((c) => c.stemIndex === s).every((c) => c.agreement === 'AGREE')),
            frozenWave3MatrixMismatches: frozenMismatch, backendResearchTableMismatches: researchMismatch,
            t1SpanPinMatchesPriorAudit: t1Pin?.sha256 === spanSha(INPUTS.t1, 18, 27, read) && t1Pin.startLine === 18 && t1Pin.endLine === 27
        },
        profiles,
        chartImpact: impact,
        m3Impact: m3Impact(tables, read),
        m5FormulaImpact: m5Impact(tables, read),
        labels: LABELS.map(([id, label, statement]) => ({id, label, statement}))
    };
    return d;
}

const name = (id) => DISPLAY[id] ?? id;
export function render(d) {
    const o = [];
    o.push('# D-3 Tứ Hóa 40-cell evidence matrix', '');
    o.push('Generated by `build.mjs` from the hash-pinned inputs in `tuhoa-authority.json`. Do not edit by hand: `validate.mjs` fails on any drift.', '');
    o.push(`Status: **${d.status.decision}**. Runtime change: ${d.status.runtimeChange}. Expert review: ${d.status.expertReview}. Human paleography: ${d.status.humanPaleography}.`, '');
    o.push('## Summary', '');
    o.push(`- ${d.counts.agree} of ${d.counts.cells} cells agree in every witness. ${d.counts.disagree} disagree: ${d.counts.differingCells.join(', ')}.`);
    o.push(`- The runtime equals iztro in ${d.counts.runtimeEqualsIztroCode}/40 cells (code) and ${d.counts.runtimeEqualsIztroDoc}/40 (doc).`);
    for (const [k, v] of Object.entries(d.counts.vsRuntime)) o.push(`- ${k} vs runtime: ${v.length} (${v.join(', ') || 'none'}).`);
    o.push(`- Ming vs Qing: ${d.counts.mingVsQing.join(', ')}. Qing vs T1: ${d.counts.qingVsT1.join(', ')}.`);
    o.push(`- Stems where every cell agrees: ${d.counts.stemsFullyInvariant.join(', ')}.`);
    o.push(`- Re-check of the frozen wave-3 matrix: ${d.counts.frozenWave3MatrixMismatches.length} mismatches. Re-check of backend research tables: ${d.counts.backendResearchTableMismatches.length} mismatches. T1 span pin equals the prior audit's pin: ${d.counts.t1SpanPinMatchesPriorAudit}.`, '');
    o.push('## Matrix', '');
    o.push('| Cell | Runtime | Ming W1 (AI) | Qing WS2 | T1 §8.23 | iztro doc | iztro code | Agreement | Classification |', '|---|---|---|---|---|---|---|---|---|');
    for (const c of d.cells) {
        const v = (k) => { const x = c.sources[k]; const t = `${name(x.starId)} \`${x.raw}\` L${x.line}`; return x.starId !== c.runtime ? `**${t}**` : t; };
        o.push(`| ${c.stemHan} ${c.stemVi} ${c.slotHan} | ${name(c.runtime)} | ${v('MING_W1_AI')} | ${v('QING_WS2')} | ${v('T1_TANBIEN')} | ${v('IZTRO_DOC')} | ${v('IZTRO_CODE')} | ${c.agreement} | ${c.classification} |`);
    }
    o.push('', 'Bold: differs from the runtime. `L` is the line in the witness file; each line hash is in `tuhoa-authority.json` (`cells[].sources[].lineSha256`).', '');
    o.push('## Disputed cells', '');
    for (const c of d.cells.filter((x) => x.agreement === 'DISAGREE')) {
        o.push(`### ${c.cellId} (${c.stemHan}${c.slotHan})`, '', `- Carriers: ${c.distinctCarriers.map(name).join(' / ')}. Differ from runtime: ${c.witnessesDifferingFromRuntime.join(', ')}. Families behind the runtime value: ${c.familiesForRuntimeValue.join(', ')}.`,
            `- ${c.classification}, confidence ${c.confidence}.`, `- ${c.explanation}`, `- Missing evidence: ${c.missingEvidence.join('; ')}.`, '');
    }
    o.push('## Witness files and locators', '', '| Locator | File | Lines | sha256 | Role |', '|---|---|---|---|---|');
    for (const l of d.locators) o.push(`| ${l.id} | \`${l.path}\` | ${l.start}–${l.end} | \`${l.sha256}\` | ${l.role} |`);
    o.push('', '| Witness | Source id | Family | Class | Limits |', '|---|---|---|---|---|');
    for (const [k, w] of Object.entries(d.witnesses)) o.push(`| ${k} | ${w.sourceId} | ${w.family} | ${w.sourceClass} | ${w.limits.join('; ')} |`);
    o.push('', '## Internal Ming evidence on 庚', '');
    for (const k of ['mingXuList', 'qingXuList']) { const x = d.internalEvidence[k]; o.push(`- ${x.locator}: ${x.pairs.join(', ')}. 化忌 fit: ${Object.entries(x.kyFitByProfile).map(([p, n]) => `${p} ${n}/${x.pairs.length}`).join(', ')}. Unexplained under Ming: ${x.mingMisfit.join(', ') || 'none'}.`); }
    o.push(`- ${d.internalEvidence.reading}`, `- ${d.internalEvidence.notReDerived}`, '');
    o.push('## Chart consequences of a default switch (engine observation)', '', '| Stem | Profile:slot | Charts where the carrier palace changes | Grid charts |', '|---|---|---|---|');
    for (const i of d.chartImpact) for (const [k, n] of Object.entries(i.carrierPalaceChangedVsRuntime)) o.push(`| ${i.stem} | ${k} | ${n} (${(100 * n / i.charts).toFixed(1)}%) | ${i.charts} |`);
    o.push('', `Grid: ${d.chartImpact[0]?.grid}. Each stem is 1/10 of all charts. Sanity: runtime markers sit on the runtime carrier in every grid chart (${d.chartImpact.map((i) => i.runtimeMarkerOnRuntimeCarrierMismatches).join('/')} mismatches).`, '');
    o.push('## M3 Wave 1 impact', '', '| Unit | D-3 blocker | Operands | Stem gate | Profile-sensitive stems | Table choice decisive |', '|---|---|---|---|---|---|');
    for (const u of d.m3Impact) o.push(`| ${u.unitId} | ${u.blockers.join(', ') || '—'} | ${[...u.tuHoaLeaves, ...u.hoaMarkerOperands].join(', ')} | ${u.birthStemGate?.join(', ') ?? 'all'} | ${u.profileSensitiveStems.join(', ') || 'none'} | ${u.tableChoiceDecisive ? 'YES' : 'no'} |`);
    o.push('', '## M5 formula impact (formulaV1 rows reading a Hóa marker)', '', '| Combo | Slots read | Profile-sensitive stems |', '|---|---|---|');
    for (const f of d.m5FormulaImpact) o.push(`| ${f.combo} | ${f.readsSlots.join(', ')} | ${f.profileSensitiveStems.join(', ') || 'none'} |`);
    o.push('', '## Complete profiles', '', '| Profile id | Witness | Status | Equal to | contentSha256 |', '|---|---|---|---|---|');
    for (const p of d.profiles) o.push(`| ${p.profileId} | ${p.witness} | ${p.status} | ${p.observedEqualTo.join(', ') || '—'} | \`${p.contentSha256}\` |`);
    o.push('', '## Labels', '', '| Id | Label | Statement |', '|---|---|---|');
    for (const l of d.labels) o.push(`| ${l.id} | ${l.label} | ${l.statement} |`);
    return o.join('\n') + '\n';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const d = await build();
    if (process.argv.includes('--write')) {
        writeFileSync(resolve(HERE, OUTPUT), serialize(d));
        writeFileSync(resolve(HERE, MATRIX), render(d));
    }
    console.log(JSON.stringify(d.counts, null, 1));
}
