// Read-only reproducer for CLAIMS_08_14.md. Imports existing backend modules,
// prints JSON to stdout, writes nothing. Run from the repository root:
//   node docs/engineering/quality/claim-semantics/repro_08_14.mjs
// Eligibility is taken from the runtime report (interpretChart via
// interpretationApplicabilityReport); context is read from the same engine calls.
import claimsDoc from '../../../knowledge/interpretation-claims.json' with { type: 'json' };
import { interpretationApplicabilityReport } from '../../../../backend/scripts/interpretationApplicability.mjs';
import { solarToLunar } from '../../../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { resolveStar } from '../../../../backend/src/engine/starCatalog.js';

// Six stars named by the span tails (Kình Dương, Đà La, Hỏa, Linh, Địa Không, Địa Kiếp).
const SIX = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
// Co-host stars that have their own clause inside the claim's own span (same sentence).
const OWN_CLAUSE = {
    8: ['thien_dong', 'thien_co'],
    9: ['thien_dong', 'thien_co'],
    10: [],
    11: ['cu_mon', 'thien_luong', 'thai_am'],
    12: ['thien_phu', 'thien_tuong', 'pha_quan'],
    13: ['thien_dong', 'thien_co'],
    14: ['tu_vi', 'vu_khuc', 'liem_trinh']
};
// Claims whose span ends with a six-star tail clause.
const HAS_TAIL = { 8: false, 9: false, 10: true, 11: false, 12: true, 13: true, 14: true };
// Same-sentence clauses whose direction differs from the opening (this audit's reading; see CLAIMS_08_14.md).
// #10's tail intensifies the opening in the same direction, so it is not listed.
const OPPOSITE_COHOST = { 8: [], 9: ['thien_co'], 10: [], 11: [], 12: [], 13: [], 14: ['vu_khuc', 'liem_trinh'] };
const OPPOSITE_TAIL = { 8: false, 9: false, 10: false, 11: false, 12: true, 13: true, 14: true };

