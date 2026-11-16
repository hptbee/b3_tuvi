#!/usr/bin/env node
// Supporting contextual wave 3 builder. Writes only into this folder. Usage: node build.mjs --check | --write
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { HERE, FREEZE, buildAll, nextFreeze, readOnDisk, validate, serialize } from './lib.mjs';

const mode = process.argv[2];
if (!['--check', '--write'].includes(mode)) { console.error('usage: node build.mjs --check | --write'); process.exit(2); }
const built = buildAll();
if (built.errors.length) { console.error(built.errors.join('\n')); process.exit(1); }
if (mode === '--write') {
  for (const [name, content] of Object.entries(built.files)) { const p = join(HERE, name); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, content); }
  const fp = join(HERE, FREEZE);
  const prev = existsSync(fp) ? JSON.parse(readFileSync(fp, 'utf8')) : null;
  writeFileSync(fp, serialize(nextFreeze(prev, built)));
}
const { onDisk, freeze } = readOnDisk();
const errors = validate(built, onDisk, freeze);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK ${JSON.stringify(built.totals)}`);
