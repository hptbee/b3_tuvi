# M1 attestation implementation spec (Phase 0: inert)

**Spec identity:** `M1-ATTEST-IMPL/phase-0-v1`. **Baseline:** `origin/main` `8c267ea66bbaf2f26d0ca4f97928c06cb9c7392d`.

**Decision record:** [OD_M1_ATTESTATION_DECISION.md](../planning/OD_M1_ATTESTATION_DECISION.md) (`OD-M1-ATTEST-01/proposal-v1`, `PROPOSED_NOT_ADOPTED`).

**Audience:** a Sonnet implementer. Follow it literally. Where this spec is silent, choose the stricter (fail-closed) behaviour and say so in the PR.

## 0. Scope and hard invariants

Phase 0 builds a **standalone, inert** schema `b3.ai-review-attestation/1`, a pure validator, a read-only CLI and tests. It must not be able to change any release outcome while revision 3.1 is unadopted.

| # | Invariant | How it is proved |
| --- | --- | --- |
| H1 | **Only new files.** The change adds only the files in §1. It edits **no** existing file. That includes `aiReleasePolicy.js`, `check-star-ledger.mjs`, `record-ai-review.mjs`, `prepare-ai-review.mjs`, any builder, `ci.yml`, `runTests.mjs`, CODEOWNERS, the docs inventory, every ledger, report, registry, revision and artifact, and everything under `docs/knowledge/**`. | PR evidence: `git diff --name-status origin/main...HEAD` shows only `A` lines, all in §1 |
| H2 | **No integration.** Nothing outside `scripts/release/validate-attestation*.mjs` and the new module directory imports the new module. Integration into `aiReleasePolicy.js` is **absent, not flagged** (decision record §3.3). No environment variable, option or flag connects it to any builder, evaluator, runtime or checker. | Test C01 |
| H3 | **No committed attestation.** No file is created under `docs/knowledge/releases/*/attestations/`. All fixtures are synthetic and live in the test files, or in temporary directories under `os.tmpdir()`. | Test C03 (tripwire) |
| H4 | **Never back-fill.** Nothing is ever derived or recorded for a real review (`tu_vi`, Sprint AB). No real request id, session id, agent id or transcript hash appears in any new file. | Review; test T51 |
| H5 | **Read-only CLI.** It never writes, renames, deletes or creates a file or directory, never runs `record-ai-review`, and never runs a builder with `--write` or `--sync-ledger`. | Tests T52, T53 |
| H6 | **No provider claim.** `providerConfirmed` is the literal `false`. Output always says "not provider-confirmed". | Tests T08, T47 |

Forbidden actions while implementing:
- running `record-ai-review.mjs`;
- running any builder with `--write` or `--sync-ledger`;
- editing any existing file;
- committing anything under `docs/knowledge/`;
- opening a PR that claims the policy is adopted.

## 1. Files to create (exact paths)

| Path | Role |
| --- | --- |
| `backend/src/knowledge/attestation/reviewAttestation.js` | Schema constants, reason codes, path helpers, strict reader, single-attestation validator, set-level and immutability checks. Pure: it takes texts and objects, reads and writes nothing. |
| `backend/src/knowledge/attestation/hostTranscript.js` | Pure summary of a Claude Code subagent transcript (JSONL bytes). |
| `scripts/release/validate-attestation.mjs` | Read-only CLI. |
| `scripts/release/validate-attestation.fixtures.mjs` | Synthetic fixture builders. Every string is labelled `TEST FIXTURE`. |
| `scripts/release/validate-attestation.test.mjs` | Validator and CLI tests (T01–T53). |
| `scripts/release/validate-attestation-compat.test.mjs` | Compatibility and zero-publication tests (C01–C07). |

**Run:** `node --test scripts/release/validate-attestation.test.mjs scripts/release/validate-attestation-compat.test.mjs`.

**CI wiring is out of scope.** It would edit `ci.yml:109`, an existing file, and it is decision-record gate G6. Say so in the PR body.

**Module style:** ES modules, `node:` built-ins only, no new dependency. The module may import **only**:
- from `../stars/aiReleasePolicy.js`: `readReport`, `reportSha256Of`, `aiReportPath`, `lf`, `AI_DECISION_VALUES`, `AI_REVIEW_REPORT_SCHEMA`;
- from `../stars/starReleaseGates.js`: `parseStrictJson`, `isIsoTimestamp`, `BOOTSTRAP_OWNER`;
- from `../stars/starContent.js`: `sha256Hex`;
- `node:crypto`, in `hostTranscript.js` only, to hash raw bytes.

The dependency points one way: attestation → stars, never back.

## 2. Constants (`reviewAttestation.js`)

```js
export const ATTESTATION_SCHEMA = 'b3.ai-review-attestation/1';
export const ATTESTATION_LIBRARY_IDS = Object.freeze(['star-library-v2', 'supporting-stars-v1', 'contextual-stars-v2', 'v3-interpretation-units']);
export const attestationsDir = (libraryId) => `docs/knowledge/releases/${libraryId}/attestations`;
export const attestationPath = (libraryId, starId, digest) => `${attestationsDir(libraryId)}/${starId}-${String(digest).slice(0, 12)}.attestation.json`;
export const ATTESTATION_KEYS = Object.freeze(['schema', 'libraryId', 'starId', 'reviewedDigest', 'decision', 'reportPath', 'reportSha256',
  'reviewer', 'host', 'transcript', 'baseCommit', 'capturedBy', 'capturedAt', 'providerConfirmed', 'disclosures']);
export const REVIEWER_KEYS = Object.freeze(['profileId', 'model', 'sessionRef', 'agentRef']);
export const HOST_KEYS = Object.freeze(['kind', 'cliVersion']);
export const TRANSCRIPT_KEYS = Object.freeze(['sha256', 'assistantModels', 'requestIds', 'window']);
export const WINDOW_KEYS = Object.freeze(['first', 'last']);
export const CAPTURED_BY_AGENT_KEYS = Object.freeze(['kind', 'agent', 'role', 'agentRef', 'model']);
export const CAPTURED_BY_OWNER_KEYS = Object.freeze(['kind', 'login']);
export const HOST_KINDS = Object.freeze(['claude-code']);
export const CAPTURER_ROLES = Object.freeze(['main-session', 'subagent']);
export const LATE_CAPTURE_MS = 24 * 60 * 60 * 1000;
export const MAX_REQUEST_IDS = 500;
export const MAX_DISCLOSURES = 20;
```

