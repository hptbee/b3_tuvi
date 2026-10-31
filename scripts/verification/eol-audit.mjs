// Read-only evidence, not an adoption mechanism. No policy/manifest writes.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
export const EOL_FILES = Object.freeze(['SONNET_BUILD_SPEC.md', 'tools/verify-witnesses.mjs', 'validate-reconciliation.test.mjs'].map(f => `docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/${f}`));
export const REGISTRATION = '5a9f6e9b0d2a5462555a062a34bc08de3e70aae5';
const manifestPath = 'scripts/research/frozen-research-manifest.json';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export function inspectEol(root, commit) {
    if (!/^[a-f0-9]{40}$/.test(commit)) throw Error('Expected exact commit SHA');
    const blob = (ref, file) => execFileSync('git', ['cat-file', 'blob', `${ref}:${file}`], { cwd: root, maxBuffer: 16 << 20 });
    const current = JSON.parse(blob(commit, manifestPath)), historical = JSON.parse(blob(REGISTRATION, manifestPath));
    // Authority/configuration evidence belongs to the named commit, never the working tree.
    const cfg = JSON.parse(blob(commit, 'scripts/research/research-ci.config.json'));
    const proposalPath = 'docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.md';
    // Older baseline commits predate the proposal. Absence is explicit, not current-worktree evidence.
    const proposalExists = execFileSync('git', ['ls-tree', '--name-only', commit, '--', proposalPath], {cwd:root,encoding:'utf8'}).trim() === proposalPath;
    const proposal = proposalExists ? blob(commit, proposalPath).toString('utf8') : null;
    const records = EOL_FILES.map(file => {
        const bytes = blob(commit, file), lf = bytes.toString('utf8').replace(/\r\n/g, '\n');
        const working = fs.readFileSync(path.join(root, file));
        return { file, lfSha256: sha(Buffer.from(lf)), crlfSha256: sha(Buffer.from(lf.replace(/\n/g, '\r\n'))),
            historicalPin: historical.files[file], currentPin: current.files[file],
            committedHasCR: bytes.includes(13), utf8RoundTrip: Buffer.from(bytes.toString('utf8')).equals(bytes),
            sameAsRegistration: bytes.equals(blob(REGISTRATION, file)), workingMatchesCommit: bytes.equals(working),
            override: cfg.frozenOverrides?.[file] ?? null };
    });
    const historicalPinsPreserved = Object.entries(historical.files).every(([file, pin]) => current.files[file] === pin);
    const configured = records.some(r => r.override !== null);
    const baseline = historicalPinsPreserved && !configured && records.every(r => !r.committedHasCR && r.utf8RoundTrip && r.sameAsRegistration && r.workingMatchesCommit && r.currentPin === r.crlfSha256 && r.lfSha256 !== r.currentPin);
    return { schema: 'b3.local-eol-evidence/1', commit, registration: REGISTRATION,
        status: baseline ? 'BASELINE_BLOCKED' : configured ? 'AUTHORITY_REVIEW_REQUIRED' : 'FAIL',
        authority: { proposalAtCommit: proposalExists, proposalStillProposed: proposal === null ? null : proposal.includes('**Status: `PROPOSED`'), correctionConfigured: configured, adoptionVerified: false },
        historicalPinsPreserved, records,
        limitation: 'Configured metadata is not authentic owner adoption. NON_AUTHORITATIVE simulations do not change repository integrity.' };
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    try {
        const root = fileURLToPath(new URL('../../', import.meta.url));
        const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
        const report = inspectEol(root, commit); console.log(JSON.stringify(report, null, 2));
        process.exitCode = report.status === 'FAIL' ? 1 : 2;
    } catch (error) { console.error(error.message); process.exitCode = 1; }
}
