#!/usr/bin/env node
// Validator for the v3-domain-rulings-p1 packet (run by research CI for new packets). Rebuilds the derived registries
// in memory and checks that the committed files equal them, that every convention, dispute, rewrite type and relation
// reference resolves, that every evidence hash and quote verifies (inside the builds), and that the migration checks
// M1–M8 pass. Static only: it does not run the engine (tools/ref001-decisiveness.mjs is the separate evidence run).
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, serialize, HERE, ROOT, SPECS_PATH } from './build.mjs';
import { buildRelations } from './build-relations.mjs';
import { buildMigration } from './build-migration.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
const readHere = (f) => lf(readFileSync(join(HERE, f), 'utf8'));

export function validate({ conventionsDoc, ruleClassesDoc } = {}) {
    const problems = [];
    const conv = conventionsDoc ?? JSON.parse(readHere('conventions.json'));
    const classes = ruleClassesDoc ?? JSON.parse(readHere('rule-classes.json'));
    const specs = JSON.parse(readFileSync(join(ROOT, SPECS_PATH), 'utf8'));
    const dsp = new Set(specs.disputes.map((d) => d.id));
    const ids = new Set(conv.conventions.map((c) => c.id));
    if (ids.size !== conv.conventions.length) problems.push('duplicate convention id');
    for (const c of conv.conventions) {
        if (!conv.origins[c.origin]) problems.push(`${c.id}: unknown origin ${c.origin}`);
        for (const d of c.evidence?.disputes || []) if (!dsp.has(d)) problems.push(`${c.id}: dispute ${d} not in SPECS`);
        for (const a of c.alternatives || []) if (a.rewrite !== 'SCHOOL_TABLE' && !conv.rewriteTypes[a.rewrite]) problems.push(`${c.id}/${a.id}: unknown rewrite ${a.rewrite}`);
        for (const r of c.evidence?.specsRules || []) if (!Object.hasOwn(specs.rules, r)) problems.push(`${c.id}: SPECS rule ${r} not found`);
    }
    for (const k of classes.classes) {
        try { new RegExp(k.test, 'u'); } catch { problems.push(`${k.id}: invalid pattern`); }
        for (const id of [...k.conventions, ...(k.also || []).flatMap((a) => a.conventions)]) if (!ids.has(id)) problems.push(`${k.id}: unknown convention ${id}`);
        if (!conv.origins[k.origin]) problems.push(`${k.id}: unknown origin ${k.origin}`);
    }
    if (!conventionsDoc && !ruleClassesDoc) {
        const n = build(); problems.push(...n.errors);
        // Every brightness / tu_hoa leaf is a school rule carrying its school tag (D-1, D-3; review M2), and no non-school
        // node is SCHOOL_RULE.
        for (const x of n.doc.nodes) {
            const school = x.op === 'brightness' ? 'SCH.BRIGHTNESS' : x.op === 'tu_hoa' ? 'SCH.TU_HOA' : null;
            if (school && (x.origin !== 'SCHOOL_RULE' || !x.conventions.includes(school))) problems.push(`${x.unit} ${x.side} ${x.path}: ${x.op} leaf without SCHOOL_RULE / ${school}`);
            if (!school && x.origin === 'SCHOOL_RULE') problems.push(`${x.unit} ${x.side} ${x.path}: SCHOOL_RULE on a non-school node`);
        }
        if (!n.errors.length && serialize(n.doc) !== readHere('node-origins.json')) problems.push('node-origins.json is stale (node build.mjs)');
        const r = buildRelations(); problems.push(...r.errors);
        if (!r.errors.length && `${JSON.stringify(r.doc, null, 1)}\n` !== readHere('relations.json')) problems.push('relations.json is stale (node build-relations.mjs)');
        const m = buildMigration();
        if (`${JSON.stringify(m, null, 1)}\n` !== readHere('migration-register.json')) problems.push('migration-register.json is stale (node build-migration.mjs)');
        for (const [k, v] of Object.entries(m.checks)) if (!v.pass) problems.push(`migration check ${k} failed: ${v.findings.join('; ')}`);
        const dec = JSON.parse(readHere('ref001-decisiveness.json'));
        if (dec.summary?.input?.year !== 1993 || dec.summary?.input?.hour !== 12 || dec.summary?.input?.gender !== 1) problems.push('ref001-decisiveness.json is not Reference Chart 001');
        for (const m2 of dec.matches || []) for (const t of m2.tests || []) if (!ids.has(t.convention)) problems.push(`ref001-decisiveness: unknown convention ${t.convention}`);
        if (dec.summary?.candidates !== specs.candidates.length) problems.push('ref001-decisiveness.json does not cover every SPECS candidate');
        if ((dec.summary?.profileCrossCheckMismatches || []).length) problems.push('ref001-decisiveness: direct evaluation differs from the resolver');
        // SI-1 is non-decisive by construction (the implied branch follows from the co-host pair): flag any counterexample.
        for (const r of dec.allResults || []) if (r.decisiveConventions.includes('SI-1')) problems.push(`ref001-decisiveness: SI-1 decisive for ${r.unit} (contradicts conventions.json SI-1)`);
    }
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = validate();
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log('v3-domain-rulings-p1: PASSED');
}
