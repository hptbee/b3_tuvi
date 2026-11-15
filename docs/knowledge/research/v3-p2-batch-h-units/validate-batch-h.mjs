#!/usr/bin/env node
// Research CI validator for the batch-H packets: exact regeneration of the two packets from units.src.mjs + witness-inputs.json and the
// pinned J2 text, packet scope (one function palace each, RESEARCH_ONLY, no release authority), the decision gate (READY_PENDING_DECISION
// with the exact sorted, closed, reachable blockers), no brightness leaf, no 忌 / 化 / 耗 operand, every adverse tail and opposite-palace arm
// kept, the CO-1 arm (supporting stars and the four own-entry malefics), the R-GRADE branch arm (only where a unit declares one), the EX-1
// PAIR_LEVEL alternative (unchanged when a tail directly follows the clause, tail arm removed otherwise), new ids distinct from the frozen
// REF001 units of the same clauses, witness role coverage (every ungated seat positive) and the registeredToday rule.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, closeBlockers, REACHABLE } from './build-units.mjs';
import { UNITS, PALACES, OWN4, K } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const problems = [];
const specs = JSON.parse(readFileSync(here('../v3-p2-ref001-star-specs/star-specs.json'), 'utf8')).units;
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    const wi = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    for (const [file, packet] of Object.entries(built)) {
        if (readFileSync(here(file), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(packet, null, 2) + '\n') problems.push(`${file} is stale`);
        if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE' || packet.method !== 'NONE') problems.push(`${file}: must be RESEARCH_ONLY with no release authority`);
        const palace = Object.keys(PALACES).find(p => PALACES[p].file === file);
        for (const u of packet.units) {
            const src = UNITS.find(x => x.id === u.unitId);
            if (u.palace !== palace || !src) { problems.push(`${u.unitId}: palace scope`); continue; }
            if (specs.some(s => s.unitId === u.unitId)) problems.push(`${u.unitId}: id collides with a frozen REF001 unit`);
            const ref = specs.filter(s => s.locator.line === u.locator.line && s.clause === u.clause);
            if (ref.length !== 1 || ref[0].starId !== u.starId || ref[0].palace !== u.palace || !src.notes.includes(ref[0].unitId)) problems.push(`${u.unitId}: must name the one frozen REF001 unit of the same clause`);
            const keys = closeBlockers(src.keys);
            if (!keys.length || u.encodeStatus !== 'READY_PENDING_DECISION' || !same(u.blockers, keys) || u.blockers.some(k => !REACHABLE.includes(k))) problems.push(`${u.unitId}: status / blockers`);
            if (palace === 'tu_tuc' && !u.blockers.includes(K.J604)) problems.push(`${u.unitId}: every Tử Tức unit cites P2-J2-604`);
            const all = nodes([u.condition, u.exclusion, u.alternatives]);
            if (all.some(n => n.op === 'brightness')) problems.push(`${u.unitId}: brightness leaf`);
            if (all.some(n => ['hoa_ky', 'hoa_loc', 'hoa_quyen', 'hoa_khoa', 'dai_hao', 'tieu_hao'].includes(n.starId))) problems.push(`${u.unitId}: undecided 忌 / 化 / 耗 operand`);
            const [tail, opp, co1, grade] = u.exclusion.items;
            if (u.exclusion.op !== 'or' || u.exclusion.items.length !== (src.grade ? 4 : 3)) problems.push(`${u.unitId}: exclusion layout`);
            if (JSON.stringify(opp).split('"opposite"').length !== 7) problems.push(`${u.unitId}: every malefic only in the opposite palace must stay UNRESOLVED`);
            if (!same(tail.items.map(n => n.starId), src.tailIn)) problems.push(`${u.unitId}: tail stars`);
            if (!same(co1.items[0].items.map(n => n.starId), [...PALACES[palace].support, ...OWN4]) || co1.items[1].op !== 'unresolved') problems.push(`${u.unitId}: CO-1 arm`);
            if (src.grade && (grade.items[0].starId !== src.grade.star || !same(grade.items[1].branchIds, src.grade.branches) || grade.items[2].op !== 'unresolved')) problems.push(`${u.unitId}: R-GRADE arm`);
            if (!SAT6.every(s => JSON.stringify(u.exclusion).includes(`"${s}"`))) problems.push(`${u.unitId}: a malefic is missing from the exclusion`);
            if (!same(u.exclusionArms[2].lines.map(l => l.line), PALACES[palace].co1Lines)) problems.push(`${u.unitId}: CO-1 arm lines`);
            if (!JSON.stringify(u.condition).includes('"same_palace"') || u.cohostStarId !== src.cohost) problems.push(`${u.unitId}: seat`);
            if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
            const ex1 = u.alternatives.find(a => a.convention === 'EX-1' && a.path === '$.items[0]');
            if (!ex1 || !same(ex1.exclusion, src.adjacent ? u.exclusion : { op: 'or', items: u.exclusion.items.slice(1) })) problems.push(`${u.unitId}: EX-1 PAIR_LEVEL alternative must keep an adjacent tail`);
            for (const [role, [, expected]] of Object.entries(src.roles)) {
                const w = u.witnesses.find(x => x.role === role), c = wi.cases.find(x => x.id === `${u.unitId}#${role}`);
                if (!w || !c) { problems.push(`${u.unitId}: missing ${role} witness`); continue; }
                if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
                if (w.registeredToday !== 'UNRESOLVED' || c.registeredToday !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} registeredToday ${w.registeredToday}`);
                if (![1, -1].includes(c.input.gender)) problems.push(`${u.unitId}: ${role} gender`);
            }
            const open = src.branches.filter(b => !(src.grade?.branches ?? []).includes(b));
            for (const [role, b] of [['positive', open[0]], ...(open[1] ? [['positive_second_seat', open[1]]] : [])]) {
                const w = u.witnesses.find(x => x.role === role);
                if (w?.expected !== 'APPLIES' || w.facts.branchId !== b) problems.push(`${u.unitId}: ${role} must be APPLIES at branch ${b}`);
            }
            if (src.grade) { const w = u.witnesses.find(x => x.role === 'grade_seat');
                if (w?.expected !== 'UNRESOLVED' || !src.grade.branches.includes(w.facts.branchId)) problems.push(`${u.unitId}: grade_seat must be UNRESOLVED at a gated branch`); }
            if (!u.witnesses.some(w => w.expected === 'EXCLUDED') || !u.witnesses.some(w => w.expected === 'DOES_NOT_APPLY') || !u.witnesses.some(w => w.expected === 'UNRESOLVED')) problems.push(`${u.unitId}: witness classes`);
        }
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-h-units: OK');
