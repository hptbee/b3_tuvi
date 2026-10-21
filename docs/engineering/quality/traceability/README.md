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
