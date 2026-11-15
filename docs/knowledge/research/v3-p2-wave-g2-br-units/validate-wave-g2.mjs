#!/usr/bin/env node
// Research CI validator for the wave-G2 packets (research only; no release authority). It checks:
//  - exact regeneration of the eight packets, the cohort drafts and the pre-registration bundles from their builders;
//  - packet scope (one function palace each, RESEARCH_ONLY, no release authority);
//  - the decision gate (READY_PENDING_DECISION with exactly the sorted keys p2Encoding accepts);
//  - the MDC-P2BR/1 gate: a unit with a brightness leaf lists MDC-P2BR/1#P2-BR and, while no MDC-P2BR/1 record exists, every leaf stays
//    UNRESOLVED (default hook PALACE_BRIGHTNESS_NOT_DECIDED; p2PendingOutcome P2_DECISION_NOT_ACTIVE) and its servedUnder slot is null;
//  - the open readings: J2:561 科權同 (Q-G2-KQ) and J2:720 clause order (Q-G2-ORDER) are UNRESOLVED nodes in the main condition, with their
//    recorded alternatives, and no Hóa leaf in the main tree of the Q-G2-KQ unit;
//  - every malefic tail and its opposite-palace arm kept; the CO-1 arm lines;
//  - the pre-registration bundles keep null digests and no AI verification;
//  - the public Vietnamese text passes the house lint and carries no serving-status sentence.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNITS, PALACES, KQ_OPTIONS } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { p2PendingOutcome } from '../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { createD1Hook } from '../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';
import { DK, P2_REACHABLE_DECISION_KEYS, adoptionPathFor, delegatedRecordPathFor } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { v2AdoptionPathFor, v2DelegatedPathFor } from '../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js';
import { outputs, lint } from '../../../engineering/release-preparation/wave-g2-br-cohorts/build-candidates.mjs';
import { EDITORIALS } from '../../../engineering/release-preparation/wave-g2-br-cohorts/editorials.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const lf = p => readFileSync(ROOT + p, 'utf8').replaceAll('\r\n', '\n');
const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const STATUS_TEXT = /chưa có quyết định|cho lá số nào|chưa cách nào được chọn|chưa được quyết định|không được hiển thị|chưa được phát hành/u;
export const P2BR_RECORD_PATHS = [adoptionPathFor('MDC-P2BR/1'), delegatedRecordPathFor('MDC-P2BR/1'), v2AdoptionPathFor('MDC-P2BR/1'), v2DelegatedPathFor('MDC-P2BR/1')];
export const p2brRecordPresent = () => P2BR_RECORD_PATHS.some(p => existsSync(ROOT + p));
const BUNDLES = 'docs/engineering/release-preparation/wave-g2-br-cohorts/review-bundles/';

/** The default (unadopted) evaluation of a brightness leaf: the Menh-only hook and the inactive P2-BR gate. */
export function leafToday(leaf) {
    const hook = createD1Hook()(leaf, 'condition', '$', {});
    const keys = [DK.P2_BR];
    const active = P2_REACHABLE_DECISION_KEYS.filter(k => k !== DK.P2_BR && k !== DK.P2_BR_DN);
    const gated = p2PendingOutcome({ unit: { condition: leaf, exclusion: null, statement: { clause: 'x' }, binding: { sources: [] }, anchors: {} }, pendingDecisions: keys, hoaLexicalAlternative: false },
        { active: new Set(active), mode: 'VALIDATOR_DEFAULT', calendarCertainty: 'COMPUTED', inventory: { complete: true } },
        { baseline: () => ({ result: 'UNRESOLVED', errors: [] }), overlay: () => { throw Error('OVERLAY_BUILT_WHILE_INACTIVE'); } });
    return { hook: hook?.status, hookReasons: hook?.detail?.reasons ?? [], gated: gated.result, gatedReasons: gated.domainContracts.reasons };
}