**Formats.** These are regexes. Every "text" is a non-blank string of at most 2000 characters.

| Field | Rule |
| --- | --- |
| `starId` | `^[A-Za-z0-9][A-Za-z0-9_-]{1,199}$` |
| digests, `reportSha256`, `transcript.sha256` | `^[a-f0-9]{64}$` |
| `baseCommit` | `^[a-f0-9]{40}$` |
| `reviewer.profileId` | `^[a-z0-9][a-z0-9._-]{2,63}$` |
| `reviewer.model`, `capturedBy.model`, each `assistantModels[i]` | `^[A-Za-z0-9][\w.:/@+-]{0,119}$` |
| `reviewer.sessionRef` | `^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$` |
| `reviewer.agentRef`, `capturedBy.agentRef` | `^[a-z0-9][a-z0-9_-]{7,63}$` (lower case only, so equality is case-sensitive without ambiguity) |
| `host.cliVersion` | `^\d{1,4}\.\d{1,4}\.\d{1,6}$` |
| request id | `^req_[A-Za-z0-9]{16,64}$` |
| `capturedBy.agent` | `^[a-z0-9][a-z0-9-]{2,63}$` |
| timestamps | `isIsoTimestamp` |

**Reason codes.** Export them as a frozen `ATTEST_REASONS` object whose key equals its value. They must never be added to `aiReleasePolicy.js` `REASONS` (test C02).

`ATTEST_MALFORMED`, `ATTEST_SCHEMA_UNKNOWN`, `ATTEST_PROVIDER_CONFIRMED_CLAIM`, `ATTEST_PLACEHOLDER`, `ATTEST_PATH_INVALID`, `ATTEST_REPORT_PATH_INVALID`, `ATTEST_REPORT_MISSING`, `ATTEST_REPORT_MALFORMED`, `ATTEST_REPORT_HASH_MISMATCH`, `ATTEST_IDENTITY_MISMATCH`, `ATTEST_DIGEST_MISMATCH`, `ATTEST_REVIEWER_MISMATCH`, `ATTEST_MODEL_MISMATCH`, `ATTEST_REQUEST_IDS_MISSING`, `ATTEST_REQUEST_ID_INVALID`, `ATTEST_REQUEST_IDS_NOT_CANONICAL`, `ATTEST_WINDOW_INVALID`, `ATTEST_WINDOW_EXCLUDES_REVIEW`, `ATTEST_TIMESTAMP_IN_FUTURE`, `ATTEST_CAPTURED_BEFORE_REVIEW_END`, `ATTEST_CAPTURER_INVALID`, `ATTEST_SELF_ATTESTED`, `ATTEST_ORPHAN`, `ATTEST_DECISION_MISMATCH`, `ATTEST_RETROACTIVE`, `ATTEST_TRANSCRIPT_MALFORMED`, `ATTEST_TRANSCRIPT_HASH_MISMATCH`, `ATTEST_TRANSCRIPT_MISMATCH`, `ATTEST_TRANSCRIPT_MULTI_AGENT`, `ATTEST_TRANSCRIPT_UNBOUND`, `ATTEST_REPORT_NOT_EMITTED`, `ATTEST_REPORT_EDITED_AFTER_REVIEW`, `ATTEST_DUPLICATE_FOR_REPORT`, `ATTEST_REQUEST_ID_REUSED`, `ATTEST_TRANSCRIPT_REUSED`, `ATTEST_AGENT_REUSED`, `ATTEST_IMMUTABLE_MODIFIED`, `ATTEST_IMMUTABLE_REMOVED`.

**Warning codes.** Export them as `ATTEST_WARNINGS`: `ATTEST_TRANSCRIPT_NOT_VERIFIED`, `ATTEST_LATE_CAPTURE`.

## 3. Schema `b3.ai-review-attestation/1` (exact)

```json
{
  "schema": "b3.ai-review-attestation/1",
  "libraryId": "<one of ATTESTATION_LIBRARY_IDS>",
  "starId": "<record id>",
  "reviewedDigest": "<64 hex>",
  "decision": "approved | rejected",
  "reportPath": "<aiReportPath(libraryId, starId, reviewedDigest)>",
  "reportSha256": "<LF sha256 of the report text>",
  "reviewer": { "profileId": "…", "model": "…", "sessionRef": "<uuid>", "agentRef": "…" },
  "host": { "kind": "claude-code", "cliVersion": "x.y.z" },
  "transcript": {
    "sha256": "<sha256 of the raw transcript bytes>",
    "assistantModels": ["<exactly one model>"],
    "requestIds": ["req_…", "…"],
    "window": { "first": "<ISO>", "last": "<ISO>" }
  },
  "baseCommit": "<40 hex>",
  "capturedBy": { "kind": "ai-agent", "agent": "claude-code", "role": "main-session | subagent", "agentRef": null, "model": "…" },
  "capturedAt": "<ISO>",
  "providerConfirmed": false,
  "disclosures": []
}
```

**Shape rules.** Every rule here is `ATTEST_MALFORMED` unless another code is named.

