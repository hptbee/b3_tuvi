# Tử Vi active roadmap

> **Superseded as status owner on 2026-10-29.** Current Tử Vi status is in [CURRENT_STATUS.md](CURRENT_STATUS.md). Execution order is in [MASTER_ROADMAP.md](MASTER_ROADMAP.md). The text below is a dated snapshot, last substantively updated on 2026-10-26 (`f6303b6f`). It is kept unchanged as history, so its own claims to be "the single current source of truth" no longer apply. Known stale points are listed in [CURRENT_STATUS §3](CURRENT_STATUS.md#3-known-stale-documents).

**Status:** active. This is the single current source of truth for **Tử Vi status, open work, dependencies and release gates**. Numerology is tracked in [ROADMAP_NUMEROLOGY_A_TO_Z.md](ROADMAP_NUMEROLOGY_A_TO_Z.md) and is **excluded** from every Tử Vi figure here.

**Rules for every status in this file.**
- A status changes only on evidence: a merged PR on `main`, tests registered in CI, or a recorded approval artifact.
- Research counts are not product-completion percentages.
- AI review is not human or expert verification.

**Priority — updated 2026-10-25 (owner decision OD-IR-01, "Interpretation-First Roadmap V3").** Tử Vi work is prioritised around source-grounded **interpretation quality**:
1. natal calculation;
2. individual star interpretation (mandatory);
3. interactions and formations;
4. palace synthesis;
5. whole-chart synthesis;
6. time;
7. presentation.

It is no longer prioritised around the number of records released. Sequencing, phase scope and acceptance criteria live in [TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md) (§0 below). Roles: **Claude** is the domain owner; **Codex** is the engineering owner. Owner instruction (2026-10-25 autonomous takeover): while Claude is unavailable, Codex is interim domain and engineering maintainer; source specifications and implementation remain separately auditable, and product-owner/release authority is unchanged.

*History, kept as written:* "**Priority — unchanged.** The owner-adopted research-first priority (2026-10-17, see [ROADMAP_KNOWLEDGE_RESEARCH.md](ROADMAP_KNOWLEDGE_RESEARCH.md)) still holds. This roadmap **does not reprioritise**." ROADMAP_KNOWLEDGE_RESEARCH keeps research method.
- The engineering backlog (§7), including the chart-only release track, is a ready list that starts only on an explicit owner request.
- Starting chart-only deployment needs a recorded owner decision (**OD-CHART**). There is none yet.

## 0. Interpretation-first phases (OD-IR-01): status

The V3 phases are named **V3-P0 … V3-P7** to keep them apart from the historical phases P0–P5 in §10.

| Phase | Status | Evidence |
| --- | --- | --- |
| V3-P0 Domain audit | **Merged** (#200). Codex engineering baseline for Reference Chart 001 merged (#199; engine capture plus a DE441 calendar comparator; the independent placement oracle F-01 is still open). H-P0-1..3 engineering evidence merged in #199/#201: independent placement audit and the brightness-comment correction; full source independence remains PARTIAL. | [INTERPRETATION_DOMAIN_AUDIT_V3](../tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md), [REFERENCE_CHART_001_BASELINE](../engineering/quality/REFERENCE_CHART_001_BASELINE.md) |
| V3-P1 Domain contract | Contract merged (#200), amended A1–A3 by the P1 rulings. **Domain rulings R-P1-1..3 merged (#202)** (node origins, relations, migration decisions). R-P2-1..4 prepared: R-P2-1 and R-P2-2 escalated (SCOPE-1 / D-8a; CSI-D-027). H-P1-1/2 merged (#201); V2 compatibility and H-P1-3 staging merged (#204):348records accounted,158unresolved/187blocked/3duplicate,242valid staged units, zero fully resolved. H-P1-4 intrinsic evaluator merged (#209); H-P1-5 generalized Rule E merged (#212). Review and validation are recorded in the [Rule E handoff](progress/2026-10-26_V3_RULE_E.md). Neither merge grants publication. | [INTERPRETATION_DOMAIN_CONTRACT](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [v3-domain-rulings-p1](../knowledge/research/v3-domain-rulings-p1/README.md) |
| V3-P2 Individual star interpretation | **Domain specification merged (#203) for Reference Chart 001:** 119 units for the 14 stars, checked on the engine, with 78 witnesses (72 synthetic/6engine-cast; nothing released). Engineering: additive /3 staged compatibility merged (#213:65 source-bound records,15 archived blockers,39 SPECS links). Sprint C2 executable preparation, guarded applicability, witness accounting and local transport are proposed in this change; see [C2 execution](../engineering/INTERPRETATION_C2_EXECUTION.md). See [P2 compatibility](../engineering/INTERPRETATION_P2_ENCODING_COMPATIBILITY.md). This is not a merged execution or publication grant. The historical contextual library encodes3of14stars; C2 proposes93executable Ref001 records with26preserved blockers (internal, withheld), without claiming broader-cell completion. | [STAR_SPECS](../knowledge/research/v3-p2-ref001-star-specs/STAR_SPECS.md), [REFERENCE_CHART_001](../tuvi/REFERENCE_CHART_001.md) §4 |
| V3-P3 Star interaction and formations | Domain research merged (#206): source-scoped interactions/formations and unresolved definition guards. Engineering remains pending; existing formations are structural only. | Audit A-12, A-33, A-47 |
| V3-P4 Palace synthesis | Source-traceable research dossiers merged (#210); runtime synthesis remains pending and no method is activated. | Audit A-15, A-42 |
| V3-P5 Whole-chart synthesis | Whole-chart research dossier merged (#214); runtime synthesis remains pending and no source-defined method is activated. | Audit A-15 |
| V3-P6 Public UX / publication | Development preview components and inspector integration merged (#205/#207); C2 proposes the actual evaluator transport with real Ref001 inspector evidence; it is not yet merged or publicly released. Incremental public UX. Live: the general record of `tu_vi` (#197) and context-first star reading (OD-UX-01, #198). | §3a |
| V3-P7 Fortune and temporal | Not started; calculation only | Audit A-44 |

Owner decisions D-1..D-8 needed by these phases are listed in [TUVI_INTERPRETATION_ROADMAP_V3 §5](TUVI_INTERPRETATION_ROADMAP_V3.md).

## 1. Verified baseline

**V3 continuation baseline 2026-10-25:** `main` is at `92168389fa22218b4f1dfbac1fbe1e5ecec287bf` after #199–#204 merged. See [V3 continuation evidence and next steps](progress/2026-10-25_V3_AUTONOMOUS_CONTINUATION.md).

**Earlier reconciliation 2026-10-25:** `main` was at `4f43d6b`. Since the 2026-10-23 baseline below, these merged:
- #185 Văn Xương revision proposal;
- #186 chart UX redesign;
- #187 Release governance V2;
- #188 Contextual publication V1;
- #189/#190 frontend provenance and contextual integration;
- #191/#192 `b3-release-policy/3` and the AI reviewer registration;
- #193/#194/#197 the first public star release (`tu_vi`, AI-verified after two recorded rejections);
- #195/#196 test hardening;
- #198 context-first star reading (OD-UX-01).

The table below is the 2026-10-23 baseline, kept as written.

| Item | Value |
| --- | --- |
| `main` | `d4c9184` (includes Star Knowledge V2 #173), reconciled 2026-10-23; includes Calendar V4 #164, frontend Calendar V4 #171 and frontend Star Knowledge transport #172. |
| Hosted CI on `main` | The earlier #498/#499 failure was a historical snapshot, not the current CI verdict. This documentation rebaseline does not certify hosted CI; use the run for the exact commit. Draft PRs skip CI until ready. |
| Backend tests | Every `backend/test` file is registered in `backend/scripts/runTests.mjs`; `npm run test:ci` enforces a coverage floor |
| Evidence | Merge commits and file history on `main`; current code; `.github/workflows/ci.yml` |

## 2. Ownership and document precedence

| Document | Role | Precedence |
| --- | --- | --- |
| **This file** | Current Tử Vi status, capability matrix, open work, dependencies and release gates | Wins on **current status** |
| [TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md) | Interpretation-first priority (OD-IR-01), phases P0–P7, responsibilities and acceptance criteria | Wins on **interpretation sequencing and phase acceptance** (2026-10-25) |
| [ROADMAP_KNOWLEDGE_RESEARCH.md](ROADMAP_KNOWLEDGE_RESEARCH.md) | Research-first priority (owner, 2026-10-17), research method and the detailed KR-01..08 research backlog | Wins on **research method** (its priority statement of 2026-10-17 is superseded for sequencing by OD-IR-01). §8 here is a short view of open decisions that links to it, not a second backlog. |
| [AUTODEV_MASTER_PLAN_V2.md](AUTODEV_MASTER_PLAN_V2.md) | Product vision, task contracts, historical sprint records | Task acceptance criteria. Status lines are historical snapshots. |
| [ROADMAP_SPRINT_9_14.md](ROADMAP_SPRINT_9_14.md) | Sprint 9–14 plan and history | Scope definitions for S13/S14 |
| [KNOWLEDGE_INTEGRATION_STATUS.md](../engineering/KNOWLEDGE_INTEGRATION_STATUS.md) | Projection measurements at a stated base | Measurements at its own base only |
| Research packets (`docs/knowledge/research/*`) | Frozen evidence and AI research decisions | Evidence; never a product approval |

**Ownership.** A PR that changes a status updates this file in the same PR. Owner decisions are recorded only by the owner.

## 3. Capability matrix (current code, not labels)

| Layer | Implemented | Public exposure | Internal only | Gate / blocker |
| --- | --- | --- | --- | --- |
| **Chart calculation** | `calculateTuVi` (`backend/src/engine/tuviRules.mjs`): Calendar V4 conversion for 1960-01-01–2199-12-31 under `b3-vietnamese-utc7/v1` (UTC+7 product convention), the `vn-tam-hop-default` school, placements, brightness and Tứ Hóa | `POST /api/charts/generate`: stateless, no auth, open CORS. Shared process-local limit of 120 requests per 60 s per socket address on all non-numerology `/api` routes (#120). This is not a distributed limit; production still needs a trusted ingress limit ([PUBLIC_API_SECURITY.md](../engineering/PUBLIC_API_SECURITY.md)). | Editorial recommendation module (data only) | No expert-verified golden charts. Only 2 of 9 `DEFAULT_SCHOOL` keys are wired. Calendar conventions are engine conventions. |
| **Formation matching** | 63 formulas in `formulaV1.mjs` (29 ACTIVE, 24 VARIANT, 8 DISABLED, 2 INTERNAL_ONLY) | `/api/combinations`: structural match only, `interpretationReleased: false`, catalog prose withheld | — | A structural match is not interpretive approval. The combo_15 grade rule is not a transcription of its classical line (pinned; SP-02). It is labelled in `formulaV1.mjs` as `B3_EDITORIAL_CONVENTION` from the 108s source (A1, targeted-closure-v1 R3); served behaviour is unchanged. |
| **Internal interpretation** | Pipeline and eligibility; **14 source-bound internal claims** across 9 palaces; whole-chart; Sprint 3B conditional foundation (#104); SP-01 marker fix (#113) | `/api/interpretations/analyze` and `/ask`: `prose: null`, `publicInterpretationReleased: false`. Since #120, an allowlist DTO (`publicAnalysis.js`) serialises them: no claim ids, applicability rows, source locators or claim-dependent availability. Structural placements and formation identities remain public. | Claims' wording, conditional module, slices, narrator, editorial module | All 14 claims have `releasePermission: withheld` (`docs/knowledge/interpretation-claims.json`, `evaluateClaimRelease`) |
| **Research source verification** | Research projection and frozen packets; measurements retain their own dated scope (see the research roadmap) | None | All | Source Review 0/19. Every record has `sourceReview: not_executed`. |
| **Public interpretation** | None released | **None.** Since #120 every `/api/meanings/*` route (V1 and V2) returns 403 `INTERPRETATION_WITHHELD`. The lookup router stays unmounted, for compatibility tests only. The chart UI handles withholding and offers identity/context views; it does not release legacy prose. | — | Record grants: `RECORD_GRANTS` (`backend/src/knowledge/projection/releasePolicy.js`) is empty. Claim grants: 0 of 14. |
| **Fortune** | Placement-only `timeOverlay` (top level `interpretation: null`; `publicFortune: false` set per capability in `modernMajor.js`, `modernMinor.js` and `thienDuc.js`). Modern Đại hạn/Tiểu hạn only with an explicit profile and age. Time Context foundation (#105). | Inside analyze, placement only | `timeContext` (no route) | Classical Đại hạn V1 is INTERNAL_ONLY and opt-in in `timeContext`, with an AI-read start-age limitation; it is not exposed through public validators. Classical Tiểu hạn, Lưu niên, Lưu tinh and Tứ Hóa hạn remain gated. |
| **AI narration** | `narrator.js` always returns `text: null`; tested with a mock provider only | None | All | S13 not started; no provider, key or SDK |
| **Production release** | CI matrix | `/api/health`. `/api/test-direct` was removed in all environments (#120). | — | Container packaging and smoke infrastructure exist (`deploy/`, #134); this does not prove staging or production deployment (E-03). Request logs are constant route templates (E-05 review pending). Rate limiting is process-local only (#120). |

## 3a. Verified implementation and release boundaries (2026-10-23)

These labels describe merged code at the baseline above. They are not domain-completion percentages. Historical sprint reports keep their original branch context.

**Reconciliation 2026-10-25 (corrects stale lines below; audit A-03).**
- Release governance V2 was merged (#187) and then migrated to `b3-release-policy/3` (#191, OD-P2-01..04). The registered AI reviewers followed in #192.
- Contextual V2 is merged (profile `b3-contextual-stars/v2`), and Contextual publication V1 is merged (#188): 0 of 161 contextual candidates released.
- Star knowledge: **1 of 14 main stars released** (`tu_vi`, general record, #197); 0 of 12 supporting stars.
- The release gates are those of [RELEASE_GOVERNANCE_V2](../tuvi/RELEASE_GOVERNANCE_V2.md) Revision 3. The human-gate wording in §5 and §11 is history.
- Latest reports:
  - the interpretation domain audit V3 ([INTERPRETATION_DOMAIN_AUDIT_V3](../tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md));
  - the first content release (PR #197);
  - P2 governance ([progress/2026-10-24_RELEASE_GOVERNANCE_V2.md](progress/2026-10-24_RELEASE_GOVERNANCE_V2.md)).

**Latest sprint report:** [Release governance V2](progress/2026-10-24_RELEASE_GOVERNANCE_V2.md) (branch `claude/ai-review-governance`: policy `b3-release-policy/2`, under which publication is automatic and AI-verified (Claude Fable, digest-bound) with no mandatory human gate; rights and source authentication are separate statuses; every star is still withheld, because no AI profile or review is recorded and the owner's branch ruleset is a precondition) (superseded by OD-P2-01..03; see RELEASE_GOVERNANCE_V2 Revision 3). Previous: [Contextual Interpretation V2](progress/2026-10-24_CONTEXTUAL_INTERPRETATION_V2.md) (branch `claude/contextual-interpretation-v2`: owner policy OD-INTERP-01 in [INTERPRETATION_EDITORIAL_POLICY](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md); V1 exclusions reclassified; 161 disabled entries over Tử Vi, Thiên Phủ and Thiên Đồng; everything WITHHELD, no public change). Previous: [Contextual Star Interpretation V1](progress/2026-10-24_CONTEXTUAL_STAR_V1.md) (PR #177, merged; branch `claude/contextual-star-v1`: internal contextual resolver over Semantic Engine V1, 88 disabled Tử Vi and Thiên Phủ candidates, school-aware Tứ Hóa leaf; everything WITHHELD, no public change). Previous: [Star Knowledge V2](progress/2026-10-23_STAR_KNOWLEDGE_V2.md) (PR #173: successor packet `star-library-v2`, per-star human release gates bound to content digests, `GET /api/stars`; every star withheld). Previous: [Calendar V4 + classical Đại hạn V1](progress/2026-10-23_CALENDAR_V4_DAIHAN.md) (PR #164: owner decisions OD-CAL-01..05; 1960–2199 range; default convention `b3-vietnamese-utc7/v1`; 4 decided changed spans before 1968 plus one flagged 2054 span; internal opt-in classical Đại hạn). Previous: [Calendar V3](progress/2026-10-22_CALENDAR_V3.md) (merged in #162), [Domain expansion & time V2](progress/2026-10-22_DOMAIN_TIME_V2.md) (merged in #159).


| Concern | Verified status | Evidence / boundary |
| --- | --- | --- |
| Calendar V4 | IMPLEMENTED | `backend/src/calendar/b3Range.js`, `b3Calendar.js`, `backend/test/b3Calendar.test.mjs`; public input range 1960–2199, convention `b3-vietnamese-utc7/v1`. UTC+7 is a product convention, not a claim about historical civil time. Frontend boundary handling merged in #171. See [calendar conventions](../tuvi/ENGINE_CALENDAR_CONVENTIONS.md). |
| Chart explorer and reading | IMPLEMENTED | `frontend/src/components/TuViChart.jsx`: explorer, focused and continuous reading views, Star Explorer and Star Meaning UI. These views do not authorize interpretation text. |
| Internal interpretation and semantic evaluation | INTERNAL_ONLY | 14 source-bound claims; the semantic engine exists in `backend/src/knowledge/semantics/` and runs only on internal opt-in. Default/public behavior remains gated. The fixed-cohort coverage below is a dated measurement, not a new release approval. |
| Star Knowledge Library V1 | *(2026-10-25: superseded by V2; `tu_vi` released, #197)* INTERNAL_ONLY; NOT_RELEASED publicly | `backend/src/knowledge/stars/`, `backend/test/starLibrary.test.mjs`: 14 main-star records, all withheld. |
| Public Star Knowledge API | IMPLEMENTED; *(2026-10-25: 1 of 14 released, `tu_vi`; 0 of 12 supporting. The rest of this row is the 2026-10-23 state.)* content NOT_RELEASED | #173 mounts `GET /api/stars` and `GET /api/stars/:starId` in `backend/src/app.js`. All 14 known stars return withheld envelopes; human, rights and owner gates remain closed. #172 supplied the frontend transport contract. |
| Contextual Interpretation V1 and V2 | INTERNAL_ONLY; NOT_RELEASED *(2026-10-25: V2 merged; publication path #188; 0 of 161 released)* | `backend/src/knowledge/semantics/contextual*.js`, profile `b3-contextual-stars/v2` (161 entries over Tử Vi, Thiên Phủ and Thiên Đồng, all disabled; V1 had 88), research packets `contextual-stars-v1` (frozen) and `contextual-stars-v2`, policy [INTERPRETATION_EDITORIAL_POLICY](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md). Earlier V1 detail: research packet `contextual-stars-v1`. Not reachable from any route; every candidate WITHHELD; Vietnamese text is an AI draft with second review pending. [Report](progress/2026-10-24_CONTEXTUAL_STAR_V1.md). |
| Classical Đại hạn V1 | INTERNAL_ONLY | `backend/src/time/classicalMajor.js`, internal opt-in profile `quanshu-classical-major-v1`; start age derives from an unverified AI read and needs human checking. No public fortune or prose. [Report](progress/2026-10-23_CALENDAR_V4_DAIHAN.md). |
| Research/source approval | NOT_RELEASED | Source Review and rights gates remain independent of implementation. Research progress and pending work belong to the [research roadmap](ROADMAP_KNOWLEDGE_RESEARCH.md). |
| AI narration | NOT_RELEASED | `backend/src/ai/narrator.js` returns `text: null`; implementation readiness does not authorize narration. |

The [public API contract](../engineering/PUBLIC_API_CONTRACT_V1.md) remains at its stable path and is owned by concurrent Claude API work. Its older calendar/merge-status wording requires owner reconciliation; current implementation status is stated here. No V2 source, editorial, review, release or API handoff artifact is modified by this documentation refactor.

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

*2026-10-25 note:* the items below describe the human-gate process that applied before `b3-release-policy/2`/`/3` (#187, #191). Publication is now AI-verified and digest-bound. Rights and source authentication stay UNRESOLVED and are disclosed, never claimed ([RELEASE_GOVERNANCE_V2](../tuvi/RELEASE_GOVERNANCE_V2.md)). Kept as history.

- **Source Review:** 0 of 19 candidates eligible. c7 and c9 are NOT_MET for all 19. Batch 1 (tuhoa_nham, NC-01) is prepared (#106).
- **Public grants:** none. Releasing anything requires the owner process (`owner_released`); tests never upgrade status.
- **Rights:** T1, V1 and H1 rights holders are UNKNOWN. 1,982 quotation occurrences are inventoried (#103). The recommended working practice (locator + hash, independent wording) is in #112 and is not cleared.
- **Human and owner decisions pending:** 92 rows (#106; AI dispositions in #112). The human gates are unchanged.
- **The 14 claims have no Source Review scoring.** c1–c10 was applied only to the 19 candidates; no claim id appears in the readiness or priority matrices. Rights: 13 claims come from the iztro transcription page and 1 (Tử Phủ) from T1. This corrects "all 14" in targeted-closure-v1 D-R6-11 and FINAL_ASSESSMENT. Details: [INTERPRETATION_READINESS.md](../engineering/quality/INTERPRETATION_READINESS.md).

## 6. Historical task status corrections (2026-10-20 snapshot)

Retained task evidence below predates §3a; use §3/§3a for current capabilities. Historical draft/not-started labels here do not override later merged work.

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
| E-02 | — | Decide and implement what the chart-only release exposes: remove or clearly label the v1 meaning routes; decide whether `/analyze` and `/ask` (claim ids, locators) ship | OD-CHART | Route list agreed and tested. **Engineering done (#120):** meanings 403, `/analyze` and `/ask` projected with no claim linkage, route matrix tested. **Open:** the owner's agreement to the route list (OD-CHART sub-decision 1), Frontend withholding handling is implemented; the owner's route-list agreement remains open. |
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

*2026-10-25:* superseded for interpretation work by the V3 phases (§0, [TUVI_INTERPRETATION_ROADMAP_V3](TUVI_INTERPRETATION_ROADMAP_V3.md)). The chart-only track (P1 below, OD-CHART) is unaffected. The table is kept as history.

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| P0 Baseline | This roadmap | Every DONE item has a merged PR; every BLOCKED item names its blocker |
| P1 Chart-only release (only after OD-CHART) | E-01 to E-05, E-08; hygiene E-07 | Staging, rollback, security review and release matrix green. Exposed routes agreed. Legacy meanings removed or labelled. No interpretation prose. |
| P2 Human review start | R-B1, R-B2, R-B6, R-B7 | Owner records exist (TPL-OWNER); panel appointed; c7 decisions for batch 1 recorded; c9 designer engaged |
| P3 Internal interpretation expansion | R-B4, E-11, E-12 | New claims pass the existing source binding and review; the cohort report shows no losses |
| P4 Public interpretation | Scoring addendum, then owner release | Records reach `owner_released` through the policy; rights cleared for any shown text |
| P5 Fortune / AI | Public fortune; S13-01..08 | Classical formulas sourced, or named modern profiles approved; narrator grounded only in released claims |

## 11. Release gates — kept separate

*2026-10-25:* the **Public interpretation** row describes the superseded human-gate process. The current gate is AI editorial verification plus regression under `b3-release-policy/3`. Rights clearance is not a gate: rights are disclosed as UNRESOLVED (OD-REL-03/04). Kept as history.

| Gate | Requires | Does **not** require |
| --- | --- | --- |
| **Chart-only** (calculation + structural formation match) | OD-CHART; E-01 (rate limits on chart/interpretation routes, debug endpoint removed); E-02 (exposed routes decided; v1 meaning routes removed or labelled; the claim ids and locators in `/analyze` reviewed); E-03; E-04; E-05; E-08 (documented engine and calendar conventions) | Source Review, release grants, rights clearance for interpretation text |
| **Public interpretation** | Source Review c1–c10 per record (incl. c7, c9), the scoring addendum, `owner_released`, rights clearance for any shown text | — |
| **Public fortune** | The above, plus approved temporal formulas or named modern profiles | — |
| **AI narration** | The public interpretation gate, plus S13 grounding, evaluation and privacy review | — |
