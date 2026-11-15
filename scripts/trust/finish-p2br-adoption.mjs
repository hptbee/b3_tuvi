#!/usr/bin/env node
// Finish the PREPARED one-off MDC-P2BR/1 adoption (Option B, docs/planning/adoption/P2-BR.ADOPTION_HANDOFF.md) AFTER the owner has
// posted the instruction comment. This script never creates, guesses or rewrites an owner statement: the maintainer passes the exact
// permalink, the exact comment text and its creation time, and must still inspect the real comment before accepting the result.
//
//   node scripts/trust/finish-p2br-adoption.mjs --url <permalink> --verbatim-file <file> --adopted-at <ISO-8601 UTC> [--decision-id OD-...] [--dry-run]
//
// What it does (all in memory first; nothing is written unless every check passes, and nothing at all with --dry-run):
//   1. Refuses unless --url is an #issuecomment-N or #pullrequestreview-N permalink on hptbee/b3_tuvi, the text has no '<' or '>', names
//      MDC-P2BR/1 and contains the exact ADOPT line, and --adopted-at is an ISO-8601 UTC time not in the future.
//   2. Fills ONLY the placeholders of the two staged files in docs/planning/adoption/pending/P2-BR/ and refuses if any '<' remains.
//   3. Validates the filled extension with parseV2ScopeExtension and the filled record with adoptionRecordProblems (pin supplied in memory).
//   4. Writes docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json and docs/planning/adoption/v2/P2-BR.adoption.v2.json (refusing to
//      overwrite), appends the record LF sha256 to adoptionPins.v2.json, and writes the extension code pin into V2_SCOPE_EXTENSIONS
//      (authorityV2.js) and V3_V2_SCOPE_EXTENSIONS (v3Inputs.js), refusing unless both lists are still exactly empty.
//   5. Prints the SEPARATE, later trusted-base activation diff (V3_DOMAIN_AUTHORITY_V2_BASE). It never edits v3Runtime.js.
// It runs no Git command, fetches nothing, commits nothing, and runs no test.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { CONTRACTS, specOf } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { adoptionRecordProblems, parseAdoptionPins } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { V2_GENESIS_PATH, V2_PINS_PATH, V2_SCOPE_EXTENSION_PATH_RE, parseV2Genesis, parseV2ScopeExtension, v2AdoptionPathFor } from '../../backend/src/knowledge/semantics/domainContracts/authorityV2.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STAGED_DIR = 'docs/planning/adoption/pending/P2-BR';
const STAGED_EXTENSION = `${STAGED_DIR}/AUTHORITY_V2.scope-001.staged.json`;
const STAGED_RECORD = `${STAGED_DIR}/P2-BR.adoption.v2.staged.json`;
const EXTENSION_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json';
const AUTHORITY_V2_JS = 'backend/src/knowledge/semantics/domainContracts/authorityV2.js';
const V3_INPUTS_JS = 'backend/src/knowledge/v3Release/v3Inputs.js';
const EMPTY_V2 = 'export const V2_SCOPE_EXTENSIONS = Object.freeze([]);';
const EMPTY_V3 = 'export const V3_V2_SCOPE_EXTENSIONS=Object.freeze([]);';
const REVIEWED_COMMIT = '8149500f627a770724f3b94cca95ebc894fce41d';
const ADOPT_LINE = `ADOPT P2-DFR-BR/1 at ${REVIEWED_COMMIT}: S1, S2, S3.`;
const PERMALINK = /^https:\/\/github\.com\/hptbee\/b3_tuvi\/(?:(?:pull|issues)\/[1-9]\d{0,9}#issuecomment-[1-9]\d{0,19}|pull\/[1-9]\d{0,9}#pullrequestreview-[1-9]\d{0,19})$/;
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const PLACEHOLDER = { url: '<OWNER_COMMENT_URL', verbatim: '<OWNER_VERBATIM', adoptedAt: '<OWNER_COMMENT_CREATED_AT' };

const die = (msg) => { console.error(`REFUSED: ${msg}`); process.exit(2); };
const lf = (t) => t.replaceAll('\r\n', '\n');
const sha = (t) => createHash('sha256').update(lf(t)).digest('hex');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');

function args(argv) {
    const out = { dryRun: false, decisionId: 'OD-D1D6-P2-02' };
    for (let i = 0; i < argv.length; i++) {
        const k = argv[i];
        if (k === '--dry-run') { out.dryRun = true; continue; }
        const v = argv[i + 1];
        if (typeof v !== 'string' || v.startsWith('--')) die(`missing value for ${k}`);
        if (k === '--url') out.url = v;
        else if (k === '--verbatim-file') out.verbatimFile = v;
        else if (k === '--adopted-at') out.adoptedAt = v;
        else if (k === '--decision-id') out.decisionId = v;
        else die(`unknown option ${k}`);
        i++;
    }
    return out;
}

const a = args(process.argv.slice(2));
if (typeof a.url !== 'string' || !PERMALINK.test(a.url)) die('--url must be an #issuecomment-N or #pullrequestreview-N permalink on https://github.com/hptbee/b3_tuvi');
if (typeof a.verbatimFile !== 'string') die('--verbatim-file is required (the owner comment text, copied exactly)');
const verbatim = lf(readFileSync(resolve(a.verbatimFile), 'utf8')).replace(/\n+$/, '');
if (!verbatim.trim() || /[<>]/.test(verbatim)) die('the verbatim text is empty or contains < or >');
if (!verbatim.includes('MDC-P2BR/1') || !verbatim.includes(ADOPT_LINE)) die(`the verbatim text must name MDC-P2BR/1 and contain exactly: ${ADOPT_LINE}`);
if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/.test(a.decisionId)) die('--decision-id is malformed');
if (typeof a.adoptedAt !== 'string' || !ISO_UTC.test(a.adoptedAt) || Number.isNaN(Date.parse(a.adoptedAt)) || Date.parse(a.adoptedAt) > Date.now()) die('--adopted-at must be an ISO-8601 UTC time (…Z) not in the future');

