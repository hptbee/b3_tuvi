import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Aggregate required status for .github/workflows/ci.yml (job `ci-gate`, runs with `if: always()`).
//
// A job the scope selected must have succeeded. A job the scope did NOT select must have been skipped (or
// succeeded). Failure, cancellation, a missing job, or a job skipped although selected all fail the gate.
// A skip is therefore only ever a recorded, intentional scope decision — never a silent pass.

// job -> scope output that decides whether it is required (true = unconditionally required).
export const REQUIRED_JOBS = {
    scope: true,
    docs: true,
    research: true,
    e2e: 'e2e',
    backend: 'backend',
    frontend: 'frontend',
    images: 'images',
};

export function evaluate(needs, scope) {
    const rows = [];
    let ok = true;
    for (const [job, rule] of Object.entries(REQUIRED_JOBS)) {
        const result = needs?.[job]?.result;
        const required = rule === true || scope?.[rule] === 'true' || scope?.[rule] === true;
        // An unreadable scope (scope job failed) leaves rule outputs undefined: treat as required.
        const unknown = rule !== true && scope?.[rule] === undefined;
        let verdict;
        if (result === 'success') verdict = 'PASS';
        else if (result === 'skipped' && !required && !unknown) verdict = 'SKIPPED (not in scope)';
        else { verdict = `FAIL (${result ?? 'missing'}${required || unknown ? ', required' : ''})`; ok = false; }
        rows.push({ job, result: result ?? 'missing', required: required || unknown, verdict });
    }
    return { ok, rows };
}

export function run(env = process.env) {
    const needs = JSON.parse(env.NEEDS_JSON || '{}');
    const scope = needs.scope?.outputs ?? {};
    const { ok, rows } = evaluate(needs, scope);
    const table = rows.map(r => `| ${r.job} | ${r.result} | ${r.required ? 'required' : 'optional'} | ${r.verdict} |`).join('\n');
    const summary = `### ci-gate: ${ok ? 'PASS' : 'FAIL'}\n\n| Job | Result | Scope | Verdict |\n| --- | --- | --- | --- |\n${table}\n`;
    console.log(summary);
    if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, summary);
    if (!ok) process.exitCode = 1;
    return ok;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
