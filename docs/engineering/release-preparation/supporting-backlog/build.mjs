import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { CANONICAL_SUPPORTING_STAR_IDS } from '../../../../backend/src/knowledge/stars/supportingStarContent.js';
import { defaultSupportingStarRelease } from '../../../../backend/src/knowledge/stars/supportingStarRelease.js';

if (process.argv.includes('--overlay')) {
  await import('./overlay.mjs');
  process.exit(0);
}

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const target = fileURLToPath(new URL('matrix.generated.json', import.meta.url));
const prep = 'docs/engineering/release-preparation/';
const research = 'docs/knowledge/research/';
const manifest = new Map();
const pin = (file) => {
  const bytes = fs.readFileSync(path.join(root, file));
  manifest.set(file, createHash('sha256').update(bytes).digest('hex'));
  return bytes;
};
const read = (file) => JSON.parse(pin(file));
const ref = (file, pointer) => ({ file, pointer });
const packetFiles = [
  research + 'supporting-stars-v1/SUPPORTING_STARS.json',
  research + 'supporting-stars-c2/ready-records.authored.json',
  research + 'supporting-stars-c2/blocked-records.authored.json',
  ...fs.readdirSync(path.join(root, prep)).filter((name) => name.startsWith('supporting-') && name !== 'supporting-backlog')
    .sort().flatMap((name) => fs.readdirSync(path.join(root, prep, name)).filter((file) => file.endsWith('.json')).sort().map((file) => prep + name + '/' + file))
];
const packets = new Map(packetFiles.map((file) => [file, read(file)]));
const occurrences = new Map();
const scalars = ['state', 'status', 'meaning', 'source', 'disposition', 'blocker', 'blockers', 'contractReadiness',
  'generalMeaning', 'technicalChecks', 'technicalVerification', 'canonicalRegistration', 'editorialReview', 'publication',
  'sourceRevision', 'sourceSpanHash', 'contentDigest', 'proposedContentDigest'];
