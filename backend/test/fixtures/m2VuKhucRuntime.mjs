// Synthetic in-memory authorization for engineering tests only. Nothing is
// recorded or written, and no runtime/product module imports this fixture.
import {readV3Inputs, V3_LIBRARY, deriveV3Release} from '../../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime} from '../../src/knowledge/v3Release/v3Runtime.js';
import {tokenOf} from '../../src/knowledge/v3Release/v3Content.js';
import {aiFixtureTexts} from './aiReleaseFixtures.mjs';
import {M2_UNIT_ID, M2_ROOT} from './m2VuKhucFixtures.mjs';
export const M2_NOW = Date.parse('2026-10-29T00:00:00Z');
export function m2SyntheticRelease() {
    const inputs = aiFixtureTexts(V3_LIBRARY, readV3Inputs().packet, {approve: [tokenOf(M2_UNIT_ID)]});
    const artifact = deriveV3Release(inputs, {now: M2_NOW}).artifact;
    return {runtime: createV3ReleaseRuntime(inputs, JSON.stringify(artifact), {root: M2_ROOT, now: M2_NOW}),
        item: artifact.candidates.find(c => c.publication === 'released')};
}
