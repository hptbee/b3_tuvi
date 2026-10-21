// Read-only reproducer for CLAIMS_01_02_07.md (adjudication preparation, claims #1, #2, #7).
// No network, no file writes, no runtime edits. Prints JSON to stdout.
// Usage (repo root): node docs/engineering/quality/adjudication/repro_01_02_07.mjs [--cases]
//   default : provenance digests, per-interpretation cohort counts, gained/lost tuples, selected cases
//   --cases : additionally prints every before/after row with structural context
// Cohort: the 1152 inputs of backend/scripts/interpretationApplicability.mjs:15-20, cast as at :32-38.
// "Before" = the real runtime gate (interpretChart -> claimEligibility). "After" = the same non-condition
// gates AND a hypothetical predicate evaluated by the real engine evaluator (backend/src/engine/conditionEval.js).
// Hypothetical predicates live only in this script; nothing is registered, bound or written.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { solarToLunar } from '../../../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { evaluateCondition } from '../../../../backend/src/engine/conditionEval.js';
import { interpretChart } from '../../../../backend/src/interpretation/pipeline.js';
import { fixedCoverageInputs } from '../../../../backend/scripts/interpretationApplicability.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (rel) => readFileSync(path.join(ROOT, rel));
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const ensure = (ok, msg) => { if (!ok) throw new Error(msg); };
const allClaims = JSON.parse(read('docs/knowledge/interpretation-claims.json')).claims;
const CLAIM = { 1: allClaims[0], 2: allClaims[1], 7: allClaims[6] };
ensure(CLAIM[1].claimId === 'interp-tu-phu-dong-cung-giap-menh', 'claim #1 order changed');
ensure(CLAIM[2].claimId === 'interp-quanshu-tai-bach-tu-vi-four-adverse-host', 'claim #2 order changed');
ensure(CLAIM[7].claimId === 'interp-quanshu-quan-co-cu-mao-host', 'claim #7 order changed');

// ---------- provenance: file digests and per-line locators (hash + length only, no text printed) ----------
function lineLocator(rel, lines) {
    const text = read(rel).toString('utf8').replace(/\r\n/g, '\n');
    const all = text.split('\n');
    return lines.map((n) => {
        const s = all[n - 1];
        return { locator: `${rel}:${n}`, sha256: sha(Buffer.from(s, 'utf8')), chars: [...s].length, bytes: Buffer.byteLength(s, 'utf8') };
    });
}
function fileDigest(rel) {
    const buf = read(rel);
    const text = buf.toString('utf8').replace(/\r\n/g, '\n');
    return { file: rel, sha256: sha(buf), chars: [...text].length, bytesLf: Buffer.byteLength(text, 'utf8') };
}
const provenance = {
    1: {
        span: fileDigest('docs/knowledge/passages/tu-phu-dong-cung/span.txt'),
        lines: lineLocator('docs/knowledge/passages/tu-phu-dong-cung/span.txt', [1, 2]),
        wordingSha256: sha(Buffer.from(CLAIM[1].approvedWording, 'utf8')), wordingChars: [...CLAIM[1].approvedWording].length
    },
    2: {
        span: fileDigest('docs/knowledge/research/juan2-palace/tai-tuvi-span.txt'),
        context: fileDigest('docs/knowledge/research/juan2-palace/I02-full-section.txt'),
        lines: lineLocator('docs/knowledge/research/juan2-palace/I02-full-section.txt', [2, 3, 10, 11, 13, 16, 19, 20]),
        wordingSha256: sha(Buffer.from(CLAIM[2].approvedWording, 'utf8')), wordingChars: [...CLAIM[2].approvedWording].length
    },
    7: {
        span: fileDigest('docs/knowledge/research/juan2-palace/quan-co-cu-mao-source-span.txt'),
        context: fileDigest('docs/knowledge/research/juan2-palace/quan-co-cu-mao-context.txt'),
        lines: lineLocator('docs/knowledge/research/juan2-palace/quan-co-cu-mao-context.txt', [3, 12, 13, 32, 49, 52]),
        wordingSha256: sha(Buffer.from(CLAIM[7].approvedWording, 'utf8')), wordingChars: [...CLAIM[7].approvedWording].length
    }
};

