# Tử Vi master roadmap

**Status:** canonical execution roadmap. **Rebaselined:** 2026-10-29 at `main` `26a849335ac2d038a6280c6c444f980f4c376a4d`. Numerology is excluded.

**Where to find other things:**
- **Current state of each feature:** [CURRENT_STATUS.md](CURRENT_STATUS.md). This file says only what to do next.
- **Phase definitions and acceptance criteria (V3-P0…V3-P7):** [TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md). That file's owner decision OD-IR-01 (interpretation-first) is **unchanged**. This roadmap orders the work across those phases and adds the operational and governance milestones they depend on.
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

**Hosted CI has not completed a run since 2026-10-25.** Details are in [CURRENT_STATUS §1](CURRENT_STATUS.md#1-headline-facts).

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

Lanes:
- **ENG:** engineering (Codex or a Claude engineering session).
- **DOM:** Claude domain research.
- **GOV:** governance and audit.
- **OWN:** Product Owner.

A milestone with several lanes can run them in parallel only where §4 shows no dependency.

### M0 — Evidence-producing CI (PRI-0, first)

- **Why:** 22 `workflow_dispatch` runs have been queued and never started. No hosted run has completed on `main` since 2026-10-25, and about 48 merges (#242–#260) have no hosted check. Append-only ledger, research-freeze, coverage-floor, image-smoke and log-sentinel gates exist in `.github/workflows/ci.yml`, but nothing has run them since 2026-10-25.
- **Tasks (ENG plus a repo admin):**
  1. Capture the queued run ids and the repository Actions settings.
  2. Find the root cause: billing, quota, runner, policy or workflow.
  3. Cancel stale dispatches.
  4. Run the full pipeline on the current `main`.
  5. Separately, reproduce the Windows-only `check-star-ledger` failure, which is CRLF on the hash-pinned `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md`. Fix it without re-hashing or rewriting frozen or historical bytes.
- **Tests:** existing jobs only. No gate may be weakened or skipped.
- **Done when:** a completed hosted PASS exists on the exact `main` head, or an owner-approved NO-GO documents reproducible alternative checks. Queued never counts as passed.

### M1 — Governance integrity (PRI-0)

- **Tasks:**
  1. **OWN + GOV:** decide the provenance gap. `RELEASE_GOVERNANCE_V2.md:185` requires an API request id; `aiReleasePolicy.js` accepts any non-blank text; the one live release (`tu_vi-bac0934f590e.json`) states it has no request id.
     - The choice: amend under a versioned policy (for example, accept host-attested transcript or request evidence), or enforce it and decide what happens to `tu_vi`.
     - Never back-fill ids, never revoke history silently.
  2. **ENG:** `scripts/release/check-star-ledger.mjs:386` binds all V3 superseded digests to `V3_LIBRARY.starIds[0]`. Make it per-record, with regressions for a first item, a non-first item and two concurrent revisions.
  3. **ENG:** `backend/src/knowledge/v3Release/v3Runtime.js:30` serves only `matches[0]`. Fail closed when more than one record is released for the same selection. Multi-result output needs a versioned contract.
  4. **OWN:** decide the correction path for approved-but-flawed, unrecorded content (Thiên Tướng / Quan Lộc). Never invent a rejection.
- **Done when:** the written rule, report schema, validator and tests agree; the integrity regressions are green on hosted CI; nothing new is published.

### M2 — One governed V3 release (PRI-1)

- **Scope:** **one** star-in-palace unit through the full policy/3 path:
  1. genuine rejections recorded;
  2. source-faithful revision under a new digest;
  3. fresh independent registered review;
  4. builder `--check`;
  5. engine-cast positive, negative and unknown fixtures;
  6. UI and privacy regression.
- **Candidate:** Vũ Khúc / Thiên Di, but only if its provenance meets M1.
- **Do not:** release all four units; imply a full palace reading; drop disjunctive or adverse qualifications; publish text that contains internal vocabulary (MIXED, "hồ sơ", "đơn vị nguồn").
- **Lanes:** DOM editor, plus a reviewer from a different session and profile, plus ENG. Consider a second unit only after the first has been observed working.
- **Done when:** the reading appears only for matching server-cast charts; private source, AST and reviewer data are never exposed; every other unit stays withheld.

### M3 — Per-cell P2 coverage (PRI-1; critical path for user value)

- **Why:** P2 acceptance (1) and (3) are unmet (`TUVI_INTERPRETATION_ROADMAP_V3.md`).
  - The runtime is locked to 119 Ref001 units (`palaceDossiers.js:26`).
  - Only 39 of 119 units have both a positive and a negative witness.
  - 167/168 cells have *located passages* (`docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json`), but that is a text-location metric, not interpretation coverage.
- **Tasks:**
  1. **DOM + GOV:** a 168-cell coverage ledger that records, per cell and condition, `SOURCE_LOCATED / UNIT_AUTHORED / EXECUTABLE / DISPUTED / NO_SOURCE / UNRESOLVED / RELEASED`. No new meanings are written.
  2. **DOM:** author units **per cell**, not per chart, for one palace across all 14 stars. Mệnh first.
  3. **ENG:** remove the Ref001 hard-wiring from P2/P4 so any chart is evaluated against the per-cell corpus.
  4. **ENG + DOM:** add typed predicates only where located clauses require them: `solo_host`, `day_night_birth`, `brightness_any_palace`, `vo_chinh_dieu` (5 NEEDS_PREDICATE units today).
- **Tests:** unit tests per predicate with positive, negative and unknown cases; engine-cast witnesses for every new unit; the existing applicability regressions.
- **Done when:** every cell has a truthful state with an evidence pointer; every unit has engine-cast positive and negative witnesses; P2 runs on arbitrary charts. **168 tracked cells is not 168 readings.**

### M4 — Calendar and time correctness (PRI-1; parallel with M2/M3)

- **Tasks:**
  1. **ENG:** propagate calendar `BOUNDARY_UNCERTAIN` into the public Đại hạn and Tiểu hạn overlay, and disclose it on the chart. Today only the sibling `calendar` block reports it (`PUBLIC_API_CONTRACT_V1.md:289`).
  2. **ENG:** close T01 readiness on uncertain natal dates. `backend/src/time/timeContext.js:338` closes only on CONFLICTING. Use fixtures 1967-07-20, 2031-05-01, 2054-05-20 and near-Tết dates.
  3. **DOM:** check the page image for annual Nguyệt Đức (`backend/src/time/thienDuc.js:47`; transcription `月德星從子上起子`). It currently equals Thái Tuế, while natal Nguyệt Đức starts from Tị. Treat it as a hypothesis until checked; no silent formula change.
  4. **ENG:** add independent assertions for the roughly 15 supporting stars that have no test (Hồng Loan, Cô/Quả, Ân Quang, Tam Thai/Bát Tọa and others; see [CURRENT_STATUS](CURRENT_STATUS.md)).
- **Done when:** fixtures prove that every uncertain date is disclosed or closed, and the new star assertions come from an oracle that is not the engine's own tables.

### M5 — Formations and interactions (PRI-2)

- **Prerequisite:** owner decision D-2.
- **Tasks:**
  - Integrate the 33 formation passages already located (handoff H-02).
  - Source-specify definitions and breaking conditions, starting with the 14 AI_ACCEPTED formations. Breaking conditions are encoded for only 2 of 63 today.
  - Build a real interaction evaluator (giáp, xung chiếu, hội) only together with independent witnesses. The P3 projections are reference-only today.
  - Make Rule E cross-palace semantics explicit (`applicability.js:317-318`).
- **Done when:** every targeted formation binds to a source, its exact geometry and its qualifiers; a mismatch cannot become APPLIES.

### M6 — Palace and whole-chart synthesis (PRI-2)

- **Prerequisites:** owner decisions D-4 (method) and D-5 (VCD borrowing), and M3's generalized unit layer.
- **Tasks:**
  - A per-palace reading that traces sentence by sentence to units and discloses contradictions.
  - Units for Thân cư Mệnh, Chủ Mệnh and Chủ Thân.
  - Remove the latent `score: null` from the legacy public payload (`backend/src/interpretation/wholeChart.js:15`) in a versioned API change.
  - No fate scores.
- **Done when:** one palace's reading is fully traceable, unknowns stay unknown, and the dossiers stay `method: NONE` wherever sources are insufficient.

### M7 — Temporal T01 (PRI-2; separate track)

- **Sequence:**
  1. Independent domain and technical review of the proposed contract (`temporalCanonicalProposal.js`).
  2. Owner adoption of the contract. This is separate from the scope confirmation recorded in #257.
  3. A private T01 evaluator, still DENIED for publication, with M4's uncertainty guard.
  4. Independent MATCH, NO_MATCH and stale-profile tests.
  5. Only then a per-digest publication review.
- **Out of scope:** no other D-7 scope (T02–T05) is activated by association.

### M8 — Production readiness (PRI-1 ops; PRI-3 UX extras)

- **Prerequisite:** OD-CHART.
- **PRI-1 tasks:**
  - Real staging with TLS, HSTS and an HTML CSP.
  - A trusted-proxy rate-limit identity. Today every user shares one budget behind nginx (`backend/src/app.js:28-31`).
  - Smoke and PII log-sentinel coverage for `POST /api/contextual-interpretations`, `/api/released-interpretations/v3` and `/api/supporting-stars`.
  - Move birth data out of the `/la-so?…` query string.
  - A deploy job and a rehearsed rollback.
  - Fix axe violations A11Y-1..3 and add an automated contrast check.
- **PRI-3 tasks:** PDF/image export, i18n, and a natural-language narrator built only from released, typed claims with sentence attribution.

### Standing research (PRI-2; parallel, no release authority)

- A second independent witness family: a print edition, for the Mệnh cells first.
- The rights posture (OD-01).
- Supporting-star palace knowledge.
- Brightness sources (D-1, D-6).
- The Tứ Hóa per-school table (D-3).
- Closing F-01 (Thiên Quý).
- Human or expert reviewer registration: `docs/knowledge/releases/authorized-reviewers.json` is empty.

## 4. Critical path and parallelism

```
M0 CI ──► M1 governance ──► M2 one V3 release
   │                         ▲
   ├──► M4 calendar/time ────┘ (fixtures shared)
   └──► M3 per-cell P2 ──► M6 synthesis (needs D-4/D-5)
                     └──► M5 formations (needs D-2)
M7 T01 needs M4 guard + contract adoption; M8 needs OD-CHART.
```

**Parallel after M0 starts:**
- the M1 owner decision;
- M3 task 1 (ledger; research only);
- M4 tasks 3–4;
- M8 smoke and limiter;
- docs maintenance.

**Must be serial:** M1 → M2. Two writers must never share a file set (see `AGENTS.md`).

## 5. Next PRs (recommended; none opened by this rebaseline)

| # | Class | Lane | Change | Depends on | Done when |
|---|---|---|---|---|---|
| 1 | PRI-0 | ENG + admin | Restore hosted CI; diagnose the queue | — | Hosted PASS on the exact `main` head |
| 2 | PRI-0 | ENG | Windows CRLF ledger-check fix; no rewriting of frozen bytes | — | `check-star-ledger` passes on Linux and Windows |
| 3 | PRI-0 | OWN + GOV | Provenance policy decision and validator alignment; `tu_vi` disposition | evidence pack | Rule = validator = tests |
| 4 | PRI-0 | ENG | Per-record V3 superseded-digest mapping | — | first / non-first / concurrent regressions |
| 5 | PRI-0 | ENG | Gateway fails closed on >1 match | — | HTTP tests for 0 / 1 / 2 matches |
| 6 | PRI-1 | GOV | Record the two genuine Sprint AB rejections only | 1, 3 | Ledger append-only; 0 releases |
| 7 | PRI-1 | DOM + ENG | 168-cell coverage ledger (research only) | — | Every cell has a status and a pointer |
| 8 | PRI-1 | ENG | Calendar-uncertainty gating (overlay plus T01) | — | Boundary fixtures pass |
| 9 | PRI-1 | DOM + reviewer + ENG | First governed V3 release (one unit) | 1–6 | M2 DoD |
| 10 | PRI-1 | ENG | Limiter identity and smoke for the new routes | OD-CHART threat model | Sentinel covers birth-data routes |

## 6. Test strategy and release gates

- **Test order** (per [TEST_STRATEGY](../engineering/quality/TEST_STRATEGY.md)):
  1. backend unit tests;
  2. targeted integration and contract tests (gateway, ledger, API);
  3. browser E2E only for a specific browser risk, namely the released-reading display and the uncertainty disclosure.
- **Separate gates for every release:**
  1. hosted CI green on the merge commit, including the append-only check;
  2. a digest-bound registered review whose provenance meets the written policy;
  3. builder `--check` clean;
  4. engine-cast positive, negative and unknown fixtures;
  5. no internal vocabulary in public prose;
  6. the source-authentication and rights disclosure shown.
- Passing tests never upgrade source verification or editorial status.

## 7. Owner decisions required

| Decision | When needed |
| --- | --- |
| Provenance rule and `tu_vi` disposition | M1 |
| Correction path for approved-but-flawed text | M1 |
| OD-CHART | M8 |
| D-1 brightness, D-3 Tứ Hóa | Before grade- or Hóa-keyed releases |
| D-2 formations | M5 |
| D-4 / D-5 synthesis and VCD | M6 |
| D-8a / SCOPE-1 | When a unit depends on it |
| T01 contract adoption | M7 |
| OD-01 rights | Before expanding text |

Already recorded and not reopened here: GPT reviewer governance `NOT_APPROVED` and T01 scope `SCOPE_APPROVED_CONTRACT_PENDING` ([OD_P7_T01_SCOPE_DECISION](OD_P7_T01_SCOPE_DECISION.md)).

## 8. Progress measures

There is **no overall completion percentage.** Each measure has its own denominator, listed in [CURRENT_STATUS §4](CURRENT_STATUS.md#4-measures-separate-denominators).

## 9. Maintenance

Update this file only when a milestone, dependency or priority changes. Feature status changes go to [CURRENT_STATUS.md](CURRENT_STATUS.md). Re-baseline against `main`, merged PRs, hosted CI and the release artifacts; never against a draft PR.
