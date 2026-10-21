// Read-only reproducer for CLAIMS_09_12_13_14.md (adjudication preparation for claims #9, #12, #13, #14).
// Imports existing backend modules, evaluates candidate condition trees IN MEMORY with the existing
// evaluator, prints JSON to stdout, writes nothing. No claim, binding or runtime file is modified.
// Run from the repository root:
//   node docs/engineering/quality/adjudication/repro_09_12_13_14.mjs
// Output never contains source text: only ids, hashes, lengths, line numbers, counts and Vietnamese
// star/branch names.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../../knowledge/interpretation-claims.json' with { type: 'json' };
import { interpretationApplicabilityReport } from '../../../../backend/scripts/interpretationApplicability.mjs';
import { solarToLunar } from '../../../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { resolveStar } from '../../../../backend/src/engine/starCatalog.js';
import { evaluateCondition } from '../../../../backend/src/engine/conditionEval.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const lf = (p) => fs.readFileSync(path.join(repo, p), 'utf8').replace(/\r/g, '');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const hanRun = (s) => Math.max(0, ...(s.match(/[㐀-鿿]+/g) || []).map((r) => [...r].length));

// ---------- fixed inputs
const CLAIM_NUMBERS = [9, 12, 13, 14];
const SIX = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'];
const SIX_TK = [...SIX, 'Thiên Không'];
const PACKET = {
    9: 'docs/knowledge/research/juan2-palace/foundational-single-star-packet/no-boc-thien-luong',
    12: 'docs/knowledge/research/juan2-palace/foundational-family-packet/huynh-de-tu-vi',
    13: 'docs/knowledge/research/juan2-palace/foundational-family-packet/phu-the-thien-luong',
    14: 'docs/knowledge/research/juan2-palace/foundational-family-packet/phu-the-thien-tuong'
};
// Digests recorded by the decision records / source-review packages (LF-normalised sha256).
const EXPECTED = {
    9: { span: '525f6d99ce9ea7241944b550fe9587f318eaad1e32c4d24bca43bc6380549989', context: '5c5f7a54b37ec1695bd08f0b6c8691760955c3c3c1bdc33cae4569838986acf2', wording: 'c3002bfb51953aece27e0871bf9df6bbe60fca73083685f892a503af6f4f130f' },
    12: { span: 'fe1d0cd0683232fa5ab9bf3cfd9e81608314f94f9195e673bce0622ee8183e5a', context: '942fc38de490d0204a85ed272da3f982db415162f69da9ae74623930ecfe2c97', wording: '13f6fd1a623b3e5b2d1b74517941a8a15a6f7710b2b1dea6f765f6bfa8f877b8' },
    13: { span: 'c241087fa39c77a40db731dec371f0e141a00c79c80652ce877fd560baa41aed', context: 'edc5f04d128d12cadd447f093e983621b177c61bdf80a7b048bf42fdcfa3ce38', wording: 'bb6f290924b0bcb1483d8400377f7011c9b1c8a8342a9c65c4348dae8a6ff41d' },
    14: { span: '37ecb598f32da2f117340fa258b14e6c262a6004079f7b42e38b80e52e0fca73', context: 'd889dcd19caabb150b5b371fbf20b3bc33d1aed2b7a9e36db4bf03e7b0060104', wording: '5a1c85f939f4f0c75b44cbf3d6090fa6509a7397333a0c867260b63677e57f91' }
};
// W2 = the claims' own edition brightness lines (BRIGHTNESS_PROFILES.md §3), read from the committed matrix.
const MATRIX = 'docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json';
const W2 = JSON.parse(lf(MATRIX)).stars;
const FOLD = { '入廟': '廟', '旺地': '旺', '陷地': '陷', '和平': '平和' };
const BR_HAN = { 'Tý': '子', 'Tí': '子', 'Sửu': '丑', 'Dần': '寅', 'Mão': '卯', 'Thìn': '辰', 'Tỵ': '巳', 'Ngọ': '午', 'Mùi': '未', 'Thân': '申', 'Dậu': '酉', 'Tuất': '戌', 'Hợi': '亥' };
const w2Grade = (han, branchName) => {
    const raw = W2[han]?.matrices?.W2?.cells?.[BR_HAN[branchName] ?? BR_HAN[branchName.normalize('NFC')]];
    if (raw == null) return 'unknown';
    const parts = String(raw).split(/[;/]/).map((s) => s.trim()).filter((s) => s && s !== '閑').map((s) => FOLD[s] ?? s);
    return parts.length === 1 ? parts[0] : parts.join('|');
};

