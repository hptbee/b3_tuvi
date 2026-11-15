// Writes the add-only freeze manifest FROZEN.sha256.json (sha256 of the LF text of every generated successor file). Refuses to overwrite an
// existing manifest: a frozen file is never rewritten; a change needs a new successor directory.
//   node docs/knowledge/research/v3-p2-wave-g2-br-successor/tools/freeze.mjs
import { existsSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { generated, FROZEN_PATH } from '../validate-wave-g2-successor.mjs';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
if (existsSync(ROOT + FROZEN_PATH)) { console.error('G2S_FROZEN: manifest exists; refusing to overwrite'); process.exit(1); }
const files = Object.fromEntries(Object.entries(generated()).sort(([a], [b]) => a.localeCompare(b)).map(([p, t]) => [p, createHash('sha256').update(t, 'utf8').digest('hex')]));
writeFileSync(ROOT + FROZEN_PATH, JSON.stringify({ schema: 'b3.research-freeze/1', scope: 'ADD_ONLY', about: 'Wave-G2 successor generated files. Never rewritten; a change needs a new successor directory.', files }, null, 1) + '\n');
console.log(`frozen ${Object.keys(files).length} files`);
