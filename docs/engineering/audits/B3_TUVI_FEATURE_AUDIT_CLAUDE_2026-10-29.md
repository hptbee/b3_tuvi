# B3 Tử Vi: independent feature audit and roadmap (Claude, 2026-10-29)

- **Auditor:** Claude Opus 5.5 (`claude-opus-5-5`), working inside Claude Code, using one lead session and five read-only research sub-agents. Every key sub-agent claim was re-checked by the lead against files or command output before it went into this report (see §12.3).
- **Nature of this report:** engineering, domain and governance analysis. It is **not** an editorial review, an owner decision, expert verification or release authorization. No source rule, ledger, registry, report, release artifact or production file was changed.
- **Independence:** no GPT-authored feature audit was read. No file named `*FEATURE_AUDIT*` other than this one was opened.
- **Numerology** is excluded from every Tử Vi measure.

---

## 1. Executive summary

B3 Tử Vi has a **mature, well-tested calculation product** and a **very rigorous but almost entirely unreleased interpretation pipeline**.

- **What a user really gets today:**
  - a correct-looking chart: calendar, Mệnh/Thân, Cục, 14 major stars, about 79 supporting placements, Tứ Hóa, Tràng Sinh, Tuần/Triệt and Đại hạn labels;
  - opt-in structural time overlays (modern Đại hạn and Tiểu hạn);
  - structural cách cục matches;
  - **exactly one released piece of interpretive text:** the general (non-contextual) knowledge record for Tử Vi.
- **Withheld today:**
  - every other general star record (13 major and 12 supporting);
  - all 161 contextual star-in-palace records;
  - all 4 V3 interpretation units;
  - all formation prose;
  - all synthesis;
  - all fortune meaning.
- **The interpretation engine (V3 P1–P6) exists in code**, but its source-domain coverage is **Reference Chart 001 only**:
  - 119 specified units, touching 14 of 168 major-star × palace cells;
  - the P4 and P5 "synthesis" modules are evidence organizers with `method: NONE`, hard-wired to those 119 units.
- **Merged code is not classical correctness, and not release.** Source authority has these gaps:
  - one transmission family (an unauthenticated iztro transcription of *Tử Vi Đẩu Số Toàn Thư*, juan 2);
  - zero human or expert verification;
  - zero registered human reviewers;
  - rights unresolved for every record;
  - owner decisions D-1..D-8 open except a narrow T01 scope.
- **Operational risk is now the most urgent item, ahead of domain work.** Hosted CI has not completed a run since 2026-10-25. 22 `workflow_dispatch` runs sit queued, and roughly 48 merges to `main`, including every governance PR from #242 to #260, have never been validated by CI.

**Overall verdict: `PASS_WITH_QUALIFICATIONS` for the calculation product and release-safety architecture; `NOT READY` for any interpretation-led product claim; `INCOMPLETE` for CI-dependent claims.**

**Top five priorities:**
1. Restore hosted CI and re-validate `main` (§7, R-01).
2. Close the provenance gap between `RELEASE_GOVERNANCE_V2.md:185` and the validator, starting with the one live release (`tu_vi`) (R-02).
3. Record the two genuine V3 rejections and correct and re-review the two approvals (Strategy A, PR-3 and PR-4).
4. Generalize the P2 unit layer beyond Ref001, organized per cell rather than per chart, together with the predicates it needs (`day_night_birth`, `solo_host`, VCD) (R-05).
5. Get owner decisions D-1 (brightness), D-4/D-5 (synthesis method and VCD borrowing), and OD-CHART (chart-only release).

---

## 2. Frozen baseline and methodology

