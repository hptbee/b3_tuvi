// MDC-P2BR/1 (owner decision OD-D1D6-P2-01): brightness of J2 palace clauses. Inactive on this branch: no adoption record and no
// trusted-base pin exist. The "active" cases use the test-only SYNTHETIC in-memory W2 approval of simulation.js; no record is created.
// Witness charts are recast from docs/knowledge/research/d1-d6-brightness-decision/witnesses.json exactly as CHART_WITNESSES.md says.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    CONTRACTS, DK, DECISION_SPEC, P2_DECISION_SPEC, P2BR_DECISION_SPEC, P2BR_STATEMENT_IDS, P2BR_DN_PALACES, P2_REACHABLE_DECISION_KEYS, ALL_DECISION_KEYS,
    BR_CONTEST, specOf, closeDecisions,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createD1Hook, P2BR_CONTRACT, D1_CONTRACT, p2BrightnessDisputes, isJ2BoundUnit } from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { simulatedApprovedProfiles } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { palacePendingDecisions } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { p2PendingOutcome } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { CELLS } from '../../docs/knowledge/research/d1-d6-brightness-decision/build-p2.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readRepo = (p) => readFileSync(join(root, p), 'utf8');
const sha = (s) => createHash('sha256').update(s.replaceAll('\r\n', '\n'), 'utf8').digest('hex');
const P2BR = CONTRACTS.find((c) => c.id === 'MDC-P2BR/1');
const WITNESSES = JSON.parse(readRepo('docs/knowledge/research/d1-d6-brightness-decision/witnesses.json'));
const APPROVED = simulatedApprovedProfiles(true);
const LETTER = { 廟: 'M', 旺: 'V', 陷: 'H' };

// ---- registration -------------------------------------------------------------------------------------------------------------
test('MDC-P2BR/1 is a separate, pinned spec and contract; M3-DFR/1 and P2-DFR/1 are unchanged', () => {
    assert.equal(DECISION_SPEC.sha256, '077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a');
    assert.equal(P2_DECISION_SPEC.sha256, '864c38c6d4b2b9bff21b3682451632d086f5dcdd92bf01d14a47717ee680de95');
    assert.equal(specOf(P2BR), P2BR_DECISION_SPEC);
    assert.equal(sha(readRepo(P2BR_DECISION_SPEC.path)), P2BR_DECISION_SPEC.sha256);
    assert.equal(sha(readRepo(P2BR.docPath)), P2BR.docSha256);
    const spec = JSON.parse(readRepo(P2BR_DECISION_SPEC.path));
    assert.equal(spec.id, P2BR_DECISION_SPEC.id);
    assert.equal(sha(readRepo(spec.ownerDecision.path)), spec.ownerDecision.sha256);
    assert.equal(sha(readRepo(spec.package.path)), spec.package.sha256);
    const rows = spec.decisions[0].statements;
    assert.deepEqual(rows.map((r) => r.id), [...P2BR_STATEMENT_IDS]);
    assert.deepEqual(P2BR.decisions.map((d) => [d.statements, d.id, d.requires]), rows.map((r) => [[r.id], r.decision, r.requires]));
    assert.deepEqual(P2BR.decisions.map((d) => `MDC-P2BR/1#${d.id}`), [DK.P2_BR, DK.P2_BR_DN, DK.P2_D6_LABELS]);
    assert.ok([DK.P2_BR, DK.P2_BR_DN, DK.P2_D6_LABELS].every((k) => ALL_DECISION_KEYS.includes(k)));
    // DN needs P2-BR; the D-6 labels key stands alone
    assert.deepEqual([...closeDecisions([DK.P2_BR_DN])], []);
    assert.deepEqual([...closeDecisions([DK.P2_BR, DK.P2_BR_DN])].sort(), [DK.P2_BR, DK.P2_BR_DN].sort());
    assert.deepEqual([...closeDecisions([DK.P2_D6_LABELS])], [DK.P2_D6_LABELS]);
    assert.deepEqual(P2BR_DN_PALACES, ['no_boc', 'tai_bach']);
    // BR-CONTEST/1 is unchanged: 天梁申 stays contested (no FX-1 exception, Q1a)
    assert.ok(BR_CONTEST.some((c) => c.star === 'thien_luong' && c.branch === 9));
    assert.equal(BR_CONTEST.length, 8);
});

