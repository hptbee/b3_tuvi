# Progress report: Release governance V2: AI-verified publication (2026-10-24)

**Base:** `main` at `dad2550` (#182 merged). **Branch:** `claude/ai-review-governance`. This branch is separate from Contextual Interpretation V2 (#182), which is untouched. **Canonical policy:** [RELEASE_GOVERNANCE_V2](../../tuvi/RELEASE_GOVERNANCE_V2.md).

**State at delivery:** every star in both libraries is withheld (14 main, 12 supporting).
- The AI reviewer registry is empty.
- No AI decision, review report, source-authentication record or rights record exists.
- No frontend file and no frozen research file changed.

## 1. Owner decisions

All were recorded on 2026-10-24.

| Id | Decision |
| --- | --- |
| OD-INTERP-02 | Kinship, family, health, longevity, fertility, children, morality, wealth, poverty and fate readings are never hidden, weakened or euphemised because of their subject. They keep the exact traditional strength, polarity, conditions, attribution and disputes. They are never presented as scientific fact, a diagnosis or a certain prediction about the user. |
| OD-REL-01 | Human review is no longer a mandatory release gate. Claude Fable may act as the final AI editorial reviewer. |
| OD-REL-02 | Publication is automatic once a record passes AI editorial verification and regression validation. |
| OD-REL-03 | Rights cannot be decided by an AI. Unknown rights are recorded as `UNRESOLVED`, internally, and do not block publication. |
| OD-REL-04 | Unresolved historical-source authentication is disclosed to users in one short sentence. |

## 2. Policy changes

- **New: [RELEASE_GOVERNANCE_V2](../../tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/2`).** A record publishes only when all three hold:
  - **integrity:** the content re-derives and matches its digest;
  - **regression validation:** the Rule G text checks pass. These reject a certain personal health, mortality or fertility prediction, reader-addressed lifespan or no-child statements even when framed, unaccented variants, raw ids, and markup or format characters;
  - **AI editorial verification:** see the next item.
- **What the AI verification consists of.**
  - The decision is made by a registered, owner-chained `kind: ai` profile, under rubric `b3-ai-editorial-rubric/1`.
  - It is bound to the content digest and to an immutable committed report (sha256), with provenance evidence.
  - The rubric has seven dimensions. Each must be PASS or NOT_APPLICABLE, with no HIGH or MEDIUM finding left under PASS.
- **Statuses, not gates.**
  - `sourceAuthentication` and `rights` start `UNRESOLVED`.
  - Only an authorized human product owner who is already authorized before the change may set them, and only with a basis.
  - An AI may never set either one.
- **[INTERPRETATION_EDITORIAL_POLICY](../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md):**
  - OD-INTERP-02 is added, and §4 now points to V2.
  - The `publicationRestriction` flag on contextual entries is now a historical label that restricts nothing.
  - Rule G is unchanged.
- **[STAR_KNOWLEDGE_V2](../../tuvi/STAR_KNOWLEDGE_V2.md) §5–7:** marked superseded and kept as history. The V1 human ledgers stay append-only but are no longer consulted.
- **Entry points:** `AGENTS.md`, `docs/README.md`, `CANONICAL_SOURCES.md` and the scoped Cursor rule.

## 3. Impacted code

| Area | Change |
| --- | --- |
| `backend/src/knowledge/stars/aiReleasePolicy.js` (new) | The V2 evaluator. It is pure and takes file texts. It covers the registry chain, the AI ledger, report verification, the regression text checks and statuses, and defines its own fail-closed reason codes, listed in RELEASE_GOVERNANCE_V2 §9.4. |
| `backend/scripts/buildStarRelease.mjs` | Both libraries now build on V2. Artifact schema is `b3.star-release/2`, with `policy: "b3-release-policy/2"`. The script refuses symlinked governance inputs, prints a WARNING line for each released record, and syncs identity only for the AI ledgers. |
| `starContent.js`, `starReleaseGates.js` | Schema bump; provenance helpers. The V1 gates are kept as history and their behaviour is unchanged. |
| `starReleaseV2.js`, `supportingStarRelease.js` | The runtimes accept only artifact v2, with exactly six top-level keys. A released envelope adds `provenance: {sourceAuthentication, noteVi?}`. Rights, reviewer, model and report details never reach the public. |
| `scripts/release/check-star-ledger.mjs` | Base-anchored, append-only checks over AI decisions, reports, profiles and statuses. Its rules:<br>- a decision must use a profile that already exists at base;<br>- one change may not both add a profile and use it;<br>- a status may only be recorded by an owner who is authorized at base;<br>- orphan or modified reports and symlinked review directories are rejected. |
| `scripts/release/prepare-ai-review.mjs`, `record-ai-review.mjs` (new) | `prepare-ai-review` writes the review bundle for Fable: exact content, digest, cited source lines, rubric and report template. `record-ai-review` validates a report and appends the decision. It refuses anything invalid and never rewrites. |
| `scripts/review/generate-star-review.mjs` | Codex's local workbench shows the V2 evaluation, with the V1 gates as history. |
| `.github/workflows/ci.yml` | The research job also runs the AI review tool tests. |
| Runtime isolation | A runtime import trace (a test) shows that the routes and runtimes load neither the evaluator nor `semantics/`. The guard tests allow only the single `personalPredictionHits` import, in the build-only module. |

## 4. Required migrations

1. **Owner, blocking any AI review:** enable a branch ruleset on `main`:
   - a PR is required;
   - Code Owner review;
   - `ci-gate` as a required status check;
   - stale approvals are dismissed;
   - the most recent push must be approved;
   - no bypass actors.

   The reviewer confirmed that `main` currently has no protection and the repository is public. Under automatic publication, a merged forged report would publish.
2. **Owner, after the ruleset is on:** register the Fable profile in `docs/knowledge/releases/ai-reviewers.json` in a PR of its own: `kind: ai`, `model: claude-fable-5-1`, `rubricVersion: b3-ai-editorial-rubric/1`, `addedBy` set to your GitHub login. An agent will not add it.
3. **Codex, frontend, blocking the first release.** The first release is gated by conditional adapter tests that fail until this lands:
   - `normalizeSupportingStarKnowledge` must accept the optional `provenance` field;
   - `normalizeStarKnowledge` must carry `noteVi` through;
   - the UI shows the full traditional meaning, including adverse readings, and the disclosure sentence once, with no technical metadata.

   See [RELEASE_GOVERNANCE_V2](../../tuvi/RELEASE_GOVERNANCE_V2.md) §9.6.
4. **First review:** run `prepare-ai-review`, then a separate Claude Fable session, then `record-ai-review` with provenance evidence, then `buildStarRelease --write`, then a PR. The release happens automatically on merge.

## 5. New tests

| Test | Covers |
| --- | --- |
| `backend/test/aiReleasePolicy.test.mjs` | Every reason code on synthetic fixtures through the real evaluator. A valid approval releases; each single defect withholds; a digest change voids an approval. It also covers the regression strings, a re-check of all 561 served strings (0 false positives), and the runtime import trace. |
| `scripts/release/ai-review-tools.test.mjs` | `prepare-ai-review` and `record-ai-review` in temporary copies, including symlink refusal. |
| `scripts/release/check-star-ledger.test.mjs` | The forged single-change approval and status are refused, and the legitimate two-step path passes. Also covers append-only, orphan reports and symlinks. |
| Updated tests | Runtime, routes, adapter matrix, and the conditional frontend-readiness tests. |

Full `npm run test:ci`: exit 0, 1,220 tests, 0 failing; the coverage floor holds at 97.05% lines and 92.77% branches.

## 6. Remaining evidence and rights blockers

- **Rights:** every record is `UNRESOLVED`. This does not block publication (OD-REL-03), but it remains an open legal question. It covers the iztro transcription family, the Ming W1 print images and Codex's Văn Xương revision.
- **Source authentication:** every record is `UNRESOLVED`, so each release carries the disclosure. Authentication would need a collation of the cited lines against an authenticated print. Examples are the five W1 image checks and HW-09.
- **Model provenance is not verifiable from the repository.** A report is plain JSON. Merging is an act of trust, backed by the provenance evidence in the PR and by the ruleset.
- **Known limits (documented):** a trivial edit produces a new digest, so content can be resubmitted for a fresh review; backdated `addedAt` and `recordedAt` values cannot be detected.
- **Superseded artifact pins:** the frozen `van-xuong-editorial-revision-v2` validator pins the pre-V2 artifact shas, so it reports drift. This is expected; see §9.7.
- **Contextual interpretations** have no public endpoint yet. Their publication path is the next follow-up: the DTO plus this policy.

## 7. Review

- **Reviewer:** one independent AI engineering and governance reviewer (Opus); AI review only.
- **Findings, all fixed:**
  - 1 HIGH: a forged approval and status in a single change could auto-publish.
  - 3 MEDIUM: regression gaps, release while the frontend is not ready, and a provenance overclaim.
  - 8 LOW.
- **Verified as holding:** every crafted approval attack was refused, nothing leaked, and the files fail closed.
- **Verification pass 2:**
  - HIGH-1 passed: the forged single-change approval or status is refused twice, and the legitimate two-step path works.
  - MEDIUM-3, MEDIUM-4 and every LOW fix passed.
  - MEDIUM-2 partly failed: reader-addressed bypasses such as "Bạn sẽ không thể có con", "mất năm bốn mươi", "quý khách", "em" and mixed diacritics. It is fixed by a triple rule (reader address, marker, life/fertility/health word) with a spelling-safe unaccented pass.
  - A new LOW (template placeholders accepted as evidence) is fixed (`AI_REPORT_PLACEHOLDER`).
  - The 561 served strings still give 0 false positives.
- **Residual risk, documented:** a standalone change recording a status under the bootstrap owner `hptbee` passes every automated check. Only the owner's branch ruleset stops it.
