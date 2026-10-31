#!/usr/bin/env node
// Trust-root manifest helpers. Dependency-free single file (node: builtins only) so an owner can extract it from a
// trusted commit:  git show $KNOWN_GOOD:scripts/trust/trust-roots.mjs > trust-roots.mjs
//
// Usage:
//   node trust-roots.mjs --pathspec [--manifest <file>]   print one git pathspec per line
//
// The manifest (scripts/trust/trust-roots.json, schema b3.trust-roots/1) must be read from the TRUSTED BASE, never from
// the head being judged. These helpers are pure: they take manifest text/objects and never touch the repository.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Compare realpaths so the CLI also runs when invoked through a junction/symlink/8.3 path.
function isMain() {
    if (!process.argv[1]) return false;
    try { return realpathSync.native(fileURLToPath(import.meta.url)) === realpathSync.native(process.argv[1]); } catch { return false; }
}

export const SCHEMA = 'b3.trust-roots/1';

function normPath(p) {
    if (typeof p !== 'string' || p === '') throw new Error('TRUST_ROOTS_INVALID: empty or non-string path');
    let s = p.replace(/\\/g, '/');
    while (s.startsWith('./')) s = s.slice(2);
    if (s.startsWith('/') || /^[A-Za-z]:/.test(s)) throw new Error(`TRUST_ROOTS_INVALID: absolute path ${p}`);
    if (s.split('/').includes('..')) throw new Error(`TRUST_ROOTS_INVALID: path escapes repository ${p}`);
    if (/[*?\[\]\0]/.test(s)) throw new Error(`TRUST_ROOTS_INVALID: glob characters not allowed in ${p}`);
    return s;
}

/** Parse and validate manifest text. Throws on any malformation (fail closed). */
export function loadTrustRoots(text) {
    let m;
    try { m = JSON.parse(text); } catch (e) { throw new Error(`TRUST_ROOTS_INVALID: not JSON (${e.message})`); }
    if (!m || typeof m !== 'object' || m.schema !== SCHEMA) throw new Error(`TRUST_ROOTS_INVALID: schema must be ${SCHEMA}`);
    if (!Array.isArray(m.roots) || m.roots.length === 0) throw new Error('TRUST_ROOTS_INVALID: roots must be a non-empty array');
    const roots = m.roots.map((r) => {
        if (!r || typeof r !== 'object') throw new Error('TRUST_ROOTS_INVALID: root entry not an object');
        if (r.kind !== 'dir' && r.kind !== 'file') throw new Error(`TRUST_ROOTS_INVALID: kind of ${r.path}`);
        let path = normPath(r.path);
        if (r.kind === 'dir' && !path.endsWith('/')) path += '/';
        if (r.kind === 'file' && path.endsWith('/')) throw new Error(`TRUST_ROOTS_INVALID: file root ends with slash ${r.path}`);
        return { ...r, path };
    });
    const list = (k) => {
        const v = m[k] ?? [];
        if (!Array.isArray(v)) throw new Error(`TRUST_ROOTS_INVALID: ${k} must be an array`);
        return v;
    };
    const immutableRecords = list('immutableRecords').map((p) => {
        const n = normPath(p);
        return n.endsWith('/') ? n : `${n}/`;
    });
    const authorityLoaders = list('authorityLoaders').map(normPath);
    const testExempt = list('testExempt').map((p) => {
        if (typeof p !== 'string' || p === '') throw new Error('TRUST_ROOTS_INVALID: testExempt entry');
        return p.replace(/\\/g, '/');
    });
    return { schema: m.schema, purpose: m.purpose, roots, immutableRecords, authorityLoaders, testExempt };
}

function pathCovers(root, p) {
    return root.kind === 'dir' ? p.startsWith(root.path) || `${p}/` === root.path : p === root.path;
}

/** Is repo-relative `path` under any trust root? */
export function covered(path, manifest) {
    const p = normPath(path);
    return manifest.roots.some((r) => pathCovers(r, p));
}

/** Is `path` under an immutableRecords root? */
export function isImmutableRecord(path, manifest) {
    const p = normPath(path);
    return manifest.immutableRecords.some((d) => p.startsWith(d));
}

/** Test files are exempt from the importer audit only. Entries: prefix ("backend/test/") or suffix glob ("*.test.mjs"). */
export function isTestExempt(path, manifest) {
    const p = normPath(path);
    return manifest.testExempt.some((e) => (e.startsWith('*') ? p.endsWith(e.slice(1)) : p.startsWith(e)));
}

/** One git pathspec per entry, in manifest order; roots already covered by another (different) root are omitted. */
export function pathspec(manifest) {
    const out = [];
    for (const r of manifest.roots) {
        const redundant = manifest.roots.some((o) => o !== r && o.kind === 'dir' && o.path !== r.path && r.path.startsWith(o.path));
        if (redundant) continue;
        const spec = r.kind === 'dir' ? r.path.replace(/\/$/, '') : r.path;
        if (!out.includes(spec)) out.push(spec);
    }
    return out;
}

if (isMain()) {
    const args = process.argv.slice(2);
    if (args.includes('--pathspec')) {
        const i = args.indexOf('--manifest');
        const file = i >= 0 ? args[i + 1] : fileURLToPath(new URL('./trust-roots.json', import.meta.url));
        try {
            process.stdout.write(`${pathspec(loadTrustRoots(readFileSync(file, 'utf8'))).join('\n')}\n`);
        } catch (e) {
            console.error(`FAIL ${e.message}`);
            process.exit(1);
        }
    } else {
        console.error('usage: node trust-roots.mjs --pathspec [--manifest <file>]');
        process.exit(2);
    }
}