test('P2-reachable keys: P2-BR and P2-BR-DN are; the Menh key MDC-D1-D6/1#D1 and the display key are not', () => {
    assert.ok(P2_REACHABLE_DECISION_KEYS.includes(DK.P2_BR) && P2_REACHABLE_DECISION_KEYS.includes(DK.P2_BR_DN));
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.D1), false);
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.DN_COMBINED), false);
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.P2_D6_LABELS), false);
    assert.deepEqual(palacePendingDecisions({ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.P2_BR_DN, DK.P2_BR] }), [DK.P2_BR, DK.P2_BR_DN].sort());
    for (const b of [[DK.D1], [DK.P2_BR, DK.D1], [DK.P2_D6_LABELS]]) assert.throws(() => palacePendingDecisions({ encodeStatus: 'READY_PENDING_DECISION', blockers: b }), /PALACE_DECISION_BLOCKER_INVALID/);
});

test('MDC-P2BR/1: only the one-off v2 owner record exists (OD-D1D6-P2-02, #606); v1 pins and runtime bases are untouched', () => {
    assert.deepEqual(JSON.parse(readRepo('backend/src/knowledge/semantics/domainContracts/adoptionPins.json')), [
        'b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21', '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3',
        '9ff8acfc8cbc70735b631333bd35c37d9642f9c5fa3866b3a92cdf7da99d29eb', 'f6ed211f13a1fa787e1f0ba5141440a7e843bdcb622f85fa16633fb1e071f0e2',
        '77007cff8a4465b34e863a0d296c10d5c60df397e9c4ec803126e5a5bcfdda51']);
    const runtime = readRepo('backend/src/knowledge/v3Release/v3Runtime.js');
    assert.match(runtime, /V3_DOMAIN_AUTHORITY_BASE='57eee2073cd44fc8c19cfb8aad15f92f2804af3f'/);
    // The v2 base was moved by a separate reviewed PR to the #606 merge, which carries the record, extension and pins.
    assert.match(runtime, /V3_DOMAIN_AUTHORITY_V2_BASE='d539bf6e1f1c0464b448273265ad5457e93b8864'/);
    for (const p of ['docs/planning/adoption/P2-BR.adoption.json', 'docs/planning/adoption/P2-BR.ai-delegated.json',
        'docs/planning/adoption/v2/P2-BR.ai-delegated.v2.json']) assert.throws(() => readRepo(p), /ENOENT/, p);
    const record = readRepo('docs/planning/adoption/v2/P2-BR.adoption.v2.json');
    const pinsV2 = JSON.parse(readRepo('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'));
    assert.ok(pinsV2.includes(sha(record)), 'the v2 owner record is pinned in adoptionPins.v2.json');
    assert.deepEqual(JSON.parse(record).statementsAdopted, ['S1', 'S2', 'S3']);
    // The W2 profile file keeps its unapproved state (approval comes only from a record, never from a file edit)
    const w2 = JSON.parse(readRepo('backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json'));
    assert.notEqual(w2.approval?.status, 'approved');
});

