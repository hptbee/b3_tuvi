// Explicit desired-contract probe, not an automatically registered green test.
// Public calculation provenance is intentionally present in the current product
// contract. A literal "no source details anywhere" requirement is not satisfied.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { analyzeChartRequest } from '../../src/interpretation/analyze.js';
import { publicAnalysis } from '../../src/interpretation/publicAnalysis.js';

export function publicSourceProbes() {
    const input = { day: 15, month: 2, year: 1994, hour: 0, gender: 1 };
    const analysis = analyzeChartRequest(input);
    if (analysis.status !== 200) throw Error('probe baseline analysis failed');
    const result = publicAnalysis(analysis.body), fields = [];
    const walk = (node, path) => {
        if (!node || typeof node !== 'object') return;
        for (const [key, value] of Object.entries(node)) {
            if (['sourceId', 'sourceProfile', 'sourceEdition', 'locator'].includes(key)) fields.push({ path: `${path}.${key}`, value });
            walk(value, `${path}.${key}`);
        }
    };
    walk(result, '$');
    return { id: 'S-PUB-01', classification: 'current public calculation provenance; requirement-scope discrepancy, not a semantic diagnostics leak',
        input, expected: 'no source-identifying fields anywhere in the public DTO under the literal requested guarantee',
        outcome: fields.length ? 'FAIL' : 'PASS', actual: fields,
        recommendation: 'owner must distinguish permitted calculation provenance from withheld interpretation/diagnostic sources before any API change' };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const probe = publicSourceProbes();
    console.log(JSON.stringify(probe, null, 2));
    if (probe.outcome !== 'PASS') process.exitCode = 1;
}
