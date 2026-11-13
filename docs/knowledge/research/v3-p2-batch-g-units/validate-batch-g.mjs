#!/usr/bin/env node
// Research CI validator for the batch-G packets: exact regeneration of the two packets from units.src.mjs + witness-inputs.json and the
// pinned J2 text, packet scope (one function palace each, RESEARCH_ONLY, no release authority), the decision gate (READY_PENDING_DECISION
// with the exact sorted, closed, reachable blockers; presence-only units READY with none), no brightness leaf, no 忌 / 化 operand, every
// adverse tail and opposite-palace arm kept, the CO-1 arm (supporting stars and the four own-entry malefics), the mid-entry absence arm
// (耗 only under P2-HAO, 空 only under P2-KONG), the EX-1 PAIR_LEVEL alternative (unchanged when a tail directly follows the clause, tail
// arm removed otherwise), witness role coverage (both seats positive), intrinsic expectations and the registeredToday rule.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, closeBlockers, REACHABLE } from './build-units.mjs';
import { UNITS, PALACES, OWN4, K } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const problems = [];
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
            const keys = closeBlockers(src.keys);
            if (keys.length ? u.encodeStatus !== 'READY_PENDING_DECISION' : u.encodeStatus !== 'READY') problems.push(`${u.unitId}: status ${u.encodeStatus}`);
            if (!same(u.blockers, keys) || u.blockers.some(k => !REACHABLE.includes(k))) problems.push(`${u.unitId}: blockers`);
            if (palace === 'tu_tuc' && !u.blockers.includes(K.J604)) problems.push(`${u.unitId}: every Tử Tức unit cites P2-J2-604`);
            const all = nodes([u.condition, u.exclusion, u.alternatives]);
            if (all.some(n => n.op === 'brightness')) problems.push(`${u.unitId}: brightness leaf`);
            if (all.some(n => ['hoa_ky', 'hoa_loc', 'hoa_quyen', 'hoa_khoa'].includes(n.starId))) problems.push(`${u.unitId}: undecided 忌 / 化 operand`);
            if (all.some(n => ['dai_hao', 'tieu_hao'].includes(n.starId)) && !u.blockers.includes(K.HAO)) problems.push(`${u.unitId}: 耗 operand without P2-HAO`);
            if (src.absence && !u.blockers.includes(K.KONG)) problems.push(`${u.unitId}: bare 空 operand without P2-KONG`);
            const [tail, opp, co1, absence] = u.exclusion.items;
            if (u.exclusion.op !== 'or' || u.exclusion.items.length !== (src.absence ? 4 : 3)) problems.push(`${u.unitId}: exclusion layout`);
            if (JSON.stringify(opp).split('"opposite"').length !== 7) problems.push(`${u.unitId}: every malefic only in the opposite palace must stay UNRESOLVED`);
            if (!same(tail.items.map(n => n.starId), src.tailIn)) problems.push(`${u.unitId}: tail stars`);
            if (!same(co1.items[0].items.map(n => n.starId), [...PALACES[palace].support, ...OWN4]) || co1.items[1].op !== 'unresolved') problems.push(`${u.unitId}: CO-1 arm`);
            if (src.absence && (!same(absence.items[0].items.map(n => n.starId), src.absence.stars) || absence.items[1].op !== 'unresolved')) problems.push(`${u.unitId}: absence arm`);
            if (!SAT6.every(s => JSON.stringify(u.exclusion).includes(`"${s}"`))) problems.push(`${u.unitId}: a malefic is missing from the exclusion`);
            if (!same(u.exclusionArms[2].lines.map(l => l.line), PALACES[palace].co1Lines)) problems.push(`${u.unitId}: CO-1 arm lines`);
            if (!JSON.stringify(u.condition).includes('"same_palace"') || u.cohostStarId !== src.cohost) problems.push(`${u.unitId}: seat`);
            if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
            const ex1 = u.alternatives.find(a => a.convention === 'EX-1' && a.path === '$.items[0]');
            if (!ex1 || !same(ex1.exclusion, src.adjacent ? u.exclusion : { op: 'or', items: u.exclusion.items.slice(1) })) problems.push(`${u.unitId}: EX-1 PAIR_LEVEL alternative must keep an adjacent tail`);
            if (src.absence) { const alt = u.alternatives.find(a => a.convention === 'EX-1' && a.path === '$.items[3]');
                if (!alt || !same(alt.exclusion, { op: 'or', items: u.exclusion.items.slice(0, 3) })) problems.push(`${u.unitId}: absence alternative`); }
            for (const [role, [, expected]] of Object.entries(src.roles)) {
                const w = u.witnesses.find(x => x.role === role), c = wi.cases.find(x => x.id === `${u.unitId}#${role}`);
                if (!w || !c) { problems.push(`${u.unitId}: missing ${role} witness`); continue; }
                if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
                const today = u.encodeStatus === 'READY_PENDING_DECISION' ? 'UNRESOLVED' : expected;
                if (w.registeredToday !== today || c.registeredToday !== today) problems.push(`${u.unitId}: ${role} registeredToday ${w.registeredToday}`);
                if (![1, -1].includes(c.input.gender)) problems.push(`${u.unitId}: ${role} gender`);
            }
            for (const [role, b] of [['positive', src.branches[0]], ['positive_second_seat', src.branches[1]]]) {
                const w = u.witnesses.find(x => x.role === role);
                if (w?.expected !== 'APPLIES' || w.facts.branchId !== b) problems.push(`${u.unitId}: ${role} must be APPLIES at branch ${b}`);
            }
            if (!u.witnesses.some(w => w.expected === 'EXCLUDED') || !u.witnesses.some(w => w.expected === 'DOES_NOT_APPLY') || !u.witnesses.some(w => w.expected === 'UNRESOLVED')) problems.push(`${u.unitId}: witness classes`);
        }
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-g-units: OK');
