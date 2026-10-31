# Tử Vi master roadmap

**Status:** canonical execution roadmap.

> **Owner workflow update (2026-11-01):** Mandatory Owner signing, SSH keys, fingerprints, allowed-signers, and OA-1 evidence have been removed by explicit Owner instruction. The OA-0/OA-1 prerequisites shown in dated milestone descriptions below are **superseded** by [AGENTS.md](../../AGENTS.md#owner-decisions--simplified-workflow-effective-2026-11-01). Governance still requires explicit decision records, exact pins, trusted-base checks and independent tests. Existing signature-dependent runtime code must be migrated fail-closed; this note does not activate domain decisions or change publication status. See the historical SHA baseline below.



- **Rebaselined:** 2026-10-31 at `main` `351d146acf614fba0ffb4a1d1d5e8e48bbd330b0` (after #334). Evidence: [STATUS_REBASELINE_2026-11](../engineering/audits/STATUS_REBASELINE_2026-11.md).
- **Previous baseline:** 2026-10-29 at `26a84933`, with review corrections at `3f9f01a4` ([cleanup report §6](../engineering/audits/DOCUMENTATION_CLEANUP_REPORT.md#6-independent-review-and-reconciliation)). The milestone task text below is kept from that baseline. The state table in §3 and each milestone's **State** line are what is current.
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

**The product is an accurate chart with an almost empty public interpretive layer.** Behind it sits a large private, unwired evidence stack whose authority is closed.

| Layer | State |
| --- | --- |
| Calculation (calendar, chart, stars, time overlays) | Mature and well tested. Calendar-uncertainty guards are in place (M4). |
| Public interpretation | **1** general star record (`tu_vi`) |
| Withheld | 13 general major-star records, 12 supporting-star records, 161 contextual records, 4 V3 units |
| Public V3 interpretation engine | **Reference Chart 001 only**: 119 units touching 14 of the 168 star × palace cells |
| Private M3 Mệnh registries | 313 units (303 compiled) with 1,437 engine-cast witnesses. Positive authority is closed; no route uses them. |
| Private M5 and M6 stacks | `formationsV3`, the P3 adapter, M6 evidence `/1` and `/2`, unified evidence `/1` and `/2`. All unwired, `method: NONE`, `WITHHELD`. |
| Owner decisions adopted since 2026-10-29 | R-1 (research CI EOL) only; owner identity is unverifiable until OA-0/OA-1. **0** domain decisions. Earlier standing decisions (OD-IR-01, OD-REL, OD-P2, T01 scope) are unchanged. |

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

**Milestone state at `351d146a` (2026-10-31).** Evidence per row is in [STATUS_REBASELINE_2026-11 §4](../engineering/audits/STATUS_REBASELINE_2026-11.md#4-milestones-m0m8).

| Milestone | State | Done | Remaining gate |
| --- | --- | --- | --- |
| M0 | `PARTIAL` | Tasks 3 (CRLF reader) and 4 (image scope from Docker `COPY`) | ADMIN enables Actions; hosted PASS on the exact head |
| M1 | `PARTIAL` | Tasks 2 (per-record digests) and 3 (gateway fails closed). OA-1 tooling and the inert attestation enforcer are built. | Owner adopts OA-0, OA-1, the provenance rule or revision 3.1, the correction path and the `tu_vi` disposition. ENG wires E-2. |
| M2 | `BLOCKED` | Prerequisite PR (engine-cast fixtures, calendar gate, privacy) | M1 decisions; a recorded rejection; a fresh review; the V3-P6 sequencing ruling; hosted CI |
| M3 | `PARTIAL` (private) | Ledger (task 1). Mệnh units for all 14 stars (task 2, Mệnh only). Per-cell corpus indexing (task 3, partly; the public path is still Ref001). Gated predicate substitutes (task 4, partly). | Domain-decision adoption; trusted base; wire the per-cell corpus; ledger regeneration; the other 11 palaces |
| M4 | `DONE` (engineering) | Tasks 1–5 | Residual: unplaced Thiên Vu, Thiên Nguyệt, Âm Sát; owner confirmation of OD-CALC-LH-01 |
| M5 | `PARTIAL` (private) | `formationsV3` engine; unwired P3 adapter; real-chart witnesses | D-2 adoption; FD-03 and FD-05 positives; explicit cross-palace Rule E |
| M6 | `PARTIAL` (private) | M6 evidence `/1` and `/2`; unified evidence `/1` and `/2`; inert D-4/D-5 modules | D-4 and D-5 adoption; Thân cư / Chủ Mệnh units; versioned `score` removal |
| M7 | `PARTIAL` | Contract readiness and verification; natal guard; private Tết helper | Owner contract adoption; Rule E (`BLOCKED_BY_M3_M5`) |
| M8 | `PARTIAL` | Smoke and sentinel coverage for the 3 routes (local only) | OD-CHART; staging; proxy identity; deploy and rollback; birth data out of the URL; axe and contrast |

### M0 — Evidence-producing CI (PRI-0, first)

- **State (2026-10-31):** tasks 3 and 4 are done (#265/#266, #304). Actions is still `enabled:false`; 23 dispatch runs are queued; the last completed run was 2026-10-25. Tasks 1 and 2 remain.

- **Diagnosis (2026-10-29):** GitHub Actions is **disabled** for the repository. `GET /repos/hptbee/b3_tuvi/actions/permissions` returns `{"enabled": false}`, and there are 0 self-hosted runners.
  - This explains why no push run has existed since 2026-10-25, and why `workflow_dispatch` runs sit queued (22 then; 23 on 2026-10-31).
  - It is not a defect in the repository's code. The repository is private, so hosted minutes and billing apply once Actions is re-enabled.
- **Tasks:**
  1. **ADMIN:** re-enable Actions (Settings → Actions → General → allow actions and reusable workflows). Check the account's Actions minutes and spending limit. Cancel the stale queued dispatch runs (23 on 2026-10-31).
  2. **ENG:** run the full pipeline on the current `main` head and record the run id.
  3. **(Done: #265/#266.)** **ENG:** fix the Windows-only `check-star-ledger` failure **in the checker's reader**.
     - At 2026-10-29, the checker passed raw bytes to `readV3Inputs` (`scripts/release/check-star-ledger.mjs:383`), while the builder LF-normalizes (`backend/scripts/buildV3Release.mjs` `readV3Text`). The committed bytes are already LF.
     - No `.gitattributes` change and no re-hashing.
  4. **(Done: #304, which derives image scope from Docker `COPY`.)** **ENG:** align `.github/scripts/ci-scope.mjs` `RUNTIME_KNOWLEDGE` with the files that `deploy/backend.Dockerfile:49-53` copies into the image, with a test that derives one from the other. Today some baked-in files can skip the image job.
- **Tests:** existing jobs only. No gate may be weakened or skipped. The CRLF fix needs a CRLF-injecting reader test plus a local Windows reproduction, because hosted `check-star-ledger` runs on Ubuntu only (`ci.yml:107-110`).
- **Done when:** a completed hosted PASS exists on the exact `main` head. Queued never counts as passed.

### M1 — Governance integrity (PRI-0)

- **State (2026-10-31):**
  - Tasks 2 (#265/#267) and 3 (#264/#269) are done.
  - Task 1 has gone through options, closure, attestation, a revision 3.1 package and final recommendations (`OD_M1_FINAL_DECISIONS.md`, `RECOMMENDED_PENDING_OWNER_ADOPTION`). Nothing is adopted, and the policy is still `b3-release-policy/3`.
  - The final recommendations add OA-0 (separate agent credentials) and OA-1 (owner-signed decisions) as preconditions for any adoption. Today agents act through the owner's credentials (`OD_M1_FINAL_DECISIONS.md:29,41`). Per the rebaseline brief (not otherwise recorded in the repository), the owner's signing key also sits in the agents' Windows account.
  - OA-1 verifier tooling is built (`scripts/trust/`). E-2 (validators run base code) is not wired into CI.
  - Task 4 is open.
- **Tasks:**
  1. **OWN + GOV: decide the provenance gap.**
     - The gap: `RELEASE_GOVERNANCE_V2.md:185` requires an API request id, but `aiReleasePolicy.js` accepts any non-blank text (the validator is shared by contextual and V3 policy). The one live release (`tu_vi-bac0934f590e.json`) states it has no request id. It also says the field was filled in by the lead after the review, and discloses reviewer contamination.
     - **"Enforce as written" would block every future Claude Code approval,** because sessions cannot obtain a request id. So M2 can proceed only if the rule is amended or an obtainable evidence type is defined.
     - **What happens to `tu_vi`:** reports are immutable and the ledger is append-only, so any withdrawal is a governed change that regenerates `star-release.v2.json`.
     - Never back-fill ids. Never revoke history silently.
     - **GOV prepares** the evidence pack and options brief.
  2. **(Done: #265/#267.)** **ENG: per-record V3 superseded digests.** At 2026-10-29, `scripts/release/check-star-ledger.mjs:386` bound them all to `V3_LIBRARY.starIds[0]`, and `applyV3Revisions` (`backend/src/knowledge/v3Release/v3Revisions.js:7`) returns a flat Set. Return a per-record map from the shared function, and update `buildV3Release.mjs` and the checker. Add regressions for a first item, a non-first item and two concurrent revisions. This blocks M2.
  3. **(Done: #264/#269; now `v3Runtime.js:50`.)** **ENG: gateway fails closed on more than one match** (2026-10-29: `v3Runtime.js:30`, `matches[0]`). It is latent, because the four records are in distinct cells, but cheap hardening. Multi-result output needs a versioned contract.
  4. **OWN: correction path for approved-but-flawed text** that was never recorded (Thiên Tướng / Quan Lộc). Never invent a rejection.
- **Done when:** the written rule, report schema, validator and tests agree; the integrity regressions are green on hosted CI; nothing new is published.

### M2 — One governed V3 release (PRI-1)

- **State (2026-10-31):** step 1, the prerequisite PR, is done (#272, #274; readiness `PREREQUISITES_INCOMPLETE` in `docs/engineering/M2_VU_KHUC_RELEASE_READINESS.md:9`). Steps 2–5 are blocked on M1. 0 releases.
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

- **State (2026-10-31):**
  - Task 1 is done: ledger #268, disputes #276. It is frozen before the waves.
  - Task 2 is done for Mệnh: Wave 1 (#278, #280, #298) and Wave 2 (#293, #297, #307, #309) give 313 units and 303 compiled, all private.
  - Task 3 is partly done (#273, #286): the corpus is indexed per cell, but the public and P4 path still seeds Ref001.
  - Task 4: no named predicate is enabled. Gated substitutes and domain decision contracts exist (#313, #322, #325, #329); they are AI-recommended and not adopted.
  - Engine-cast witnesses: 1,437. Gate-closed verified units: 17 of 303.
- **Why:** P2 acceptance (1) and (3) are unmet (`TUVI_INTERPRETATION_ROADMAP_V3.md`).
  - At 2026-10-29, the runtime was locked to 119 Ref001 units (`palaceDossiers.js:26`).
  - At 2026-10-29, 39 of 119 units had positive and negative evidence only when the Ref001 baseline was counted, and **none** had an engine-cast positive and negative witness. For the current wave figures, see the State line.
  - 167/168 cells have *located passages* (`docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json`), but that is a text-location metric, not interpretation coverage.
- **Tasks:**
  1. **DOM + GOV:** a 168-cell coverage ledger that records, per cell and condition, `SOURCE_LOCATED / UNIT_AUTHORED / EXECUTABLE / DISPUTED / NO_SOURCE / UNRESOLVED / RELEASED`. No new meanings are written.
  2. **DOM:** author units **per cell**, not per chart, for one palace across all 14 stars. Mệnh first.
  3. **ENG:** remove the Ref001 hard-wiring from P2/P4 so any chart is evaluated against the per-cell corpus.
  4. **ENG + DOM:** add typed predicates only where located clauses require them: `solo_host`, `day_night_birth`, `brightness_any_palace`, `vo_chinh_dieu` (5 Ref001 NEEDS_PREDICATE units at 2026-10-29; the waves add 9 + 16).
- **Tests:** unit tests per predicate with positive, negative and unknown cases; engine-cast witnesses for every new unit; the existing applicability regressions.
- **Done when:** every cell has a truthful state with an evidence pointer; every unit has engine-cast positive and negative witnesses; P2 runs on arbitrary charts. **168 tracked cells is not 168 readings.**

### M4 — Calendar and time correctness (PRI-1; parallel with M3, prerequisite to M2 and M7)

**State (2026-10-31): engineering tasks done.**
- Tasks 1, 2 and 5 landed in #270: overlay `b3.time-overlay/2`, T01 natal guard, V3 gateway `COMPUTED` gate.
- Task 3 landed in #279.
- Task 4 landed in #282: 17 stars against a source oracle.
- Lưu Hà default (#281) is AI-recorded.

1. **ENG: public overlay disclosure.** Propagate calendar `BOUNDARY_UNCERTAIN` into the public `/analyze` Đại/Tiểu hạn overlay (`backend/src/time/timeEngine.js`), and disclose it on the chart.
   - The V3 temporal DTO already closes these (`timeContext.js:324-325`); the public overlay does not.
   - This is a **versioned API contract change** (`PUBLIC_API_CONTRACT_V1.md` §11.5).
   - Tests: contract and component tests for a flagged date and an unflagged date. Browser E2E only for the disclosure.
2. **ENG: T01 readiness on uncertain natal dates.** Close T01 readiness and evaluation on uncertain natal dates **inside the T01 readiness and evaluator path** (`interpretationV3/temporalClauseReadiness.js:19,28`).
   - Do not change the view-year public capability at `timeContext.js:338`; that would be a separate contract change.
   - Fixtures: 1967-07-20, 2031-05-01, 2054-05-20 and near-Tết dates.
3. **DOM: check the page image for annual Nguyệt Đức** (`backend/src/time/thienDuc.js:47`; transcription `月德星從子上起子`). It currently equals Thái Tuế, while natal Nguyệt Đức starts from Tị. Treat it as a hypothesis until checked; no silent formula change. **Done 2026-10-29:** the Ming print (内閣文庫 子060-0001, 卷三, frame 79) reads 子, so the code is faithful: `VERIFIED_CORRECT`. A 巳 start appears in one modern web text with an ambiguous year operand and is recorded as an unverified possible variant. No formula change; serving another school would need an owner decision. See `docs/knowledge/research/m4-annual-nguyet-duc-verification/VERIFICATION.json`.
4. **(Done: #282, 17 stars.)** **ENG: independent assertions** for the roughly 15 supporting stars that have no test (see [CURRENT_STATUS F-05](CURRENT_STATUS.md)).
5. **ENG: V3 gateway calendar-uncertainty gate.** Fail closed (`not_evaluable`) for boundary-uncertain birth dates. **(Done: #270, `v3Runtime.js:43`.)** This is required before M2.
- **Done when:** fixtures prove that every uncertain date is disclosed or closed, and the new star assertions come from an oracle that is not the engine's own tables.

### M5 — Formations and interactions (PRI-2)

- **State (2026-10-31):**
  - Private and unwired: `formationsV3` with 7 definitions (#308); the P3 evidence adapter (#310, #311, #314); real-chart witnesses (#315); cross-wave Rule E (#318).
  - The D-2 contract is recommended, not adopted (#320).
  - Legacy P3 still forces UNRESOLVED.
- **Prerequisites:** owner decision D-2, and M3's per-cell unit layer.
- **Tasks:**
  - **Integrate the formation passages already located** (handoff H-02). `docs/knowledge/combination-research.json` still records 24 SOURCE_LOCATED. The later full-knowledge audit reports 33 more located, so reconcile the two counts first.
  - **Source-specify definitions and breaking conditions,** starting with the 14 AI_ACCEPTED formations. Breaking conditions are encoded for only 2 of 63 today.
  - **Build an interpretive interaction evaluator only together with independent witnesses.** The relation geometry already exists (`backend/src/interpretation/pipeline.js:133-138`); the V3 P3 projections are reference-only.
  - **Make Rule E cross-palace semantics explicit** (`applicability.js:317-318`).
- **Done when:** every targeted formation binds to a source, its exact geometry and its qualifiers; a mismatch cannot become APPLIES.

### M6 — Palace and whole-chart synthesis (PRI-2)

- **State (2026-10-31):**
  - Private evidence only: M6 `/1` (#316), successor `/2` (#323), unified `/1` (#324) and `/2` (#330), and inert D-2/D-4/D-5 modules (#329). All are `method: NONE`, `WITHHELD` and unwired.
  - D-4 and D-5 are recommended, not adopted (#320).
  - `score: null` remains.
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

**State (2026-10-31):**
- Readiness work: #283, #287, #289 and the private helpers in #288.
- Independent contract verification: #299 (step 1's technical review, partly).
- The contract is `PROPOSED_NOT_ADOPTED`, and execution is `DENIED`.
- Step 2's natal guard is done (M4).

1. Independent domain and technical review of the proposed contract (`temporalCanonicalProposal.js`), then **owner adoption** (condition 1). Adoption is separate from the scope confirmation recorded in #257.
2. Verify the source, period, chart, revision, convention and context bindings, including M4 task 2's uncertainty guard (condition 2).
3. Integrate with the canonical evaluator and Rule E (condition 3), as a private evaluator that stays DENIED for publication.
4. Independent MATCH, NO_MATCH, missing/uncertain-operand and stale-profile regressions (condition 4).
5. Separate governed editorial review **plus explicit owner publication authorization** (condition 5). **T01 never auto-publishes.**

A public T01 reading also waits for the V3-P7 phase dependencies (P4/P5), unless the owner records an exception. No other D-7 scope (T02–T05) is activated by association.

### M8 — Production readiness (PRI-1 ops; PRI-3 UX extras)

- **State (2026-10-31):**
  - Smoke and log-sentinel coverage for the three routes is done in #309: `deploy/smoke.mjs` and `httpSecuritySmoke.integration.test.mjs`. It is local only, because hosted CI is off.
  - Performance optimisation is in #328.
  - Everything else below is open. OD-CHART is `OWNER_DECISION_PENDING`.
- **Prerequisite:** OD-CHART (owner). Work before OD-CHART is design only.
- **PRI-1 tasks:**
  - **Real staging** with TLS, HSTS and an HTML CSP.
  - **Backend rate-limit budget.** It is a single global budget (`backend/src/app.js:28-31` hard-codes `trustProxy:false`), so one or two clients at nginx's per-IP cap can return 429 to everyone. The fix coordinates three changes:
    - `app.js`;
    - `deploy/compose.staging.yml:40` (`NUMEROLOGY_TRUST_PROXY: "0"`);
    - `deploy/nginx/nginx.conf:93`, which blanks the proxy token. It needs a shared secret or a trusted internal peer.
  - **(Done locally: #309; hosted run pending.)** **Smoke and PII log-sentinel coverage** for `POST /api/contextual-interpretations`, `/api/released-interpretations/v3` and `/api/supporting-stars`.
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
ADMIN enable Actions ─► M0 hosted PASS ─┐
OWN OA-0 + OA-1 (credential separation, owner-signed decisions) ─► ENG E-2 trusted base ─┐
                                         │                                              ├─► M1 policy adoption ─► M2 one V3 release
                                         │                                              └─► domain adoption (D-8, D-1/D-6, D-3, D-8a) ─► M3 wired per-cell P2
M4 engineering: done ────────────────────┘                                                  ─► M5 (needs D-2) ─► M6 (needs D-4/D-5)
M7 T01 needs contract adoption (under OA-1) + Rule E (M3/M5); public T01 also needs P4/P5. M8 needs OD-CHART.
```

OA-0 and OA-1 now come before every adoption. Without them, nothing on GitHub separates an owner action from an agent action ([OD_M1_FINAL_DECISIONS](OD_M1_FINAL_DECISIONS.md) §7). Domain activation packages are prepared separately in [DOMAIN_ACTIVATION_PACKAGES_2026-11](DOMAIN_ACTIVATION_PACKAGES_2026-11.md) (#338; recommendations, not adopted).

**Parallel now, because their file sets do not overlap:**
- the owner and admin actions (Actions, OA-0, OA-1);
- ENG E-2 (`run-at-base.mjs` wiring) once Actions is on;
- DOM regeneration of the 168-cell ledger to include the Mệnh waves (research only);
- M8 design work that does not need OD-CHART.

**Must be serial:**
- **CI changes (E-2 wiring) after Actions is enabled and the first hosted run passes.** They share `.github/workflows/ci.yml`.
- **OA-0/OA-1 before any adoption record,** including M1 revision 3.1 and the domain decisions.
- **M1 before M2.**

## 5. Next PRs (recommended)

Done since 2026-10-29 (the previous rows 2, 3, 5, 6, 9, 10 and 11, plus the M8 smoke part of row 13): #265/#266 CRLF, #263/#271/#320 provenance and closure briefs, #265/#267 digest map, #264/#269 gateway, #268/#276 ledger, #270 calendar gating, #272/#274 M2 prerequisites, #309 smoke.

| # | Class | Lane | Change | Depends on | Done when |
|---|---|---|---|---|---|
| 1 | PRI-0 | ADMIN + ENG | Enable Actions; cancel the 23 stale queued runs; first full hosted run on `main` | admin | Hosted PASS on the exact `main` head |
| 2 | PRI-0 | OWN | OA-0: separate agent account; remove owner credentials and the owner signing key from the agent host | — | `gh auth status` on the agent host is not `hptbee`; the owner key is off-host or hardware-backed |
| 3 | PRI-0 | OWN | OA-1: register the owner-held signing key and pin it out of band | 2 | `verify-owner-range.mjs` returns `VERIFIED_LOCALLY` on a test commit |
| 4 | PRI-0 | ENG | E-2: wire `scripts/trust/run-at-base.mjs` into CI so validators run base code | 1 | Hosted run shows base-code validation; T1 is closed |
| 5 | PRI-0 | OWN + GOV | M1 adoption: provenance rule or revision 3.1; correction path; `tu_vi` disposition | 2, 3, 4 | Signed adoption commit; rule = validator = tests |
| 6 | PRI-1 | OWN + DOM | Domain-decision adoption (D-8, D-1/D-6, D-3, D-8a) from the activation packages | 2, 3, 4 | Adoption record pinned in `authority.js`; metrics re-run |
| 7 | PRI-1 | GOV | Record the genuine Sprint AB/AC rejections only, when admissible | 1, 5 | Ledger append-only; 0 releases |
| 8 | PRI-1 | DOM + reviewer + GOV | M2 revision, fresh review, approval-recording PR | 1, 5, 7 | M2 DoD |
| 9 | PRI-1 | DOM | Regenerate the 168-cell ledger to include the Mệnh waves | — | UNIT_AUTHORED reflects the 313 wave units |
| 10 | PRI-1 | ENG | Wire the per-cell corpus into the P2/P4 public path (still withheld) | 6 | P2 runs on arbitrary charts with adopted authority only |
| 11 | PRI-1 | ENG | Full local backend and research runs on the current `main` head (none after #328–#334) | — | Exact-head evidence recorded |
| 12 | PRI-1 | ENG | Rate-limit identity behind nginx; birth data out of the query string | OD-CHART, 1 | Per-client budget test; no birth data in URLs |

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
| **OA-0** credential separation; **OA-1** owner-signed decisions | Before any further adoption, now |
| Provenance rule (or revision 3.1) and `tu_vi` disposition | M1 |
| Correction path for approved-but-flawed text | M1 |
| OD-CHART | M8 |
| D-1 brightness, D-3 Tứ Hóa | Before grade- or Hóa-keyed releases |
| D-2 formations | M5 |
| D-4 / D-5 synthesis and VCD | M6 |
| D-8a / SCOPE-1 | When a unit depends on it |
| T01 contract adoption; T01 publication authorization | M7 |
| OD-01 rights | Before expanding text |

Already recorded and not reopened here:
- GPT reviewer governance `NOT_APPROVED` and T01 scope `SCOPE_APPROVED_CONTRACT_PENDING` ([OD_P7_T01_SCOPE_DECISION](OD_P7_T01_SCOPE_DECISION.md));
- OD-RESEARCH-FREEZE-EOL-01 R-1, applied in owner-signed `783bd7a6` (#334), subject to the OA-0 caveat in [CURRENT_STATUS §1](CURRENT_STATUS.md#owner-decisions-and-authority).

## 8. Progress measures

There is **no overall completion percentage.** Each measure has its own denominator, listed in [CURRENT_STATUS §4](CURRENT_STATUS.md#4-measures-separate-denominators).

## 9. Maintenance

- Update this file only when a milestone, dependency or priority changes. Feature status changes go to [CURRENT_STATUS.md](CURRENT_STATUS.md).
- Re-baseline against `main`, merged PRs, hosted CI and the release artifacts; never against a draft PR.
- **Pinned runtime inputs:** documents hash-pinned as V3 sources must never be edited or moved by documentation cleanups. Two are pinned:
  - `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`, pinned by 8 files in 6 V3 research packets.
  - `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md`, pinned FULL_FILE_BYTES and copied into the backend image.

  Before editing any doc, grep for its SHA-256. Any edit silently withholds every V3 release and fails the ledger check.