// ---------- predicate builders (engine grammar only) ----------
const N = {
    kinh_duong: 'Kình Dương', da_la: 'Đà La', hoa_tinh: 'Hỏa Tinh', linh_tinh: 'Linh Tinh',
    dia_khong: 'Địa Không', dia_kiep: 'Địa Kiếp', thien_khong: 'Thiên Không', that_sat: 'Thất Sát'
};
const FOUR = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const KK = ['dia_khong', 'dia_kiep'];
const SIX = [...FOUR, ...KK];
const MAJORS = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu', 'thai_am',
    'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'];
const sp = (target, star) => ({ op: 'star_present', target, star });
const anyIn = (target, ids) => ({ op: 'or', items: ids.map((id) => sp(target, N[id] || id)) });
const noneIn = (target, ids, zone = 'target') => ({ op: 'and', items: ids.map((id) => ({ op: 'star_absent', target, star: N[id] || id, zone })) });
const anyTptc = (target, ids) => ({ op: 'or', items: ids.map((id) => ({ op: 'tam_phuong_tu_chinh', target, stars: [N[id] || id] })) });
const not = (item) => ({ op: 'not', item });
const and = (...items) => ({ op: 'and', items });

// #1: extra conjunct on top of the runtime gate (claim has no conditionTree).
const V1 = [
    { id: 'I1-A', reading: 'commentary sentence stands alone; verse no-Sat does not govern (current runtime)', extra: null },
    { id: 'I1-B4', reading: 'no-Sat governs; Sat = Kinh/Da/Hoa/Linh; host palace only', extra: noneIn('menh', FOUR) },
    { id: 'I1-B6', reading: 'no-Sat governs; Sat = six (adds Dia Khong/Dia Kiep); host palace only', extra: noneIn('menh', SIX) },
    { id: 'I1-C4', reading: 'no-Sat governs; four; tam phuong tu chinh (host+opposite+tam hop)', extra: noneIn('menh', FOUR, 'tam_phuong_tu_chinh') },
    { id: 'I1-C6', reading: 'no-Sat governs; six; tam phuong tu chinh', extra: noneIn('menh', SIX, 'tam_phuong_tu_chinh') },
    { id: 'I1-D4', reading: 'no-Sat governs; four; tam phuong tu chinh plus both flanking palaces', extra: and(noneIn('menh', FOUR, 'tam_phuong_tu_chinh'), noneIn('menh', FOUR, 'flanks')) },
    { id: 'I1-D6', reading: 'no-Sat governs; six; tam phuong tu chinh plus both flanking palaces', extra: and(noneIn('menh', SIX, 'tam_phuong_tu_chinh'), noneIn('menh', SIX, 'flanks')) },
    { id: 'I1-X', reading: 'structural check only (not proposed): Sat read as the major star That Sat in tam phuong tu chinh', extra: noneIn('menh', ['that_sat'], 'tam_phuong_tu_chinh') }
];
// #2: full replacement trees on tai_bach.
const TUVI = sp('tai_bach', 'Tử Vi');
const BRANCHED = ['Phá Quân', 'Thiên Tướng', 'Thiên Phủ', 'Thất Sát']; // co-hosts with their own branch in the Tu Vi entry
const ALLCO = [...BRANCHED, 'Tham Lang'];
const V2 = [
    { id: 'I2-A', reading: 'four adverse, every co-host (current runtime)', tree: and(TUVI, anyIn('tai_bach', FOUR)) },
    { id: 'I2-B', reading: 'six adverse (空劫 = Dia Khong + Dia Kiep), every co-host', tree: and(TUVI, anyIn('tai_bach', SIX)) },
    { id: 'I2-C', reading: 'six with 空 = Thien Khong (Thien Khong + Dia Kiep), every co-host', tree: and(TUVI, anyIn('tai_bach', [...FOUR, 'thien_khong', 'dia_kiep'])) },
    { id: 'I2-C2', reading: '空 = Dia Khong or Thien Khong (seven stars), every co-host', tree: and(TUVI, anyIn('tai_bach', [...SIX, 'thien_khong'])) },
    { id: 'I2-D4', reading: 'four; 不旺 governs only charts without a co-host that has its own branch (Pha/Tuong/Phu/Sat)', tree: and(TUVI, anyIn('tai_bach', FOUR), not(anyIn('tai_bach', BRANCHED))) },
    { id: 'I2-D6', reading: 'six; same co-host restriction as I2-D4', tree: and(TUVI, anyIn('tai_bach', SIX), not(anyIn('tai_bach', BRANCHED))) },
    { id: 'I2-E4', reading: 'four; 不旺 governs solo Tu Vi only (no co-host major)', tree: and(TUVI, anyIn('tai_bach', FOUR), not(anyIn('tai_bach', ALLCO))) },
    { id: 'I2-E6', reading: 'six; solo Tu Vi only', tree: and(TUVI, anyIn('tai_bach', SIX), not(anyIn('tai_bach', ALLCO))) },
    { id: 'I2-Z6', reading: 'zone broadening (low plausibility): six anywhere in tam phuong tu chinh, every co-host', tree: and(TUVI, anyTptc('tai_bach', SIX)) }
];
// #7: base tree plus exclusions on quan_loc.
const BASE7 = CLAIM[7].conditionTree;
const V7 = [
    { id: 'I7-A', reading: 'adverse tail is a separate statement (or scoped to the 陷宮 clause); predicate unchanged (current runtime)', tree: BASE7 },
    { id: 'I7-B6', reading: 'tail is an exclusion on the whole Co co-host clause; six adverse in host', tree: and(BASE7, not(anyIn('quan_loc', SIX))) },
    { id: 'I7-B4', reading: 'tail exclusion with four only (空劫 aliases not adopted)', tree: and(BASE7, not(anyIn('quan_loc', FOUR))) },
    { id: 'I7-Bz', reading: 'tail exclusion, six, zone tam phuong tu chinh (low plausibility)', tree: and(BASE7, not(anyTptc('quan_loc', SIX))) },
    { id: 'I7-G', reading: 'import of the Menh-section Cu Mon note (Giap-born, Kinh in palace = broken); not a Quan qualifier by its own label', tree: BASE7, giapKinh: true }
];

