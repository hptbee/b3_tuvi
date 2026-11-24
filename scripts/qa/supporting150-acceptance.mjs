// Read-only acceptance runner. Output is metadata only, even when child tests fail.
import { spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getStarById } from '../../backend/src/engine/starCatalog.js';
import { unitIdOf } from '../../backend/src/knowledge/v3Release/v3Content.js';

class AcceptanceError extends Error {}

const root = fileURLToPath(new URL('../../', import.meta.url));
const artifactPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const suite = (...files) => ['--test', '--test-reporter=tap', ...files.map(file => `backend/test/${file}.test.mjs`)];
const checks = {
    inventory: ['scripts/qa/audit-supporting-150-inventory.mjs'],
    ownerPath: ['--test', '--test-reporter=tap', 'scripts/qa/supporting-150-owner-path.test.mjs'],
    canonicalWitnesses: ['scripts/release/check-supporting-witnesses.mjs'],
    artifact: ['backend/scripts/buildV3Release.mjs', '--check'],
    candidateFixtures: suite('anti3Supporting150PartitionAndWitnesses', 'anti3Supporting150BatchesQ1Q2', 'anti3Supporting150BatchesQ3Q4AndHandoff'),
    candidateGates: ['--test', '--test-reporter=tap', 'scripts/release/preflight-supporting-batches.test.mjs', 'scripts/release/supporting-candidate-release-qa.test.mjs', 'scripts/release/preflight-supporting-remediation.test.mjs'],
    authority: suite('domainAuthorityV2', 'domainAuthorityV2Wiring', 'supportingWave8BlockerBoundaries', 'supportingWave9SupctxEvidence'),
    releasedRuntime: suite('supportingToanThuSupCtxW7', 'v3Wave75ReleaseIntegrity.integration', 'supporting150PublicAcceptance.integration'),
    privacy: suite('apiPrivacy.integration', 'logPrivacy.integration')
};

function inventory(bytes) {
    const candidates = JSON.parse(bytes).candidates;
    const released = new Map();
    const supporting = new Set();
    const seen = new Set();
    for (const item of candidates) {
        const id = unitIdOf(item.candidateId);
        if (seen.has(id)) throw new AcceptanceError(`DUPLICATE_RELEASE_UNIT:${id}`);
        seen.add(id);
        if (item.publication === 'released') {
            const { starId, palace } = item.publicContent;
            const star = getStarById(starId);
            if (!star || typeof palace !== 'string') throw new AcceptanceError(`INVALID_RELEASE_CELL:${id}`);
            if (star.category === 'phu_tinh') supporting.add(`${starId}:${palace}`);
            released.set(id, item.contentDigest);
        } else if (item.publication !== 'withheld') throw new AcceptanceError(`UNKNOWN_PUBLICATION:${id}`);
    }
    return { released, supporting, units: candidates.length };
}

function main(args) {
    if (args.length !== 1 || args.some(arg => !arg.startsWith('--compare=') || arg.length === 10)) {
        throw new AcceptanceError('Usage: node scripts/qa/supporting150-acceptance.mjs --compare=<known-good Git ref>');
    }
    const sha = git('rev-parse', 'HEAD');
    const clean = () => git('rev-parse', 'HEAD') === sha && !git('status', '--porcelain', '--untracked-files=normal');
    if (!clean()) throw new AcceptanceError('Use a checkout with clean files for exact revision evidence');
    const base = git('rev-parse', '--verify', '--end-of-options', `${args[0].slice(10)}^{commit}`);
    if (spawnSync('git', ['merge-base', '--is-ancestor', base, sha], { cwd: root, stdio: 'ignore' }).status !== 0) {
        throw new AcceptanceError('The comparison revision must be an ancestor of HEAD');
    }
    const bytes = readFileSync(resolve(root, artifactPath));
    const current = inventory(bytes);
    const previous = inventory(git('show', `${base}:${artifactPath}`));
    const report = {
        schema: 'b3.supporting-acceptance/1', sha, compareSha: base,
        artifactSha256: createHash('sha256').update(bytes).digest('hex'),
        coverage: { supportingCells: current.supporting.size, supportingUniverse: 948, totalReleased: current.released.size, totalUnits: current.units },
        comparison: {
            addedCells: [...current.supporting].filter(cell => !previous.supporting.has(cell)).sort(),
            removedCells: [...previous.supporting].filter(cell => !current.supporting.has(cell)).sort(),
            missingReleasedUnits: [...previous.released.keys()].filter(id => !current.released.has(id)).sort(),
            changedReleasedDigests: [...previous.released].filter(([id, digest]) => current.released.has(id) && current.released.get(id) !== digest).map(([id]) => id).sort()
        },
        checks: {},
        checkoutStable: false
    };
    for (const [name, command] of Object.entries(checks)) {
        const started = Date.now();
        const result = spawnSync(process.execPath, command, { cwd: root, stdio: ['ignore', command[0] === '--test' ? 'pipe' : 'ignore', 'ignore'], encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: 300_000 });
        const skipMatches = [...(result.stdout ?? '').matchAll(/^# skipped (\d+)$/gm)];
        const skipped = skipMatches.length ? Number(skipMatches.at(-1)[1]) : null;
        report.checks[name] = {
            status: result.status !== 0 ? 'FAIL' : skipped > 0 ? 'PARTIAL' : 'PASS', skipped, command: ['node', ...command],
            exitCode: result.status, signal: result.signal, error: result.error?.code ?? null, durationMs: Date.now() - started
        };
    }
    report.checkoutStable = clean();
    console.log(JSON.stringify(report, null, 2));
    if (!report.checkoutStable || Object.values(report.checks).some(check => check.status !== 'PASS') ||
        report.comparison.missingReleasedUnits.length || report.comparison.changedReleasedDigests.length ||
        report.comparison.removedCells.length) process.exitCode = 1;
}

try { main(process.argv.slice(2)); }
catch (error) {
    console.error(JSON.stringify({ status: 'FAIL', error: error instanceof AcceptanceError ? error.message : error.code ?? 'ACCEPTANCE_INPUT_ERROR' }));
    process.exitCode = 1;
}