- Every object has **exact** keys: no missing key and no unknown key, at any depth. Duplicate JSON keys are refused (`parseStrictJson`). Parse after `lf()`.
- `schema` is checked first. If it is any string other than `ATTESTATION_SCHEMA`, the code is `ATTEST_SCHEMA_UNKNOWN`.
- `providerConfirmed` must be the boolean `false`. The boolean `true` is `ATTEST_PROVIDER_CONFIRMED_CLAIM`. Any other type is `ATTEST_MALFORMED`.
- `decision` is in `AI_DECISION_VALUES`. `host.kind` is in `HOST_KINDS`.
- `transcript.assistantModels` is an array of 1 to 10 model strings.
- `transcript.requestIds` is an array. Its length is 0 to `MAX_REQUEST_IDS`, its elements are strings, and the length rule fails with `ATTEST_MALFORMED`. Content rules are in §4 step 8.
- `disclosures` is an array of 0 to `MAX_DISCLOSURES` texts.
- **`capturedBy`.** Choose the key set by `kind`:
  - `kind: "ai-agent"` uses exactly `CAPTURED_BY_AGENT_KEYS`. `role` is in `CAPTURER_ROLES`. `agentRef` is `null` exactly when `role === "main-session"`; otherwise it is a string in agent-ref format.
  - `kind: "owner"` uses exactly `CAPTURED_BY_OWNER_KEYS`.
  - Any other `kind` is `ATTEST_MALFORMED`.

## 4. API: `reviewAttestation.js`

```js
/** { value } | { reason, detail }. Strict parse and shape (section 3) only; no cross-file checks. */
export function readAttestation(text);

/**
 * Full check of one attestation. Pure; never mutates its inputs; deterministic output order.
 * @param {string} text  attestation file text
 * @param {object} ctx
 *   path            string|null  repository path the attestation is stored at (null in pre-record mode)
 *   reportText      string|null  the report text the attestation binds
 *   mode            'recorded' | 'pre-record'
 *   ledgerDecision  object|null  the ledger decision whose reportPath equals the attestation's (null if none)
 *   contentDigest   string|null  pre-record: the ledger entry's current contentDigest
 *   transcript      object|null  summarizeTranscript(...) result, or null when not verified
 *   now             number       epoch ms
 * @returns {{ ok: boolean, problems: Array<{code, detail}>, warnings: Array<{code, detail}>, attestation: object|null }}
 */
export function validateAttestation(text, ctx);

/** Set-level checks over every attestation of a tree (section 4.3). Returns Array<{ path, code, detail }>. */
export function attestationSetProblems({ head, base = {}, baseDecisionReportPaths = new Set(), headDecisionReportPaths = null });

/** Base-anchored immutability: Array<{ path, code }>. Maps are path -> text (null = absent). */
export function compareAttestations(base = {}, head = {});
```

**`detail` strings name fields and counts only.** They never contain a request id, a `sessionRef` or an `agentRef` value, or a transcript hash. A hash may appear as its first 8 hex characters.

### 4.1 `validateAttestation` order

Accumulate problems, but stop after step 1 if it fails. `ok` is `problems.length === 0`.

1. **Read.** If `readAttestation` fails, return `[ATTEST_MALFORMED | ATTEST_SCHEMA_UNKNOWN | ATTEST_PROVIDER_CONFIRMED_CLAIM]` and stop.
2. **Placeholder.** Walk every string value recursively. If one, trimmed, starts with `<`, or matches `/\b(?:TODO|TBD|FIXME|PLACEHOLDER|LEAD_TO_FILL\w*)\b/i`, the code is `ATTEST_PLACEHOLDER`. The detail is the field path.
3. **Paths.**
   - `reportPath !== aiReportPath(libraryId, starId, reviewedDigest)` → `ATTEST_REPORT_PATH_INVALID`.
   - In `recorded` mode, `ctx.path !== attestationPath(libraryId, starId, reviewedDigest)` → `ATTEST_PATH_INVALID`. This covers a file placed under `ai-reviews/`, a wrong digest prefix and a wrong suffix.
   - In `pre-record` mode, `ctx.path` must be `null`; anything else is `ATTEST_PATH_INVALID`.
4. **Report.**
   - `reportText` that is not a string → `ATTEST_REPORT_MISSING`; skip steps 4–5 and the report-dependent parts of steps 7, 9 and 12.
   - `reportSha256Of(reportText) !== reportSha256` → `ATTEST_REPORT_HASH_MISMATCH`.
   - `readReport(reportText).reason` → `ATTEST_REPORT_MALFORMED` (detail: the reason).
   - On the parsed report:
     - `libraryId`, `starId` or `decision` differ → `ATTEST_IDENTITY_MISMATCH`;
     - `reviewedDigest` differs → `ATTEST_DIGEST_MISMATCH`;
     - `reviewer.profileId !== report.profileId` or `reviewer.model !== report.model` → `ATTEST_REVIEWER_MISMATCH`.
5. **Current digest.** In `pre-record` mode, `contentDigest` must be a digest equal to `reviewedDigest`; otherwise `ATTEST_DIGEST_MISMATCH`.
6. **Ledger.**
   - In `recorded` mode:
     - `ledgerDecision === null` → `ATTEST_ORPHAN`.
     - Otherwise the decision's `reportPath`, `reportSha256`, `reviewedDigest`, `decision`, `profileId`, `model` and `reviewedAt` must equal, respectively, the attestation's `reportPath`, `reportSha256`, `reviewedDigest` and `decision`, its `reviewer.profileId` and `reviewer.model`, and the report's `reviewedAt` (when the report parsed). Any difference → `ATTEST_DECISION_MISMATCH`, with the field names in the detail.
   - In `pre-record` mode, `ledgerDecision !== null` → `ATTEST_RETROACTIVE`: the decision is already recorded, so attesting now is back-fill.