export function validate() {
    const problems = [];
    let built;
    try { built = build(); } catch (e) { return [`build failed: ${e.message}`]; }
    const recordPresent = p2brRecordPresent();
    for (const [file, packet] of Object.entries(built)) {
        if (lf(`docs/knowledge/research/v3-p2-wave-g2-br-units/${file}`) !== JSON.stringify(packet, null, 2) + '\n') problems.push(`${file} is stale`);
        if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE' || packet.method !== 'NONE') problems.push(`${file}: must be RESEARCH_ONLY with no release authority`);
        const palace = Object.keys(PALACES).find(p => PALACES[p].file === file);
        for (const u of packet.units) {
            const src = UNITS.find(x => x.id === u.unitId);
            if (!src || u.palace !== palace) { problems.push(`${u.unitId}: palace scope`); continue; }
            if (u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: status ${u.encodeStatus}`);
            let pending = null; try { pending = palacePendingDecisions(u); } catch (e) { problems.push(`${u.unitId}: ${e.message}`); }
            if (JSON.stringify(u.blockers) !== JSON.stringify([...src.keys].sort()) || JSON.stringify(pending) !== JSON.stringify(u.blockers)) problems.push(`${u.unitId}: blockers`);
            const main = nodes([u.condition, u.exclusion]), bright = main.filter(n => n.op === 'brightness');
            // MDC-P2BR/1 gate
            if (bright.length && !u.blockers.includes(DK.P2_BR)) problems.push(`${u.unitId}: brightness leaf without ${DK.P2_BR}`);
            if (!bright.length && u.blockers.includes(DK.P2_BR)) problems.push(`${u.unitId}: ${DK.P2_BR} listed without a brightness leaf`);
            if (bright.some(n => n.target !== u.palace || n.star !== u.starId || n.grades.length !== 1 || !['M', 'V', 'H'].includes(n.grades[0]))) problems.push(`${u.unitId}: brightness leaf shape`);
            if (!recordPresent) for (const leaf of bright) {
                const t = leafToday(leaf);
                if (t.hook !== 'UNRESOLVED' || !t.hookReasons.includes('PALACE_BRIGHTNESS_NOT_DECIDED')) problems.push(`${u.unitId}: brightness leaf resolved by the default hook (${t.hook})`);
                if (t.gated !== 'UNRESOLVED' || !t.gatedReasons.includes(`P2_DECISION_NOT_ACTIVE:${DK.P2_BR}`)) problems.push(`${u.unitId}: brightness leaf not gated by the inactive ${DK.P2_BR}`);
            }
            // open readings
            if (src.question === 'Q-G2-KQ') {
                const op = u.condition.items?.[1];
                if (u.condition.op !== 'and' || op?.op !== 'unresolved') problems.push(`${u.unitId}: 科權同 operand must be UNRESOLVED at $.items[1]`);
                if (main.some(n => n.op === 'tu_hoa')) problems.push(`${u.unitId}: a Hóa leaf in the main tree`);
                if (u.blockers.includes(DK.L10)) problems.push(`${u.unitId}: L-10 listed without a Hóa leaf`);
                const alts = u.alternatives.filter(a => a.path === '$.items[1]' && a.convention === 'RU.READING_OPEN');
                if (JSON.stringify(alts.map(a => a.alternative.split(' ')[0])) !== JSON.stringify(KQ_OPTIONS.map(o => o.id))) problems.push(`${u.unitId}: the four 科權同 alternatives must be recorded`);
                if (alts.some(a => !nodes(a.condition).some(n => n.op === 'tu_hoa'))) problems.push(`${u.unitId}: a 科權同 alternative without Hóa leaves`);
            }
            if (src.question === 'Q-G2-ORDER') {
                if (u.condition.op !== 'and' || u.condition.items?.[2]?.op !== 'unresolved') problems.push(`${u.unitId}: J2:720 order operand must be UNRESOLVED at $.items[2]`);
                const alts = u.alternatives.filter(a => a.path === '$.items[2]' && a.convention === 'RU.READING_OPEN').map(a => a.alternative.split(' ')[0]);
                if (JSON.stringify(alts) !== JSON.stringify(['ORDER-HOST-LEVEL', 'ORDER-TAIL-CONTINUATION'])) problems.push(`${u.unitId}: both J2:720 readings must be recorded`);
            }
            if (src.question && !u.notComputable.some(t => t.includes(src.question))) problems.push(`${u.unitId}: ${src.question} not disclosed in notComputable`);
            // exclusion arms
            if (src.tail) {
                const [tail, opp] = u.exclusion.items ?? [];
                if (JSON.stringify(tail?.items?.map(n => n.starId)) !== JSON.stringify(src.tail)) problems.push(`${u.unitId}: tail stars`);
                if (JSON.stringify(opp).split('"opposite"').length !== 7) problems.push(`${u.unitId}: every malefic only in the opposite palace must stay UNRESOLVED`);
            }
            // The six malefics are an arm only when the entry names them (a 加 / 見 tail or a scope-open limb); the four with own entries in
            // the section (擎羊, 陀羅, 火星, 鈴星) are always present, through the tail, the limb or the CO-1 arm.
            const named = src.tail || (src.limb?.stars?.length === 6) ? SAT6 : SAT6.slice(0, 4);
            if (!named.every(s => JSON.stringify(u.exclusion).includes(`"${s}"`))) problems.push(`${u.unitId}: a malefic is missing from the exclusion`);
            if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify(PALACES[palace].co1Lines)) problems.push(`${u.unitId}: CO-1 arm lines`);
            if (!u.conventions.some(c => c.id === 'SCOPE-1')) problems.push(`${u.unitId}: solo gate`);
            // public text
            const e = EDITORIALS[u.unitId];
            if (!e) problems.push(`${u.unitId}: no editorial draft`);
            else {
                problems.push(...lint(e.editorial).map(x => `${u.unitId}: ${x}`));
                if (Object.values(e.editorial).flat().some(t => STATUS_TEXT.test(t))) problems.push(`${u.unitId}: serving-status wording in public text`);
            }
        }
    }
    // cohort drafts and bundles regenerate exactly; bundles stay pre-registration with null digests
    let out = {};
    try { out = outputs(); } catch (e) { problems.push(`cohort build failed: ${e.message}`); }
    for (const [p, t] of Object.entries(out)) {
        let cur = null; try { cur = lf(p); } catch {}
        if (cur !== t) problems.push(`${p} is stale`);
        const j = JSON.parse(t);
        if (p.startsWith(BUNDLES)) {
            if (j.preRegistration !== true || j.contentDigest !== null || j.sourceRevision !== null || j.editorialVersion !== null || j.currentEvaluation?.checks?.aiVerification !== false) problems.push(`${p}: bundle digests must stay null (pre-registration)`);
        } else if (!recordPresent) {
            for (const c of j.candidates) if (c.servedUnder.decisions.includes(DK.P2_BR) && c.servedUnder.adoptionRecordSha256s.at(-1) !== null) problems.push(`${c.unitId}: MDC-P2BR/1 servedUnder slot must stay null while no record exists`);
        }
    }
    const extra = existsSync(ROOT + BUNDLES) ? readdirSync(ROOT + BUNDLES).map(f => BUNDLES + f).filter(p => !Object.hasOwn(out, p)) : [];
    for (const p of extra) problems.push(`${p}: unexpected bundle file`);
    if (recordPresent) console.log('note: a MDC-P2BR/1 record now exists; regenerate servedUnder slots and digests before registration');
    return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const problems = validate();
    for (const p of problems) console.error(p);
    if (problems.length) process.exit(1);
    console.log('v3-p2-wave-g2-br-units: OK');
}
