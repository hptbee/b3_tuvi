import fs from 'node:fs';
import path from 'node:path';

export const EXECUTION_EVIDENCE_SCHEMA = 'b3.test-execution-evidence/1';

const frequencies = files => {
    const counts = new Map();
    for (const file of files) counts.set(file, (counts.get(file) ?? 0) + 1);
    return counts;
};

export function createExecutionEvidence({ registry, mode, reportPath }) {
    if (!Array.isArray(registry) || registry.length === 0 || registry.some(file => typeof file !== 'string' || !file)) throw new TypeError('registry must be a non-empty list of test file paths');
    if (!['serial', 'concurrent'].includes(mode)) throw new TypeError('mode must be serial or concurrent');
    if (typeof reportPath !== 'string' || !reportPath) throw new TypeError('reportPath is required');

    const entries = registry.map((file, occurrence) => ({ file, occurrence, state: 'PENDING', exitCode: null, signal: null }));
    const active = new Map();
    const report = { schema: EXECUTION_EVIDENCE_SCHEMA, mode, registry: entries, complete: false, runnerExitCode: null, startedAt: new Date().toISOString(), updatedAt: null };
    let nextToken = 0;
    let finalized = false;

    const write = () => {
        report.updatedAt = new Date().toISOString();
        report.summary = {
            expected: entries.length,
            completed: entries.filter(entry => ['PASS', 'FAIL'].includes(entry.state)).length,
            passed: entries.filter(entry => entry.state === 'PASS').length,
            failed: entries.filter(entry => entry.state === 'FAIL').length,
            pending: entries.filter(entry => entry.state === 'PENDING').length,
            running: entries.filter(entry => entry.state === 'RUNNING').length,
        };
        const target = path.resolve(reportPath);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        const temp = `${target}.${process.pid}.${nextToken}.tmp`;
        fs.writeFileSync(temp, `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
        fs.renameSync(temp, target);
    };

    write();
    return {
        startFile(file) {
            if (finalized) throw new Error('Execution evidence is already finalized');
            const entry = entries.find(candidate => candidate.file === file && candidate.state === 'PENDING');
            if (!entry) throw new Error(`Unregistered or excess test execution: ${file}`);
            entry.state = 'RUNNING';
            const token = `execution-${nextToken++}`;
            active.set(token, entry);
            write();
            return token;
        },
        finishFile(token, { exitCode = null, signal = null } = {}) {
            if (finalized) throw new Error('Execution evidence is already finalized');
            const entry = active.get(token);
            if (!entry) throw new Error(`Unknown or already finished test execution: ${token}`);
            active.delete(token);
            entry.exitCode = exitCode;
            entry.signal = signal;
            entry.state = exitCode === 0 && signal == null ? 'PASS' : 'FAIL';
            write();
        },
        finishRun({ exitCode }) {
            if (finalized) throw new Error('Execution evidence is already finalized');
            finalized = true;
            report.runnerExitCode = exitCode;
            report.complete = exitCode === 0 && active.size === 0 && entries.every(entry => entry.state === 'PASS');
            write();
            return structuredClone(report);
        },
    };
}

export function readExecutionEvidence(reportPath) {
    return JSON.parse(fs.readFileSync(reportPath, 'utf8'));
}

export function validateExecutionEvidence(report, expectedRegistry, expectedMode) {
    if (!report || report.schema !== EXECUTION_EVIDENCE_SCHEMA || !['serial', 'concurrent'].includes(report.mode)) return { valid: false, reason: 'MALFORMED_EXECUTION_EVIDENCE' };
    if (expectedMode && report.mode !== expectedMode) return { valid: false, reason: 'EXECUTION_MODE_MISMATCH' };
    if (!Array.isArray(report.registry) || !Array.isArray(expectedRegistry)) return { valid: false, reason: 'MALFORMED_EXECUTION_INVENTORY' };
    const expected = frequencies(expectedRegistry);
    const actual = frequencies(report.registry.map(entry => entry?.file));
    if (expected.size !== actual.size || [...expected].some(([file, count]) => actual.get(file) !== count)) return { valid: false, reason: 'EXECUTION_INVENTORY_MISMATCH' };
    if (report.registry.length !== expectedRegistry.length || report.registry.some((entry, index) => entry?.file !== expectedRegistry[index] || entry?.occurrence !== index)) return { valid: false, reason: 'EXECUTION_OCCURRENCE_MISMATCH' };
    const perFileSuccess = report.registry.every(entry => entry && entry.state === 'PASS' && entry.exitCode === 0 && entry.signal == null);
    if (!report.complete || report.runnerExitCode !== 0 || !perFileSuccess) return { valid: false, reason: 'EXECUTION_INCOMPLETE' };
    return { valid: true, mode: report.mode, executions: report.registry.length };
}
