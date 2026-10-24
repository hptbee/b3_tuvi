// Validator of the star-library-v2 per-record editorial revisions (README.md). Read-only: no review, approval or
// publication. Run from the repository root:  node docs/knowledge/research/star-library-v2-revisions/validate-revisions.mjs
// Checks that every REVISIONS*.json file of this root applies cleanly to the frozen packet (recordRevisions.js: schema,
// base chaining, whitelisted patch, existing citations only, motivating report committed and matching) and that every
// revised record passes the release integrity checks (digest re-derivation and content shape).
import { pathToFileURL } from 'node:url';
import { LIBRARIES, readLibraryInputs, REPO_ROOT } from '../../../../backend/scripts/buildStarRelease.mjs';
import { parseStrictJson } from '../../../../backend/src/knowledge/stars/starReleaseGates.js';

export const LIBRARY = LIBRARIES.starLibraryV2;

/** Problems of the revisions in `root` (empty = valid). */
export function validateRevisions(root = REPO_ROOT, library = LIBRARY) {
    const problems = [];
    const inputs = readLibraryInputs(library, root);
    if (Object.keys(inputs.revisions).length === 0) problems.push(`${library.revisionsDir}: no REVISIONS.json`);
    if (inputs.revisionProblem) problems.push(`revisions refused: ${inputs.revisionProblem}`);
    if (problems.length) return problems;
    const revised = Object.values(inputs.revisions).flatMap((text) => parseStrictJson(text).revisions.map((r) => r.starId));
    const evaluation = library.evaluator.evaluate({ ...inputs, now: Date.now() });
    if (evaluation.fileReasons.length) problems.push(`effective packet refused: ${evaluation.fileReasons.join(', ')}`);
    for (const starId of new Set(revised)) {
        const result = evaluation.records.find((r) => r.starId === starId);
        const broken = (result?.reasons ?? ['RECORD_MISSING']).filter((reason) => ['RECORD_MISSING', 'RECORD_MALFORMED', 'CONTENT_DIGEST_INVALID'].includes(reason));
        if (broken.length) problems.push(`${starId}: revised record fails integrity (${broken.join(', ')})`);
    }
    return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const problems = validateRevisions();
    if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1); }
    console.log('star-library-v2 per-record revisions PASSED');
}
