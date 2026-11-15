#!/usr/bin/env node
// Research CI validator for the wave-G2 successor packets (research only; no release authority). It checks:
//  - exact regeneration of the eight successor packets, the five wave-g2-br-<palace> cohort drafts and the pre-registration bundles;
//  - the add-only freeze manifest (FROZEN.sha256.json) of every generated file;
//  - the successor layout: the condition root is the solo gate (host_stars exact on the host alone, or the first arm of a root `or`, exactly
//    as v3Inputs.derivePreparedPalaceCohort checks it); exclusion $.items[0] is not(grade) with grade equal to the frozen original's
//    condition grade tree; the remaining exclusion arms equal the original arms in order;
//  - the decision gate: READY_PENDING_DECISION with MDC-P2BR/1#P2-BR, keys accepted by palacePendingDecisions;
//  - scope: the two open-operand units are left out; only CLEAN packets have cohort files; research-only packets carry their blocker;
//  - the recorded equivalence witness (equivalence.generated.json) equals a fresh run and has no mismatch and a positive chart per unit;
//  - servedUnder cites the P2-BR owner record 9311d01e...; bundles keep null digests and no AI verification.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { PACKETS, LEFT_OUT, UNITS, cleanTree } from './units.src.mjs';
import { UNITS as ORIGINAL } from '../v3-p2-wave-g2-br-units/units.src.mjs';
import { compare } from './tools/equivalence.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { outputs, P2BR_RECORD_SHA256 } from '../../../engineering/release-preparation/wave-g2-br-successor/build-candidates.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const RD = 'docs/knowledge/research/v3-p2-wave-g2-br-successor/';
const lf = p => readFileSync(ROOT + p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const canon = x => JSON.stringify(x);
const BUNDLES = 'docs/engineering/release-preparation/wave-g2-br-successor/review-bundles/';
export const FROZEN_PATH = RD + 'FROZEN.sha256.json';

/** Every generated file and its expected text. */
export function generated() {
    const out = Object.fromEntries(Object.entries(build()).map(([f, p]) => [RD + f, JSON.stringify(p, null, 2) + '\n']));
    Object.assign(out, outputs());
    return out;
}
const gateOf = (n, u) => n?.op === 'host_stars' && n.target === u.palace && n.mode === 'exact' && canon(n.stars) === canon([u.starId]);

export function validate({ equivalence = true } = {}) {
    const problems = [];
    let files;
    try { files = generated(); } catch (e) { return [`build failed: ${e.message}`]; }
    for (const [p, t] of Object.entries(files)) { let cur = null; try { cur = lf(p); } catch {} if (cur !== t) problems.push(`${p} is stale or missing`); }
    // freeze manifest (add-only)
    let frozen = null; try { frozen = JSON.parse(lf(FROZEN_PATH)); } catch { problems.push('FROZEN.sha256.json missing'); }
    if (frozen) {
        if (canon(Object.keys(frozen.files).sort()) !== canon(Object.keys(files).sort())) problems.push('freeze manifest does not list exactly the generated files');
        for (const [p, h] of Object.entries(frozen.files)) { let cur = null; try { cur = lf(p); } catch {} if (cur === null || sha(cur) !== h) problems.push(`${p}: changed after freeze (add-only)`); }
    }
    // successor layout and gate
    const built = build(), all = Object.values(built).flatMap(p => p.units);
    for (const id of Object.keys(LEFT_OUT)) if (all.some(u => u.unitId === id)) problems.push(`${id}: must be left out (open operand on every chart)`);
    for (const [file, cfg] of Object.entries(PACKETS)) for (const u of built[file].units) {
        const o = ORIGINAL.find(x => x.id === u.unitId);
        if (!o) { problems.push(`${u.unitId}: no frozen original`); continue; }
        if (u.palace !== cfg.palace || u.cohostStarId !== null) problems.push(`${u.unitId}: scope`);
        if (!(gateOf(u.condition, u) || (u.condition.op === 'or' && gateOf(u.condition.items?.[0], u)))) problems.push(`${u.unitId}: condition root is not the solo gate`);
        if (canon(u.condition) !== canon(cleanTree(o.condition.items[0]))) problems.push(`${u.unitId}: gate differs from the original`);
        const g = u.exclusion?.items?.[0], grade = cleanTree(o.condition.items[1]);
        if (u.exclusion?.op !== 'or' || g?.op !== 'not' || canon(g.item) !== canon(grade)) problems.push(`${u.unitId}: exclusion $.items[0] must be not(original grade)`);
        const oArms = o.arms.length === 1 ? [cleanTree(o.exclusion)] : cleanTree(o.exclusion).items;
        if (canon(u.exclusion?.items?.slice(1)) !== canon(oArms)) problems.push(`${u.unitId}: exclusion arms differ from the original`);
        if (!JSON.stringify(u.exclusion).includes('"brightness"') || JSON.stringify(u.condition).includes('"brightness"')) problems.push(`${u.unitId}: brightness must sit only in the exclusion`);
        if (u.encodeStatus !== 'READY_PENDING_DECISION' || !u.blockers.includes('MDC-P2BR/1#P2-BR')) problems.push(`${u.unitId}: decision gate`);
        try { if (canon(palacePendingDecisions(u)) !== canon(u.blockers)) problems.push(`${u.unitId}: blockers`); } catch (e) { problems.push(`${u.unitId}: ${e.message}`); }
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
        if (!cfg.clean && !built[file].about.includes('RESEARCH ONLY')) problems.push(`${file}: research-only packet must say so`);
    }
    // cohorts only for clean packets; servedUnder cites the P2-BR owner record; bundles null
    for (const [p, t] of Object.entries(outputs())) {
        const j = JSON.parse(t);
        if (p.startsWith(BUNDLES)) {
            if (j.preRegistration !== true || j.contentDigest !== null || j.sourceRevision !== null || j.editorialVersion !== null || j.currentEvaluation?.checks?.aiVerification !== false) problems.push(`${p}: bundle digests must stay null`);
            continue;
        }
        const pkt = Object.entries(PACKETS).find(([f]) => j.unitsRef.path === RD + f);
        if (!pkt || !pkt[1].clean) problems.push(`${p}: cohort for a non-clean packet`);
        // r2 review lessons: no convention-status wording; no uncitable Toàn Thư Q&A quotation (the cohort may cite J2 lines only).
        for (const c of j.candidates) if (/do AI đề xuất|chủ dự án chấp thuận|chưa được chấp thuận|vấn đáp|Hy Di|không có anh em/u.test(JSON.stringify(c.editorial))) problems.push(`${c.unitId}: public text carries status wording or an uncited Q&A quotation`);
        for (const c of j.candidates) if (!c.servedUnder.adoptionRecordSha256s.includes(P2BR_RECORD_SHA256) || c.servedUnder.adoptionRecordSha256s.some(h => typeof h !== 'string')) problems.push(`${c.unitId}: servedUnder must cite the P2-BR owner record`);
    }
    if (existsSync(ROOT + BUNDLES)) for (const f of readdirSync(ROOT + BUNDLES)) if (!Object.hasOwn(files, BUNDLES + f)) problems.push(`${BUNDLES + f}: unexpected bundle`);
    // equivalence witness
    if (equivalence) {
        const fresh = compare(), recorded = JSON.parse(lf(RD + 'equivalence.generated.json'));
        if (canon(fresh) !== canon(recorded)) problems.push('equivalence.generated.json differs from a fresh run');
        for (const x of fresh) { if (x.mismatches.length) problems.push(`${x.unitId}: ${x.mismatches.length} equivalence mismatches`); if (!x.positive) problems.push(`${x.unitId}: no APPLIES chart`); }
        if (canon(fresh.map(x => x.unitId).sort()) !== canon(UNITS.map(u => u.id).sort())) problems.push('equivalence must cover every successor unit');
    }
    return problems;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const problems = validate();
    for (const p of problems) console.error(p);
    if (problems.length) process.exit(1);
    console.log('v3-p2-wave-g2-br-successor: OK');
}
