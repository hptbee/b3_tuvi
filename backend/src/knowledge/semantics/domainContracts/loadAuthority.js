// Thin filesystem reader for the domain-contract gate. The only file in this directory (besides m3Units.js) that touches fs.
// It READS adoption records and contract texts under the repository root; it never writes, creates or "repairs" a record.
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveDomainContractAuthority } from './authority.js';

const DEFAULT_ROOT = new URL('../../../../../', import.meta.url);

export function repositoryRoot() { return fileURLToPath(DEFAULT_ROOT); }

/** readText(rel) -> string | null, confined to `root`. Missing file (ENOENT) is null; any other error is also null (fail closed). */
export function fileReader(root) {
    const base = resolve(root);
    return (rel) => {
        if (typeof rel !== 'string' || rel === '' || rel.includes('\0')) return null;
        const full = resolve(base, rel);
        if (full !== base && !full.startsWith(base + sep)) return null;
        try { return readFileSync(full, 'utf8'); } catch { return null; }
    };
}

/**
 * The production entry point: resolve the authority from the records on disk. `now` is a number (ms); the default reads the clock
 * here, at the boundary, so authority.js stays pure. There is no environment variable, flag or option that opens the gate.
 */
export function loadDomainContractAuthority(root = repositoryRoot(), now = Date.now()) {
    return resolveDomainContractAuthority({ readText: fileReader(root), now });
}
