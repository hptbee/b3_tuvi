#!/usr/bin/env node
// Research CI validator for the batch-G3 r2 SUCCESSOR packets (MDC-P2BR/1-gated solo clauses; the frozen original
// ../v3-p2-batch-g3-br-units is untouched). Checks, in addition to the original validator's checks:
//  - every convention reference (node conventions / withinConventions, alternatives, the first token of every notComputable entry) is a
//    registered convention id of the P1 / P2 registries the compiler checks (p2Encoding UNKNOWN_CONVENTION, p2ExecutionPlan);
//  - the packet split: a CLEAN packet's cells carry no cell dispute outside p2Palaces publishedDisputeIds; a DISPUTED packet declares
//    exactly its unpublished disputes;
//  - semantics identical to the frozen original (clause, locator, trees, alternatives, nodes, blockers, witnesses).
// Original checks:
//  - exact regeneration of the five packets from units.src.mjs + witness-inputs.json and the pinned J2 text; packet scope
//    (one function palace each, RESEARCH_ONLY, no release authority);
//  - the decision gate: every unit READY_PENDING_DECISION with the exact sorted, reachable blockers, MDC-P2BR/1#P2-BR always present,
//    never the Mệnh-scoped MDC-D1-D6/1#D1; p2Encoding.palacePendingDecisions accepts them;
//  - brightness leaves: present, host star and own function palace only (no supporting-star grade), and NEVER RESOLVED while MDC-P2BR/1
//    is unadopted: on every witness chart each brightness leaf is UNRESOLVED under the committed (unapproved) profiles in the palace scope,
//    and under the Mệnh-scoped default hook; every registeredToday is UNRESOLVED;
//  - fail-closed arms: the SOLO-DEF female arm, the J2:652 空劫 arm, the 羊陀火鈴 arm (Phúc Đức), the Thiên Không arm (Tài Bạch Thiên
//    Lương) and every opposite-palace arm end in an `unresolved` node and are witnessed UNRESOLVED;
//  - the simulated test-only approval constant appears only in tools/search-witnesses.mjs (never in a packet, cohort, adoption record,
//    profile, pin or loader path), and no committed output carries the simulated approval marker;
//  - witness role coverage and intrinsic expectations.
//   node docs/knowledge/research/v3-p2-batch-g3-br-units-r2/validate-batch-g3r2.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';
import { build, closeBlockers, REACHABLE } from './build-units.mjs';
import { UNITS, PALACES, PACKETS, K, TAMHOP_NOTE } from './units.src.mjs';
import { evaluate } from './tools/search-witnesses.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { createD1Hook } from '../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const DIR = here('./');
// Built by concatenation so that this validator itself never contains the identifier it polices.
export const SIM_CONST = ['SIMULATED', 'W2', 'APPROVAL', 'TEST', 'ONLY'].join('_');
export const SIM_MARKER = ['SIMULATED', 'ADOPTION', 'TEST', 'ONLY'].join('_');
export const SIM_HOME = 'docs/knowledge/research/v3-p2-batch-g3-br-units-r2/tools/search-witnesses.mjs';
// The frozen original carries its own copy of the tool (its validator polices it there).
export const SIM_HOME_ORIGINAL = 'docs/knowledge/research/v3-p2-batch-g3-br-units/tools/search-witnesses.mjs';
export const ORIGINAL_DIR = 'docs/knowledge/research/v3-p2-batch-g3-br-units/';
// MDC-P2BR/1 decision record paths (owner adoption or AI-delegated, v1 or v2 lane). While none exists the contract is unadopted.
export const P2BR_RECORD_PATHS = ['docs/planning/adoption/v2/P2-BR.adoption.v2.json', 'docs/planning/adoption/v2/P2-BR.ai-delegated.v2.json',
    'docs/planning/adoption/P2-BR.adoption.json', 'docs/planning/adoption/P2-BR.ai-delegated.json'];
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const endsUnresolved = n => n?.op === 'and' && n.items.at(-1)?.op === 'unresolved';
const walk = (d, out = []) => { if (!existsSync(d)) return out; for (const e of readdirSync(d)) { if (e === 'node_modules' || e === '.git') continue; const p = join(d, e); statSync(p).isDirectory() ? walk(p, out) : out.push(p); } return out; };
const rel = p => relative(ROOT, p).replaceAll('\\', '/');

const conventionIds = () => new Set(['docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json']
    .flatMap(p => JSON.parse(readFileSync(ROOT + p, 'utf8')).conventions.map(c => c.id)));
