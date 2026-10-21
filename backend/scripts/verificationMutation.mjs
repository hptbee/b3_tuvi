import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mutants } from './verificationMutants.mjs';
import { createHash } from 'node:crypto';
import { mutantsV2 } from './verificationMutantsV2.mjs';
import { mutantsSemanticV1 } from './verificationMutantsSemanticV1.mjs';
import { mutantsShadow } from './verificationMutantsShadow.mjs';
import { mutantsAudit } from './verificationMutantsAudit.mjs';

const backend = fileURLToPath(new URL('..', import.meta.url));
const preload = new URL('./verificationMutationPreload.mjs', import.meta.url).href;
const options = { cwd: backend, encoding: 'utf8', timeout: 30000, maxBuffer: 8 * 1024 * 1024, shell: false };

export function classifyMutation(result, id) {
    const output = `${result.stdout || ''}\n${result.stderr || ''}`;
    if (result.error || result.signal || result.status === null) return 'INCOMPLETE';
    if (!output.includes(`B3_MUTATION_APPLIED:${id}\n`)) return 'INCOMPLETE';
    if (result.status === 0) return 'SURVIVED';
    return /ERR_ASSERTION|AssertionError/.test(output) ? 'KILLED' : 'INCOMPLETE';
}

export function mutationReport(selected = mutants) {
    // Baselines must run without inherited mutation or coverage hooks.
    const env = { ...process.env };
    delete env.B3_VERIFICATION_MUTATION;
    delete env.NODE_OPTIONS;
    delete env.NODE_V8_COVERAGE;
    const baselines = {};
    for (const test of new Set(selected.map(m => m.test))) {
        const result = spawnSync(process.execPath, [test], { ...options, env });
        baselines[test] = { status: !result.error && !result.signal && result.status === 0 ? 'PASS' : 'INCOMPLETE',
            exitCode: result.status, error: result.error?.code || null,
            ...(result.error || result.signal || result.status !== 0 ? { diagnostic: `${result.stdout || ''}\n${result.stderr || ''}`.slice(-1800) } : {}) };
    }
    const results = [];
    for (const m of selected) {
        const source = readFileSync(resolve(backend, m.file), 'utf8').replace(/\r\n/g, '\n');
        const sha256 = text => createHash('sha256').update(text).digest('hex');
        const entry = { ...m, sourceSha256: sha256(source),
            detectorSha256: sha256(readFileSync(resolve(backend, m.test), 'utf8').replace(/\r\n/g, '\n')) };
        if (m.from === m.to || source.split(m.from).length !== 2) {
            results.push({ ...entry, outcome: 'INVALID', reason: 'source anchor must match exactly once and change bytes' }); continue;
        }
        const changed = source.replace(m.from, m.to);
        let syntaxOK;
        if (m.file.endsWith('.json')) {
            try { JSON.parse(changed); syntaxOK = true; } catch { syntaxOK = false; }
        } else {
            const checked = spawnSync(process.execPath, ['--input-type=module', '--check'], { ...options, env, input: changed });
            if (checked.error || checked.signal || checked.status === null) {
                results.push({ ...entry, outcome: 'INCOMPLETE', reason: 'syntax check could not execute', error: checked.error?.code || null }); continue;
            }
            syntaxOK = checked.status === 0;
        }
        if (!syntaxOK) { results.push({ ...entry, outcome: 'INVALID', reason: 'mutated source does not parse' }); continue; }
        if (baselines[m.test].status !== 'PASS') {
            results.push({ ...entry, outcome: 'INCOMPLETE', reason: 'unmutated detector failed' }); continue;
        }
        const result = spawnSync(process.execPath, ['--import', preload, m.test], { ...options,
            env: { ...env, B3_VERIFICATION_MUTATION: JSON.stringify({ ...m, url: pathToFileURL(resolve(backend, m.file)).href }) } });
        const outcome = classifyMutation(result, m.id);
        const output = `${result.stdout || ''}\n${result.stderr || ''}`;
        results.push({ ...entry, outcome, exitCode: result.status, error: result.error?.code || null,
            applied: output.includes(`B3_MUTATION_APPLIED:${m.id}\n`),
            ...(outcome === 'INCOMPLETE' ? { diagnostic: output.slice(-1800) } : {}),
            evidence: output.split(/\r?\n/).filter(line => /B3_MUTATION_APPLIED|not ok|ERR_ASSERTION|AssertionError/.test(line)).slice(0, 10) });
    }
    const totals = Object.fromEntries(['KILLED', 'SURVIVED', 'INVALID', 'INCOMPLETE'].map(k => [k, results.filter(r => r.outcome === k).length]));
    return { schemaVersion: 1, node: process.version, scope: 'bounded semantic mutation experiment; not exhaustive or source verification',
        timeoutMsPerChild: options.timeout, generated: selected.length, baselines, totals, results };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    if (process.argv.length > 3 || (process.argv.length === 3 && !['--v2', '--semantic-v1', '--shadow', '--audit'].includes(process.argv[2]))) throw new Error('Usage: node scripts/verificationMutation.mjs [--v2|--semantic-v1|--shadow|--audit]');
    const report = mutationReport(process.argv[2] === '--audit' ? mutantsAudit : process.argv[2] === '--shadow' ? mutantsShadow : process.argv[2] === '--semantic-v1' ? mutantsSemanticV1 : process.argv[2] === '--v2' ? mutantsV2 : mutants);
    console.log(JSON.stringify(report, null, 2));
    if (report.totals.INCOMPLETE || report.totals.INVALID || report.totals.SURVIVED) process.exitCode = 1;
}
