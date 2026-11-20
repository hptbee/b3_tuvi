import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const out = resolve(dirname(fileURLToPath(import.meta.url)), 'matrix.json');
const paths = {
  census: 'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json',
  queue: 'docs/engineering/release-preparation/supporting-wave7-release-queue/wave7-release-queue.generated.json',
  batchO: 'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json',
  amendment: 'docs/knowledge/research/phutinh-sources-wave4-amendment/amendments.authored.json',
  v3: 'backend/src/knowledge/v3Release/v3-release.v1.json',
};
const data = Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, JSON.parse(readFileSync(resolve(root, path), 'utf8'))]));
const sha256 = (path) => createHash('sha256').update(readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
if (sha256(paths.v3) !== data.queue.v3ReleaseBaseline.v3ReleaseLfSha256) throw new Error('Wave 7 queue does not match current V3 release artifact');
const stars = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'loc_ton', 'dia_khong', 'dia_kiep', 'thien_ma', 'thien_hinh', 'thien_dieu', 'thai_tue', 'tue_pha', 'tuong_quan', 'phuc_binh', 'dao_hoa', 'hong_loan', 'dau_quan', 'thien_khoc', 'thien_hu', 'dai_hao', 'tieu_hao', 'co_than', 'qua_tu', 'kiep_sat'];
const palaces = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const retracted = new Set(data.amendment.retractedRecords.map((r) => r.cell));
const waveKeys = ['wave2', 'wave3', 'wave4', 'wave5', 'wave6', 'wave7', 'wave8', 'wave9', 'wave10', 'wave11', 'wave12', 'wave13'];
const cells = [];
for (const star of stars) for (const palace of palaces) {
  const key = `${star}:${palace}`;
  const census = data.census.cells.find((r) => r.cell === key);
  if (!census) throw new Error(`Missing census cell ${key}`);
  const queue = data.queue.preparedCandidates.filter((r) => r.cellKey === key);
  const o = data.batchO.group1AuthoredToanThuQaQ1bCandidates.filter((r) => r.cell === key);
  const registered = data.queue.registeredV3SupportingUnits.filter((r) => r.cellKey === key);
  const retractionBasis = [
    ...(retracted.has(key) ? ['WAVE4_WRONG_STAR_SUBJECT'] : []),
    ...(census.p0Retracted ? ['P0_AUDIT_RETRACTED'] : []),
  ];
  const rawContracts = [...queue.flatMap((r) => r.requiredContractKeys.requiredContracts), ...o.flatMap((r) => r.requiredContracts)];
  cells.push({
    cell: key,
    censusWave14Status: census.wave14Status,
    earlierStatuses: Object.fromEntries(waveKeys.map((w) => [w, census[`${w}Status`]]).filter(([, v]) => Boolean(v))),
    historicalSourceRetracted: retractionBasis.length > 0,
    retractionBasis,
    p0AuditStatus: census.p0AuditStatus ?? null,
    preparedCohortUnits: queue.map((r) => r.unitId).sort(),
    authoredSpecUnits: o.map((r) => r.unitId).sort(),
    registeredUnits: registered.map((r) => ({ unitId: r.unitId, publication: r.publication, digest: r.contentDigest })),
    pendingDecisions: [...new Set([...queue.flatMap((r) => r.requiredContractKeys.requiredDecisions), ...o.flatMap((r) => r.requiredDecisions), ...rawContracts.filter((s) => s.includes('#'))])].sort(),
    requiredContracts: [...new Set(rawContracts.map((s) => s.split('#')[0]))].sort(),
    note: 'Historical indexes only; no independent source adjudication, review, or served status is inferred.',
  });
}
if (new Set(stars).size !== 30 || cells.length !== 360) throw new Error('Unexpected campaign scope');
const result = JSON.stringify({ schema: 'b3.supporting-thirty-campaign-matrix/1', status: 'HISTORICAL_TRIAGE_NOT_REVIEW_OR_RELEASE', stars, palaces, inputs: Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, { path, lfSha256: sha256(path) }])), cells }, null, 2) + '\n';
if (process.argv[2] === '--write') writeFileSync(out, result);
else if (process.argv[2] === '--check') {
  if (readFileSync(out, 'utf8').replace(/\r\n/g, '\n') !== result) throw new Error('Matrix or its source data changed');
  console.log(`Verified ${stars.length} stars and ${cells.length} cells`);
} else throw new Error('Usage: node build-matrix.mjs --write|--check');
