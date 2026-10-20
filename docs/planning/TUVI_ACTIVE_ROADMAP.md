# Tử Vi active roadmap

**Status:** active. This is the current source of truth for **Tử Vi** status and priorities. Numerology is tracked separately in [ROADMAP_NUMEROLOGY_A_TO_Z.md](ROADMAP_NUMEROLOGY_A_TO_Z.md) and is **excluded** from every Tử Vi figure here.

**Rule for every status in this file.**
- A status changes only on evidence: a merged PR on `main`, tests registered in CI, or a recorded approval artifact.
- Research counts are not product-completion percentages.
- AI review is not human or expert verification.

## 1. Verified baseline

| Item | Value |
| --- | --- |
| `main` | `a3e34e2` (merge of PR #113) |
| Hosted CI on `main` | run #479, success: docs (ubuntu/windows), research, backend (ubuntu/windows), frontend, e2e |
| Backend tests | Every `backend/test` file registered in `backend/scripts/runTests.mjs`; `npm run test:ci` with a coverage floor |
| Evidence | Merge commits and file history on `main`; current code; CI configuration in `.github/workflows/ci.yml` |

## 2. Ownership and document precedence

| Document | Role | Precedence |
| --- | --- | --- |
| **This file** | Active Tử Vi status, backlog, dependencies and release gates | 1 — wins on current status |
| [AUTODEV_MASTER_PLAN_V2.md](AUTODEV_MASTER_PLAN_V2.md) | Product vision, task contracts, historical sprint records | 2 — task acceptance criteria. Its status lines are historical snapshots, corrected by a note that points here. |
| [ROADMAP_SPRINT_9_14.md](ROADMAP_SPRINT_9_14.md) | Sprint 9–14 plan and historical records | 3 — scope definitions for S13/S14 |
| [ROADMAP_KNOWLEDGE_RESEARCH.md](ROADMAP_KNOWLEDGE_RESEARCH.md) | Research method and history (KR-01..08) | Research process; not product status |
| [KNOWLEDGE_INTEGRATION_STATUS.md](../engineering/KNOWLEDGE_INTEGRATION_STATUS.md) | Projection measurements at a stated base | Measurements at its own base commit only |
| Research packets (`docs/knowledge/research/*`) | Frozen evidence and AI research decisions | Evidence; never a product approval |

**Ownership.** The roadmap is maintained by whoever merges a status-changing PR, which must update this file in the same PR. Owner decisions are recorded only by the project owner.

## 3. Capability matrix (current code, not labels)

| Layer | Implemented | Public exposure | Internal only | Gate / blocker |
| --- | --- | --- | --- | --- |
| **Chart calculation** | `calculateTuVi` (`backend/src/engine/tuviRules.mjs`): lunar conversion for 1200–2199, the `vn-tam-hop-default` school, placements, brightness and Tứ Hóa | `POST /api/charts/generate`: stateless, no auth, open CORS | Editorial recommendation module (data only) | No expert-verified golden charts. Only 2 of 9 `DEFAULT_SCHOOL` keys are wired. Calendar conventions are engine conventions (see §7). |
| **Formation matching** | 63 formulas in `formulaV1.mjs` (29 ACTIVE, 24 VARIANT, 8 DISABLED, 2 INTERNAL_ONLY) | `/api/combinations`: a structural match only, `interpretationReleased: false`, catalog prose withheld | — | A structural match is not interpretive approval. The combo_15 grade rule is not a transcription of its classical line (pinned; SP-02). |
| **Internal interpretation** | Pipeline and eligibility; **14 source-bound internal claims** across 9 palaces; whole-chart; Sprint 3B conditional foundation (#104); SP-01 marker fix (#113) | `/api/interpretations/analyze` returns structure only, with `prose: null` and `publicInterpretationReleased: false` | Claims, conditional module, slices, narrator, editorial module | All 14 claims are `releasePermission: withheld` |
| **Research source verification** | Projection: 187 records, 168 cells; research CI; frozen packets | None | All | Source Review eligibility 0/19. Every record has `sourceReview: not_executed`. |
| **Public interpretation** | None released | Legacy seed meanings (19 stars, 13 palaces) at `/api/meanings/*`, labelled `legacy_unverified` | — | `RECORD_GRANTS` (`backend/src/knowledge/projection/releasePolicy.js`) has all lists empty: 0 record grants, 0 claim grants |
| **Fortune** | Placement-only `timeOverlay`. Modern Đại hạn/Tiểu hạn only with an explicit profile and age. Thiên/Nguyệt Đức placement. Time Context foundation (#105). | Inside analyze: placement only, with `publicFortune: false` and `interpretation: null` | `timeContext` (no route) | The classical Đại hạn/Tiểu hạn formulas are blocked (no age step in the source). Lưu niên, Lưu tinh and Tứ Hóa hạn are blocked. |
| **AI narration** | `narrator.js` always returns `text: null`; tested only with a mock provider | None (`/ask` returns structure with `prose: null`) | All | S13 not started; no provider, key or SDK |
| **Production release** | CI matrix | — | — | No deploy job, Dockerfile, staging, observability or release matrix (S14) |

## 4. Interpretation coverage (internal, fixed cohort)

Source: [INTERPRETATION_COVERAGE.md](../engineering/quality/INTERPRETATION_COVERAGE.md), reproduced at `a3e34e2` with `node backend/scripts/interpretationApplicability.mjs`.

**647 of 1,152 cohort charts (56.16%) have at least one eligible internal claim.** That is 14 claims across 9 palaces, with unresolved 0.

| Palace | Positive charts | Palace | Positive charts |
| --- | ---: | --- | ---: |
| Phu Thê | 210 | Phúc Đức | 38 |
| Thiên Di | 194 | Tài Bạch | 30 |
| Điền Trạch | 92 | Quan Lộc | 22 |
| Nô Bộc | 92 | Mệnh | 2 |
| Huynh Đệ | 88 | **Phụ Mẫu, Tử Tức, Tật Ách** | **0** (no approved binding) |

**Limits.** This is internal note applicability: not public readings, not complete interpretations, and not a completion percentage.

## 5. Source and release readiness

- **Source Review:** 0 of 19 candidates are eligible. c7 (panel decision) and c9 (independent human case design) are NOT_MET for all 19. The first batch prepared is tuhoa_nham and NC-01 (#106).
- **Public grants:** none. Releasing anything requires the owner process (`owner_released`); tests never upgrade status.
- **Rights:** T1, V1 and H1 rights holders are UNKNOWN. 1,982 quotation occurrences are inventoried (#103). The recommended working practice is locator + hash plus independent wording (#112; not cleared).
- **Owner and human decisions pending:** 92 rows (#106; dispositioned by AI in #112). The human gates are unchanged.

## 6. Task status corrections (verified against `main`)

| Task | Verified status | Evidence | Note |
| --- | --- | --- | --- |
| PC-002 (numerology) | Merged | #40, regression tests in #111 | Numerology; excluded from Tử Vi figures |
| PC-003 | Merged | #41, #107, #109 | API privacy hardening |
| PC-004 (numerology) | Merged | #43, #110 | Numerology |
| PC-007 | Merged | #42, #108 | Rate-limit hardening. **Open:** enforcement at a shared production proxy (S14-03). |
| PC-001 | Merged (#39); **acceptance not independently confirmed** | `.gitattributes`, CI ubuntu/windows matrix | No test asserts LF digest replay on every checkout. Locally, the research regression test that clones the repo fails under Windows CRLF (documented), while hosted Windows CI is green. |
| PC-005 (numerology) | Merged (#46); acceptance not independently confirmed | UI tests | Numerology |
| PC-006 | Merged (#45); **acceptance not independently confirmed** | `Pages.test.jsx`, `landing.spec.js` | The depth of keyboard/mobile acceptance has not been audited |
| PC-008 | Merged (#44); acceptance not independently confirmed | `httpApi.test.mjs` | No `decodeURIComponent` remains in `backend/src` |
| PC-009 | Not started | — | Reassess the remaining operational gaps |
| Sprint 3B | Merged, internal only | #104 | Overlaps the older `conditionEval` (S10-02): two evaluators, consolidation pending (E-04) |
| Sprint 12 Time Context | Merged, internal only | #105 | Does not complete Sprint 12. Same DTO lineage as S12-02 (#35). |
| Vietnamese editorial adjudication | Merged, internal and AI only | #112 | Recommendations, not approvals |
| SP-01 | **Done** | #113 | Tuần/Triệt marker predicates rejected |
| SP-02, SP-03, SP-04, SP-08, SP-11 | Blocked | — | Owner or policy decision (see §8) |
| SP-05, SP-06, SP-09, SP-10 | Not started | — | Bounded engineering or research (see §7) |
| SP-07 | Not started (Codex-owned) | — | Front-end terminology |
| S10-01..07 | Merged (#29), except S10-05 (not started) and S10-04 (research) | #29 | Earlier documents said "not implemented"; corrected |
| T030, T032, T033 | Merged | #60 | Earlier note said T030 was not merged; corrected |
| S13-01..08, S14-01..08 | Not started | — | S14-03/S14-05 have partial adjacent work (PC-003/007, the e2e job) |

**Duplicate tracking, now unified here:**
- S09-07 and S11B are the same Tử Phủ slice.
- S12-02 and Sprint 12 Time Context share one DTO lineage.
- S10-02 and Sprint 3B are two condition evaluators.

**Sprint numbering.** Three schemes collide: V2 sprints 1–8, roadmap 9–14, and 3A/3B/12-TC. **Use task ids from this file.**

## 7. Prioritized engineering backlog

| # | Id | Work | Depends on | Exit criterion |
| --- | --- | --- | --- | --- |
| E-01 | S14-03 | Security and abuse review for the public chart API, including PC-007 enforcement at the shared proxy | — | A threat review is recorded; rate limits are enforced in front of production |
| E-02 | S14-04 | Deploy, staging and rollback for the chart-only service | E-01 | A staging environment exists and a rollback is rehearsed |
| E-03 | S14-01, S14-05, S14-07 | Rerun P0/P1; e2e, a11y and print for chart pages; a release matrix | E-02 | The matrix is green on staging |
| E-04 | — | Consolidate or document the two condition evaluators (`conditionEval` vs Sprint 3B) | — | One documented internal evaluator, or a documented boundary |
| E-05 | SP-06 | Relabel the brightness comment (`tuviRules.mjs:28` says Toàn Thư; the table matches Tân Biên for 14 major rows) | — | Comment fixed, no behaviour change |
| E-06 | — | Document or wire `DEFAULT_SCHOOL`: 7 keys are descriptive only (pinned by test) | Owner decision only if a key is wired (SP-11) | Docs list the wired keys |
| E-07 | SP-07 | Front-end terminology consistency (Codex) | — | The 10 inconsistencies listed in #112 A5 are resolved |
| E-08 | S14-06 | Safe observability: no birth data in logs | E-02 | Log review recorded |
| E-09 | PC-009 | Reassess the remaining operational gaps | — | Recorded |
| E-10 | SP-05 | 天空 clause binding through the record's recorded runtimeName | Policy-neutral; reviewed code change | Tests show no alias added to `dia_khong` |
| E-11 | SP-02 | Re-specify the combo_15 grade | Owner reading decision (R-B3) | Pin updated deliberately; regression scenarios pass |
| E-12 | SP-03, SP-04 | Source-scoped Tứ Hóa and NC-01 operands | Policy (HW-10.a, SA-14, NC01-SCOPE), edition registration | Separate PR with its own approval |

## 8. Prioritized research and decision backlog

| # | Id | Work | Owner | Blocker |
| --- | --- | --- | --- | --- |
| R-B1 | O1 | Standard and process: HW3-C-08, HRP-01, PANEL-APPOINT | Owner | Human decision |
| R-B2 | O2 | Rights: RP-01..04, R-3/4/5 | Owner, plus legal advisor | Rights holders UNKNOWN |
| R-B3 | — | combo_15 reading (which source the grade follows) | Owner | Uncaptured 108s source |
| R-B4 | — | Missing palaces Phụ Mẫu, Tử Tức, Tật Ách: exact literal source annotations | Research, then reviewers | Coverage gap (§4) |
| R-B5 | SP-09 | Append-only re-pin addendum (9 single-line, 3 multiple) | Research | None (append-only) |
| R-B6 | O3 | Tứ Hóa profile (HW-10.a/b, SA-14), calendar conventions (TP-03/04/05, HW3-C-05/10) | Owner, plus domain reviewer | Human decision |
| R-B7 | c7/c9 | Panel session for batch 1, independent c9 designer | Panel, designer | Requires R-B1 |
| R-B8 | SP-10 | Rights working practice: notice, crop replacement, P1 pilot | Owner | R-B2 |
| R-B9 | SP-08 | R10 entry flag schema | Owner (policy) | Human decision |

## 9. Dependencies

```mermaid
flowchart TD
  E01[E-01 security / proxy] --> E02[E-02 deploy + staging] --> E03[E-03 release matrix] --> CR[Chart-only release]
  E08[E-08 observability] --> CR
  RB1[R-B1 standard + panel] --> RB7[R-B7 c7/c9 batch 1] --> SR[Source Review scoring addendum] --> PI[Public interpretation grants]
  RB2[R-B2 rights] --> PI
  RB4[R-B4 missing palaces] --> II[Internal coverage 12/12]
  RB6[R-B6 profile + calendar] --> E12[E-12 operands] --> SR
  RB3[R-B3 combo_15] --> E11[E-11 grade re-spec]
  PI --> AI[S13 AI narration]
  PI --> FO[Public fortune]
```

## 10. Phases and exit criteria

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| P0 Baseline | This roadmap | Every DONE item has a merged PR; every BLOCKED item names its blocker |
| P1 Chart-only release | E-01, E-02, E-03, E-05, E-06, E-08 | Staging, rollback, security review and release matrix green. Legacy unverified meanings either labelled or hidden, by owner choice. No interpretation prose. |
| P2 Human review start | R-B1, R-B2, R-B6, R-B7 | Owner records exist (TPL-OWNER); the panel is appointed; the c7 decisions for batch 1 are recorded; a c9 designer is engaged |
| P3 Internal interpretation expansion | R-B4, E-10, E-11, E-12 | New claims pass the existing source binding and review; the cohort report shows no losses |
| P4 Public interpretation | The scoring addendum, then owner release | Some records reach `owner_released` through the policy; rights are cleared for any shown text |
| P5 Fortune / AI | Public fortune; S13-01..08 | Classical formulas sourced, or named modern profiles approved; the narrator is grounded only in released claims |

## 11. Release gates — kept separate

| Gate | Requires | Does **not** require |
| --- | --- | --- |
| **Chart-only** (calculation + structural formation match) | E-01, E-02, E-03, E-08; calendar and engine conventions documented; legacy meanings handled | Source Review, owner release grants, rights clearance for interpretation text |
| **Public interpretation** | Source Review c1–c10 per record (incl. c7, c9), the scoring addendum, `owner_released`, rights clearance for any shown text | — |
| **Public fortune** | The above, plus approved temporal formulas or named modern profiles | — |
| **AI narration** | The public interpretation gate, plus S13 grounding, evaluation and privacy review | — |
