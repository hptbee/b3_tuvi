# M2 readiness checklist: Vũ Khúc / Thiên Di

State at baseline `e476b531f1c3e7e6075ad18852d805893b578efe`. "Done" means merged code on `main` that was inspected; **no hosted CI has run** for any of it (Actions disabled), so nothing below is hosted-verified.

Owners: **Owner** = product owner / admin; **Codex B** = engineering (OD-IR-01); **Claude** = domain research (this lane).

## 1. Prerequisites (MASTER_ROADMAP M0, M1, M4)

| # | Gate | State | Owner | Evidence |
| --- | --- | --- | --- | --- |
| 1 | M0: GitHub Actions enabled; hosted PASS on the exact `main` head | **BLOCKED** (Actions disabled) | Owner (admin), then Codex B | [CURRENT_STATUS §1](../../../planning/CURRENT_STATUS.md#1-headline-facts) |
| 2 | M0 task 3: checker reads V3 inputs LF-normalized | Done in code (#265, #266); not hosted-verified | Codex B | `scripts/release/check-star-ledger.mjs` (`readV3Inputs` with `lf(read(p))`) |
| 3 | M1 task 1: provenance rule (Q1) and `tu_vi` disposition (Q2) | **OPEN** (`OPTIONS_PENDING_OWNER_DECISION`) | Owner | [OD_RELEASE_PROVENANCE_OPTIONS](../../../planning/OD_RELEASE_PROVENANCE_OPTIONS.md) |
| 4 | M1 task 2: record-scoped superseded digests | Checker done (#265: per-`starId` map); `applyV3Revisions` still returns a flat set, used only by the builder | Codex B (confirm closure) | `check-star-ledger.mjs` V3 superseded map; `backend/src/knowledge/v3Release/v3Revisions.js` |
| 5 | M1 task 3: gateway fails closed on more than one match | Done in code (#264, #269) | Codex B | `backend/src/knowledge/v3Release/v3Runtime.js` (`matches.length!==1` → `not_evaluable`) |
| 6 | M1 task 4: correction path for approved-but-flawed text | **OPEN**. For this unit it is **the** revision blocker: the only review of digest `8eb8605e…` is an approval, and a revision needs a recorded rejection | Owner | [CANDIDATE_REASSESSMENT §3](CANDIDATE_REASSESSMENT.md#3-the-blocker-this-reassessment-surfaces) |
| 7 | M4 task 5: V3 gateway calendar-uncertainty gate | **NOT STARTED** (no certainty check under `backend/src/knowledge/v3Release/`); scenarios U1, U3 are served today with a synthetic authorization | Codex B | [SCENARIOS](SCENARIOS.md#findings) |
| 8 | Layer reading of V3-P6 ("publication never runs ahead of its layer") | **OPEN**; if read layer-wide, M2 waits for M3 | Owner | MASTER_ROADMAP M2 scope note |

## 2. M2 steps and §6 release gates

| # | Gate | State | Owner | Evidence |
| --- | --- | --- | --- | --- |
| 9 | Candidate selected and re-verified against the source | **Done (research)** | Claude | [CANDIDATE_REASSESSMENT](CANDIDATE_REASSESSMENT.md), [SOURCE_VERIFICATION](SOURCE_VERIFICATION.md) |
| 10 | Engine-cast positive / negative / unknown fixtures, incl. uncertain-calendar case (step 1, §6 gate 4) | **Contract ready; tests not written** | Codex B | [scenarios.json](scenarios.json), [CODEX_B_HANDOFF](CODEX_B_HANDOFF.md) |
| 11 | UI and privacy regression for the released display (step 1) | **NOT STARTED** | Codex B | [CODEX_B_HANDOFF §4](CODEX_B_HANDOFF.md#4-ui-and-privacy-regression) |
| 12 | Genuine Sprint AB/AC rejections recorded when admissible (step 2) | Not applicable to this unit (its review approved). Other units: OPEN, admissibility depends on item 3 | Owner + GOV | Sprint AB report sha256 in [CANDIDATE_REASSESSMENT](CANDIDATE_REASSESSMENT.md) |
| 13 | Source-faithful revision under a new digest (step 3) | **Text proposed; not registered**. Would-be digest `8a5a0e82…` conditional on item 6 | Claude (text) → Codex B / GOV (registration) | [EDITORIAL_CANDIDATE](EDITORIAL_CANDIDATE.md#digest) |
| 14 | Fresh registered review in a separate session, `claude-opus-editorial` (step 4, §6 gate 2) | **REVIEW_PENDING** (blocked on items 3, 6, 13) | Separate reviewer session; Owner checks provenance | [REVIEW_PACKAGE](REVIEW_PACKAGE.md) |
| 15 | Approval-recording PR alone: `--write`, `--check`, `WARNING … is RELEASED`, artifact diff, exact-head hosted CI (step 5, §6 gates 1, 3) | NOT STARTED (needs items 1, 14) | Codex B / GOV; Owner merges | RELEASE_GOVERNANCE_V2 §6 |
| 16 | No internal vocabulary in public prose (§6 gate 5) | **Pass for the proposed text** (0 hits; current text has hits) | Claude; reviewer confirms | `validate.mjs` `INTERNAL_VOCABULARY` |
| 17 | Source-authentication and rights disclosure shown (§6 gate 6) | Pass: canonical disclosure sentence unchanged; both statuses `UNRESOLVED` | Claude; Owner alone may change status | [candidate.proposed.json](candidate.proposed.json) |
| 18 | Disjunctive and adverse qualifications kept (M2 "Do not") | Pass: Thất Sát **or** Phá Quân; adverse polarity; adverse tail disclosed; no full-palace claim | Claude; reviewer confirms | `validate.mjs` |
| 19 | Only this unit released; others stay withheld | Not started; the plan touches one record only | Codex B | — |
| 20 | Release regression (Rule G, raw ids, markup) on served text | Pass for the proposed text with `textRegressionReasons` | Claude; builder re-checks | [EDITORIAL_CANDIDATE §4](EDITORIAL_CANDIDATE.md#4-self-checks-not-a-review) |

## 3. Checks run for this packet

| Check | Result |
| --- | --- |
| `node docs/knowledge/research/v3-m2-first-release-candidate/validate.mjs` | 0 problems |
| `node --test docs/knowledge/research/v3-m2-first-release-candidate/validate.test.mjs` | 6/6 pass |
| `node backend/scripts/buildV3Release.mjs --check` | clean; all four records `WITHHELD` / `AI_NO_DECISION` |
| `node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy --dry-run` | as in [REVIEW_PACKAGE §1](REVIEW_PACKAGE.md#1-what-exists-today) |
| `RESEARCH_CI_BASE=e476b531f1c3e7e6075ad18852d805893b578efe node scripts/research/validate-research.mjs` | PASSED: base-anchored, 0 problems, 0 policy changes; this packet's validator and tests executed (`packetChecks: 2`) |
| `node scripts/research/freeze-research.mjs` then `--check` | 12 files appended to the frozen manifest; `--check` reports nothing to add and no changed entry |
| `node scripts/check-doc-links.mjs` | PASSED |

Hosted CI: not available (Actions disabled); nothing here is a hosted result.

## 4. Blockers in one line each

1. Owner provenance decision (OD-REL-PROV-01).
2. Owner correction-path decision for approved-but-flawed text (M1 task 4); without it the revised text has no governed digest.
3. Codex B: V3 gateway calendar-uncertainty gate (M4 task 5) and the engine-cast fixtures and UI/privacy regression (prerequisite PR).
4. Admin: re-enable GitHub Actions for hosted evidence.
