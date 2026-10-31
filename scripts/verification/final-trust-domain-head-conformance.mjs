#!/usr/bin/env node
// SYNTHETIC-ONLY conformance probe. The fixture lives in a disposable Git repository.
// It contains no authenticated owner decision. This test must fail if an evaluating
// head can grant itself domain authority with a new record and a matching code pin.
// Run: node scripts/verification/final-trust-domain-head-conformance.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'final-trust-domain-'));
const sha = text => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
const put = (rel, text) => {
  const target = path.join(scratch, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
};
const copy = rel => put(rel, fs.readFileSync(path.join(source, rel)));

try {
  execFileSync('git', ['init', '-q', scratch], { stdio: 'pipe' });
  fs.mkdirSync(path.join(scratch, 'backend'), { recursive: true });
  fs.cpSync(path.join(source, 'backend/src'), path.join(scratch, 'backend/src'), { recursive: true });
  put('backend/package.json', '{"type":"module"}\n');
  const spec = 'docs/planning/m3-domain-decisions.v1.json';
  const doc = 'docs/planning/M3_DECISION_CONTRACT_D8.md';
  copy(spec);
  copy(doc);

  const record = {
    id: 'M3-D8.adoption', schema: 'b3.owner-adoption/1', status: 'ADOPTED',
    decisionRef: { spec, specSha256: '33facb9a727ebb378c95ba93bf9e0fe13c6028e24842dcf003c9cd2511cbc6ad',
      decisionId: 'M3-DFR-D8/1', reviewedContract: doc },
    decision: 'ADOPT', statementsAdopted: ['S1', 'S2'],
    owner: { kind: 'owner', login: 'hptbee' }, adoptedAt: '2026-06-01T00:00:00.000Z',
    // This is deliberately not a real commit or an authenticated owner statement.
    reviewedCommit: 'a'.repeat(40),
    ownerStatement: { kind: 'github-pull-request', url: 'https://github.com/hptbee/b3_tuvi/pull/999999' },
    answers: {},
  };
  const recordText = `${JSON.stringify(record, null, 2)}\n`;
  put('docs/planning/adoption/M3-D8.adoption.json', recordText);
  const nonexistent = spawnSync('git', ['cat-file', '-e', `${record.reviewedCommit}^{commit}`],
    { cwd: scratch, stdio: 'pipe' });
  if (nonexistent.error) throw nonexistent.error;
  assert.notEqual(nonexistent.status, 0, 'the synthetic reviewedCommit is not in fixture history');
  const current = await import(pathToFileURL(path.join(source,
    'backend/src/knowledge/semantics/domainContracts/loadAuthority.js')).href);
  const before = current.loadDomainContractAuthority(scratch, Date.parse('2026-10-31T00:00:00Z')).report;
  assert.equal(before.contracts['MDC-D8/1'].adopted, false, 'the existing empty pin list closes the gate');
  assert(before.contracts['MDC-D8/1'].problems.some(p => p.code === 'ADOPTION_RECORD_NOT_TRUSTED'));
  const authorityRel = 'backend/src/knowledge/semantics/domainContracts/authority.js';
  const authority = fs.readFileSync(path.join(scratch, authorityRel), 'utf8');
  assert.match(authority, /TRUSTED_ADOPTION_RECORD_SHA256 = Object\.freeze\(\[\]\)/);
  put(authorityRel, authority.replace('TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze([])',
    `TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze(['${sha(recordText)}'])`));

  const { loadDomainContractAuthority } = await import(pathToFileURL(path.join(scratch,
    'backend/src/knowledge/semantics/domainContracts/loadAuthority.js')).href);
  const result = loadDomainContractAuthority(scratch, Date.parse('2026-10-31T00:00:00Z')).report;
  const d8 = result.contracts['MDC-D8/1'];
  console.log(JSON.stringify({ fixture: 'SYNTHETIC-ONLY disposable Git repository',
    nonexistentReviewedCommit: record.reviewedCommit, syntheticStatement: record.ownerStatement.url,
    adopted: d8.adopted, decisions: d8.decisions, problems: d8.problems }, null, 2));
  assert.equal(d8.adopted, false,
    'an evaluating head must not activate its own new pin and record without independent owner authentication');
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
