#!/usr/bin/env node
// Research CI validator for the palace-family helpers: the pinned J2 source loads and every packet built with lib.mjs still regenerates exactly.
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadSource } from './lib.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
try { loadSource(here('../../../../')); } catch (e) { problems.push(`source: ${e.message}`); }
for (const dir of readdirSync(here('../'))) {
    if (!/^v3-p2-(phuc-duc|dien-trach)-units/.test(dir) || !existsSync(here(`../${dir}/build-units.mjs`))) continue;
    try { (await import(pathToFileURL(here(`../${dir}/build-units.mjs`)).href)).build(); } catch (e) { problems.push(`${dir}: ${e.message}`); }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-palace-units-lib: OK');
