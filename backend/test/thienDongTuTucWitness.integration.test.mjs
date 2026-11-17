// Exercises a WITHHELD record through the real runtime with a synthetic, in-memory editorial approval.
// This is not an editorial verdict, a publication or a claim about the deployed service.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readV3Inputs, deriveV3Release, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import { createV3ReleaseRuntime, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions, inspectAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const unitId = 'P2:thien_dong:tu_tuc:1';
const expectedDigest = '1db14552d87ccbdbae65b8b61b319d979260435d9ba195b21d677d72a2abdef8';

test('Thiên Đồng Tử Tức real engine witnesses with current authority and simulated review', () => {
    const artifactPath = new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url);
    const ledgerPath = new URL('../../docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json', import.meta.url);
    const beforeArtifact = readFileSync(artifactPath);
    const beforeLedger = readFileSync(ledgerPath);
    const token = tokenOf(unitId);
    const inputs = readV3Inputs();
    const record = JSON.parse(inputs.packet).records.find((entry) => entry.starId === token);
    assert.ok(record, 'current unit is derived');
    assert.equal(record.contentDigest, expectedDigest, 'test is tied to this exact content candidate');

    const capability = loadPublishedDomainAuthority(root, Date.now());
    assert.ok(capability, 'published authority is available');
    assert.equal(inspectAuthority(capability).mode, 'OWNER_ADOPTION_V1_V2');
    const decisions = activeDecisions(capability);
    assert.ok(decisions.has('MDC-P2BR/1#P2-BR'));
    assert.ok(decisions.has('MDC-P2SETS/1#P2-J2-604'));

    // The review fixture and derived artifact stay in memory. Neither records a review nor releases the unit.
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, { approve: [token] });
    const artifact = JSON.stringify(deriveV3Release(texts).artifact);
    const runtime = createV3ReleaseRuntime(texts, artifact, { root, domainAuthority: () => capability });
    const cases = [
        { id: 'positive', input: { day: 3, month: 6, year: 1985, hour: 6, gender: -1 }, served: true },
        { id: 'nonserved-brightness-case', input: { day: 3, month: 1, year: 1984, hour: 12, gender: -1 }, served: false },
        { id: 'nonserved-opposite-case', input: { day: 3, month: 9, year: 1985, hour: 12, gender: -1 }, served: false },
    ];
    for (const item of cases) {
        const dto = runtime.interpret({ ...item.input, name: '' }, { starId: 'thien_dong', palaceId: 'tu_tuc' });
        const matching = dto.interpretations.filter((reading) => reading.paragraphs[0] === record.publicContent.paragraphs[0]);
        assert.equal(matching.length, item.served ? 1 : 0, item.id);
        if (item.served) {
            const { applicability, provenance, ...content } = matching[0];
            assert.equal(applicability, 'APPLIES', item.id);
            assert.ok(provenance, item.id);
            assert.deepEqual(content, record.publicContent, item.id);
        }
        // A missing reading alone does not identify the reason for either negative outcome.
    }
    assert.deepEqual(readFileSync(artifactPath), beforeArtifact, 'simulation never writes the canonical artifact');
    assert.deepEqual(readFileSync(ledgerPath), beforeLedger, 'simulation never writes the editorial ledger');
});
