# Tử Vi current status

**Status:** canonical current-status owner for Tử Vi. It replaces the status role of [TUVI_ACTIVE_ROADMAP.md](TUVI_ACTIVE_ROADMAP.md), which is kept as a dated snapshot.

**Baseline:** `main` `26a849335ac2d038a6280c6c444f980f4c376a4d` (2026-10-29). The only open PR at the time is #259, which is docs-only.

**Exclusions:** Numerology is excluded. Plans and priorities live in [MASTER_ROADMAP.md](MASTER_ROADMAP.md); phase acceptance criteria live in [TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md).

**Rules:**
- A status changes only on evidence: merged code on `main`, a test run, a committed release artifact or ledger, or an authentic owner record.
- Merged code ≠ verified ≠ released ≠ classically correct.
- AI review is not expert verification.

## Status codes

| Code | Meaning |
| --- | --- |
| `DONE` | Implemented and verified by tests or an independent oracle for its stated scope |
| `PARTIAL` | Implemented for part of the scope, or verified only partly |
| `NOT_STARTED` | No implementation |
| `BLOCKED` | Cannot advance without a named decision, source or fix |
| `UNVERIFIED` | Implemented, but no independent evidence of correctness |

## 1. Headline facts

### Public interpretation

- **1** of 14 general major-star records is released: `tu_vi` (`backend/src/knowledge/stars/star-release.v2.json`).
- Nothing else is released:

| Library | Released |
| --- | --- |
| Supporting-star records | 0 of 12 |
| Contextual star-in-palace records | 0 of 161 |
| V3 units | 0 of 4 |
| Formation prose | none |
| Synthesis | none |
| Fortune meaning | none |

### Recorded AI review decisions

- Three in total, all for `tu_vi`: two rejections, then one approval at digest `bac0934f…`.
- The approval's provenance text says that no API request id was recorded. `docs/tuvi/RELEASE_GOVERNANCE_V2.md:185` requires one.
- The four Sprint AB V3 reviews are **not recorded**.

### Reviewers

- Two Claude profiles are registered in `docs/knowledge/releases/ai-reviewers.json`.
- **No** human reviewer is registered (`authorized-reviewers.json` is empty).
- No content is expert-verified.

### Owner decisions

- The only one with authentic GitHub evidence is `OD-P7-T01-SCOPE-01/v1`:
  - GPT reviewer governance: `NOT_APPROVED`.
  - T01: `SCOPE_APPROVED_CONTRACT_PENDING`.
- D-1…D-8 (except the T01 scope), OD-CHART and OD-01 rights are open.

### CI

- The last completed hosted run on `main` was **2026-10-25**.
- 22 `workflow_dispatch` runs are queued and never started.
- Hosted gate evidence is **absent** for #242–#260.

### Local test runs on 2026-10-29

From the [feature audit](../engineering/audits/B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md):

| Run | Result |
| --- | --- |
| Backend unit tests | 1375/1375 pass |
| Frontend Vitest | 1149/1149 pass |
| `check-star-ledger` on Windows | **FAIL** (CRLF) |

## 2. Feature matrix