// Fill only the placeholders of the staged files.
const contract = CONTRACTS.find((c) => c.id === 'MDC-P2BR/1');
const recordPath = v2AdoptionPathFor(contract.id);
for (const p of [EXTENSION_PATH, recordPath]) if (existsSync(join(ROOT, p))) die(`${p} already exists; records are immutable`);
if (!V2_SCOPE_EXTENSION_PATH_RE.test(EXTENSION_PATH)) die('extension path does not match the v2 extension pattern');

const ext = parseStrictJson(lf(read(STAGED_EXTENSION)));
if (!ext.ownerInstruction.url.startsWith(PLACEHOLDER.url) || !ext.ownerInstruction.verbatim.startsWith(PLACEHOLDER.verbatim)) die('staged extension placeholders changed; re-review the staged file');
ext.ownerInstruction.url = a.url;
ext.ownerInstruction.verbatim = verbatim;
ext.ownerInstruction.decisionId = a.decisionId;
const extensionText = JSON.stringify(ext, null, 2) + '\n';

const rec = parseStrictJson(lf(read(STAGED_RECORD)));
if (!rec.ownerStatement.url.startsWith(PLACEHOLDER.url) || !rec.adoptedAt.startsWith(PLACEHOLDER.adoptedAt)) die('staged record placeholders changed; re-review the staged file');
rec.ownerStatement = { kind: a.url.includes('#pullrequestreview-') ? 'github-pull-request-review' : 'github-issue-comment', url: a.url };
rec.adoptedAt = a.adoptedAt;
const recordText = JSON.stringify(rec, null, 2) + '\n';
for (const [name, t] of [['extension', extensionText], ['record', recordText]]) if (t.includes('<')) die(`${name} still contains a placeholder`);

