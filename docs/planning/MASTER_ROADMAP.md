# Tử Vi master roadmap

**Status:** canonical product execution roadmap. **Product-first rebaseline:** 2026-11-01, based on `main` `6b286d24017a20eb80329173845ef3ab52e706d4` (#341).
**Owner direction:** Deliver source-grounded **V3 readings that users can actually see on real charts**, then expand coverage. Do not optimize PR counts, evidence documents, internal adapters or governance ceremonies as substitutes for product delivery.

- **M0 and M1:** DEFERRED; never prerequisites for active M2/M3 work. No Owner keys, signed commits, OA-0/OA-1, or hosted Actions requirements. The original engineering/governance history remains in [CURRENT_STATUS](CURRENT_STATUS.md) and [status rebaseline audit](../engineering/audits/STATUS_REBASELINE_2026-11.md); deferred does not mean passed.
- **Interpretation phase requirements:** [TUVI_INTERPRETATION_ROADMAP_V3](TUVI_INTERPRETATION_ROADMAP_V3.md) remains the hash-pinned source for P0–P7 definitions/acceptance; do **not** edit or re-hash it just to change execution priority. This plan controls the active delivery order, not classical/source facts or release authorization.
- **Other sources of truth:** [current evidence/status](CURRENT_STATUS.md), [release governance](../tuvi/RELEASE_GOVERNANCE_V2.md), [editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md), [M3 domain runtime](../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md), [test strategy](../engineering/quality/TEST_STRATEGY.md).
- A merged PR, PASS test, authored unit, engine-cast match, accepted domain decision and public `RELEASED` reading are distinct states. Never promote one to another without evidence.

## 1. Where the product stands

**Integrated baseline:** `77d177701838a17403b82dc969936e7708c8481b` (2026-11-01), after #342–#345. The first narrow V3 release is present; next expand genuinely released Mệnh coverage. Historical private-unit measurements below retain their stated cohorts.

| Product metric | Verified starting point | Important interpretation |
| --- | ---: | --- |
| General main-star knowledge released | 1/14 (`tu_vi`) | Different from V3 star-in-palace reading |
| Contextual and supporting readings released | 0/161 contextual; 0/12 supporting | Not user-visible contextual coverage |
| V3 candidates released | **1/4** | Vũ Khúc / Thiên Di; other three WITHHELD |
| Cells with counted authored interpretation units | **26/168** | #343 version 2 snapshot: 26 authored-or-better, 1 source-limited, 141 no-unit; release snapshot predates #345 |
| M3 registered / compiled private units | 313 / 303 | Focused on 14 Mệnh stars; compilation is not applicability or publication |
| M3 verified in actual gate-closed tests | 17/303 compiled (3 partial) | Simulated adoption is not actual verification |
| Source passages located | 167/168 | Passage location is not authored/released coverage |
| Domain decisions adopted | 0 (D-8, D-8a, D-1/D-6, D-3) | #341 made no-signing adoption technically possible, **not** adopted |
| M5/M6 and Unified V2 | private/unwired | No public synthesis delivery |

These are separate denominators and evidence snapshots, not an additive project-completion percentage. Any future report must state the exact SHA and measurement cohort. Historical #341 QA covered 282 registered backend files across documented local runs; **it was not one clean canonical run**. Current integrated QA is recorded in [CURRENT_STATUS](CURRENT_STATUS.md).

## 2. Priority classes

| Priority | Outcome, not architecture |
| --- | --- |
| **P0 — V3 vertical slice** | A user with an eligible real chart selects a star and sees one genuinely `RELEASED`, source-grounded contextual reading; nonmatching/uncertain charts are safely handled |
| **P1 — Mệnh 14 stars** | Source-reviewed, executable and incrementally releasable star-in-Mệnh coverage on arbitrary server-cast charts |
| **P2 — 11 remaining palaces** | Reuse the same P2 engine and authored per-cell rules; extend actual user-visible coverage |
| **P3 — Synthesis and temporal** | Integrate relevant M5/M6/M7 functionality after corresponding P2 evidence, no premature new adapters |
| **DEFERRED — M0/M1** | Historical tasks retained, never used to block these deliveries |

**Do not** start more broad architecture, generic evidence pipelines, M6/Unified V3, new governance waves, full-repository reviews or docs-only sprints unless a specific failing acceptance test proves they are necessary to ship the next reading. Engineering work must close an actual scoped blocker.

## 3. Milestones

| Milestone | Active state | Near-term expected product output |
| --- | --- | --- |
| M0 | **DEFERRED** | None |
| M1 | **DEFERRED** | None |
| **M2** | First release merged (#345), **1/4** V3 released | Preserve the governed Vũ Khúc / Thiên Di API/UI flow |
| **M3** | **P1**; private Mệnh waves exist | 14 major stars at Mệnh, then 11 other palaces, each with truthful applicability and release state |
| M4 | DONE (engineering scope) | Reuse existing calendar-certainty guard |
| M5 | LATER | Formations only when backed by released source-bound P2 results |
| M6 | LATER | Palace/whole-chart synthesis after relevant star coverage |
| M7 | LATER | Time-dependent interpretation after applicable prerequisites |
| M8 | SCOPED | Production/privacy/UX fixes needed by the actual vertical slice; broad deployment roadmap later |

### M0 — Evidence-producing CI (PRI-0, first)

**DEFERRED — historical heading preserved for existing links.** Hosted GitHub Actions, quota, workflow wiring and other M0 work are not requirements for this active roadmap. Report local checks honestly; do not claim hosted PASS.

### M1 — Governance integrity (PRI-0)

**DEFERRED — historical heading preserved for existing links.** No Owner keys/signatures, OA-0/OA-1 or M1 attestation revision adoption. Preserve actual source, editorial, digest, explicit decision and release-gate checks that apply directly to a reading; do not invent owner decisions.

### M2 — One governed V3 release (PRI-1)

**First vertical slice: `P2:vu_khuc:thien_di:2` — Vũ Khúc / Thiên Di.** The existing source clause is qualified by **Thất Sát OR Phá Quân** as a co-host and has an adverse meaning. Preserve the disjunction, polarity and every actual source condition. This is one *unit*, never a complete Thiên Di reading.

**Work backwards from the observable user journey:**
1. **Chart and UI contract:** use a real server-cast eligible chart and a nonmatching/uncertain fixture. Trace chart → V3 matcher → release state → API DTO → star selection UI. Identify the smallest actual code gap. UI must show only `RELEASED` content for the **function palace**, not an unrelated general-star fallback. No private packet, AST, reviewer transcript, internal scores or birth information in URLs.
2. **Content/review gap:** check the current candidate digest, source evidence, rights/source-authentication disclosure, prior rejection history and published policy. Make the minimal source-faithful Vietnamese editorial revision if necessary, register a *new digest*, and obtain a genuine fresh review from the existing registered editorial profile. Never fabricate request IDs, reviewers, rejections or approval evidence. Previous approval cannot be reused for changed bytes.
3. **Release boundary:** obtain the exact scoped authorization and apply the existing release ledger/builder only when its requirements are legitimately met. A builder can publish as soon as an approval is recorded, so verify diffs and other candidates **before** recording. Do not bypass a failing release validator; implement a narrow, reviewed compatibility fix only for a demonstrated mismatch with the current Owner instruction. M0/M1 ceremonies are not prerequisites; *real* editorial and privacy release checks remain.
4. **Product acceptance:** for a matching server-cast chart with certain calendar, selecting Vũ Khúc in Thiên Di visibly displays this released reading and its necessary conditions/cautions; nonmatching charts show no false match; uncertain dates return `not_evaluable`; the 3 other V3 candidates remain WITHHELD; UI/API leak tests pass. Capture the actual UI/API result at exact SHA and release artifact status.

**Sequencing question:** V3-P6 is incremental per layer. If the narrower one-unit publication conflicts with an unambiguous current P2 layer-wide constraint, surface that **one** concrete Owner ruling instead of silently bypassing the condition, and continue preparing the fully tested withheld vertical slice. Do not turn this into an M1 governance program.

**DoD:** one *actual*, visible, correctly scoped V3 contextual reading, confirmed by API/component and engine-cast fixtures, with genuine `RELEASED` artifact; if authorization is missing, explicitly report the singular release blocker and `0/4` — a private preview does not count.

### M3 — Per-cell P2 coverage (PRI-1; critical path for user value)

**Stage 1 — Mệnh (14 major stars):** reuse the 313 authored/303 compiled private units, classify disputed or non-executable items, and resolve only domain choices required by the next independently verified reading (D-8/D-8a first when relevant; D-1/D-6 brightness and D-3 Tứ Hóa only if a selected unit needs them). #341 provides unsigned, pinned decision-record runtime; its canonical adoption pins are still empty. An AI recommendation/proposed JSON never auto-adopts.

**Stage 2 — arbitrary-chart P2/P4:** #344 merged private cross-registry cell evaluation on arbitrary prepared charts. The public executor still compiles only its four candidate scopes from the Ref001 packet; it is not restricted to the Ref001 birth input. Waves remain private. Track missing witnesses without pretending all 303 units are verified. Re-run actual witness metrics after genuinely accepted domain decisions; simulation counts remain separate.

**Stage 3 — remaining 11 palaces:** regenerate the 168-cell evidence ledger and author/review/release by priority of user-visible gaps, not by batch PR count. Each cell tracks `SOURCE_LOCATED / UNIT_AUTHORED / EXECUTABLE / VERIFIED / RELEASED / DISPUTED / UNRESOLVED`. The target is eventually all 168 cells covered truthfully, **not** 168 fabricated releases. Retain explicit uncertainty and school/profile attribution.

**DoD per delivered cohort:** matching and nonmatching real charts work on the supported pathway; released units are user-visible, while unreviewed/contested units are withheld or labelled per the existing policy. Report **star/Mệnh coverage, cell coverage, applicable-chart coverage and published reading coverage separately**.

### M4 — Calendar and time correctness (PRI-1; parallel with M3, prerequisite to M2 and M7)

Engineering scope complete. Reuse `b3.time-overlay/2` and `COMPUTED` gating. Preserve disclosure of supported dates, historical calendar uncertainty and unplaced/ambiguous supporting stars; address a residual only if it affects the selected product slice.

### M5 — Formations and interactions (PRI-2)

Existing private `formationsV3`/P3 adapter and source-bound witnesses remain available. Defer expansion until P2 content used by the formation is executable and reviewed. Preserve exact formation conditions and disagreements; do not silently upgrade structural applicability into interpretive prose.

### M6 — Palace and whole-chart synthesis (PRI-2)

Existing M6 evidence and Unified Evidence V2 are reusable private foundations. **No Unified V3 / new private adapter sprint now.** Start with a genuinely released, cited group of P2 readings; then integrate palace synthesis and whole chart without arithmetic net-polarity scores.

### M7 — Temporal T01 (PRI-2; separate track)

Keep readiness and research separately. Public time interpretations wait for the relevant source-bound P2/P4/P5 evidence and temporal contract; not an M0/M1 ceremony.

### M8 — Production readiness (PRI-1 ops; PRI-3 UX extras)

Fix concrete UI privacy/API defects exposed by the first released vertical slice. Full staging, proxy identity, birth-data URL removal, rollback and broader usability checks become mandatory before a production deployment, **not** before local research/implementation. Do not present local tests as production readiness.

### Standing research (PRI-2; parallel, no release authority)

F5 completeness and the missing **Thất Sát × Tài Bạch** passage are separate scoped research threads. Advance them when their evidence matters for the next selected cell; they do not freeze unrelated product work. Source authentication and rights questions remain disclosed, never claimed resolved by test coverage.

## 4. Active critical path and parallelism (2026-11-01)

```text
P0 — first V3 user-visible vertical slice
  selected real chart → source-bound candidate/editorial revision
  → registered review + exact digest release gate
  → server matcher/API/UI/privacy checks → one released unit visible
                   |
                   v
P1 — 14 Mệnh major stars → per-cell arbitrary-chart runtime
  → D-8/D-8a decisions only where required → real-chart verification
  → incrementally released units → 11 other palaces
                   |
                   v
P2/P3 — formations → palace & whole-chart synthesis → temporal
```

Parallel work: Claude domain/editorial research on the first candidate and Mệnh; Codex engineering trace/UI-contract checks and narrow release regressions. Serialize only when the exact same release ledger/pin is being changed. Scope each PR to one deliverable or closely related fix.

**The first V3 visible reading is not blocked by unrelated M3-wide domain adoption if its own source, matcher and release conditions are independently valid.** Never invent an exception to a real source or release rule. M0/M1 remain DEFERRED.

## 5. Active next PRs (Owner priority 2026-11-01)

| Order | Deliverable | Suggested lead | Stop condition / acceptance |
| --- | --- | --- | --- |
| 1 | **First V3 user journey (Vũ Khúc / Thiên Di)**: identify smallest source/review/runtime/UI gap; revise only necessary content, build safe integration and release-evidence handoff | Claude (domain/editorial), Codex (engineering) | Actual eligible/noneligible/uncertain chart behavior demonstrated; release status truthful |
| 2 | **First legitimate V3 release**: fresh registered review + exact digest ledger/builder + final UI verification | Claude review, Codex verify | `1/4` released when permitted; other 3 withheld. If blocked, one actionable reason, not a new governance wave |
| 3 | **Mệnh delivery batch**: first relevant D-8/D-8a scoped adoption, 496-chart re-evaluation and 168-cell ledger update | Claude domain, Codex engineering | Genuine accepted decision if needed; actual verified/released counts increase; simulation separately labelled |
| 4 | **Mệnh arbitrary-chart integration** and progressively 14-star coverage | Codex engineering, Claude authoring | No Ref001 hard-wire; each delivered cohort has source, witnesses and UI result |
| 5 | **11 other palaces** in small cohorts | Claude + Codex | Measurable cell/released applicable coverage, not raw PR count |
| Later | M5/M6/M7/M8 on real product demand | Scoped owners | Released input evidence and relevant integration checks exist |

**No new roadmap/rebaseline/architecture-only sprint** unless needed to fix a concrete blocker in the above acceptance list. Do not generate more private V3/M6 layers solely because the next UI release is blocked by editorial evidence. Prefer updating this file and the relevant code/test directly.

## 6. Test strategy and release gates

Use [TEST_STRATEGY](../engineering/quality/TEST_STRATEGY.md): unit → focused integration/HTTP + component → final integrated backend/release suite. Browser E2E only for a demonstrated browser-only issue. Avoid expensive full-suite repetition for doc-only edits. For a release candidate include engine-cast positive/negative/UNKNOWN, calendar uncertainty, privacy, released/nonreleased identity, source/digest and ledger checks, and actual UI behavior evidence.

**Exact claim discipline:** `tests PASS` ≠ `editorially reviewed` ≠ `authorized` ≠ `RELEASED`. The existing `b3-release-policy/3` and release checker remain executable constraints until changed through a separate narrow reviewed implementation decision. Never edit a ledger to bypass the validator. No hosted CI/signing/OA-0/OA-1/M1 attestation prerequisite. If a release remains blocked by a legitimate source/editorial/rights requirement, report that specific reason, not an overall V3-ready claim.

## 7. Owner decisions currently relevant

Ask only for a concrete decision *needed by the next user-visible unit*: the layer-sequencing interpretation if it actually conflicts, a specific D-8/D-8a statement set if required, a disputed brightness/Tứ Hóa meaning if the chosen unit relies on it, or a scoped publish/rights decision. Prepare one concise evidence-backed recommendation; never create or sign an answer on the Owner's behalf. An AI recommendation is not adoption.

Historical M0/M1 choices, signed commits, Owner keys, hosted Actions and attestation revision 3.1 are not current priorities.

## 8. Progress measures

**Report after every delivered cohort with evidence at exact SHA** (avoid one invented overall percent):

| Metric | Starting point | Target / reporting convention |
| --- | --- | --- |
| Visible released V3 contextual readings | **1/4 candidates** | Preserve exact released artifact + matching UI; expand source-reviewed coverage |
| Mệnh major-star coverage | 14 stars with private wave units; public V3 Mệnh coverage not established | Report # stars with ≥1 released applicable Mệnh reading **out of 14** |
| Authored major-star × palace cells | **26/168** (version 2 snapshot) | Grow by counted source-authored units; source-limited cells are separate |
| Compiled / verified M3 wave units | 303/313 compiled; 17/303 verified closed | Report verified under real accepted domain decisions; do not blend simulations |
| Chart-level useful reading rate | No representative release harness | Test an explicitly defined supported chart sample; share eligible charts with ≥1 released contextual reading |
| Production readiness | Not ready | Independent of development and public V3 release count |

The first KPI is a **working reading visible to a real user**, not 100% tests/coverage, 168 metadata rows, document count, model token usage or merged PRs.

## 9. Maintenance

- Check current `main` and `CURRENT_STATUS` before starting; older dated technical reports do not override this execution priority.
- Deliver the smallest tested end-to-end outcome each sprint, preferably one or two focused PRs. Report the user-visible change, source/release scope, test evidence, exact SHA, and a single next blocker if applicable.
- Stop speculative framework growth, duplicate review ceremonies, new private adapter versions, broad doc sweeps and repeated full backend runs with no behavior change.
- Keep historical research, immutable release artifacts and the hash-pinned interpretation-phase roadmap unchanged except through their own existing rules.