7. **Models.** `assistantModels` must deep-equal `[reviewer.model]`, and `[report.model]` when the report parsed. Otherwise `ATTEST_MODEL_MISMATCH`.
8. **Request ids.**
   - Empty → `ATTEST_REQUEST_IDS_MISSING`.
   - Any element failing the format → `ATTEST_REQUEST_ID_INVALID`. The detail is the index, not the value.
   - Not strictly ascending by code-unit order, which also covers duplicates → `ATTEST_REQUEST_IDS_NOT_CANONICAL`.
9. **Window.**
   - `first` or `last` not ISO, or `Date.parse(first) > Date.parse(last)` → `ATTEST_WINDOW_INVALID`.
   - Otherwise, when the report parsed, `report.reviewedAt` outside `[first, last]` (inclusive, by `Date.parse`) → `ATTEST_WINDOW_EXCLUDES_REVIEW`.
10. **Time.**
    - `capturedAt > now`, or `window.last > now` → `ATTEST_TIMESTAMP_IN_FUTURE`.
    - `capturedAt < window.last` → `ATTEST_CAPTURED_BEFORE_REVIEW_END`.
    - `capturedAt - window.last > LATE_CAPTURE_MS` → warning `ATTEST_LATE_CAPTURE`.
11. **Capturer.**
    - `kind: "owner"` with `login !== BOOTSTRAP_OWNER` (case-insensitive) → `ATTEST_CAPTURER_INVALID`.
    - `kind: "ai-agent"` with `agent === reviewer.profileId` → `ATTEST_CAPTURER_INVALID`.
    - `role: "subagent"` with `agentRef === reviewer.agentRef` → `ATTEST_SELF_ATTESTED`.
12. **Transcript.** If `ctx.transcript === null`, add warning `ATTEST_TRANSCRIPT_NOT_VERIFIED` and skip the rest of this step. Otherwise:
    1. `transcript.problem` set → `ATTEST_TRANSCRIPT_MALFORMED`; skip the rest of step 12.
    2. `summary.sha256 !== transcript.sha256` → `ATTEST_TRANSCRIPT_HASH_MISMATCH`.
    3. `summary.agentIds.length !== 1` → `ATTEST_TRANSCRIPT_MULTI_AGENT`.
    4. Each of the following is `ATTEST_TRANSCRIPT_MISMATCH`, with the field name in the detail:
       - `agentIds[0] !== reviewer.agentRef`;
       - `sessionIds` is not exactly `[reviewer.sessionRef]`;
       - `host.cliVersion` is not in `summary.cliVersions`;
       - `summary.assistantModels` does not deep-equal `transcript.assistantModels`;
       - `summary.requestIds` does not deep-equal `transcript.requestIds`;
       - `summary.window` does not deep-equal `transcript.window`.
    5. `capturedBy.agentRef` (when a string) is in `summary.agentIds` → `ATTEST_SELF_ATTESTED`.
    6. `!summary.containsDigest || !summary.containsReviewedAt` → `ATTEST_TRANSCRIPT_UNBOUND`.
    7. **Emitted report.**
       - `summary.emittedReports.length === 0` → `ATTEST_REPORT_NOT_EMITTED`.
       - Otherwise, when the report parsed, the **last** emitted report must deep-equal the parsed committed report. Compare with recursively key-sorted canonical JSON. Any difference → `ATTEST_REPORT_EDITED_AFTER_REVIEW`, with the differing top-level keys in the detail.

### 4.2 Problem order

Report problems in step order. Within a step, report them in the order listed. Remove duplicates by `code + detail`.

### 4.3 `attestationSetProblems`

`head` and `base` map repository path → text.

1. Include `compareAttestations(base, head)`.
2. For each head path, sorted:
   - If `readAttestation` fails → `ATTEST_MALFORMED`, and skip that path in the rest of this function.
   - If the path differs from `attestationPath(libraryId, starId, reviewedDigest)` → `ATTEST_PATH_INVALID`.
3. **Retroactive.** A head path that is **not** in `base`, and whose `reportPath` is in `baseDecisionReportPaths` → `ATTEST_RETROACTIVE`. This is the T1+ / C1 guard.
4. **Orphan.** When `headDecisionReportPaths` is a Set, a `reportPath` not in it → `ATTEST_ORPHAN`.
5. **Uniqueness across all head attestations.** Report each on the second and later path, sorted:
   - same `reportPath` → `ATTEST_DUPLICATE_FOR_REPORT`;
   - any shared request id → `ATTEST_REQUEST_ID_REUSED`;
   - same `transcript.sha256` → `ATTEST_TRANSCRIPT_REUSED`;
   - same `reviewer.agentRef` → `ATTEST_AGENT_REUSED`.

### 4.4 `compareAttestations`

- A base path whose head value is absent or `null` → `ATTEST_IMMUTABLE_REMOVED`.
- A head value that differs from base after `lf()` on both → `ATTEST_IMMUTABLE_MODIFIED`.
- A CRLF-only difference is not a problem.

## 5. API: `hostTranscript.js`

```js
/**
 * Pure summary of one Claude Code subagent transcript.
 * @param {Uint8Array|string} bytes  raw file bytes (a string is hashed as UTF-8)
 * @param {{ reviewedDigest: string, reviewedAt: string }} binding
 * @returns {{ problem: null|'ATTEST_TRANSCRIPT_MALFORMED', detail: string|null, sha256: string,
 *   agentIds: string[], sessionIds: string[], cliVersions: string[], assistantModels: string[], requestIds: string[],
 *   window: { first: string, last: string } | null, containsDigest: boolean, containsReviewedAt: boolean,
 *   emittedReports: object[] }}
 */
export function summarizeTranscript(bytes, binding);
```

These rules follow host facts V8 and V9 of the decision record.