const cast = (input) => {
    const l = solarToLunar(input.day, input.month, input.year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
};
const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
const zoneIds = (b) => [b, ((b + 5) % 12) + 1, ((b + 3) % 12) + 1, ((b + 7) % 12) + 1]; // host, opposite, tam hop x2
const tuple = (i) => [i.year, i.month, i.day, i.hour, i.gender];

const report = interpretationApplicabilityReport();
const out = { cohortId: report.cohortId, inputSha256: report.inputSha256, charts: report.summary.charts,
    tuple: '[year, month, day, hour(0-23), gender(1 male, -1 female)] solar input', claims: {} };

for (let n = 8; n <= 14; n++) {
    const claim = claimsDoc.claims[n - 1];
    const target = claim.relatedPalaces[0];
    const hostStar = resolveStar(claim.conditionTree.star).starId;
    const row = { claimId: claim.claimId, target, hostStar, fires: 0, negativeChartsHostStarElsewhere: 0,
        gender: {}, hostBrightness: {}, ownClauseCohost: {}, ownClauseCohostTotal: 0, otherMajorCohost: {}, soleMajor: 0,
        tailHost: { any: 0, perStar: {} }, tailHostIncludingThienKhong: 0, tailTamPhuongTuChinh: 0,
        tailAndOwnClauseCohost: 0, oppositeDirectionSameSentence: 0, extra: {}, cases: {} };
    const addCase = (key, input, note) => { (row.cases[key] ||= []); if (row.cases[key].length < 5) row.cases[key].push({ input: tuple(input), ...(note ? { note } : {}) }); };
    for (const m of report.chartMatches) {
        const chart = cast(m.input);
        const host = chart.palaces.find(p => p.functionId === target);
        const ids = new Set(host.stars.map(s => s.starId));
        const fired = m.eligibleClaimIds.includes(claim.claimId);
        if (!fired) {
            // sanity: predicate must not fire when the host star is absent from the host palace
            if (ids.has(hostStar)) throw new Error(`#${n} host star present but not eligible`);
            continue;
        }
        if (!ids.has(hostStar)) throw new Error(`#${n} eligible without host star`);
        row.fires++;
        inc(row.gender, m.input.gender === 1 ? 'male' : 'female');
        const hs = host.stars.find(s => s.starId === hostStar);
        inc(row.hostBrightness, hs.brightness || 'none');
        const majors = host.stars.filter(s => s.list === 'major' && s.starId !== hostStar).map(s => s.starId);
        const own = majors.filter(id => OWN_CLAUSE[n].includes(id));
        const six = SIX.filter(id => ids.has(id));
        // Cohort inputs come in male/female pairs with the same major-star placement (Hỏa/Linh may differ);
        // cases list the male input of each pair unless the case is about gender, to avoid near-duplicates.
        const male = m.input.gender === 1;
        if (!majors.length) { row.soleMajor++; if (!six.length && male) addCase('sole_major_no_six', m.input, host.branchName); }
        for (const id of own) { inc(row.ownClauseCohost, id); if (male) addCase(`cohost_${id}`, m.input, host.branchName + (six.length ? ' +' + six.join('+') : '')); }
        if (own.length) row.ownClauseCohostTotal++;
        for (const id of majors.filter(id => !OWN_CLAUSE[n].includes(id))) inc(row.otherMajorCohost, id);
        if (six.length) { row.tailHost.any++; six.forEach(id => inc(row.tailHost.perStar, id)); if (HAS_TAIL[n] && male) addCase('tail_host', m.input, `${host.branchName} ${six.join('+')}${majors.length ? ' cohost ' + majors.join('+') : ''}`); }
        if ((n === 13 || n === 14) && !male) addCase('female_chart', m.input, host.branchName);
        if (n === 10 && majors.includes('thien_co') && male) addCase('reciprocal_thien_co', m.input, host.branchName);
        if (six.length || ids.has('thien_khong')) row.tailHostIncludingThienKhong++;
        const zone = new Set(zoneIds(Number(host.branchId)).map(String));
        const zoneStars = new Set(chart.palaces.filter(p => zone.has(String(p.branchId))).flatMap(p => p.stars.map(s => s.starId)));
        if (SIX.some(id => zoneStars.has(id))) row.tailTamPhuongTuChinh++;
        if (six.length && own.length) row.tailAndOwnClauseCohost++;
        if ((OPPOSITE_TAIL[n] && six.length) || own.some(id => OPPOSITE_COHOST[n].includes(id))) row.oppositeDirectionSameSentence++;
        if (n === 11 && own.includes('cu_mon')) inc(row.extra, `cu_mon_branch_${host.branchName}`);
        if (n === 11 && own.includes('thien_luong')) inc(row.extra, `thien_luong_brightness_${host.stars.find(s => s.starId === 'thien_luong').brightness}`);
        if (n === 14 && own.includes('liem_trinh')) inc(row.extra, `liem_trinh_brightness_${host.stars.find(s => s.starId === 'liem_trinh').brightness}`);
        if (n === 14 && own.includes('vu_khuc') && six.length) inc(row.extra, 'vu_khuc_with_tail');
        if (n === 9 && own.includes('thien_co')) inc(row.extra, `thien_co_branch_${host.branchName}`);
        if (n === 10 && majors.includes('thien_co')) { inc(row.extra, 'reciprocal_thien_co_entry_cohost'); }
        if ((n === 13 || n === 14)) inc(row.extra, `gender_${m.input.gender === 1 ? 'male' : 'female'}_${six.length ? 'tail' : 'no_tail'}`);
    }
    // Negative control: charts where the host star sits in the opposite palace of the target (borrowing not modelled).
    for (const m of report.chartMatches) {
        const chart = cast(m.input);
        const host = chart.palaces.find(p => p.functionId === target);
        const opp = chart.palaces.find(p => Number(p.branchId) === ((Number(host.branchId) + 5) % 12) + 1);
        if (!host.stars.some(s => s.list === 'major') && opp.stars.some(s => s.starId === hostStar)) {
            row.negativeChartsHostStarElsewhere++; if (m.input.gender === 1) addCase('negative_empty_host_star_opposite', m.input);
        }
    }
    const reported = report.perClaim[claim.claimId].positive;
    if (reported !== row.fires) throw new Error(`#${n} fires mismatch ${reported} vs ${row.fires}`);
    out.claims[n] = row;
}
console.log(JSON.stringify(out, null, 1));
