// Dedicated ENGINE_CAST regression evidence. No publication or source mutation.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {TT_ROOT, TT_UNIT, ttCases} from '../test/fixtures/p2ThienTuongQuanLoc.mjs';

export const TT_EVIDENCE_PATH = 'backend/test/fixtures/p2-thien-tuong-quan-loc.engine-cast.json';
export function buildThienTuongFixtures() {
    const execute = createPublishedP2Executor(TT_ROOT);
    const witnesses = ttCases.map(f => {
        const chart = normalizedChartOf(f.input), p = chart.palaces.find(p => p.functionId === 'quan_loc');
        const observed = {branchId: p.branchId, stars: p.stars.filter(s => s.list === 'major').map(s => s.starId).sort(),
            certainty: convertB3(f.input).calendar.certainty, result: execute(chart, TT_UNIT).result};
        const expected = {branchId: f.branchId, stars: [...f.stars], certainty: f.certainty, result: f.result};
        if (JSON.stringify(observed) !== JSON.stringify(expected)) throw Error(`TT_FIXTURE_DRIFT: ${f.id}`);
        return {id: f.id, evidenceClass: 'ENGINE_CAST', input: f.input, expected, observed,
            geometryOracle: f.id === 'unknown-calendar' ? 'ENGINE_OBSERVATION_ONLY_NOT_INDEPENDENT_NATAL_VERIFICATION'
                : 'P6_INDEPENDENT_WITNESSES_LITERAL_HAND_GEOMETRY_0_BASED_PLUS_ONE',
            availabilityWithCommittedRelease: f.available};
    });
    const pinPaths = [
        'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
        'docs/knowledge/research/v3-p6-editorial-cohort/INDEPENDENT_WITNESSES.md',
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        'backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json',
        'backend/src/engine/tuviRules.mjs', 'backend/src/engine/normalizeChart.js',
        'backend/src/knowledge/v3Release/v3Execution.js'
    ];
    return {schema: 'b3.p2-palace-engine-cast-evidence/1', unitId: TT_UNIT,
        sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED', publicationAuthority: 'NONE',
        limits: 'Constructed civil inputs, not observed births. Only the first two named geometries have the bounded hand oracle; the uncertainty fixture is an engine observation. No natural CONTESTED TT5 witness exists: there is no registered peer. Missing-input and injected-peer controls are synthetic. Availability is that of the committed release (digest 75d23744956f, released by PR #354); it is regression evidence, not an editorial judgment.',
        pins: Object.fromEntries(pinPaths.map(p => [p, createHash('sha256').update(fs.readFileSync(TT_ROOT + p, 'utf8').replaceAll('\r\n', '\n')).digest('hex')])), witnesses};
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (process.argv.length !== 3 || !['--write', '--check'].includes(process.argv[2])) throw Error('Use --write or --check');
    const text = JSON.stringify(buildThienTuongFixtures(), null, 2) + '\n', file = TT_ROOT + TT_EVIDENCE_PATH;
    if (process.argv[2] === '--write') fs.writeFileSync(file, text);
    else if (fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== text) throw Error('TT_EVIDENCE_STALE');
    console.log(`${TT_EVIDENCE_PATH}: ${process.argv[2] === '--write' ? 'written (test evidence only)' : 'PASS'}`);
}