1. **Hash.** `sha256` is the sha256 hex of the raw bytes. Do **not** normalise line endings: the transcript lives outside the repository, and its bytes are the evidence.
2. **Lines.**
   - Decode as UTF-8 and split on `\n`.
   - Strip one trailing `\r` per line, and skip empty lines.
   - Every remaining line must parse with `parseStrictJson` (duplicate keys refused) to an object. Otherwise the problem is `ATTEST_TRANSCRIPT_MALFORMED`, with detail `line <n>`. A truncated last line from a still-running agent fails here, which is intended.
3. **Identity sets.** Collect the distinct string values of `agentId`, `sessionId` and `version`, each sorted. A present value of the wrong type → malformed.
4. **Timestamps.**
   - Every present `timestamp` must satisfy `isIsoTimestamp`; otherwise malformed.
   - `window` is the minimum and maximum by `Date.parse`, returned as the original strings. Timestamps are **not** monotonic in real transcripts, so never use the first and last lines.
   - No timestamp at all gives `window: null`, which then mismatches.
5. **Assistant entries** (`type === "assistant"`):
   - `model = message?.model`. If `model === "<synthetic>"`, skip the entry entirely. This is a defensive rule for host-generated placeholder turns and is an **assumption**: no such entry was observed.
   - Otherwise `model` must be a string, and `requestId` must be a string matching the request-id format. If either fails → malformed, with detail `assistant entry <n>`; the detail never contains the value.
   - Add the model to `assistantModels` and the request id to `requestIds`, as distinct sets. Repeated ids across entries are normal: one response spans several entries.
   - Return both sorted.
6. **Binding.** Over the assistant entries' `message.content` blocks only:
   - for a `text` block, use `.text`;
   - for a `tool_use` block, use `JSON.stringify(input)`.

   `containsDigest` means some block includes `binding.reviewedDigest`. `containsReviewedAt` means some block includes `binding.reviewedAt`.
7. **Emitted reports, in transcript order.**
   - A `tool_use` block whose `input.content` is a string that parses (`parseStrictJson`) to an object with `schema === AI_REVIEW_REPORT_SCHEMA`.
   - A `text` block whose whole trimmed text, or any fenced ```` ```json ```` / ```` ``` ```` block inside it, parses the same way.
   - Unparseable candidates are ignored, not errors.

## 6. CLI: `scripts/release/validate-attestation.mjs`

```text
node scripts/release/validate-attestation.mjs --attestation <file> (--transcript <file> | --no-transcript)
    [--mode recorded|pre-record] [--report <file>] [--base <sha> | --no-base]
```

- **Root.** The repository root is `process.env.STAR_RELEASE_ROOT` if set; otherwise `path.resolve(<this file's dir>, '../..')`. This is the same convention as `record-ai-review.mjs`.
- **Mode.** The default is `recorded`.
  - **`recorded`:**
    - the attestation file must be inside the root; its repository path (forward slashes) is `ctx.path`;
    - the report is read from `<root>/<reportPath>`;
    - `--report` is a usage error.
  - **`pre-record`:**
    - `ctx.path = null`;
    - `--report <file>` is required;
    - the CLI prints the expected path as `expected path <attestationPath(...)>`.
- **Ledger.** The CLI reads `<root>/docs/knowledge/releases/<libraryId>/ai-release-ledger.json` with `parseStrictJson`. A missing or unparseable ledger is a usage error, exit 2.
  - `ledgerDecision` is the decision in the entry with `starId` whose `reportPath` matches; otherwise `null`.
  - `contentDigest` is that entry's `contentDigest`, or `null`.
- **Set checks.** In `recorded` mode, the CLI also runs `attestationSetProblems`. Its `head` is every `*.json` file directly under `attestationsDir(id)` for each id in `ATTESTATION_LIBRARY_IDS`; a directory that does not exist is skipped. `headDecisionReportPaths` is every `reportPath` in those libraries' ledgers. `base` and `baseDecisionReportPaths` come from a read-only merge-base comparison (`git ls-tree` and `git show <base>:<path>`): the base is `--base <40-hex sha>`, else `RESEARCH_CI_BASE`. Recorded mode with neither fails closed (exit 2, `USAGE`); `--no-base` skips the comparison, prints `WARN ATTEST_BASE_NOT_CHECKED` and the final line says `base checks not performed`. A missing or unknown base commit is an `INPUT` error. In `pre-record` mode `--base` and `--no-base` are usage errors; set checks run with the candidate added at its expected path and the head ledgers are not used for orphan checks. Any entry under an `attestations/` directory that is not a regular `*.attestation.json` file is an `INPUT` error. With `--no-transcript` the final line starts `attestation VALID (transcript not verified; …`.
- **Inputs.** Every input file must be a regular file and not a symlink. Use `fs.lstatSync`, and check each path component as `checkInside` does in `record-ai-review.mjs`; copy that logic, do not import it. A violation is a usage error, exit 2.
- **Transcript.** Read the transcript as a Buffer, then call `summarizeTranscript(buf, { reviewedDigest, reviewedAt })` with the attestation's digest and the report's `reviewedAt`. If the report is unreadable, use `''`.
- **Output.** Write to stdout, deterministic, one item per line:
  - `attestation <ctx.path or expected path>`
  - `FAIL <CODE> <detail>`, one per problem
  - `WARN <CODE> <detail>`, one per warning
  - last line either `attestation VALID (host-recorded, not provider-confirmed; validation publishes nothing)` or `attestation INVALID (<n> problem(s))`
- **Exit codes.** 0 = valid, 1 = invalid, 2 = usage or input error (message on stderr starting `USAGE` or `INPUT`).
- **Never** print a request id, `sessionRef`, `agentRef` or full transcript hash. Never import `record-ai-review.mjs`, `prepare-ai-review.mjs`, `check-star-ledger.mjs` or any builder. Never call any fs write API (`writeFile*`, `appendFile*`, `mkdir*`, `rm*`, `rename*`, `copyFile*`, `unlink*`, `symlink*`, `open*` with a write flag).

