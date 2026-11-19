import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Read-only audit of existing inert candidates; does not determine release eligibility.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const output = resolve(dirname(fileURLToPath(import.meta.url)), 'EXISTING_CANDIDATES.md');
const queue = JSON.parse(readFileSync(resolve(root, 'docs/engineering/release-preparation/supporting-wave7-release-queue/wave7-release-queue.generated.json'), 'utf8'));
const stars = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const candidates = queue.preparedCandidates.filter((item) => stars.includes(item.starId));
const hash = (data) => createHash('sha256').update(data).digest('hex');
const normalized = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n');
const rows = [];
for (const star of stars) {
  rows.push(`\n## ${star}\n`);
  const items = candidates.filter((item) => item.starId === star);
  if (!items.length) {
    rows.push('No candidate in the Wave 7 queue. See the 120-cell triage and owner decision below.');
    continue;
  }
  rows.push('| Candidate | Source locator | Source file digest | Offline positive / negative matches | Unresolved leaf | Locator gated | Decisions |');
  rows.push('| --- | --- | --- | ---: | --- | --- | --- |');
  for (const item of items) {
    const source = item.sourceLocator;
    const actual = hash(normalized(source.path));
    if (actual !== source.fileLfSha256) throw new Error(`Source digest mismatch: ${item.unitId}`);
    const manifest = hash(normalized(item.batchManifestPath));
    if (manifest !== item.batchManifestLfSha256) throw new Error(`Manifest digest mismatch: ${item.unitId}`);
    const decisions = item.requiredContractKeys.requiredDecisions.map((value) => `\`${value}\``).join(', ') || 'none recorded';
    rows.push(`| \`${item.unitId}\` | \`${source.locatorKey}\` | verified | ${item.witnesses.positiveMatchControls} / ${item.witnesses.negativeOrExcludedControls} | ${item.remainingSemanticBlockers.hasUnresolvedLeaf ? 'yes' : 'no'} | ${item.locatorOrPlateGated ? 'yes' : 'no'} | ${decisions} |`);
  }
}
const result = `# Existing ten-star candidates: source and witness inventory\n\n` +
  `Research handoff only, based on the committed Wave 7 queue. These are existing INERT candidates, not new registrations, approvals or releases. ` +
  `The source and manifest columns verify LF-normalized file SHA-256 against the queue; this is not source authentication, rights clearance, span verification, or semantic review. ` +
  `Witness counts are the queue's offline results under simulated contracts, not a new engine run or live authority. Zero positive matches requires investigation; it does not prove a chart is impossible. ` +
  `All owner and editorial gates remain in force.\n\n` +
  `There are ${candidates.length} candidate units in ${new Set(candidates.map((item) => item.cellKey)).size} distinct cells. ` +
  `${candidates.filter((item) => !item.witnesses.positiveMatchControls).length} units have no recorded offline positive match; ` +
  `all ${candidates.length} source-file and manifest digests match their queue pins.\n` + rows.join('\n') +
  `\n\n## Khôi–Việt boundary\n\n` +
  `The existing [owner decision](../../../planning/adoption/OD-SUP-KV-01.decision.md) point 2 explicitly leaves the identified joint-subject palace clauses unencoded; it also preserves unresolved edition and rights questions. ` +
  `Do not convert these passages into individual readings or create a contextual unit without the required authority and source evidence. ` +
  `The existing [120-cell triage](../supporting-ten-star-audit/README.md) records the remaining cells and their prior source status.\n`;

if (process.argv[2] === '--write') writeFileSync(output, result);
else if (process.argv[2] === '--check') {
  if (readFileSync(output, 'utf8') !== result) throw new Error('Inventory differs from current queue or source files');
  console.log(`Verified ${candidates.length} candidates in ${new Set(candidates.map((item) => item.cellKey)).size} cells`);
} else throw new Error('Usage: node audit-existing.mjs --write|--check');
