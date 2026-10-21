# Claim traceability

Read-only tooling that links each of the 14 interpretation claims to the evidence that already exists in the repository: source span, predicate, semantic audit, adjudication readings, owner-decision register, Source Review package and implementation status.

**It records no decision, approval or score.** It changes no claim, eligibility rule, `RECORD_GRANTS` entry, runtime file or frozen research file. Every owner decision is shown with the status the register records (`OPEN`). Every adjudication count and witness tuple is copied from the adjudication JSON; nothing is recomputed or invented. All 14 claims stay `releasePermission: withheld`.

## Files

| File | Role |
| --- | --- |
| `backend/scripts/claimTraceability.mjs` | The generator and checker (no dependencies, no network) |
| `backend/test/claimTraceability.test.mjs` | Tests for the generator and the committed outputs |
| [traceability.json](traceability.json) | Generated machine-readable record, one entry per claim |
| [TRACEABILITY.md](TRACEABILITY.md) | Generated human-readable summary |

## Use

```bash
node backend/scripts/claimTraceability.mjs           # print a summary, write nothing
node backend/scripts/claimTraceability.mjs --write   # regenerate traceability.json and TRACEABILITY.md
node backend/scripts/claimTraceability.mjs --check   # exit 1 if the committed outputs are stale or any link is BROKEN
```

Regenerate with `--write` after editing any input listed below, then commit both outputs. Output is deterministic (no timestamps, fixed ordering, LF line endings).

## Record shape (per claim)