// ---------- chart context ----------
const at = (chart, b) => chart.palaces.find((p) => Number(p.branchId) === ((b - 1 + 120) % 12) + 1);
const ids = (p) => p.stars.map((s) => s.starId);
const has = (p, list) => list.filter((id) => ids(p).includes(id));
function context(chart, host, l) {
    const b = Number(host.branchId);
    const flanks = [at(chart, b - 1), at(chart, b + 1)];
    const opp = at(chart, b + 6);
    const tamHop = [at(chart, b + 4), at(chart, b + 8)];
    const loc = chart.palaces.find((p) => ids(p).includes('loc_ton'));
    const cu = host.stars.find((s) => s.starId === 'cu_mon');
    return {
        yearStem: l.canName, branch: host.branchName, hostMajors: has(host, MAJORS),
        sixInHost: has(host, SIX), thienKhongInHost: ids(host).includes('thien_khong'),
        sixInOpposite: has(opp, SIX), sixInTamHop: tamHop.flatMap((p) => has(p, SIX)),
        sixInFlanks: flanks.flatMap((p) => has(p, SIX).map((s) => `${s}@${p.branchName}`)),
        thatSatInTptc: [host, opp, ...tamHop].some((p) => ids(p).includes('that_sat')),
        locTonBranch: loc ? loc.branchName : null,
        ...(cu ? { cuMonEngineBrightness: cu.brightness ?? null } : {})
    };
}
const chartOf = (input) => {
    const l = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    return { l, chart };
};
const sat = (tree, chart) => evaluateCondition(tree, chart, { schoolId: chart.schoolId, profile: 'quanshu-iztro-2f00e2ab' }).status === 'satisfied';
const sat1 = (tree, chart) => evaluateCondition(tree, chart, { schoolId: chart.schoolId }).status === 'satisfied';
const gateOf = (reading, fn, claimId) => {
    const st = reading.statements.find((s) => !s.thanOverlay && s.functionId === fn);
    return st?.claimApplicability.find((g) => g.claimId === claimId) || null;
};
const POOL = {
    1: (chart) => { const m = chart.palaces.find((p) => p.functionId === 'menh'); return ids(m).includes('tu_vi') && ids(m).includes('thien_phu'); },
    2: (chart) => ids(chart.palaces.find((p) => p.functionId === 'tai_bach')).includes('tu_vi'),
    7: (chart) => { const q = chart.palaces.find((p) => p.functionId === 'quan_loc'); return ids(q).includes('thien_co') && ids(q).includes('cu_mon'); }
};
const FN = { 1: 'menh', 2: 'tai_bach', 7: 'quan_loc' };
const VARS = { 1: V1, 2: V2, 7: V7 };

