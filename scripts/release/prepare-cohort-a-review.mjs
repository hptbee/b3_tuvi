// Refresh only private review-input metadata; never records a review or publication.
import fs from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {buildBundle, writeBundle} from './prepare-ai-review.mjs';
import {canonicalJson, sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const directory = 'docs/engineering/release-preparation/cohort-a-tai-giai-canonical/';
export function prepareCohortA({write = false} = {}) {
    for (const [name, ids] of [
        ['handoff.json', ['thien_tai', 'giai_than']],
        ['existing-intake.json', ['quoc_an', 'thien_tru', 'thien_tho']]
    ]) {
        const path = root + directory + name;
        const original = fs.readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
        const intake = JSON.parse(original);
        if (canonicalJson(intake.records.map(r => r.starId)) !== canonicalJson(ids)) throw Error('COHORT_IDENTITY');
        for (const row of intake.records) {
            const bundle = buildBundle('supporting', row.starId, {root});
            Object.assign(row, {
                recordId: bundle.recordId, contentDigest: bundle.contentDigest,
                sourceRevision: bundle.sourceRevision, editorialVersion: bundle.editorialVersion,
                bundleSha256: sha256Hex(canonicalJson(bundle)), currentEvaluation: bundle.currentEvaluation
            });
            if (Object.hasOwn(row, 'lfFileSha256')) row.lfFileSha256 = sha256Hex(JSON.stringify(bundle, null, 2) + '\n');
            if (write) writeBundle(root, 'supporting', row.starId, bundle);
        }
        const expected = JSON.stringify(intake, null, 2) + '\n';
        if (write) fs.writeFileSync(path, expected);
        else if (original !== expected) throw Error('STALE_COHORT_A_INTAKE: ' + name);
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (process.argv.length !== 3 || !['--write', '--check'].includes(process.argv[2])) throw Error('Use --write or --check');
    prepareCohortA({write: process.argv[2] === '--write'});
    console.log('Cohort A exact-current review intake verified; no review recorded or publication granted.');
}
