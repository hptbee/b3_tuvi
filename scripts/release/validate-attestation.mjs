#!/usr/bin/env node
// Read-only validator for one b3.ai-review-attestation/1 file (docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md section 6).
//   node scripts/release/validate-attestation.mjs --attestation <file> (--transcript <file> | --no-transcript)
//       [--mode recorded|pre-record] [--report <file>]
// INERT: no builder, checker or policy reads its result. It only reads files and prints; it never writes, renames, deletes
// or creates anything, never runs record-ai-review, and never prints a request id, session reference, agent reference or
// full transcript hash. Exit 0 = valid, 1 = invalid, 2 = usage or input error (stderr starts USAGE or INPUT).
// A valid result means "host-recorded, not provider-confirmed"; validation publishes nothing.
// STAR_RELEASE_ROOT points it at another checkout (tests), the same convention as record-ai-review.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATTESTATION_LIBRARY_IDS, attestationPath, attestationSetProblems, attestationsDir, readAttestation, validateAttestation } from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import { summarizeTranscript } from '../../backend/src/knowledge/attestation/hostTranscript.js';
import { aiLedgerPath, aiReportPath, lf, readReport } from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const USAGE = 'USAGE: validate-attestation.mjs --attestation <file> (--transcript <file> | --no-transcript) [--mode recorded|pre-record] [--report <file>]';

class CliError extends Error {
    constructor(kind, message) { super(`${kind} ${message}`); this.kind = kind; }
}
const usage = (message) => new CliError('USAGE', message ? `${message}. ${USAGE.slice(7)}` : USAGE.slice(7));
const input = (message) => new CliError('INPUT', message);

