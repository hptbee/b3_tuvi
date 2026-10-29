# Tử Vi master roadmap

**Status:** canonical execution roadmap.

- **Rebaselined:** 2026-10-29 at `main` `26a849335ac2d038a6280c6c444f980f4c376a4d`.
- **Review corrections:** 2026-10-29 at `3f9f01a4` (see [cleanup report §6](../engineering/audits/DOCUMENTATION_CLEANUP_REPORT.md#6-independent-review-and-reconciliation)).
- Numerology is excluded.

**Where to find other things:**
- **Current state of each feature:** [CURRENT_STATUS.md](CURRENT_STATUS.md). This file says only what to do next.
- **Phase definitions and acceptance criteria (V3-P0…V3-P7):** [TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md). That file's owner decision OD-IR-01 (interpretation-first, with Claude as domain owner and Codex as engineering owner) is **unchanged**. This roadmap orders the work across those phases and adds the operational and governance milestones they depend on. Where the two seem to differ, the V3 phase dependencies win unless the owner records an exception.
- **Research method:** [ROADMAP_KNOWLEDGE_RESEARCH.md](ROADMAP_KNOWLEDGE_RESEARCH.md).
- **Evidence for this rebaseline:**
  - [ROADMAP_REBASELINE_AUDIT.md](../engineering/audits/ROADMAP_REBASELINE_AUDIT.md);
  - the [Claude feature audit](../engineering/audits/B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md);
  - the [owner-supplied audit comparison (V4)](../engineering/audits/B3_TUVI_AUDIT_COMPARISON_V4_2026-10-29.md).

**Not authority:** this roadmap is not an owner decision, an editorial approval, expert verification or release permission. Every release gate in [RELEASE_GOVERNANCE_V2](../tuvi/RELEASE_GOVERNANCE_V2.md) and every open owner decision stays in force.

## 1. Where the product stands

**The product is an accurate chart with an almost empty interpretive layer.**

| Layer | State |
| --- | --- |
| Calculation (calendar, chart, stars, time overlays) | Mature and well tested |
| Public interpretation | **1** general star record (`tu_vi`) |
| Withheld | 13 general major-star records, 12 supporting-star records, 161 contextual records, 4 V3 units |
| V3 interpretation engine | Exists, but its domain coverage is **Reference Chart 001 only**: 119 units touching 14 of the 168 star × palace cells |
| Synthesis | Evidence dossiers with `method: NONE` |

**Hosted CI is not running.** GitHub Actions is disabled for the repository. Details are in [CURRENT_STATUS §1](CURRENT_STATUS.md#1-headline-facts).

## 2. Priority classes

The classes are named **PRI-0…PRI-3** so they are not confused with the V3 phases (V3-P0…V3-P7).

| Class | Meaning |
| --- | --- |
| **PRI-0 blocker** | Without it, no claim about the product can be trusted |
| **PRI-1 essential** | Required for a reliable, source-grounded reading for real users |
| **PRI-2 improvement** | Broadens coverage and quality after PRI-1 |
| **PRI-3 optional** | Nice to have |

Correctness and governance integrity come before any feature expansion. Record counts are never a goal.

## 3. Milestones

**Lanes:**

| Lane | Who |
| --- | --- |
| **ENG** | Engineering. Codex is the engineering owner (OD-IR-01). Another session does ENG work only when the owner assigns it. |
| **DOM** | Claude domain research |
| **GOV** | Governance and audit |
| **OWN** | Product Owner |
| **ADMIN** | Repository administrator |

A milestone with several lanes can run them in parallel only where §4 shows no dependency.

### M0 — Evidence-producing CI (PRI-0, first)

- **Diagnosis (2026-10-29):** GitHub Actions is **disabled** for the repository. `GET /repos/hptbee/b3_tuvi/actions/permissions` returns `{"enabled": false}`, and there are 0 self-hosted runners.
  - This explains why no push run has existed since 2026-10-25, and why 22 `workflow_dispatch` runs sit queued.
  - It is not a defect in the repository's code. The repository is private, so hosted minutes and billing apply once Actions is re-enabled.
- **Tasks:**
  1. **ADMIN:** re-enable Actions (Settings → Actions → General → allow actions and reusable workflows). Check the account's Actions minutes and spending limit. Cancel the 22 stale queued dispatch runs.
  2. **ENG:** run the full pipeline on the current `main` head and record the run id.
  3. **ENG:** fix the Windows-only `check-star-ledger` failure **in the checker's reader**.
     - The checker passes raw bytes to `readV3Inputs` (`scripts/release/check-star-ledger.mjs:383`), while the builder LF-normalizes (`backend/scripts/buildV3Release.mjs` `readV3Text`). The committed bytes are already LF.
     - No `.gitattributes` change and no re-hashing.
  4. **ENG:** align `.github/scripts/ci-scope.mjs` `RUNTIME_KNOWLEDGE` with the files that `deploy/backend.Dockerfile:49-53` copies into the image, with a test that derives one from the other. Today some baked-in files can skip the image job.
- **Tests:** existing jobs only. No gate may be weakened or skipped. The CRLF fix needs a CRLF-injecting reader test plus a local Windows reproduction, because hosted `check-star-ledger` runs on Ubuntu only (`ci.yml:107-110`).
- **Done when:** a completed hosted PASS exists on the exact `main` head. Queued never counts as passed.

### M1 — Governance integrity (PRI-0)

- **Tasks:**
  1. **OWN + GOV: decide the provenance gap.**
     - The gap: `RELEASE_GOVERNANCE_V2.md:185` requires an API request id, but `aiReleasePolicy.js` accepts any non-blank text (the validator is shared by contextual and V3 policy). The one live release (`tu_vi-bac0934f590e.json`) states it has no request id. It also says the field was filled in by the lead after the review, and discloses reviewer contamination.
     - **"Enforce as written" would block every future Claude Code approval,** because sessions cannot obtain a request id. So M2 can proceed only if the rule is amended or an obtainable evidence type is defined.
     - **What happens to `tu_vi`:** reports are immutable and the ledger is append-only, so any withdrawal is a governed change that regenerates `star-release.v2.json`.
     - Never back-fill ids. Never revoke history silently.
     - **GOV prepares** the evidence pack and options brief.
  2. **ENG: per-record V3 superseded digests.** `scripts/release/check-star-ledger.mjs:386` binds them all to `V3_LIBRARY.starIds[0]`, and `applyV3Revisions` (`backend/src/knowledge/v3Release/v3Revisions.js:7`) returns a flat Set. Return a per-record map from the shared function, and update `buildV3Release.mjs` and the checker. Add regressions for a first item, a non-first item and two concurrent revisions. This blocks M2.
  3. **ENG: gateway fails closed on more than one match** (`backend/src/knowledge/v3Release/v3Runtime.js:30`, `matches[0]`). It is latent, because the four records are in distinct cells, but cheap hardening. Multi-result output needs a versioned contract.
  4. **OWN: correction path for approved-but-flawed text** that was never recorded (Thiên Tướng / Quan Lộc). Never invent a rejection.
- **Done when:** the written rule, report schema, validator and tests agree; the integrity regressions are green on hosted CI; nothing new is published.

### M2 — One governed V3 release (PRI-1)

- **Scope:** **one** star-in-palace unit, released per record under `b3-release-policy/3`.
  - This is not a claim that the V3-P2 layer gate (acceptance criteria 1 and 3) is met. If the owner reads V3-P6 ("publication never runs ahead of its layer") as layer-wide, M2 waits for M3.
- **Candidate:** Vũ Khúc / Thiên Di, only if its provenance meets M1.
- **Release happens automatically** once an approval is recorded and the builder runs (OD-REL-02), so the order matters:
  1. **Prerequisite PR (0 releases).** It must add:
     - engine-cast positive, negative and unknown fixtures for the unit;
     - a calendar-uncertainty gate in the V3 gateway, with an "uncertain date → not_evaluable" fixture (M4 task 5);
     - UI and privacy regression.
  2. **Genuine Sprint AB/AC rejections, recorded only when admissible.** "Admissible" means the profile was registered before the decision and the transcripts and hashes are reconciled.
  3. **A source-faithful revision under a new digest.**
  4. **A fresh review in a separate session**, using the registered `claude-opus-editorial` profile, or `claude-fable-escalation` only on documented escalation. No new reviewer profile. GPT reviewers stay `NOT_APPROVED`.
  5. **The approval-recording PR on its own.** It carries:
     - builder `--write` then `--check`;
     - the printed `WARNING … is RELEASED` line;
     - the artifact diff;
     - exact-head hosted CI.

     The owner checks the provenance before merge (`RELEASE_GOVERNANCE_V2.md:185`).
- **Do not:**
  - release all four units;
  - imply a full palace reading;
  - drop disjunctive or adverse qualifications;
  - publish text that contains internal vocabulary (MIXED, "hồ sơ", "đơn vị nguồn").
- **Human review is not a release gate** (OD-REL-01). Consider a second unit only after the first has been observed working.
- **Done when:** the reading appears only for matching server-cast charts with certain calendar dates; private source, AST and reviewer data are never exposed; every other unit stays withheld.

### M3 — Per-cell P2 coverage (PRI-1; critical path for user value)

- **Why:** P2 acceptance (1) and (3) are unmet (`TUVI_INTERPRETATION_ROADMAP_V3.md`).
  - The runtime is locked to 119 Ref001 units (`palaceDossiers.js:26`).
  - 39 of 119 units have positive and negative evidence only when the Ref001 baseline is counted. **None** has an engine-cast positive and negative witness.
  - 167/168 cells have *located passages* (`docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json`), but that is a text-location metric, not interpretation coverage.
- **Tasks:**
  1. **DOM + GOV:** a 168-cell coverage ledger that records, per cell and condition, `SOURCE_LOCATED / UNIT_AUTHORED / EXECUTABLE / DISPUTED / NO_SOURCE / UNRESOLVED / RELEASED`. No new meanings are written.
  2. **DOM:** author units **per cell**, not per chart, for one palace across all 14 stars. Mệnh first.
  3. **ENG:** remove the Ref001 hard-wiring from P2/P4 so any chart is evaluated against the per-cell corpus.
  4. **ENG + DOM:** add typed predicates only where located clauses require them: `solo_host`, `day_night_birth`, `brightness_any_palace`, `vo_chinh_dieu` (5 NEEDS_PREDICATE units today).
- **Tests:** unit tests per predicate with positive, negative and unknown cases; engine-cast witnesses for every new unit; the existing applicability regressions.
- **Done when:** every cell has a truthful state with an evidence pointer; every unit has engine-cast positive and negative witnesses; P2 runs on arbitrary charts. **168 tracked cells is not 168 readings.**

### M4 — Calendar and time correctness (PRI-1; parallel with M3, prerequisite to M2 and M7)

1. **ENG: public overlay disclosure.** Propagate calendar `BOUNDARY_UNCERTAIN` into the public `/analyze` Đại/Tiểu hạn overlay (`backend/src/time/timeEngine.js`), and disclose it on the chart.
   - The V3 temporal DTO already closes these (`timeContext.js:324-325`); the public overlay does not.
   - This is a **versioned API contract change** (`PUBLIC_API_CONTRACT_V1.md` §11.5).
   - Tests: contract and component tests for a flagged date and an unflagged date. Browser E2E only for the disclosure.
2. **ENG: T01 readiness on uncertain natal dates.** Close T01 readiness and evaluation on uncertain natal dates **inside the T01 readiness and evaluator path** (`interpretationV3/temporalClauseReadiness.js:19,28`).
   - Do not change the view-year public capability at `timeContext.js:338`; that would be a separate contract change.
   - Fixtures: 1967-07-20, 2031-05-01, 2054-05-20 and near-Tết dates.
3. **DOM: check the page image for annual Nguyệt Đức** (`backend/src/time/thienDuc.js:47`; transcription `月德星從子上起子`). It currently equals Thái Tuế, while natal Nguyệt Đức starts from Tị. Treat it as a hypothesis until checked; no silent formula change. **Done 2026-10-29:** the Ming print (内閣文庫 子060-0001, 卷三, frame 79) reads 子, so the code is faithful: `VERIFIED_CORRECT`. A 巳 start appears in one modern web text with an ambiguous year operand and is recorded as an unverified possible variant. No formula change; serving another school would need an owner decision. See `docs/knowledge/research/m4-annual-nguyet-duc-verification/VERIFICATION.json`.
4. **ENG: independent assertions** for the roughly 15 supporting stars that have no test (see [CURRENT_STATUS F-05](CURRENT_STATUS.md)).
5. **ENG: V3 gateway calendar-uncertainty gate.** Fail closed (`not_evaluable`) for boundary-uncertain birth dates. Nothing in `backend/src/knowledge/v3Release/` checks certainty today. This is required before M2.
- **Done when:** fixtures prove that every uncertain date is disclosed or closed, and the new star assertions come from an oracle that is not the engine's own tables.

### M5 — Formations and interactions (PRI-2)

- **Prerequisites:** owner decision D-2, and M3's per-cell unit layer.
- **Tasks:**
  - **Integrate the formation passages already located** (handoff H-02). `docs/knowledge/combination-research.json` still records 24 SOURCE_LOCATED. The later full-knowledge audit reports 33 more located, so reconcile the two counts first.
  - **Source-specify definitions and breaking conditions,** starting with the 14 AI_ACCEPTED formations. Breaking conditions are encoded for only 2 of 63 today.
  - **Build an interpretive interaction evaluator only together with independent witnesses.** The relation geometry already exists (`backend/src/interpretation/pipeline.js:133-138`); the V3 P3 projections are reference-only.
  - **Make Rule E cross-palace semantics explicit** (`applicability.js:317-318`).
- **Done when:** every targeted formation binds to a source, its exact geometry and its qualifiers; a mismatch cannot become APPLIES.

### M6 — Palace and whole-chart synthesis (PRI-2)

- **Prerequisites:**
  - owner decisions D-4 (method) and D-5 (VCD borrowing);
  - M3's generalized unit layer;
  - M5 (V3-P3), for any section that depends on interactions.
- **Tasks:**
  - A per-palace reading that traces sentence by sentence to units and discloses contradictions.
  - Units for Thân cư Mệnh, Chủ Mệnh and Chủ Thân.
  - Remove the latent `score: null` from the legacy public payload (`backend/src/interpretation/wholeChart.js:15`) in a versioned API change.
  - No fate scores.
- **Done when:** one palace's reading is fully traceable, unknowns stay unknown, and the dossiers stay `method: NONE` wherever sources are insufficient.

### M7 — Temporal T01 (PRI-2; separate track)

Follows the five conditions of [OD-P7-T01-SCOPE-01](OD_P7_T01_SCOPE_DECISION.md).

1. Independent domain and technical review of the proposed contract (`temporalCanonicalProposal.js`), then **owner adoption** (condition 1). Adoption is separate from the scope confirmation recorded in #257.
2. Verify the source, period, chart, revision, convention and context bindings, including M4 task 2's uncertainty guard (condition 2).
3. Integrate with the canonical evaluator and Rule E (condition 3), as a private evaluator that stays DENIED for publication.
4. Independent MATCH, NO_MATCH, missing/uncertain-operand and stale-profile regressions (condition 4).
5. Separate governed editorial review **plus explicit owner publication authorization** (condition 5). **T01 never auto-publishes.**

A public T01 reading also waits for the V3-P7 phase dependencies (P4/P5), unless the owner records an exception. No other D-7 scope (T02–T05) is activated by association.

### M8 — Production readiness (PRI-1 ops; PRI-3 UX extras)

- **Prerequisite:** OD-CHART (owner). Work before OD-CHART is design only.
- **PRI-1 tasks:**
  - **Real staging** with TLS, HSTS and an HTML CSP.
  - **Backend rate-limit budget.** It is a single global budget (`backend/src/app.js:28-31` hard-codes `trustProxy:false`), so one or two clients at nginx's per-IP cap can return 429 to everyone. The fix coordinates three changes:
    - `app.js`;
    - `deploy/compose.staging.yml:40` (`NUMEROLOGY_TRUST_PROXY: "0"`);
    - `deploy/nginx/nginx.conf:93`, which blanks the proxy token. It needs a shared secret or a trusted internal peer.
  - **Smoke and PII log-sentinel coverage** for `POST /api/contextual-interpretations`, `/api/released-interpretations/v3` and `/api/supporting-stars`.
  - **Move birth data** out of the `/la-so?…` query string.
  - **A deploy job and a rehearsed rollback.**
  - **Accessibility:** fix axe violations A11Y-1..3 and add an automated contrast check.
- **PRI-3 tasks:** PDF/image export, i18n, and a natural-language narrator built only from released, typed claims with sentence attribution.

### Standing research (PRI-2; parallel, no release authority)

- A second independent witness family: a print edition, for the Mệnh cells first.
- The rights posture (OD-01).
- Supporting-star palace knowledge.
- Brightness sources (D-1, D-6).
- The Tứ Hóa per-school table (D-3).
- Closing F-01 (Thiên Quý).
- Human or expert reviewer registration: `docs/knowledge/releases/authorized-reviewers.json` is empty. This is an owner action only and not a release gate.

## 4. Critical path and parallelism

```
ADMIN enable Actions ─► M0 hosted PASS ─► M1 (policy decision; digest map; gateway) ─► M2 one V3 release
                         │                                                             ▲
                         ├─► M4 (overlay, T01 guard, V3 gateway uncertainty gate) ─────┘
                         └─► M3 per-cell P2 ─► M5 formations (needs D-2) ─► M6 synthesis (needs D-4/D-5)
M7 T01 needs M4 task 2 + contract adoption; public T01 also needs P4/P5. M8 needs OD-CHART.
```

**Parallel now, because their file sets do not overlap:**
- the M1 owner decision and the GOV evidence brief;
- M1 task 3 (gateway);
- M3 task 1 (ledger; research only);
- M4 tasks 3–4.

**Must be serial:**
- **The CRLF fix (M0 task 3) before the superseded-digest mapping (M1 task 2).** Both touch `scripts/release/check-star-ledger.mjs`.
- **CI and smoke changes (M0 task 4, M8 smoke) after Actions is enabled and the first hosted run passes.** They share `.github/workflows/ci.yml` and the smoke scripts.
- **M1 before M2.**

## 5. Next PRs (recommended)

| # | Class | Lane | Change | Depends on | Done when |
|---|---|---|---|---|---|
| 1 | PRI-0 | ADMIN + ENG | Enable Actions; cancel stale queued runs; first full hosted run on `main` | admin | Hosted PASS on the exact `main` head |
| 2 | PRI-0 | ENG | Windows CRLF fix in the checker's reader | — | CRLF-reader regression test plus a local Windows reproduction |
| 3 | PRI-0 | GOV | Provenance evidence pack and owner options brief | — | Brief merged; records no decision |
| 4 | PRI-0 | OWN + GOV | Provenance decision; validator and rule alignment; `tu_vi` disposition | 3 | Rule = validator = tests |
| 5 | PRI-0 | ENG | Per-record V3 superseded-digest mapping | 2 | first / non-first / concurrent regressions |
| 6 | PRI-0 | ENG | Gateway fails closed on >1 match | — | Unit and HTTP tests for 0 / 1 / 2 matches |
| 7 | PRI-1 | OWN + GOV | Correction-path decision for approved-but-flawed text | 3 | Decision recorded; no invented rejection |
| 8 | PRI-1 | GOV | Record the genuine Sprint AB/AC rejections only, when admissible | 1, 5 | Ledger append-only; 0 releases |
| 9 | PRI-1 | DOM + GOV | 168-cell coverage ledger (research only) | — | Every cell has a status and a pointer |
| 10 | PRI-1 | ENG | Calendar-uncertainty gating: public overlay (versioned), T01 readiness, V3 gateway | — | Boundary fixtures pass; contract versioned |
| 11 | PRI-1 | ENG + DOM | M2 prerequisite PR: engine-cast fixtures and UI/privacy regression for the candidate (0 releases) | 6, 10 | Fixtures green; nothing released |
| 12 | PRI-1 | DOM + reviewer + GOV | M2 revision, fresh review, approval-recording PR | 1, 4, 5, 7, 8, 11 | M2 DoD |
| 13 | PRI-1 | ENG | Rate-limit identity and smoke for the new routes | OD-CHART, 1 | Sentinel covers birth-data routes |

## 6. Test strategy and release gates

- **Test order** (per [TEST_STRATEGY](../engineering/quality/TEST_STRATEGY.md)):
  1. backend unit tests;
  2. targeted integration and contract tests (gateway, ledger, API);
  3. browser E2E only for a specific browser risk, namely the released-reading display and the uncertainty disclosure.
- **Separate gates for every release:**
  1. hosted CI green on the exact PR head before merge, and on the merge commit after;
  2. a digest-bound registered review whose provenance meets the written policy;
  3. builder `--check` clean, with the `WARNING … is RELEASED` line and the artifact diff inspected;
  4. engine-cast positive, negative and unknown fixtures, including an uncertain-calendar case;
  5. no internal vocabulary in public prose;
  6. the source-authentication and rights disclosure shown.
- Passing tests never upgrade source verification or editorial status.

## 7. Owner and admin decisions required

| Decision | When needed |
| --- | --- |
| **ADMIN:** re-enable GitHub Actions; check minutes and the spending limit | M0, now |
| Provenance rule and `tu_vi` disposition | M1 |
| Correction path for approved-but-flawed text | M1 |
| OD-CHART | M8 |
| D-1 brightness, D-3 Tứ Hóa | Before grade- or Hóa-keyed releases |
| D-2 formations | M5 |
| D-4 / D-5 synthesis and VCD | M6 |
| D-8a / SCOPE-1 | When a unit depends on it |
| T01 contract adoption; T01 publication authorization | M7 |
| OD-01 rights | Before expanding text |

Already recorded and not reopened here: GPT reviewer governance `NOT_APPROVED` and T01 scope `SCOPE_APPROVED_CONTRACT_PENDING` ([OD_P7_T01_SCOPE_DECISION](OD_P7_T01_SCOPE_DECISION.md)).

## 8. Progress measures

There is **no overall completion percentage.** Each measure has its own denominator, listed in [CURRENT_STATUS §4](CURRENT_STATUS.md#4-measures-separate-denominators).

## 9. Maintenance

- Update this file only when a milestone, dependency or priority changes. Feature status changes go to [CURRENT_STATUS.md](CURRENT_STATUS.md).
- Re-baseline against `main`, merged PRs, hosted CI and the release artifacts; never against a draft PR.
- **Pinned runtime inputs:** documents hash-pinned as V3 sources must never be edited or moved by documentation cleanups. Two are pinned:
  - `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`, pinned by 8 V3 research packets.
  - `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md`, pinned FULL_FILE_BYTES and copied into the backend image.

  Before editing any doc, grep for its SHA-256. Any edit silently withholds every V3 release and fails the ledger check.
