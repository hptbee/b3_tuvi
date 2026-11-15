// Writes the freeze manifest FROZEN.sha256.json (sha256 of the LF text of every generated successor file).
//   node docs/knowledge/research/v3-p2-wave-g2-br-successor/tools/freeze.mjs                    first freeze; refuses if a manifest exists
//   node docs/knowledge/research/v3-p2-wave-g2-br-successor/tools/freeze.mjs --revise "<reason>" records an explicit, append-only revision
// A revision keeps every earlier file hash in `revisions[]` (never deleted), so the history of a frozen file stays auditable. The unit
// packets themselves are never revised (a change to an encoding needs a new successor directory); --revise refuses one.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { generated, FROZEN_PATH } from '../validate-wave-g2-successor.mjs';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const RD = 'docs/knowledge/research/v3-p2-wave-g2-br-successor/';
const files = Object.fromEntries(Object.entries(generated()).sort(([a], [b]) => a.localeCompare(b)).map(([p, t]) => [p, createHash('sha256').update(t, 'utf8').digest('hex')]));
const [mode, reason] = process.argv.slice(2);
if (!existsSync(ROOT + FROZEN_PATH)) {
    if (mode) { console.error('no manifest to revise'); process.exit(1); }
    writeFileSync(ROOT + FROZEN_PATH, JSON.stringify({ schema: 'b3.research-freeze/1', scope: 'ADD_ONLY', about: 'Wave-G2 successor generated files.', files, revisions: [] }, null, 1) + '\n');
    console.log(`frozen ${Object.keys(files).length} files`); process.exit(0);
}
if (mode !== '--revise' || !reason) { console.error('G2S_FROZEN: manifest exists; use --revise "<reason>"'); process.exit(1); }
const old = JSON.parse(readFileSync(ROOT + FROZEN_PATH, 'utf8'));
const changed = Object.keys(files).filter(p => old.files[p] !== files[p]);
if (changed.some(p => p.startsWith(RD))) { console.error('G2S_FROZEN: a unit packet changed; that needs a new successor directory'); process.exit(1); }
if (Object.keys(old.files).some(p => !Object.hasOwn(files, p))) { console.error('G2S_FROZEN: a frozen file disappeared'); process.exit(1); }
const revisions = [...(old.revisions ?? []), { revision: (old.revisions ?? []).length + 2, reason, previous: Object.fromEntries(changed.filter(p => old.files[p]).map(p => [p, old.files[p]])) }];
writeFileSync(ROOT + FROZEN_PATH, JSON.stringify({ ...old, files, revisions }, null, 1) + '\n');
console.log(`revised ${changed.length} files`);