// Validate in memory with the production validators.
const genesis = parseV2Genesis(read(V2_GENESIS_PATH));
if (!genesis) die('genesis does not parse with its pinned bytes');
const extensionSha256 = sha(extensionText), recordSha256 = sha(recordText);
if (!parseV2ScopeExtension(extensionText, extensionSha256, genesis.contracts.map((c) => c.contractId))) die('filled extension is refused by parseV2ScopeExtension');
const checked = adoptionRecordProblems(contract, recordText, { docText: read(contract.docPath), specText: read(specOf(contract).path), now: Date.now(), trusted: [recordSha256] });
if (checked.problems.length) die(`filled record is refused: ${JSON.stringify(checked.problems)}`);
if (JSON.stringify(checked.decisions) !== JSON.stringify(['P2-BR', 'P2-BR-DN', 'P2-D6-LABELS'])) die(`unexpected decisions ${JSON.stringify(checked.decisions)}`);

// Pin edits, prepared in memory.
const pins = parseAdoptionPins(read(V2_PINS_PATH));
if (pins === null) die('adoptionPins.v2.json does not parse');
if (pins.includes(recordSha256)) die('record pin already present');
const pinsText = JSON.stringify([...pins, recordSha256], null, 2) + '\n';
const entryV2 = `export const V2_SCOPE_EXTENSIONS = Object.freeze([Object.freeze({ path: '${EXTENSION_PATH}', sha256: '${extensionSha256}' })]);`;
const entryV3 = `export const V3_V2_SCOPE_EXTENSIONS=Object.freeze([Object.freeze({path:'${EXTENSION_PATH}',sha256:'${extensionSha256}'})]);`;
const v2Src = read(AUTHORITY_V2_JS), v3Src = read(V3_INPUTS_JS);
if (v2Src.split(EMPTY_V2).length !== 2) die('V2_SCOPE_EXTENSIONS is not exactly the empty list; another extension may already be pinned');
if (v3Src.split(EMPTY_V3).length !== 2) die('V3_V2_SCOPE_EXTENSIONS is not exactly the empty list');

console.log(`extension ${EXTENSION_PATH} LF sha256 ${extensionSha256}`);
console.log(`record    ${recordPath} LF sha256 ${recordSha256}`);
if (a.dryRun) { console.log('DRY RUN: nothing written.'); process.exit(0); }

writeFileSync(join(ROOT, EXTENSION_PATH), extensionText);
writeFileSync(join(ROOT, recordPath), recordText);
writeFileSync(join(ROOT, V2_PINS_PATH), pinsText);
writeFileSync(join(ROOT, AUTHORITY_V2_JS), v2Src.replace(EMPTY_V2, entryV2));
writeFileSync(join(ROOT, V3_INPUTS_JS), v3Src.replace(EMPTY_V3, entryV3));
console.log(`wrote ${EXTENSION_PATH}, ${recordPath}; appended the record pin to ${V2_PINS_PATH}; pinned the extension in ${AUTHORITY_V2_JS} and ${V3_INPUTS_JS}.`);
console.log(`
Next, in THIS adoption PR (not done by this script):
  - inspect the real owner comment at ${a.url} and compare it byte for byte with the verbatim text;
  - update backend/test/p2PalaceBrightness.test.mjs ("nothing is adopted or pinned") and domainAuthorityV2ScopeExtension.test.mjs
    (repository state now has one pinned extension); run the focused authority tests; independent review; owner merge.

LATER, SEPARATE PR (after the owner merges the adoption PR into main; never part of #606 or the adoption PR):
--- a/backend/src/knowledge/v3Release/v3Runtime.js
+++ b/backend/src/knowledge/v3Release/v3Runtime.js
-export const V3_DOMAIN_AUTHORITY_V2_BASE='8bb26890320da7fd7cf233428b1127339a704995';
+export const V3_DOMAIN_AUTHORITY_V2_BASE='<full 40-hex SHA of the main merge commit that carries the extension, record and pins>';
  plus the comment above it, the runtime documentation, and the wiring/records tests that pin the old base.`);
