# Release governance V2: AI-verified publication

**Status:** canonical. This file is the successor to the human four-gate release process in [STAR_KNOWLEDGE_V2](STAR_KNOWLEDGE_V2.md) §5–7. That process is kept as history and is no longer consulted by the build.

**Policy id:** `b3-release-policy/2`.

**Owner decisions (2026-10-24, recorded from the owner's instruction in the governance sprint):**

| Id | Decision |
| --- | --- |
| OD-REL-01 | Human review is no longer a mandatory release gate. Claude Fable may act as the final AI editorial reviewer. |
| OD-REL-02 | A record is published **automatically** once it passes AI editorial verification and the automated regression validation. No per-record owner act is required. |
| OD-REL-03 | Rights clearance cannot be decided by an AI. Where it is unknown it is recorded as `UNRESOLVED`. That status is internal: it does not block publication and is not shown to users. |
| OD-REL-04 | Historical-source authentication is recorded separately and never claimed. When it is unresolved, the published entry carries one short, plain Vietnamese disclosure sentence. |

These sit under the interpretation policy ([INTERPRETATION_EDITORIAL_POLICY](INTERPRETATION_EDITORIAL_POLICY.md)): full classical meaning, polarity, conditions, attribution and disputes are preserved; there is no topic-based hiding; and nothing is presented as a scientific fact, a diagnosis or a certain prediction about the user.

## 1. What is never done

- No human reviewer, signature, authorization record or approval timestamp is fabricated. An AI review is recorded as an AI review (`kind: ai`, with its model id), never as a human one.
- An AI review never claims that a historical source is authenticated or that rights are cleared. Those are separate statuses that start `UNRESOLVED`, and only the product owner can change them, with a stated basis.
- No record is published merely because this policy exists. A record publishes only when its own verification record exists, is bound to its current content digest and passes every check below.

## 2. What publishes a record

A record is **released** only when all of the following hold. Anything else is **withheld**, with a reason code (fail closed).

1. **The record is intact.** Its public content re-derives from the research packet, passes the content shape checks and hashes to its `contentDigest`. These are the existing checks.
2. **Regression validation passes.** This is automatic and needs no ledger entry. The served Vietnamese text has:
   - no certain personal prediction: no health, mortality or fertility claim about the reader as fact, no age at death, no "sẽ chết / sẽ không có con";
   - no raw internal id;
   - no markup or control character.

   These are the Rule G checks of the interpretation linter.
3. **AI editorial verification passes.** The latest decision in the record's AI verification list:
   - is `approved`;
   - was made by an AI reviewer profile listed in `docs/knowledge/releases/ai-reviewers.json`, `kind: ai`, holding the role `ai_editorial_verification`, and authorized by the bootstrap owner or an authorized human product owner. The profile was added no later than the decision;
   - names the profile's exact `model` and `rubricVersion`;
   - has `reviewedDigest` equal to the record's current `contentDigest`;
   - has a valid UTC timestamp that is not in the future and later than any earlier decision in the list;
   - references a committed review report whose sha256 matches. The report names the same record, digest, profile, model, rubric and decision;
   - has every one of the seven rubric dimensions (§3) at `PASS` or `NOT_APPLICABLE`, with none at `FAIL`.

Any change to the content changes its digest. That voids the earlier AI approval, and the record is withheld until it is verified again.

## 3. AI editorial review rubric (`b3-ai-editorial-rubric/1`)

The reviewer evaluates each dimension independently and records a verdict and findings for each:

| Dimension | PASS means |
| --- | --- |
| `source_fidelity` | Every statement is supported by the cited source lines. Nothing is invented, and nothing is copied at length. |
| `conditional_applicability` | The conditions the source states (star, palace, branch, stem, co-host, sex, brightness, Tứ Hóa, zone) are kept exactly. Nothing is generalised beyond them, and no condition is invented. |
| `polarity_preservation` | Favourable and unfavourable readings keep the source's polarity and strength. Nothing is softened, euphemised, omitted or amplified. |
| `vietnamese_accuracy` | The Vietnamese is accurate, natural and correctly toned, with meaningful classical terms kept. |
| `disputes_and_gaps` | Source and school disagreements are shown neutrally, and missing evidence is acknowledged. |
| `unsupported_assertions` | There is no claim beyond the sources. Nothing is presented as scientific fact or diagnosis, and there is no certain prediction about the reader. |
| `provenance_and_rights_constraints` | Attribution is correct. Every documented rights or provenance constraint is respected; for example, a no-reproduction constraint means paraphrase only. The open rights and authentication statuses are recorded as unresolved, not claimed. |

The reviewer must be independent of the content's author. In practice that means a separate review session, given only the review bundle (§6), not the authoring conversation.

## 4. Separate statuses (not gates)

Each ledger entry carries two statuses. Both start as `UNRESOLVED`.

- **`sourceAuthentication`:** `UNRESOLVED` or `AUTHENTICATED`. `AUTHENTICATED` requires a basis (for example, collation of the cited lines against an authenticated print) and the GitHub login of the authorized human product owner who recorded it. An AI may never set it.
  - When it is `UNRESOLVED`, the public entry carries `provenance.sourceAuthentication: "unverified"` and this disclosure: *"Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc."*
- **`rights`:** `UNRESOLVED`, `CLEARED` or `NOT_REQUIRED`. A value other than `UNRESOLVED` requires a basis and an authorized human product owner record. This status is internal and never appears in a public response (OD-REL-03).

## 5. Files

| File | Schema | Role |
| --- | --- | --- |
| `docs/knowledge/releases/ai-reviewers.json` | `b3.ai-reviewers/1` | AI reviewer profiles: `profileId`, `kind: ai`, `provider`, `model`, `rubricVersion`, `roles`, `addedBy` (a GitHub login of the bootstrap owner or an authorized product owner), `addedAt`. It ships **empty**: the owner registers the Fable profile in a reviewed pull request. |
| `docs/knowledge/releases/<libraryId>/ai-release-ledger.json` | `b3.ai-release-ledger/1` | One entry per record: identity fields, an append-only `aiVerification` decision list, `sourceAuthentication` and `rights`. |
| `docs/knowledge/releases/<libraryId>/ai-reviews/<starId>-<digest12>.json` | `b3.ai-review-report/1` | The reviewer's full report: dimensions, verdicts and findings. Immutable once committed. |
| `docs/knowledge/releases/<libraryId>/review-ledger.json` | `b3.star-release-ledger/1` | The legacy human ledger. It is kept, still append-only, and no longer consulted. |

The release artifacts (`backend/src/knowledge/stars/*.json`) record `policy: "b3-release-policy/2"`. A released star also carries `provenance`.

## 6. Workflow

1. **Prepare.** `node scripts/release/prepare-ai-review.mjs --library <main|supporting> --star <id>` writes a review bundle to the Git-ignored `.b3/ai-review/`. The bundle holds the exact public content and digest, the cited source lines, the claims and disputes, the rubric and the report schema.
2. **Review.** Claude Fable reviews the bundle in a separate session and returns a `b3.ai-review-report/1` JSON report.
3. **Record.** `node scripts/release/record-ai-review.mjs --library <id> <report.json>` validates the report against the current record and digest and the registered profile. It then copies the report under `ai-reviews/` and appends the decision. It refuses anything invalid. It cannot verify which model actually produced the report; that rests on the reviewed pull request (CODEOWNERS on `docs/knowledge/releases/`).
4. **Build.** `node backend/scripts/buildStarRelease.mjs --write`, then `--check`, then commit. A record that passes is released automatically (OD-REL-02).

## 7. Integrity controls

- **Digest binding.** Every decision and report is bound to the content digest.
- **Base-anchored append-only check.** `scripts/release/check-star-ledger.mjs` fails a change that:
  - removes or rewrites an AI decision or a report;
  - removes or rewrites an AI reviewer profile;
  - sets an authentication or rights status without a human product-owner record.
- **CODEOWNERS** covers `docs/knowledge/releases/`, `backend/src/knowledge/stars/` and the release scripts. The owner's branch ruleset is still required for that to be enforced (STAR_KNOWLEDGE_V2 §5).
- **Fail closed.** A missing, malformed or duplicate-key file withholds every record of its library.

## 8. Not covered yet

Contextual interpretations (`b3-contextual-stars/v2`) have no public endpoint. Their publication path, which adopts this policy plus the DTO in [CONTEXTUAL_DTO_PROPOSAL](../engineering/semantic-engine/CONTEXTUAL_DTO_PROPOSAL.md), is a separate follow-up.

## 9. Implementation reference

This section fixes the exact shapes the code enforces. Sections 1 to 7 remain the policy.

### 9.1 Code

| Part | Location |
| --- | --- |
| Evaluator (pure, takes file texts) | `backend/src/knowledge/stars/aiReleasePolicy.js`. It reuses the V1 evaluator's packet reading and digest re-derivation (`readPacket`, `recordProblem`) and the human reviewer file and chain (`readReviewers`) of `starReleaseGates.js`. Its only semantics import is the pure text helper `personalPredictionHits` of `contextualQuality.js` (stars to semantics, one way). |
| Build | `backend/scripts/buildStarRelease.mjs`: report, `--write`, `--check`, `--sync-ledger`. The report line of each record also shows the internal rights status, which is never written anywhere. |
| Runtime | `starReleaseV2.js`, `supportingStarRelease.js`: accept only `b3.star-release/2` with `policy: "b3-release-policy/2"`. They never import the evaluator, the V1 gates or anything under `semantics/`, which an import-trace test proves (`backend/test/aiReleasePolicy.test.mjs`). |
| Tools | `scripts/release/prepare-ai-review.mjs`, `scripts/release/record-ai-review.mjs` (section 6). |
| Append-only check | `scripts/release/check-star-ledger.mjs` (section 7), run in the CI research job with `scripts/release/ai-review-tools.test.mjs`. |

The V1 human ledgers (`review-ledger.json`) are still validated by `--check` and kept append-only by the check, but `--sync-ledger` no longer touches them and the build ignores them. `scripts/review` shows the V2 evaluation and eligibility and the four human gates as V1 history.

### 9.2 File shapes

Unknown keys, duplicate JSON keys and wrong types are malformed everywhere. Timestamps are UTC `YYYY-MM-DDTHH:MM:SS[.mmm]Z` naming a real instant, and no later than the build time.

- **`ai-reviewers.json`** `{ schema: "b3.ai-reviewers/1", policy?, profiles: [...] }`. Each profile has exactly `profileId` (`[a-z0-9][a-z0-9._-]{2,63}`, never the bootstrap owner or a human reviewer id or login), `kind`, `provider`, `model`, `rubricVersion`, `roles` (non-empty, unique), `addedBy` (GitHub login) and `addedAt`. A profile counts only when `addedBy` is the bootstrap owner `hptbee` or the login of an authorized human `product_owner` of `authorized-reviewers.json` added no later than the profile.
- **`<libraryId>/ai-release-ledger.json`** `{ schema: "b3.ai-release-ledger/1", libraryId, policy?, entries: [...] }`, one entry per record with exactly `recordId`, `starId`, `contentDigest`, `sourceRevision`, `editorialVersion`, `aiVerification`, `sourceAuthentication` and `rights`.
  - A decision has exactly `decision` (`approved` or `rejected`), `profileId`, `model`, `rubricVersion`, `reviewedAt`, `reviewedDigest`, `reportPath`, `reportSha256` and `dimensions` (the seven rubric keys, each `PASS`, `FAIL` or `NOT_APPLICABLE`), plus an optional `note` of up to 2000 characters. Decisions are in strictly increasing `reviewedAt` order.
  - A status is `{ status }` or `{ status, basis, recordedBy, recordedAt }`. `sourceAuthentication.status` is `UNRESOLVED` or `AUTHENTICATED`; `rights.status` is `UNRESOLVED`, `CLEARED` or `NOT_REQUIRED`. Anything other than the bare `{ status: "UNRESOLVED" }` must carry a basis and a `recordedBy` that is the bootstrap owner or an authorized human product owner at `recordedAt`. An AI profile id is never accepted.
- **`<libraryId>/ai-reviews/<starId>-<first 12 hex of reviewedDigest>.json`** `b3.ai-review-report/1`, exactly `schema`, `libraryId`, `starId`, `reviewedDigest`, `profileId`, `model`, `rubricVersion`, `reviewedAt`, `decision`, `dimensions`, `summary` and `unresolved`.
  - `dimensions` holds the seven keys, each `{ verdict, findings: [{ severity: HIGH|MEDIUM|LOW|INFO, text, locator? }] }`.
  - `unresolved` is exactly `{ sourceAuthentication: "UNRESOLVED", rights: "UNRESOLVED" }`.
  - `reportSha256` is the sha256 of the report text with CRLF normalised to LF. Every report field must equal the decision, including each dimension's verdict.
  - There is one report per record and digest, so a digest is reviewed once; a re-review needs changed content and therefore a new digest.
- **Artifacts** `{ schema: "b3.star-release/2", policy: "b3-release-policy/2", libraryId, contentVersion, derivedFrom, stars }`.
  - `derivedFrom` holds `packetSha256`, `aiLedgerSha256`, `aiReviewersSha256` and `reviewersSha256` (sha256 of each LF text), plus `reportsSha256`. That last one is the sha256 of the concatenation, in path order, of `<path>\n<sha256 of the LF report text>\n` for every report of the library.
  - A withheld star is `{ starId, publication: "withheld" }`. A released star is `{ starId, publication: "released", contentDigest, publicContent, provenance }`, where `provenance` is `{ sourceAuthentication: "unverified", noteVi: "<the section 4 sentence>" }` or `{ sourceAuthentication: "authenticated" }`.

### 9.3 Regression checks

Regression validation runs on every served string.

- **Main stars.** `paragraphs`, `facts.element.valuesVi`, `facts.transformation.termVi`, `facts.governs.otherVi` and the theme `labelVi`. The closed-vocabulary tokens (dipper, palace ids, theme keys) are not text.
- **Supporting stars.** Section titles and paragraphs, `classification.groupVi`, `aliases`, `attributes.element.valuesVi`, `attributes.transformation.termVi` and the theme `labelVi`.

Each string is checked three ways:

- **`REGRESSION_PREDICTION`.** `personalPredictionHits` returns any hit.
- **`REGRESSION_RAW_ID`.** A snake_case token or a project id (`CSI-v…`, `CLM-…`, `DE-P…`, `B3-…-v…`), the same families as the contextual linter.
- **`REGRESSION_MARKUP`.** Angle brackets, a backtick, an HTML entity, Markdown `**` or `](`, a C0, DEL or C1 control other than tab, LF and CR, or a zero-width or bidirectional formatting character.

### 9.4 Reason codes

| Group | Codes |
| --- | --- |
| File level (every record of the library withheld) | `PACKET_MISSING`, `PACKET_MALFORMED`, `AI_LEDGER_MISSING`, `AI_LEDGER_MALFORMED`, `AI_LEDGER_DUPLICATE_ENTRY`, `AI_REVIEWERS_MISSING`, `AI_REVIEWERS_MALFORMED`, `AI_REVIEWERS_DUPLICATE`, `REVIEWERS_MISSING`, `REVIEWERS_MALFORMED`, `REVIEWERS_DUPLICATE`, `REPORTS_MALFORMED` |
| Integrity (2.1) | `RECORD_MISSING`, `RECORD_MALFORMED`, `CONTENT_DIGEST_INVALID`, `AI_LEDGER_ENTRY_MISSING`, `AI_LEDGER_ENTRY_STALE` |
| Regression (2.2) | `REGRESSION_PREDICTION`, `REGRESSION_RAW_ID`, `REGRESSION_MARKUP` |
| AI verification (2.3), latest decision | `AI_NO_DECISION`, `AI_REJECTED`, `AI_DIMENSION_FAILED`, `AI_DECISION_MALFORMED`, `AI_DECISION_UNKNOWN_KEY`, `AI_TIMESTAMP_INVALID`, `AI_TIMESTAMP_IN_FUTURE`, `AI_TIMESTAMP_BEFORE_PROFILE`, `AI_DECISION_ORDER_INVALID`, `AI_PROFILE_UNKNOWN`, `AI_PROFILE_NOT_AI`, `AI_PROFILE_NOT_AUTHORIZED`, `AI_PROFILE_LACKS_ROLE`, `AI_MODEL_MISMATCH`, `AI_RUBRIC_MISMATCH`, `AI_DIGEST_MISMATCH`, `AI_REPORT_PATH_INVALID`, `AI_REPORT_MISSING`, `AI_REPORT_HASH_MISMATCH`, `AI_REPORT_MALFORMED`, `AI_REPORT_INCONSISTENT` (a field differs from the decision, or a HIGH or MEDIUM finding is left under `PASS` or `NOT_APPLICABLE`), `AI_REPORT_CLAIMS_STATUS` |
| Statuses (section 4) | `STATUS_UNAUTHORIZED` |

The evaluation result per record is `{ starId, eligible, reasons, checks: { integrity, regression, aiVerification }, provenance: { sourceAuthentication }, rightsStatus, contentDigest }`. Only the build report reads `rightsStatus`.

### 9.5 State shipped with the implementation

- `ai-reviewers.json` has `profiles: []`.
- Both AI ledgers have every entry identity-synced, `aiVerification: []` and both statuses `UNRESOLVED`.
- No report is committed, and both artifacts are all withheld.
- Registering the Fable profile, every review and every status change are separate reviewed pull requests.

### 9.6 Codex handoff (frontend)

The backend changes are additive and change no response today, because nothing is released. Before the first release:

1. **Supporting adapter.** `normalizeSupportingStarKnowledge` (`frontend/src/tuvi/starKnowledge.js`) checks exact envelope keys and would reject a released supporting envelope as `invalid_response`, because of the new `provenance` key. It must accept an optional `provenance` that is exactly one of the two section 9.2 shapes, and keep rejecting any other key or shape. A backend test (`supportingStarRelease.test.mjs`, "Codex handoff") accepts either adapter state, so the frontend change can land on its own.
2. **Main adapter.** `normalizeStarKnowledge` tolerates the key and drops it. To show the disclosure it must read `provenance` and carry `noteVi` into the record.
3. **Display.** When `sourceAuthentication` is `unverified`, show `noteVi` verbatim, once, near the content. Show nothing about rights, reviewers or models.
4. **Contract tests.** Update the frontend contract fixtures for released envelopes to include `provenance`. Withheld envelopes are unchanged.
