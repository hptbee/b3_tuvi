#!/usr/bin/env node
// Research CI validator for the batch-E packets: exact regeneration of the four packets from units.src.mjs + witness-inputs.json and the
// pinned J2 text, packet scope (one function palace each, RESEARCH_ONLY, no release authority), the decision gate (READY_PENDING_DECISION
// with the exact sorted, closed, reachable blockers; presence-only units READY with none), no brightness leaf, every adverse tail and
// opposite-palace arm kept, the CO-1 arm lines, witness role coverage, intrinsic expectations and the registeredToday rule.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, closeBlockers, REACHABLE } from './build-units.mjs';
import { UNITS, PALACES } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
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
            if (u.palace !== palace || !src) problems.push(`${u.unitId}: palace scope`);
            const keys = closeBlockers(src.keys);
            if (keys.length ? u.encodeStatus !== 'READY_PENDING_DECISION' : u.encodeStatus !== 'READY') problems.push(`${u.unitId}: status ${u.encodeStatus}`);
            if (JSON.stringify(u.blockers) !== JSON.stringify(keys) || u.blockers.some(k => !REACHABLE.includes(k))) problems.push(`${u.unitId}: blockers`);
            const all = nodes([u.condition, u.exclusion, u.alternatives]);
            if (all.some(n => n.op === 'brightness')) problems.push(`${u.unitId}: brightness leaf`);
            if (all.some(n => ['hoa_ky', 'dai_hao', 'tieu_hao'].includes(n.starId))) problems.push(`${u.unitId}: undecided 忌 / 耗 operand`);
            const opp = u.exclusion.items[1], tail = u.exclusion.items[0];
            if (u.exclusion.op !== 'or' || u.exclusion.items.length !== 3) problems.push(`${u.unitId}: exclusion layout`);
            if (JSON.stringify(opp).split('"opposite"').length !== 7) problems.push(`${u.unitId}: every malefic only in the opposite palace must stay UNRESOLVED`);
            if (JSON.stringify(tail.items.map(n => n.starId)) !== JSON.stringify(src.tailIn)) problems.push(`${u.unitId}: tail stars`);
            if (!SAT6.every(s => JSON.stringify(u.exclusion).includes(`"${s}"`))) problems.push(`${u.unitId}: a malefic is missing from the exclusion`);
            if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify(PALACES[palace].co1Lines)) problems.push(`${u.unitId}: CO-1 arm lines`);
            if (src.cohost === null ? !u.conventions.some(c => c.id === 'SCOPE-1' && c.path === '$') : !JSON.stringify(u.condition).includes('"same_palace"')) problems.push(`${u.unitId}: seat`);
            if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
            for (const [role, [, expected]] of Object.entries(src.roles)) {
                const w = u.witnesses.find(x => x.role === role), c = wi.cases.find(x => x.id === `${u.unitId}#${role}`);
                if (!w || !c) { problems.push(`${u.unitId}: missing ${role} witness`); continue; }
                if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
                const today = u.encodeStatus === 'READY_PENDING_DECISION' ? 'UNRESOLVED' : expected;
                if (w.registeredToday !== today || c.registeredToday !== today) problems.push(`${u.unitId}: ${role} registeredToday ${w.registeredToday}`);
                if (![1, -1].includes(c.input.gender)) problems.push(`${u.unitId}: ${role} gender`);
            }
            if (u.witnesses.find(w => w.role === 'positive')?.expected !== 'APPLIES') problems.push(`${u.unitId}: positive witness must be APPLIES`);
            if (!u.witnesses.some(w => w.expected === 'EXCLUDED') || !u.witnesses.some(w => w.expected === 'DOES_NOT_APPLY') || !u.witnesses.some(w => w.expected === 'UNRESOLVED')) problems.push(`${u.unitId}: witness classes`);
        }
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-e-units: OK');
