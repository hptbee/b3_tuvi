// Read-only validator for the D-3 Tứ Hóa authority packet. Writes nothing; exits 1 on any failure.
// Checks: committed outputs regenerate exactly; every input and locator hash is recomputed from the bytes; every cell's
// per-line hash is recomputed; literal anchors for the four disputed cells are checked independently of the parsers;
// no profile mixes cells from another witness; nothing is promoted to adoption.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DIR, INPUTS, MATRIX, OUTPUT, ROOT, build, render, serialize} from './build.mjs';

const H = (t) => createHash('sha256').update(t).digest('hex');
// The validator's own reader: LF-normalised bytes, as .gitattributes pins them.
export const readLf = (p) => readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const span = (read, p, a, b) => H(read(p).split('\n').slice(a - 1, b).join('\n') + '\n');

// Literal anchors, typed here from the witness files (not from build.mjs parsers).
export const ANCHORS = [
    {path: INPUTS.w1k, line: 54, contains: '庚日武同相為首', cells: ['Canh:hoa_khoa', 'Canh:hoa_ky']},
    {path: INPUTS.w1k, line: 54, contains: '壬梁紫府武宿是', cells: ['Nhâm:hoa_khoa']},
    {path: INPUTS.w1k, line: 54, contains: '辛巨陽曲昌至臨', cells: ['Tân:hoa_quyen']},
    {path: INPUTS.ws2, line: 25, contains: '庚日武阴同为首', cells: ['Canh:hoa_khoa', 'Canh:hoa_ky']},
    {path: INPUTS.ws2, line: 25, contains: '辛巨阳曲昌至临', cells: ['Tân:hoa_quyen']},
    {path: INPUTS.ws2, line: 27, contains: '壬梁紫府武宿是', cells: ['Nhâm:hoa_khoa']},
    {path: INPUTS.t1, line: 24, re: /^\s*Canh\s{2,}Thái Dương\s{2,}Vũ Khúc\s{2,}Thái Âm\s{2,}Thiên Đồng\s*$/, cells: ['Canh:hoa_khoa', 'Canh:hoa_ky']},
    {path: INPUTS.t1, line: 25, re: /^\s*Tân\s{2,}Cự Môn\s{2,}Thiên Lương\s{2,}Văn Khúc\s{2,}Văn Xương\s*$/, cells: ['Tân:hoa_quyen']},
    {path: INPUTS.t1, line: 26, re: /^\s*Nhâm\s{2,}Thiên Lương\s{2,}Tử Vi\s{2,}Tả Phụ\s{2,}Vũ Khúc\s*$/, cells: ['Nhâm:hoa_khoa']},
    {path: INPUTS.izDoc, line: 2532, contains: '庚陽武陰同，辛巨陽曲昌，', cells: ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen']},
    {path: INPUTS.izDoc, line: 2533, contains: '壬梁紫左武', cells: ['Nhâm:hoa_khoa']},
    {path: INPUTS.izCode, line: 65, contains: "mutagen: ['taiyangMaj', 'wuquMaj', 'taiyinMaj', 'tiantongMaj']", cells: ['Canh:hoa_khoa', 'Canh:hoa_ky']},
    {path: INPUTS.izCode, line: 71, contains: "mutagen: ['jumenMaj', 'taiyangMaj', 'wenquMin', 'wenchangMin']", cells: ['Tân:hoa_quyen']},
    {path: INPUTS.izCode, line: 77, contains: "mutagen: ['tianliangMaj', 'ziweiMaj', 'zuofuMin', 'wuquMaj']", cells: ['Nhâm:hoa_khoa']}
];
// Expected disputed values, typed from the anchors above.
export const DISPUTED = {
    'Canh:hoa_khoa': {MING_W1_AI: 'thien_dong', QING_WS2: 'thai_am', T1_TANBIEN: 'thai_am', IZTRO_DOC: 'thai_am', IZTRO_CODE: 'thai_am', runtime: 'thai_am'},
    'Canh:hoa_ky': {MING_W1_AI: 'thien_tuong', QING_WS2: 'thien_dong', T1_TANBIEN: 'thien_dong', IZTRO_DOC: 'thien_dong', IZTRO_CODE: 'thien_dong', runtime: 'thien_dong'},
    'Tân:hoa_quyen': {MING_W1_AI: 'thai_duong', QING_WS2: 'thai_duong', T1_TANBIEN: 'thien_luong', IZTRO_DOC: 'thai_duong', IZTRO_CODE: 'thai_duong', runtime: 'thai_duong'},
    'Nhâm:hoa_khoa': {MING_W1_AI: 'thien_phu', QING_WS2: 'thien_phu', T1_TANBIEN: 'ta_phu', IZTRO_DOC: 'ta_phu', IZTRO_CODE: 'ta_phu', runtime: 'ta_phu'}
};
const WITNESS_OF_PROFILE = {'quanshu-ming-w1-ai': 'MING_W1_AI', 'quanshu-qing-ws2': 'QING_WS2', 't1-tan-bien-8-23': 'T1_TANBIEN', 'iztro-nanpai-2f00e2ab': 'IZTRO_DOC', RUNTIME_ENGINE: 'RUNTIME'};
const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const SLOTS = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];

