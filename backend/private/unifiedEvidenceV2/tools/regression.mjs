// C5 regression digests: outputs of every EXISTING layer and the public chart calculation, computed without Unified
// Evidence V2. Run from backend/ with the fixed-fingerprint hook so a software-identity change can neither mask nor fake a
// difference between two source trees:
//   node --import ./private/unifiedEvidenceV2/tools/registerFixedFingerprint.mjs private/unifiedEvidenceV2/tools/regression.mjs
// Prints one JSON object to stdout. Read-only; writes nothing.
import {fileURLToPath} from 'node:url';
import {castLocalChart, LOCAL_PROFILE} from '../../../src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart} from '../../../src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../src/engine/hourBranch.js';
import {loadP2Wave1} from '../../../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../../../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {evaluateP2CrossWave} from '../../../src/knowledge/semantics/interpretationV3/crossWave.js';
import {loadM5P3Adapter, prepareM5P3Chart, evaluateM5ForP3, projectM5P3Evidence} from '../../../src/knowledge/semantics/m5P3Adapter/index.js';
import {loadM6Evidence, prepareM6Chart, aggregateM6Evidence, projectM6Evidence} from '../../../src/knowledge/semantics/m6Evidence/index.js';
import * as s from '../../../src/knowledge/semantics/m6Successor/index.js';
import {canonicalJson, sha256Hex} from '../../../src/knowledge/stars/starContent.js';
import {fingerprintM6Software} from '../../../src/knowledge/semantics/m6Evidence/fingerprint.js';

const h = x => sha256Hex(canonicalJson(x));
const root = fileURLToPath(new URL('../../../../', import.meta.url));
export const REGRESSION_CHARTS = Object.freeze([{year: 1993, month: 3, day: 10, hour: 12, gender: 1}, {year: 1993, month: 3, day: 11, hour: 12, gender: 1},
    {year: 1988, month: 8, day: 8, hour: 1, gender: -1}, {year: 2001, month: 12, day: 31, hour: 23, gender: 1}]);
const committed = input => {
    const {calendar: _calendar, ...chartCore} = castLocalChart(input).normalizedChart;
    return {input, profile: LOCAL_PROFILE, chartDigest: h({...chartCore, input: {...chartCore.input, name: ''}})};
};
const w1 = loadP2Wave1(root), w2 = loadP2Wave2(root, w1), registries = [w1.registry, w2.registry];
const m5 = loadM5P3Adapter(), m6 = loadM6Evidence();
const runtime = s.createM6Successor([s.loadM6LegacySource(), s.loadM6M3Source(), s.loadM6M5Source()]);
const out = {fingerprint: fingerprintM6Software().lfSha256, charts: []};
for (const input of REGRESSION_CHARTS) {
    const c = committed(input), cast = castLocalChart(input);
    const {calendar: _chartCalendar, ...publicChartCore} = cast.normalizedChart;
    const v3 = prepareV3Chart(cast.normalizedChart, {...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour)});
    const cw = evaluateP2CrossWave(registries, v3.handle);
    const d5 = projectM5P3Evidence(evaluateM5ForP3(m5, prepareM5P3Chart(c).handle));
    const d6 = projectM6Evidence(aggregateM6Evidence(m6, prepareM6Chart(c).handle));
    const sv = s.projectM6Successor(s.aggregateM6Successor(runtime, s.prepareM6SuccessorChart(c).handle));
    out.charts.push({input, publicChart: h(publicChartCore), calendar: h(cast.calendar),
        m3CrossWave: h({...cw, calculationRevision: null}), m3Applicability: h(Object.fromEntries(Object.entries(cw.units).map(([k, u]) => [k, u.result]))),
        m5: d5.resultDigest, m5Applicability: h(d5.records.map(r => [r.definitionId, r.structural.applicability])),
        m6Legacy: d6.resultDigest, p3p4p5Evidence: h(d6.evidence), m6LegacyPalaces: h(d6.palaces), m6LegacyCitations: h(d6.citations),
        m6Successor: sv.resultDigest, m6SuccessorClaims: h(sv.claims),
        publicationEligibility: h(sv.claims.map(x => [x.claimId, x.claimEligible, x.sentenceEligible, x.publication, x.axes.PUBLICATION_AUTHORIZED])),
        m6LegacyPublication: h([d6.publication, d6.method, d6.citations.map(x => [x.citationId, x.sentenceEligible, x.publication])])});
}
process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