// ---- witness charts ---------------------------------------------------------------------------------------------------------
const chartCache = new Map();
function cast({ day, month, year, hour, gender }) {
    const k = `${day}/${month}/${year}/${hour}/${gender}`;
    if (!chartCache.has(k)) {
        const l = solarToLunar(day, month, year), hb = hourBranchIndex(hour);
        const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hb, gender, l.isLeapMonth);
        const n = normalizeChart({ tuviInfo: t, lunarInfo: l, input: {} });
        chartCache.set(k, { normalized: n.chart ?? n, hourBranch: hb });
    }
    return chartCache.get(k);
}
const envOf = (chart) => ({ normalized: chart.normalized, chartRef: { hourBranch: chart.hourBranch }, inputMissing: false });
const fmt = (r) => r.r + (r.why.length ? `(${r.why.join(',')})` : '');
const leaf = (hook, env, star, target, grades) => {
    const r = hook({ op: 'brightness', star, target, grades }, 'condition', '/condition', env);
    if (r.status === 'MATCH' || r.status === 'NO_MATCH') return { r: r.status, why: [], raw: r };
    return { r: r.detail.state === 'CONTESTED' ? 'CONTESTED' : 'UNRESOLVED', why: r.detail.reasons, raw: r };
};
const orWords = (parts) => {
    if (parts.some((p) => p.r === 'MATCH')) return { r: 'MATCH', why: [] };
    if (parts.every((p) => p.r === 'NO_MATCH')) return { r: 'NO_MATCH', why: [] };
    return { r: parts.some((p) => p.r === 'CONTESTED') ? 'CONTESTED' : 'UNRESOLVED', why: [...new Set(parts.flatMap((p) => p.why))] };
};
// Grade words per clause exactly as the generator splits them (build-p2.mjs CELLS; clauseId J2:<line>#<index>).
const CLAUSE_WORDS = new Map(CELLS.flatMap(([fn, star, , specs]) => specs.map((sp, i) => [`${fn}:${star}|J2:${sp.line}#${i + 1}`, sp.words])));
/** The clause under the palace hook: per-word leaves joined by OR; with DN active a Thai Duong clause is one set-valued leaf (COMBINED). */
function evaluateClause(hook, chart, fn, star, words, dn) {
    const env = envOf(chart);
    if (star === 'thai_duong' && dn) return leaf(hook, env, star, fn, words.map((w) => LETTER[w]));
    return orWords(words.map((w) => leaf(hook, env, star, fn, [LETTER[w]])));
}

const seats = [];
for (const c of WITNESSES.cells) for (const k of c.clauses) {
    const words = CLAUSE_WORDS.get(`${c.cell}|${k.clauseId}`);
    assert.ok(words, `${c.cell} ${k.clauseId}`);
    // W2_FOLD_P2 is the decided P2 rule (OD-D1D6-P2-01 + clarification OD-D1D6-P2-01a, strict 閑); W2_FOLD / W2_FOLD_DN keep the Menh R12 reading.
    for (const profile of ['W2_FOLD_P2']) {
        const pp = k.perProfile[profile];
        for (const kind of ['positive', 'negative']) if (pp[kind]) seats.push({ cell: c.cell, star: c.star, fn: c.palace, clause: k.clauseId, words, profile, kind, seat: pp[kind], expected: pp[kind].result });
        for (const u of k.uncertain) seats.push({ cell: c.cell, star: c.star, fn: c.palace, clause: k.clauseId, words, profile, kind: 'uncertain', seat: u, expected: u.results[profile] });
    }
}

test('witness set covers all 27 BLOCKED_D1 cells with positive, negative and uncertain seats', () => {
    assert.equal(WITNESSES.cells.length, 27);
    assert.equal(new Set(seats.map((s) => s.cell)).size, 27);
    for (const kind of ['positive', 'negative', 'uncertain']) assert.ok(seats.some((s) => s.kind === kind), kind);
});

test('key NOT adopted: every witness palace leaf is PALACE_BRIGHTNESS_NOT_DECIDED (DN_GRADE_OPEN for Thai Duong), even with an approved profile', () => {
    const hooks = [createD1Hook(), createD1Hook({ profiles: APPROVED, dnCombined: true })];
    for (const s of seats) {
        const chart = cast(s.seat.input);
        for (const hook of hooks) for (const w of s.words) {
            const r = leaf(hook, envOf(chart), s.star, s.fn, [LETTER[w]]).raw;
            assert.equal(r.status, 'UNRESOLVED', s.cell);
            assert.deepEqual(r.detail.reasons, [s.star === 'thai_duong' ? 'DN_GRADE_OPEN' : 'PALACE_BRIGHTNESS_NOT_DECIDED'], s.cell);
            assert.equal(r.detail.contract, D1_CONTRACT);
        }
    }
});