export function validate(d, {committed, matrixMd, read = readLf} = {}) {
    const fail = (code) => { throw Error(code); };
    if (committed !== undefined && committed !== serialize(d)) fail('STALE_OR_EDITED_OUTPUT');
    if (matrixMd !== undefined && matrixMd !== render(d)) fail('STALE_OR_EDITED_MATRIX');
    const s = d.status;
    if (s?.decision !== 'NO_ADOPTION' || s.runtimeChange !== 'NONE' || s.expertReview !== 'NONE' || s.humanPaleography !== 'NONE') fail('STATUS_PROMOTED');
    // 1. Input and locator hashes, recomputed from bytes.
    if (d.inputs.length !== Object.keys(INPUTS).length) fail('INPUT_SET');
    for (const pin of d.inputs) if (INPUTS[pin.key] !== pin.path || H(read(pin.path)) !== pin.sha256) fail('INPUT_PIN ' + pin.key);
    for (const l of d.locators) if (l.path !== INPUTS[l.key] || span(read, l.path, l.start, l.end) !== l.sha256) fail('LOCATOR_PIN ' + l.id);
    // 2. Cells: 40, unique, every source line hash recomputed, values consistent with classification.
    if (d.cells.length !== 40 || new Set(d.cells.map((c) => c.cellId)).size !== 40) fail('CELL_COUNT');
    for (const c of d.cells) {
        for (const [k, x] of Object.entries(c.sources)) {
            if (span(read, x.path, x.line, x.line) !== x.lineSha256) fail(`CELL_LINE_PIN ${c.cellId} ${k}`);
            if (!read(x.path).split('\n')[x.line - 1].includes(x.raw)) fail(`CELL_RAW_NOT_ON_LINE ${c.cellId} ${k}`);
        }
        const distinct = new Set(Object.values(c.sources).map((x) => x.starId));
        if ((distinct.size === 1) !== (c.agreement === 'AGREE')) fail('AGREEMENT ' + c.cellId);
        if (c.agreement === 'AGREE' && (c.classification !== 'ALL_WITNESSES_AGREE' || c.missingEvidence.length)) fail('AGREE_CLASS ' + c.cellId);
        if (c.agreement === 'DISAGREE' && (c.classification === 'ALL_WITNESSES_AGREE' || !c.missingEvidence.length)) fail('DISAGREE_CLASS ' + c.cellId);
    }
    // 3. Disputed cells: exactly four, each equal to the literal anchors.
    const disputed = d.cells.filter((c) => c.agreement === 'DISAGREE').map((c) => c.cellId);
    if (JSON.stringify(disputed) !== JSON.stringify(Object.keys(DISPUTED))) fail('DISPUTED_SET ' + disputed.join(','));
    for (const a of ANCHORS) {
        const line = read(a.path).split('\n')[a.line - 1];
        if (a.contains ? !line.includes(a.contains) : !a.re.test(line)) fail(`ANCHOR ${a.path}:${a.line}`);
    }
    for (const [id, want] of Object.entries(DISPUTED)) {
        const c = d.cells.find((x) => x.cellId === id);
        for (const [k, v] of Object.entries(want)) if ((k === 'runtime' ? c.runtime : c.sources[k].starId) !== v) fail(`DISPUTED_VALUE ${id} ${k}`);
    }
    // 4. Earlier counts are re-derived, not trusted.
    const k = d.counts;
    if (k.agree !== 36 || k.disagree !== 4 || k.runtimeEqualsIztroCode !== 40 || k.runtimeEqualsIztroDoc !== 40) fail('HEADLINE_COUNTS');
    if (k.vsRuntime.MING_W1_AI.length !== 3 || k.vsRuntime.QING_WS2.length !== 1 || k.vsRuntime.T1_TANBIEN.length !== 1 || k.iztroDocVsCode.length) fail('PAIR_COUNTS');
    if (k.frozenWave3MatrixMismatches.length || k.backendResearchTableMismatches.length || k.t1SpanPinMatchesPriorAudit !== true) fail('PRIOR_RECORD_DRIFT');
    if (JSON.stringify(d.glosses.W1) !== JSON.stringify(d.glosses.expected) || JSON.stringify(d.glosses.WS2) !== JSON.stringify(d.glosses.expected)) fail('GLOSS_SLOT_ORDER');
    // 5. Profiles: complete, single-witness, no cross-profile contamination, content hash recomputed.
    if (d.profiles.length !== 5 || new Set(d.profiles.map((p) => p.profileId)).size !== 5) fail('PROFILE_SET');
    for (const p of d.profiles) {
        const w = WITNESS_OF_PROFILE[p.profileId] ?? fail('UNKNOWN_PROFILE ' + p.profileId);
        if (JSON.stringify(Object.keys(p.rows)) !== JSON.stringify(STEMS)) fail('PROFILE_STEMS ' + p.profileId);
        STEMS.forEach((st, si) => SLOTS.forEach((slot, j) => {
            const c = d.cells.find((x) => x.cellId === `${st}:${slot}`);
            const own = w === 'RUNTIME' ? c.runtime : c.sources[w].starId;
            if (p.rows[st][j] !== own) fail(`PROFILE_CONTAMINATION ${p.profileId} ${st}:${slot}`);
        }));
        if (H(JSON.stringify(STEMS.map((st) => [st, p.rows[st]]))) !== p.contentSha256) fail('PROFILE_HASH ' + p.profileId);
        if (p.profileId === 'RUNTIME_ENGINE' ? p.status !== 'DEFAULT_CHART_CASTING_UNCHANGED' : p.status !== 'RESEARCH_PROFILE_NOT_ADOPTED') fail('PROFILE_STATUS ' + p.profileId);
    }
    // 6. M3: every Wave 1 unit blocked on D-3 is listed; decisiveness follows the sensitive stems.
    const units = [...JSON.parse(read(INPUTS.wave1a)).units, ...JSON.parse(read(INPUTS.wave1b)).units];
    const d3 = units.filter((u) => (u.blockers || []).some((b) => /^D-3\b/.test(b))).map((u) => u.unitId).sort();
    if (JSON.stringify(d.m3Impact.map((u) => u.unitId).sort()) !== JSON.stringify(d3)) fail('M3_UNIT_SET');
    for (const u of d.m3Impact) if (u.tableChoiceDecisive !== (u.profileSensitiveStems.length > 0)) fail('M3_DECISIVE ' + u.unitId);
    // 7. Labels: the default switch stays an owner adoption; nothing claims adoption.
    if (!d.labels.some((l) => l.label === 'OWNER_ADOPTION_REQUIRED' && /default/i.test(l.statement))) fail('OWNER_GATE_MISSING');
    if (d.labels.some((l) => /\badopted\b/i.test(l.statement) && !/not adopted|NOT_ADOPTED/i.test(l.statement))) fail('ADOPTION_CLAIMED');
    return {cells: d.cells.length, disputed, m3Units: d.m3Impact.length, m3Decisive: d.m3Impact.filter((u) => u.tableChoiceDecisive).length, profiles: d.profiles.map((p) => p.profileId)};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        const d = await build(readLf);
        console.log(JSON.stringify(validate(d, {committed: readLf(DIR + '/' + OUTPUT), matrixMd: readLf(DIR + '/' + MATRIX)})));
    } catch (e) { console.error('FAIL', e.message); process.exit(1); }
}
