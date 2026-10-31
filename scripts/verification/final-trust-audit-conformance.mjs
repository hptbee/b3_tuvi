#!/usr/bin/env node
// Read-only conformance probe for the OA-1 post-merge audit command. No owner
// credential, decision record, Git setting, or repository adoption is changed.
// Run: node scripts/verification/final-trust-audit-conformance.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const doc = fs.readFileSync(path.join(root, 'docs/planning/OD_M1_FINAL_DECISIONS.md'), 'utf8');
const start = doc.indexOf('git log --first-parent --format=');
const end = doc.indexOf('\n# the pathspec glob', start);
assert(start >= 0 && end > start, 'the OA-1 post-merge audit command must be present');
const command = doc.slice(start, end).replaceAll('\\\n', ' ');
const delimiter = command.indexOf(' -- ');
assert(delimiter >= 0, 'the audit command must delimit its pathspecs');
const paths = command.slice(delimiter + 4).match(/'(?:[^']*)'|[^\s]+/g)
  .map(token => token.replace(/^'|'$/g, ''));
const covered = file => paths.some(entry => entry.endsWith('/') ? file.startsWith(entry)
  : entry === file);
const requiredDirectories = [
  'backend/src/knowledge/semantics/domainContracts/',
  'backend/src/knowledge/stars/',
];

const dependencies = [
  'backend/src/knowledge/semantics/domainContracts/authority.js',
  'backend/src/knowledge/semantics/domainContracts/contracts.js',
  'backend/src/knowledge/semantics/domainContracts/loadAuthority.js',
  'docs/planning/m3-domain-decisions.v1.json',
  'docs/planning/M3_DECISION_CONTRACT_D8.md',
  'docs/planning/M3_DECISION_CONTRACT_D1_D6.md',
  'docs/planning/M3_DECISION_CONTRACT_D3.md',
  'docs/planning/M3_DECISION_CONTRACT_D8A.md',
  'backend/src/knowledge/stars/starContent.js',
  'backend/src/knowledge/stars/starReleaseGates.js',
  'backend/src/knowledge/stars/aiReleasePolicy.js',
  'backend/src/knowledge/semantics/personalPrediction.js',
  'backend/src/engine/palaceCatalog.js',
];
const missing = [
  ...requiredDirectories.filter(dir => !paths.includes(dir)),
  ...dependencies.filter(file => !covered(file)),
];
console.log(JSON.stringify({ audit: 'OA-1 §4(c) post-merge pathspec', missing }, null, 2));
assert.deepEqual(missing, [], 'the owner audit omits modules and files that decide adoption authority');
