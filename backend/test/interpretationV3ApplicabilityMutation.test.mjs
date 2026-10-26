// Five selected source mutations, not complete correctness coverage. No runtime file is edited.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rawUnit, cast, refFor } from './fixtures/v3Applicability.mjs';
const path = new URL('../src/knowledge/semantics/interpretationV3/applicability.js', import.meta.url);
const source = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
async function mutant(id, change) {
    const altered = change(source); assert.notEqual(altered, source, `${id}: mutation did not apply`);
    const imports = altered.replace(/from '(\.[^']+)'/g, (_, specifier) => `from '${new URL(specifier, path).href}'`);
    return import(`data:text/javascript;base64,${Buffer.from(`${imports}\n// ${id}`).toString('base64')}`);
}
test('selected mutation sample detects condition order, exclusion precedence, resource, blocker and profile regressions', async () => {
    const rows = [
        ['condition_order', text => text.replace("if (condition === N)", 'if (false)'), api => api.classifyApplicability('NO_MATCH', 'MATCH') === 'DOES_NOT_APPLY'],
        ['exclusion_precedence', text => text.replace('if (exclusion === M)', 'if (false)'), api => api.classifyApplicability('UNRESOLVED', 'MATCH') === 'EXCLUDED'],
        ['profile_approval', text => text.replace('chartRef.brightnessProfile !== null', 'false'), api => { const chart = cast(); return api.prepareV3Chart(chart, { ...refFor(chart), brightnessProfile: 'unapproved' }).valid === false; }],
        ['tree_nodes', text => text.replace('++count > REVIEWED_TREE_LIMITS.nodes', '++count > 9999'), api => {
            const chart = cast(), context = api.prepareV3Chart(chart, refFor(chart));
            const binary = n => n ? { op: 'and', items: [binary(n - 1), binary(n - 1)] } : { op: 'star_present', target: 'menh', starId: 'thien_phu' };
            return api.evaluateV3Condition({ op: 'and', items: [binary(7), { op: 'star_present', target: 'menh', starId: 'thien_phu' }] }, context.handle).invalid === true;
        }],
        ['migration_blocker', text => text.replace('const requiredBlockers = [', 'const requiredBlockers = false ? [').replace('    ];\n    const migration', '    ] : [];\n    const migration'), api => {
            const { unit, registry } = rawUnit('CSI-v1-tu_vi-phu_the-09'); unit.provenance.migration.blockers = []; unit.provenance.migration.disposition = 'MIGRATED_UNRESOLVED';
            return api.prepareV3Unit(unit, registry).valid === false;
        }],
    ];
    for (const [id, change, survivesContract] of rows) {
        const api = await mutant(id, change);
        assert.equal(survivesContract(api), false, `${id}: selected mutation survived its independent contract witness`);
    }
    console.log('Selected V3 mutation sample: 5/5 detected; not exhaustive coverage.');
});