test('key active (SYNTHETIC approval): every decided-rule (W2_FOLD_P2) witness seat evaluates exactly as the package states', () => {
    const fold = createD1Hook({ profiles: APPROVED, palace: { dn: false } });
    const foldDn = createD1Hook({ profiles: APPROVED, palace: { dn: true } });
    let n = 0;
    for (const s of seats) {
        const chart = cast(s.seat.input);
        // the recast chart is the witness chart: palace branch and hour branch agree
        assert.equal(chart.normalized.palaces.find((p) => p.functionId === s.fn).branchId, s.seat.branchId, `${s.cell} ${s.kind}`);
        assert.equal(chart.hourBranch, s.seat.hourBranch, `${s.cell} ${s.kind}`);
        const got = fmt(evaluateClause(foldDn, chart, s.fn, s.star, s.words, true));
        assert.equal(got, s.expected, `${s.profile} ${s.clause} ${s.kind} ${JSON.stringify(s.seat.input)}`);
        // without P2-BR-DN only Thai Duong changes (DN_GRADE_OPEN); every other star gives the same answer
        if (s.star !== 'thai_duong') assert.equal(fmt(evaluateClause(fold, chart, s.fn, s.star, s.words, false)), s.expected, `no-DN ${s.clause}`);
        else assert.deepEqual(evaluateClause(fold, chart, s.fn, s.star, s.words, false).why, ['DN_GRADE_OPEN']);
        n++;
    }
    assert.ok(n > 150, `${n}`);
});

test('key active: the evaluated leaves carry the MDC-P2BR/1 contract and BR-ATTRIBUTION/1 keeps the displayed T1 grade separate', () => {
    const hook = createD1Hook({ profiles: APPROVED, palace: { dn: false } });
    // 貪狼 at Tí: W2 旺地, the chart displays T1 H (the package's example)
    const s = seats.find((x) => x.star === 'tham_lang' && x.seat.branchId === 1 && x.seat.displayedT1 === 'H');
    assert.ok(s, 'witness 貪狼 Tí');
    const chart = cast(s.seat.input);
    const r = hook({ op: 'brightness', star: 'tham_lang', target: s.fn, grades: ['V'] }, 'condition', '/c', envOf(chart));
    assert.equal(r.status, 'MATCH');
    assert.equal(r.detail.contract, P2BR_CONTRACT);
    assert.equal(r.detail.decision, 'P2-BR');
    assert.equal(r.detail.branch, 1);
    assert.equal(r.detail.attribution.evaluatedGrade.source, 'J2');
    assert.equal(r.detail.attribution.evaluatedGrade.profileId, 'w2-iztro-juan2');
    assert.equal(r.detail.attribution.displayedGrade.grade, 'H');
    assert.equal(r.detail.attribution.displayedGrade.note, 'theo Tân Biên');
    // The displayed (T1) letter never feeds the result: forging it changes nothing but the attribution
    const forged = structuredClone(chart.normalized);
    for (const p of forged.palaces) for (const st of p.stars ?? []) { st.brightness = st.brightness === 'H' ? 'M' : 'H'; st.brightnessLabel = 'forged'; }
    const r2 = hook({ op: 'brightness', star: 'tham_lang', target: s.fn, grades: ['V'] }, 'condition', '/c', { ...envOf(chart), normalized: forged });
    assert.equal(r2.status, r.status);
    assert.deepEqual(r2.detail.attribution.evaluatedGrade, r.detail.attribution.evaluatedGrade);
});

// ---- fail-closed seats (synthetic single-palace charts) ------------------------------------------------------------------------
const seatEnv = (target, star, branch, hourBranch = 3) => ({ normalized: { palaces: [{ functionId: target, branchId: branch, stars: [{ starId: star, brightness: 'B' }] }] }, chartRef: { hourBranch }, inputMissing: false });
const run = (hook, target, star, branch, grades, hourBranch) => hook({ op: 'brightness', star, target, grades }, 'condition', '/c', seatEnv(target, star, branch, hourBranch));

