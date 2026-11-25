#!/usr/bin/env node
// Fail-Closed Autonomous Authority CLI (Wave 16).
// Defaults to --mode=dry-run. Never auto-mutates adoption/v2/, adoptionPins.v2.json, v3Runtime.js, or v3-release.v1.json.
// Exit codes:
//   0 = AUTO_EXECUTE (or --validate-delegation structural PASS when proposed/active)
//   2 = OWNER_REQUIRED (fail-closed escalation to Owner)
//   1 = HARD_BLOCK or invalid arguments / unparseable JSON

import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    DECISION_CLASS,
    validateDelegationContract,
    runStagedAutonomousExecutor,
} from '../../backend/src/knowledge/semantics/autonomousAuthority/index.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function isMain() {
    if (!process.argv[1]) return false;
    try {
        return realpathSync.native(fileURLToPath(import.meta.url)) === realpathSync.native(process.argv[1]);
    } catch {
        return false;
    }
}

export function parseCliArgs(argv) {
    const out = {
        mode: 'dry-run',
        delegationPath: null,
        revocationsPath: null,
        requestPath: null,
        repoStatePath: null,
        receiptsPath: null,
        bundlePath: null,
        nowIso: '2026-11-25T00:00:00Z',
        writeAudit: false,
        validateDelegationOnly: false,
        help: false,
    };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--help' || arg === '-h') {
            out.help = true;
        } else if (arg.startsWith('--mode=')) {
            out.mode = arg.slice('--mode='.length);
        } else if (arg === '--mode') {
            out.mode = argv[++i] ?? '';
        } else if (arg.startsWith('--delegation=')) {
            out.delegationPath = arg.slice('--delegation='.length);
        } else if (arg === '--delegation') {
            out.delegationPath = argv[++i] ?? null;
        } else if (arg.startsWith('--revocations=')) {
            out.revocationsPath = arg.slice('--revocations='.length);
        } else if (arg === '--revocations') {
            out.revocationsPath = argv[++i] ?? null;
        } else if (arg.startsWith('--request=')) {
            out.requestPath = arg.slice('--request='.length);
        } else if (arg === '--request') {
            out.requestPath = argv[++i] ?? null;
        } else if (arg.startsWith('--repo-state=')) {
            out.repoStatePath = arg.slice('--repo-state='.length);
        } else if (arg === '--repo-state') {
            out.repoStatePath = argv[++i] ?? null;
        } else if (arg.startsWith('--receipts=')) {
            out.receiptsPath = arg.slice('--receipts='.length);
        } else if (arg === '--receipts') {
            out.receiptsPath = argv[++i] ?? null;
        } else if (arg.startsWith('--bundle=')) {
            out.bundlePath = arg.slice('--bundle='.length);
        } else if (arg === '--bundle') {
            out.bundlePath = argv[++i] ?? null;
        } else if (arg.startsWith('--now=')) {
            out.nowIso = arg.slice('--now='.length);
        } else if (arg === '--now') {
            out.nowIso = argv[++i] ?? '';
        } else if (arg === '--write-audit') {
            out.writeAudit = true;
        } else if (arg === '--validate-delegation') {
            out.validateDelegationOnly = true;
        } else {
            throw new Error(`CLI_UNKNOWN_ARGUMENT: ${arg}`);
        }
    }
    return out;
}

function readJsonFile(pathOrNull) {
    if (!pathOrNull) return null;
    const abs = resolve(ROOT, pathOrNull);
    return JSON.parse(readFileSync(abs, 'utf8'));
}