// ---------- predicate builders (all leaves are existing operators; nothing is wired into a claim)
const sp = (target, star) => ({ op: 'star_present', target, star });
const sa = (target, star) => ({ op: 'star_absent', target, star });
const and = (...items) => ({ op: 'and', items });
const not = (item) => ({ op: 'not', item });
const or = (...items) => ({ op: 'or', items });
const tptc = (target, star) => ({ op: 'tam_phuong_tu_chinh', target, stars: [star] });
const noneHost = (t, list) => list.map((s) => sa(t, s));
const noneZone = (t, list) => list.map((s) => not(tptc(t, s)));
const anyHost = (t, list) => or(...list.map((s) => sp(t, s)));
const anyZone = (t, list) => or(...list.map((s) => tptc(t, s)));

// ---------- cohort
const cast = (input) => {
    const l = solarToLunar(input.day, input.month, input.year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
};
const tuple = (i) => [i.year, i.month, i.day, i.hour, i.gender];
const report = interpretationApplicabilityReport();
const rows = report.chartMatches.map((m) => ({ input: m.input, eligible: m.eligibleClaimIds, chart: cast(m.input) }));
const sat = (tree, chart) => {
    const r = evaluateCondition(tree, chart, {}).status;
    if (r !== 'satisfied' && r !== 'not_satisfied') throw new Error(`non-binary evaluation ${r} for ${JSON.stringify(tree).slice(0, 80)}`);
    return r === 'satisfied';
};

function facts(n, target, row) {
    const host = row.chart.palaces.find((p) => p.functionId === target);
    const ids = host.stars.map((s) => s.starId);
    const f = {
        input: tuple(row.input),
        owner: row.input.gender === 1 ? 'male' : 'female',
        hostPalace: target,
        hostBranch: host.branchName,
        hostMajorIds: host.stars.filter((s) => s.list === 'major').map((s) => s.starId),
        sixInHost: SIX.filter((s) => ids.includes(resolveStar(s).starId)),
        thienKhongInHost: ids.includes('thien_khong'),
        sixInTamPhuongTuChinh: SIX.filter((s) => sat(tptc(target, s), row.chart))
    };
    if (n === 14 && f.hostMajorIds.includes('liem_trinh')) {
        f.w2LiemTrinhAtHost = w2Grade('廉貞', host.branchName);
        f.w2ThienTuongAtHost = w2Grade('天相', host.branchName);
    }
    return f;
}

// Deterministic case pick: prefer distinct (branch, majors, six?) signatures; male first unless female requested.
function pick(n, target, list, k = 3, preferFemale = false) {
    const ordered = [...list].sort((a, b) => (preferFemale ? a.input.gender - b.input.gender : b.input.gender - a.input.gender));
    const seen = new Set(); const out = [];
    for (const r of ordered) {
        const f = facts(n, target, r);
        const sig = `${f.hostBranch}|${f.hostMajorIds.join('+')}|${f.sixInHost.length > 0}`;
        if (seen.has(sig)) continue;
        seen.add(sig); out.push(f);
        if (out.length >= k) break;
    }
    for (const r of ordered) { if (out.length >= Math.min(k, list.length)) break; const f = facts(n, target, r); if (!out.some((o) => o.input.join() === f.input.join())) out.push(f); }
    return out;
}

const out = {
    tool: 'repro_09_12_13_14.mjs', readOnly: true,
    cohortId: report.cohortId, inputSha256: report.inputSha256, charts: report.summary.charts,
    tuple: '[year, month, day, hour(0-23), gender(1 male, -1 female)] solar input',
    w2Matrix: { file: MATRIX, sha256: sha(lf(MATRIX)) },
    claims: {}
};

for (const n of CLAIM_NUMBERS) {
    const claim = claimsDoc.claims[n - 1];
    const target = claim.relatedPalaces[0];
    const base = claim.conditionTree;
    const hostName = base.star;
    // ---- provenance re-hash
    const span = lf(`${PACKET[n]}-span.txt`); const ctx = lf(`${PACKET[n]}-context.txt`);
    const spanLine = span.split('\n')[0];
    const ctxLine = ctx.split('\n').findIndex((l) => l.includes(spanLine)) + 1;
    const prov = {
        claimId: claim.claimId, locator: claim.section, editionId: claim.editionId, sourceProfile: claim.sourceProfile,
        span: { file: `${PACKET[n]}-span.txt`, sha256: sha(span), chars: [...span.replace(/\n$/, '')].length, matchesRecorded: sha(span) === EXPECTED[n].span },
        context: { file: `${PACKET[n]}-context.txt`, sha256: sha(ctx), spanAtLine: ctxLine, matchesRecorded: sha(ctx) === EXPECTED[n].context },
        wording: { sha256: sha(claim.approvedWording), chars: [...claim.approvedWording].length, longestHanRun: hanRun(claim.approvedWording), matchesRecorded: sha(claim.approvedWording) === EXPECTED[n].wording },
        releasePermission: claim.releasePermission
    };
    if (!prov.span.matchesRecorded || !prov.context.matchesRecorded || !prov.wording.matchesRecorded) throw new Error(`#${n} digest drift`);

    // ---- baseline: evaluator on the stored tree must equal runtime eligibility on every chart
    const fired = rows.filter((r) => r.eligible.includes(claim.claimId));
    for (const r of rows) if (sat(base, r.chart) !== r.eligible.includes(claim.claimId)) throw new Error(`#${n} evaluator/runtime mismatch`);
    if (fired.length !== report.perClaim[claim.claimId].positive) throw new Error(`#${n} fires mismatch`);
    const notFired = rows.filter((r) => !r.eligible.includes(claim.claimId));

    // ---- interpretation catalogue
    const I = [];
    const add = (id, label, opts) => I.push({ id, label, ...opts });
    const cohostTree = (s) => and(base, sp(target, s));
    if (n === 9) {
        add('9A', 'Both apply: opening is a textual attribution on every Thiên Lương host chart (status quo)', { tree: base, expressible: true });
        add('9B', 'Thiên Cơ co-host clause overrides the opening (ALTERNATIVE_CASE exclusion)', { tree: and(base, sa(target, 'Thiên Cơ')), expressible: true });
        add('9C', 'Both apply, plus a separate alternative-case note on Thiên Cơ co-host charts', { tree: base, expressible: true, noteTree: cohostTree('Thiên Cơ') });
        add('9D', 'Every co-host clause (Thiên Đồng and Thiên Cơ) replaces the opening', { tree: and(base, sa(target, 'Thiên Cơ'), sa(target, 'Thiên Đồng')), expressible: true });
    } else {
        const tailX = { host: and(base, ...noneHost(target, SIX)), hostTK: and(base, ...noneHost(target, SIX_TK)), tptc: and(base, ...noneZone(target, SIX)) };
        const tailN = { host: and(base, anyHost(target, SIX)), hostTK: and(base, anyHost(target, SIX_TK)), tptc: and(base, anyZone(target, SIX)) };
        add(`${n}A`, 'Ignore the tail for eligibility (status quo; tail stays a retained, unevaluated limitation)', { tree: base, expressible: true });
        add(`${n}B-host`, 'Tail as EXCLUSION, scope host palace, Không = Địa Không', { tree: tailX.host, expressible: true });
        add(`${n}B-hostTK`, 'Tail as EXCLUSION, scope host palace, Không includes Thiên Không', { tree: tailX.hostTK, expressible: true });
        add(`${n}B-tptc`, 'Tail as EXCLUSION, scope tam phương tứ chính (加 reaches the three-and-four)', { tree: tailX.tptc, expressible: true });
        add(`${n}C-host`, 'Tail as ALTERNATIVE_CASE note: opening unchanged, separate tail note (host scope)', { tree: base, expressible: true, noteTree: tailN.host });
        add(`${n}C-hostTK`, 'Tail as ALTERNATIVE_CASE note (host scope incl. Thiên Không)', { tree: base, expressible: true, noteTree: tailN.hostTK });
        add(`${n}C-tptc`, 'Tail as ALTERNATIVE_CASE note (tam phương tứ chính scope)', { tree: base, expressible: true, noteTree: tailN.tptc });
        if (n === 13 || n === 14) {
            add(`${n}G-male`, 'Restrict to male-owner charts (historical owner-as-husband reading); NOT expressible in the current grammar', { tree: base, expressible: false, ownerFilter: 1 });
            add(`${n}G-neutral`, 'Gender-neutral reframing of the wording; predicate unchanged', { tree: base, expressible: true });
            add(`${n}G-keep`, 'Keep historical gendered wording on both owner sexes (status quo)', { tree: base, expressible: true });
            add(`${n}G-male+B-host`, 'Combined: male-owner restriction and host-scope tail exclusion', { tree: tailX.host, expressible: false, ownerFilter: 1 });
        }
        if (n === 14) {
            add('14V', 'Vũ Khúc co-host clause overrides the opening (ALTERNATIVE_CASE exclusion)', { tree: and(base, sa(target, 'Vũ Khúc')), expressible: true });
            add('14L', 'Reading L (入廟 qualifies Liêm Trinh): W2 never temple at the shared seats, exemption fails, Liêm co-host is opposite-direction -> exclude', { tree: and(base, sa(target, 'Liêm Trinh')), expressible: true });
            add('14T', 'Reading T (入廟 qualifies the shared palace / Thiên Tướng): W2 temple at the shared seats, exemption holds, no Liêm exclusion', { tree: base, expressible: true });
            add('14P-T', 'Full specific-over-general precedence under reading T: exclude host tail and Vũ Khúc', { tree: and(base, sa(target, 'Vũ Khúc'), ...noneHost(target, SIX)), expressible: true });
            add('14P-L', 'Full specific-over-general precedence under reading L: exclude host tail, Vũ Khúc and Liêm Trinh', { tree: and(base, sa(target, 'Vũ Khúc'), sa(target, 'Liêm Trinh'), ...noneHost(target, SIX)), expressible: true });
            add('14P-T+male', 'Reading T precedence combined with the male-owner restriction', { tree: and(base, sa(target, 'Vũ Khúc'), ...noneHost(target, SIX)), expressible: false, ownerFilter: 1 });
        }
    }

    const row = { provenance: prov, runtimePredicate: base, firesBefore: fired.length,
        firesBeforeBySex: { male: fired.filter((r) => r.input.gender === 1).length, female: fired.filter((r) => r.input.gender === -1).length },
        interpretations: {} };

    for (const it of I) {
        const after = fired.filter((r) => sat(it.tree, r.chart) && (it.ownerFilter ? r.input.gender === it.ownerFilter : true));
        // Every candidate narrows the stored predicate; it must never add a chart outside the current hits.
        const added = notFired.filter((r) => sat(it.tree, r.chart) && (it.ownerFilter ? r.input.gender === it.ownerFilter : true));
        if (added.length) throw new Error(`${it.id} adds charts`);
        const removed = fired.filter((r) => !after.includes(r));
        const note = it.noteTree ? fired.filter((r) => sat(it.noteTree, r.chart)) : null;
        // Negatives prefer charts that only this variant removes (vs its nearest narrower sibling), then the rest.
        const PARENT = { '-hostTK': '-host', '-tptc': '-hostTK', 'P-L': 'P-T', 'male+B-host': 'male' };
        const pKey = Object.keys(PARENT).find((s) => it.id.endsWith(s));
        const parentId = pKey ? it.id.slice(0, -pKey.length) + PARENT[pKey] : (it.id === '9D' ? '9B' : null);
        const parentRemoved = parentId && row.interpretations[parentId] ? row.interpretations[parentId]._removed : null;
        const uniqueFirst = parentRemoved ? [...removed.filter((r) => !parentRemoved.has(r)), ...removed.filter((r) => parentRemoved.has(r))] : removed;
        const negPool = removed.length ? uniqueFirst : notFired.filter((r) => {
            // empty-host-star negatives: host star in the opposite palace (borrowing not modelled)
            return sat({ op: 'opposite', target, stars: [hostName] }, r.chart);
        });
        const res = {
            label: it.label, expressibleInCurrentGrammar: it.expressible,
            predicate: it.ownerFilter ? { ...it.tree, ownerSexGate: 'male (new gate; no grammar operator exists)' } : it.tree,
            firesBefore: fired.length, firesAfter: after.length, removed: removed.length,
            removedBySex: { male: removed.filter((r) => r.input.gender === 1).length, female: removed.filter((r) => r.input.gender === -1).length },
            ...(note ? { alternativeCaseNoteFires: note.length } : {}),
            positiveCases: note ? pick(n, target, note, 2).concat(pick(n, target, after.filter((r) => !note.includes(r)), 1))
                : pick(n, target, after, 3, (n === 13 || n === 14) && it.id.startsWith(`${n}G-`) && !it.ownerFilter),
            negativeCases: pick(n, target, negPool, 2, it.id.endsWith('G-male')),
            negativeKind: removed.length ? 'removed_by_this_interpretation' : 'host_star_absent_from_host_palace(host_star_in_opposite_palace)'
        };
        Object.defineProperty(res, '_removed', { value: new Set(removed) });
        row.interpretations[it.id] = res;
    }

    // ---- claim-specific structural facts
    if (n === 14) {
        const liem = fired.filter((r) => sat(cohostTree('Liêm Trinh'), r.chart));
        const branches = {}; const w2 = { L: {}, T: {} }; let liemWithTail = 0;
        for (const r of liem) {
            const h = r.chart.palaces.find((p) => p.functionId === target);
            branches[h.branchName] = (branches[h.branchName] || 0) + 1;
            const gl = w2Grade('廉貞', h.branchName), gt = w2Grade('天相', h.branchName);
            w2.L[gl] = (w2.L[gl] || 0) + 1; w2.T[gt] = (w2.T[gt] || 0) + 1;
            if (SIX.some((s) => sat(sp(target, s), r.chart))) liemWithTail++;
        }
        const vu = fired.filter((r) => sat(cohostTree('Vũ Khúc'), r.chart));
        const tuVi = fired.filter((r) => sat(cohostTree('Tử Vi'), r.chart));
        row.structural = {
            liemCohost: liem.length, liemCohostBranches: branches, liemW2Grades: w2.L, thienTuongW2GradesOnLiemHits: w2.T,
            readingL_exemptionHolds: w2.L['廟'] || 0, readingT_exemptionHolds: w2.T['廟'] || 0, liemCohostAlsoHostTail: liemWithTail,
            vuKhucCohost: vu.length, vuKhucAlsoHostTail: vu.filter((r) => SIX.some((s) => sat(sp(target, s), r.chart))).length,
            tuViCohost: tuVi.length,
            liemSeatsOutsideTyNgo: liem.filter((r) => !['Tý', 'Tí', 'Ngọ'].includes(r.chart.palaces.find((p) => p.functionId === target).branchName)).length
        };
    }
    if (n === 9) {
        const co = fired.filter((r) => sat(cohostTree('Thiên Cơ'), r.chart));
        const dong = fired.filter((r) => sat(cohostTree('Thiên Đồng'), r.chart));
        const br = {}; for (const r of co) { const b = r.chart.palaces.find((p) => p.functionId === target).branchName; br[b] = (br[b] || 0) + 1; }
        row.structural = { thienCoCohost: co.length, thienCoBranches: br, thienDongCohost: dong.length };
    }
    if (n === 13 || n === 14) {
        const tail = fired.filter((r) => SIX.some((s) => sat(sp(target, s), r.chart)));
        row.structural = { ...(row.structural || {}), hostTail: tail.length,
            hostTailBySex: { male: tail.filter((r) => r.input.gender === 1).length, female: tail.filter((r) => r.input.gender === -1).length } };
    }
    out.claims[n] = row;
}
console.log(JSON.stringify(out, null, 1));
