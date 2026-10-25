// Static packaging check for the Star Knowledge V2 runtime artifact. deploy/backend.Dockerfile COPY lines are the
// source of truth: the image must carry the runtime artifact (via backend/src) and must not carry the research
// packet, the release ledger, the reviewer list or editorial evidence. Docker is never built.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveStarRelease, readInputs } from '../scripts/buildStarRelease.mjs';
import { RELEASED_STAR_IDS, unreleasedTextIn } from './fixtures/aiReleaseFixtures.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const dockerfile = fs.readFileSync(path.join(root, 'deploy/backend.Dockerfile'), 'utf8').replace(/\r\n/g, '\n');
const logical = dockerfile.replace(/\\\n/g, ' ').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

// Runtime stage only; COPY from the build context (not --from=...). The destination is the last token.
const runtimeStart = logical.findIndex((l) => /^FROM\s.*\sAS\s+runtime$/i.test(l));
assert(runtimeStart >= 0, 'runtime stage found');
const contextCopies = logical.slice(runtimeStart).filter((l) => /^COPY\s/i.test(l) && !/--from=/i.test(l))
    .map((l) => l.replace(/^COPY\s+/i, '').split(/\s+/).filter((t) => !t.startsWith('--')))
    .map((tokens) => ({ sources: tokens.slice(0, -1), dest: tokens.at(-1) }));
const sources = contextCopies.flatMap((c) => c.sources.map((s) => s.replace(/^\.\//, '').replace(/\/+$/, '')));

const globToRegExp = (glob) => new RegExp(`^${glob.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')}$`);
/** True when the COPY source would bring `target` into the image: equal, an ancestor directory, or a glob match. */
function copies(source, target) {
    if (source === '.' || source === target || target.startsWith(`${source}/`)) return true;
    if (!source.includes('*')) return false;
    const depth = source.split('/').length;
    return globToRegExp(source).test(target.split('/').slice(0, depth).join('/'));
}

test('the Dockerfile COPY lines were parsed', () => {
    assert(sources.length >= 5, `parsed sources: ${sources.join(', ')}`);
    assert(sources.includes('backend/src'));
    assert(sources.includes('backend/server.js'));
});

test('the image includes the runtime artifact through backend/src', () => {
    const artifact = 'backend/src/knowledge/stars/star-release.v2.json';
    assert(fs.existsSync(path.join(root, artifact)), 'artifact exists');
    assert(sources.some((s) => copies(s, artifact)), 'a COPY line brings the artifact in');
    assert.equal(contextCopies.find((c) => c.sources.includes('backend/src')).dest, './src', 'backend/src lands in /app/backend/src');
    const runtime = fs.readFileSync(path.join(root, 'backend/src/knowledge/stars/starReleaseV2.js'), 'utf8');
    assert(runtime.includes("new URL('./star-release.v2.json', import.meta.url)"), 'the runtime loads the artifact relative to itself');
});

test('the image carries no star packet, release ledger, reviewer list or editorial evidence', () => {
    const forbidden = [
        'docs/knowledge/research/star-library-v2', 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json',
        'docs/knowledge/research/star-library-v2/inputs', 'docs/knowledge/research/star-library-v2/inputs/editorial-vi.json',
        'docs/knowledge/research/star-library-v2/inputs/source-evidence.json',
        'docs/knowledge/research/star-library-v1', 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json',
        'docs/knowledge/releases', 'docs/knowledge/releases/authorized-reviewers.json',
        'docs/knowledge/releases/star-library-v2', 'docs/knowledge/releases/star-library-v2/review-ledger.json'
    ];
    for (const target of forbidden) for (const source of sources) assert(!copies(source, target), `COPY ${source} would include ${target}`);
    for (const source of sources) {
        assert(!/star-library|releases|authorized-reviewers|review-ledger|editorial/i.test(source), `suspicious COPY source ${source}`);
        assert(!['.', 'docs', 'docs/knowledge', 'docs/knowledge/research', 'backend'].includes(source), `broad COPY source ${source}`);
    }
    const docsSources = sources.filter((s) => s.startsWith('docs/'));
    assert(docsSources.length > 0);
    for (const source of docsSources) assert(/^docs\/knowledge(\/\*\.json|\/(decisions|interpretation-decisions|passages|reviews|research\/fortune|research\/juan2-palace))$/.test(source), `unexpected docs source ${source}`);
});

test('the runtime artifact contains paragraph text only for the released record (tu_vi); no other runtime file carries any', () => {
    const inputs = readInputs();
    const eligible = new Set(deriveStarRelease(inputs).evaluation.eligibleStarIds);
    assert.deepEqual([...eligible], RELEASED_STAR_IDS, 'policy V2 releases exactly tu_vi');
    const artifactPath = path.join(root, 'backend/src/knowledge/stars/star-release.v2.json');
    const artifactText = fs.readFileSync(artifactPath, 'utf8');
    const artifact = JSON.parse(artifactText);
    assert.equal(artifact.stars.length, 14);
    for (const item of artifact.stars) {
        if (eligible.has(item.starId)) {
            assert.deepEqual(Object.keys(item), ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance'], item.starId);
            assert.equal(item.publication, 'released', item.starId);
            continue;
        }
        assert.deepEqual(Object.keys(item), ['starId', 'publication'], item.starId);
        assert.equal(item.publication, 'withheld', item.starId);
    }
    // No paragraph, theme label or digest of a withheld record, no superseded tu_vi text (fixtures/aiReleaseFixtures.mjs).
    assert.deepEqual(unreleasedTextIn(artifactText, inputs), []);
    assert(!/summaryVi|explainerVi/.test(artifactText), 'no editorial source keys');
    // Every other file of the runtime tree carries no paragraph text of any record (effective or raw).
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
    const prefixes = [inputs.packet, inputs.rawPacket].flatMap((p) => JSON.parse(p).records).flatMap((r) => r.publicContent.paragraphs.filter((p) => p.length > 60).map((p) => p.slice(0, 40)));
    for (const file of walk(path.join(root, 'backend/src'))) {
        if (file === artifactPath) continue;
        const text = fs.readFileSync(file, 'utf8');
        for (const prefix of prefixes) assert(!text.includes(prefix), `${path.relative(root, file)} carries draft text`);
    }
});