function evaluateVariants(n, input, l, chart, reading) {
    const gate = gateOf(reading, FN[n], CLAIM[n].claimId);
    ensure(gate, `no gate for #${n}`);
    const before = gate.eligible;
    const out = {};
    if (n === 1) {
        for (const v of V1) out[v.id] = before && (!v.extra || sat1(v.extra, chart));
    } else {
        const nonCond = gate.reasons.filter((r) => r !== 'conditions_not_met');
        const gatesOk = nonCond.length === 0;
        // Sanity: the registered tree evaluated here must reproduce the runtime gate exactly.
        ensure(before === (gatesOk && sat(CLAIM[n].conditionTree, chart)), `#${n} tree/gate mismatch`);
        for (const v of VARS[n]) {
            let f = gatesOk && sat(v.tree, chart);
            if (v.giapKinh) f = f && !(l.canName === 'Giáp' && ids(chart.palaces.find((p) => p.functionId === 'quan_loc')).includes('kinh_duong'));
            out[v.id] = f;
        }
    }
    ensure(out[VARS[n][0].id] === before, `#${n} baseline variant differs from runtime`);
    return { before, out };
}

// ---------- cohort ----------
const rows = { 1: [], 2: [], 7: [] };
for (const input of fixedCoverageInputs()) {
    const { l, chart } = chartOf(input);
    const reading = interpretChart(chart);
    for (const n of [1, 2, 7]) {
        if (!POOL[n](chart)) {
            // Outside the pool nothing can fire under any variant; check that claim (all variants) does not fire.
            const { before, out } = evaluateVariants(n, input, l, chart, reading);
            ensure(!before && Object.values(out).every((x) => !x), `#${n} fires outside pool`);
            continue;
        }
        const { before, out } = evaluateVariants(n, input, l, chart, reading);
        const host = chart.palaces.find((p) => p.functionId === FN[n]);
        rows[n].push({ input, before, after: out, ...context(chart, host, l) });
    }
}

// ---------- outside-cohort scan for #1 (labelled; never confirmation) ----------
const latent1 = { scope: 'OUTSIDE COHORT: solar 1984-01-01..1985-02-28 and 1994-01-01..1995-02-28, every day, hours 0..22 step 2, gender 1, lunar year stem Giáp, Tử Vi+Thiên Phủ in Mệnh', rows: [] };
for (const y0 of [1984, 1994]) for (let t = Date.UTC(y0, 0, 1); t <= Date.UTC(y0 + 1, 1, 28); t += 864e5) {
    const d = new Date(t);
    for (let hour = 0; hour < 24; hour += 2) {
        const input = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour, gender: 1 };
        const { l, chart } = chartOf(input);
        if (l.canName !== 'Giáp' || !POOL[1](chart)) continue;
        const reading = interpretChart(chart);
        const { before, out } = evaluateVariants(1, input, l, chart, reading);
        latent1.rows.push({ input, before, after: out, ...context(chart, chart.palaces.find((p) => p.functionId === 'menh'), l) });
    }
}

// ---------- summaries and case selection ----------
const key = (r) => `${r.input.year}-${String(r.input.month).padStart(2, '0')}-${String(r.input.day).padStart(2, '0')} h${r.input.hour} g${r.input.gender}`;
// Prefer cases on distinct civil dates/hours; gender can move Hỏa/Linh, so a gender twin is a different chart.
const chartKey = (r) => `${r.input.year}-${r.input.month}-${r.input.day}-${r.input.hour}`;
const brief = (r) => ({ tuple: key(r), yearStem: r.yearStem, branch: r.branch, hostMajors: r.hostMajors, sixInHost: r.sixInHost,
    thienKhongInHost: r.thienKhongInHost, sixInOpposite: r.sixInOpposite, sixInTamHop: r.sixInTamHop, sixInFlanks: r.sixInFlanks,
    locTonBranch: r.locTonBranch, ...(r.cuMonEngineBrightness !== undefined ? { cuMonEngineBrightness: r.cuMonEngineBrightness } : {}) });
