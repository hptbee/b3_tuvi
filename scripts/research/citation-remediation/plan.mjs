#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildCitationPlan, INVENTORY } from './planner.mjs';
import { DEFAULT_REPO_ROOT } from '../../../backend/src/knowledge/projection/researchInputs.js';

export function parseArguments(args) {
    const options = new Map();
    const values = ['--source', '--packet', '--file', '--strategy', '--repo-root', '--inventory', '--out'];
    for (let i = 0; i < args.length; i++) {
        const key = args[i];
        if (options.has(key)) throw new Error('citation plan: duplicate option');
        if (key === '--dry-run') options.set(key, true);
        else if (values.includes(key)) {
            const value = args[++i];
            if (!value || value.startsWith('-') || value.includes('\0')) throw new Error('citation plan: missing option value');
            options.set(key, value);
        } else throw new Error('citation plan: unsupported option');
    }
    const out = options.get('--out');
    if (out !== undefined && !/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}\.json$/.test(out)) throw new Error('citation plan: --out requires a plain JSON filename');
    return { repoRoot: path.resolve(options.get('--repo-root') ?? DEFAULT_REPO_ROOT), inventoryPath: options.get('--inventory') ?? INVENTORY,
        ...Object.fromEntries(['source', 'packet', 'file', 'strategy'].filter(k => options.has(`--${k}`)).map(k => [k, options.get(`--${k}`)])), out };
}

function writeGenerated(root, filename, plan) {
    // Only ignored local output is supported. Reject symlinks at every existing component, even inside the repo.
    let dir = fs.realpathSync(root);
    for (const segment of ['.b3', 'generated', 'citation-remediation']) {
        dir = path.join(dir, segment);
        if (fs.existsSync(dir)) {
            if (fs.lstatSync(dir).isSymbolicLink() || !fs.statSync(dir).isDirectory()) throw new Error('citation plan: unsafe generated output directory');
        } else fs.mkdirSync(dir);
    }
    const target = path.join(dir, filename);
    // Exclusive creation refuses any pre-existing file or symlink. No destructive/write migration mode exists.
    const fd = fs.openSync(target, 'wx');
    try { fs.writeFileSync(fd, `${JSON.stringify(plan, null, 2)}\n`); }
    finally { fs.closeSync(fd); }
    return `.b3/generated/citation-remediation/${filename}`;
}

export function run(args = process.argv.slice(2), log = console.log) {
    const { out, ...options } = parseArguments(args);
    const plan = buildCitationPlan(options);
    const output = out ? writeGenerated(options.repoRoot, out, plan) : null;
    log(JSON.stringify({ mode: plan.mode, ...plan.summary, output, transformationAuthorized: false }, null, 2));
    return 0;
}
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
    try { process.exitCode = run(); }
    catch (error) {
        // Parser errors can contain source snippets; never print them into logs.
        console.error(error.message.startsWith('citation plan:') ? error.message : 'citation plan: unable to read, parse, or create the requested input/output');
        process.exitCode = 1;
    }
}
