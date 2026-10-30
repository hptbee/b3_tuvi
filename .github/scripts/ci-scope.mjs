import { execFileSync } from 'node:child_process';
import { readFileSync, appendFileSync, statSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

// Change classification for the `scope` job of .github/workflows/ci.yml.
//
// Fail-safe by construction: an unrecognised path, an unsupported event, an unusable git comparison or a
// malformed event payload selects EVERY job. The classifier can only ever remove work for paths that are
// positively recognised as not affecting that job. `research` and `docs` (ubuntu) are never skipped.
//
// Evidence that drives the rules (see docs/engineering/CI_OPTIMIZATION.md):
// - frontend tests import backend/src/** directly, so backend source changes also run the frontend job; the reverse
//   holds for frontend/src/components/structuredAnalysisContract*.js, which backend tests import;
// - backend tests read docs/knowledge, docs/engineering, docs/archive, docs/planning and docs/tuvi, so
//   those trees count as backend-coupled, not as inert documentation;
// - deploy/backend.Dockerfile copies backend/src, backend/server.js, backend/package*.json and the runtime
//   subset of docs/knowledge, and the smoke test scans container logs for birth-input leaks.

export const JOBS = ['docs_windows', 'backend', 'backend_windows', 'frontend', 'images'];

const FULL_REASON = 'complete validation';

// Match COPY sources directly, including descendants of directories and future/deleted files.
// Unsupported syntax or unresolved sources returns null, causing complete validation.
export function imageCopyMatchers(dockerfiles, root) {
    try {
        const matchers = [];
        for (const contents of dockerfiles) {
            const stages = new Set();
            let stageCount = 0;
            const logical = contents.replace(/\\\r?\n/g, ' ');
            for (const raw of logical.split(/\r?\n/)) {
                const line = raw.trim();
                if (!line || line.startsWith('#')) continue;
                const from = line.match(/^FROM\s+\S+(?:\s+AS\s+([\w.-]+))?\s*$/i);
                if (from) {
                    stages.add(String(stageCount++));
                    if (from[1]) stages.add(from[1].toLowerCase());
                    continue;
                }
                if (/^FROM(?:\s|$)/i.test(line)) throw Error('unsupported FROM');
                // ADD and RUN mounts other than secrets may read build-context files.
                if (/^ADD(?:\s|$)/i.test(line)) throw Error('unsupported ADD');
                if (/^RUN\s/i.test(line) && /(?:^|\s)--mount=/.test(line)) {
                    const mounts = [...line.matchAll(/(?:^|\s)--mount=([^\s]+)/g)];
                    if (!mounts.length || mounts.some(([, options]) => !/(?:^|,)type=secret(?:,|$)/.test(options))) throw Error('unsupported RUN mount');
                }
                if (!/^COPY(?:\s|$)/i.test(line)) continue;
                let rest = line.replace(/^COPY\s+/i, '');
                let stage;
                if (rest.startsWith('--')) {
                    const flag = rest.match(/^--from=([\w.-]+)\s+/);
                    if (!flag || !stages.has(flag[1].toLowerCase())) throw Error('unsupported COPY flag');
                    stage = flag[1];
                    rest = rest.slice(flag[0].length);
                }
                let parts;
                if (rest.startsWith('[')) {
                    parts = JSON.parse(rest);
                    if (!Array.isArray(parts) || parts.some(p => typeof p !== 'string')) throw Error('invalid COPY');
                } else {
                    if (/["'\\]/.test(rest)) throw Error('unsupported COPY quoting');
                    parts = rest.split(/\s+/);
                }
                if (parts.length < 2 || parts.some(p => !p || /[$`<>]/.test(p))) throw Error('invalid COPY');
                if (stage) continue; // Container stage paths are not build-context paths.
                for (let source of parts.slice(0, -1)) {
                    source = source.replace(/\/$/, '');
                    if (!source || source.startsWith('/') || source.split('/').some(p => !p || p === '.' || p === '..') || /[\[\]{}!:#]/.test(source)) throw Error('unsupported source');
                    const wildcard = /[*?]/.test(source);
                    if (wildcard) {
                        const slash = source.lastIndexOf('/');
                        const dir = slash < 0 ? '.' : source.slice(0, slash);
                        const pattern = source.slice(slash + 1);
                        if (/[*?]/.test(dir)) throw Error('unsupported glob');
                        const regex = new RegExp('^' + pattern.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '$', 'u');
                        if (!readdirSync(resolve(root, dir)).some(name => regex.test(name))) throw Error('unresolved glob');
                        matchers.push(path => path.startsWith(dir === '.' ? '' : dir + '/') && regex.test(path.slice(dir === '.' ? 0 : dir.length + 1).split('/')[0]));
                    } else {
                        statSync(resolve(root, source)); // Missing source makes the Docker build unreliable.
                        matchers.push(path => path === source || path.startsWith(source + '/'));
                    }
                }
            }
        }
        return matchers.length ? matchers : null;
    } catch { return null; }
}

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
let imageMatchers;
try {
    imageMatchers = imageCopyMatchers(['deploy/backend.Dockerfile', 'deploy/frontend.Dockerfile']
        .map(file => readFileSync(resolve(repoRoot, file), 'utf8')), repoRoot);
} catch { imageMatchers = null; }

const BACKEND_COUPLED_DOCS = /^docs\/(?:engineering|archive|planning|tuvi)\//;

/** Returns { category, jobs } for one repository-relative POSIX path. jobs = set of optional jobs it requires. */
export function classifyPath(file) {
    const path = typeof file === 'string' ? file.replace(/\\/g, '/') : '';
    if (!path || path.startsWith('/') || path.split('/').some(part => !part || part === '.' || part === '..') || /[\x00-\x1f]/.test(path)) return { category: 'unknown', jobs: new Set(JOBS) };
    if (!imageMatchers) return { category: 'unknown', jobs: new Set(JOBS) };
    const imageInput = imageMatchers.some(match => match(path));
    if (imageInput) {
        // Preserve other job coupling while adding image coverage for COPY sources.
        const result = classifyNonImagePath(path);
        result.jobs.add('images');
        return result;
    }
    return classifyNonImagePath(path);
}

function classifyNonImagePath(path) {
    const none = new Set();
    const all = new Set(JOBS);
    const backendRun = ['backend', 'backend_windows'];
    const withBackend = (...extra) => new Set([...backendRun, ...extra]);
    if (/^\.github\//.test(path) || /^deploy\//.test(path) || path === '.dockerignore' || path === '.gitattributes') {
        return { category: 'deployment', jobs: all };
    }
    // Frontend tests import backend/src/**: shared contract, so frontend runs too. The Docker image copies it.
    if (/^backend\/(?:src\/|server\.js$|package(?:-lock)?\.json$)/.test(path)) {
        const category = /^backend\/src\/(?:calendar|time|engine|lunar)\//.test(path) ? 'calendar-domain' : 'backend';
        return { category, jobs: withBackend('frontend', 'images') };
    }
    if (/^backend\/scripts\/(?:buildStarRelease|buildV3Release)\.mjs$/.test(path)) return { category: 'backend-runtime-tool', jobs: withBackend('frontend', 'images') };
    if (/^backend\//.test(path)) return { category: 'backend', jobs: withBackend() }; // test/, scripts/, data/ ...
    // Reverse coupling: four backend tests import this frontend contract file, so it also runs the backend job.
    if (/^frontend\/src\/components\/structuredAnalysisContract[^/]*$/.test(path)) {
        return { category: 'frontend', jobs: withBackend('frontend') };
    }
    if (/^frontend\/(?:package(?:-lock)?\.json|vite\.config\.[cm]?js|index\.html|public\/|Dockerfile)/.test(path)) {
        return { category: 'frontend', jobs: new Set(['frontend', 'images']) };
    }
    if (/^frontend\//.test(path)) return { category: 'frontend', jobs: new Set(['frontend']) };
    if (/^scripts\/research\//.test(path) || /^docs\/knowledge\//.test(path)) {
        // Research integrity itself always runs; the data is also read by backend tests and (runtime subset) baked into the image.
        const jobs = withBackend(...(/^docs\/knowledge\/(?:research\/(?:star-library-v2|supporting-stars-v1)\/|releases\/)/.test(path) ? ['images'] : []));
        return { category: 'research-knowledge', jobs };
    }
    if (BACKEND_COUPLED_DOCS.test(path)) return { category: 'documentation-backend-coupled', jobs: withBackend() };
    if (/^scripts\/(?:check-doc-links(?:\.test)?\.mjs|docs-inventory\.mjs|apply-doc-path-migration\.mjs|doc-path-migration-map\.json)$/.test(path)) {
        return { category: 'documentation', jobs: new Set(['docs_windows']) };
    }
    if (/^(?:docs|rules|\.cursor)\//.test(path) || /^[^/]+\.md$/.test(path)) {
        return /\.(?:md|mdc|txt)$/i.test(path) ? { category: 'documentation', jobs: none }
            : { category: 'unknown', jobs: all };
    }
    return { category: 'unknown', jobs: all };
}

/** files === null means "no trustworthy file list": select everything. */
export function selectScope({ mode, files }) {
    const selected = new Set();
    const categories = new Set();
    let reason;
    if (mode !== 'scoped' || !Array.isArray(files) || files.some(file => typeof file !== 'string')) {
        JOBS.forEach(job => selected.add(job));
        categories.add(mode === 'full' ? 'full' : 'unknown');
        reason = mode === 'full' ? FULL_REASON : 'change list unavailable, failing safe to complete validation';
    } else if (files.length === 0) {
        // An empty diff is suspicious (e.g. a comparison bug): never skip on it.
        JOBS.forEach(job => selected.add(job));
        categories.add('unknown');
        reason = 'empty change list, failing safe to complete validation';
    } else {
        for (const file of files) {
            const { category, jobs } = classifyPath(file);
            categories.add(category);
            jobs.forEach(job => selected.add(job));
        }
        reason = 'path-aware selection';
    }
    // Docs on Windows follows the Windows backend leg, so a full run is always cross-platform.
    if (selected.has('backend_windows')) selected.add('docs_windows');
    const result = { mode, reason, categories: [...categories].sort() };
    for (const job of JOBS) result[job] = selected.has(job);
    result.backend_os = JSON.stringify(result.backend_windows ? ['ubuntu-latest', 'windows-latest'] : ['ubuntu-latest']);
    result.docs_os = JSON.stringify(result.docs_windows ? ['ubuntu-latest', 'windows-latest'] : ['ubuntu-latest']);
    return result;
}

const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);

/**
 * Event -> { mode, files }. push and workflow_dispatch are always full. A pull_request is diffed from the
 * merge-base of base and head (the change the PR introduces, not what the base advanced by), with renames
 * expanded so both the old and the new path are classified. Any failure yields files:null (full).
 */
export function comparison(eventName, event, git) {
    if (eventName === 'push' || eventName === 'workflow_dispatch') return { mode: 'full', files: [] };
    if (eventName !== 'pull_request') return { mode: 'scoped', files: null };
    try {
        const base = event.pull_request?.base?.sha;
        const head = event.pull_request?.head?.sha;
        if (!sha(base) || !sha(head)) return { mode: 'scoped', files: null };
        const mergeBase = git(['merge-base', base, head]).trim();
        if (!sha(mergeBase)) return { mode: 'scoped', files: null };
        const out = git(['diff', '--name-only', '--no-renames', '-z', mergeBase, head, '--']);
        if (typeof out !== 'string' || (out && (!out.endsWith('\0') || out.startsWith('\0'))) || out.includes('\0\0') || /[\x01-\x1f\x7f]/.test(out)) return { mode: 'scoped', files: null };
        return { mode: 'scoped', files: out.split('\0').filter(Boolean) };
    } catch {
        return { mode: 'scoped', files: null };
    }
}

export function run(env = process.env) {
    const git = args => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    let selection;
    try {
        const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
        selection = selectScope(comparison(env.GITHUB_EVENT_NAME, event, git));
    } catch {
        selection = selectScope({ mode: 'scoped', files: null });
    }
    const lines = [`mode=${selection.mode}`, `reason=${selection.reason}`, `categories=${selection.categories.join(',')}`,
        ...JOBS.map(job => `${job}=${selection[job]}`), `backend_os=${selection.backend_os}`, `docs_os=${selection.docs_os}`];
    console.log(lines.join('\n'));
    if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
    if (env.GITHUB_STEP_SUMMARY) {
        appendFileSync(env.GITHUB_STEP_SUMMARY, `### CI scope (${selection.mode}: ${selection.reason})\n\nCategories: ${selection.categories.join(', ')}\n\n` +
            `| Job | Selected |\n| --- | --- |\n| research (always) | true |\n| docs ubuntu (always) | true |\n` +
            `${JOBS.map(job => `| ${job} | ${selection[job]} |`).join('\n')}\n`);
    }
    return selection;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
