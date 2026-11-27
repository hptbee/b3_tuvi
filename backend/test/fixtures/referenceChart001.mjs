// Engineering BASELINE only. No source authentication, editorial approval or release grant.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createApp } from '../../src/app.js';
import { DEFAULT_SCHOOL } from '../../src/engine/schoolProfile.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { interpretChart } from '../../src/interpretation/pipeline.js';
import { resolveContextualInterpretation } from '../../src/knowledge/semantics/contextualResolver.js';

export const REFERENCE_INPUT = Object.freeze({ name: '', day: 10, month: 3, year: 1993, hour: 12, gender: 1 });
export const FIXTURE = new URL('./reference-chart-001.baseline.json', import.meta.url);
const counts = values => values.reduce((out, value) => { out[value] = (out[value] || 0) + 1; return out; }, {});

/** Minimal calculation projection: no duplicate raw boxes/index, birth name or interpretation prose. */
export function calculationOf(response) {
    const chart = response.normalizedChart;
    assert.equal(chart?.ok, true);
    return {
        calendar: response.calendar, lunar: response.lunarInfo, school: structuredClone(DEFAULT_SCHOOL),
        menhPalaceId: chart.menhPalaceId, thanPalaceId: chart.thanPalaceId, cuc: chart.cuc, banMenh: chart.banMenh,
        palaces: chart.palaces.map(p => ({
            functionId: p.functionId, branchId: p.branchId, branchName: p.branchName, fullCanChi: p.fullCanChi,
            isMenh: p.isMenh, isThan: p.isThan, isTuan: p.isTuan, isTriet: p.isTriet,
            daiHan: p.daiHan, trangSinh: p.trangSinh,
            stars: p.stars.map(s => ({ starId: s.starId, list: s.list, brightness: s.brightness,
                brightnessStatus: s.brightnessStatus, ...(s.starId ? {} : { displayName: s.displayName }),
                ...(s.association ? { association: s.association } : {}) })),
            relations: branchIndexRelations(p.branchId)
        }))
    };
}

/** Actual mounted HTTP, ephemeral loopback port, committed defaults, no DB initialization or persistence. */
export async function captureReference(input = REFERENCE_INPUT) {
    const server = await new Promise((resolve, reject) => {
        const s = createApp().listen(0, '127.0.0.1', () => resolve(s));
        s.once('error', reject);
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    const request = async (route, body) => {
        const res = await fetch(base + route, { method: body ? 'POST' : 'GET',
            headers: body ? { 'content-type': 'application/json' } : {},
            body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000) });
        assert.equal(res.status, 200, route);
        assert.match(res.headers.get('cache-control'), /no-store/, route);
        return res.json();
    };
    try {
        const chartResponse = await request('/api/charts/generate', input);
        const tv = chartResponse.tuviInfo;
        const formations = await request('/api/combinations/match', { boxes: tv.boxes, menhIndex: tv.menh, menhChi: tv.boxes[tv.menh].chiName });
        const contextual = await request('/api/contextual-interpretations', input);
        const publicAnalysis = await request('/api/interpretations/analyze', input);
        const main = await request('/api/stars/');
        const mainDetails = await Promise.all(main.stars.map(r => request(`/api/stars/${r.starId}`)));
        const supporting = await request('/api/supporting-stars/');
        const chart = chartResponse.normalizedChart;
        const internal = interpretChart(chart, { includeInternal: true });
        assert.equal(internal.ok, true);
        const resolver = resolveContextualInterpretation(chart, { enabled: true });
        const preview = resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true });
        assert.equal(resolver.ok, true);
        assert.equal(preview.ok, true);
        return { chartResponse, contextual, publicAnalysis, formations, main, mainDetails, supporting,
            snapshot: {
                calculation: calculationOf(chartResponse),
                formations: formations.combinations.map(c => ({ catalogId: c.catalogId, name: c.name, sourceProfile: c.sourceProfile,
                    formationStatus: c.formationStatus, gradeStatus: c.gradeStatus, interpretationReleased: c.interpretationReleased, placements: c.placements })),
                availability: {
                    public: { main: counts(main.stars.map(r => r.publication.state)), supporting: counts(supporting.stars.map(r => r.publication.state)),
                        contextual: { availability: contextual.availability, matchingReadings: contextual.interpretations.length },
                        analysis: { statements: publicAnalysis.statements.length, prose: publicAnalysis.statements.filter(s => s.prose !== null).length,
                            wholeChartProse: publicAnalysis.wholeChart.topics.filter(t => t.prose !== null).length,
                            time: { interpretation: publicAnalysis.time.interpretation,
                                capabilities: Object.fromEntries(Object.entries(publicAnalysis.time.capabilities).map(([id, c]) => [id, c.status])) } } },
                    internal: { statements: internal.statements.length, availability: counts(internal.statements.map(s => s.availabilityStatus)),
                        internalProse: internal.statements.filter(s => s.internalProse != null).length,
                        resolver: { eligibility: resolver.eligibility.status, summary: resolver.summary },
                        asIfEnabled: { eligibility: preview.eligibility.status, summary: preview.summary } }
                }
            }
        };
    } finally {
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    assert.ok(process.argv.length === 3 && ['--write', '--check'].includes(process.argv[2]), 'Use --write or --check');
    const { snapshot } = await captureReference();
    if (process.argv[2] === '--write') {
        const capturedFromSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: fileURLToPath(new URL('../../..', import.meta.url)), encoding: 'utf8', windowsHide: true }).trim();
        writeFileSync(FIXTURE, JSON.stringify({ schema: 'b3.reference-chart/1', evidence: 'BASELINE', capturedFromSha,
            input: REFERENCE_INPUT, ...snapshot }, null, 2) + '\n');
        console.log('Wrote Reference Chart 001 BASELINE (engine observation; not a source-verified golden).');
    } else {
        const fixture = JSON.parse(readFileSync(FIXTURE, 'utf8'));
        assert.equal(fixture.schema, 'b3.reference-chart/1');
        assert.equal(fixture.evidence, 'BASELINE');
        assert.deepEqual(fixture.input, REFERENCE_INPUT);
        assert.deepEqual(snapshot.calculation, fixture.calculation, 'calculation BASELINE drift: review; never blindly refresh');
        assert.deepEqual(snapshot.formations, fixture.formations, 'formation BASELINE drift: review');
        console.log('PASS calculation and formation BASELINE replay. Availability is observed, never pinned to permanent withholding.');
    }
    console.log(JSON.stringify(snapshot.availability, null, 2));
}