| ID | Feature | Status | Implemented | Verified by | Missing / defects | Decisions | Next action |
|---|---|---|---|---|---|---|---|
| F-01 | Calendar (solar→lunar, leap month) | `DONE` (scoped) | 1960-01-01..2199-12-31, UTC+7 (`backend/src/calendar/b3Calendar.js`, `b3Range.js`) | External DE441 sweep; published Tết and leap months; AstroPixels; HKO | 37 uncertain spans (1,139 days) are disclosed, not resolved | OD-CAL (AI-recorded) | — |
| F-02 | Calendar-certainty propagation | `PARTIAL` | A sibling `calendar` block on the chart and in `/analyze` | probe | Chart and time overlay are cast from the nominal date; T01 stays READY on uncertain natal dates (`backend/src/time/timeContext.js:338`) | — | [MASTER_ROADMAP M4](MASTER_ROADMAP.md#m4--calendar-and-time-correctness-pri-1-parallel-with-m2m3) |
| F-03 | Mệnh/Thân, 12 palaces, Cục | `DONE` (formula) / `UNVERIFIED` (expert) | `backend/src/engine/tuviRules.mjs:44-108` | Rule re-implementation (same authorship); Ref001 is self-consistency only | No expert golden chart | OD-CHART | — |
| F-04 | 14 major-star placement | `PARTIAL` | `tuviRules.mjs:119-125` | Independent placement oracle 96/97 (`docs/knowledge/research/v3-f01-source-closure/README.md`) | Thiên Quý source-ambiguous | — | Close F-01 |
| F-05 | Supporting stars (~79 placements) | `UNVERIFIED` | `tuviRules.mjs:137-247` | Partial; tables partly self-referential | No assertions for Hồng Loan, Cô/Quả, Ân Quang, Tam Thai/Bát Tọa, Khốc/Hư, Quan/Phúc, Lưu Hà, Đẩu Quân, Thương/Sứ, Quốc Ấn, Giải Thần, Tài/Thọ. Thiên Vu, Thiên Nguyệt and Âm Sát are not placed. | Lưu Hà and Khôi/Việt variants | M4 |
| F-06 | Brightness | `BLOCKED` | `backend/src/data/starStatus.json` (22 rows) | Majors match Tân Biên in 168/168 cells | 16 polarity conflicts against Toàn Thư; 8 rows unsourced; profile `unapproved` | **D-1, D-6** | Owner |
| F-07 | Tứ Hóa (year stem) | `BLOCKED` | `backend/src/data/tuHoaMap.json` | Self-referential test | Canh, Tân and Nhâm cells are conventions | **D-3** | Owner |
| F-08 | School variants | `PARTIAL` | 2 of 9 keys change output | — | 7 keys descriptive only | D-3 | — |
| F-09 | Modern Đại hạn / Tiểu hạn | `DONE` (structural, opt-in) | `backend/src/time/modernMajor.js`, `modernMinor.js` | 336 periods, 2,880 allocations | Not gated on calendar uncertainty | — | M4 |
| F-10 | Classical Đại hạn | `UNVERIFIED` (internal) | `backend/src/time/classicalMajor.js` | 180 AI-derived cases | Profile not adopted | D-7 | — |
| F-11 | Annual Thiên Đức / Nguyệt Đức | `UNVERIFIED` | `backend/src/time/thienDuc.js` | — | Annual Nguyệt Đức always equals Thái Tuế (from 子); natal starts from 巳. Hypothesis: transcription error. | — | M4 page-image check |
| F-12 | Lưu niên, lưu tinh, lưu Tứ Hóa, nguyệt hạn | `BLOCKED` / `NOT_STARTED` | blocked in `backend/src/time/timeEngine.js:31-36`; nguyệt hạn absent | — | — | D-7 | — |
| F-13 | Cách cục matching (63) | `PARTIAL` (structural) | `backend/src/data/formulaV1.mjs`, `/api/combinations` | Geometry tests | Research decisions: 14 AI_ACCEPTED, 39 PASSAGE_NOT_LOCATED, 9 CONFLICT, 1 UNRESOLVED. 0 expert-verified. Breaking conditions on 2 of 63. | **D-2** | M5 |
| F-14 | Formation interpretation | `NOT_STARTED` / `BLOCKED` | P3: 8 rules for 2 formations; every APPLIES forced to UNRESOLVED (`p3Runtime.js:111`) | Synthetic | No interpretation units | D-2 | M5 |
| F-15 | Star interactions (tam phương tứ chính, giáp, xung, hội) | `NOT_STARTED` (evaluator) | 25 `REFERENCE_ONLY` projections (`p3Runtime.js:97-99`) | — | No interaction evaluator; no Hóa-effects packet | — | M5 |
| F-16 | General 14 major-star knowledge | `PARTIAL` (1/14 public) | `backend/src/knowledge/stars/starReleaseV2.js` | Release tests; 1 AI approval | Provenance gap on the live release | M1 decision | M1 |
| F-17 | Supporting-star knowledge (12) | `BLOCKED` | `supporting-star-release.v1.json` | — | 0 reviews | — | — |
| F-18 | Contextual star-in-palace V2 (161) | `BLOCKED` | `backend/src/knowledge/contextualRelease/` | — | 0/161 reviewed | — | Superseded in priority by V3 |
| F-19 | V3 P2 star-in-palace units | `PARTIAL` (Ref001 only) | `backend/src/knowledge/semantics/interpretationV3/p2*.js` | 78 witnesses (72 synthetic, 6 engine-cast); 39/119 have both positive and negative | **14 of 168 cells**; no 168-cell ledger | D-1, D-3, D-8a; RB-607, R-P2-2 | M3 |
| F-20 | Conditional predicates | `NOT_STARTED` | — | — | `solo_host`, `day_night_birth`, `brightness_any_palace`, `vo_chinh_dieu` absent (5 NEEDS_PREDICATE units) | — | M3 |
| F-21 | Rule E peers | `DONE` (same-palace scope) | `interpretationV3/peers.js`, `applicability.js:313-328` | Tests | No cross-palace overlaps; single level | — | M5 |
| F-22 | Palace synthesis and vô chính diệu | `PARTIAL` (dossier only) | `interpretationV3/palaceDossiers.js` (`method:'NONE'`, `UNRESOLVED_D5`, locked to 119 units at `:26`) | Inherited synthetic | No reading; Huynh Đệ has 0 units | **D-4, D-5** | M6 |
| F-23 | Whole-chart synthesis | `PARTIAL` (dossier only) | `interpretationV3/wholeChartDossier.js`; legacy `interpretation/wholeChart.js` | Test asserts no score | No Thân cư Mệnh / Chủ Mệnh units; legacy `score: null` | D-4 | M6 |
| F-24 | P7 T01 Lưu Thái Tuế | `BLOCKED` | `interpretationV3/temporalCanonicalProposal.js`, `temporalClauseReadiness.js` | Tests | Contract `PROPOSED_NOT_ADOPTED`; uncertainty guard missing | T01 contract adoption | M7 |
| F-25 | Annual Thiên Mã | `BLOCKED` | `interpretationV3/annualMa.js` (table verified by triad) | 5 tests | Profile not adopted | D-7 | — |
| F-26 | V3 public gateway | `PARTIAL` | `backend/src/knowledge/v3Release/v3Runtime.js`, mounted at `backend/src/app.js:59` | Gateway tests | `matches[0]` drops a second record; CONTESTED and convention results withheld rather than disclosed | — | M1 |
| F-27 | AI narration | `NOT_STARTED` (product) | `backend/src/ai/narrator.js` unrouted; `/ask` returns ids only with `prose:null` | Tests | No provider; grounding does not check release status | — | M8 (PRI-3) |
| F-28 | Frontend chart, inspector, print / JSON export | `DONE` (structural) | `frontend/src/*` | 1149 Vitest; axe | 3 pinned axe violations; no contrast check; no PDF or image export; Vietnamese only | — | M8 |
| F-29 | HTTP API and security | `PARTIAL` | `backend/src/app.js`, `backend/src/http/hardening.js` | Contract tests | Shared rate-limit budget behind nginx; smoke does not cover 3 newer routes; open CORS | OD-CHART | M8 |
| F-30 | Release governance tooling | `PARTIAL` | `aiReleasePolicy.js`, `scripts/release/*` | 71/71 + 26/27 | Validator weaker than written policy; `starIds[0]` defect; CRLF | M1 | M1 |
| F-31 | CI / staging / deploy | `BLOCKED` | `.github/workflows/ci.yml`, `deploy/*` | — | No hosted run since 2026-10-25; staging template only | Repo admin | M0 |
| F-32 | Source authority | `PARTIAL` | `docs/knowledge/**` | AI-only | One witness family; Quanshu juan 1 and 3 absent; rights unresolved | OD-01 | Standing research |

## 3. Known stale documents

These documents keep their wording; this file wins.

| Document | Stale claim |
| --- | --- |
| [TUVI_ACTIVE_ROADMAP §0](TUVI_ACTIVE_ROADMAP.md) | P3–P7 "pending / not started". In fact all have runtime modules, and the P6 gateway is mounted. |
| [CHART_ONLY_RELEASE_READINESS](CHART_ONLY_RELEASE_READINESS.md) | Lines 13–14, 24, 33: "No Dockerfile", "no a11y scanner", range 1200–2199, echoing 404. Fact: `deploy/*.Dockerfile` and `frontend/src/a11y.axe.test.jsx` exist; the range is 1960–2199 (`backend/src/engine/chartInput.js:3`); the 404 is fixed (`backend/src/http/hardening.js:21-23`). |
| [REFERENCE_CHART_001 §8](../tuvi/REFERENCE_CHART_001.md) | Mệnh khắc Cục "no unit". Fact: H-MC-03 APPLIES on Ref001. |
| [Full knowledge audit](../knowledge/research/full-knowledge-audit/MAJOR_STAR_AUDIT.md) | 165/168 located cells. Fact: 167/168 after batch 37. This is a frozen research file and is not edited. |

## 4. Measures (separate denominators)

| Measure | Denominator | Current |
|---|---|---|
| Research passages located | 168 major cells | 167 (missing: Thất Sát × Tài Bạch) |
| Cells with authored units | 168 | 14 (Ref001 only) |
| Units with an engine-cast positive and negative witness | units authored (119) | ≤ 39 have both, mostly synthetic |
| Units with ≥ 2 independent witness families | 119 | ≈ 0 |
| Digests with a recorded registered review | candidates per library | 1/14 general; 0 elsewhere |
| Released records | per artifact | 1/14, 0/12, 0/161, 0/4 |
| User value: share of random charts with ≥ 1 released applicable Mệnh reading | N sampled charts | ≈ 0 (no harness yet) |
| Operations: hosted CI PASS on the `main` head | — | none since 2026-10-25 |
| Open owner decisions | — | D-1…D-8 (D-7 narrowed), OD-CHART, OD-01, provenance |

Never combine these into a single completion percentage.
