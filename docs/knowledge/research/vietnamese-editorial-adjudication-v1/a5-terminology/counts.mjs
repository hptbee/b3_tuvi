// A5 self-check (read-only). Re-counts term usages recorded in TERMS.json.
// Drift guard: strict only while the combined LF sha256 of all scanned
// backend/src + frontend/src files equals TERMS.json.inputs.combinedSha256;
// otherwise warn and exit 0. `--stamp` rewrites only TERMS.json.inputs (A5 dir).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../..');
const TERMS = path.join(HERE, 'TERMS.json');
const EXTS = new Set(['.js', '.jsx', '.mjs', '.json', '.css']);
const CR = String.fromCharCode(13);
const LF = String.fromCharCode(10);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXTS.has(path.extname(e.name))) out.push(p);
  }
  return out;
}

const files = [...walk(path.join(ROOT, 'backend/src')), ...walk(path.join(ROOT, 'frontend/src'))]
  .map((f) => path.relative(ROOT, f).split(path.sep).join('/'))
  .sort();
const texts = new Map();
const h = crypto.createHash('sha256');
for (const f of files) {
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8').split(CR).join('');
  texts.set(f, t.normalize('NFC').split(LF));
  h.update(f + ':' + crypto.createHash('sha256').update(t).digest('hex') + LF);
}
const combined = h.digest('hex');

function total(term) {
  const t = term.normalize('NFC');
  let n = 0;
  for (const lines of texts.values()) {
    for (const l of lines) {
      let j = -1;
      while ((j = l.indexOf(t, j + 1)) >= 0) n++;
    }
  }
  return n;
}

const doc = JSON.parse(fs.readFileSync(TERMS, 'utf8'));
if (process.argv.includes('--stamp')) {
  doc.inputs = { fileCount: files.length, combinedSha256: combined, hashRecipe: 'sha256 over lines "<repo path>:<sha256 of LF content>\\n" for sorted backend/src + frontend/src files with ext js/jsx/mjs/json/css' };
  fs.writeFileSync(TERMS, JSON.stringify(doc, null, 2) + LF);
  console.log('stamped', doc.inputs.fileCount, combined);
  process.exit(0);
}
if (!doc.inputs || doc.inputs.combinedSha256 !== combined) {
  console.warn('WARN: backend/frontend inputs drifted from recorded hash; skipping strict count check.');
  process.exit(0);
}
let bad = 0;
for (const c of doc.concepts) {
  const checks = [[c.shortForm, c.canonicalUsage.total], ...c.acceptedVariants.map((v) => [v.term, v.usage.total])];
  for (const [term, want] of checks) {
    const got = total(term);
    if (got !== want) { bad++; console.error(`MISMATCH ${c.id} "${term}": recorded ${want}, counted ${got}`); }
  }
}
if (bad) process.exit(1);
console.log(`OK: ${doc.concepts.length} concepts, ${files.length} files, counts match.`);
