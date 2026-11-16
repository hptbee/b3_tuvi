#!/usr/bin/env node
// Usage: node build.mjs --write   (regenerate outputs; append new rows to freeze.json, never rewrite frozen ones)
//        node build.mjs --check   (same as validate.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { HERE, FREEZE, renderAll, nextFreeze } from './lib.mjs';

const mode = process.argv[2] || '--check';
if (mode === '--write') {
  const r = renderAll();
  const bad = Object.entries(r.pins).filter(([, p]) => p.expected !== p.actual);
  if (bad.length) {
    console.error(`input pin mismatch: ${bad.map(([k]) => k).join(', ')}`);
    process.exit(1);
  }
  for (const [name, content] of Object.entries(r.files)) fs.writeFileSync(path.join(HERE, name), content);
  const fp = path.join(HERE, FREEZE);
  const prev = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : null;
  fs.writeFileSync(fp, `${JSON.stringify(nextFreeze(prev, r.sourcesDoc, r.cellsDoc), null, 1)}\n`);
  console.log(JSON.stringify(r.cellsDoc.totals));
} else {
  await import('./validate.mjs');
}
