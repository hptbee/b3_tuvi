// Generates test evidence only; never imports release builders or writes public artifacts.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {M2_ROOT, M2_UNIT_ID, castM2Evidence} from '../test/fixtures/m2VuKhucFixtures.mjs';

export const M2_FIXTURE_PATH = 'backend/test/fixtures/m2-vu-khuc.engine-cast.json';
const inputs = [
    'backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json',
    'backend/src/engine/tuviRules.mjs',
    'backend/src/engine/normalizeChart.js',
    'backend/src/knowledge/v3Release/v3Execution.js',
    'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
    'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
    'docs/knowledge/research/v3-p6-editorial-cohort/candidates.authored.json'
];
export function buildM2VuKhucFixtures() {
    const records = castM2Evidence();
    for (const r of records) {
        if (r.observed.branchId !== r.expected.branchId || JSON.stringify(r.observed.mainStarIds) !== JSON.stringify(r.expected.mainStarIds)
            || r.observed.calendar.certainty !== r.expected.certainty || r.observed.unitResult !== r.expected.unitResult) throw Error(`M2_FIXTURE_EXPECTATION_CHANGED: ${r.id}`);
    }
    return JSON.stringify({schema: 'b3.m2-engine-cast-evidence/1', unitId: M2_UNIT_ID,
        limitations: ['ENGINE_CAST_NOT_INDEPENDENT_ORACLE', 'NO_DOMAIN_CONFIRMATION', 'NO_EDITORIAL_APPROVAL', 'NO_PUBLICATION_AUTHORITY',
            'UNKNOWN_IS_CALENDAR_SAFETY_CLOSURE_NOT_MISSING_STAR_MUTATION'],
        inputHashes: inputs.map(p => ({path: p, hashMethod: 'LF_TEXT_UTF8', sha256: createHash('sha256').update(fs.readFileSync(path.join(M2_ROOT, p), 'utf8').replaceAll('\r\n', '\n')).digest('hex')})),
        fixtures: records}, null, 2) + '\n';
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const args = process.argv.slice(2);
    if (args.length > 1 || args.some(a => !['--write', '--check'].includes(a))) throw Error('Use --write or --check (default). Test fixture output only.');
    const generated = buildM2VuKhucFixtures(), target = path.join(M2_ROOT, M2_FIXTURE_PATH);
    if (args[0] === '--write') fs.writeFileSync(target, generated);
    else if (fs.readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== generated) throw Error('M2_ENGINE_CAST_FIXTURE_STALE');
    console.log('M2 engine-cast fixture evidence verified; no release inputs or artifacts written.');
}
