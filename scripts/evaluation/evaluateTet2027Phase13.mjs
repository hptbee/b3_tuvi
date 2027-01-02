#!/usr/bin/env node
// Phase 13D draft: explicitly non-holdout input preflight or isolated diagnostic.
// No defaults that accidentally trigger full Phase 13A/holdout evaluation.
// No write-to-baseline or final-gate claim before P13C-06 accepted evidence.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { verifyTetArchiveAndPrepare } from './phase13TetProtocol.mjs';

export function parseTetArgs(argv) {
  if (argv.length === 1 && argv[0] === '--prepare') return { mode: 'prepare' };
  if (argv[0] !== '--diagnose') throw new Error('Use --prepare or --diagnose --expected-head <sha> [--workers 1..4]');
  const result = { mode: 'diagnose', workers: 2 };
  const seen = new Set();
  for (let i = 1; i < argv.length; i += 2) {
    const opt = argv[i], value = argv[i + 1];
    if (seen.has(opt)) throw new Error('Duplicate argument');
    seen.add(opt);
    if (opt === '--expected-head' && /^[a-f0-9]{40}$/.test(value ?? '')) result.expectedHead = value;
    else if (opt === '--workers' && /^[1-4]$/.test(value ?? '')) result.workers = Number(value);
    else throw new Error('Invalid Tet diagnostic argument: ' + opt);
  }
  if (!result.expectedHead) throw new Error('--expected-head required');
  return result;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseTetArgs(argv);
  if (args.mode === 'prepare') return verifyTetArchiveAndPrepare();
  // Dynamic import ONLY for explicitly requested runtime diagnostic;
  // the historical multi-cohort runner's CLI is not invoked.
  const { runPhase13TetOnly } = await import('./evaluatePhase13.mjs');
  return runPhase13TetOnly(args);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().then(result => console.log(JSON.stringify(result, null, 2))).catch(err => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
