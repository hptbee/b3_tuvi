// Build or verify the research-only knowledge projection.
//   npm run knowledge:project --prefix backend          build, validate, write atomically
//   npm run knowledge:project:check --prefix backend    rebuild twice in memory; compare with the artifact if present
// Options: --version <1|2> (default 1; V2 adds only Wave 3 formation evidence), --out <file> (default backend/data/knowledge/research-projection.v1.json), --repo-root <dir> (tests),
//          --trust-base <commit> (base-anchored trust like research CI; default RESEARCH_CI_BASE, else working-tree self-attested).
// Never touches SQLite or any public meaning data. A failed build exits 1 and leaves the previous artifact untouched.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { readProjectionArtifact, serializeProjection, validateProjection, writeProjectionAtomic } from '../src/knowledge/projection/projectionArtifact.js';

const backendRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_OUT = path.join(backendRoot, 'data', 'knowledge', 'research-projection.v1.json');

function option(args, name) {
    const i = args.indexOf(name);
    if (i === -1) return undefined;
    const value = args[i + 1];
    if (!value || value.startsWith('--')) throw new Error(`${name} needs a value`);
    return value;
}

function summary(projection) {
    return { formatVersion: projection.formatVersion, contentDigest: projection.contentDigest, trust: projection.inputs.trust, counts: projection.counts, ...(projection.formationEvidence ? { formationEvidenceCounts: projection.formationEvidence.counts } : {}) };
}

export function run(args = process.argv.slice(2), log = console.log) {
    const version = Number(option(args, '--version') || '1');
    const out = path.resolve(option(args, '--out') || (version === 2 ? path.join(backendRoot, 'data', 'knowledge', 'research-projection.v2.json') : DEFAULT_OUT));
    const repoRoot = option(args, '--repo-root');
    const trustBase = option(args, '--trust-base');
    const build = () => buildResearchProjection({
        version,
        ...(repoRoot ? { repoRoot: path.resolve(repoRoot) } : {}),
        ...(trustBase ? { trustBase } : {})
    }).projection;

    const projection = build();
    const check = validateProjection(projection);
    if (!check.ok) throw new Error(`built projection is invalid: ${check.errors.join('; ')}`);

    if (args.includes('--check')) {
        const again = build();
        if (serializeProjection(again) !== serializeProjection(projection)) throw new Error('projection is not deterministic');
        let artifact = 'absent';
        if (fs.existsSync(out)) {
            const existing = readProjectionArtifact(out);
            if (existing.contentDigest !== projection.contentDigest) {
                log(JSON.stringify({ status: 'drift', artifact: out, artifactDigest: existing.contentDigest, rebuiltDigest: projection.contentDigest }));
                return 1;
            }
            artifact = 'current';
        }
        log(JSON.stringify({ status: 'ok', artifact, ...summary(projection) }, null, 1));
        return 0;
    }

    writeProjectionAtomic(out, projection);
    log(JSON.stringify({ status: 'written', artifact: out, ...summary(projection) }, null, 1));
    return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        process.exitCode = run();
    } catch (error) {
        console.error(`knowledge projection failed: ${error.message}`);
        process.exitCode = 1;
    }
}
