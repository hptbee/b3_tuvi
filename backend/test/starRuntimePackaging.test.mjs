// Static packaging check for the Star Knowledge V2 runtime artifact. deploy/backend.Dockerfile COPY lines are the
// source of truth: the image must carry the runtime artifact (via backend/src) and must not carry the research
// general/supporting/contextual packets or ledgers. Sprint F adds only the exact server-side V3 governance inputs
// needed by the shared canonical release evaluator. This test inspects COPY declarations; it does not build Docker.
import { deriveV3Packet } from '../src/knowledge/v3Release/v3Inputs.js';
import { V3_RECORD_IDS } from '../src/knowledge/v3Release/v3Content.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveStarRelease, readInputs } from '../scripts/buildStarRelease.mjs';
import { V3_WAVE_COHORTS } from '../src/knowledge/v3Release/v3Inputs.js';
import { RELEASED_DIGESTS, RELEASED_STAR_IDS, unreleasedTextIn } from './fixtures/aiReleaseFixtures.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
// Exact supporting-star contextual image inputs (literal, so any new file needs an explicit contract change).
const SUPPORTING_CONTEXT_IMAGE_INPUTS = Object.freeze([
    'docs/engineering/release-preparation/supporting-giai-context-1/candidates.authored.json',
    'docs/engineering/release-preparation/supporting-khong-dao-context-1/candidates.authored.json',
    'docs/engineering/release-preparation/supporting-luu-pha-context-1/luu-ha.authored.json',
    'docs/engineering/release-preparation/supporting-luu-pha-context-1/pha-toai.authored.json',
    'docs/engineering/release-preparation/supporting-pha-toai-context-2/pha-toai.authored.json',
    'docs/engineering/release-preparation/supporting-source-closure-2/evidence/t1-khong.txt',
    'docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/thai-tue.authored.json',
    'docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/tuong-quan.authored.json',
    'docs/engineering/supporting-campaign/placement/coverage.generated.json',
    'docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/candidates.authored.json',
    'docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json',
    'docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/sources.json',
    'docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/evidence/t1-section-3.54.txt',
    'docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/evidence/t1-section-3.55.txt',
    'docs/engineering/supporting-campaign/thien-khong-menh/candidates.authored.json',
    'docs/engineering/supporting-campaign/thien-khong-menh/sources.json',
    'docs/engineering/supporting-campaign/thien-khong-menh/evidence/t1-section-3.36.txt',
    'docs/engineering/supporting-campaign/tue-cai-tuong-menh/candidates.authored.json',
    'docs/engineering/supporting-campaign/tue-cai-tuong-menh/sources.json',
    'docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.44.txt',
    'docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.58.txt',
    'docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.67.txt',
    'docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-dao.txt',
    'docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-thien-khong.txt',
    'docs/knowledge/research/v3-p2-supporting-giai-than/units.json',
    'docs/knowledge/research/v3-p2-supporting-giai-than/evidence/t1-section-3.47.txt',
    'docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/luu-ha-units.json',
    'docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json',
    'docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.54.txt',
    'docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.55.txt',
    'docs/knowledge/research/v3-p2-supporting-pha-toai-r2/pha-toai-units-r2.json',
    'docs/knowledge/research/v3-p2-supporting-pha-toai-r2/sources.json',
    'docs/knowledge/research/v3-p2-supporting-thien-khong-dao/units.json',
    'docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.22.txt',
    'docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.36.txt',
    'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/thai-tue-units.json',
    'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/tuong-quan-units.json',
    'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.44.txt',
    'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.58.txt',
    'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.67.txt',
    'docs/planning/OD_CALC_LH_01_DECISION_RECORD.md'
]);
const dockerfile = fs.readFileSync(path.join(root, 'deploy/backend.Dockerfile'), 'utf8').replace(/\r\n/g, '\n');
const logical = dockerfile.replace(/\\\n/g, ' ').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

