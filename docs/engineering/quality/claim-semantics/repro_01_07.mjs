// Read-only reproducer for CLAIMS_01_07.md. No network, no writes.
// Usage (repo root): node docs/engineering/quality/claim-semantics/repro_01_07.mjs [--cases]
// Re-casts the 1152-chart cohort exactly as backend/scripts/interpretationApplicability.mjs:32-38,
// takes eligible hits from the real runtime gate (interpretChart -> claimEligibility), and records
// host / flank / opposite / tam-hop context for claims #1-#7. Prints JSON to stdout.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { solarToLunar } from '../../../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { interpretChart } from '../../../../backend/src/interpretation/pipeline.js';
import { fixedCoverageInputs } from '../../../../backend/scripts/interpretationApplicability.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (rel) => readFileSync(path.join(ROOT, rel));
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const claims = JSON.parse(read('docs/knowledge/interpretation-claims.json')).claims.slice(0, 7);
const ids = claims.map((c) => c.claimId);

const FOUR = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const KK = ['dia_khong', 'dia_kiep'];
const SIX = [...FOUR, ...KK];
const MAJORS = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu', 'thai_am',
    'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'];
const at = (chart, branchId) => chart.palaces.find((p) => Number(p.branchId) === ((branchId - 1 + 120) % 12) + 1);
const starIds = (p) => p.stars.map((s) => s.starId);
const has = (p, list) => list.filter((id) => starIds(p).includes(id));
const bright = (p, id) => p.stars.find((s) => s.starId === id)?.brightness ?? null;

function context(chart, host) {
    const b = Number(host.branchId);
    const flanks = [at(chart, b - 1), at(chart, b + 1)];
    const opp = at(chart, b + 6);
    const tamHop = [at(chart, b + 4), at(chart, b + 8)];
    return {
        branch: host.branchName,
        majors: has(host, MAJORS),
        sixInHost: has(host, SIX),
        thienKhongInHost: starIds(host).includes('thien_khong'),
        sixInFlanks: flanks.flatMap((p) => has(p, SIX)),
        sixInOpposite: has(opp, SIX),
        sixInTamHop: tamHop.flatMap((p) => has(p, SIX)),
        taHuuInHost: has(host, ['ta_phu', 'huu_bat']),
        tuan: Boolean(host.isTuan), triet: Boolean(host.isTriet)
    };
}

const hits = Object.fromEntries(ids.map((id) => [id, []]));
const probes = { tuViTaiKhongKiepOnly: [], tuPhuMenhNonGiap: [], tuPhuMenhGiapNotEligible: [] };
for (const input of fixedCoverageInputs()) {
    const l = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    const reading = interpretChart(chart);
    const tuple = { ...input, lunarYearStem: l.canName };
    for (const st of reading.statements.filter((s) => !s.thanOverlay)) {
        const host = chart.palaces.find((p) => p.functionId === st.functionId);
        for (const gate of st.claimApplicability) {
            if (!ids.includes(gate.claimId) || !gate.eligible) continue;
            const c = context(chart, host);
            c.brightness = Object.fromEntries(c.majors.map((m) => [m, bright(host, m)]));
            hits[gate.claimId].push({ input: tuple, palace: st.functionId, ...c });
        }
    }
    const tai = chart.palaces.find((p) => p.functionId === 'tai_bach');
    if (starIds(tai).includes('tu_vi') && has(tai, FOUR).length === 0 && has(tai, KK).length > 0) {
        probes.tuViTaiKhongKiepOnly.push({ input: tuple, palace: 'tai_bach', ...context(chart, tai) });
    }
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    if (starIds(menh).includes('tu_vi') && starIds(menh).includes('thien_phu')) {
        const row = { input: tuple, palace: 'menh', ...context(chart, menh) };
        if (l.canName !== 'Giáp') probes.tuPhuMenhNonGiap.push(row);
        else if (!hits[ids[0]].some((h) => JSON.stringify(h.input) === JSON.stringify(tuple))) probes.tuPhuMenhGiapNotEligible.push(row);
    }
}