export function publishedDisputeIds() {
    const src = readFileSync(ROOT + 'backend/src/knowledge/semantics/interpretationV3/p2Palaces.js', 'utf8');
    const m = src.match(/const publishedDisputeIds=Object\.freeze\(\[([^\]]*)\]\)/);
    if (!m) throw Error('PUBLISHED_DISPUTE_LIST_NOT_FOUND');
    return new Set([...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]));
}
export function validate() {
    const problems = [];
    const known = conventionIds(), published = publishedDisputeIds();
    const relations = JSON.parse(readFileSync(ROOT + 'docs/knowledge/research/v3-domain-rulings-p1/relations.json', 'utf8'));
    const original = new Map(readdirSync(ROOT + ORIGINAL_DIR).filter(f => /units-g3\.json$/.test(f)).flatMap(f => JSON.parse(readFileSync(ROOT + ORIGINAL_DIR + f, 'utf8')).units).map(u => [u.unitId, u]));
    let built;
    try { built = build(); } catch (e) { return [`build failed: ${e.message}`]; }
    const wi = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    const unadopted = !P2BR_RECORD_PATHS.some(p => existsSync(ROOT + p));
    const menhHook = createD1Hook();
    if (Object.keys(built).length !== PACKETS.length) problems.push('packet count');
    if (JSON.stringify(PACKETS.flatMap(p => p.units).sort()) !== JSON.stringify(UNITS.map(u => u.id).sort())) problems.push('every unit must be in exactly one packet');
    for (const [file, packet] of Object.entries(built)) {
        if (readFileSync(here(file), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(packet, null, 2) + '\n') problems.push(`${file} is stale`);
        if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE' || packet.method !== 'NONE') problems.push(`${file}: must be RESEARCH_ONLY with no release authority`);
        const cfg = PACKETS.find(p => p.file === file), palace = cfg.palace;
        // ---- packet split against the published dispute closure (cell-based)
        const cells = new Set(packet.units.map(u => `${u.starId}:${u.palace}`));
        const unpublished = relations.cellDisputes.filter(d => d.cells.some(c => cells.has(c)) && !published.has(d.id)).map(d => d.id).sort();
        if (JSON.stringify(unpublished) !== JSON.stringify([...cfg.disputed].sort())) problems.push(`${file}: unpublished cell disputes ${unpublished.join(',') || 'none'} vs declared ${cfg.disputed.join(',') || 'none'}`);
        if (cfg.disputed.length && !packet.about.includes('DISPUTED split')) problems.push(`${file}: disputed packet must say so`);
        if (!cfg.disputed.length && !packet.about.includes('CLEAN split')) problems.push(`${file}: clean packet must say so`);
        for (const u of packet.units) {
            const src = UNITS.find(x => x.id === u.unitId);
            if (!src || u.palace !== palace || src.palace !== palace) { problems.push(`${u.unitId}: palace scope`); continue; }
            // ---- registered convention ids only
            const refs = [...u.nodes.flatMap(n => [...n.conventions, ...(n.withinConventions ?? [])]), ...u.conventions.map(c => c.id), ...u.alternatives.map(a => a.convention), ...u.notComputable.map(d => d.split(/[ /]/)[0])];
            for (const id of new Set(refs)) if (!known.has(id)) problems.push(`${u.unitId}: unregistered convention id ${id}`);
            // ---- semantics identical to the frozen original
            const o = original.get(u.unitId);
            if (!o) problems.push(`${u.unitId}: not in the frozen original`);
            else {
                // Whole-unit comparison. The ONLY permitted differences from the frozen original are the deterministic r2 text transforms
                // below (status wording in notes / arm rules / notComputable, the moved tam hợp disclosure, the HAO entry re-filed under
                // RU.UNDEFINED_SET) and the added cohostStarId: null (solo cohort anchor, absent in the original). Trees, alternatives,
                // nodes, blockers, locators and witnesses must be byte-identical.
                const txt = t => t.replaceAll('MDC-P2BR/1#P2-BR, not active', 'MDC-P2BR/1#P2-BR').replaceAll('MDC-P2BR/1, not active', 'MDC-P2BR/1')
                    .replaceAll('under MDC-P2BR/1#P2-BR; W2 profile approval Q1f not recorded;', 'under MDC-P2BR/1#P2-BR;');
                const expected = { ...o, cohostStarId: null, notes: txt(o.notes) + TAMHOP_NOTE,
                    notComputable: o.notComputable.filter(d => !d.startsWith('Tam hợp')).map(d => txt(d.replace('HAO_KHONGVONG_IDENTITY / EX-1 (J2:652', 'RU.UNDEFINED_SET (HAO_KHONGVONG_IDENTITY / EX-1, J2:652'))),
                    exclusionArms: o.exclusionArms.map(a => ({ ...a, rule: txt(a.rule) })) };
                if (Object.hasOwn(o, 'cohostStarId') || u.cohostStarId !== null || !Object.hasOwn(u, 'cohostStarId')) problems.push(`${u.unitId}: cohostStarId must be the added explicit null (solo unit)`);
                for (const k of new Set([...Object.keys(expected), ...Object.keys(u)])) if (JSON.stringify(expected[k]) !== JSON.stringify(u[k])) problems.push(`${u.unitId}: ${k} differs from the frozen original beyond the permitted r2 changes`);
                if (JSON.stringify(Object.keys(u).sort()) !== JSON.stringify(Object.keys(expected).sort())) problems.push(`${u.unitId}: field set differs from the frozen original + cohostStarId`);
            }
            // ---- decision gate
            const keys = closeBlockers(src.keys);
            if (u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: status ${u.encodeStatus}`);
            if (JSON.stringify(u.blockers) !== JSON.stringify(keys) || u.blockers.some(k => !REACHABLE.includes(k)) || !u.blockers.includes(K.BR)) problems.push(`${u.unitId}: blockers`);
            if (u.blockers.includes('MDC-D1-D6/1#D1')) problems.push(`${u.unitId}: Mệnh-scoped D-1 key in a palace unit`);
            try { if (JSON.stringify(palacePendingDecisions(u)) !== JSON.stringify(u.blockers)) problems.push(`${u.unitId}: palacePendingDecisions`); } catch (e) { problems.push(`${u.unitId}: palacePendingDecisions ${e.message}`); }
            // ---- brightness leaves: host star, own palace, J2 SCH.BRIGHTNESS only
            const all = nodes([u.condition, u.exclusion]);
            const bright = all.filter(n => n.op === 'brightness');
            if (!bright.length) problems.push(`${u.unitId}: no brightness leaf (P2-BR would be refused P2_DECISION_NOT_USED)`);
            if (bright.some(n => n.star !== u.starId || n.target !== palace)) problems.push(`${u.unitId}: brightness leaf must be the host star in its own function palace`);
            if (nodes(u.condition).some(n => n.op === 'brightness')) problems.push(`${u.unitId}: grade gate must sit in the exclusion (solo-cohort anchor)`);
            if (!u.conventions.some(c => c.id === 'SCH.BRIGHTNESS')) problems.push(`${u.unitId}: SCH.BRIGHTNESS convention`);
            if (all.some(n => ['hoa_ky', 'dai_hao', 'tieu_hao'].includes(n.starId))) problems.push(`${u.unitId}: undecided 忌 / 耗 operand`);
            // ---- exclusion layout and fail-closed arms
            const ex = u.exclusion;
            const expectLen = 4 + (src.kongArm ? 1 : 0) + (src.femaleArm ? 1 : 0);
            if (ex.op !== 'or' || ex.items.length !== expectLen) problems.push(`${u.unitId}: exclusion layout`);
            const [gate, tail, opp, co1] = ex.items;
            if (src.gate === 'POSITION') {
                if (gate.op !== 'or' || gate.items[0].op !== 'branch' || JSON.stringify(gate.items[0].branchIds) !== JSON.stringify(src.otherSeats) || gate.items[1].op !== 'brightness' || JSON.stringify(gate.items[1].grades) !== '["H"]') problems.push(`${u.unitId}: positional seat / 陷 gate`);
            } else if (gate.op !== 'brightness' || JSON.stringify(gate.grades) !== '["V","Đ","B","H"]') problems.push(`${u.unitId}: "not 廟" grade gate`);
            const tailStars = nodes(tail).filter(n => n.op === 'star_present').map(n => n.starId);
            if (JSON.stringify(tailStars) !== JSON.stringify(src.tailIn)) problems.push(`${u.unitId}: tail stars`);
            if (src.tailMode === 'UNRESOLVED' && !endsUnresolved(tail)) problems.push(`${u.unitId}: fail-closed tail arm must end UNRESOLVED`);
            if (u.unitId.startsWith('P2:pha_quan:tai_bach:') && (src.tailMode !== 'UNRESOLVED' || JSON.stringify(src.tailIn) !== '["dia_khong","dia_kiep","thien_khong"]')) problems.push(`${u.unitId}: J2:652 空劫 arm must stay fail-closed UNRESOLVED`);
            if (u.unitId === 'P2:that_sat:phuc_duc:1' && (src.tailMode !== 'UNRESOLVED' || JSON.stringify(src.tailIn) !== '["kinh_duong","da_la","hoa_tinh","linh_tinh"]')) problems.push(`${u.unitId}: 羊陀火鈴 arm must stay fail-closed UNRESOLVED`);
            if (!endsUnresolved(opp) || nodes(opp).filter(n => n.op === 'opposite').length !== src.tailIn.length) problems.push(`${u.unitId}: every tail star only in the opposite palace must stay UNRESOLVED`);
            if (!endsUnresolved(co1) || JSON.stringify(nodes(co1).filter(n => n.op === 'star_present').map(n => n.starId)) !== JSON.stringify(src.support)) problems.push(`${u.unitId}: CO-1 arm`);
            if (src.kongArm) { const a = ex.items[4]; if (!endsUnresolved(a) || a.items[0].starId !== 'thien_khong') problems.push(`${u.unitId}: Thiên Không arm must stay fail-closed UNRESOLVED`); }
            if (src.femaleArm) { const a = ex.items.at(-1); if (!endsUnresolved(a) || a.items[0].op !== 'native_sex' || a.items[0].sex !== 'female') problems.push(`${u.unitId}: SOLO-DEF female arm must stay fail-closed UNRESOLVED`); }
            if (u.unitId === 'P2:that_sat:phuc_duc:1' && !src.femaleArm) problems.push(`${u.unitId}: SOLO-DEF female arm missing`);
            if (!u.conventions.some(c => c.id === 'SCOPE-1' && c.path === '$')) problems.push(`${u.unitId}: solo seat`);
            if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
            if (JSON.stringify(u.exclusionArms[3].lines.map(l => l.line)) !== JSON.stringify(src.co1Lines ?? PALACES[palace].co1Lines)) problems.push(`${u.unitId}: CO-1 arm lines`);
            // ---- witnesses
            for (const [role, [, expected]] of Object.entries(src.roles)) {
                const w = u.witnesses.find(x => x.role === role), c = wi.cases.find(x => x.id === `${u.unitId}#${role}`);
                if (!w || !c) { problems.push(`${u.unitId}: missing ${role} witness`); continue; }
                if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
                if (w.registeredToday !== 'UNRESOLVED' || c.registeredToday !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} registeredToday must be UNRESOLVED`);
                if (![1, -1].includes(c.input.gender)) problems.push(`${u.unitId}: ${role} gender`);
                if (['female_chart', 'tail_unresolved', 'thien_khong', 'opposite_only'].includes(role) && expected !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} must be UNRESOLVED`);
                if (unadopted) {
                    // Never RESOLVED while MDC-P2BR/1 is unadopted: committed profiles in the palace scope, and the Mệnh-scoped default hook.
                    const today = evaluate(u, c.input, 'today');
                    if (today.leaves.some(l => l.status !== 'UNRESOLVED')) problems.push(`${u.unitId}: ${role} brightness leaf resolved without MDC-P2BR/1`);
                    const env = Object.freeze({ normalized: castLocalChart(c.input).normalizedChart, chartRef: { hourBranch: hourBranchIndex(c.input.hour) }, inputMissing: false });
                    for (const b of bright) { const r = menhHook(b, 'exclusion', '$', env); if (r?.status !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} Mệnh-scoped hook resolved a palace leaf`); }
                    if ((w.gradeLeaves ?? []).length !== today.leaves.length) problems.push(`${u.unitId}: ${role} grade leaves recorded`);
                }
            }
            if (u.witnesses.find(w => w.role === 'positive')?.expected !== 'APPLIES') problems.push(`${u.unitId}: positive witness must be APPLIES`);
            if (!u.witnesses.some(w => w.expected === 'EXCLUDED') || !u.witnesses.some(w => w.expected === 'DOES_NOT_APPLY') || !u.witnesses.some(w => w.expected === 'UNRESOLVED')) problems.push(`${u.unitId}: witness classes`);
        }
    }
    // ---- simulated test-only approval: confined to the witness tool
    const scan = [...walk(DIR), ...walk(ROOT + 'docs/engineering/release-preparation'), ...walk(ROOT + 'docs/planning/adoption'),
        ...walk(ROOT + 'backend/src'), ...walk(ROOT + 'backend/scripts'), ...walk(ROOT + 'backend/src/data/brightness-profiles')]
        .filter(p => /\.(mjs|js|json|md)$/.test(p));
    for (const p of [...new Set(scan)]) {
        const r = rel(p), text = readFileSync(p, 'utf8');
        if (r !== SIM_HOME && r !== SIM_HOME_ORIGINAL && text.includes(SIM_CONST)) problems.push(`${r}: the simulated test-only approval constant appears outside ${SIM_HOME}`);
        const ours = r.startsWith('docs/knowledge/research/v3-p2-batch-g3-br-units-r2/') || /^docs\/engineering\/release-preparation\/(g3-br-|[a-z-]+-g3-cohort\/)/.test(r);
        if (ours && r !== SIM_HOME && r !== SIM_HOME_ORIGINAL && text.includes(SIM_MARKER)) problems.push(`${r}: carries the simulated approval marker`);
    }
    if (!readFileSync(ROOT + SIM_HOME, 'utf8').includes(SIM_CONST)) problems.push(`${SIM_HOME}: simulated approval constant not found`);
    return problems;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const problems = validate();
    for (const p of problems) console.error(p);
    if (problems.length) process.exit(1);
    console.log('v3-p2-batch-g3-br-units-r2: OK');
}