test('fail-closed seats under the active key: BR-CONTEST CONTESTED, 閑 / UNKNOWN / NO_REFERENT UNRESOLVED', () => {
    const hook = createD1Hook({ profiles: APPROVED, palace: { dn: false } });
    // BR-CONTEST/1 agreement-only: a leaf the candidates disagree on is CONTESTED; 天梁申 included (no FX-1)
    for (const [star, branches, grades] of [['tham_lang', [5, 11, 2, 8], ['M']], ['thai_am', [10, 11, 12], ['M']], ['thien_luong', [9], ['M']], ['thien_luong', [9], ['H']]]) {
        for (const b of branches) {
            const r = run(hook, 'tai_bach', star, b, grades);
            assert.equal(r.status, 'UNRESOLVED', `${star} ${b}`);
            assert.equal(r.detail.state, 'CONTESTED', `${star} ${b}`);
            assert.deepEqual(r.detail.reasons, ['CROSS_LINE_GRADE_CONTEST'], `${star} ${b}`);
        }
    }
    // only a Thai Duong leaf under S2 may carry a grade set; any other multi-letter leaf stays unsupported (never a silent set reading)
    assert.deepEqual(run(hook, 'tai_bach', 'tham_lang', 5, ['M', 'V']).detail.reasons, ['UNSUPPORTED_LEAF_ENCODING']);
    // 閑 overlay, strict for P2 (Q1b clarified by OD-D1D6-P2-01a): at EVERY 閑 seat EVERY leaf, favourable or 陷, is UNRESOLVED; the printed
    // base grade is never used. The Menh R12 path is unchanged: there a favourable word is still answered from the printed grade.
    const menh = createD1Hook({ profiles: APPROVED });
    const w2 = APPROVED['w2-iztro-juan2'];
    let idle = 0, menhDecided = 0;
    for (const [star, row] of Object.entries(w2.cells)) for (const [b, cell] of Object.entries(row)) {
        if (!(cell.overlay ?? []).length) continue;
        for (const g of ['M', 'V', 'H']) {
            const r = run(hook, 'quan_loc', star, Number(b), [g]);
            assert.equal(r.status, 'UNRESOLVED', `${star} ${b} ${g}`);
            const m = run(menh, 'menh', star, Number(b), [g]);
            if (m.status === 'MATCH' || m.status === 'NO_MATCH') {
                // a seat the Menh R12 reading decides is held for P2
                assert.deepEqual(r.detail.reasons, ['OVERLAY_PENDING_QBR01A'], `${star} ${b} ${g}`);
                menhDecided++;
            }
            idle++;
        }
    }
    assert.ok(idle >= 45 && menhDecided > 0, `${idle} ${menhDecided}`);
    for (const [star, b] of [['tham_lang', 3], ['thien_co', 6], ['pha_quan', 9], ['thien_luong', 10]]) {
        for (const g of ['M', 'V', 'H']) assert.equal(run(hook, 'quan_loc', star, b, [g]).status, 'UNRESOLVED', `${star} ${b} ${g}`);
        assert.deepEqual(run(hook, 'quan_loc', star, b, ['M']).detail.reasons, ['OVERLAY_PENDING_QBR01A'], `${star} ${b}`);
        assert.equal(run(menh, 'menh', star, b, ['M']).status, 'NO_MATCH', `Menh R12 unchanged: ${star} ${b}`);
    }
    // W2 gaps (Q1d): UNKNOWN_CELL
    for (const [star, b] of [['pha_quan', 6], ['pha_quan', 12], ['thien_luong', 6], ['thien_luong', 12]]) for (const g of ['M', 'H']) {
        const r = run(hook, 'no_boc', star, b, [g]);
        assert.equal(r.status, 'UNRESOLVED', `${star} ${b}`);
        assert.ok(r.detail.reasons.includes('UNKNOWN_CELL'), `${star} ${b}: ${r.detail.reasons}`);
    }
    // NO_REFERENT (Q1c, Q2): 巨門 has no 陷 seat in its own row; no other table or verse supplies one
    for (let b = 1; b <= 12; b++) {
        const r = run(hook, 'phu_mau', 'cu_mon', b, ['H']);
        assert.equal(r.status, 'UNRESOLVED', `cu_mon ${b}`);
        assert.deepEqual(r.detail.reasons, ['NO_REFERENT'], `cu_mon ${b}`);
    }
});