export function executeCli(argv) {
    let parsed;
    try {
        parsed = parseCliArgs(argv);
    } catch (err) {
        return {
            exitCode: 1,
            output: {
                status: 'CLI_ERROR',
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                error: err.message,
            },
        };
    }

    if (parsed.help) {
        return {
            exitCode: 0,
            output: {
                usage: 'node scripts/trust/autonomous-authority-cli.mjs [--mode=dry-run|check|plan] [--bundle=<json> | --delegation=<json> --revocations=<json> --request=<json> --repo-state=<json> --receipts=<json>] [--now=<ISO-8601-UTC>] [--validate-delegation] [--write-audit]',
                defaultMode: 'dry-run',
                failClosed: true,
            },
        };
    }

    if (!['dry-run', 'check', 'plan'].includes(parsed.mode)) {
        return {
            exitCode: 1,
            output: {
                status: 'CLI_ERROR',
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                error: `Unsupported mode: ${String(parsed.mode)} (must be dry-run, check, or plan)`,
            },
        };
    }

    try {
        if (parsed.validateDelegationOnly) {
            if (!parsed.delegationPath) {
                return {
                    exitCode: 1,
                    output: {
                        status: 'CLI_ERROR',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        error: '--validate-delegation requires --delegation=<path>',
                    },
                };
            }
            const rawText = readFileSync(resolve(ROOT, parsed.delegationPath), 'utf8');
            const validation = validateDelegationContract(rawText);
            return {
                exitCode: validation.valid ? 0 : 1,
                output: {
                    mode: parsed.mode,
                    validateDelegationOnly: true,
                    valid: validation.valid,
                    status: validation.status,
                    isProposed: validation.isProposed,
                    canAutoExecute: validation.canAutoExecute,
                    problems: validation.problems,
                },
            };
        }

        let bundle = null;
        if (parsed.bundlePath) {
            bundle = readJsonFile(parsed.bundlePath);
        }

        const delegation = bundle?.delegation ?? readJsonFile(parsed.delegationPath);
        let revocations = bundle?.revocations ?? readJsonFile(parsed.revocationsPath);
        if (!revocations) {
            const relRevPath = delegation?.validity?.revocationRegistryPath;
            if (typeof relRevPath !== 'string' || !relRevPath.trim() || relRevPath.includes('..') || relRevPath.startsWith('/')) {
                return {
                    exitCode: 1,
                    output: {
                        status: 'REVOCATION_REGISTRY_MISSING',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        error: 'REVOCATION_REGISTRY_MISSING: No --revocations supplied and delegation.validity.revocationRegistryPath is missing or invalid',
                    },
                };
            }
            const absRevPath = resolve(ROOT, relRevPath);
            const relCheck = relative(ROOT, absRevPath).replace(/\\/g, '/');
            if (relCheck.startsWith('..') || !existsSync(absRevPath)) {
                return {
                    exitCode: 1,
                    output: {
                        status: 'REVOCATION_REGISTRY_MISSING',
                        decisionClass: DECISION_CLASS.HARD_BLOCK,
                        error: `REVOCATION_REGISTRY_MISSING: Revocation registry file not found at ${relRevPath}`,
                    },
                };
            }
            revocations = JSON.parse(readFileSync(absRevPath, 'utf8'));
        }
        const actionRequest = bundle?.actionRequest ?? readJsonFile(parsed.requestPath);
        const repoState = bundle?.repoState ?? readJsonFile(parsed.repoStatePath);
        const receipts = bundle?.receipts ?? readJsonFile(parsed.receiptsPath);
        const nowIso = bundle?.nowIso ?? parsed.nowIso;

        const result = runStagedAutonomousExecutor({
            delegation,
            revocations,
            actionRequest,
            repoState,
            receipts,
            nowIso,
            mode: parsed.mode,
            writeAudit: parsed.writeAudit,
            repoRoot: ROOT,
        });

        return {
            exitCode: result.exitCode,
            output: result,
        };
    } catch (err) {
        return {
            exitCode: 1,
            output: {
                status: 'CLI_ERROR',
                decisionClass: DECISION_CLASS.HARD_BLOCK,
                error: err.message,
            },
        };
    }
}

if (isMain()) {
    const { exitCode, output } = executeCli(process.argv.slice(2));
    process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
    process.exit(exitCode);
}
