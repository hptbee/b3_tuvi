// Generates test evidence only; never imports release builders or writes public artifacts.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {M2_ROOT, M2_UNIT_ID, castM2Evidence} from '../test/fixtures/m2VuKhucFixtures.mjs';

export const M2_FIXTURE_PATH = 'backend/test/fixtures/m2-vu-khuc.engine-cast.json';
// Authenticated W13-4 (fd2e436a) ENGINE_CAST evidence. Only the executor
// pin changes at the accepted Phase 13H/K successor (ebeee2c1; 0f96d3ff)
// and the private Phase13 draft successor (36cb2160). Both successors are
// exact whole-fixture snapshots; neither confers publication authority.
const HISTORICAL_FIXTURE_DIGEST = '7b7858250066215f3956c85e16fe5940fa61a97174b5147e561e2b80c9d4abfd';
const ACCEPTED_FIXTURE_DIGEST = '5788b3128eb673b5f138cfa05870b873a311544aff1bd840a402cfc33d3bed15';
const EXECUTOR_PATH = 'backend/src/knowledge/v3Release/v3Execution.js';
const HISTORICAL_EXECUTOR_DIGEST = 'e0afdc825730772978f83337ef9366cd644719db55140d1ff063253687be01de';
const ACCEPTED_EXECUTOR_DIGEST = '48ba2a46cda0d2145cb14bd30051c537798b57410f00aaa5cbda1d1f88974d18';
const DRAFT_EXECUTOR_DIGEST = 'e0ba6b4c3d1f6c4fe083d25cc96c25e8f1e6cb62203fdd240f0257f904efa6f0';
const DRAFT_FIXTURE_DIGEST = 'b84c04af99c63aef00570635c2247503975837fb5fbf7899059cfe2001b3c567';
const digest = text => createHash('sha256').update(text).digest('hex');

export function authenticateHistoricalM2Fixture(historical) {
    if (digest(historical) !== HISTORICAL_FIXTURE_DIGEST) throw Error('M2_ENGINE_CAST_HISTORICAL_FIXTURE_CHANGED');
    const pins = JSON.parse(historical).inputHashes.filter(item => item.path === EXECUTOR_PATH);
    if (pins.length !== 1 || pins[0].hashMethod !== 'LF_TEXT_UTF8'
        || pins[0].sha256 !== HISTORICAL_EXECUTOR_DIGEST || historical.split(HISTORICAL_EXECUTOR_DIGEST).length !== 2)
        throw Error('M2_ENGINE_CAST_HISTORICAL_EXECUTOR_PIN_CHANGED');
}

export function verifyM2FixtureSuccessor(historical, generated) {
    authenticateHistoricalM2Fixture(historical);
    const accepted = historical.replace(HISTORICAL_EXECUTOR_DIGEST, ACCEPTED_EXECUTOR_DIGEST);
    const draft = historical.replace(HISTORICAL_EXECUTOR_DIGEST, DRAFT_EXECUTOR_DIGEST);
    const generatedDigest = digest(generated);
    if (!(generatedDigest === ACCEPTED_FIXTURE_DIGEST && generated === accepted)
        && !(generatedDigest === DRAFT_FIXTURE_DIGEST && generated === draft)) throw Error('M2_ENGINE_CAST_FIXTURE_STALE');
}

export function verifyM2FixtureWrite(historical, generated) {
    // The existing explicit write route is retained for an exact historical
    // regeneration only. Never replace the historical evidence with a successor.
    authenticateHistoricalM2Fixture(historical);
    if (generated !== historical) throw Error('M2_ENGINE_CAST_HISTORICAL_WRITE_REFUSED: use --check for the live successor');
}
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
    const historical = fs.readFileSync(target, 'utf8').replaceAll('\r\n', '\n');
    if (args[0] === '--write') {
        verifyM2FixtureWrite(historical, generated);
        fs.writeFileSync(target, generated);
    } else verifyM2FixtureSuccessor(historical, generated);
    console.log('M2 engine-cast fixture evidence verified; no release inputs or artifacts written.');
}
