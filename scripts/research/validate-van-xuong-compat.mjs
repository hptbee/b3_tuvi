#!/usr/bin/env node
// Read-only successor to the frozen, checkpoint-bound proposal validator.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { sha256Hex } from '../../backend/src/knowledge/stars/starContent.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const HISTORICAL_BASELINE = '17740e17732b999b3690896dc0cf03f659fee72c';
export const PROPOSAL_CHECKPOINT = '161bd35550733a632d677f2b1aebb7cf57dd9443';
const PROPOSAL_PATH = 'docs/knowledge/research/van-xuong-editorial-revision-v2/EDITORIAL_PROPOSAL.json';
const PROPOSAL_DIR = path.posix.dirname(PROPOSAL_PATH);
// Only governance pins may drift in current mode. Research, wording, source and evidence pins remain live checks.
const GOVERNANCE_PINS = Object.freeze([
    'docs/knowledge/releases/supporting-stars-v1/review-ledger.json',
    'docs/knowledge/releases/star-library-v2/review-ledger.json',
    'docs/knowledge/releases/authorized-reviewers.json',
    'backend/src/knowledge/stars/supporting-star-release.v1.json',
    'backend/src/knowledge/stars/star-release.v2.json'
]);
const BUILDERS = ['backend/scripts/buildStarRelease.mjs', 'backend/scripts/buildContextualRelease.mjs'];
const lf = (text) => text.replace(/\r\n/g, '\n');
const git = (args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const historical = (file) => lf(git(['show', `${HISTORICAL_BASELINE}:${file}`]));

function currentText(root, relative) {
    let file = path.resolve(root);
    for (const part of relative.split('/')) {
        file = path.join(file, part);
        if (fs.lstatSync(file).isSymbolicLink()) throw new Error(`Symbolic link refused: ${relative}`);
    }
    if (!fs.lstatSync(file).isFile()) throw new Error(`Regular file required: ${relative}`);
    return lf(fs.readFileSync(file, 'utf8'));
}

function proposalFiles(root, relative = PROPOSAL_DIR) {
    const result = [];
    for (const entry of fs.readdirSync(path.join(root, relative), { withFileTypes: true })) {
        const file = `${relative}/${entry.name}`;
        if (entry.isDirectory()) result.push(...proposalFiles(root, file));
        else result.push(file); // links and non-regular files fail currentText below
    }
    return result.sort();
}

/** root is for isolated test copies; the CLI always validates this checkout and exposes no root/write flags. */
export async function validateVanXuongCompatibility({ root = ROOT, mode = 'current' } = {}) {
    const result = {
        mode, proposalCheckpoint: PROPOSAL_CHECKPOINT, historicalBaseline: HISTORICAL_BASELINE,
        proposalStatus: 'PROPOSAL_ONLY', historicalGovernanceDrift: [], currentArtifactChecks: [], problems: []
    };
    if (!['current', 'historical'].includes(mode)) {
        result.problems.push('Mode must be current or historical');
        return result;
    }
    try {
        // Protect every frozen file, including the validator itself, with the immutable original proposal commit.
        const frozenPaths = git(['ls-tree', '-r', '--name-only', PROPOSAL_CHECKPOINT, '--', PROPOSAL_DIR]).trim().split('\n').filter(Boolean).sort();
        if (!frozenPaths.length || !isDeepStrictEqual(proposalFiles(root), frozenPaths)) throw new Error('Frozen proposal path set changed');
        for (const file of frozenPaths) {
            if (currentText(root, file) !== lf(git(['show', `${PROPOSAL_CHECKPOINT}:${file}`]))) throw new Error(`Frozen proposal changed: ${file}`);
        }
        // Do not execute the frozen validator before its integrity has been checked.
        // Test roots contain data copies; the executable module always comes from this verified checkout.
        if (path.resolve(root) !== ROOT) {
            const validator = `${PROPOSAL_DIR}/validate-proposal.mjs`;
            if (currentText(ROOT, validator) !== lf(git(['show', `${PROPOSAL_CHECKPOINT}:${validator}`]))) throw new Error('Frozen executable validator changed');
        }
        const { validateProposal } = await import('../../docs/knowledge/research/van-xuong-editorial-revision-v2/validate-proposal.mjs');
        const proposal = parseStrictJson(currentText(root, PROPOSAL_PATH));
        if (proposal.baseline !== HISTORICAL_BASELINE) throw new Error('Historical baseline changed');
        const historicalCache = new Map();
        const atBaseline = (file) => {
            if (!historicalCache.has(file)) historicalCache.set(file, historical(file));
            return historicalCache.get(file);
        };
        const read = (file) => {
            if (file.startsWith(`${PROPOSAL_DIR}/`)) return currentText(root, file);
            return mode === 'historical' || GOVERNANCE_PINS.includes(file) ? atBaseline(file) : currentText(root, file);
        };
        result.problems.push(...validateProposal(proposal, { read }));
        if (mode === 'current') {
            for (const file of GOVERNANCE_PINS) {
                const oldText = atBaseline(file);
                const newText = currentText(root, file);
                if (oldText !== newText) result.historicalGovernanceDrift.push({
                    path: file, historicalSha256: sha256Hex(oldText), currentSha256: sha256Hex(newText)
                });
            }
        }
    } catch (error) {
        result.problems.push(`Historical/proposal integrity failed: ${error.message}`);
    }
    if (mode === 'current') {
        // Execute the canonical read-only CLI, including its ledger, symlink, timestamp and stale-artifact checks.
        // Always check all three libraries; no publication count is fixed here.
        for (const builder of BUILDERS) {
            const run = spawnSync(process.execPath, [path.join(ROOT, builder), '--check'], {
                cwd: root, env: { ...process.env, STAR_RELEASE_ROOT: path.resolve(root) },
                encoding: 'utf8', timeout: 120_000, maxBuffer: 4 * 1024 * 1024, windowsHide: true
            });
            const ok = !run.error && run.status === 0;
            result.currentArtifactChecks.push({ builder, status: ok ? 'PASS' : 'FAIL' });
            if (!ok) {
                result.problems.push(`Current artifact check failed: ${builder}`);
                result.problems.push(...(run.stderr || '').split(/\r?\n/).filter((line) => line.startsWith('FAIL ')));
            }
        }
    }
    return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const args = process.argv.slice(2);
    if (args.length !== 1 || !['--historical', '--current'].includes(args[0])) {
        console.error('Usage: node scripts/research/validate-van-xuong-compat.mjs --historical|--current (read-only)');
        process.exitCode = 1;
    } else {
        const result = await validateVanXuongCompatibility({ mode: args[0].slice(2) });
        console.log(JSON.stringify(result, null, 2));
        if (result.problems.length) process.exitCode = 1;
    }
}