const count = (rows, f) => rows.filter(f).length;
const summary = Object.fromEntries(ids.map((id) => {
    const rows = hits[id];
    return [id, {
        fires: rows.length,
        sixInHost: count(rows, (r) => r.sixInHost.length > 0),
        fourInHost: count(rows, (r) => r.sixInHost.some((s) => FOUR.includes(s))),
        khongKiepInHost: count(rows, (r) => r.sixInHost.some((s) => KK.includes(s))),
        thienKhongInHost: count(rows, (r) => r.thienKhongInHost),
        sixInOpposite: count(rows, (r) => r.sixInOpposite.length > 0),
        sixInTamPhuong: count(rows, (r) => r.sixInOpposite.length + r.sixInTamHop.length > 0),
        sixInFlanks: count(rows, (r) => r.sixInFlanks.length > 0),
        branches: rows.reduce((m, r) => ({ ...m, [r.branch]: (m[r.branch] || 0) + 1 }), {}),
        coHostMajors: rows.reduce((m, r) => { const k = r.majors.join('+'); return { ...m, [k]: (m[k] || 0) + 1 }; }, {})
    }];
}));

const decisions = claims.map((c) => {
    const d = JSON.parse(read(c.interpretationDecisionRef));
    const out = { claimId: c.claimId, decisionRef: c.interpretationDecisionRef, spanFile: d.spanFile,
        spanSha256: sha(read(d.spanFile)), recordedSourceDigest: d.sourceDigest ?? null,
        wordingSha256: sha(Buffer.from(c.approvedWording, 'utf8')), recordedWordingDigest: d.wordingDigest ?? null };
    if (d.contextFile) Object.assign(out, { contextFile: d.contextFile, contextSha256: sha(read(d.contextFile)), recordedContextDigest: d.contextDigest });
    return out;
});

// Optional, OUTSIDE the 1152 cohort (labelled as such): does claim #1 fire on Giáp Tử Phủ Mệnh charts
// with one of the six adverse stars IN the host palace? Shows the predicate has no vô-Sát operand.
let latent = null;
if (process.argv.includes('--latent')) {
    latent = { scope: 'outside_cohort: solar 1984-01-01..1985-02-28 and 1994-01-01..1995-02-28, every day, 12 hours, gender 1', rows: [] };
    for (const [y0] of [[1984], [1994]]) for (let t = Date.UTC(y0, 0, 1); t <= Date.UTC(y0 + 1, 1, 28); t += 864e5) {
        const d = new Date(t);
        for (let hour = 0; hour < 24; hour += 2) {
            const input = { day: d.getUTCDate(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear(), hour, gender: 1 };
            const l = solarToLunar(input.day, input.month, input.year);
            if (l.canName !== 'Giáp') continue;
            const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
                l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
            const menh = chart.palaces.find((p) => p.functionId === 'menh');
            if (!(starIds(menh).includes('tu_vi') && starIds(menh).includes('thien_phu')) || has(menh, SIX).length === 0) continue;
            const st = interpretChart(chart).statements.find((s) => !s.thanOverlay && s.functionId === 'menh');
            const gate = st.claimApplicability.find((g) => g.claimId === ids[0]);
            latent.rows.push({ input: { ...input, lunarYearStem: l.canName }, palace: 'menh', eligible: gate.eligible, ...context(chart, menh) });
        }
    }
}

const cases = process.argv.includes('--cases');
console.log(JSON.stringify({
    cohort: 'solar-1984-1995-monthly15-hours0-6-12-18-sex-v1', charts: fixedCoverageInputs().length,
    provenance: decisions, summary,
    probes: Object.fromEntries(Object.entries(probes).map(([k, v]) => [k, cases ? v : v.length])),
    ...(latent ? { latent: { ...latent, eligibleWithSixInHost: latent.rows.filter((r) => r.eligible).length, rows: cases ? latent.rows : latent.rows.length } } : {}),
    ...(cases ? { hits } : {})
}, null, 2));