## 7. Fixtures: `validate-attestation.fixtures.mjs`

Export these. Every string must read as a test fixture.

- `FIXTURE_LIBRARY = 'star-library-v2'` and `FIXTURE_STAR = 'fixture_star'`, a synthetic record id that is never in a ledger.
- `FIXTURE_DIGEST`: 64 hex, for example `'f'.repeat(64)`.
- `FIXTURE_SESSION = '00000000-0000-4000-8000-000000000001'`.
- `FIXTURE_AGENT = 'a0000000000000001'`.
- `FIXTURE_LEAD_AGENT = 'a0000000000000002'`.
- `fixtureRequestIds(n, offset = 0)` → `req_TESTFIXTURE` followed by a zero-padded 12-digit counter. That is 23 characters after `req_`, which matches the format.
- `fixtureReport(overrides)`: a valid `b3.ai-review-report/1` for the fixture record:
  - profile `claude-opus-editorial`, model `claude-opus-5-5`, rubric `b3-ai-editorial-rubric/1`;
  - `reviewedAt` `2026-09-01T00:05:00Z`;
  - all seven dimensions `PASS` with no findings;
  - `summary` and `provenanceEvidence` beginning `TEST FIXTURE:`.
- `reportText(report)` = `JSON.stringify(report, null, 2) + '\n'`.
- `fixtureTranscript({ agentId, sessionId, version = '2.1.308', model = 'claude-opus-5-5', requestIds, times, emit = report, extra = [] })`:
  - returns a Buffer of JSONL;
  - starts with one user line carrying `agentId`, `sessionId`, `version` and `timestamp`;
  - then two assistant entries per request id, sharing that id: a text block mentioning the digest and `reviewedAt`, and a `tool_use` `Write` block whose `input.content` is `reportText(emit)` when `emit` is not `null`;
  - then `extra` lines, verbatim;
  - `times` sets the line timestamps, so they can be non-monotonic.
- `fixtureAttestation(report, transcriptBuf, overrides)`:
  - builds a valid attestation from `summarizeTranscript(transcriptBuf, …)`;
  - `baseCommit` `'0'.repeat(40)`;
  - `capturedBy { kind: 'ai-agent', agent: 'claude-code', role: 'main-session', agentRef: null, model: 'claude-opus-5-5' }`;
  - `capturedAt` one minute after `window.last`;
  - `disclosures` `['TEST FIXTURE: synthetic attestation, not a real review.']`;
  - applies `overrides` with a deep merge.
- `ledgerDecisionFor(report, text)` = `decisionFromReport(report, text, { libraryId: FIXTURE_LIBRARY })`.
- `NOW = Date.parse('2026-10-01T00:00:00Z')`.

## 8. Tests: `validate-attestation.test.mjs`

Each test calls `validateAttestation`, `attestationSetProblems` or `compareAttestations` directly. CLI tests spawn `process.execPath` against a temporary root built under `os.tmpdir()`, with `STAR_RELEASE_ROOT` set to that root. In the expected column, "includes" means the code is present in `problems`.