| Item | Value |
| --- | --- |
| Baseline commit | `26a849335ac2d038a6280c6c444f980f4c376a4d` (Merge PR #260, 2026-10-29 18:23 +0700) |
| `origin/main` at audit time | identical to the baseline; **no newer commits** |
| Open PRs at audit time | #259 only: a docs-only Sprint AC audit, which does not affect release status |
| Worktree | `D:\Project\b3_tuvi\.claude\worktrees\feature-audit`, branch `claude/feature-audit-claude-2026-10-29` (local, unmerged) |
| Rules applied | `AGENTS.md`, plus the project testing policy (`docs/engineering/quality/TEST_STRATEGY.md`): backend unit first, no browser E2E |

**Method:**
1. Read the code, tests, docs, release artifacts and ledgers at the baseline.
2. Ran tests and read-only `--check` scripts, listed below.
3. Read GitHub history (`gh run list`, `gh pr list`, PR #253 comment).
4. Verified key claims by hand: placement formulas, the annual Mã table, Nguyệt Đức, the gateway code and the release counts.

**Tests executed in this audit.** All runs are new; none is a previously documented result.

| Run | Result |
| --- | --- |
| `backend npm run test:unit` | **1375/1375 pass, 0 fail**, 81 runner groups, exit 0 |
| `frontend npx vitest run` | **1149/1149 pass**, 65 files |
| `frontend vite build` | passes. A bundle grep for preview, `p5Registry` and Bearer tokens found nothing. |
| Release tests (`aiReleasePolicy`, `v3PublicGateway`, `v3Publication`, `contextualRelease`, `starReleaseRuntime`, `supportingStarRelease`) | 71/71 pass |
| V3 runtime tests (P2 execution, P3, palace dossiers, whole chart, peers, annualMa, temporal proposal, narrator, gateway) | 56/56 pass |
| Calendar, engine and time tests (30 files, including the DE441 oracle sweep, 180 classical Đại hạn cases, 336 modern periods and 2,880 minor allocations) | all pass |
| `node backend/scripts/buildV3Release.mjs --check` | exit 0: 4 WITHHELD, `AI_NO_DECISION` |
| `buildStarRelease.mjs --check` / `buildContextualRelease.mjs --check` | exit 0: 1/14 released, 0/12 supporting, 0/161 contextual |
| `node scripts/release/check-star-ledger.mjs` (`RESEARCH_CI_BASE=HEAD`) | **exit 1 on this Windows checkout**: `V3_SOURCE_OR_DEFINITION_INVALID`, `PACKET_MALFORMED` (CRLF; see R-08) |
| `scripts/release` tests | 26/27. Test 25 fails for the same CRLF reason. |

**Not run:** the full backend integration suite, Playwright E2E, the mutation suites, and `record-ai-review` or any `--write` builder (prohibited).

---

## 3. Feature inventory

Status codes:

| Code | Meaning |
| --- | --- |
| 1 | Public |
| 2 | Public but structural/calculation-only |
| 3 | Internal or private preview |
| 4 | Specified, not implemented |
| 5 | Implemented, withheld |
| 6 | Blocked |
| 7 | Unknown |

Confidence: H = high, M = medium, L = low.

| ID | Feature | User capability | Backend evidence | Frontend evidence | Public status | Source/domain fidelity | Tests / oracle | Blockers | Conf. |
|---|---|---|---|---|---|---|---|---|---|
| F-01 | Solar→lunar calendar | Lunar date, leap month, certainty | `backend/src/calendar/b3Calendar.js:82-133`, `b3Range.js:3-4` (1960-01-01..2199-12-31), `engine/lunar.js` | `frontend/src/tuvi/calendarModel.js:15-25` | 2 | Hồ Ngọc Đức table plus 6 override spans; 37 uncertain spans (1,139 days, all new-moon-near-midnight); 4 uncertain lunar years | **Strong external oracle**: DE441 UTC+7 sweep, published Tết and leap months, AstroPixels, HKO (`b3CalendarOracle.test.mjs`, `lunisolarOracle.test.mjs`) | OD-CAL recorded by an AI from instructions (`OD_CALENDAR_V4_DECISION_RECORD.md:3`) | H |
| F-02 | Calendar certainty propagation | Warning on boundary dates | `chartRoutes.js:51`, `interpretation/analyze.js:29` add a sibling `calendar` block | displayed | 2 (partial) | The chart is still cast from the nominal date. The `/analyze` time overlay does not gate on uncertainty (`PUBLIC_API_CONTRACT_V1.md:289`). Gating exists only in the unused internal `createFortuneTimeContext` (`time/timeContext.js:323-330`). | probe confirmed | — | H |
| F-03 | Mệnh/Thân, palaces, Cục | Chart skeleton | `engine/tuviRules.mjs:44-69,107-108` | chart grid | 2 | Hand-re-derived; no error found | `calculationAudit.test.mjs` re-implements the rules (same AI authorship); Ref001 is `SELF_CONSISTENCY_ONLY` | OD-CHART `OWNER_DECISION_PENDING` (`OD_CHART_DECISION_RECORD.md:3`) | H |
| F-04 | 14 major-star placement | Star positions | `tuviRules.mjs:119-125`, `data/tuviRing.json`, `phuRing.json` | chart grid | 2 | Correct by standard mnemonics | F-01 independent placement oracle **PARTIAL_NOT_COMPLETE**, 96/97 (`v3-f01-source-closure/README.md:3`) | Thiên Quý SOURCE_AMBIGUOUS | H |
| F-05 | Supporting stars (about 79 placements, Bác Sĩ and Thái Tuế rings) | Minor-star positions | `tuviRules.mjs:137-247` | chart grid | 2 | Thiên Vu, Thiên Nguyệt and Âm Sát are not placed | About 15 stars have **no test assertion** (Hồng Loan, Cô/Quả, Ân Quang, Tam Thai/Bát Tọa, Khốc/Hư, Quan/Phúc, Lưu Hà, Đẩu Quân, Thương/Sứ, Quốc Ấn, Giải Thần, Tài/Thọ); `CALCULATION_AUDIT.md` S-9 manual, S-10 UNVERIFIED | Lưu Hà and Khôi/Việt Canh variants open | M |
| F-06 | Brightness | Miếu/vượng/đắc/hãm display | `data/starStatus.json` (22 rows) | displayed | 2 | The 14 majors match Tân Biên T1 in 168/168 cells, with 16 polarity conflicts against Toàn Thư. The other 8 rows are unsourced. The profile is `approval: unapproved` (`data/brightness-profiles/rt-engine-convention.v1.json`). | table tests | **D-1, D-6** | M |
| F-07 | Tứ Hóa (year stem) | Hóa markers | `data/tuHoaMap.json`, `tuviRules.mjs:249-258` | displayed | 2 | Canh, Tân and Nhâm cells are documented conventions (`TU_VI_SCHOOL_VARIANTS.md:51-59`) | `placement.tables.test.mjs:5-6` imports the engine's own map (self-referential) | **D-3** | M |
| F-08 | School variants | Variant selection | 9 `DEFAULT_SCHOOL` keys, only 2 effective (`tuviRules.mjs:221,268`) | — | 2 | 7 keys are descriptive only | — | D-3 | M |
| F-09 | Tuần/Triệt, Tràng Sinh | Markers | `tuviRules.mjs:134-135,260-264` | displayed | 2 | No interpretation (A-17) | `calculationAudit` | — | H |
| F-10 | Modern Đại hạn | Decade periods | `time/modernMajor.js:18-119` | `StructuredAnalysis.jsx:104-167` | 2 (opt-in, `publicFortune:false`) | iztro-pinned profile | 28 charts / 336 periods | not gated on calendar uncertainty | H |
| F-11 | Modern Tiểu hạn | Annual palace | `time/modernMinor.js:19-26` | same | 2 | Triad starts | 2,880 allocations | — | H |
| F-12 | Classical Đại hạn | — | `time/classicalMajor.js` | — | 3 (rejected by `/analyze`) | — | 180 cases, labelled "AI-derived, not expert-verified" | profile not adopted | M |
| F-13 | Annual Thiên Đức / Nguyệt Đức | Branch placement | `time/thienDuc.js:43-49` | `time.capabilities` | 2 | **Annual Nguyệt Đức starts from Tí, so it always equals the view-year branch (Thái Tuế). Natal Nguyệt Đức starts from Tị** (`tuviRules.mjs:235-236`). This is faithful to the transcription `月德星從子上起子` (`docs/knowledge/research/fortune/ziwei-quanshu-juan2-annual-stars.txt:13`), but 子/巳 confusion is plausible and the text has no page image. | — | needs a page-image check | M |
| F-14 | Lưu niên, lưu tinh, lưu Tứ Hóa, nguyệt hạn, classical Tiểu hạn | — | blocked (`time/timeEngine.js:31-36`); nguyệt hạn absent | — | 6 | — | — | D-7, sources | H |
| F-15 | Cách cục matching (63) | Structural match list | `data/formulaV1.mjs`, `/api/combinations` | `CachCucPanel.jsx:270` (withheld state) | 2 | 29 ACTIVE, 24 VARIANT, 8 DISABLED, 2 INTERNAL. Research decisions: 14 AI_ACCEPTED, 39 PASSAGE_NOT_LOCATED, 9 CONFLICT, 1 UNRESOLVED (`docs/knowledge/combination-research.json`); expertVerified 0/63. Breaking conditions are encoded for only 2 formations (`formulaV1.mjs:388,836`). | geometry tests | **D-2**, Quanshu juan 1 absent | H |
| F-16 | Formation interpretation | — | P3: 8 source-scoped rules for combo_54 and combo_35 only; every APPLIES is forced to UNRESOLVED (`interpretationV3/p3Runtime.js:111`) | — | 4/6 | 61/63 `INVENTORIED_NOT_NEWLY_SPECIFIED` | synthetic only | D-2 | H |
| F-17 | General major-star knowledge | Star encyclopedia | `knowledge/stars/star-release.v2.json`, `starReleaseV2.js:30,62` | `tuvi/useStarKnowledge.js:5-10` | **1 for `tu_vi` only**; 5 for the other 13 | sourceAuthentication `unverified`; rights UNRESOLVED | release tests | R-02 provenance | H |
| F-18 | Supporting-star knowledge (12) | — | `supporting-star-release.v1.json` | `StarQuickView.jsx:18` | 5 (0/12) | Confidence capped MEDIUM/LOW (`SUPPORTING_STAR_KNOWLEDGE_V1.md:39`) | release tests | no AI review | H |
| F-19 | Contextual star-in-palace (V2, 161) | Palace readings | `contextualRelease/contextual-release.v1.json`, `routes/contextualRoutes.js:85` | `contextualClient.js:47` | 5 (0/161) | 0/161 AI-reviewed | release tests | review, rights | H |
| F-20 | V3 P2 individual units | Conditional star-in-palace reading | `interpretationV3/p2*.js`, `v3Release/v3Runtime.js` | `v3PublicClient.js:12` | 5 (0/4 released) | 119 Ref001 units covering 14/168 cells | 78 witnesses (72 synthetic, 6 engine-cast) | review, provenance, D-1/D-3/D-8a | H |
| F-21 | Conditional predicates | — | `day_night_birth`, `brightness_any_palace`, `solo_host`, `vo_chinh_dieu`, `meets_set`, `hoa_on` do not exist in `backend/src` | — | 4 | 5 NEEDS_PREDICATE units | — | research and contract | H |
| F-22 | Rule E peers | Conflict handling | `interpretationV3/peers.js:5-8`, `applicability.js:313-328` | — | 3 | Same-palace only (`applicability.js:317-318`); single level | tests pass | — | H |
| F-23 | Star interactions (giáp, xung, hội) | — | P3 has 25 projections, all `REFERENCE_ONLY` (`p3Runtime.js:97-99`); no evaluator | — | 4 | no Hóa-effects packet (A-50) | — | research | H |
| F-24 | Palace synthesis and VCD | — | `interpretationV3/palaceDossiers.js`: `method:'NONE'`, `UNRESOLVED_D5`, requires exactly 119 units (`:26`) | preview only | 3 | Ref001-only organizer | inherited synthetic witnesses | **D-4, D-5** | H |
| F-25 | Whole-chart synthesis | — | `interpretationV3/wholeChartDossier.js` (5 natal-relation units); legacy `interpretation/wholeChart.js:15` `score:null` | `StructuredAnalysis.jsx:308` | 3 / 2 (legacy structural) | No Thân cư Mệnh / Chủ Mệnh units | `interpretationV3WholeChart.test.mjs:34` | D-4 | H |
| F-26 | P7 T01 Lưu Thái Tuế | — | `temporalCanonicalProposal.js:47-83`, `temporalClauseReadiness.js:12-31` | preview only | 6 | `SCOPE_APPROVED_CONTRACT_PENDING` (`OD_P7_T01_SCOPE_DECISION.md:10`); contract `PROPOSED_NOT_ADOPTED` | tests pass | Calendar boundary gap (R-07); 5 conditions open | H |
| F-27 | Annual Thiên Mã | — | `interpretationV3/annualMa.js:2-5` (verified correct by triad) | — | 6 | profile not adopted | 5 tests | D-7 | H |
| F-28 | AI narration | — | `ai/narrator.js` is not routed; `ai/questions.js` returns ids only with `prose:null` | — | 2 (no prose) | No LLM provider at runtime | tests pass | — | H |
| F-29 | Chart UI, inspector, print/JSON export | Interactive chart | — | `App.jsx`, `PalaceDetails.jsx`, `chartExport.js` (`prose:null`) | 1 | — | 1149 vitest; axe test with 3 pinned violations and contrast disabled (`a11y.axe.test.jsx:16-71`) | no PDF or image export; Vietnamese only | H |
| F-30 | HTTP API and security | — | `app.js:25-74`, `http/hardening.js:3-23` | — | 1 | No auth, open CORS, strict CSP and no-store on the API; no data persisted | smoke tests do not cover the newer birth-data routes (`deploy/smoke.mjs`) | R-04 rate limit | H |
| F-31 | Private V3 preview | Local inspector | `preview/transport.js:8-46` (loopback plus a per-run 32-byte token) | `localPreviewServer.js:2-36` | 3 | — | bundle grep clean | — | H |
| F-32 | Release governance (policy/3) | — | `knowledge/stars/aiReleasePolicy.js`, `scripts/release/*` | — | n/a | Validator weaker than the written policy (R-02); V3 superseded digest bound to `starIds[0]` (`check-star-ledger.mjs:386`) | 71/71 + 26/27 | CI not running | H |
| F-33 | CI/CD, staging, deploy | — | `.github/workflows/ci.yml`, `deploy/*` | — | — | Loopback staging template only; no TLS, no deploy job | **No completed hosted run since 2026-10-25** | R-01 | H |

**Features reviewed: 33.**

---

## 4. P0–P7 readiness matrix

RM = `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`.

| Phase | Acceptance (RM line) | Engineering built | Source-domain scope | Public | Meets acceptance? | Fixtures | Main blocker / owner | Next deliverable |
|---|---|---|---|---|---|---|---|---|
| P0 Domain audit | RM:77 | audit doc, A-01..A-04 | — | n/a | **Partly.** F-01 oracle 96/97 PARTIAL | — | research (Thiên Quý) | Close F-01, or have the owner accept PARTIAL |
| P1 Contract | RM:90 | `validate.js`, `migration.js`, `applicability.js`, `peers.js` | 348 records migrated; **0 fully resolved** (158 unresolved, 187 blocked) | n/a | Structurally yes; cohort parity was not re-run in this audit | validator tests | — | Cross-palace Rule E relation design |
| P2 Individual | RM:103 (incl. "every one of 168 cells has units or NO_SOURCE") | `p2Encoding/Preparation/Corpus/ExecutionPlan.js` | **119 Ref001 units covering 14/168 cells**; no 168-cell NO_SOURCE ledger | 0/4 released | **No.** Criteria (1) and (3) fail: only 39/119 units have both a positive and a negative witness, and 71 are never positive anywhere | 72 synthetic, 6 engine-cast | D-1, D-3, D-8a/SCOPE-1 (owner); RB-607, R-P2-2 (research); reviewers | A 168-cell coverage ledger plus a generalized per-cell unit set |
| P3 Interactions | RM:116 | `p3Runtime.js` | 25 reference projections; 8 formation rules (2 formations) | none | (1) met by a blanket hold rather than a validator; **no interaction evaluator** | synthetic, "not natal/golden evidence" (`interpretationV3P3Runtime.test.mjs:1`) | D-2 (owner); A-50 | D-2 ruling, then source-specify the 14 AI_ACCEPTED formations |
| P4 Palace | RM:129 | `palaceDossiers.js` | Ref001 only (exactly 119 units) | preview | (1)–(3) yes for Ref001; (4) not applicable | inherited synthetic | **D-4, D-5** | Generalize away from Ref001; VCD research |
| P5 Whole chart | RM:142 | `wholeChartDossier.js` | 5 natal-relation units | preview | (2) yes; (1) drifted (stale docs) | test asserts no score | D-4 | Thân cư Mệnh / Chủ Mệnh research (H-BODY-02) |
| P6 Public UX | RM:155 | `v3Runtime.js` at `app.js:59` | 4 candidate records | **0 released** | (1), (4), (6) yes; **(2) and (3) not implemented**: CONTESTED and convention results are withheld rather than disclosed; `matches[0]` drops multi-record cells (`v3Runtime.js:30`) | gateway tests | registered review and provenance (R-02) | First governed release (Strategy A) |
| P7 Temporal | RM:168 | `temporalContext.js`, `temporalClause*.js`, `temporalCanonicalProposal.js`, `annualMa.js` | T01 only, contract proposed | none | Yes, vacuously, because nothing is interpreted | tests pass; **no boundary-uncertain natal fixture** | contract adoption (independent review), D-7 | T01 contract review with a calendar-uncertainty guard (R-07) |

**Status-document drift (confirmed defect).** `docs/planning/TUVI_ACTIVE_ROADMAP.md` §0 (lines 29–38) was last edited on 2026-10-26 (`f6303b6f`). It still describes P3 engineering as pending, P4/P5 runtime as pending, P6 as unmerged and P7 as "not started". That contradicts `p3Runtime.js`, `palaceDossiers.js`, `wholeChartDossier.js`, `app.js:59` and the P7 modules, and it breaks the document's own update rule (AR:78). `REFERENCE_CHART_001.md` §8 (Mệnh khắc Cục "no unit") is also stale against H-MC-03.

### Distinctions the audit was asked to make

| Pair | Finding |
| --- | --- |
| Ref001 units vs 14×12 coverage | **Ref001 units ≠ coverage.** 167/168 cells have located passages (`KNOWLEDGE_RECORD_INDEX.json:39-45`; missing cell: Thất Sát × Tài Bạch), but executable units exist for only 14 cells, all on one chart. |
| Catalog matching vs formation interpretation | **Matching ≠ interpretation.** 63 formations match structurally; 0 have interpretation units. |
| Evidence dossier vs synthesis | **Dossier ≠ synthesis.** P4/P5 sort evidence; `method: NONE` forbids a verdict. |
| Time calculation vs time claims | **Time calculation ≠ time claims.** Đại/Tiểu hạn are computed and public; zero temporal meaning exists. |
| Generic vs contextual knowledge | **Generic ≠ contextual.** One generic record is public; 0 contextual records are public. |

---

## 5. Source and domain gap analysis

**Coverage counts:**
- **14 × 12 cells:** 167/168 located, as research records (`KNOWLEDGE_RECORD_INDEX.json`). Of 175 cell-state observations, 134 are CONTEXT_MAPPED, 34 COMPARED and 7 CONFLICTING. All 187 records are `sourceReview: not_executed`, `interpretationStatus: unreviewed` and `publicRelease: withheld_closed`.
- **Specified units:** 14/168, Ref001 only. **Huynh Đệ has 0 P2 units** (`v3-p4-palace-meaning-coverage/COVERAGE_AUDIT.md:20,36`).
- **Supporting stars:** no palace records exist (`full-knowledge-audit/SUPPORTING_STAR_AUDIT.md:7-8,49`), yet 37 of 63 formations depend on them. Supporting brightness is unsourced (`v3-f01-source-closure/GRADE_AUTHORITY_MATRIX.md:3`).
- **Formations:** 24 SOURCE_LOCATED and 39 SOURCE_INACCESSIBLE. A later audit located 33 more passages but is **not integrated** (handoff H-02). Wave-3 semantic clarity: 25 DEFINED, 20 PARTLY, 8 UNDEFINED, 5 AMBIGUOUS, 5 CONTRADICTORY. 22 adjudication entries say "no exclusions stated"; several exclusions rest on undefined operands (殺, 刑殺, 耗).

**Sources:**
- 14 sources and 5 editions are registered; none is marked primary (`TU_VI_SOURCE_REGISTRY.md:7`).
- The binding text W2 (iztro juan 2) is hash-pinned but `authenticated:false`.
- The T1 Tân Biên PDF is owner-accepted, but its original edition is not authenticated or collated.
- The Ming print W1 is AI-read only, and currently HTTP 403 (`v3-p7-contract-and-source-hardening/SOURCE_REVERIFICATION.md`).
- Quanshu juan 1 and juan 3 are absent.
- 116 of 187 records depend only on the iztro reproduction. **Effectively one Chinese witness family.**

**Rights:**
- There is no license field in `docs/knowledge/sources.json`.
- 1,982 T1/V1/H1 quotation occurrences appear in research, 642 of them without in-place attribution (`vietnamese-editorial-adjudication-v1/a12-rights/README.md`).
- The decision belongs to the owner (OD-01).

**Verification:**
- "Nothing in B3 has been verified by a human expert" (`HUMAN_EXPERT_REVIEW_QUEUE.md:57`).
- `docs/knowledge/releases/authorized-reviewers.json` has `"reviewers": []`.
- All "independent" checks are other AI sessions.

**Open disputes:**
- 20 open dispositions (`DISPUTE_RESOLUTION_AUDIT.md:104-125`).
- R-P2-2 (Tử Phá in Phu Thê).
- RB-607 (J2:607 places Cơ–Lương at Dần/Thân, which the engine shows is unreachable across 9,600 charts).
- SCOPE-1/D-8a, tagged on 44 nodes.
- Owner decisions D-1..D-8 (`OWNER_DECISION_OPTIONS.md:3`). D-7 is narrowed to T01 only.

**Most consequential gaps, in order:**
1. **No unit layer generalizes beyond Ref001.** A user with any other chart can at most see Ref001 cell units that happen to coincide with their own placements.
2. **No synthesis or VCD rule (D-4/D-5).** Two Ref001 palaces, and every VCD palace in other charts, have no reading.
3. **The brightness profile (D-1) is undecided.** Every grade-conditioned clause stays UNRESOLVED.
4. **No supporting-star palace knowledge,** and no Hóa, Tuần or Triệt meaning.
5. **The source base is single-family and unauthenticated, with rights unresolved.** This caps every public claim at a disclosed "unverified" level.

**What the audit did not do:** no NO_SOURCE cell was filled and no classical meaning was inferred.

---

## 6. Public release verification

These counts were read directly from the artifacts and confirmed with `--check`.

| Library | Artifact | Released / total | Recorded AI decisions |
|---|---|---|---|
| Major-star general | `backend/src/knowledge/stars/star-release.v2.json` | **1 / 14** (`tu_vi`) | 3: `tu_vi` rejected, rejected, then approved at digest `bac0934f590e…`, 2026-10-24 (`docs/knowledge/releases/star-library-v2/ai-release-ledger.json`) |
| Supporting-star | `backend/src/knowledge/stars/supporting-star-release.v1.json` | 0 / 12 | 0 |
| Contextual (V2) | `backend/src/knowledge/contextualRelease/contextual-release.v1.json` | 0 / 161 | 0 |
| V3 units | `backend/src/knowledge/v3Release/v3-release.v1.json` | 0 / 4 (all `AI_NO_DECISION`) | 0 |

**Reviewer registry.** `docs/knowledge/releases/ai-reviewers.json` (`b3.ai-reviewers/2`) has two profiles:
- `claude-opus-editorial` (`claude-opus-5-5`, default tier);
- `claude-fable-escalation` (`claude-fable-5-1`, escalation tier).

Both were registered under OD-P2-02 by an AI from instructions. Policy is `b3-release-policy/3`; the provider allowlist is `aiReleasePolicy.js:84-101`. There are no human reviewers. Every ledger entry has `sourceAuthentication` and `rights` set to `UNRESOLVED`.

**Owner decisions:**
- The only decision with authentic GitHub evidence is `OD-P7-T01-SCOPE-01/v1`: owner comment https://github.com/hptbee/b3_tuvi/pull/253#issuecomment-6489809739 (2026-10-29T06:38:30Z), recorded via PR #257.
  - Reviewer governance `NOT_APPROVED`.
  - T01 `SCOPE_APPROVED_CONTRACT_PENDING`.
  - Contract `PROPOSED_NOT_ADOPTED`.
  - Execution `NONE`; publication `WITHHELD`.
- OD-P2-01..04 and OD-CAL-01..05 were recorded by AI agents from sprint instructions, with no GitHub owner artifact. The policy itself says such fields are claims, not proof (`RELEASE_GOVERNANCE_V2.md:64,201`).
- OD-CHART is pending.

**Sprint AB/AC V3 reviews:**
- All four reviews were produced, and **none is recorded**: there are no report files and the V3 ledger has 0 decisions.
- Digests match the current ledger: Tham Lang/Phúc Đức `f3bf3757` REJECT; Vũ Khúc/Thiên Di `8eb8605e` APPROVE; Thiên Lương/Nô Bộc `898a8e21` REJECT; Thiên Tướng/Quan Lộc `0059c1c1` APPROVE. Source: `docs/planning/progress/2026-10-29_V3_REVIEW_AUDIT.md`, `docs/engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md`.
- The Thiên Tướng approved text contains internal terms in public prose (MIXED, "hồ sơ", "đơn vị nguồn", "đề xuất"). This audit agrees that it is **not publication-ready** despite the APPROVE verdict.

**Would the next steps pass?** These are inferences; nothing was written.
- **Recording the two rejections:** should pass the append-only and one-review-per-digest checks, and keeps the units withheld.
- **Recording an approval:** passes the code (non-empty `provenanceEvidence`), and `--write` would then release the unit. It **fails the written rule** at `RELEASE_GOVERNANCE_V2.md:185` (API request id).
- **A rejection plus its revision in one change, or two revisions at once:** risks the `check-star-ledger.mjs:386` defect (superseded digests bound to `V3_LIBRARY.starIds[0]`).
- **None of this is CI-enforced today** (R-01).

---

## 7. Risks and blockers

Labels: **C** = confirmed defect, **H** = hypothesis, **E** = future enhancement.

| ID | Sev. | Type | Finding | Evidence | Impact | Mitigation |
|---|---|---|---|---|---|---|
| R-01 | **CRITICAL** | C | Hosted CI has not completed since 2026-10-25. 22 `workflow_dispatch` runs are queued and never started. The last completed PR run was a failure. About 48 merges (#242–#260) are unvalidated. | `gh run list --repo hptbee/b3_tuvi --limit 40` (verified by the lead) | Append-only ledger checks, research freeze, coverage floor, image smoke and the log-sentinel scan are **not enforced**. Every governance PR since 10-25 is unverified. | Diagnose the Actions quota, runners or disabled state; cancel the stale queued runs; re-run on `26a84933`; freeze release-affecting merges until green |
| R-02 | HIGH | C | The provenance rule (`RELEASE_GOVERNANCE_V2.md:185`, API request id) is stronger than the validator (`aiReleasePolicy.js:452,463,512`: non-blank string). The **one live release** `tu_vi` says it has no request id (`ai-reviews/tu_vi-bac0934f590e.json`). | lead verified | The public release rests on a basis that does not meet the written policy. Future approvals could repeat this. | Owner chooses: (a) amend to accept host-attested transcript or request-id evidence (the host does record `req_…` ids per the Sprint AC audit), or (b) enforce the request id in the validator and re-review `tu_vi`. Never back-fill ids. |
| R-03 | HIGH | C | The status-of-record roadmap is stale (AR §0), and `CHART_ONLY_RELEASE_READINESS.md` contradicts the code: it says there is no Dockerfile, no a11y scanner, range 1200–2199, and an echoing 404 (lines 13, 14, 24, 33). | §4; file lines | The owner decides on a false picture | Single status reconciliation PR (PR-2) |
| R-04 | MEDIUM | C | The public rate limiter is keyed on the socket with `trustProxy:false` (`app.js:28-31`). Behind nginx, all users share one 120/min budget. | `numerologyRateLimit.js:16-18`, `compose.staging.yml:40` | Site-wide denial of service from a few users once deployed | Trusted-proxy identity (as numerology's token mode), or move the limit to the edge |
| R-05 | HIGH (product) | C | The interpretation layer is Ref001-bound (exactly 119 units, `palaceDossiers.js:26`); P2 acceptance (1) and (3) unmet | §4 | No real user chart can get a coherent reading; risk of false "coverage" claims | Per-cell unit authoring with a coverage ledger (PR-6/7) |
| R-06 | MEDIUM | C | The V3 gateway evaluates only `matches[0]` per star+palace (`v3Runtime.js:30`) | lead verified | The second released unit in a cell is silently dropped | Evaluate all matches, or fail closed on >1 before the second release in a cell |
| R-07 | MEDIUM | C | T01 reports `calculationReadiness: READY` on BOUNDARY_UNCERTAIN natal dates. Only CONFLICTING closes it (`timeContext.js:338-339`). | probe 2031-05-01, 1967-07-20, 2054-05-20 | Violates T01 condition 2 once execution is enabled | Add the guard plus fixtures in the contract PR |
| R-08 | MEDIUM | C | `check-star-ledger.mjs:332` reads raw bytes; the CRLF checkout of `INTERPRETATION_EDITORIAL_POLICY.md` changes its hash. This fails locally on Windows. | run output | Local false FAIL, so Windows contributors may skip the check | `.gitattributes eol=lf` for pinned docs, or normalize like `readV3Text` |
| R-09 | MEDIUM | C | Calendar uncertainty does not gate the public Đại/Tiểu hạn overlay or the chart itself (F-02) | `PUBLIC_API_CONTRACT_V1.md:289` | Users born on 1,139 boundary days get confident period labels | Propagate certainty into the overlay; disclose it on the chart |
| R-10 | MEDIUM | H | Annual Nguyệt Đức is identical to Thái Tuế (from 子), while natal starts from 巳 | `thienDuc.js:47-48`, transcription line 13 | Possibly a wrong public placement | Page-image check of the juan-2 passage before any T-series use |
| R-11 | MEDIUM | C | Deploy smoke never calls `POST /api/contextual-interpretations`, `/released-interpretations/v3` or `/supporting-stars`, so the PII log-sentinel does not cover them | `deploy/smoke.mjs` | PII leakage in newer routes is undetected | Add them to the smoke test and sentinel |
| R-12 | MEDIUM | C | P6 has no structural disclosure for CONTESTED and convention results (it withholds them instead) | `v3Runtime.js:37` | Safe, but most real results can never be shown | Typed disclosure contract (E) |
| R-13 | LOW | C | `score: null` remains in the legacy public whole-chart payload (`interpretation/wholeChart.js:15`) | `publicApiContract.test.mjs:381` | A latent scoring field | Remove it in a breaking API version |
| R-14 | LOW | C | No frontend coverage floor; 3 pinned axe violations; contrast never automated | `coverage-baseline.json`, `a11y.axe.test.jsx:16-71` | A11y regressions | Fix A11Y-1..3; add a Playwright contrast check |
| R-15 | LOW | H | Birth data (name, DOB, hour) sits in the `/la-so?...` query string (`App.jsx:99-100`) | code | Persists in history and shared links | Use state or a hash fragment |
| R-16 | LOW | C | Root scratch scripts (`test.js`, `checkMinor.js`, `debug_chart.mjs`, `test_user_chart.mjs`, `check_db.mjs`) are stale (missing the leap argument) | files | Confusion | Delete them or move to `scripts/dev` |
| R-17 | LOW | H | `narrator.js` grounding checks ids but not release status, and has a timer leak; the module is unrouted | `narrator.js:30-78` | None today | Gate on release status before any routing |
| R-18 | INFO | C | Rule E is same-palace and single-level only (`applicability.js:317-318`) | code | Cross-palace overlaps are unmodelled | Design decision in P3 |
| R-19 | INFO | — | Production posture: no auth (none needed), open CORS, no TLS/HSTS/HTML CSP in the staging template, no deploy job, OD-CHART pending | `deploy/`, readiness doc | Not production-ready | OD-CHART plus an ops milestone |

No confirmed calculation-placement defect was found.

---

## 8. Recommended roadmap

### Strategy comparison

**A. Release a small number of fully governed contextual interpretations first.**
- **Pros:**
  - It exercises the entire policy/3 path end to end: review, record, revision, ledger, artifact, gateway, UI.
  - The path has been built but never used for V3. It already found real defects: R-02, R-06, `check-star-ledger.mjs:386`, R-08.
  - It produces the first real user-visible contextual text.
  - The units are already specified, reviewed once, and have digests.
- **Cons:**
  - The value per user is tiny. Four Ref001 cells match only charts with the same star in the same palace and the same conditions.
  - It risks over-investing in governance ceremony.

**B. Broaden P2 source completeness first.**
- **Pros:** it attacks the real value gap (14/168), and every later layer (P3–P5) depends on it.
- **Cons:**
  - Months of research behind an untested release path.
  - Its output has single-family, unauthenticated sources, so it can never exceed the "unverified" disclosure.
  - Hidden pipeline defects are discovered late, when there are dozens of units.

**Recommendation: A, time-boxed and minimal, then B as the main line, run as parallel workstreams.**
- A should be limited to *at most 2 units* and should not grow.
- Evidence: the four-record exercise already exposed four governance or runtime defects without publishing anything.
- The unit count is not the goal. Proving the path is, because B's output will need that same path.
- B must be **organized per cell (star × palace × conditions), not per chart.** The Ref001-per-chart organization is the structural reason coverage does not generalize (R-05).

### Workstreams

| Stream | Short term (0–4 weeks) | Medium term (1–3 months) | Long term |
|---|---|---|---|
| **W0 Ops** | R-01 CI restore; R-08 eol; R-04 limiter; smoke for new routes (R-11) | Real staging with TLS; deploy job; rollback rehearsal | Production launch (OD-CHART) |
| **W1 Governance** | Owner ruling on R-02; record 2 rejections; correct and re-review 2 approvals; fix `matches[0]` and `:386` | First V3 release (≤2 units); a recurring review cadence | Human or expert reviewer registration (currently empty) |
| **W2 Domain coverage** | 168-cell coverage ledger: units / NO_SOURCE / UNRESOLVED per cell, independent of Ref001 | Per-cell units for one palace across all 14 stars (suggest Mệnh, the highest user value); predicates `solo_host`, `day_night_birth`, VCD detection | All 12 palaces; supporting-star palace knowledge |
| **W3 Source authority** | Integrate the 33 located formation passages (H-02); page-image check for Nguyệt Đức (R-10) | A second witness family (a print edition) for the Mệnh cells; rights decision OD-01 | Expert verification programme |
| **W4 Synthesis** | Owner D-4/D-5 options brief (already exists) → decision | Palace synthesis method for one palace, generalized away from 119 units | Whole-chart synthesis; formation interpretation (after D-2) |
| **W5 Temporal** | Independent T01 contract review with the R-07 guard | Evaluator integration, behind DENIED | T02–T05 only after separate owner scopes |
| **W6 UX** | Calendar-uncertainty disclosure (R-09); a11y fixes | CONTESTED / convention disclosure contract (R-12) | Exports, i18n |

### Dependencies

- W1's first release depends on R-01, the R-02 ruling and the R-06 fix.
- W4 depends on owner D-4/D-5 and on W2 generalization.
- W5 execution depends on contract adoption, D-7 and R-07.
- W3 rights (OD-01) gates any expansion of verbatim-adjacent text.

### Definition of Done

**For any release:**
1. The digest-bound registered review is recorded with provenance that satisfies the *then-current* written policy.
2. Hosted CI is green on the merge commit, including the append-only check.
3. `--check` builders are clean.
4. The gateway serves the text only when APPLIES holds on an engine-cast positive fixture, and withholds it on a negative and an UNRESOLVED fixture.
5. No internal vocabulary appears in public prose.
6. Disclosure states source authentication and rights.

**For coverage:** a cell is "covered" only when it has a unit or an explicit NO_SOURCE/UNRESOLVED record, plus at least one positive and one negative witness. Counting units does not count as coverage.

### Independent verification requirements

- Engine-cast (not synthetic) fixtures for every released unit.
- A reviewer from a different session and profile than the author.
- Human or expert verification is required before any claim stronger than "AI-reviewed, source unverified".
- The calendar must keep its external DE441 oracle.
- Placement needs a second, independent oracle for the 15 untested supporting stars.

**User-visible result:**
- **Short term:** a trustworthy chart with honest uncertainty, plus 1–2 contextual readings.
- **Medium term:** a full Mệnh-palace reading for any chart.
- **Long term:** all palaces, then synthesis.

---

## 9. Next PR sequence

This is a recommendation only. None of these PRs is opened.

| # | PR | Scope | Done when |
|---|---|---|---|
| PR-1 | **ops: restore hosted CI** | Diagnose the queued runs; cancel the stale dispatches; re-run on `26a84933`; add `.gitattributes eol=lf` for hash-pinned docs (R-08) | A green CI run on `main`, including `check-star-ledger` |
| PR-2 | **docs: status reconciliation** | Update AR §0, `CHART_ONLY_RELEASE_READINESS.md` and `REFERENCE_CHART_001.md` §8 to code reality (R-03) | No contradiction with the code; docs links pass |
| PR-3 | **governance: provenance ruling** (owner-authored or owner-confirmed) | Amend `RELEASE_GOVERNANCE_V2.md:185` or enforce it; validator follows; disposition of `tu_vi` (R-02) | Validator and written rule agree; a test covers it |
| PR-4 | **release: record the Tham Lang and Thiên Lương rejections** | Genuine reports only; no revision in the same PR | The ledger has 2 rejected decisions; units are still WITHHELD; CI green |
| PR-5 | **fix(v3): gateway multi-match and V3 superseded-digest binding** | `v3Runtime.js:30`, `check-star-ledger.mjs:386`, with tests (R-06) | Negative tests for 2 records in a cell and 2 revisions at once |
| PR-6 | **content: revise Thiên Tướng / Quan Lộc** (and Vũ Khúc if needed) under the correction path the owner chose in PR-3; fresh review | New digest, new review, sentence-to-source mapping | Fresh registered review on the new digest |
| PR-7 | **research: 168-cell coverage ledger** | Unit / NO_SOURCE / UNRESOLVED per cell, sourced from the existing index; no new meaning | All 168 cells have a status; validator |
| PR-8 | **feat(v3): predicates `solo_host`, `day_night_birth`, `vo_chinh_dieu`** | Typed predicates, positive/negative/unknown fixtures | NEEDS_PREDICATE count is 0 for the targeted units |
| PR-9 | **fix(time): calendar-uncertainty gating** for the public overlay and the T01 natal operand (R-07, R-09) | Fixtures on 1967-07-20 and 2054-05-20 | Overlay and T01 report the uncertainty |
| PR-10 | **ops: limiter identity and smoke coverage** (R-04, R-11) | Trusted proxy and the new routes in the smoke test | Smoke plus sentinel cover the birth-data routes |

---

## 10. Product Owner decisions required

| Decision | Question | Blocks |
|---|---|---|
| **R-02 / provenance** | Accept host-attested transcript or request-id evidence (amend), or require the API request id inside the report? What happens to the current `tu_vi` release? | Every approval, including the existing one |
| **Correction path** | For approved-but-flawed text (Thiên Tướng), allow a revision without a rejection, or require recording the approval first? (Never invent a rejection.) | PR-6 |
| **OD-CHART** | Release as a chart-only product? | Production |
| **D-1** | Brightness profile (T1 vs Toàn Thư; unsourced rows) | Grade-conditioned clauses; display |
| **D-3** | Tứ Hóa table per school | Hóa-conditioned units |
| **D-4 / D-5** | Synthesis method; VCD borrowing | P4/P5 |
| **D-2** | Formation conflicts | P3 |
| **D-8a / SCOPE-1** | Base clause when a co-host is present | 44 nodes |
| **OD-01** | Rights posture for T1/V1/H1 | Any text expansion |
| **Reviewer governance** | Keep `NOT_APPROVED` for GPT reviewers (as recorded). Consider human or expert reviewer registration. | Escalation capacity |
| **T01 contract** | Independent adoption, kept separate from execution and publication | P7 |

---

## 11. Recommended KPIs

Keep these separate. **Do not combine them into one completion percentage.**

| Dimension | Metric | Denominator | Current | Limitation |
|---|---|---|---|---|
| Code implementation | Phases with a runtime module and passing tests | 8 (P0–P7) | P1–P7 have modules | Says nothing about scope |
| Domain specification | Cells with unit(s) or an explicit NO_SOURCE/UNRESOLVED | 168 major cells (and later, supporting) | 14 with units; no explicit ledger | Ref001-only today |
| Source verification | Units whose clause is located in ≥2 independent witness families | Specified units (119) | ≈0 (single family) | Independence is hard to prove |
| Applicability correctness | Units with an engine-cast positive and negative witness | Specified units | 39/119 have both (mostly synthetic) | Synthetic witnesses test rules, not reality |
| Editorial review | Digests with a recorded registered review | Candidate digests | V3 0/4; general 1/14 | AI review is not expert verification |
| Public release | Released records per library | Per artifact | 1/14, 0/12, 0/161, 0/4 | Says nothing about value |
| Production readiness | Green CI on `main`; readiness checklist items closed | Checklist items | CI **not running** | Checklist is stale (R-03) |
| User value | % of randomly cast charts with ≥1 applicable released reading in Mệnh | A random sample of N charts (e.g. 1,000) | ≈0 | Requires the sampling harness |

Also track open owner decisions (count and age) and the age of queued CI runs.

---

## 12. Evidence and references

### 12.1 Key files at `26a84933`

| Area | Files |
| --- | --- |
| Engine | `backend/src/engine/tuviRules.mjs`, `backend/src/engine/lunar.js` |
| Calendar | `backend/src/calendar/b3Calendar.js` |
| Time | `backend/src/time/*` |
| Interpretation V3 | `backend/src/knowledge/semantics/interpretationV3/{applicability,peers,p2*,p3Runtime,palaceDossiers,wholeChartDossier,temporal*,annualMa}.js` |
| V3 release gateway | `backend/src/knowledge/v3Release/v3Runtime.js` |
| Release policy | `backend/src/knowledge/stars/aiReleasePolicy.js` |
| App | `backend/src/app.js` |
| Frontend | `frontend/src/*` |
| Release artifacts | `backend/src/knowledge/stars/star-release.v2.json`, `supporting-star-release.v1.json`, `contextualRelease/contextual-release.v1.json`, `v3Release/v3-release.v1.json` |
| Reviewers and ledgers | `docs/knowledge/releases/ai-reviewers.json`, `authorized-reviewers.json`, `star-library-v2/ai-release-ledger.json` |
| Governance | `docs/tuvi/RELEASE_GOVERNANCE_V2.md`, `docs/planning/OD_*.md`, `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`, `TUVI_ACTIVE_ROADMAP.md` |
| Research | `docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json`, `v3-p2-ref001-star-specs/`, `v3-p4-palace-meaning-coverage/`, `full-knowledge-audit/` |
| Formations | `docs/knowledge/combination-research.json`, `backend/src/data/formulaV1.mjs` |

### 12.2 GitHub evidence

- PR #253 owner comment 6489809739; PR #257 (merge `2aee25d9`).
- `gh run list --repo hptbee/b3_tuvi --limit 40`: last completed `main` push 2026-10-25T13:46Z; 22 queued.

### 12.3 Lead re-verification of sub-agent claims

- Release counts (`grep "publication": "released"`).
- Empty `authorized-reviewers.json`.
- Formation decision counts.
- `KNOWLEDGE_RECORD_INDEX.json` metrics.
- The `tu_vi` provenance text.
- `v3Runtime.js:30` `matches[0]`.
- `palaceDossiers.js:26` 119-unit lock.
- `thienDuc.js` vs `tuviRules.mjs:235-236` Nguyệt Đức.
- `timeContext.js:338-339` CONFLICTING-only closure.
- CI run state.

### 12.4 Reproduction

```bash
git worktree add ../audit 26a849335ac2d038a6280c6c444f980f4c376a4d
cd ../audit/backend && npm ci && npm run test:unit
node scripts/buildV3Release.mjs --check
cd ../frontend && npm ci && npx vitest run
gh run list --repo hptbee/b3_tuvi --limit 40 --json status,conclusion,event,createdAt
```

---

## 13. Uncertainty and audit limitations

- **Sub-agent coverage.** Five AI sub-agents (same model family) did the broad reading. The lead re-checked key claims, but not every line reference. Sub-agent-only claims are marked with their file references; treat unchecked line numbers as M confidence.
- **Not run:** backend integration tests, E2E, mutation suites, P1 cohort parity, a Linux/LF `check-star-ledger` run (it is *inferred* to pass on LF).
- **No classical authority.** The audit has no expert or primary page-image access. Placement correctness is judged against standard mnemonics, not authenticated sources. The Nguyệt Đức issue is a hypothesis.
- **Provider request ids.** Their existence in host logs is reported by Sprint AC. This audit did not access host logs.
- **Inaccessible:** NAJ W1 images (HTTP 403, as recorded in the repo); Quanshu juan 1 and 3; a hosted CI result for any commit after 2026-10-25.
- **Sources in the repo.** Prior internal audits were used only as pointers. Every figure here was re-derived from artifacts or code where stated.

---

## 14. Final strategic recommendation

**Stop treating governance PRs as progress while CI is not running.**
1. Restore and re-validate CI first (days, not weeks).
2. Resolve the one policy-versus-validator contradiction that already affects a live release.
3. Push **at most two** V3 units through the full governed path. The purpose is to prove the path, not to grow coverage.
4. Then pivot the main effort to the real product gap: **a per-cell (not per-chart) P2 unit layer for one high-value palace across all 14 stars**, with the minimum predicates and an honest 168-cell coverage ledger.

Synthesis (P4/P5), formations (P3) and temporal meaning (P7) should wait for owner decisions D-4/D-5, D-2 and D-7 and for that generalized unit layer. Building more Ref001-shaped machinery before then adds rigor without adding user value.

Until a second source family and human verification exist, every public reading must keep the "AI-reviewed, source unverified" disclosure. The product should be marketed as an **accurate chart with a small, honestly labelled interpretive layer**, not as a complete reading.
