#!/usr/bin/env node
// Engine verification of this packet's witnesses (evidence tool, read-only use of the production engine).
//  1. every ENGINE_CAST witness of gap-units.json is re-cast: requiredFacts, calendar certainty COMPUTED, result,
//     decisive set and every alternativeResults entry (wave 1b eval-lib semantics);
//  2. readingAlternativeResults: the core of each research reading tree (MATCH maps to APPLIES; no
//     peer contest is applied to readings, which are research results only);
//  3. the fix witnesses F1, F2, F4 of migration-inventory.json: the current SPECS tree gives `currentCore` and the
//     patched tree gives `fixedCore` (eval-lib `core`, the candidate's own exclusion).
// Output: ../witness-verification.json (bound to gap-units.json by SHA-256). Exit 1 on any failure. `--check` compares
// with the committed file instead of writing. It writes nothing else and contacts no network.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { castChart, chartFacts, core, evaluator, factProblems, verifyWitnesses } from '../../v3-m3-menh-wave1b-units/tools/eval-lib.mjs';
import { applyPatch } from '../validate-reconciliation.mjs';

const PACKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(PACKET, '..', '..', '..', '..');
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

export function verifyAll() {
    const gapText = lf(join(PACKET, 'gap-units.json'));
    const doc = JSON.parse(gapText);
    const { summary, rows } = verifyWitnesses(doc);
    const problems = [];
    // reading alternatives (RU.READING_OPEN): not conventions, recorded results only
    for (const u of doc.units) {
        for (const w of u.witnesses) {
            const { chart } = castChart(w.cast);
            const status = evaluator(chart);
            const got = {};
            for (const ra of u.readingAlternatives || []) {
                const c = core(status, u, ra.side === 'condition' ? ra.condition : u.condition, ra.side === 'exclusion' ? ra.condition : u.exclusion);
                got[ra.reading] = c === 'MATCH' ? 'APPLIES' : c; // a reading is a research core result, not a contract result: no peer contest
            }
            if (JSON.stringify(got) !== JSON.stringify(w.readingAlternativeResults || {})) problems.push(`${u.unitId} ${w.id}: readingAlternativeResults ${JSON.stringify(got)} != ${JSON.stringify(w.readingAlternativeResults || {})}`);
        }
    }
    // fix witnesses
    const inv = JSON.parse(lf(join(PACKET, 'migration-inventory.json')));
    const specs = JSON.parse(lf(join(ROOT, inv.inputs.specs.path)));
    for (const f of inv.fixes) {
        const w = f.evidence?.witness;
        if (!w) continue;
        const cand = specs.candidates.find((c) => c.id === f.candidate);
        const patched = applyPatch(specs, f.specsPatch).candidates.find((c) => c.id === f.candidate);
        const { chart, certainty } = castChart(w.cast);
        if (certainty !== 'COMPUTED') problems.push(`${f.id}: calendar certainty ${certainty}`);
        if (w.calendarCertainty !== 'COMPUTED') problems.push(`${f.id}: recorded calendar certainty ${w.calendarCertainty}`);
        const facts = chartFacts(chart);
        if (facts.sex !== w.sex) problems.push(`${f.id}: sex ${facts.sex} != ${w.sex}`);
        if (facts.birthStem !== w.birthStem) problems.push(`${f.id}: birth stem ${facts.birthStem} != ${w.birthStem}`);
        const menh = `${facts.menhBranch}:${facts.menhMain.join('+')} / ${facts.menhOther.join(',')}`;
        if (menh !== w.menh) problems.push(`${f.id}: Menh ${menh} != ${w.menh}`);
        const status = evaluator(chart);
        const cur = core(status, { starId: cand.starId, palace: 'menh' }, cand.condition, cand.exclusion);
        const fix = core(status, { starId: patched.starId, palace: 'menh' }, patched.condition, patched.exclusion);
        if (cur !== w.currentCore) problems.push(`${f.id}: current core ${cur} != ${w.currentCore}`);
        if (fix !== w.fixedCore) problems.push(`${f.id}: fixed core ${fix} != ${w.fixedCore}`);
        summary.fixWitnesses = (summary.fixWitnesses || 0) + 1;
    }
    const extra = problems.length;
    for (const r of rows) for (const w of r.witnesses) if (!w.ok) problems.push(`${r.unitId} ${w.id}: expected ${w.expected} ${w.expectedDecisive.join('/')}, observed ${w.observed} ${w.decisive.join('/')} ${w.factProblems.join('; ')}`);
    summary.unitsSha256 = sha(gapText);
    const fixWitnesses = summary.fixWitnesses; delete summary.fixWitnesses;
    summary.failures += extra;
    return {
        file: { schema: 'b3.v3-m3-wave2-reconciliation-witness-verification/1', about: 'Engine re-cast of every gap-unit ENGINE_CAST witness (wave1b eval-lib semantics). Evidence only; placements are production-engine output (F-01 open); not independent goldens.', summary, rows },
        problems, fixWitnesses,
    };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { file, problems, fixWitnesses } = verifyAll();
    const text = `${JSON.stringify(file, null, 1)}\n`;
    const target = join(PACKET, 'witness-verification.json');
    for (const p of problems) console.error('FAIL', p);
    if (process.argv.includes('--check')) {
        if (lf(target) !== text) { console.error('FAIL witness-verification.json differs from the re-cast result'); process.exit(1); }
    } else if (!problems.length) writeFileSync(target, text);
    console.log(JSON.stringify({ ...file.summary, fixWitnessesChecked: fixWitnesses, problems: problems.length }));
    if (problems.length || file.summary.failures) process.exit(1);
}
