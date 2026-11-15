#!/usr/bin/env node
// Research CI validator for the batch-BR1 packets. It checks recorded data only; it does not cast charts. It checks:
//  - exact regeneration of the five packets from units.src.mjs, witness-inputs.json and the pinned J2 text;
//  - packet scope: one function palace each, RESEARCH_ONLY, no release authority;
//  - the decision gate: every unit READY_PENDING_DECISION with the exact sorted, closed, reachable blockers, always including
//    MDC-P2BR/1#P2-BR; MDC-P2BR/1#P2-BR-DN only on Thái Dương units in Nô Bộc / Tài Bạch;
//  - the brightness leaves (allowed here, gated by MDC-P2BR/1): condition side only, host star at its own function palace, never Mệnh,
//    Wave 1 letters M / V / H only;
//  - never RESOLVED while MDC-P2BR/1 is unadopted: no adoption or AI-delegated record for it exists, and every witness is UNRESOLVED both
//    today and on the registered path wherever the brightness leaf decides the result;
//  - no 忌 / 耗 / Hóa operand;
//  - the exclusion layout: entry tail (EXCLUDE or withheld), every malefic only in the opposite palace UNRESOLVED, the CO-1 arm lines;
//  - witness role coverage, the simulated-contract result equal to the role expectation, and the registeredToday rule.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, closeBlockers, REACHABLE } from './build-units.mjs';
import { UNITS, PALACES } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const BR = 'MDC-P2BR/1#P2-BR', DN = 'MDC-P2BR/1#P2-BR-DN';
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const problems = [];
// MDC-P2BR/1 must still be unadopted for the "never RESOLVED" expectations recorded here; an adoption needs a re-derivation, not a pass.
const ADOPTION = ['docs/planning/adoption/P2-BR.adoption.json', 'docs/planning/adoption/P2-BR.ai-delegated.json', 'docs/planning/adoption/v2/P2-BR.adoption.v2.json', 'docs/planning/adoption/v2/P2-BR.ai-delegated.v2.json', 'docs/planning/adoption/v2/P2-BR.ai-delegated.json'];
const adopted = ADOPTION.filter(p => existsSync(ROOT + p));
if (adopted.length) problems.push(`MDC-P2BR/1 record present (${adopted.join(', ')}): re-derive registeredToday / intrinsicToday before treating these witnesses as current`);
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
            if (!src || u.palace !== palace || u.starId !== src.host || u.cohostStarId !== null) { problems.push(`${u.unitId}: palace / host scope`); continue; }
            // decision gate
            const keys = closeBlockers(src.keys);
            if (u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: status ${u.encodeStatus} (must stay READY_PENDING_DECISION)`);
            if (JSON.stringify(u.blockers) !== JSON.stringify(keys) || u.blockers.some(k => !REACHABLE.includes(k)) || !u.blockers.includes(BR)) problems.push(`${u.unitId}: blockers`);
            const dnUnit = u.starId === 'thai_duong';
            if (u.blockers.includes(DN) !== dnUnit || (dnUnit && !['no_boc', 'tai_bach'].includes(u.palace))) problems.push(`${u.unitId}: P2-BR-DN only for Thái Dương at Nô Bộc / Tài Bạch`);
            // brightness leaves
            const cond = nodes(u.condition), excl = nodes(u.exclusion), all = nodes([u.condition, u.exclusion, u.alternatives]);
            const leaves = cond.filter(n => n.op === 'brightness');
            if (!leaves.length) problems.push(`${u.unitId}: no brightness leaf (P2-BR listed but unused)`);
            if (excl.some(n => n.op === 'brightness')) problems.push(`${u.unitId}: brightness leaf in the exclusion`);
            for (const l of all.filter(n => n.op === 'brightness')) {
                if (l.target !== u.palace || l.star !== u.starId || l.target === 'menh') problems.push(`${u.unitId}: brightness leaf must grade the host at its own function palace`);
                if (!Array.isArray(l.grades) || !l.grades.length || l.grades.some(g => !['M', 'V', 'H'].includes(g)) || new Set(l.grades).size !== l.grades.length) problems.push(`${u.unitId}: brightness grades ${JSON.stringify(l.grades)}`);
                if (!dnUnit && l.grades.length !== 1) problems.push(`${u.unitId}: a non-DN leaf keeps one Wave 1 letter`);
                if (JSON.stringify(l.grades) !== JSON.stringify(src.dn ? src.grades : [l.grades[0]]) && !src.grades.includes(l.grades[0])) problems.push(`${u.unitId}: grades differ from the source plan`);
            }
            if (all.some(n => n.op === 'tu_hoa' || ['hoa_ky', 'hoa_loc', 'hoa_quyen', 'hoa_khoa', 'dai_hao', 'tieu_hao'].includes(n.starId))) problems.push(`${u.unitId}: undecided 忌 / 耗 / Hóa operand`);
            // seat: solo gate
            if (!cond.some(n => n.op === 'host_stars' && n.mode === 'exact' && JSON.stringify(n.stars) === JSON.stringify([u.starId]))) problems.push(`${u.unitId}: solo gate`);
            // exclusion layout
            const [tail, opp, co1] = u.exclusion.items ?? [];
            if (u.exclusion.op !== 'or' || u.exclusion.items.length !== 3) problems.push(`${u.unitId}: exclusion layout`);
            else {
                if (JSON.stringify(opp).split('"opposite"').length !== 7 || !JSON.stringify(opp).includes('"unresolved"')) problems.push(`${u.unitId}: every malefic only in the opposite palace must stay UNRESOLVED`);
                const tailStars = nodes(tail).filter(n => n.op === 'star_present').map(n => n.starId);
                if (JSON.stringify(tailStars) !== JSON.stringify(src.tail.stars)) problems.push(`${u.unitId}: tail stars`);
                const withheld = tail.op === 'and' && tail.items.at(-1)?.op === 'unresolved';
                if (src.tail.mode === 'EXCLUDE' ? tail.op !== 'or' : !withheld) problems.push(`${u.unitId}: tail mode ${src.tail.mode}`);
                if (u.valence === 'UNFAVOURABLE' && src.tail.mode === 'EXCLUDE') problems.push(`${u.unitId}: an intensifying tail of an adverse clause must withhold, never exclude`);
                if (co1.op !== 'and' || co1.items.at(-1)?.op !== 'unresolved') problems.push(`${u.unitId}: CO-1 arm must be UNRESOLVED`);
            }
            if (!SAT6.every(s => JSON.stringify(u.exclusion).includes(`"${s}"`))) problems.push(`${u.unitId}: a malefic is missing from the exclusion`);
            if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify(PALACES[palace].co1Lines)) problems.push(`${u.unitId}: CO-1 arm lines`);
            if (!u.alternatives.every(a => a.convention === 'SCOPE-1' ? a.path === '$' && JSON.stringify(a.condition).includes('"brightness"') : u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
            // witnesses
            for (const [role, [, expected]] of Object.entries(src.roles)) {
                const w = u.witnesses.find(x => x.role === role), c = wi.cases.find(x => x.id === `${u.unitId}#${role}`);
                if (!w || !c) { problems.push(`${u.unitId}: missing ${role} witness`); continue; }
                if (w.expected !== expected || c.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
                if (c.expectedUnderSimulatedContract !== expected || w.expectedUnderSimulatedContract !== expected) problems.push(`${u.unitId}: ${role} simulated ${c.expectedUnderSimulatedContract}`);
                if (w.registeredToday !== 'UNRESOLVED' || c.registeredToday !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} registeredToday must be UNRESOLVED while MDC-P2BR/1 is unadopted`);
                // never RESOLVED by brightness today: on a solo host seat the default path never gives APPLIES or DOES_NOT_APPLY (only UNRESOLVED, or
                // EXCLUDED where an in-palace presence arm decides independently of brightness)
                if (!['listed_cohost', 'wrong_host'].includes(role) && !['UNRESOLVED', 'EXCLUDED'].includes(c.intrinsicToday)) problems.push(`${u.unitId}: ${role} intrinsicToday ${c.intrinsicToday} (brightness must not decide while unadopted)`);
                if (['positive', 'grade_unresolved', 'opposite_only'].includes(role) && c.intrinsicToday !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} intrinsicToday ${c.intrinsicToday}`);
                if (![1, -1].includes(c.input.gender) || !Number.isInteger(c.hourBranch)) problems.push(`${u.unitId}: ${role} input`);
                if (dnUnit && role === 'positive' && ![1, 7].includes(c.hourBranch)) problems.push(`${u.unitId}: a Thái Dương positive needs a 子 or 午 hour`);
            }
            if (u.witnesses.find(w => w.role === 'positive')?.expected !== 'APPLIES') problems.push(`${u.unitId}: positive witness must be APPLIES`);
            if (!u.witnesses.some(w => w.expected === 'DOES_NOT_APPLY') || !u.witnesses.some(w => w.expected === 'UNRESOLVED')) problems.push(`${u.unitId}: witness classes`);
        }
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-br1-units: OK');