function statIfPresent(target) {
    try { return fs.lstatSync(target); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
/** Refuses a path outside `root` and any symlinked component between `root` and `target` (inclusive). Same logic as record-ai-review.mjs. */
function checkInside(root, target) {
    const base = path.resolve(root);
    const relative = path.relative(base, path.resolve(target));
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw input('a path is outside the repository');
    let current = base;
    for (const part of relative.split(path.sep).filter(Boolean)) {
        current = path.join(current, part);
        const stat = statIfPresent(current);
        if (stat && stat.isSymbolicLink()) throw input(`symlinked path ${path.relative(base, current).split(path.sep).join('/')}`);
    }
}
/** A regular, non-symlink file's bytes, or null when it is absent and `optional`. */
function readRegular(file, label, { root = null, optional = false } = {}) {
    if (root !== null) checkInside(root, file);
    const stat = statIfPresent(file);
    if (!stat) { if (optional) return null; throw input(`${label} not found`); }
    if (stat.isSymbolicLink() || !stat.isFile()) throw input(`${label} must be a regular file, not a symlink`);
    return fs.readFileSync(file);
}

function parseArgs(argv) {
    const out = { attestation: null, transcript: null, noTranscript: false, mode: 'recorded', report: null };
    const seen = new Set();
    const once = (flag) => { if (seen.has(flag)) throw usage(`repeated ${flag}`); seen.add(flag); };
    for (let i = 0; i < argv.length; i += 1) {
        const flag = argv[i];
        if (flag === '--no-transcript') { once(flag); out.noTranscript = true; continue; }
        if (!['--attestation', '--transcript', '--mode', '--report'].includes(flag)) throw usage('unknown argument');
        once(flag);
        if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw usage(`${flag} needs a value`);
        const value = argv[++i];
        if (flag === '--attestation') out.attestation = value;
        else if (flag === '--transcript') out.transcript = value;
        else if (flag === '--mode') out.mode = value;
        else out.report = value;
    }
    if (out.attestation === null) throw usage('--attestation is required');
    if (out.transcript !== null && out.noTranscript) throw usage('--transcript and --no-transcript are exclusive');
    if (out.transcript === null && !out.noTranscript) throw usage('--transcript or --no-transcript is required');
    if (!['recorded', 'pre-record'].includes(out.mode)) throw usage('--mode must be recorded or pre-record');
    if (out.mode === 'recorded' && out.report !== null) throw usage('--report is only for --mode pre-record');
    if (out.mode === 'pre-record' && out.report === null) throw usage('--mode pre-record requires --report');
    return out;
}

function readLedger(root, libraryId) {
    const rel = aiLedgerPath(libraryId);
    const bytes = readRegular(path.join(root, rel), `ledger ${libraryId}`, { root });
    try {
        const ledger = parseStrictJson(lf(bytes.toString('utf8')));
        if (!ledger || !Array.isArray(ledger.entries)) throw new Error('shape');
        return ledger;
    } catch { throw input(`ledger ${libraryId} is not valid JSON of the expected shape`); }
}

function run(argv) {
    const args = parseArgs(argv);
    const root = path.resolve(process.env.STAR_RELEASE_ROOT ?? path.resolve(HERE, '../..'));
    const attFile = path.resolve(args.attestation);
    const recorded = args.mode === 'recorded';
    const attBytes = readRegular(attFile, 'attestation', { root: recorded ? root : null });
    const attText = attBytes.toString('utf8');
    const rel = path.relative(root, attFile).split(path.sep).join('/');
    if (recorded && (rel.startsWith('..') || path.isAbsolute(rel))) throw input('the attestation is outside the repository');

    const read = readAttestation(attText);
    const a = read.value ?? null;
    let reportText = null;
    let ledgerDecision = null;
    let contentDigest = null;
    if (a) {
        const ledger = readLedger(root, a.libraryId);
        const entry = ledger.entries.find((e) => e?.starId === a.starId) ?? null;
        contentDigest = typeof entry?.contentDigest === 'string' ? entry.contentDigest : null;
        ledgerDecision = (Array.isArray(entry?.aiVerification) ? entry.aiVerification : []).find((d) => d?.reportPath === a.reportPath) ?? null;
        if (recorded) {
            // Only the canonical report path is read; any other reportPath is reported by the validator, never followed.
            if (a.reportPath === aiReportPath(a.libraryId, a.starId, a.reviewedDigest)) {
                const bytes = readRegular(path.join(root, a.reportPath), 'report', { root, optional: true });
                reportText = bytes === null ? null : lf(bytes.toString('utf8'));
            }
        } else reportText = lf(readRegular(path.resolve(args.report), 'report').toString('utf8'));
    } else if (!recorded) readRegular(path.resolve(args.report), 'report');

    let transcript = null;
    if (a && args.transcript !== null) {
        const bytes = readRegular(path.resolve(args.transcript), 'transcript');
        const parsed = reportText === null ? { reason: true } : readReport(reportText);
        transcript = summarizeTranscript(bytes, { reviewedDigest: a.reviewedDigest, reviewedAt: parsed.value?.reviewedAt ?? '' });
    }

    const expected = a ? attestationPath(a.libraryId, a.starId, a.reviewedDigest) : null;
    const ctx = { path: recorded ? rel : null, reportText, mode: args.mode, ledgerDecision, contentDigest, transcript, now: Date.now() };
    const result = validateAttestation(attText, ctx);
    const out = [recorded ? `attestation ${rel}` : `attestation expected path ${expected ?? 'unknown'}`];
    const problems = result.problems.map((p) => ({ code: p.code, detail: p.detail }));

    if (recorded) {
        const head = {};
        const decisionPaths = new Set();
        for (const libraryId of ATTESTATION_LIBRARY_IDS) {
            const dir = path.join(root, attestationsDir(libraryId));
            checkInside(root, dir);
            const stat = statIfPresent(dir);
            if (!stat) continue;
            if (!stat.isDirectory()) throw input(`${attestationsDir(libraryId)} is not a directory`);
            for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((x, y) => (x.name < y.name ? -1 : x.name > y.name ? 1 : 0))) {
                if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
                head[`${attestationsDir(libraryId)}/${entry.name}`] = lf(fs.readFileSync(path.join(dir, entry.name), 'utf8'));
            }
            for (const entry of readLedger(root, libraryId).entries) {
                for (const d of Array.isArray(entry?.aiVerification) ? entry.aiVerification : []) if (typeof d?.reportPath === 'string') decisionPaths.add(d.reportPath);
            }
        }
        for (const p of attestationSetProblems({ head, base: {}, baseDecisionReportPaths: new Set(), headDecisionReportPaths: decisionPaths })) {
            problems.push({ code: p.code, detail: `${p.path}: ${p.detail}` });
        }
    }
    for (const p of problems) out.push(`FAIL ${p.code} ${p.detail}`);
    for (const w of result.warnings) out.push(`WARN ${w.code} ${w.detail}`);
    out.push(problems.length === 0
        ? 'attestation VALID (host-recorded, not provider-confirmed; validation publishes nothing)'
        : `attestation INVALID (${problems.length} problem(s))`);
    process.stdout.write(`${out.join('\n')}\n`);
    return problems.length === 0 ? 0 : 1;
}

try {
    process.exitCode = run(process.argv.slice(2));
} catch (error) {
    if (error instanceof CliError) process.stderr.write(`${error.message}\n`);
    else process.stderr.write(`INPUT unexpected failure (${error?.code ?? error?.name ?? 'error'})\n`);
    process.exitCode = 2;
}