| ID | Case | Expected |
| --- | --- | --- |
| T01 | Valid recorded approval, with transcript and ledger decision | `ok: true`, no problems, no warnings |
| T02 | Valid recorded rejection | `ok: true` |
| T03 | Valid pre-record (no ledger decision, `contentDigest` = digest) | `ok: true` |
| T04 | Valid, transcript `null` | `ok: true`, warning `ATTEST_TRANSCRIPT_NOT_VERIFIED` |
| T05 | Not JSON; duplicate key | `ATTEST_MALFORMED` only |
| T06 | Unknown top-level key; missing key; unknown key in `reviewer`, `transcript.window` and `capturedBy` | `ATTEST_MALFORMED` |
| T07 | `schema: 'b3.ai-review-attestation/2'` | `ATTEST_SCHEMA_UNKNOWN` |
| T08 | `providerConfirmed: true`; `providerConfirmed: 'false'` | `ATTEST_PROVIDER_CONFIRMED_CLAIM`; `ATTEST_MALFORMED` |
| T09 | `disclosures: ['<fill in>']`; `disclosures: ['LEAD_TO_FILL_REAL_SESSION_REFERENCE']`; `disclosures: ['TODO']` | `ATTEST_PLACEHOLDER` (×3) |
| T10 | `requestIds: []` | includes `ATTEST_REQUEST_IDS_MISSING` |
| T11 | Ids `'request-1'`, `'req_short'`, `'REQ_TESTFIXTURE000000000001'` | `ATTEST_REQUEST_ID_INVALID`; detail has no id value |
| T12 | A duplicate id; ids out of order | `ATTEST_REQUEST_IDS_NOT_CANONICAL` |
| T13 | One fabricated id added to the attestation (sorted), transcript unchanged | `ATTEST_TRANSCRIPT_MISMATCH`, detail `requestIds` |
| T14 | Transcript with an assistant entry that has no `requestId` | `ATTEST_TRANSCRIPT_MALFORMED` |
| T15 | Report text with one changed byte | includes `ATTEST_REPORT_HASH_MISMATCH` |
| T16 | Report text with CRLF line endings | `ok: true` (LF binding) |
| T17 | Transcript Buffer with one changed byte (outside the digest and `reviewedAt` text) | `ATTEST_TRANSCRIPT_HASH_MISMATCH` |
| T18 | `reportPath` with the wrong digest prefix; recorded `path` under `ai-reviews/`; recorded `path` without `.attestation` | `ATTEST_REPORT_PATH_INVALID`; `ATTEST_PATH_INVALID`; `ATTEST_PATH_INVALID` |
| T19 | Wrong `reviewer.profileId`; wrong `reviewer.model` | `ATTEST_REVIEWER_MISMATCH` (each) |
| T20 | `assistantModels: ['claude-opus-5-5', 'claude-sonnet-5-5']`; transcript with a second model on one assistant entry | `ATTEST_MODEL_MISMATCH`; `ATTEST_TRANSCRIPT_MISMATCH` (`assistantModels`) |
| T21 | Transcript `agentId` differs from `reviewer.agentRef`; transcript `sessionId` differs | `ATTEST_TRANSCRIPT_MISMATCH` (`agentRef`, `sessionRef`) |
| T22 | Transcript lines carrying two different `agentId`s | `ATTEST_TRANSCRIPT_MULTI_AGENT` |
| T23 | `capturedBy` subagent with `agentRef` = the reviewer's; subagent `agentRef` present in the transcript's agent ids; `agent` = `reviewer.profileId`; owner `login: 'someone-else'`; main-session with non-null `agentRef` | `ATTEST_SELF_ATTESTED` (×2); `ATTEST_CAPTURER_INVALID` (×2); `ATTEST_MALFORMED` |
| T24 | Attestation `reviewedDigest` ≠ report `reviewedDigest` (paths recomputed to match the attestation) | includes `ATTEST_DIGEST_MISMATCH` |
| T25 | Pre-record with `contentDigest` ≠ `reviewedDigest` (stale content) | `ATTEST_DIGEST_MISMATCH` |
| T26 | Attestation `decision: 'approved'`, report `rejected` | includes `ATTEST_IDENTITY_MISMATCH` |
| T27 | Report `reviewedAt` one second before `window.first`; one second after `window.last` | `ATTEST_WINDOW_EXCLUDES_REVIEW` (each) |
| T28 | `window.first` after `window.last` | `ATTEST_WINDOW_INVALID` |
| T29 | `capturedAt` one second before `window.last`; `capturedAt` after `NOW` | `ATTEST_CAPTURED_BEFORE_REVIEW_END`; `ATTEST_TIMESTAMP_IN_FUTURE` |
| T30 | `capturedAt` three days after `window.last` | `ok: true`, warning `ATTEST_LATE_CAPTURE` |
| T31 | Non-monotonic transcript timestamps | `ok: true`; `window` = min and max, not the first and last lines |
| T32 | Transcript whose assistant content never mentions the digest | `ATTEST_TRANSCRIPT_UNBOUND` |
| T33 | Transcript with `emit: null` | `ATTEST_REPORT_NOT_EMITTED` |
| T34 | Emitted report equals the committed one except `provenanceEvidence` (the lead-edit pattern; synthetic) | `ATTEST_REPORT_EDITED_AFTER_REVIEW`, detail `provenanceEvidence` |
| T35 | Report emitted twice: a draft, then the final one equal to the committed report; and the reverse order | `ok: true`; `ATTEST_REPORT_EDITED_AFTER_REVIEW` |
| T36 | Recorded mode, `ledgerDecision: null` | includes `ATTEST_ORPHAN` |
| T37 | Ledger decision with a different `reportSha256`; a different `reviewedAt` | `ATTEST_DECISION_MISMATCH` (each) |
| T38 | Pre-record with an existing ledger decision | `ATTEST_RETROACTIVE` |
| T39 | Set: two head attestations with the same `reportPath` (one at a wrong path) | `ATTEST_DUPLICATE_FOR_REPORT` (and `ATTEST_PATH_INVALID`) |
| T40 | Set: two attestations sharing one request id | `ATTEST_REQUEST_ID_REUSED` on the second path only |
| T41 | Set: same `transcript.sha256`; same `reviewer.agentRef` | `ATTEST_TRANSCRIPT_REUSED`; `ATTEST_AGENT_REUSED` |
| T42 | Set: head attestation whose `reportPath` is not in `headDecisionReportPaths` | `ATTEST_ORPHAN` |
| T43 | `compareAttestations`: base text with one changed character; base text converted to CRLF only | `ATTEST_IMMUTABLE_MODIFIED`; no problem |
| T44 | `compareAttestations`: base path absent from head; head value `null` | `ATTEST_IMMUTABLE_REMOVED` (each) |
| T45 | Set: head attestation not in `base`, whose `reportPath` is in `baseDecisionReportPaths` (synthetic stand-in for `tu_vi`) | `ATTEST_RETROACTIVE` |
| T46 | Purity: inputs deep-frozen (`structuredClone` and recursive `Object.freeze`) do not throw; two calls give deep-equal output | pass |
| T47 | CLI, valid recorded attestation in a temporary root | exit 0; last stdout line is exactly the VALID line |
| T48 | CLI, tampered report | exit 1; stdout has `FAIL ATTEST_REPORT_HASH_MISMATCH` |
| T49 | CLI usage: neither `--transcript` nor `--no-transcript`; `--report` in recorded mode; an unknown flag; pre-record without `--report` | exit 2, stderr starts `USAGE` |
| T50 | CLI, symlinked transcript or attestation. Use `t.skip` if `fs.symlinkSync` throws `EPERM` on Windows. | exit 2, stderr starts `INPUT` |
| T51 | CLI on an invalid attestation with several id-bearing problems | stdout and stderr contain no `req_`, no `FIXTURE_SESSION`, no `FIXTURE_AGENT` and no full transcript hash |
| T52 | CLI read-only: snapshot the temporary root (relative path, size, mtimeMs, sha256 of every file) before and after T47, T48 and T51; and a source scan of `validate-attestation.mjs` and both modules for the write APIs listed in §6 | Snapshots equal; no write API found |
| T53 | CLI against the **real repository** (no `STAR_RELEASE_ROOT`) with `--attestation <tmp file> --no-transcript --mode pre-record --report <tmp file>` | It runs. `git status --porcelain` output is identical before and after. Nothing is created under `docs/knowledge/releases/*/attestations/`. |

## 9. Compatibility tests: `validate-attestation-compat.test.mjs`

