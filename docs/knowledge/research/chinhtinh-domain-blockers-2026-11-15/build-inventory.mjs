#!/usr/bin/env node
// Domain-blocker inventory of the 30 chính tinh cells the committed coverage matrix labels BLOCKED_D3 (7), BLOCKED_H5 (2) and
// BLOCKED_OTHER_DOMAIN (21), recomputed against the decisions ACTIVE on main (AUTHORITY_V2 records + v1 D-8 / D-8a records).
//
// RESEARCH / PLANNING ONLY. It adopts, releases, authorises and decides nothing; it writes only inventory.generated.json beside it.
// The per-cell residual table below is an AI author's static reading of J2 (derived-juan2.txt) against the adopted decision scopes
// (scope.decisionKeys / scope.leftUnresolved of each record). It is NOT an evaluator result: no unit was compiled or evaluated.
//
//   node docs/knowledge/research/chinhtinh-domain-blockers-2026-11-15/build-inventory.mjs          # write
//   node docs/knowledge/research/chinhtinh-domain-blockers-2026-11-15/build-inventory.mjs --check  # verify committed output
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const rel = (p) => path.join(ROOT, p);
const readText = (p) => fs.readFileSync(rel(p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const lfSha = (p) => createHash('sha256').update(readText(p).replace(/\r\n/g, '\n'), 'utf8').digest('hex');
const imp = (p) => import(pathToFileURL(rel(p)).href);

const { CONTRACTS, DK, closeDecisions } = await imp('backend/src/knowledge/semantics/domainContracts/contracts.js');
const { unitBlockerCoverage } = await imp('backend/src/knowledge/semantics/domainContracts/blockerGroups.js');

// ---- 1. Active decisions (record present AND its LF sha256 pinned) --------------------------------------------------------------
const V2_RECORDS = ['docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json', 'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',
    'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json'];
const V1_RECORDS = ['docs/planning/adoption/M3-D8.adoption.json', 'docs/planning/adoption/M3-D8A.adoption.json'];
const v2Pins = new Set(readJson('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'));
const v1Pins = new Set(readJson('backend/src/knowledge/semantics/domainContracts/adoptionPins.json'));
const records = [];
const activeRaw = [];
for (const p of V2_RECORDS) {
    const r = readJson(p), sha = lfSha(p), pinned = v2Pins.has(sha);
    records.push({ path: p, lane: 'AUTHORITY_V2', sha256: sha, pinned, decisionKeys: r.scope.decisionKeys, leftUnresolved: r.scope.leftUnresolved });
    if (pinned) activeRaw.push(...r.scope.decisionKeys);
}
for (const p of V1_RECORDS) {
    const r = readJson(p), sha = lfSha(p), pinned = v1Pins.has(sha);
    const c = CONTRACTS.find((x) => x.decisionId === r.decisionRef.decisionId);
    const keys = r.decision === 'ADOPT' && c ? c.decisions.filter((d) => d.statements.every((s) => r.statementsAdopted.includes(s))).map((d) => `${c.id}#${d.id}`) : [];
    records.push({ path: p, lane: 'V1', sha256: sha, pinned, decisionKeys: keys, leftUnresolved: [] });
    if (pinned) activeRaw.push(...keys);
}
const ACTIVE = closeDecisions(activeRaw);
const NOT_ACTIVE_KNOWN = [DK.P2_BR, DK.P2_BR_DN, DK.P2_D6_LABELS, DK.D6, DK.D3_HUA_AGREE, DK.D8_L_AGREE].filter((k) => !ACTIVE.has(k));

// ---- 2. Open questions (each is ONE decision that a cell may still need) ------------------------------------------------------------
const Q = {
    'Q-P2BR': { title: 'Activate MDC-P2BR/1#P2-BR (palace brightness of J2 clauses, w2-iztro-juan2, strict 閑)',
        state: 'OWNER_ANSWERED_NOT_RECORDED', evidence: ['docs/planning/adoption/OD-D1D6-P2-01.decision.md', 'docs/planning/adoption/OD-D1D6-P2-01a.clarification.md',
            'backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md'],
        need: 'An adoption (or AI_DELEGATED) record for MDC-P2BR/1 naming S1, pinned on the trusted base. Implemented in code (#602), inactive.' },
    'Q-TD-DN-P2': { title: 'Thái Dương P2 grade leaves outside Nô Bộc / Tài Bạch (DN_GRADE_OPEN)', state: 'OWNER_QUESTION_OPEN',
        evidence: ['docs/planning/adoption/OD-D1D6-P2-01.decision.md (Q3 limited DN-COMBINED to no_boc, tai_bach)', 'backend/src/knowledge/semantics/domainContracts/d1Brightness.js'],
        need: 'An owner answer to widen (or not) P2-BR-DN to the other ten palaces; Q3 was answered "limited", so an agent may not widen it.' },
    'Q-HAOJI': { title: '耗忌 inside a 加-list: two members (耗 = P2-HAO, 忌 = 化忌 under L-10) or one compound operand', state: 'OPEN',
        evidence: ['J2:585', 'J2:648', 'J2:655', 'J2:654 (家忌; Ming variant 耗忌)', 'M3-D3.ai-delegated.v2.json scope.leftUnresolved "耗忌 and 家忌 compounds"'],
        need: 'A list-vs-compound ruling (MDC-D3/1 or MDC-P2SETS/1 successor statement).' },
    'Q-XIONG': { title: 'Identity of bare 兇 / 兇殺 / 耗殺 in palace tails', state: 'OPEN',
        evidence: ['J2:581 兇娶因妻去產', 'J2:693 三方有兇殺死於外道', 'J2:696 空劫耗殺', 'P2-SETS.ai-delegated.v2.json leftUnresolved (SHA: 兇殺, 惡殺, 諸殺, 耗殺)'],
        need: 'A P2-SHA successor: member set (or permanent UNRESOLVED with disclosure) for 兇 / 兇殺 / 耗殺.' },
    'Q-SZ-EXT': { title: '相生 for 天府 (土) at branches other than 寅', state: 'OPEN',
        evidence: ['J2:584 天府相生寵愛夫主貴', 'J2:61-64 element method', 'P2-SETS leftUnresolved (XIANGSHENG-ZHI: every branch except 寅)'],
        need: 'A P2-XIANGSHENG-ZHI successor for branch elements beyond 寅.' },
    'Q-KONG-349': { title: '落空亡 at J2:349 (Mệnh Thất Sát): 地空, 旬空/Tuần, 截路空亡 or Triệt', state: 'OPEN',
        evidence: ['J2:349 落空亡無威力', 'P2-SETS leftUnresolved (KONG: J2:349 UNRESOLVED)', 'M3:menh:that_sat:05 RU.MARKER (空亡)'],
        need: 'An identity ruling for Mệnh scope (P2-KONG is P2-only and leaves J2:349 open).' },
    'Q-RPP1': { title: 'OD-PP-1 co-live contrary-clause test for Thất Sát Mệnh, and a REVISIONS successor for rejected :19', state: 'EDITORIAL_NOT_DOMAIN',
        evidence: ['docs/planning/adoption/OD-PP-1.decision.md', 'remaining-cells.json menh:that_sat OTHER:R-PP1_RELATION'], need: 'Editorial successor work; no new domain decision.' },
    'Q-SOLO-P2': { title: 'Definition of 單居 / 獨守 for P2 palaces (D8A-SOLO is Mệnh SCOPE-1 only)', state: 'OPEN',
        evidence: ['J2:696 貪狼獨守在外勞碌', 'J2:804 女人單居福德'], need: 'A P2 SOLO-DEF decision.' },
    'Q-J2-833': { title: 'Scope of 加四殺空劫亦克早 at J2:833 (end tail of the Thiên Lương Phụ Mẫu entry)', state: 'OPEN',
        evidence: ['J2:833', 'P2-SETS leftUnresolved (RECIPROCAL: the scope of 加四殺空劫亦克早 at J2:833)'], need: 'A tail-scope ruling.' },
    'Q-LIUNIAN': { title: '流年 (annual) clause in a natal palace entry', state: 'OUT_OF_NATAL_SCOPE',
        evidence: ['J2:696 …流年遭兵劫掠', 'M3-D3 leftUnresolved "限 (decadal / annual) Hóa; natal only"'], need: 'Temporal layer (owner-deferred); the clause stays UNRESOLVED.' },
};

// ---- 3. Per-cell static residuals ------------------------------------------------------------------------------------------------------
// resolvedBy: adopted keys that clear a blocker remaining-cells.json still lists. residual: open question ids that ALONE or TOGETHER
// still block the cell's best clause. residual [] = no open decision on the static reading (authoring, evaluator check, review remain).
const L10 = DK.L10, SISHA = DK.P2_SISHA, SHA = DK.P2_SHA, HAO = DK.P2_HAO, KONG = DK.P2_KONG, KIAN = DK.P2_KIAN, JI = DK.P2_JI,
    RC = DK.P2_RECIPROCAL, J604 = DK.P2_J2_604, SZ = DK.P2_XIANGSHENG_ZHI, D1 = DK.D1, DN = DK.DN_COMBINED, D8A = DK.D8A, D8R = DK.D8_REG;
const CELLS = {
    // BLOCKED_D3 (7)
    'menh:thai_duong': { resolvedBy: [L10, D1, DN, D8A], residual: [], best: 'M3 units (see m3Units)',
        note: 'D-3 is active (L-10). Several registered M3 units are blocker-covered; still need a V3 candidate, the R-PP1 co-live check, AI editorial review and an evaluator run. 化忌目疾 (J2:164) stays UNRESOLVED as a lexical HOST_CARRIER / MARKER_IN_HOST reading; 化權祿也兇 is guarded TU_HOA_TEMPORAL_READING_OPEN.' },
    'quan_loc:thai_duong': { resolvedBy: [L10], residual: [], best: 'J2:740 左右昌曲魁鉞同更君科祿權，定居一品之貴',
        caveat: 'Static reading treats the 科祿權 configuration as a sibling of the pair clauses, not a continuation of 太陽入廟. If it inherits 入廟, the cell needs Q-P2BR + Q-TD-DN-P2. Restrict to seats without the Thái Âm co-host (J2:746 陷地 adverse). 辛 Quyền / 壬 Khoa charts stay UNRESOLVED under L-10.' },
    'quan_loc:vu_khuc': { resolvedBy: [L10], residual: ['Q-P2BR'], best: 'J2:741-742',
        note: 'The end tail 陷宮及陀鈴劫忌功名無分 runs against every Vũ Khúc clause; its 忌 arm is now L-10, its 陷宮 arm needs palace brightness.' },
    'tat_ach:thai_duong': { resolvedBy: [L10], residual: ['Q-P2BR', 'Q-TD-DN-P2'], best: 'J2:667 太陽頭風',
        note: 'Adverse 陷宮亦主目疾欠光明 runs against the ungraded opening; Thái Dương outside Nô Bộc/Tài Bạch stays DN_GRADE_OPEN even after P2-BR. Health wording must stay a tendency.' },
    'phu_the:thai_am': { resolvedBy: [L10, HAO, KONG, SISHA], residual: ['Q-HAOJI'], best: 'J2:585 天機同美好宜少年 (Âm-Cơ pair, Dần/Thân)',
        note: 'Tail 加羊陀火鈴空劫耗忌 is the only remaining gate for the Thiên Cơ pair (Thiên Cơ entry J2:578 is ungraded). The Thái Dương pair also needs Q-P2BR + Q-TD-DN-P2 (co-host J2:579).' },
    'huynh_de:thien_dong': { resolvedBy: [L10, SHA, SISHA, KIAN, KONG], residual: ['Q-P2BR'], best: 'J2:558', note: 'Adverse 陷地，只二人 runs against every pair clause.' },
    'huynh_de:thai_am': { resolvedBy: [L10, KIAN, SISHA, KONG], residual: [], best: 'J2:561 科權同四五人',
        caveat: 'Solo seats only (Mão/Dậu/Thìn/Tuất/Tỵ/Hợi): co-host entries J2:554, 556, 558 carry grade-keyed adverse clauses. The Thái Âm entry itself has no 陷 clause. Counts are shown as stated, never averaged.' },
    // BLOCKED_H5 (2)
    'tu_tuc:thai_duong': { resolvedBy: [J604], residual: ['Q-P2BR', 'Q-TD-DN-P2'], best: 'J2:608', note: 'H5 (J2:604) is active as P2-J2-604; adverse 陷地有三子不成蓋 remains grade-keyed.' },
    'tu_tuc:thai_am': { resolvedBy: [J604], residual: ['Q-P2BR'], best: 'J2:614 太陰女三男二先女後男', note: 'Adverse 陷地減半 / 陷宮有克 (J2:614-615). Solo seats need only P2-BR; the Dương pair also Q-TD-DN-P2.' },
    // BLOCKED_OTHER_DOMAIN (21)
    'menh:that_sat': { resolvedBy: [D1, D8A, D8R], residual: ['Q-KONG-349', 'Q-RPP1'], best: 'M3 units (see m3Units)', note: 'Blocker-covered units exist; the adjacent 落空亡 contrary clause and R-PP1 block them.' },
    'phu_mau:thai_duong': { resolvedBy: [RC, SISHA, KONG], residual: ['Q-P2BR', 'Q-TD-DN-P2'], best: 'J2:822-823', note: 'P-D notice (OD-H5-SCOPE-01) applies; RC-B shows 823/833 together.' },
    'phu_mau:tham_lang': { resolvedBy: [SHA], residual: ['Q-P2BR'], best: 'J2:829 紫微同無殺加雙全' },
    'phu_mau:thien_co': { resolvedBy: [SHA, SISHA, KONG], residual: ['Q-P2BR'], best: 'J2:820-821' },
    'phu_mau:thien_luong': { resolvedBy: [SISHA, KONG, RC], residual: ['Q-P2BR', 'Q-J2-833'], best: 'J2:832-833' },
    'phuc_duc:that_sat': { resolvedBy: [], residual: ['Q-P2BR', 'Q-SOLO-P2'], best: 'J2:803-804', note: '女人單居 is a sex-keyed adverse (morality) reading; it may not be dropped (OD-INTERP-02).' },
    'dien_trach:thai_duong': { resolvedBy: [JI, KONG], residual: ['Q-P2BR', 'Q-TD-DN-P2'], best: 'J2:768' },
    'no_boc:liem_trinh': { resolvedBy: [], residual: ['Q-P2BR'], best: 'J2:718 貪狼同欠力 / 七殺同背主', note: '天同同多奴多婢 is not a possible pair (ESCALATION E-2); it is disclosed, not encoded.' },
    'thien_di:liem_trinh': { resolvedBy: [KIAN], residual: ['Q-XIONG'], best: 'J2:693', note: 'Mortality-grade tail 三方有兇殺死於外道: 三方 is a named zone (KIAN), 兇殺 is undefined. Never a certain prediction.' },
    'thien_di:tham_lang': { resolvedBy: [SISHA, HAO, KONG], residual: ['Q-SOLO-P2', 'Q-XIONG', 'Q-LIUNIAN'], best: 'J2:696' },
    'tat_ach:vu_khuc': { resolvedBy: [SISHA], residual: ['Q-P2BR'], best: 'J2:668' },
    'tat_ach:thien_dong': { resolvedBy: [L10, SISHA], residual: [], best: 'J2:669 巨門同心氣疾 with J2:674 (Đồng-Cự pair, Sửu/Mùi)',
        caveat: 'The Đồng-Cự pair is ungraded in both entries; exclusions are the 羊火 and 忌 arms (L-10; 庚 Kỵ charts UNRESOLVED). The Thái Âm pair needs Q-P2BR. The two entries name different ailments; both are shown, attributed, as tendencies.' },
    'tat_ach:liem_trinh': { resolvedBy: [RC], residual: ['Q-P2BR'], best: 'J2:670 七殺破軍天府同災少 (with RC-B for Liêm-Sát)', note: 'The Liêm-Phủ pair also needs J2:671 劫殺空亡 (KONG leaves it open); other units do not.' },
    'tai_bach:liem_trinh': { resolvedBy: [HAO, KONG], residual: ['Q-P2BR'], best: 'J2:641-642', note: '天空 at J2:642 carries the disclosed KONG alternative.' },
    'tai_bach:pha_quan': { resolvedBy: [KONG], residual: ['Q-P2BR'], best: 'J2:651-652' },
    'tu_tuc:thien_dong': { resolvedBy: [JI, J604], residual: ['Q-P2BR'], best: 'J2:610-611', note: '在午宮陷地減半 and 天同廟旺 are grade words; P2-BR reads them at the seat.' },
    'phu_the:thien_phu': { resolvedBy: [KIAN, SZ], residual: ['Q-SZ-EXT'], best: 'J2:584', note: 'Under SZ-A′ 相生 is decidable only at 寅, where 木 does not generate 土, so the opening never matches.' },
    'phu_the:thai_duong': { resolvedBy: [HAO, SISHA, KONG], residual: ['Q-P2BR', 'Q-TD-DN-P2'], best: 'J2:579-580',
        caveat: 'With 遇耗 now P2-HAO, the 與天梁同加左右 pair may become computable if 早娶克 is read as an unconditional caution rather than a grade-keyed exclusion; not verified.' },
    'phu_the:vu_khuc': { resolvedBy: [JI], residual: ['Q-XIONG'], best: 'J2:581 貪狼同招遲無刑', note: '兇娶因妻去產: bare 兇 is undefined and the adverse arm cannot be proven absent.' },
    'huynh_de:thai_duong': { resolvedBy: [SHA, SISHA, KONG], residual: ['Q-P2BR', 'Q-TD-DN-P2'], best: 'J2:556' },
    'huynh_de:vu_khuc': { resolvedBy: [SHA, RC], residual: ['Q-P2BR'], best: 'J2:557, 564' },
};

// ---- 4. Inputs: matrix classes and the dated remaining-cells blockers --------------------------------------------------------------
const MATRIX = 'docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md';
const lines = readText(MATRIX).split(/\r?\n/);
const head = lines.findIndex((l) => l.startsWith('| Palace \\ Star |') && lines[lines.indexOf(l) + 2]?.includes('REL'));
const stars = lines[head].split('|').slice(2, -1).map((s) => s.trim());
const matrixClass = {};
for (let i = head + 2; lines[i]?.startsWith('| '); i++) {
    const cols = lines[i].split('|').slice(1, -1).map((s) => s.trim());
    cols.slice(1).forEach((c, j) => { matrixClass[`${cols[0]}:${stars[j]}`] = c; });
}
const remaining = readJson('docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json');
const problems = [];
const want = Object.keys(matrixClass).filter((k) => ['BD3', 'BH5', 'BOD'].includes(matrixClass[k])).sort();
const counts = { BD3: 0, BH5: 0, BOD: 0 };
want.forEach((k) => { counts[matrixClass[k]] += 1; });
if (counts.BD3 !== 7 || counts.BH5 !== 2 || counts.BOD !== 21) problems.push(`MATRIX_COUNTS_CHANGED ${JSON.stringify(counts)}`);
for (const k of want) if (!CELLS[k]) problems.push(`CELL_NOT_IN_TABLE ${k}`);
for (const k of Object.keys(CELLS)) if (!want.includes(k)) problems.push(`TABLE_CELL_NOT_IN_MATRIX ${k}`);
for (const [k, c] of Object.entries(CELLS)) {
    for (const key of c.resolvedBy) if (!ACTIVE.has(key)) problems.push(`RESOLVED_BY_NOT_ACTIVE ${k} ${key}`);
    for (const q of c.residual) if (!Q[q]) problems.push(`UNKNOWN_QUESTION ${k} ${q}`);
}

// ---- 5. Mệnh: registered M3 units under the active set (static blocker-string coverage, blockerGroups.js) ----------------------------
const disp = readJson('docs/engineering/release-preparation/remaining-menh-five/source-dispositions.json');
const m3 = (star) => disp.units.filter((u) => u.unitId.split(':')[2] === star).map((u) => {
    const c = unitBlockerCoverage(u.blockers, ACTIVE, { starId: star });
    const before = unitBlockerCoverage(u.blockers, new Set([...ACTIVE].filter((k) => k !== L10)), { starId: star });
    return { unitId: u.unitId, encodeStatus: u.encodeStatus, covered: c.covered, uncoveredGroups: c.uncovered, liftedByL10: c.covered && !before.covered };
});

// ---- 6. Output ------------------------------------------------------------------------------------------------------------------------
const cells = want.map((k) => {
    const c = CELLS[k];
    const rc = remaining.cells.find((x) => x.cell === k);
    const out = { cell: k, matrixClass: matrixClass[k], staleBlockers: (rc?.blockers ?? []).map((b) => `${b.type} J2:${b.j2Line}`),
        resolvedByActive: c.resolvedBy, residual: c.residual, staticClass: c.residual.length ? (c.residual.length === 1 ? 'SINGLE_DECISION' : 'MULTI_DECISION') : 'NO_OPEN_DECISION_STATIC',
        bestClause: c.best, ...(c.note ? { note: c.note } : {}), ...(c.caveat ? { caveat: c.caveat } : {}) };
    if (k.startsWith('menh:')) {
        const units = m3(k.split(':')[1]);
        out.m3Units = { total: units.length, coveredReady: units.filter((u) => u.covered && u.encodeStatus === 'READY_PENDING_DECISION').map((u) => u.unitId),
            liftedByL10: units.filter((u) => u.liftedByL10).map((u) => u.unitId) };
    }
    return out;
});
const groups = {};
for (const c of cells) { const g = c.residual.length ? c.residual.join(' + ') : 'NONE'; (groups[g] ??= []).push(c.cell); }
const ranking = Object.entries(groups).map(([decision, cs]) => ({ decision, cells: cs.length, cellIds: cs }))
    .sort((a, b) => (a.decision === 'NONE') - (b.decision === 'NONE') || b.cells - a.cells || a.decision.localeCompare(b.decision));
// Cumulative unlock if a single question were decided (cells whose residual becomes empty given that question alone).
const singleUnlock = Object.keys(Q).map((q) => ({ question: q, cellsUnblockedAlone: cells.filter((c) => c.residual.length === 1 && c.residual[0] === q).length,
    cellsTouched: cells.filter((c) => c.residual.includes(q)).length })).sort((a, b) => b.cellsUnblockedAlone - a.cellsUnblockedAlone || b.cellsTouched - a.cellsTouched);

const out = {
    schema: 'b3.chinhtinh-domain-blocker-inventory/1',
    status: 'RESEARCH_ONLY_NOT_ADOPTED',
    disclaimer: 'Static AI-authored reading; no unit compiled or evaluated; no decision adopted, nothing released.',
    inputs: { matrix: { path: MATRIX, sha256: lfSha(MATRIX) }, remainingCells: { path: 'docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json',
        recomputedAgainst: remaining.recomputedAgainst }, records },
    activeDecisions: [...ACTIVE].sort(), notActiveKnown: NOT_ACTIVE_KNOWN,
    matrixCounts: counts, questions: Q, cells,
    summary: { NO_OPEN_DECISION_STATIC: cells.filter((c) => !c.residual.length).length, SINGLE_DECISION: cells.filter((c) => c.residual.length === 1).length,
        MULTI_DECISION: cells.filter((c) => c.residual.length > 1).length },
    ranking, singleUnlock, problems,
};
const text = `${JSON.stringify(out, null, 2)}\n`;
const target = path.join(HERE, 'inventory.generated.json');
if (process.argv.includes('--check')) {
    const cur = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
    if (cur !== text || problems.length) { console.error(problems.length ? problems.join('\n') : 'inventory.generated.json is stale'); process.exit(1); }
    console.log('inventory.generated.json up to date');
} else {
    fs.writeFileSync(target, text);
    console.log(JSON.stringify({ counts, summary: out.summary, problems, ranking: ranking.map((r) => `${r.cells} ${r.decision}`) }, null, 1));
}