// Runtime stage only; COPY from the build context (not --from=...). The destination is the last token.
const runtimeStart = logical.findIndex((l) => /^FROM\s.*\sAS\s+runtime$/i.test(l));
assert(runtimeStart >= 0, 'runtime stage found');
const contextCopies = logical.slice(runtimeStart).filter((l) => /^COPY\s/i.test(l) && !/--from=/i.test(l))
    .map((l) => l.replace(/^COPY\s+/i, '').split(/\s+/).filter((t) => !t.startsWith('--')))
    .map((tokens) => ({ sources: tokens.slice(0, -1), dest: tokens.at(-1) }));
const sources = contextCopies.flatMap((c) => c.sources.map((s) => s.replace(/^\.\//, '').replace(/\/+$/, '')));

const globToRegExp = (glob) => new RegExp(`^${glob.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')}$`);
/** True when the COPY source would bring `target` into the image: equal, an ancestor directory, or a glob match. */
function copies(source, target) {
    if (source === '.' || source === target || target.startsWith(`${source}/`)) return true;
    if (!source.includes('*')) return false;
    const depth = source.split('/').length;
    return globToRegExp(source).test(target.split('/').slice(0, depth).join('/'));
}

test('the Dockerfile COPY lines were parsed', () => {
    assert(sources.length >= 5, `parsed sources: ${sources.join(', ')}`);
    assert(sources.includes('backend/src'));
    assert(sources.includes('backend/server.js'));
});

test('the image includes the runtime artifact through backend/src', () => {
    const artifact = 'backend/src/knowledge/stars/star-release.v2.json';
    assert(fs.existsSync(path.join(root, artifact)), 'artifact exists');
    assert(sources.some((s) => copies(s, artifact)), 'a COPY line brings the artifact in');
    assert.equal(contextCopies.find((c) => c.sources.includes('backend/src')).dest, './src', 'backend/src lands in /app/backend/src');
    const runtime = fs.readFileSync(path.join(root, 'backend/src/knowledge/stars/starReleaseV2.js'), 'utf8');
    assert(runtime.includes("new URL('./star-release.v2.json', import.meta.url)"), 'the runtime loads the artifact relative to itself');
});

test('every registered V3 wave cohort and unit source is copied into the image', () => {
    const required = [...new Set(V3_WAVE_COHORTS.flatMap(({ cohort, units }) => [cohort, units,
        ...JSON.parse(fs.readFileSync(path.join(root, cohort), 'utf8')).sources.map(source => source.path)]))];
    const missing = required.filter(target => !sources.some(source => copies(source, target)));
    assert.deepEqual(missing, [], 'registered source derivation must not lose cohorts in Git-less images');
});

test('the image permits only exact V3 governance inputs; no legacy packets/ledgers, private bundles or review tools', () => {
    const v3Inputs = [
        'docs/engineering/release-preparation/p2-palaces-cohort-2/candidates.authored.json',
        'docs/engineering/release-preparation/quan-loc-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',
        'docs/engineering/release-preparation/quan-loc-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json',
        'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json',
        'docs/engineering/release-preparation/b19d19-layer/image-observation.json',
        'docs/planning/adoption/DR-B19D19-LAYER.final-disposition.md',

        'docs/knowledge/research/v3-m3-menh-pha-quan-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-vu-khuc-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-cu-mon-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thien-tuong-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thai-am-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-tham-lang-d8a-editorial/candidates.authored.json',
        'docs/planning/adoption/M3-D8A.adoption.json',
        'docs/planning/M3_DECISION_CONTRACT_D8A.md',
        'docs/planning/M3_DECISION_CONTRACT_D8.md',
        'docs/planning/adoption/M3-D8.adoption.json',
        'docs/knowledge/research/v3-m3-menh-thien-co-d8-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thien-luong-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-wave2a-units/SOURCE_EVIDENCE.md',
        'docs/knowledge/research/v3-m3-menh-that-sat-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-pha-quan-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-vu-khuc-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-cu-mon-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thien-tuong-d8a-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thai-am-d8a-editorial/candidates.authored.json',
        'docs/engineering/release-preparation/tai-bach-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json',
        'docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tai-bach-units-2/tai-bach-units-2.json',
        'docs/engineering/release-preparation/tai-bach-batch4-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tai-bach-units-4/tai-bach-units-4.json',
        'docs/engineering/release-preparation/tai-bach-batch5-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tai-bach-units-5/tai-bach-units-5.json',
        'docs/engineering/release-preparation/thien-di-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-thien-di-units/thien-di-units.json',
        'docs/engineering/release-preparation/no-boc-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-no-boc-units/no-boc-units.json',
        'docs/engineering/release-preparation/thien-di-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-thien-di-units-2/thien-di-units-2.json',
        'docs/engineering/release-preparation/phuc-duc-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phuc-duc-units/phuc-duc-units.json',
        'docs/engineering/release-preparation/phu-the-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units/phu-the-units.json',
        'docs/engineering/release-preparation/phuc-duc-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phuc-duc-units-2/phuc-duc-units-2.json',
        'docs/engineering/release-preparation/dien-trach-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units/dien-trach-units.json',
        'docs/engineering/release-preparation/tu-tuc-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tu-tuc-units/tu-tuc-units.json',
        'docs/engineering/release-preparation/phu-mau-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-mau-units/phu-mau-units.json',
        'docs/engineering/release-preparation/dien-trach-batch3-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units-3/dien-trach-units.json',
        'docs/engineering/release-preparation/huynh-de-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-huynh-de-units/huynh-de-units.json',
        'docs/engineering/release-preparation/huynh-de-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-huynh-de-units-2/huynh-de-units-2.json',
        'docs/engineering/release-preparation/quan-loc-batch3-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-quan-loc-units-3/quan-loc-units.json',
        'docs/engineering/release-preparation/tat-ach-batch1-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tat-ach-units/tat-ach-units.json',
        'docs/engineering/release-preparation/dien-trach-batch4-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units-4/dien-trach-units.json',
        'docs/engineering/release-preparation/dien-trach-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-dien-trach-units-d2/dien-trach-units.json',
        'docs/engineering/release-preparation/huynh-de-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-huynh-de-units-d2/huynh-de-units-d2.json',
        'docs/engineering/release-preparation/phu-the-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units-d2/phu-the-units-d2.json',
        'docs/engineering/release-preparation/phuc-duc-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phuc-duc-units-d2/phuc-duc-units-d2.json',
        'docs/engineering/release-preparation/tai-bach-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tai-bach-units-d2/tai-bach-units-d2.json',
        'docs/engineering/release-preparation/tat-ach-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tat-ach-units-d2/tat-ach-units.json',
        'docs/engineering/release-preparation/tu-tuc-d2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-tu-tuc-units-d2/tu-tuc-units.json',
        'docs/engineering/release-preparation/tu-tuc-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/tu-tuc-units-e.json',
        'docs/engineering/release-preparation/no-boc-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/no-boc-units-e.json',
        'docs/engineering/release-preparation/dien-trach-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/dien-trach-units-e.json',
        'docs/engineering/release-preparation/huynh-de-e-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-e-units/huynh-de-units-e.json',
        // Same-ID palace source successors (palace-successor-pins.v1.json): r2 cohorts and units packets.
        'docs/engineering/release-preparation/phu-the-d2-r2-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/no-boc-e-r2-vk1-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/no-boc-e-r2-td2-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/no-boc-e-r2-td3-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/dien-trach-e-r2-vk3-cohort/candidates.authored.json',
        'docs/engineering/release-preparation/huynh-de-e-r2-lt3-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units-d2-r2/phu-the-units-d2-r2.json',
        'docs/knowledge/research/v3-p2-batch-e-units-r2/no-boc-units-e-r2.json',
        'docs/knowledge/research/v3-p2-batch-e-units-r2/dien-trach-units-e-r2.json',
        'docs/knowledge/research/v3-p2-batch-e-units-r2/huynh-de-units-e-r2.json',
        'docs/engineering/release-preparation/phu-mau-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/phu-mau-units-f.json',
        'docs/engineering/release-preparation/phuc-duc-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/phuc-duc-units-f.json',
        'docs/engineering/release-preparation/tai-bach-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/tai-bach-units-f.json',
        'docs/engineering/release-preparation/phu-the-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/phu-the-units-f.json',
        'docs/engineering/release-preparation/tu-tuc-f-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-f-units/tu-tuc-units-f.json',
        'docs/engineering/release-preparation/quan-loc-g-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-g-units/quan-loc-units-g.json',
        'docs/engineering/release-preparation/tu-tuc-g-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-g-units/tu-tuc-units-g.json',
        'docs/engineering/release-preparation/phu-mau-h-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-h-units/phu-mau-units-h.json',
        'docs/engineering/release-preparation/tu-tuc-h-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-batch-h-units/tu-tuc-units-h.json',
        'docs/planning/adoption/M3-D3.ai-delegated.json',
        'docs/planning/adoption/P2-SETS.ai-delegated.json',
        // AUTHORITY_V2 records cited by the D-2 servedUnder source refs (source refs only: the Git-less image never opens the v2 lane).
        'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json',
        'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',
        'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',
        'docs/engineering/release-preparation/phu-mau-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-mau-units-2/phu-mau-units-2.json',
        'docs/engineering/release-preparation/phu-the-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-phu-the-units-2/phu-the-units-2.json',
        'docs/engineering/release-preparation/no-boc-batch2-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p2-no-boc-units-2/no-boc-units-2.json',
        // Supporting-star contextual units: the registration receipts' sourceInputs plus every file the four
        // supporting-*-context-registry-pins.v1.json descriptors load in the public executor (exact files only).
        ...SUPPORTING_CONTEXT_IMAGE_INPUTS,

        'backend/scripts/buildStarRelease.mjs', 'backend/scripts/buildV3Release.mjs',
        'docs/knowledge/releases/ai-reviewers.json', 'docs/knowledge/releases/authorized-reviewers.json',
        'docs/knowledge/releases/v3-interpretation-units',
        'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
        'docs/knowledge/research/v3-p6-editorial-cohort/candidates.authored.json',
        'docs/knowledge/research/v3-p6-editorial-cohort/sources.authored.json',
        'docs/knowledge/research/v3-p6-editorial-cohort/identity-proposals.authored.json',
        'docs/knowledge/research/v3-p6-editorial-cohort/statement-map.authored.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
        'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
        'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
        'docs/knowledge/research/v3-domain-rulings-p1/relation-rulings.json',
        'docs/knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md',
        // Pha Quan x Menh wave units: editorial candidates plus the Wave1 source packets/conventions the executor loads.
        'docs/knowledge/research/v3-m3-menh-cu-mon-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-pha-quan-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thien-tuong-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-vu-khuc-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-wave1a-units/SOURCE_EVIDENCE.md',
        'docs/knowledge/research/v3-m3-menh-wave1a-units/m3w1a-conventions.json',
        'docs/knowledge/research/v3-m3-menh-wave1a-units/menh-wave1a-units.json',
        'docs/knowledge/research/v3-m3-menh-wave1b-units/SOURCE_EVIDENCE.md',
        'docs/knowledge/research/v3-m3-menh-wave1b-units/conventions.local.json',
        'docs/knowledge/research/v3-m3-menh-wave1b-units/wave1b-units.json',
        'docs/knowledge/research/v3-m3-menh-liem-trinh-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thai-am-editorial/candidates.authored.json',
        // Existing current-content cohorts required by the source derivation, not broad research access.
        'docs/knowledge/research/v3-m3-menh-liem-trinh-09-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-ref001-cohost-editorial-1/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-tu-vi-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-thien-phu-editorial/candidates.authored.json',
        'docs/knowledge/research/v3-m3-menh-wave2a-units/wave2a-units.json',
        'docs/knowledge/research/v3-m3-menh-wave2a-units/conventions.local.json',
        'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json',
        'docs/knowledge/research/v3-m3-menh-wave2b-units/conventions.local.json',
        'docs/knowledge/research/v3-m3-menh-wave2b-units/SOURCE_EVIDENCE.md',
        'docs/knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json',
        'docs/knowledge/research/v3-m3-menh-wave2c-units/conventions.local.json',
        'docs/knowledge/research/v3-m3-menh-wave2c-units/SOURCE_EVIDENCE.md',
        'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json',
        'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/gap-units.json',
        'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/conventions.local.json',
        'docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json',
        'docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/conventions.local.json',
        'docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json',
        'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
        'docs/knowledge/research/contextual-stars-v2/SPECS.json'
    ];
    const existingInputs = [
        'backend/package.json', 'backend/server.js', 'backend/src', 'docs/knowledge/*.json',
        ...['decisions', 'interpretation-decisions', 'passages', 'reviews', 'research/fortune', 'research/juan2-palace'].map(p => `docs/knowledge/${p}`)
    ];
    // Exact sources reject a broad docs/releases, backend/scripts or research-directory COPY, even if it
    // currently contains only approved inputs. Newly required inputs need an explicit contract review.
    assert.deepEqual(sources.filter(s => !existingInputs.includes(s)).sort(), [...v3Inputs].sort());
    const forbidden = [
        ...['star-library-v1', 'star-library-v2', 'supporting-stars-v1'].map(f => `docs/knowledge/research/${f}`),
        ...['star-library-v2', 'supporting-stars-v1', 'contextual-stars-v2'].map(f => `docs/knowledge/releases/${f}`),
        'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json',
        'docs/knowledge/research/star-library-v2/inputs/editorial-vi.json',
        'docs/knowledge/research/star-library-v2/inputs/source-evidence.json',
        'docs/knowledge/research/v3-p6-release-candidate-pilot/build.mjs',
        'docs/knowledge/research/v3-p2-ref001-star-specs/build.mjs',
        'scripts/release/record-ai-review.mjs', 'scripts/review', 'backend/test',
        '.b3', '.b3/ai-review/v3/private.json'
    ];
    for (const target of forbidden) for (const source of sources) assert(!copies(source, target), `COPY ${source} would include ${target}`);
    const ignore = fs.readFileSync(path.join(root, '.dockerignore'), 'utf8').replace(/\r\n/g, '\n');
    // Evaluate ordered rules for these exact paths and each parent. This tests build-context
    // inclusion, not merely COPY declarations; sibling files must remain excluded.
    const rules = ignore.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'));
    const included = target => {
        const parts = target.split('/');
        for (let i = 1; i <= parts.length; i++) {
            const prefix = parts.slice(0, i).join('/');
            let allowed = true;
            for (const line of rules) {
                const negated = line.startsWith('!'), pattern = negated ? line.slice(1) : line;
                if (globToRegExp(pattern).test(prefix)) allowed = negated;
            }
            if (!allowed) return false;
        }
        return true;
    };
    for (const target of [
        ...['candidates','sources','identity-proposals','statement-map'].map(n => `docs/knowledge/research/v3-p6-editorial-cohort/${n}.authored.json`),
        'docs/knowledge/research/v3-domain-rulings-p1/relation-rulings.json',
        'docs/knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md',
        'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md'
    ]) assert(included(target), `missing from build context: ${target}`);
    // Every exact research input the V3 COPY lines name (wave cohorts and pinned wave sources) must survive .dockerignore,
    // while sibling builders/validators in those packets stay excluded.
    for (const target of v3Inputs) assert(included(target), `missing from build context: ${target}`);
    for (const dir of [...new Set(v3Inputs.filter(p => p.startsWith('docs/knowledge/research/v3-m3-')).map(p => p.slice(0, p.lastIndexOf('/'))))])
        for (const sibling of ['build-units.mjs', 'validate-editorial-cohort.mjs', 'README.md']) if (!v3Inputs.includes(`${dir}/${sibling}`)) assert(!included(`${dir}/${sibling}`), `unexpected build-context input: ${dir}/${sibling}`);
    for (const target of [
        ...['build.mjs','observe.mjs','witnesses.authored.json','image.png'].map(n => `docs/knowledge/research/v3-p6-editorial-cohort/${n}`),
        ...['README.md','private-bundle.json','build-candidates.mjs'].flatMap(n => [
            `docs/engineering/release-preparation/tai-bach-batch2-cohort/${n}`,
            `docs/knowledge/research/v3-p2-tai-bach-units-2/${n}`,
            `docs/engineering/release-preparation/tai-bach-batch4-cohort/${n}`,
            `docs/knowledge/research/v3-p2-tai-bach-units-4/${n}`,
            `docs/engineering/release-preparation/tai-bach-batch5-cohort/${n}`,
            `docs/knowledge/research/v3-p2-tai-bach-units-5/${n}`,
            `docs/engineering/release-preparation/thien-di-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-thien-di-units/${n}`,
            `docs/engineering/release-preparation/no-boc-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-no-boc-units/${n}`,
            `docs/engineering/release-preparation/thien-di-batch2-cohort/${n}`,
            `docs/knowledge/research/v3-p2-thien-di-units-2/${n}`,
            `docs/engineering/release-preparation/phuc-duc-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-phuc-duc-units/${n}`,
            `docs/engineering/release-preparation/phu-the-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-phu-the-units/${n}`,
            `docs/engineering/release-preparation/phuc-duc-batch2-cohort/${n}`,
            `docs/knowledge/research/v3-p2-phuc-duc-units-2/${n}`,
            `docs/engineering/release-preparation/dien-trach-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-dien-trach-units/${n}`,
            `docs/engineering/release-preparation/tu-tuc-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-tu-tuc-units/${n}`,
            `docs/engineering/release-preparation/phu-mau-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-phu-mau-units/${n}`,
            `docs/engineering/release-preparation/dien-trach-batch3-cohort/${n}`,
            `docs/knowledge/research/v3-p2-dien-trach-units-3/${n}`,
            `docs/engineering/release-preparation/huynh-de-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-huynh-de-units/${n}`,
            `docs/engineering/release-preparation/huynh-de-batch2-cohort/${n}`,
            `docs/knowledge/research/v3-p2-huynh-de-units-2/${n}`,
            `docs/engineering/release-preparation/quan-loc-batch3-cohort/${n}`,
            `docs/knowledge/research/v3-p2-quan-loc-units-3/${n}`,
            `docs/engineering/release-preparation/tat-ach-batch1-cohort/${n}`,
            `docs/knowledge/research/v3-p2-tat-ach-units/${n}`,
            `docs/engineering/release-preparation/dien-trach-batch4-cohort/${n}`,
            `docs/knowledge/research/v3-p2-dien-trach-units-4/${n}`,
            `docs/engineering/release-preparation/phu-mau-batch2-cohort/${n}`,
            `docs/knowledge/research/v3-p2-phu-mau-units-2/${n}`,
            `docs/engineering/release-preparation/phu-the-batch2-cohort/${n}`,
            `docs/knowledge/research/v3-p2-phu-the-units-2/${n}`,
            `docs/engineering/release-preparation/no-boc-batch2-cohort/${n}`,
            `docs/knowledge/research/v3-p2-no-boc-units-2/${n}`
        ]),
        // Supporting contextual siblings: receipts, verifiers, builders, validators and READMEs stay outside.
        ...['README.md', 'handoff.json', 'verify.mjs'].flatMap(n => ['giai', 'khong-dao', 'tue-cai-tuong', 'luu-pha']
            .map(f => `docs/engineering/release-preparation/supporting-${f}-context-1/${n}`)),
        'docs/engineering/release-preparation/supporting-luu-pha-context-1/baseline.json',
        ...['README.md', 'build-controls.mjs', 'capture-source.py', 'validate.mjs'].flatMap(n => [
            `docs/engineering/supporting-campaign/thien-khong-menh/${n}`,
            `docs/engineering/supporting-campaign/tue-cai-tuong-menh/${n}`,
            `docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/${n}`]),
        'docs/engineering/supporting-campaign/thien-khong-menh/engine-controls.json',
        'docs/engineering/supporting-campaign/README.md', 'docs/engineering/supporting-campaign/inventory.generated.json',
        ...['README.md', 'ENGINEERING_HANDOFF.md', 'build-pins.mjs', 'validate.mjs'].flatMap(n => ['giai-than', 'thien-khong-dao', 'tue-cai-tuong', 'luu-ha-pha-toai']
            .map(f => `docs/knowledge/research/v3-p2-supporting-${f}/${n}`)),
        'docs/knowledge/research/v3-p2-supporting-giai-than/engine-controls.json',
        ...['README.md', 'build.mjs', 'input-pins.json'].map(n => `docs/engineering/supporting-campaign/placement/${n}`),
        'docs/knowledge/research/v3-domain-rulings-p1/build.mjs', 'docs/tuvi/RELEASE_GOVERNANCE_V2.md',
        '.b3/ai-review/v3/private.json',
        ...['README.md','tool.mjs','private-bundle.json'].map(n=>'docs/knowledge/releases/v3-interpretation-units/cohorts/'+n)
    ]) assert(!included(target), `unexpected build-context input: ${target}`);
    // The one V3-family directory COPY is bounded by the build context: only canonical ledger and JSON
    // review/revision records, never README, local bundles, executable review tools or research builders.
    for (const line of [
        '.b3', 'scripts', 'backend/test', 'backend/scripts/*',
        '!backend/scripts/buildStarRelease.mjs', '!backend/scripts/buildV3Release.mjs',
        'docs/knowledge/releases/*', '!docs/knowledge/releases/ai-reviewers.json',
        '!docs/knowledge/releases/authorized-reviewers.json', '!docs/knowledge/releases/v3-interpretation-units',
        'docs/knowledge/releases/v3-interpretation-units/*',
        '!docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json',
        'docs/knowledge/releases/v3-interpretation-units/ai-reviews/*',
        '!docs/knowledge/releases/v3-interpretation-units/ai-reviews/*.json',
        'docs/knowledge/releases/v3-interpretation-units/revisions/*',
        '!docs/knowledge/releases/v3-interpretation-units/revisions/*.json',
        '!docs/knowledge/releases/v3-interpretation-units/qa-findings',
        'docs/knowledge/releases/v3-interpretation-units/qa-findings/*',
        '!docs/knowledge/releases/v3-interpretation-units/qa-findings/*.json'
    ]) assert(ignore.split('\n').includes(line), `missing build-context boundary: ${line}`);
    // Post-release QA finding reports that buildV3Release reads (RECORDED_V3_QA_FINDINGS) ship as exact JSON records only.
    for (const target of [
        'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6dGhpZW5fdHVvbmc6ZGllbl90cmFjaDox-31e58f5bd0e4-qa1.json',
        'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ-ffd4ac612b20-qa1.json',
        'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6bHV1X2hhOm1lbmg6MQ-7347ad93e6bd-qa1.json',
        'docs/knowledge/releases/v3-interpretation-units/qa-findings/v3u-UDI6bHV1X2hhOm1lbmg6Mg-a17f4f219f6d-qa1.json',
        'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-19.json'
    ]) assert(included(target), `missing from build context: ${target}`);
    assert(!included('docs/knowledge/releases/v3-interpretation-units/qa-findings/README.md'), 'unexpected build-context input: qa-findings README');
});

test('the runtime artifact contains paragraph text only for the released records (RELEASED_STAR_IDS); no other runtime file carries any', () => {
    const inputs = readInputs();
    const eligible = new Set(deriveStarRelease(inputs).evaluation.eligibleStarIds);
    assert.deepEqual([...eligible], RELEASED_STAR_IDS, 'policy V2 releases exactly RELEASED_STAR_IDS');
    const artifactPath = path.join(root, 'backend/src/knowledge/stars/star-release.v2.json');
    const artifactText = fs.readFileSync(artifactPath, 'utf8');
    const artifact = JSON.parse(artifactText);
    assert.equal(artifact.stars.length, 14);
    for (const item of artifact.stars) {
        if (eligible.has(item.starId)) {
            assert.deepEqual(Object.keys(item), ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance'], item.starId);
            assert.equal(item.publication, 'released', item.starId);
            assert.equal(item.contentDigest, RELEASED_DIGESTS[item.starId], item.starId);
            continue;
        }
        assert.deepEqual(Object.keys(item), ['starId', 'publication'], item.starId);
        assert.equal(item.publication, 'withheld', item.starId);
    }
    // No paragraph, theme label or digest of a withheld record, no superseded text of a released record (fixtures/aiReleaseFixtures.mjs).
    assert.deepEqual(unreleasedTextIn(artifactText, inputs), []);
    assert(!/summaryVi|explainerVi/.test(artifactText), 'no editorial source keys');
    // Every other file of the runtime tree carries no paragraph text of any record (effective or raw).
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
    const prefixes = [inputs.packet, inputs.rawPacket].flatMap((p) => JSON.parse(p).records).flatMap((r) => r.publicContent.paragraphs.filter((p) => p.length > 60).map((p) => p.slice(0, 40)));
    for (const file of walk(path.join(root, 'backend/src'))) {
        if (file === artifactPath) continue;
        const text = fs.readFileSync(file, 'utf8');
        for (const prefix of prefixes) assert(!text.includes(prefix), `${path.relative(root, file)} carries draft text`);
    }
});

// Reconstruct through the actual runtime COPY boundary, not the developer checkout's wider source tree.
test('every registered V3 identity derives from only the image-admitted files', () => {
    const result = deriveV3Packet(relative => sources.some(source => copies(source, relative))
        ? fs.readFileSync(path.join(root, relative), 'utf8').replace(/\r\n/g, '\n') : null);
    assert.equal(result.problem, null);
    assert.deepEqual(result.packet.records.map(r => r.starId), V3_RECORD_IDS);
});

// The public executor loads every file its supporting context pin descriptor names (hash-checked, fail closed); the
// registration receipts name the derivation inputs. Both sets must be in the image, and the literal inventory must
// be exactly what they require beyond files the image already carried.
test('every supporting contextual receipt input and executor-pinned file is image-admitted', () => {
    const pinned = ['supporting-context', 'supporting-thien-khong-context', 'supporting-tue-cai-tuong-context', 'supporting-luu-ha-pha-toai-context', 'supporting-pha-toai-r2-context']
        .flatMap(n => Object.keys(JSON.parse(fs.readFileSync(path.join(root, `backend/src/knowledge/semantics/interpretationV3/${n}-registry-pins.v1.json`), 'utf8')).files));
    const receipts = ['giai', 'khong-dao', 'tue-cai-tuong', 'luu-pha']
        .flatMap(n => JSON.parse(fs.readFileSync(path.join(root, `docs/engineering/release-preparation/supporting-${n}-context-1/handoff.json`), 'utf8')).sourceInputs)
        // The Phá Toái r2 successor receipt (its base receipt above stays as registered).
        .concat(JSON.parse(fs.readFileSync(path.join(root, 'docs/engineering/release-preparation/supporting-pha-toai-context-2/handoff.json'), 'utf8')).sourceInputs);
    const required = [...new Set([...pinned, ...receipts])];
    assert.deepEqual(required.filter(target => !sources.some(source => copies(source, target))), []);
    const elsewhere = target => sources.some(source => !SUPPORTING_CONTEXT_IMAGE_INPUTS.includes(source) && copies(source, target));
    assert.deepEqual(required.filter(target => !elsewhere(target)).sort(), [...SUPPORTING_CONTEXT_IMAGE_INPUTS].sort());
});