| ID | Test | Pass condition |
| --- | --- | --- |
| C01 | **Import trace.** A static walk of `import … from '…'`, `export … from '…'` and `import('…')` specifiers, resolved relative to each file, transitively, from these entry points: `backend/server.js`, `backend/src/app.js`, every file in `backend/src/routes/`, `backend/scripts/buildStarRelease.mjs`, `buildContextualRelease.mjs`, `buildV3Release.mjs`, `scripts/release/check-star-ledger.mjs`, `record-ai-review.mjs`, `prepare-ai-review.mjs`, `backend/src/knowledge/stars/aiReleasePolicy.js`, `starReleaseV2.js`, `supportingStarRelease.js`, `backend/src/knowledge/v3Release/v3Policy.js`, `v3Runtime.js` and `backend/src/knowledge/contextualRelease/contextualReleasePolicy.js`. Also a text scan of every `.js` and `.mjs` file under `backend/src`, `backend/scripts` and `scripts/release`, except the new files. | No reachable file is under `backend/src/knowledge/attestation/`. No scanned file contains `knowledge/attestation/` or `b3.ai-review-attestation`. |
| C02 | **Evaluator surface unchanged.** Import `aiReleasePolicy.js`. | No `REASONS` key starts with `ATTEST_`. `REPORT_KEYS`, `REPORT_OPTIONAL_KEYS`, `AI_DECISION_KEYS` and `AI_ENTRY_KEYS` deep-equal the baseline arrays, copied literally into the test. `RELEASE_POLICY === 'b3-release-policy/3'`. |
| C03 | **No committed attestation (tripwire).** Walk `docs/knowledge/releases/`. | No directory named `attestations` exists. No file under `docs/knowledge/` contains `b3.ai-review-attestation/1`. The test's message says it is removed only by the change that implements adopted revision 3.1 (gate G6). |
| C04 | **Builders cannot see attestations.** Temporary root with `docs/knowledge/releases/star-library-v2/ai-reviews/fixture_star-ffffffffffff.json` (the fixture report) and `…/attestations/fixture_star-ffffffffffff.attestation.json`. | `readReports(LIBRARIES.starLibraryV2, tmp)` returns exactly the `ai-reviews` key. `reportsSha256` of that map is equal with and without the attestations directory. |
| C05 | **The checker cannot see attestations.** Spawn a child `node --input-type=module -e` with `cwd = tmp`. It imports `listReportFiles` from the absolute file URL of `check-star-ledger.mjs` and prints `listReportFiles('docs/knowledge/releases/star-library-v2/ai-reviews')`. | Exactly the one report path |
| C06 | **Byte-identical builder output.** Build a temporary copy exactly as `scratch()` in `ai-review-tools.test.mjs` does, but **without** replacing `ai-reviewers.json`, and also copy both artifacts. Run `node backend/scripts/buildStarRelease.mjs --check` with `STAR_RELEASE_ROOT=tmp` and record `{ status, stdout, stderr }` and the sha256 of both artifacts. Add `attestations/` directories with one synthetic attestation to `star-library-v2` and `supporting-stars-v1` in the copy, and run it again. | Both runs exit 0. The `{ status, stdout, stderr }` triples are identical. The artifact hashes are unchanged. |
| C07 | **Real repository untouched.** Before and after spawning `buildStarRelease.mjs --check`, `buildContextualRelease.mjs --check` and `buildV3Release.mjs --check` in the real repository, compute the LF sha256 of the four artifacts, both AI ledgers and `ai-reviewers.json` (decision record §1 V5). | Each builder exits 0. The hashes are identical before and after. Do **not** pin the baseline values in the test, because legitimate future releases change them. |

## 10. PR evidence the implementer must attach

1. `git diff --name-status origin/main...HEAD`: only `A` lines, all paths in §1.
2. `node --test scripts/release/validate-attestation.test.mjs scripts/release/validate-attestation-compat.test.mjs`: all pass. List any skipped tests and why.
3. **Zero publication change.**
   - On a clean checkout of the base and on the PR head, capture stdout and stderr of each command below into a file:
     - `node backend/scripts/buildStarRelease.mjs --check`
     - `node backend/scripts/buildContextualRelease.mjs --check`
     - `node backend/scripts/buildV3Release.mjs --check`
     - `node scripts/release/check-star-ledger.mjs`
   - `diff` each base/head pair. Every diff must be empty, except the base sha on the checker's PASSED line, which is expected to differ.
   - The LF sha256 values of the files in decision record §1 V5 must be unchanged.
4. The existing suites still pass:
   - `node --test scripts/release/check-star-ledger.test.mjs scripts/release/ai-review-tools.test.mjs`
   - `npm run test:unit --prefix backend`
5. A statement that CI wiring, CODEOWNERS and checker integration are deferred to gate G6, and that hosted CI is unavailable (ADMIN-1).
6. No PR claim that revision 3.1 is adopted. The PR title starts `feat(release): inert attestation validator (Phase 0, not adopted)`.

## 11. Phase 1 preview (not in scope; needs gates G1 and G6)

Recorded so that Phase 0's API fits Phase 1. Do not implement any of it.

- **Checker.** `check-star-ledger.mjs` lists the base and head attestations with `git.lsTree` and calls `compareAttestations` and `attestationSetProblems` with base decision paths from the base ledgers. For every AI decision **appended** in the change, it requires exactly one valid recorded-mode attestation, with transcript `null`; the owner verifies the transcript locally with the CLI.
- **Repository changes.** Add the attestation tests to `ci.yml`, add a CODEOWNERS line for `backend/src/knowledge/attestation/`, and remove tripwire C03.
- **What stays unchanged.** The evaluator, the report and ledger schemas, the artifacts and the policy id. `tu_vi` stays under the §4.4 disclosure and is never attested.
