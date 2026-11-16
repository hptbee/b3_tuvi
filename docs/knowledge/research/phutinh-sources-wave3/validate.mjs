#!/usr/bin/env node
// Read-only validator for the wave 3 source packet. Exit 1 on any error.
import fs from 'node:fs';
import path from 'node:path';
import { HERE, FREEZE, renderAll, validate, readLocal } from './lib.mjs';

export function runValidation() {
  const r = renderAll();
  const onDisk = Object.fromEntries(Object.keys(r.files).map((n) => {
    const p = path.join(HERE, n);
    return [n, fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null];
  }));
  const fp = path.join(HERE, FREEZE);
  const freeze = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : null;
  return { result: r, errors: validate(r, onDisk, freeze, readLocal('external-leads.authored.json'), readLocal('rows.authored.json')) };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).endsWith(`${path.sep}validate.mjs`) || process.argv[2] === '--check';
if (isMain) {
  const { result, errors } = runValidation();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(`OK ${JSON.stringify(result.cellsDoc.totals)}`);
}
