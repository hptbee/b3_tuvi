// Read-only desired-contract probes. Findings are not silently converted to PASS.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { validateKnowledgeBundle } from '../src/knowledge/validateKnowledge.js';
import sources from '../../docs/knowledge/sources.json' with { type: 'json' };
import pilot from '../../docs/knowledge/pilotClaims.json' with { type: 'json' };
import matrix from '../../docs/knowledge/combination-source-matrix.json' with { type: 'json' };
import contract from '../../docs/knowledge/provenance-contract.json' with { type: 'json' };
import combinations from '../src/data/combinations.json' with { type: 'json' };

export function metadataProbes() {
    const baseline = { sources, pilot, matrix, contract, combinationNames: combinations.map(c => c.name) };
    if (!validateKnowledgeBundle(baseline).ok) throw new Error('Diagnostic baseline invalid');
    return ['contradicts', 'supports'].flatMap(field => [1, {}, true, 0, false, ''].map(value => {
        const bundle = structuredClone(baseline);
        bundle.pilot.claims[0][field] = value;
        try {
            const result = validateKnowledgeBundle(bundle);
            return { field: `pilot.claims[0].${field}`, value, outcome: result.ok ? 'FAIL' : 'PASS',
                expected: 'structured validation rejection', actual: result.ok ? 'accepted' : result.errors };
        } catch (error) {
            return { field: `pilot.claims[0].${field}`, value, outcome: 'FAIL',
                expected: 'structured validation rejection', actual: `${error.name}: ${error.message}` };
        }
    }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const probes = metadataProbes();
    console.log(JSON.stringify({ scope: 'synthetic malformed metadata; not a real contradiction or source judgment', probes }, null, 2));
    if (probes.some(p => p.outcome === 'FAIL')) process.exitCode = 1;
}