| Field | Content | Taken from |
| --- | --- | --- |
| `claimId`, `n`, `palace` | identity; `n` is the position in the claims file; palace is `relatedPalaces[0]` | `docs/knowledge/interpretation-claims.json` |
| `source` | `sourceId`, `editionId`, `locator`, `spanFile`, `spanSha256`, `length` (Unicode characters), `contextFile` | claim, decision record, and the span file read from disk (hash of the LF-normalised text) |
| `predicate` | `kind` (`CONDITION_TREE` or `FORMULA_BOUND`), `conditionTreeSha256`, `operators`, `conditionIds`, `contractHostClass` | claim, contract section 6 |
| `modifiers` | `kind` (`MODIFIER` or `EXCLUSION`), `text`, `spanRef`, `auditRef` | `unevaluatedModifiers` and `unevaluatedExclusions` of the semantic audits (`claim-semantics/`). `spanRef` is the whole span (`file:first-last`); the audits do not map a modifier to a single span line |
| `semanticClassification` | audit classification and secondary flags | `claim-semantics/claims_01_07.json`, `claims_08_14.json` |
| `adjudication` | disputed claims only: `readings` with `id`, `label`, `firesBefore`, `firesAfter`, `recommended` | `adjudication/claims_01_02_07.json`, `claims_09_12_13_14.json` |
| `witnesses` | disputed claims only: positive and negative chart tuples per reading, `YYYY-MM-DD hH gG` | same adjudication JSON |
| `ownerDecisions` | register ids with `role` (`PRIMARY` from the packet's register rows, `RELATED` from its "related" list), `status`, `registerLine` | `decision-packets/PACKET_nn.md`, `OWNER_DECISION_REGISTER.md` |
| `sourceReview` | `c1` to `c10` statuses and the package path | `source-review-packages/CLAIM_nn_*.md` |
| `implementationStatus` | per reading, see below | adjudication JSON plus the scenario hook |
| `links` | every resolved or `BROKEN` link for the claim | all of the above |

`recommended` is true for the reading the adjudication names in its AI recommendation. It is an AI recommendation, not an owner decision.

## Register parsing

The register tables are parsed by header row, not by position. The register has 27 rows and 26 distinct decisions: `Q-BR-05` repeats `D-13` and is recorded as a duplicate of it. Section A rows carry a Claim column (`#7 (with #4)` is read as claim 7); sections B and C do not. The generator reports `BROKEN` if the packet's register rows and the register's Claim column disagree for a disputed claim, if a referenced id is not in the register, or if a disputed claim has no `PRIMARY` decision with status `OPEN`.

## Implementation status

Each adjudication reading gets one status:

- `RUNTIME_CURRENT`: the baseline reading (id `I<n>-A` or `<n>A`, labelled current or status quo in the adjudication). Non-disputed claims carry one `CURRENT` reading with this status.
- `DIAGNOSTIC_ONLY`: the reading has a diagnostic scenario (hook below).
- `NOT_IMPLEMENTED`: every other reading, for now.

### Scenario hook

If the file `backend/src/knowledge/semantics/scenarios/<claimId>.json` exists, the readings it names are marked `DIAGNOSTIC_ONLY`. The generator accepts any of these shapes: `{ "readings": ["9B", ...] }`, `{ "scenarios": [{ "reading": "9B", ... }] }` or a top-level array of such entries (an entry may use `reading`, `readingId` or `id`, or carry a `readings` list). A scenario that names a reading missing from the adjudication, or a file that is not valid JSON, is reported as `BROKEN`. The baseline reading stays `RUNTIME_CURRENT`.

## BROKEN links

A link is `BROKEN` when its target does not exist or does not match what the referencing file records. Examples: a missing span, context, packet or package file; a span sha256 or length that differs from the digest recorded in the decision record, the audit or the adjudication; a claim line outside the line range an audit cites; an adjudication recommendation that matches no reading; package counts that disagree with the package table or the package README; a register id that does not exist. Broken links are listed in `brokenLinks` and in section 6 of `TRACEABILITY.md`, never dropped. `--check` fails while any exists.

## Inputs

`docs/knowledge/interpretation-claims.json`, the interpretation decision records, the span, context and review files they name, `docs/engineering/quality/adjudication/*.json`, `docs/engineering/quality/claim-semantics/*.json`, `docs/engineering/quality/decision-packets/`, `docs/engineering/quality/source-review-packages/`, `docs/engineering/CLAIM_SEMANTICS_CONTRACT.md` (section 6), the binding source files cited by the audits, and the optional scenario files.

## Candidate-reading checks (added with the decision queue)

`--check` also reads the diagnostic scenario files (`backend/src/knowledge/semantics/scenarios/<claimId>.json`), the committed diagnostics report and the brightness profiles, and fails (`BROKEN`) on each of the following. None of these checks decides anything; they only stop a candidate reading from drifting away from its evidence.

| Kind | Fails when |
| --- | --- |
| `scenario-adjudication-map` | a scenario reading's `adjudicationRef` does not resolve (JSON pointer) to a reading of the same claim and id in the adjudication JSON, and the reading has no `label` starting with `PROPOSAL` |
| `scenario-decision` | a reading depends on no register row, or on an id that is not in the register |
| `brightness-edition-profile` | a reading uses a brightness condition (`brightness_in`) without a named profile, without a scenario source edition, with an unknown profile, or with a profile of another edition (the engine-convention profile has no edition) |
| `decision-reading-map` | a distinct register row is mapped by no reading's `dependsOnDecisions` and is not in `CROSS_CUTTING` (exported by `claimTraceability.mjs`, with a reason) |
| `cross-cutting-declared` / `cross-cutting-known` | a row declared cross-cutting now has a reading, or is not a distinct register row |
| `witness-reproduce` | a stored witness tuple (the union of the scenario's and the adjudication's) does not behave as recorded when re-run through `runClaimDiagnostics`: a positive tuple must APPLY, a negative one must not, an unrepresentable reading must stay UNRESOLVED. Brightness-gated readings are decided on an in-memory fixture approval of the profile (the method of the diagnostics report); that approval is never written and is not a decision |
| `witness-parity` | the scenario's witnesses differ from the adjudication's for the same reading |
| `unresolved-not-boolean` | an UNRESOLVED or ambiguous reading is recorded as a decided value: the report gives a reading with unresolved charts any parity other than `BOUNDED_UNRESOLVED`, an unrepresentable reading is decided on some chart or carries a condition, or any condition contains a boolean constant (a boolean node or a `true`/`false`/`literal` operator) |
| `candidate-status` / `scenario-label` | a reading carries `approval`, `approved`, `decision`, `status`, `activation` or `grant`, has a qualifier that is not `inactive` or has an `approval`, or a scenario is not labelled `EXPERIMENTAL_NOT_APPROVED` |
| `register-status-open` / `queue-status-open` / `profile-unapproved` / `report-label` | a register row, a decision-queue entry or a brightness profile has any status other than `OPEN` / `unapproved`, or the diagnostics report is not labelled `EXPERIMENTAL_NOT_APPROVED` |
| `scenario-valid` / `scenario-edition` | a scenario fails `validateScenario`, or its source edition or locator differs from the claim record |

Output additions: each claim carries `scenarioReadings` (maps to, decisions, profile, `determinacy` of `DETERMINATE`, `UNRESOLVED_BOUNDED` with a fires range, or `NOT_REPRESENTABLE`, witness counts and whether they reproduced), and the document carries `decisionMapping` (each distinct register row with its readings or its cross-cutting reason).

The ordered owner view of the register is generated separately by `backend/scripts/decisionQueue.mjs` into [DECISION_QUEUE.md](../decision-packets/DECISION_QUEUE.md); `claimTraceability.mjs --check` also requires every entry there to be `OPEN`.
