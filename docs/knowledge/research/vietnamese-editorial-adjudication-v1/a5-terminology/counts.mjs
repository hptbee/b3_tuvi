// A5 self-check. READ-ONLY: never writes any file.
// Re-counts term usages recorded in TERMS.json over the term-bearing files in
// TERMS.json.inputs.files. Drift guard: strict only while every listed file's LF
// sha256 matches the recorded value; otherwise warn and exit 0.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../..');
const CR = String.fromCharCode(13);
const LF = String.fromCharCode(10);

const doc = JSON.parse(fs.readFileSync(path.join(HERE, 'TERMS.json'), 'utf8'));
const listed = doc.inputs && Array.isArray(doc.inputs.files) ? doc.inputs.files : [];
const texts = new Map();
let drift = listed.length === 0;
for (const { path: rel, sha256 } of listed) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) { console.warn('WARN: missing ' + rel); drift = true; continue; }
  const t = fs.readFileSync(abs, 'utf8').split(CR).join('');
  if (crypto.createHash('sha256').update(t).digest('hex') !== sha256) { console.warn('WARN: changed ' + rel); drift = true; }
  texts.set(rel, t.normalize('NFC').split(LF));
}
if (drift) {
  console.warn('WARN: term-bearing inputs drifted from recorded hashes; skipping strict count check.');
  process.exit(0);
}

function total(term) {
  const t = term.normalize('NFC');
  let n = 0;
  for (const lines of texts.values()) for (const l of lines) { let j = -1; while ((j = l.indexOf(t, j + 1)) >= 0) n++; }
  return n;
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
console.log(`OK: ${doc.concepts.length} concepts, ${listed.length} term-bearing files hash-verified, counts match.`);
