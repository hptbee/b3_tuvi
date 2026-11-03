#!/usr/bin/env node
// Wave2f editorial-review recovery. This is PREPARATION ONLY.
// No AI reviewer is invoked, no review is recorded, and no release is authorized.
// Existing missing first-round history is explicitly preserved as unknown.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runPrepare } from './prepare-ai-review.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const AUDIT = 'docs/engineering/release-preparation/menh-wave2f-verification/';
export const WAVE2F_HANDOFF_IDENTITIES = Object.freeze([
  ['M3:menh:tu_vi:09', 'v3u-TTM6bWVuaDp0dV92aTowOQ', '3684c8027ee25dfed99412e8590e575a2db56f343ab90f1ebeb7c42bbf48b335'],
  ['M3:menh:tu_vi:19b', 'v3u-TTM6bWVuaDp0dV92aToxOWI', 'c90316f4cf46fd98612999f89bd5a088b61bdc2beee7cb2a393d45e9a05fe212'],
  ['M3:menh:thien_phu:05', 'v3u-TTM6bWVuaDp0aGllbl9waHU6MDU', 'd6265b876749ea4e7d48d8f79167705a0e5b229f9c889a472734ecc44776efae'],
  ['M3:menh:thien_phu:06a', 'v3u-TTM6bWVuaDp0aGllbl9waHU6MDZh', '7a21c6c90bb13cbc3c2883f4cbd67ec5f58d79aafd3f17c31b610297e59c85e2'],
  ['M3:menh:thien_phu:06b', 'v3u-TTM6bWVuaDp0aGllbl9waHU6MDZi', '01c03f39999a87373fb820b8fef9e4aabe3da50de639c04ebb26bf2531399d15'],
]);
const read = relative => JSON.parse(fs.readFileSync(path.join(ROOT, relative), 'utf8'));

export function checkWave2fHandoff({ identities, audit, transcript, ledger, release }) {
  const problems = [];
  if (audit?.registeredReviewExecuted !== false || audit?.publicationAuthorization !== 'NONE') problems.push('WIP_APPROVAL_NOT_CLOSED');
  if (transcript?.historyCompleteness !== 'BLOCKED_FIRST_ROUND_NOT_PROVIDED' || transcript?.publicationAuthorization !== 'NONE') problems.push('HISTORY_GAP_NOT_DISCLOSED');
  if (!Array.isArray(identities?.records) || !Array.isArray(audit?.reports) || !Array.isArray(ledger?.entries) || !Array.isArray(release?.candidates)) return ['INPUT_SHAPE'];
  for (const [unitId, token, digest] of WAVE2F_HANDOFF_IDENTITIES) {
    const row = identities.records.filter(x => x.unitId === unitId && x.token === token);
    const archived = audit.reports.filter(x => x.recordId === `v3-interpretation-units.${token}`);
    const entry = ledger.entries.filter(x => x.starId === token);
    const candidate = release.candidates.filter(x => x.candidateId === token);
    if (row.length !== 1 || row[0].contentDigest !== digest || row[0].publication !== 'WITHHELD' || row[0].activeReviewDecisions !== 0) problems.push(`IDENTITY_DRIFT:${unitId}`);
    if (archived.length !== 1 || archived[0].digest !== digest || archived[0].status !== 'UNVERIFIED') problems.push(`WIP_EVIDENCE_DRIFT:${unitId}`);
    if (entry.length !== 1 || entry[0].contentDigest !== digest || !Array.isArray(entry[0].aiVerification) || entry[0].aiVerification.length !== 0) problems.push(`LEDGER_DRIFT:${unitId}`);
    if (candidate.length !== 1 || candidate[0].publication !== 'withheld' || Object.hasOwn(candidate[0], 'publicContent')) problems.push(`PUBLICATION_DRIFT:${unitId}`);
  }
  return problems;
}

export function runHandoff({ prepare = false } = {}) {
  const problems = checkWave2fHandoff({
    identities: read(`${AUDIT}canonical-identities.json`),
    audit: read(`${AUDIT}wip-review-verification.json`),
    transcript: read(`${AUDIT}transcript-verification.json`),
    ledger: read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'),
    release: read('backend/src/knowledge/v3Release/v3-release.v1.json'),
  });
  if (problems.length) throw new Error(`Review handoff refused: ${problems.join(', ')}`);
  const items = [];
  for (const [unitId, token, digest] of WAVE2F_HANDOFF_IDENTITIES) {
    const args = ['--library', 'v3', '--star', token];
    const result = runPrepare(prepare ? args : [...args, '--dry-run']);
    if (!prepare && result.contentDigest !== digest) throw new Error(`Prepared digest mismatch: ${unitId}`);
    if (prepare) {
      const local = read(`.b3/ai-review/v3/${token}.json`);
      if (local.contentDigest !== digest || local.starId !== token) throw new Error(`Private bundle digest mismatch: ${unitId}`);
    }
    items.push({ unitId, token, digest, bundle: `.b3/ai-review/v3/${token}.json`, status: prepare ? 'LOCAL_BUNDLE_ONLY' : 'DRY_RUN_OK' });
  }
  return { status: 'REVIEW_PREPARATION_ONLY', publication: 'WITHHELD', missingFirstRound: true, items };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length !== 1 || !['--check', '--prepare'].includes(args[0])) {
    console.error('Usage: node scripts/release/prepare-wave2f-fresh-review.mjs --check|--prepare');
    process.exitCode = 2;
  } else {
    try { console.log(JSON.stringify(runHandoff({ prepare: args[0] === '--prepare' }), null, 2)); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
