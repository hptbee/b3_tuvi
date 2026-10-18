#!/usr/bin/env node
// Adds NEW files in the frozen scope to the supplementary frozen manifest. Never rewrites or removes an entry.
// An existing entry whose file changed is reported and left unchanged, so CI keeps failing until the change is
// reverted or authorised through a frozenOverrides entry in the config.
// Run from the repository root:  node scripts/research/freeze-research.mjs [--check]
//   --check  exits 1 when any in-scope file is unfrozen or any frozen entry no longer matches its file.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CONFIG_PATH, trustFromWorkingTree, fileHash, fileHashes } from './validate-research.mjs';

const walk = (p) => fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((f) => walk(`${p}/${f}`)) : [p];

export function proposeAdditions(cfg) {
  const manifest = JSON.parse(fs.readFileSync(cfg.frozenManifest, 'utf8'));
  // Snapshot hashes from batch evidence.json files only (excluding the manifest itself).
  const { trust } = trustFromWorkingTree({ researchRoot: cfg.researchRoot, manifestPath: '/nonexistent' });
  const additions = {}, changedExisting = [];
  for (const scope of cfg.frozenScope) {
    if (!fs.existsSync(scope)) continue;
    for (const f of walk(scope).map((x) => x.split(path.sep).join('/'))) {
      if (cfg.mutablePaths.includes(f) || f === cfg.frozenManifest || trust.has(f)) continue;
      if (!(f in manifest.files)) additions[f] = fileHash(f);
      else if (!fileHashes(f).some((h) => h === manifest.files[f] || h === cfg.frozenOverrides?.[f]?.sha256)) changedExisting.push(f);
    }
  }
  return { manifest, additions, changedExisting };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const { manifest, additions, changedExisting } = proposeAdditions(cfg);
  for (const f of changedExisting) console.error(`Existing frozen entry changed (not rewritten): ${f}`);
  if (process.argv.includes('--check')) {
    console.log(JSON.stringify({ wouldAdd: Object.keys(additions).length, changedExisting: changedExisting.length }));
    process.exit(Object.keys(additions).length || changedExisting.length ? 1 : 0);
  }
  manifest.files = Object.fromEntries(Object.entries({ ...manifest.files, ...additions }).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(cfg.frozenManifest, JSON.stringify(manifest, null, 1) + '\n');
  console.log(JSON.stringify({ added: Object.keys(additions).length, total: Object.keys(manifest.files).length, changedExisting: changedExisting.length }));
}