test('scope: Menh targets stay under MDC-D1-D6/1#D1; a star not in the target palace is STAR_NOT_AT_TARGET; no approval means PROFILE_NOT_APPROVED', () => {
    const hook = createD1Hook({ profiles: APPROVED, palace: { dn: true } });
    const menh = run(hook, 'menh', 'tu_vi', 3, ['V']);
    assert.equal(menh.status, 'UNRESOLVED');
    assert.deepEqual(menh.detail.reasons, ['MENH_NOT_IN_P2_SCOPE']);
    // governs is never occupies: the star must be in the function palace itself
    const absent = hook({ op: 'brightness', star: 'tu_vi', target: 'tai_bach', grades: ['V'] }, 'condition', '/c', seatEnv('tai_bach', 'thien_phu', 3));
    assert.deepEqual(absent.detail.reasons, ['STAR_NOT_AT_TARGET']);
    // the key alone approves nothing: the committed (unapproved) W2 profile decides no leaf
    const unapproved = createD1Hook({ palace: { dn: true } });
    for (const [star, b, g] of [['tu_vi', 3, ['V']], ['thai_duong', 7, ['M', 'V']], ['thai_am', 1, ['M']]]) {
        const r = run(unapproved, 'tai_bach', star, b, g, 7);
        assert.equal(r.status, 'UNRESOLVED', star);
        assert.ok(r.detail.reasons.includes('PROFILE_NOT_APPROVED'), `${star}: ${r.detail.reasons}`);
    }
});

test('DN (S2): Thai Duong decided only at Nô Bộc / Tài Bạch and only at 子 or 午; every other hour DN_BOUNDARY_OPEN', () => {
    const dn = createD1Hook({ profiles: APPROVED, palace: { dn: true } });
    const noDn = createD1Hook({ profiles: APPROVED, palace: { dn: false } });
    for (const target of P2BR_DN_PALACES) for (let b = 1; b <= 12; b++) {
        for (let h = 1; h <= 12; h++) {
            const r = run(dn, target, 'thai_duong', b, ['H'], h);
            if (h !== 1 && h !== 7) { assert.equal(r.status, 'UNRESOLVED'); assert.ok(r.detail.reasons.includes('DN_BOUNDARY_OPEN') || r.detail.reasons.includes('UNKNOWN_CELL') || r.detail.reasons.includes('OVERLAY_PENDING_QBR01A'), `${target} ${b} ${h}: ${r.detail.reasons}`); }
            const off = run(noDn, target, 'thai_duong', b, ['H'], h);
            assert.deepEqual(off.detail.reasons, ['DN_GRADE_OPEN']);
        }
    }
    // at least one 子 and one 午 seat is decided
    const decided = [1, 7].map((h) => [...Array(12).keys()].some((i) => ['MATCH', 'NO_MATCH'].includes(run(dn, 'no_boc', 'thai_duong', i + 1, ['H'], h).status)));
    assert.deepEqual(decided, [true, true]);
    // other palaces: DN_GRADE_OPEN even with the DN key
    for (const target of ['phu_the', 'quan_loc', 'dien_trach', 'thien_di', 'huynh_de']) for (const h of [1, 7]) assert.deepEqual(run(dn, target, 'thai_duong', 7, ['M', 'V'], h).detail.reasons, ['DN_GRADE_OPEN'], target);
    // an unknown hour is never guessed
    const missing = dn({ op: 'brightness', star: 'thai_duong', target: 'no_boc', grades: ['H'] }, 'condition', '/c', { ...seatEnv('no_boc', 'thai_duong', 1, 1), inputMissing: true });
    assert.deepEqual(missing.detail.reasons, ['HOUR_UNKNOWN']);
});

