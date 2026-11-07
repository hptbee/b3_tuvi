# Canonical supporting-star release audit

Current branch checkpoint from main `3ce47e802e9eea91f53247219981e5d20055b485`:
**45 canonical / 79 catalog; 0 released; 38 REVIEW_READY, one
REGRESSION_BLOCKED, six SOURCE_BLOCKED**. The three additions are
[Thái Tuế, Quan Phù and Thiếu Âm](../supporting-d-canonical-completion/README.md).
All 575 citation occurrences match their retained text hashes. Their minimal
anchors do not provide complete editorial source context: actual bundle output
is blocked, dry-run reports `BLOCKED_FULL_ORIGINAL_CONTEXT`, and all six new records
are excluded from review batches. The next [individual-source cohort](../supporting-individual-successors/README.md) adds Tướng Quân, Đẩu Quân and Phá Toái with the same blocked input boundary. No new review or publication was performed.
Main remains at 39 until this branch merges.

## Historical engineering checkpoint (36 records)


Baseline: `3e543071340d287dc005212f98cf69e80dded7ee` (latest main fetched for this work). The [live matrix](matrix.generated.json) covers **79 catalog supporting identities, 36 canonical knowledge records, 0 RELEASED / 36 WITHHELD**. It includes exact sourceRevision, editorialVersion, contentDigest, retained source locators/hashes, regression, decision history, public state, blockers and reproducible current-digest bundle commands for every canonical record. General major stars and V3 are separate libraries.

## Actual outcome

**35 REVIEW_READY; one REGRESSION_BLOCKED (Thiên Thương).** Every record passes canonical integrity. All **534 per-record citation occurrences** have retained text and matching span hashes. These are source-integrity and review-readiness checks, not historical authentication or an editorial verdict. Unknown authentication/rights do not themselves block publication (OD-REL-03/04). No source was authenticated and no rights clearance is claimed.

All 36 exact-current bundles were prepared using the existing review tool under ignored `.b3/ai-review/supporting/`. They contain complete public content, claims, adverse/conditional readings, disputes, exact source text, the seven-dimension rubric and an uncompleted report template. The matrix splits the 35 ready records into seven independent five-star batches. Existing current handoffs were reused by regenerating the same canonical identities; no re-authoring or registration occurred.

**REVIEW_NOT_PERFORMED:** the authoring session exposes GPT agents, no eligible Claude invocation tool, no `claude` executable on PATH or in the checked local binary directory, and no configured Anthropic/Claude environment credential. No provider request was sent. No request ID, transcript, Claude identity, registered editorial decision or approval was invented. A separate GPT source audit is independent engineering preparation, not an eligible substitute.

For **each of the seven batches**: newly registered discovered **0**, genuinely reviewed **0**, approved **0**, rejected **0**, canonically revised **0**, newly RELEASED **0**; total **0/36**. All batches share the missing eligible-reviewer access. One preparatory handoff per record is retained; repeated unchanged-digest review shopping and repeated zero-release batch PRs are avoided. The single engineering PR fixes concrete revision and HTTP-test defects.

## Thiên Thương and actual fixes

The existing [correction proposal](../supporting-cohort-b-2/thuong-correction.json) is still private and unapplied. Its negated disclaimer triggers `READER_ADDRESSED_TRIPLE` and `ADDRESS_WITH_TOPIC`. Independent inspection reproduced a narrow disclaimer false positive, not a certain assertion by that sentence. The replacement retains hư hao, the thêm ác diệu condition and Trọng Ni/Đặng Thông allusions at their original strength. The global detector is unchanged.

The existing `recordRevisions.js` mechanism previously could neither patch supporting section fields nor accept their hyphenated C2 locator IDs; it also always used major-star content derivation. It now selects the existing supporting schema/deriver only for `supporting-stars-v1`, accepts only its Vietnamese section fields and existing theme labels, and retains exact source membership, base identity, motivating-report, append-only ledger, chained revision/digest and fresh-review gates. Main-star field semantics remain unchanged. Synthetic in-memory tests demonstrate the prepared new digest and regression clearance, while the revised test record remains WITHHELD with `AI_NO_DECISION`.

Remaining real step: obtain a genuine registered base review, record its actual decision, apply the reviewed correction through this existing lifecycle, then obtain a fresh independent review of the changed digest. No canonical revision, review, digest, frozen packet or release artifact was changed here.

Seven existing supporting HTTP→React suites failed on pristine main with `ERR_REQUIRE_ASYNC_MODULE`: synchronous `createRequire` cannot load the backend's top-level-await V3 runtime. Their bootstrap now uses a shared ESM subprocess running the actual mounted backend on an ephemeral loopback port. Content and privacy assertions remain unchanged; there is no preview route or synthetic production authorization.

Three review-tool tests also failed on pristine main: their temporary root copied only the frozen twelve-record packet, omitting canonical additive registrations and their pinned sources. The fixture now copies the existing `SUPPORTING_ADDITION_FILES` set, as other canonical fixtures already do. No assertion, registry pin or production source requirement was relaxed.

## Source-review caveats retained

The independent preparatory source audit found no confirmed additional material fidelity blocker within the registered scopes. The eligible reviewer must still judge every rubric dimension. Thanh Long's Mộc/Thủy dispute, Thiếu Dương's bright Nhật plus đồng cung condition, Điếu Khách's malformed Tang/Hình clause, Hoa Cái's uncertain tokens, Hình/Diêu's adverse clauses, Phi Liêm's distinct Han identity, Hỉ Thần versus Thiên Hỷ, and Thiên Y/Kiếp Sát's traditional health/adverse symbolism remain visible. Dependent transcriptions are not independent witnesses. Historical raw `NO_CANONICAL_REGISTRATION` gaps on Thiên Trù/Thiên Thọ are not current registration blockers.

## Reproduce

```sh
node scripts/release/audit-supporting-release.mjs --prepare
node scripts/release/audit-supporting-release.mjs --check
node scripts/release/prepare-supporting-thuong-correction.mjs --check
node --test backend/test/supportingRecordRevisions.test.mjs backend/test/supportingReleaseAudit.test.mjs backend/test/recordRevisions.test.mjs
node backend/scripts/buildStarRelease.mjs --check
RESEARCH_CI_BASE=3e543071340d287dc005212f98cf69e80dded7ee node scripts/release/check-star-ledger.mjs
npm run test --prefix frontend -- Supporting SupportingStarMeaning supportingStarKnowledge --maxWorkers=1 --minWorkers=1
```

`--prepare` writes private local bundles and the metadata matrix, never a report or decision. Do not commit the bundles. `--check` recomputes identities and checks the committed matrix/artifact. A stale or invalid approval is not labelled review-ready; a rejection requires full reviewer/report validation before it can motivate the readiness category. The tool does not invoke a model, grant publication or replace the canonical release builder.

## Independent review

Separate source-readiness and engineering/security agents reviewed this work without authoring the content or modifying files. One MEDIUM finding, **R-SUP-01**, was fixed: an unvalidated rejection could be mislabelled `REVISION_REQUIRED`. Classification now requires full existing policy validation and the sole evaluator reason `AI_REJECTED`; forged/stale/duplicate cases stay closed. Final independent review found no remaining confirmed HIGH/MEDIUM issue. This is not registered editorial approval.

Local test outcomes and failed attempts are recorded in the delivery PR. No full-project suite, browser E2E, hosted CI, source authentication, Docker or deployment PASS is claimed. No content became public.
