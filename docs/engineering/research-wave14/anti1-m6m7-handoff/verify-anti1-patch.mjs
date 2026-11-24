#!/usr/bin/env node
/**
 * Deterministic verifier for the Wave 14 Anti 1 M6/M7 Shared Synthesis Handoff Patch:
 *   docs/engineering/research-wave14/anti1-m6m7-handoff/anti1-shared-synthesis-m6m7.patch
 *
 * Verifies:
 *   1. Patch file exists, is non-empty, and uses strictly LF (`\n`, zero `\r\n`) line endings.
 *   2. Every `diff --git` target stays strictly within Anti 1-owned shared synthesis scope
 *      (`backend/src/interpretation/releasedSynthesis{,Sections}.js` and targeted synthesis tests),
 *      with zero touches to `backend/private/**`, active authority pins, or release ledgers.
 *   3. Zero activation of D-2, D-4, D-5, or D-7, zero lifting of WITHHELD, and presence of both
 *      canonical `DK.D7_LN1` (`MDC-D7/1#D7-LN1`) and 12-palace/chart-wide countervailing fixes.
 *   4. `git apply --check` (pre-apply) or `git apply --reverse --check` (already applied)
 *      succeeds cleanly against the current repository working tree / HEAD.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PATCH_PATH = path.join(__dirname, 'anti1-shared-synthesis-m6m7.patch');

export const ALLOWED_ANTI1_PATCH_TARGETS = Object.freeze(new Set([
    'backend/src/interpretation/releasedSynthesisSections.js',
    'backend/src/interpretation/releasedSynthesis.js',
    'backend/test/releasedSynthesis.test.mjs',
    'backend/test/releasedSynthesisSections.test.mjs',
    'backend/test/releasedSynthesisWave5.test.mjs',
    'backend/test/wave6ProductIntegration.test.mjs',
]));

const FORBIDDEN_SRC_ADDED_PATTERNS = Object.freeze([
    ['d2Adopted-hardcoded-true', /\bd2Adopted\s*:\s*true\b/],
    ['d4Adopted-hardcoded-true', /\bd4Adopted\s*:\s*true\b/],
    ['d5Adopted-hardcoded-true', /\bd5Adopted\s*:\s*true\b/],
    ['d7Adopted-hardcoded-true', /\bd7Adopted\s*:\s*true\b/],
    ['temporalProseAllowed-true', /\btemporalProseAllowed\s*:\s*true\b/],
    ['publicProseAllowed-true', /\bpublicProseAllowed\s*:\s*true\b/],
    ['interpretationAllowed-true', /\binterpretationAllowed\s*:\s*true\b/],
    ['publication-released', /\bpublication\s*:\s*['"]released['"]/i],
    ['netting-true', /\bnetting\s*:\s*true\b/],
]);

export function parsePatchTargetsAndAddedSrcLines(patchText) {
    const lines = patchText.split('\n');
    const targets = [];
    const srcAddedLines = [];
    const errors = [];
    let currentTarget = null;

    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        if (line.startsWith('diff --git ')) {
            const match = /^diff --git a\/(\S+) b\/(\S+)$/.exec(line);
            if (!match) {
                errors.push(`MALFORMED_DIFF_HEADER_AT_LINE_${i + 1}`);
                currentTarget = null;
                continue;
            }
            const [, aPath, bPath] = match;
            if (aPath !== bPath) {
                errors.push(`RENAME_FORBIDDEN:${aPath}->${bPath}`);
            }
            currentTarget = bPath;
            targets.push(bPath);
            continue;
        }
        if (line.startsWith('new file mode') || line.startsWith('deleted file mode')) {
            errors.push(`NEW_OR_DELETED_FILE_FORBIDDEN_IN_PATCH:${currentTarget ?? 'unknown'}`);
            continue;
        }
        if (
            currentTarget
            && currentTarget.startsWith('backend/src/')
            && line.startsWith('+')
            && !line.startsWith('+++ ')
        ) {
            srcAddedLines.push({ target: currentTarget, lineNumber: i + 1, content: line.slice(1) });
        }
    }

    return {
        targets: [...new Set(targets)],
        srcAddedLines,
        errors,
    };
}

export function verifyAnti1HandoffPatch({
    repoRoot = REPO_ROOT,
    patchPath = PATCH_PATH,
} = {}) {
    const errors = [];

    if (!fs.existsSync(patchPath)) {
        return {
            ok: false,
            patchPath,
            targets: [],
            errors: [`MISSING_PATCH_FILE:${patchPath}`],
        };
    }

    const rawBytes = fs.readFileSync(patchPath);
    const patchText = rawBytes.toString('utf8');
    if (patchText.trim().length === 0) {
        errors.push('EMPTY_PATCH_FILE');
    }
    if (patchText.includes('\r')) {
        errors.push('CRLF_DETECTED_IN_PATCH_FILE');
    }

    const parsed = parsePatchTargetsAndAddedSrcLines(patchText);
    errors.push(...parsed.errors);

    if (parsed.targets.length === 0) {
        errors.push('NO_DIFF_TARGETS_FOUND');
    }

    for (const target of parsed.targets) {
        if (!ALLOWED_ANTI1_PATCH_TARGETS.has(target)) {
            errors.push(`OUT_OF_SCOPE_PATCH_TARGET:${target}`);
        }
    }

    if (!parsed.targets.includes('backend/src/interpretation/releasedSynthesisSections.js')) {
        errors.push('MISSING_REQUIRED_TARGET:backend/src/interpretation/releasedSynthesisSections.js');
    }

    for (const entry of parsed.srcAddedLines) {
        for (const [label, rx] of FORBIDDEN_SRC_ADDED_PATTERNS) {
            if (rx.test(entry.content)) {
                errors.push(`FORBIDDEN_GOVERNANCE_RELAXATION:${label}@${entry.target}:${entry.lineNumber}`);
            }
        }
    }

    const joinedSrcAdditions = parsed.srcAddedLines.map((x) => x.content).join('\n');
    if (!/\bD7_LN1\b|MDC-D7\/1#D7-LN1/.test(joinedSrcAdditions)) {
        errors.push('MISSING_D7_LN1_CANONICAL_KEY_REMEDIATION');
    }
    if (!/\btamPhuongTuChinhByPalace\b/.test(joinedSrcAdditions)) {
        errors.push('MISSING_12_PALACE_TPTC_COUNTERVAILING_REMEDIATION');
    }
    if (!/\bchartWideCountervailingPairs\b/.test(joinedSrcAdditions)) {
        errors.push('MISSING_CHART_WIDE_COUNTERVAILING_REMEDIATION');
    }

    let gitApplyClean = false;
    let patchState = null;
    try {
        execFileSync('git', ['apply', '--check', patchPath], {
            cwd: repoRoot,
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        gitApplyClean = true;
        patchState = 'PRE_APPLY_CLEAN';
    } catch (forwardErr) {
        try {
            execFileSync('git', ['apply', '--reverse', '--check', patchPath], {
                cwd: repoRoot,
                stdio: ['ignore', 'pipe', 'pipe'],
            });
            gitApplyClean = true;
            patchState = 'ALREADY_APPLIED';
        } catch {
            const stderr = forwardErr?.stderr ? String(forwardErr.stderr).trim() : (forwardErr?.message ?? 'UNKNOWN_GIT_APPLY_ERROR');
            errors.push(`GIT_APPLY_CHECK_FAILED:${stderr}`);
        }
    }

    return {
        ok: errors.length === 0 && gitApplyClean,
        patchPath: path.relative(repoRoot, patchPath).replace(/\\/g, '/'),
        targets: parsed.targets,
        gitApplyClean,
        patchState,
        zeroHoldActivationVerified: !errors.some((e) => e.startsWith('FORBIDDEN_GOVERNANCE_RELAXATION:')),
        lfOnlyVerified: !patchText.includes('\r'),
        errors,
    };
}

function main() {
    const result = verifyAnti1HandoffPatch();
    if (!result.ok) {
        console.error(`Anti 1 M6/M7 handoff patch verification FAILED:\n  - ${result.errors.join('\n  - ')}`);
        process.exit(1);
    }
    console.log(
        `Anti 1 M6/M7 handoff patch verification PASSED `
        + `(${result.targets.length} scoped files, patchState=${result.patchState}, LF-only, zero D-2/D-4/D-5/D-7 activation): `
        + result.targets.join(', ')
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main();
}
