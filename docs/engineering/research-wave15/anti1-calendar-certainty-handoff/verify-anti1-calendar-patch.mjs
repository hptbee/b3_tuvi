#!/usr/bin/env node
/**
 * Deterministic verifier for the Wave 15 Anti 1 Calendar Certainty Propagation Handoff Patch:
 *   docs/engineering/research-wave15/anti1-calendar-certainty-handoff/anti1-calendar-certainty-propagation.patch
 *
 * Verifies:
 *   1. Patch file exists, is non-empty, and uses strictly LF (`\n`, zero `\r\n`) line endings.
 *   2. Every `diff --git` target stays strictly within Anti 1-owned shared natal-cast / chart-digest scope
 *      (`natalCast.js` + `preview/evaluate.js` + M5/M6 digest sites + `m6Fixtures.mjs` + `bench*.mjs`),
 *      leaving `backend/src/engine/normalizeChart.js` untouched so P5 runtime input pin `403af468...`
 *      (`wholeChartDossier.js`) and public `/api/charts/generate` shapes stay 100% intact, with zero
 *      touches to `backend/private/**`, active authority pins, or release ledgers.
 *   3. Zero activation of D-2, D-4, D-5, or D-7, zero lifting of WITHHELD, zero silent convention override,
 *      and presence of both `calendar` certainty propagation (`natalCast.js`) and canonical `chartDigest`
 *      preservation across all inline-hash sites.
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
export const PATCH_PATH = path.join(__dirname, 'anti1-calendar-certainty-propagation.patch');

export const ALLOWED_ANTI1_CALENDAR_PATCH_TARGETS = Object.freeze(new Set([
    'backend/src/knowledge/semantics/interpretationV3/natalCast.js',
    'backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js',
    'backend/src/knowledge/semantics/m6Evidence/index.js',
    'backend/src/knowledge/semantics/m6Successor/index.js',
    'backend/src/knowledge/semantics/m5P3Adapter/index.js',
    'backend/test/helpers/m6Fixtures.mjs',
    'backend/scripts/benchmarkM5P3.mjs',
    'backend/scripts/benchmarkM6Evidence.mjs',
    'backend/scripts/benchUnifiedEvidence.mjs',
]));

export const REQUIRED_ANTI1_CALENDAR_PATCH_TARGETS = Object.freeze([
    'backend/src/knowledge/semantics/interpretationV3/natalCast.js',
    'backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js',
    'backend/src/knowledge/semantics/m6Evidence/index.js',
    'backend/src/knowledge/semantics/m6Successor/index.js',
    'backend/src/knowledge/semantics/m5P3Adapter/index.js',
    'backend/test/helpers/m6Fixtures.mjs',
    'backend/scripts/benchmarkM5P3.mjs',
    'backend/scripts/benchmarkM6Evidence.mjs',
    'backend/scripts/benchUnifiedEvidence.mjs',
]);

const FORBIDDEN_ADDED_PATTERNS = Object.freeze([
    ['d2Adopted-hardcoded-true', /\bd2Adopted\s*:\s*true\b/],
    ['d4Adopted-hardcoded-true', /\bd4Adopted\s*:\s*true\b/],
    ['d5Adopted-hardcoded-true', /\bd5Adopted\s*:\s*true\b/],
    ['d7Adopted-hardcoded-true', /\bd7Adopted\s*:\s*true\b/],
    ['temporalProseAllowed-true', /\btemporalProseAllowed\s*:\s*true\b/],
    ['publicProseAllowed-true', /\bpublicProseAllowed\s*:\s*true\b/],
    ['interpretationAllowed-true', /\binterpretationAllowed\s*:\s*true\b/],
    ['publication-released', /\bpublication\s*:\s*['"]released['"]/i],
    ['netting-true', /\bnetting\s*:\s*true\b/],
    ['silent-computed-override', /certainty\s*:\s*['"]COMPUTED['"]/],
]);

export function parseCalendarPatchTargetsAndAddedLines(patchText) {
    const lines = patchText.split('\n');
    const targets = [];
    const srcAddedLines = [];
    const allAddedLines = [];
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
        if (currentTarget && line.startsWith('+') && !line.startsWith('+++ ')) {
            const entry = { target: currentTarget, lineNumber: i + 1, content: line.slice(1) };
            allAddedLines.push(entry);
            if (currentTarget.startsWith('backend/src/')) {
                srcAddedLines.push(entry);
            }
        }
    }

    return {
        targets: [...new Set(targets)],
        srcAddedLines,
        allAddedLines,
        errors,
    };
}

export function verifyAnti1CalendarPatch({
    repoRoot = REPO_ROOT,
    patchPath = PATCH_PATH,
} = {}) {
    const errors = [];

    if (!fs.existsSync(patchPath)) {
        return {
            ok: false,
            patchPath,
            targets: [],
            gitApplyClean: false,
            patchState: null,
            zeroHoldActivationVerified: false,
            lfOnlyVerified: false,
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

    const parsed = parseCalendarPatchTargetsAndAddedLines(patchText);
    errors.push(...parsed.errors);

    if (parsed.targets.length === 0) {
        errors.push('NO_DIFF_TARGETS_FOUND');
    }

    for (const target of parsed.targets) {
        if (!ALLOWED_ANTI1_CALENDAR_PATCH_TARGETS.has(target)) {
            errors.push(`OUT_OF_SCOPE_PATCH_TARGET:${target}`);
        }
    }

    for (const requiredTarget of REQUIRED_ANTI1_CALENDAR_PATCH_TARGETS) {
        if (!parsed.targets.includes(requiredTarget)) {
            errors.push(`MISSING_REQUIRED_TARGET:${requiredTarget}`);
        }
    }

    for (const entry of parsed.allAddedLines) {
        for (const [label, rx] of FORBIDDEN_ADDED_PATTERNS) {
            if (rx.test(entry.content)) {
                errors.push(`FORBIDDEN_GOVERNANCE_RELAXATION:${label}@${entry.target}:${entry.lineNumber}`);
            }
        }
    }

    const addedByTarget = (target) => parsed.allAddedLines
        .filter((x) => x.target === target)
        .map((x) => x.content)
        .join('\n');

    if (!/\bisB3LunarYearUncertain\b/.test(addedByTarget('backend/src/knowledge/semantics/interpretationV3/natalCast.js'))) {
        errors.push('MISSING_NATAL_CAST_LUNAR_YEAR_UNCERTAINTY_PROPAGATION');
    }
    if (!/\bconversion\.calendar\b/.test(addedByTarget('backend/src/knowledge/semantics/interpretationV3/natalCast.js'))) {
        errors.push('MISSING_NATAL_CAST_CALENDAR_CERTAINTY_PROPAGATION');
    }
    for (const digestTarget of [
        'backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js',
        'backend/src/knowledge/semantics/m6Evidence/index.js',
        'backend/src/knowledge/semantics/m6Successor/index.js',
        'backend/src/knowledge/semantics/m5P3Adapter/index.js',
        'backend/test/helpers/m6Fixtures.mjs',
        'backend/scripts/benchmarkM5P3.mjs',
        'backend/scripts/benchmarkM6Evidence.mjs',
        'backend/scripts/benchUnifiedEvidence.mjs',
    ]) {
        if (!/\bcalendar\s*:\s*_/.test(addedByTarget(digestTarget))) {
            errors.push(`MISSING_CHART_DIGEST_CALENDAR_OMISSION_GUARD:${digestTarget}`);
        }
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
    const result = verifyAnti1CalendarPatch();
    if (!result.ok) {
        console.error(`Anti 1 calendar certainty handoff patch verification FAILED:\n  - ${result.errors.join('\n  - ')}`);
        process.exit(1);
    }
    console.log(
        `Anti 1 calendar certainty handoff patch verification PASSED `
        + `(${result.targets.length} scoped files, patchState=${result.patchState}, LF-only, zero D-2/D-4/D-5/D-7 activation): `
        + result.targets.join(', ')
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main();
}