test('disclosures: B10D18 (太陰 未) and B4D08 (天機) attach to palace units by host star and branch, never deciding', () => {
    assert.deepEqual(p2BrightnessDisputes({ hostStar: 'thai_am', hostBranch: 8 }).map((d) => [d.variant, d.neverDecisive]), [['B10D18', true]]);
    assert.deepEqual(p2BrightnessDisputes({ hostStar: 'thai_am', hostBranch: 1 }), []);
    assert.deepEqual(p2BrightnessDisputes({ hostStar: 'thien_co', hostBranch: 4 }).map((d) => d.variant), ['B4D08']);
    assert.deepEqual(p2BrightnessDisputes({ hostStar: 'tham_lang', hostBranch: 1 }), []);
});

// ---- p2PendingOutcome gate -----------------------------------------------------------------------------------------------------
const J2_SOURCE = [{ sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan2-2f00e2ab0c80', locator: {} }];
const PENDING = (keys) => ({ code: `P2_DECISION_PENDING:${keys.join(',')}`, path: '/provenance/blockers' });
const row = (result, keys) => ({ unitId: 'P2:x:y:1', result, conventions: [], errors: [], determiningNodes: [], unresolved: [], maskedUnresolved: [],
    domainOverlay: { interpretationAllowed: false, downgradeWouldApply: true, wave: 5, encodeStatus: 'READY_PENDING_DECISION', authorityError: keys ? PENDING(keys) : null } });
const brLeaf = (star = 'thai_am', target = 'tai_bach', grades = ['M']) => ({ op: 'brightness', star, target, grades });
const infoOf = (keys, condition, sources = J2_SOURCE) => ({ unit: { condition, exclusion: null, statement: { clause: 'x' }, binding: { sources },
    anchors: { palace: { functionPalaceId: 'tai_bach' }, stars: [{ role: 'host', starId: 'thai_am' }] } }, pendingDecisions: keys, hoaLexicalAlternative: false });
const ctxOf = (active, over = {}) => ({ active: new Set(active), mode: 'SIMULATED_ADOPTION_TEST_ONLY', calendarCertainty: 'COMPUTED', inventory: { complete: true },
    castingProblem: () => null, d1Hook: null, natalStem: 0, extras: { d1Profiles: APPROVED }, chart: { palaces: [{ functionId: 'tai_bach', branchId: 8 }] }, ...over });
const baselineRow = (keys) => ({ ...row('UNRESOLVED', null), domainOverlay: undefined, errors: [PENDING(keys)] });

test('p2PendingOutcome: P2-BR not active keeps the default UNRESOLVED evaluation and never builds a hook', () => {
    const keys = [DK.P2_BR];
    for (const active of [[], [DK.D1, DK.DN_COMBINED], [DK.P2_D6_LABELS]]) {
        const r = p2PendingOutcome(infoOf(keys, brLeaf()), ctxOf(active), { baseline: () => baselineRow(keys), overlay: () => assert.fail('no overlay when the key is inactive') });
        assert.equal(r.result, 'UNRESOLVED');
        assert.deepEqual(r.domainContracts.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.P2_BR}`]);
        assert.equal(r.domainContracts.lifted, false);
        assert.deepEqual(r.domainContracts.decisions, []);
    }
});

test('p2PendingOutcome: P2-BR active passes the palace hook (J2 units) or PROFILE_NOT_BOUND (non-J2); unused keys are refused', () => {
    const keys = [DK.P2_BR];
    const hooks = [];
    const r = p2PendingOutcome(infoOf(keys, brLeaf()), ctxOf(keys), { baseline: null, overlay: (h) => { hooks.push(h); return row('APPLIES', keys); } });
    assert.equal(r.result, 'APPLIES_UNDER_CONVENTION');
    assert.deepEqual(r.domainContracts.decisions, [DK.P2_BR]);
    assert.deepEqual(r.domainContracts.contracts, ['MDC-P2BR/1']);
    assert.deepEqual(r.domainContracts.disputes.map((d) => d.variant), ['B10D18']); // 太陰 at 未 (branch 8)
    assert.equal(hooks.length, 1);
    const out = hooks[0](brLeaf('thai_am', 'tai_bach', ['M']), 'condition', '/c', seatEnv('tai_bach', 'thai_am', 1));
    assert.equal(out.detail.contract, P2BR_CONTRACT);
    assert.equal(out.status, 'MATCH'); // 太陰 子 入廟 in W2
    assert.deepEqual(hooks[0](brLeaf('thai_duong', 'tai_bach', ['H']), 'condition', '/c', seatEnv('tai_bach', 'thai_duong', 1, 1)).detail.reasons, ['DN_GRADE_OPEN']); // DN not listed
    // non-J2 binding: the palace hook is never used (BR-BIND/1)
    const nonJ2 = [];
    p2PendingOutcome(infoOf(keys, brLeaf(), [{ sourceId: 'thai-thu-lang-tan-bien', editionId: 'x', locator: {} }]), ctxOf(keys), { baseline: null, overlay: (h) => { nonJ2.push(h); return row('UNRESOLVED', null); } });
    assert.deepEqual(nonJ2[0](brLeaf(), 'condition', '/c', seatEnv('tai_bach', 'thai_am', 1)).detail.reasons, ['PROFILE_NOT_BOUND']);
    assert.equal(isJ2BoundUnit({ binding: { sources: J2_SOURCE } }), true);
    assert.equal(isJ2BoundUnit({ binding: { sources: [] } }), false);
    // P2-BR with no brightness leaf, or P2-BR-DN without a Thai Duong leaf at Nô Bộc / Tài Bạch: refused
    const noLeaf = p2PendingOutcome(infoOf(keys, { op: 'star_present', target: 'tai_bach', starId: 'thai_am' }), ctxOf(keys), { baseline: null, overlay: () => row('APPLIES', keys) });
    assert.equal(noLeaf.result, 'UNRESOLVED');
    assert.ok(noLeaf.domainContracts.reasons.includes(`P2_DECISION_NOT_USED:${DK.P2_BR}`));
    const both = [DK.P2_BR, DK.P2_BR_DN];
    const dnUnused = p2PendingOutcome(infoOf(both, brLeaf('thai_am')), ctxOf(both), { baseline: null, overlay: () => row('APPLIES', both) });
    assert.ok(dnUnused.domainContracts.reasons.includes(`P2_DECISION_NOT_USED:${DK.P2_BR_DN}`));
    const dnHooks = [];
    const dnUsed = p2PendingOutcome(infoOf(both, brLeaf('thai_duong', 'no_boc', ['H'])), ctxOf(both), { baseline: null, overlay: (h) => { dnHooks.push(h); return row('APPLIES', both); } });
    assert.equal(dnUsed.result, 'APPLIES_UNDER_CONVENTION');
    const at = (h) => dnHooks[0](brLeaf('thai_duong', 'no_boc', ['H']), 'condition', '/c', seatEnv('no_boc', 'thai_duong', 1, h)).detail.reasons;
    assert.deepEqual(at(4), ['DN_BOUNDARY_OPEN']);
    // a negative is restored, never invented; UNRESOLVED / CONTESTED stay as they are
    assert.equal(p2PendingOutcome(infoOf(keys, brLeaf()), ctxOf(keys), { baseline: null, overlay: () => row('DOES_NOT_APPLY', keys) }).result, 'DOES_NOT_APPLY');
    for (const res of ['UNRESOLVED', 'CONTESTED']) assert.equal(p2PendingOutcome(infoOf(keys, brLeaf()), ctxOf(keys), { baseline: null, overlay: () => row(res, null) }).result, res);
});

test('p2PendingOutcome: a palace unit listing MDC-D1-D6/1#D1 is still never lifted, with P2-BR active too', () => {
    const keys = [DK.D1];
    const r = p2PendingOutcome(infoOf(keys, brLeaf()), ctxOf([DK.D1, DK.P2_BR, DK.P2_BR_DN]), { baseline: () => baselineRow(keys), overlay: () => assert.fail('D-1 never reaches a palace overlay') });
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.domainContracts.reasons.includes('PALACE_BRIGHTNESS_NOT_DECIDED'));
});
