// Offline build/check/source-consistency verification of research-only projections. V1 remains the default.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { assertProjectionOutputPath, readProjectionArtifact, serializeProjection, validateProjection, writeProjectionAtomic } from '../src/knowledge/projection/projectionArtifact.js';
import { requireExplicitTrustBase, selectedProjectionFormat, verifyExistingProjection } from '../src/knowledge/projection/verifyProjection.js';

const backendRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_OUT = path.join(backendRoot, 'data', 'knowledge', 'research-projection.v1.json');
const VALUE_OPTIONS = new Set(['--version', '--out', '--repo-root', '--trust-base']);
const FLAGS = new Set(['--supporting', '--check', '--verify-existing']);

export function parseArguments(args) {
    const options = new Map();
    for (let i = 0; i < args.length; i++) {
        const key = args[i];
        if (!VALUE_OPTIONS.has(key) && !FLAGS.has(key)) throw new Error(`unknown argument ${key}`);
        if (options.has(key)) throw new Error(`duplicate argument ${key}`);
        if (FLAGS.has(key)) options.set(key, true);
        else {
            const value = args[++i];
            if (typeof value !== 'string' || !value || value.startsWith('-') || value.includes('\0')) throw new Error(`${key} needs a value`);
            options.set(key, value);
        }
    }
    const rawVersion = options.get('--version') ?? '1';
    if (!['1', '2'].includes(rawVersion)) throw new Error('supported versions are 1 and 2');
    const version = Number(rawVersion);
    const withSupportingEvidence = options.has('--supporting');
    const formatVersion = selectedProjectionFormat(version, withSupportingEvidence);
    if (withSupportingEvidence && !options.has('--version')) throw new Error('--supporting requires explicit --version 2');
    if (options.has('--check') && options.has('--verify-existing')) throw new Error('--check and --verify-existing are mutually exclusive');
    if (options.has('--verify-existing')) requireExplicitTrustBase(options.get('--trust-base'));
    const filename = withSupportingEvidence ? 'research-projection.v2-supporting.json' : `research-projection.v${version}.json`;
    const out = path.resolve(options.get('--out') || path.join(backendRoot, 'data', 'knowledge', filename));
    assertProjectionOutputPath(out, formatVersion);
    return { version, withSupportingEvidence, out, check: options.has('--check'), verifyExisting: options.has('--verify-existing'),
        ...(options.has('--repo-root') ? { repoRoot: path.resolve(options.get('--repo-root')) } : {}),
        ...(options.has('--trust-base') ? { trustBase: options.get('--trust-base') } : {}) };
}

function summary(projection) {
    return { formatVersion: projection.formatVersion, contentDigest: projection.contentDigest, trust: projection.inputs.trust, counts: projection.counts,
        ...(projection.formationEvidence ? { formationEvidenceCounts: projection.formationEvidence.counts } : {}),
        ...(projection.supportingEvidence ? { supportingEvidenceCounts: Object.fromEntries(Object.entries(projection.supportingEvidence).map(([key, value]) => [key, value.counts])) } : {}) };
}

export function run(args = process.argv.slice(2), log = console.log) {
    const { out, check: checkExisting, verifyExisting, ...buildOptions } = parseArguments(args);
    if (verifyExisting) {
        log(JSON.stringify({ artifact: out, ...verifyExistingProjection({ artifactPath: out, ...buildOptions }) }, null, 1));
        return 0;
    }
    const build = () => {
        const projection = buildResearchProjection(buildOptions).projection;
        const check = validateProjection(projection);
        if (!check.ok) throw new Error(`built projection is invalid: ${check.errors.join('; ')}`);
        return projection;
    };
    const projection = build();
    if (checkExisting) {
        if (serializeProjection(build()) !== serializeProjection(projection)) throw new Error('projection is not deterministic');
        let artifact = 'absent';
        if (fs.existsSync(out)) {
            const existing = readProjectionArtifact(out);
            if (serializeProjection(existing) !== serializeProjection(projection)) {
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
    try { process.exitCode = run(); }
    catch (error) { console.error(`knowledge projection failed: ${error.message}`); process.exitCode = 1; }
}
