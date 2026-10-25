#!/usr/bin/env node
// Validator for the v3-p2-ref001-star-specs packet (research CI). Static: rebuilds star-specs.json and STAR_SPECS.md in
// memory (build-specs.mjs checks clauses, line hashes, conventions, origins, tree limits and cited ids) and checks that
// the committed engine evidence (ref001-verification.json, from tools/verify-ref001.mjs) belongs to the current specs
// and reports no mismatch, no failed witness and no chart drift.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, serialize, renderMarkdown, HERE } from './build-specs.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
const readHere = (f) => lf(readFileSync(join(HERE, f), 'utf8'));

export function validate({ verificationDoc, buildOptions } = {}) {
    const problems = [];
    const { doc, errors } = build(buildOptions);
    problems.push(...errors);
    if (errors.length) return problems;
    const specsText = serialize(doc);
    if (!buildOptions) {
        if (specsText !== readHere('star-specs.json')) problems.push('star-specs.json is stale (node build-specs.mjs)');
        if (renderMarkdown(doc) !== readHere('STAR_SPECS.md')) problems.push('STAR_SPECS.md is stale (node build-specs.mjs)');
    }
    const v = verificationDoc ?? JSON.parse(readHere('ref001-verification.json'));
    const sha = createHash('sha256').update(specsText, 'utf8').digest('hex');
    if (v.summary?.specsSha256 !== sha) problems.push('ref001-verification.json was produced for other specs (node tools/verify-ref001.mjs)');
    if ((v.summary?.chartDrift || []).length) problems.push(`chart drift: ${v.summary.chartDrift.join('; ')}`);
    if (v.summary?.mismatches !== 0) problems.push(`${v.summary?.mismatches} unit result(s) differ from the expected contract result`);
    if (v.summary?.witnessFailures !== 0) problems.push(`${v.summary?.witnessFailures} witness(es) failed`);
    const verified = new Set((v.rows || []).filter((r) => r.ok && r.witnesses.every((w) => w.ok)).map((r) => r.unitId));
    for (const u of doc.units) if (!verified.has(u.unitId)) problems.push(`${u.unitId}: not verified`);
    for (const s of doc.stars) if (!s.units.length) problems.push(`${s.starId}: no unit`);
    if (doc.stars.length !== 14) problems.push('not 14 main stars');
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = validate();
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log('v3-p2-ref001-star-specs: PASSED');
}