function pick(list, k) {
    const seen = new Set(); const used = new Set(); const outp = [];
    for (const r of list) { if (outp.length >= k) break; if (seen.has(chartKey(r))) continue; seen.add(chartKey(r)); used.add(key(r)); outp.push(brief(r)); }
    for (const r of list) { if (outp.length >= k) break; if (used.has(key(r))) continue; used.add(key(r)); outp.push(brief(r)); }
    return outp;
}
function summarise(n, rs) {
    const base = VARS[n][0].id;
    return VARS[n].map((v) => {
        const fired = rs.filter((r) => r.after[v.id]);
        const gained = rs.filter((r) => r.after[v.id] && !r.after[base]);
        const lost = rs.filter((r) => !r.after[v.id] && r.after[base]);
        const notFired = rs.filter((r) => !r.after[v.id]);
        return {
            id: v.id, reading: v.reading,
            predicate: n === 1 ? (v.extra ? { runtimeGate: 'unchanged', extraConjunct: v.extra } : { runtimeGate: 'unchanged' }) : (v.giapKinh ? { tree: v.tree, extra: 'not (lunar year stem Giáp AND Kình Dương in quan_loc)' } : { tree: v.tree }),
            firesBefore: rs.filter((r) => r.after[base]).length, firesAfter: fired.length,
            gained: gained.map(key), lost: lost.map(key),
            positives: pick([...gained, ...fired], 3),
            negatives: pick([...lost, ...notFired.filter((r) => !r.after[base] && r.sixInHost.length + r.sixInFlanks.length > 0), ...notFired], 3)
        };
    });
}
const poolStats = (rs) => ({
    pool: rs.length,
    byBranch: rs.reduce((m, r) => ({ ...m, [r.branch]: (m[r.branch] || 0) + 1 }), {}),
    byHostMajors: rs.reduce((m, r) => { const k = r.hostMajors.join('+'); return { ...m, [k]: (m[k] || 0) + 1 }; }, {})
});
const cases = process.argv.includes('--cases');
const report = {
    cohort: 'solar-1984-1995-monthly15-hours0-6-12-18-sex-v1', charts: fixedCoverageInputs().length,
    note: 'AI adjudication preparation. Hypothetical predicates are evaluated read-only; none is registered or recommended as an owner decision.',
    provenance,
    claims: Object.fromEntries([1, 2, 7].map((n) => [n, {
        claimId: CLAIM[n].claimId, palace: FN[n], poolDefinition: n === 1 ? 'Tử Vi + Thiên Phủ in Mệnh (any stem)' : n === 2 ? 'Tử Vi in Tài Bạch' : 'Thiên Cơ + Cự Môn in Quan Lộc (any branch)',
        poolStats: poolStats(rows[n]), interpretations: summarise(n, rows[n]),
        ...(cases ? { rows: rows[n].map((r) => ({ ...brief(r), before: r.before, after: r.after })) } : {})
    }])),
    outsideCohort1: {
        scope: latent1.scope, charts: latent1.rows.length,
        poolStats: poolStats(latent1.rows),
        interpretations: summarise(1, latent1.rows).map(({ gained, lost, ...rest }) => ({ ...rest, gainedCount: gained.length, lostCount: lost.length })),
        structural: {
            locTonBranches: [...new Set(latent1.rows.map((r) => r.locTonBranch))],
            dan: { charts: latent1.rows.filter((r) => r.branch === 'Dần').length, kinhDaBothFlank: latent1.rows.filter((r) => r.branch === 'Dần' && r.sixInFlanks.some((s) => s.startsWith('kinh_duong')) && r.sixInFlanks.some((s) => s.startsWith('da_la'))).length },
            than: { charts: latent1.rows.filter((r) => r.branch === 'Thân').length, kinhOrDaInTptcOrFlanks: latent1.rows.filter((r) => r.branch === 'Thân' && [...r.sixInHost, ...r.sixInOpposite, ...r.sixInTamHop, ...r.sixInFlanks.map((s) => s.split('@')[0])].some((s) => s === 'kinh_duong' || s === 'da_la')).length },
            thatSatInTptc: latent1.rows.filter((r) => r.thatSatInTptc).length
        },
        ...(cases ? { rows: latent1.rows.map((r) => ({ ...brief(r), before: r.before, after: r.after })) } : {})
    }
};
console.log(JSON.stringify(report, null, 2));