function walk(value, file, pointer = '') {
  if (!value || typeof value !== 'object') return;
  const ids = typeof value.starId === 'string' ? [value.starId] : Array.isArray(value.starIds) ? value.starIds : [];
  for (const id of ids) {
    const list = occurrences.get(id) ?? [];
    list.push({ ...ref(file, pointer), scope: ids.length > 1 ? 'SHARED_RECORD_NOT_INDIVIDUAL' : 'INDIVIDUAL_ID_REFERENCE',
      recordedFields: Object.fromEntries(scalars.filter((key) => Object.hasOwn(value, key)).map((key) => [key, value[key]])) });
    occurrences.set(id, list);
  }
  for (const [key, child] of Object.entries(value)) walk(child, file, pointer + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1'));
}
for (const [file, data] of packets) walk(data, file);

const placementFiles = [
  [research + 'v3-f01-independent-placement-audit/audit.json', 'rows'],
  [research + 'v3-f01-supporting-placement-audit/supporting-audit.json', 'rows'],
  [research + 'v3-f01-final-placement-and-boundary-audit/final-audit.json', 'primary']
];
const placement = new Map();
for (const [file, field] of placementFiles) {
  const data = read(file);
  data[field].forEach((row, i) => {
    if (row.fixtureId !== 'REF001') return;
    const id = row.starId ?? row.fact;
    const items = placement.get(id) ?? [];
    items.push({ ...ref(file, '/' + field + '/' + i), profile: row.profile ?? row.sourceProfile,
      classification: row.classification, sourceRefs: row.sourceRef ?? row.sourceEvidence ?? row.evidence ?? null });
    placement.set(id, items);
  });
}
const catalog = listCatalogStars();
const groups = Object.fromEntries(['chinh_tinh', 'tu_hoa', 'marker', 'phu_tinh'].map((category) => [category, catalog.filter((row) => row.category === category).length]));
assert.deepEqual(groups, { chinh_tinh: 14, tu_hoa: 4, marker: 2, phu_tinh: 79 });
assert.equal(catalog.length, 99);
const canonical = new Set(CANONICAL_SUPPORTING_STAR_IDS);
assert.equal(canonical.size, 21);
const artifactPath = 'backend/src/knowledge/stars/supporting-star-release.v1.json';
const artifact = read(artifactPath);
assert.equal(defaultSupportingStarRelease.artifactValid, true);
assert.deepEqual([...artifact.stars.map((row) => row.starId)].sort(), [...canonical].sort());
assert.equal(defaultSupportingStarRelease.releasedStarIds().length, 0);
for (const file of ['backend/src/engine/starCatalog.js', 'backend/src/engine/constants.js',
  'backend/src/data/meanings/legacy-stars.v1.json', 'backend/src/knowledge/stars/supportingStarContent.js',
  'backend/src/knowledge/stars/supportingRegistrations.js', 'backend/src/knowledge/stars/supportingStarRelease.js']) pin(file);

const reservedA = new Set(['thien_tru', 'thien_tho', 'thien_quan', 'thien_phuc', 'tam_thai', 'bat_toa', 'giai_than', 'thien_tai', 'an_quang', 'thien_quy']);
const reservedC = new Set(['long_tri', 'phuong_cac', 'thai_phu', 'phong_cao', 'duong_phu', 'hoa_cai', 'dia_giai', 'thien_giai', 'thien_duc', 'nguyet_duc']);
const classify = (id) => {
  if (canonical.has(id)) return ['CANONICAL_WITHHELD', 'Obtain eligible exact-current-digest review; preserve source and profile limits.'];
  if (['thien_hinh', 'thien_dieu', 'dao_hoa', 'hong_loan', 'thien_hy'].includes(id)) return ['AUTHORED_BOUNDED_LOCAL_CORE', 'Inspect existing five-star handoff and exact sources for additive withheld registration.'];
  if (['duong_phu', 'hoa_cai'].includes(id)) return ['AUTHORED_SOURCE_READY_IN_EXISTING_COHORT_C', 'Continue existing cohort C registration ownership; no duplicate proposal.'];
  if (['thai_tue', 'quan_phu_f9', 'thieu_am'].includes(id)) return ['AUTHORED_LOCATOR_ONLY', 'Acquire exact local source captures and span hashes before registration.'];
  if (['thien_khoi', 'thien_viet'].includes(id)) return ['PAIR_ONLY_CONTRACT_GAP', 'Resolve pair representation without splitting shared attribution into individual meaning.'];
  if (id === 'thien_tai') return ['AUTHORED_REMOTE_HASH_LOCATORS', 'Resolve canonical UTF-8 source-span gap with cohort A owner.'];
  if (id === 'thien_khong') return ['IDENTITY_DEFERRED', 'Resolve classical 天空 versus engine year-based Thiên Không identity; retain owner/image-check boundary.'];
  if (id === 'tieu_hao') return ['AUTHORED_SOURCE_LIMITED', 'Resolve terse individual source predicate before registration.'];
  if (['tang_mon', 'bach_ho', 'tu_phu', 'truc_phu', 'long_duc', 'phuc_duc', ...reservedA, ...reservedC].includes(id)) return ['SOURCE_LIMITED', 'Resolve existing individual attribution, source completeness and stated identity/profile blockers.'];
  return ['NO_INDIVIDUAL_DRAFT_IN_SCANNED_PACKETS', 'Locate individually attributable general-meaning evidence; author only after identity and scope inspection.'];
};
const evidenceFor = (id, state, found) => {
  const suffix = state === 'CANONICAL_WITHHELD' ? null
    : state === 'AUTHORED_BOUNDED_LOCAL_CORE' ? 'supporting-five-knowledge/handoff.generated.json'
    : state === 'AUTHORED_SOURCE_READY_IN_EXISTING_COHORT_C' ? 'supporting-cohort-c-1/handoff.generated.json'
    : state === 'AUTHORED_LOCATOR_ONLY' ? 'supporting-cohort-d-followup/handoff.json'
    : state === 'PAIR_ONLY_CONTRACT_GAP' ? 'supporting-khoi-viet-c1/candidate.authored.json'
    : state === 'AUTHORED_REMOTE_HASH_LOCATORS' ? 'supporting-ten-star-scope/handoff.generated.json'
    : state === 'IDENTITY_DEFERRED' ? 'supporting-stars-v1/SUPPORTING_STARS.json'
    : id === 'tieu_hao' || id === 'tang_mon' || id === 'bach_ho' ? 'supporting-hao-tang-bach-1/handoff.generated.json'
    : reservedC.has(id) ? 'supporting-cohort-c-1/blocked.authored.json'
    : reservedA.has(id) ? 'supporting-ten-star-scope/source-audit.json'
    : 'supporting-cohort-d-1/blocked.authored.json';
  if (state === 'CANONICAL_WITHHELD') return [ref(artifactPath, '/stars/' + artifact.stars.findIndex((row) => row.starId === id))];
  if (state === 'NO_INDIVIDUAL_DRAFT_IN_SCANNED_PACKETS') return [];
  const matches = found.filter((item) => item.file.endsWith(suffix));
  assert.ok(matches.length, `Missing status evidence: ${id} ${state}`);
  return matches.map(({ file, pointer }) => ref(file, pointer));
};
const rows = catalog.filter((row) => row.category === 'phu_tinh').map(({ starId, displayName }) => {
  const found = occurrences.get(starId) ?? [];
  const [state, nextAction] = classify(starId);
  const envelope = defaultSupportingStarRelease.entry(starId);
  assert.equal(envelope?.publication.state ?? null, canonical.has(starId) ? 'withheld' : null);
  return { starId, displayName, catalogEvidence: ref('backend/src/engine/starCatalog.js', null),
    canonical: canonical.has(starId), publicRuntime: envelope ? 'WITHHELD' : 'NOT_REGISTERED',
    state, stateEvidence: evidenceFor(starId, state, found), nextAction,
    ownership: reservedA.has(starId) ? 'RESERVED_COHORT_A' : reservedC.has(starId) ? 'RESERVED_COHORT_C_PR398' : 'REMAINING_BACKLOG',
    placementClassifications: [...new Set((placement.get(starId) ?? []).map((item) => item.classification))].sort(),
    placementEvidence: placement.get(starId) ?? [], packetReferences: found };
});
const counts = (field) => Object.fromEntries([...new Set(rows.map((row) => row[field]))].sort().map((key) => [key, rows.filter((row) => row[field] === key).length]));
const output = { schema: 'b3.supporting-backlog-inventory/1', baseline: 'a21bd621',
  evidenceClass: 'REPOSITORY_SNAPSHOT_NOT_EDITORIAL_APPROVAL',
  ownershipBasis: 'Task coordination reservation, not repository authorship or release authority; PR398 reservation is supplied by the parent task.',
  scanScope: packetFiles, catalogGroups: groups, totals: { catalog: 99, supporting: rows.length, canonical: canonical.size, withheldCanonical: 21, released: 0 },
  stateCounts: counts('state'), ownershipCounts: counts('ownership'),
  limits: ['Placement references are existing REF001 source-profile rows, not fresh audit results or universal verification.',
    'Missing placement rows mean no REF001 row in the three selected audit arrays; they do not establish missing placement verification.',
    'Packet references record historical claims verbatim and may predate canonical registration. Current runtime and registration take precedence.',
    'No-draft status is limited to scanScope, not an assertion that no source or research exists elsewhere.',
    'Source authentication, rights, exact-current editorial review and public release are separate gates.'],
  rows, sourceFiles: [...manifest].sort(([a], [b]) => a.localeCompare(b)).map(([file, sha256]) => ({ file, sha256 })) };
const serialized = JSON.stringify(output, null, 2) + '\n';
if (process.argv.includes('--write')) fs.writeFileSync(target, serialized);
else assert.equal(fs.readFileSync(target, 'utf8'), serialized, 'Inventory is stale; inspect changes and explicitly regenerate with --write.');
console.log(JSON.stringify({ outcome: 'PASS', ...output.totals, stateCounts: output.stateCounts }));
