# Tử Vi active roadmap

**Status:** active. This is the single current source of truth for **Tử Vi status, open work, dependencies and release gates**. Numerology is tracked in [ROADMAP_NUMEROLOGY_A_TO_Z.md](ROADMAP_NUMEROLOGY_A_TO_Z.md) and is **excluded** from every Tử Vi figure here.

**Rules for every status in this file.**
- A status changes only on evidence: a merged PR on `main`, tests registered in CI, or a recorded approval artifact.
- Research counts are not product-completion percentages.
- AI review is not human or expert verification.

**Priority — unchanged.** The owner-adopted research-first priority (2026-10-17, see [ROADMAP_KNOWLEDGE_RESEARCH.md](ROADMAP_KNOWLEDGE_RESEARCH.md)) still holds. This roadmap **does not reprioritise**.
- The engineering backlog (§7), including the chart-only release track, is a ready list that starts only on an explicit owner request.
- Starting chart-only deployment needs a recorded owner decision (**OD-CHART**). There is none yet.

## 1. Verified baseline

| Item | Value |
| --- | --- |
| `main` | `c918916` (merge of PR #116; includes #114–#120). Reconciled 2026-10-20. The earlier baseline was `a3e34e2` (#113). |
| Hosted CI on `main` | Runs #498 (`10afdd0`) and #499 (`c918916`): **failure** in backend `test:ci`. #118 and #120 were each green alone; together the PC-008 tests (#118) hit the meanings routes that #120 closes. Fix: #121 (test-only). The last green run on `main` was #497 (`c6b6796`). |
| Backend tests | Every `backend/test` file is registered in `backend/scripts/runTests.mjs`; `npm run test:ci` enforces a coverage floor |
| Evidence | Merge commits and file history on `main`; current code; `.github/workflows/ci.yml` |

## 2. Ownership and document precedence

| Document | Role | Precedence |
| --- | --- | --- |
| **This file** | Current Tử Vi status, capability matrix, open work, dependencies and release gates | Wins on **current status** |
| [ROADMAP_KNOWLEDGE_RESEARCH.md](ROADMAP_KNOWLEDGE_RESEARCH.md) | Research-first priority (owner, 2026-10-17), research method and the detailed KR-01..08 research backlog | Wins on **research priority and method**. §8 here is a short view of open decisions that links to it, not a second backlog. |
| [AUTODEV_MASTER_PLAN_V2.md](AUTODEV_MASTER_PLAN_V2.md) | Product vision, task contracts, historical sprint records | Task acceptance criteria. Status lines are historical snapshots. |
| [ROADMAP_SPRINT_9_14.md](ROADMAP_SPRINT_9_14.md) | Sprint 9–14 plan and history | Scope definitions for S13/S14 |
| [KNOWLEDGE_INTEGRATION_STATUS.md](../engineering/KNOWLEDGE_INTEGRATION_STATUS.md) | Projection measurements at a stated base | Measurements at its own base only |
| Research packets (`docs/knowledge/research/*`) | Frozen evidence and AI research decisions | Evidence; never a product approval |

**Ownership.** A PR that changes a status updates this file in the same PR. Owner decisions are recorded only by the owner.

## 3. Capability matrix (current code, not labels)

| Layer | Implemented | Public exposure | Internal only | Gate / blocker |
| --- | --- | --- | --- | --- |
| **Chart calculation** | `calculateTuVi` (`backend/src/engine/tuviRules.mjs`): lunar conversion for 1200–2199, the `vn-tam-hop-default` school, placements, brightness and Tứ Hóa | `POST /api/charts/generate`: stateless, no auth, open CORS. Shared process-local limit of 120 requests per 60 s per socket address on all non-numerology `/api` routes (#120). This is not a distributed limit; production still needs a trusted ingress limit ([PUBLIC_API_SECURITY.md](../engineering/PUBLIC_API_SECURITY.md)). | Editorial recommendation module (data only) | No expert-verified golden charts. Only 2 of 9 `DEFAULT_SCHOOL` keys are wired. Calendar conventions are engine conventions. |
| **Formation matching** | 63 formulas in `formulaV1.mjs` (29 ACTIVE, 24 VARIANT, 8 DISABLED, 2 INTERNAL_ONLY) | `/api/combinations`: structural match only, `interpretationReleased: false`, catalog prose withheld | — | A structural match is not interpretive approval. The combo_15 grade rule is not a transcription of its classical line (pinned; SP-02). It is labelled in `formulaV1.mjs` as `B3_EDITORIAL_CONVENTION` from the 108s source (A1, targeted-closure-v1 R3); served behaviour is unchanged. |
| **Internal interpretation** | Pipeline and eligibility; **14 source-bound internal claims** across 9 palaces; whole-chart; Sprint 3B conditional foundation (#104); SP-01 marker fix (#113) | `/api/interpretations/analyze` and `/ask`: `prose: null`, `publicInterpretationReleased: false`. Since #120, an allowlist DTO (`publicAnalysis.js`) serialises them: no claim ids, applicability rows, source locators or claim-dependent availability. Structural placements and formation identities remain public. | Claims' wording, conditional module, slices, narrator, editorial module | All 14 claims have `releasePermission: withheld` (`docs/knowledge/interpretation-claims.json`, `evaluateClaimRelease`) |
| **Research source verification** | Projection: 187 records, 168 cells; research CI; frozen packets | None | All | Source Review 0/19. Every record has `sourceReview: not_executed`. |
| **Public interpretation** | None released | **None.** Since #120 every `/api/meanings/*` route (V1 and V2) returns 403 `INTERPRETATION_WITHHELD`. The lookup router stays unmounted, for compatibility tests only. The chart meaning dialog (`TuViChart.jsx`) still calls it; handling that UI is Codex's. | — | Record grants: `RECORD_GRANTS` (`backend/src/knowledge/projection/releasePolicy.js`) is empty. Claim grants: 0 of 14. |
| **Fortune** | Placement-only `timeOverlay` (top level `interpretation: null`; `publicFortune: false` set per capability in `modernMajor.js`, `modernMinor.js` and `thienDuc.js`). Modern Đại hạn/Tiểu hạn only with an explicit profile and age. Time Context foundation (#105). | Inside analyze, placement only | `timeContext` (no route) | The classical Đại hạn/Tiểu hạn formulas are blocked (no age step in the source). Lưu niên, Lưu tinh and Tứ Hóa hạn are blocked. |
| **AI narration** | `narrator.js` always returns `text: null`; tested with a mock provider only | None | All | S13 not started; no provider, key or SDK |
| **Production release** | CI matrix | `/api/health`. `/api/test-direct` was removed in all environments (#120). | — | No deploy job, Dockerfile or staging on `main` (E-03). Request logs are constant route templates (E-05 review pending). Rate limiting is process-local only (#120). |

## 3a. Domain progress (2026-10-21; no single completion percentage)

**Latest sprint report:** [Star Knowledge V2](progress/2026-10-23_STAR_KNOWLEDGE_V2.md) (PR #173: successor packet `star-library-v2`, per-star human release gates bound to content digests, `GET /api/stars`; every star withheld). Previous: [Calendar V4 + classical Đại hạn V1](progress/2026-10-23_CALENDAR_V4_DAIHAN.md) (PR #164: owner decisions OD-CAL-01..05; 1960–2199 range; default convention `b3-vietnamese-utc7/v1`; 4 decided changed spans before 1968 plus one flagged 2054 span; internal opt-in classical Đại hạn). Previous: [Calendar V3](progress/2026-10-22_CALENDAR_V3.md) (merged in #162), [Domain expansion & time V2](progress/2026-10-22_DOMAIN_TIME_V2.md) (merged in #159).

Each domain is assessed separately on evidence. Draft PRs are not on `main` until merged.

| Domain | Status | Evidence and open items |
| --- | --- | --- |
| Chart calculation | Engineering sound for 1800–2199 | Audit: 23 of 33 areas MATCH their rule, with independent rule-derived tests. L1/L2 are fixed with byte-identical in-range output (#128). **Open (owner):** the pre-1800 lunar tables are corrupt, and pre-1582 dates are read as Julian by the converter but Gregorian by the input gate. The supported range is OD-CHART sub-decision 3. **V3 (Draft PR #162):** the converter matches the official Qing calendar 1813–1912 (1,234/1,236 month starts); the 1925 Tết (01-25) contradicts HKO, ytliu0 and DE441 (01-24), and the Vietnamese date is unlocated; 438 malformed pre-1800 dates are now refused. |
| Formation matching | Structural matching in place; one grade open | 63 formulas, including combo_15 labelled A1 (#117). E-11 still needs R-B3. |
| Internal interpretation | 14 claims, 647/1152 cohort charts (56.16%), unchanged; an internal semantic engine v1 is in Draft PR #148, gated and inactive | Four structural operators were added to the conditional contract (#129); eligibility is unchanged. The quality audit (#133) finds over-match on 11/14 claims, 0 declared contradictions, and claim #1 certainty wording. |
| Candidates beyond the 14 claims | Draft PR #159: 6 internal entries, all disabled; hypothetical +20 charts in Tài Bạch | Conditional on board ratification of each record and of CO-1; DE-P2-06 and DE-P2-09 ABSTAIN. |
| Missing palaces | 0 claims; **no safe candidate** | 69 of 70 Juan2 opening clauses are blocked by the harm/fertility/health policy. L845 needs a policy change (#131). |
| Knowledge / source validation | Source Review 0/19; the claims are unscored | c7/c9 prep (#126); readiness checklist (#133). Human gates are unchanged. |
| Public interpretation | Not released | No grants; rights holders UNKNOWN. |
| Time-based analysis | Modern Đại hạn/Tiểu hạn placements; opt-in derived tuổi mụ (#130); internal Thái Tuế pointer (#156). Draft PR #159 adds it to the internal time context with evidence statuses, and adds an independent calendar oracle. | 5 capabilities are blocked by evidence (classical periods, Lưu niên, Lưu tinh, Nguyệt hạn) and 3 by owner decision (`docs/engineering/TIME_ANALYSIS_STATUS.md`, #132). Pre-1968 calendar meridian (H-MER) and 1800–1899 acceptance need an owner decision; a public pointer needs a policy change (E-A9-04). **V4 (PR #164):** classical Đại hạn (`quanshu-classical-major-v1`) internal and opt-in; the first palace and direction are classical text, the start age is implied by the Ming example charts (needs a human check). Next per OD-CAL-05: classical Tiểu hạn, then Lưu niên. |
| AI narration | Not started (gated) | `narrator.js` returns `text: null`. |
| Release readiness | See [CHART_ONLY_RELEASE_READINESS.md](CHART_ONLY_RELEASE_READINESS.md) | OD-CHART is undecided. |

## 4. Interpretation coverage (internal, fixed cohort)

Source: [INTERPRETATION_COVERAGE.md](../engineering/quality/INTERPRETATION_COVERAGE.md), reproduced at `a3e34e2` with `node backend/scripts/interpretationApplicability.mjs`.

**647 of 1,152 cohort charts (56.16%) have at least one eligible internal claim.** That is 14 claims across 9 palaces, with unresolved 0.

| Palace | Charts | Palace | Charts |
| --- | ---: | --- | ---: |
| Phu Thê | 210 | Phúc Đức | 38 |
| Thiên Di | 194 | Tài Bạch | 30 |
| Điền Trạch | 92 | Quan Lộc | 22 |
| Nô Bộc | 92 | Mệnh | 2 |
| Huynh Đệ | 88 | **Phụ Mẫu, Tử Tức, Tật Ách** | **0** (no source-bound claim) |

**Limits.** This is internal note applicability: not public readings, not complete interpretations, not a completion percentage.

## 5. Source and release readiness

- **Source Review:** 0 of 19 candidates eligible. c7 and c9 are NOT_MET for all 19. Batch 1 (tuhoa_nham, NC-01) is prepared (#106).
- **Public grants:** none. Releasing anything requires the owner process (`owner_released`); tests never upgrade status.
- **Rights:** T1, V1 and H1 rights holders are UNKNOWN. 1,982 quotation occurrences are inventoried (#103). The recommended working practice (locator + hash, independent wording) is in #112 and is not cleared.
- **Human and owner decisions pending:** 92 rows (#106; AI dispositions in #112). The human gates are unchanged.
- **The 14 claims have no Source Review scoring.** c1–c10 was applied only to the 19 candidates; no claim id appears in the readiness or priority matrices. Rights: 13 claims come from the iztro transcription page and 1 (Tử Phủ) from T1. This corrects "all 14" in targeted-closure-v1 D-R6-11 and FINAL_ASSESSMENT. Details: [INTERPRETATION_READINESS.md](../engineering/quality/INTERPRETATION_READINESS.md).

## 6. Task status corrections (verified against `main`)

| Task | Verified status | Evidence | Note |
| --- | --- | --- | --- |
| PC-002 (numerology) | Merged | #40; tests in #111 | Numerology; excluded from Tử Vi figures |
| PC-003 | Merged | #41, #107 | API privacy hardening |
| PC-004 (numerology) | Merged | #43, #110 | Numerology |
| PC-007 (**numerology-scoped**) | Merged | #42, #108, #109 (same diff as #108) | Rate limiter for `/api/numerology` only. Shared-proxy enforcement is open. On its own it did not protect the Tử Vi chart API; since #120 the same limiter module also gives all non-numerology `/api` routes a shared, process-local budget. |
| PC-001 | Merged (#39); **engineering acceptance PASS** after the G1 fix ([audit](../engineering/quality/PC_ACCEPTANCE_AUDIT.md)) | `.gitattributes` (now incl. `docs/knowledge/research/** text=auto eol=lf`), CI ubuntu/windows matrix, `backend/test/pcAcceptance.test.mjs` | Stored decisions replay on a forced CRLF clone. The research regression test that clones the repo now also passes under Windows CRLF. The research CI job itself still runs on ubuntu only. Existing Windows clones need one re-checkout to get LF bytes (see the audit). |
| PC-005 (numerology) | Merged (#46); **engineering acceptance PASS** ([audit](../engineering/quality/PC_ACCEPTANCE_AUDIT.md)) | `frontend/src/pcAcceptance.test.jsx` with real calculator output | Numerology |
| PC-006 | Merged (#45); **engineering acceptance PASS** after the D1 fix ([audit](../engineering/quality/PC_ACCEPTANCE_AUDIT.md)) | `pcAcceptance.test.jsx`, `Pages.test.jsx`, `landing.spec.js` (320/390 px, local run) | D1: `/lien-he` was unlinked; the footer now links it |
| PC-008 | Merged (#44); **engineering acceptance PASS** ([audit](../engineering/quality/PC_ACCEPTANCE_AUDIT.md)) | `httpApi.test.mjs`, `pcAcceptance.test.mjs` | Repeated `palace` gives 400; literal percent names echoed; no double decoding; aliases resolve. Since #120 the public app answers these routes with 403; the lookup tests run on an isolated harness (#121). |
| PC-009 | Not started | — | Reassess the remaining operational gaps |
| Sprint 3B | Merged, internal only | #104 | Overlaps the older `conditionEval` (S10-02): two evaluators (E-06) |
| Sprint 12 Time Context | Merged, internal only | #105 | Does not complete Sprint 12. Same DTO lineage as S12-02 (#35). |
| Vietnamese editorial adjudication | Merged, internal and AI only | #112 | Recommendations, not approvals |
| SP-01 | **Done** | #113 | Tuần/Triệt marker predicates rejected |
| SP-02, SP-03, SP-04, SP-08, SP-11 | Blocked | — | Owner or policy decision (§8) |
| SP-05 | **Blocked** | — | Needs a policy decision and the human Source Review process (#112 INTERNAL_IMPLEMENTATION_PLAN) |
| SP-10 | **Blocked** | — | Needs owner rights decisions first (R-B2) |
| SP-06, SP-09 | Not started | — | Bounded (E-07; R-B5) |
| SP-07 | Not started | — | Front-end terminology PR; owner of the work not assigned |
| S10-01..07 | Merged (#29), except S10-04 (research re-inventory) and S10-05 (deferred: "No formula correction" per the Sprint 10 final report) | #29 | Earlier documents said "not implemented"; corrected |
| T030, T032, T033 | Merged | #60 | Earlier note said T030 was not merged; corrected |
| S13-01..08, S14-01..08 | Not started | — | S14-03/S14-05 have partial adjacent work (PC-003; the e2e job) |

**Duplicate tracking, unified here:**
- S09-07 and S11B are the same Tử Phủ slice.
- S12-02 and Sprint 12 Time Context share one DTO lineage.
- S10-02 and Sprint 3B are two condition evaluators.

**Sprint numbering.** Three schemes collide (V2 1–8, roadmap 9–14, 3A/3B/12-TC). **Use the task ids in this file.**

## 7. Engineering backlog (ready list; starts only on explicit owner request)

| # | Id | Work | Depends on | Exit criterion |
| --- | --- | --- | --- | --- |
| E-01 | S14-03 | Security and abuse for the chart-only surface: rate limits on `/api/charts` and `/api/interpretations`; remove `/api/test-direct`; threat review | OD-CHART | Limits enforced in front of production; debug endpoint gone; review recorded. **Engineering partial (#120):** process-local shared limit and debug route removed; Codex's self-review is recorded in [PUBLIC_API_SECURITY.md](../engineering/PUBLIC_API_SECURITY.md). **Open:** a trusted-ingress or shared limit in front of production, and an independent threat review. |
| E-02 | — | Decide and implement what the chart-only release exposes: remove or clearly label the v1 meaning routes; decide whether `/analyze` and `/ask` (claim ids, locators) ship | OD-CHART | Route list agreed and tested. **Engineering done (#120):** meanings 403, `/analyze` and `/ask` projected with no claim linkage, route matrix tested. **Open:** the owner's agreement to the route list (OD-CHART sub-decision 1), and frontend handling of the 403 (Codex). |
| E-03 | S14-04 | Deploy, staging and rollback for the chart-only service | E-01, E-02 | Staging exists; rollback rehearsed |
| E-04 | S14-01, S14-05, S14-07 | Rerun P0/P1; e2e, a11y and print for chart pages; a release matrix | E-03 | Matrix green on staging |
| E-05 | S14-06 | Safe observability: no birth data in logs | E-03 | Log review recorded |
| E-06 | — | Consolidate or document the two condition evaluators (`conditionEval` vs Sprint 3B) | — | One documented internal evaluator, or a documented boundary |
| E-07 | SP-06 | Relabel the brightness comment (`tuviRules.mjs:28` says Toàn Thư; the table matches Tân Biên for 14 major rows) | — | Comment fixed, no behaviour change (hygiene; not a release gate) |
| E-08 | — | Document the engine and calendar conventions users see: the `DEFAULT_SCHOOL` wiring (7 keys descriptive only, pinned by test; wiring one is SP-11), the Tết year boundary, the day-15 leap-month split and the Tý-hour handling (#112 A9) | — | User-facing and developer docs state each convention as an engine convention. Part of the chart-only gate. **Documented** in [ENGINE_CALENDAR_CONVENTIONS.md](../tuvi/ENGINE_CALENDAR_CONVENTIONS.md), pinned by `backend/test/calendarConventions.test.mjs`. **Done (#116):** known limitations L1–L4 recorded, behaviour unchanged. |
| E-09 | SP-07 | Front-end terminology consistency | — | The 10 inconsistencies in #112 A5 resolved |
| E-10 | PC-009 | Reassess the remaining operational gaps | — | Recorded |
| E-11 | SP-02 | Re-specify the combo_15 grade | R-B3 (owner reading) | Pin updated deliberately; regression scenarios pass. The A1 labelling, with no behaviour change, merged in #117; the re-specification is still open. |
| E-12 | SP-03, SP-04, SP-05 | Source-scoped Tứ Hóa, NC-01 and 天空 operands | Policy decisions; edition registration; Source Review | Separate PRs with their own approval |

## 8. Open decisions (view; the detailed research backlog lives in ROADMAP_KNOWLEDGE_RESEARCH)

| # | Id | Decision or work | Owner | Blocker |
| --- | --- | --- | --- | --- |
| R-B0 | OD-CHART | Whether to start the chart-only release track (§7, §11). Draft record for the owner: [OD_CHART_DECISION_RECORD.md](OD_CHART_DECISION_RECORD.md) (`OWNER_DECISION_PENDING`); gate evidence: [CHART_ONLY_RELEASE_READINESS.md](CHART_ONLY_RELEASE_READINESS.md) | Owner | — |
| R-B1 | O1 | Standard and process: HW3-C-08, HRP-01, PANEL-APPOINT | Owner | Human decision |
| R-B2 | O2 | Rights: RP-01..04, R-3/4/5 | Owner, plus legal advisor | Rights holders UNKNOWN |
| R-B3 | — | combo_15 reading | Owner | Uncaptured 108s source |
| R-B4 | — | Missing palaces Phụ Mẫu, Tử Tức, Tật Ách: exact literal source annotations | Research, then reviewers | Coverage gap (§4) |
| R-B5 | SP-09 | Append-only re-pin addendum (9 single-line, 3 multiple) | Research | None (append-only) |
| R-B6 | O3 | Tứ Hóa profile (HW-10.a/b, SA-14); calendar conventions (TP-03/04/05, HW3-C-05/10) | Owner, plus domain reviewer | Human decision |
| R-B7 | c7/c9 | Panel session for batch 1; independent c9 designer | Panel, designer | R-B1 |
| R-B8 | SP-10 | Rights working practice (notice, crops, P1 pilot) | Owner | R-B2 |
| R-B9 | SP-08 | R10 entry flag schema | Owner (policy) | Human decision |

## 9. Dependencies

```mermaid
flowchart TD
  OD[R-B0 OD-CHART owner decision] --> E01[E-01 limits + debug endpoint]
  OD --> E02[E-02 exposed routes]
  E01 --> E03[E-03 deploy + staging]
  E02 --> E03
  E03 --> E04[E-04 release matrix] --> CR[Chart-only release]
  E03 --> E05[E-05 observability] --> CR
  RB1[R-B1 standard + panel] --> RB7[R-B7 c7/c9 batch 1] --> SR[Source Review scoring addendum] --> PI[Public interpretation grants]
  RB2[R-B2 rights] --> PI
  RB4[R-B4 missing palaces] --> II[Internal coverage]
  RB6[R-B6 profile + calendar] --> E12[E-12 operands] --> SR
  RB3[R-B3 combo_15] --> E11[E-11 grade re-spec]
  PI --> AI[S13 AI narration]
  PI --> FO[Public fortune]
```

## 10. Phases and exit criteria

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| P0 Baseline | This roadmap | Every DONE item has a merged PR; every BLOCKED item names its blocker |
| P1 Chart-only release (only after OD-CHART) | E-01 to E-05, E-08; hygiene E-07 | Staging, rollback, security review and release matrix green. Exposed routes agreed. Legacy meanings removed or labelled. No interpretation prose. |
| P2 Human review start | R-B1, R-B2, R-B6, R-B7 | Owner records exist (TPL-OWNER); panel appointed; c7 decisions for batch 1 recorded; c9 designer engaged |
| P3 Internal interpretation expansion | R-B4, E-11, E-12 | New claims pass the existing source binding and review; the cohort report shows no losses |
| P4 Public interpretation | Scoring addendum, then owner release | Records reach `owner_released` through the policy; rights cleared for any shown text |
| P5 Fortune / AI | Public fortune; S13-01..08 | Classical formulas sourced, or named modern profiles approved; narrator grounded only in released claims |

## 11. Release gates — kept separate

| Gate | Requires | Does **not** require |
| --- | --- | --- |
| **Chart-only** (calculation + structural formation match) | OD-CHART; E-01 (rate limits on chart/interpretation routes, debug endpoint removed); E-02 (exposed routes decided; v1 meaning routes removed or labelled; the claim ids and locators in `/analyze` reviewed); E-03; E-04; E-05; E-08 (documented engine and calendar conventions) | Source Review, release grants, rights clearance for interpretation text |
| **Public interpretation** | Source Review c1–c10 per record (incl. c7, c9), the scoring addendum, `owner_released`, rights clearance for any shown text | — |
| **Public fortune** | The above, plus approved temporal formulas or named modern profiles | — |
| **AI narration** | The public interpretation gate, plus S13 grounding, evaluation and privacy review | — |
