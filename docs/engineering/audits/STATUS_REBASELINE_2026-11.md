# Status rebaseline audit — November 2026 cycle

**Status:** evidence record for the rebaseline of [CURRENT_STATUS](../../planning/CURRENT_STATUS.md) and [MASTER_ROADMAP](../../planning/MASTER_ROADMAP.md).

- **Baseline:** `main` `351d146acf614fba0ffb4a1d1d5e8e48bbd330b0` (2026-10-31, after #334). There were no open PRs when the audit started.
- **Previous baseline:** `26a84933` (2026-10-29), with review corrections at `3f9f01a4`.
- **Window audited:** merged PRs #262–#334.
- **Author:** Lead C, an AI agent (Claude Opus 5.5, `claude-opus-5-5`).

**This audit is not authority.** It is not an owner decision, an adoption, an editorial approval, expert verification or release permission. It changes no code, research, ledger or release artifact.

**Out of scope.** Domain activation packages are being prepared separately in `docs/planning/DOMAIN_ACTIVATION_PACKAGES_2026-11.md`. That file is referenced here by path only: it was not on `main` at this baseline, and nothing here depends on it.

## 1. Method

The audit uses only these kinds of evidence:
- merged code on `main`;
- committed release artifacts and ledgers;
- commands run during this audit on `351d146a` (§2);
- committed QA, handoff and decision documents, each cited by path and line;
- read-only GitHub API responses taken during the audit.

Some evidence was not reproduced here:
- A claim taken from a QA report is marked with that report's tested SHA. None of those reports tested `351d146a`.
- `backend/scripts/m3DomainContractMetrics.mjs` was **not re-run**. This worktree has no `node_modules` (the run failed with `ERR_MODULE_NOT_FOUND: ajv`). Its numbers are cited from their committed record, `docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md:139-159`.

Implementation, testing, adoption and publication are kept as separate axes. Implemented never means released.

## 2. Commands run on `351d146a`

| Command | Result |
| --- | --- |
| `node backend/scripts/buildStarRelease.mjs --check` | exit 0. `star-release.v2.json` up to date (**1 released, 13 withheld**). `supporting-star-release.v1.json` up to date (**0 released, 12 withheld**). Policy `b3-release-policy/3`. |
| `node backend/scripts/buildV3Release.mjs --check` | exit 0. All 4 records `WITHHELD`, reason `AI_NO_DECISION`. |
| `node backend/scripts/buildContextualRelease.mjs --check` | exit 0. `contextual-release.v1.json` up to date (**0 released, 161 withheld**). |
| `node scripts/release/check-star-ledger.mjs` | exit 0. `star release ledger checks PASSED (base 351d146a…)`. |
| `node scripts/research/eol-correction-readiness.mjs` | `liveConfigState: APPLIED`, no problems. Real checks a, b, c and g PASS. Its banner reads `NOT_READY`, because the tool was built to grade a *pending* correction and the correction is now applied. |
| `ls docs/knowledge/releases/star-library-v2/ai-reviews/` | 3 reports, all `tu_vi` (`99b7f5b1`, `bac0934f`, `c1dfb41c`). No other library has an `ai-reviews/` folder. |
| `gh api repos/hptbee/b3_tuvi/actions/permissions` | `{"enabled":false}` |
| `gh run list` | 23 queued `workflow_dispatch` runs. The last completed run is 2026-10-25, a `pull_request` run on `06ea87eb` that concluded `failure`. |
| `git log --format=%G?` and `git verify-commit 783bd7a6` | `783bd7a6` (#334 content) is `G`: a good SSH ed25519 signature for `hptbee@gmail.com`. Merge `351d146a` is `E`, a web-flow signature that cannot be checked locally. The agent commits `44adc931` and `9c62d46c` are `N`. |
| `gh api repos/hptbee/b3_tuvi/commits/783bd7a6` | `verification.verified: true`, `reason: "valid"` |
| `gh api users/hptbee/ssh_signing_keys` | 1 key, `ssh-ed25519`, not an `sk-` hardware key. Created 2026-10-31T21:31:43+07:00. |
| `gh issue view 332` | "Adopt OD-RESEARCH-FREEZE-EOL-01", author `hptbee`, still OPEN |
| `node backend/scripts/m3DomainContractMetrics.mjs` | **NOT_RUN** (missing dependencies; see §1) |

## 3. Pin check

The SHA-256 of each document was searched for across `docs/`, `backend/`, `scripts/`, `deploy/` and `.github/`:

| Document | SHA-256 | Pinned by | Action |
| --- | --- | --- | --- |
| `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md` | `dc7d0a5f…bcd8` | **8 files:** `v3-f01-independent-placement-audit/evidence/input-pins.json`, `v3-p4-ref001-palace-dossiers/palace-dossiers.json`, `v3-p5-domain-completeness/input-pins.json`, `v3-p6-editorial-presentation/editorial.json` and `…/evidence/input-pins.json`, `v3-p6-release-candidate-pilot/candidate.json` and `…/evidence/input-pins.json`, `v3-p7-temporal-domain/input-pins.json` | **Not edited.** Its phase acceptance criteria stay as written; phase status is reported in CURRENT_STATUS. |
| `docs/planning/CURRENT_STATUS.md` | `3b92cf0d…b5ee` (before this PR) | none | Edited |
| `docs/planning/MASTER_ROADMAP.md` | `1519e8cb…225b` (before this PR) | none | Edited |

## 4. Milestones M0–M8

"Previous doc state" means `MASTER_ROADMAP.md` at `351d146a`, which still carried the 2026-10-29 text.

| Milestone | Previous doc state | Verified state | Evidence | Remaining gate |
| --- | --- | --- | --- | --- |
| **M0** Evidence-producing CI | Actions disabled; CRLF fix and ci-scope alignment to do | **PARTIAL.** Engineering tasks 3 and 4 are done. Hosted CI has never run since 2026-10-25. | Checker LF-normalizes every read: `scripts/release/check-star-ledger.mjs:69` (`lf`), used at :338-385. Image scope is derived from Docker `COPY`: `.github/scripts/ci-scope.mjs:26-111`, tests `.github/scripts/ci-scope.test.mjs:216,233,253` (#304). Actions `enabled:false`; 23 queued runs (§2). | ADMIN re-enables Actions and checks minutes. Then a hosted PASS on the exact `main` head. |
| **M1** Governance integrity | Provenance decision, digest map, gateway and correction path open | **PARTIAL.** Engineering tasks 2 and 3 are done. Policy tasks 1 and 4 are unadopted. | Per-record superseded map: `backend/src/knowledge/v3Release/v3Revisions.js:7,23,29`; `check-star-ledger.mjs:195,354-391`; test `check-star-ledger.test.mjs:164-170`. Gateway returns `not_evaluable` on more than one match: `v3Runtime.js:50`. All M1 decision documents are proposals or recommendations: `OD_RELEASE_PROVENANCE_OPTIONS.md:3`, `OD_M1_GOVERNANCE_CLOSURE.md:3`, `OD_M1_ATTESTATION_DECISION.md:3`, `OD_M1_REVISION_3_1_ADOPTION_PACKAGE.md:3`, `OD_M1_GOVERNANCE_DECISION_MATRIX.md:3`, `OD_M1_FINAL_DECISIONS.md:3,209`. Policy is still `b3-release-policy/3` (`backend/src/knowledge/starContent.js:22`). Validator still accepts any non-empty `provenanceEvidence` (`aiReleasePolicy.js:452,512`). OA-1 tooling exists (`scripts/trust/verify-owner-range.mjs`, `oa1-adapter.mjs`, `trust-roots.json`); `run-at-base.mjs` is not wired into CI (`OD_M1_FINAL_DECISIONS.md:201,221,231`). | Owner adopts OA-0 and OA-1, then the provenance rule and revision 3.1 (or another evidence type), and decides the `tu_vi` disposition and the correction path. ENG wires E-2 (base-code validators). |
| **M2** One governed V3 release | Not started; prerequisite PR needed | **BLOCKED.** The engineering prerequisite PR (step 1) is built. Overall readiness is `PREREQUISITES_INCOMPLETE`; nothing is released. | `docs/engineering/M2_VU_KHUC_RELEASE_READINESS.md:9` (`PREREQUISITES_INCOMPLETE`). Engineering gates 4, 5, 8 and 9 pass (`:22-27`). V3 ledger `aiVerification: []` for all 4 records (`docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json:12,26,40,54`). Builder: 4 `WITHHELD` (§2). | Provenance rule (M1); recorded rejection before revision digest `8a5a0e82…` (`v3Revisions.js:15-18`); owner correction path K1a; fresh separate-session review; V3-P6 layer-sequencing ruling; hosted CI; editorial rewrite of the current text (`readiness :20-30,50-59`). |
| **M3** Per-cell P2 coverage | 119 Ref001 units; 0 engine-cast witnesses; predicates absent | **PARTIAL (private).** 313 new Mệnh units are compiled privately with 1,437 engine-cast witnesses. The public and P4 paths are still Ref001. Domain decisions are AI-recommended; none is adopted. | Ledger (research-only, stale for the waves): `docs/knowledge/research/v3-p2-cell-coverage-ledger/README.md:45,60-82`. Wave 1: 104 units, 386 casts on 124 charts (`M3_WAVE1_INTEGRATION_HANDOFF.md:12-16,110,121-122`). Wave 2: 209 units, 1,051 casts on 372 charts (`M3_WAVE2_INTEGRATION_HANDOFF.md:22-26,122,134`). Cross-wave: 610 handles (`M3_CROSS_WAVE_BENCHMARK.md:3,14`). Ref001 seed still used: `M3_P2_ENGINE_GENERALIZATION.md:5`; `palaceDossiers.js:6,15`; `v3Execution.js:4,11`. No named predicate is enabled (`M3_PREDICATE_READINESS.md:14`). Authority is closed: `domainContracts/authority.js:35` (`TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze([])`). The 4 adoption files are `*.adoption.proposed.json`, status `PROPOSED_NOT_ADOPTED`. | Owner adoption of D-8, D-1/D-6, D-3 and D-8a under OA-1; trusted base (E-2); regenerate the 168-cell ledger to include the waves; wire the per-cell corpus into P2/P4; authoring for the 141 cells that have no units (27 distinct cells have units; ledger not regenerated). |
| **M4** Calendar and time correctness | Tasks 1, 2, 4 and 5 open; task 3 done | **DONE (engineering scope).** One residual note below. | Overlay `b3.time-overlay/2` with `natalCalendar`: `backend/src/time/timeEngine.js:11,17-18`. Modern Đại/Tiểu hạn blocked on `BOUNDARY_UNCERTAIN`: `modernMajor.js:99`, `modernMinor.js:45`. Contract: `PUBLIC_API_CONTRACT_V1.md:370-384` (#270). T01 readiness requires `COMPUTED`: `temporalClauseReadiness.js:12,31`. V3 gateway closes when certainty is not `COMPUTED`: `v3Runtime.js:43`. 17 supporting stars asserted by a source oracle: `backend/test/supportingPlacementOracle.test.mjs` (#282, `SUPPORTING_PLACEMENT_VERIFICATION.md:1-9`). Nguyệt Đức `VERIFIED_CORRECT`. | Note: the overlay matches `BOUNDARY_UNCERTAIN` exactly, while the gateway uses `!== 'COMPUTED'`. Thiên Vu, Thiên Nguyệt and Âm Sát are unplaced; Thiên Quý is ambiguous. The Lưu Hà default (#281) is AI-recorded, with no owner-account confirmation (`OD_CALC_LH_01_DECISION_RECORD.md:5`). |
| **M5** Formations and interactions | Needs D-2 and M3 | **PARTIAL (private, unwired).** The engine and adapter are built; interpretation is held. | `backend/src/knowledge/semantics/formationsV3/index.js:1` (private), with 7 definitions (`definitions.js:69-185`) (#308). `m5P3Adapter/` is unwired (`M5_P3_ADAPTER_HANDOFF.md:4,18-19`). 13 real-chart witnesses; 8,064 cohort outcomes with 0 disagreements (`backend/test/m5P3RealWitnesses.test.mjs`; recorded in `M5_P3_ADAPTER_HANDOFF.md:155-166`). Legacy P3 still forces UNRESOLVED (`p3Runtime.js:111-112`). D-2 is `RECOMMENDED_PENDING_OWNER_ADOPTION` (`D2_FORMATION_AUTHORITY_CONTRACT.md:3`). | D-2 owner adoption; independent witnesses for FD-03 and FD-05 (no real-chart positive); explicit cross-palace Rule E; 0 pinned cross-registry relations. |
| **M6** Palace and whole-chart synthesis | Needs D-4, D-5, M3 and M5 | **PARTIAL (private evidence only).** Every path is `method: NONE`; nothing is wired. | M6 evidence `/1` (`M6_PRIVATE_EVIDENCE_HANDOFF.md:3-7`) (#316). Successor `/2`, 774 references (`M6_SUCCESSOR_HANDOFF.md:7,17`) (#323). Unified evidence `/1` (#324) and `/2` (`backend/private/unifiedEvidenceV2/`; `UNIFIED_EVIDENCE_V2_HANDOFF.md:5,170`) (#330). Inert D-2/D-4/D-5 modules (`domainContracts/d245Contracts.js:1-7,19`) (#329). D-4 and D-5 are recommended only (`D4_SYNTHESIS_METHOD_CONTRACT.md:3`, `D5_VO_CHINH_DIEU_CONTRACT.md:3`). `score: null` remains (`backend/src/interpretation/wholeChart.js:15`). | D-4 and D-5 adoption; units for Thân cư Mệnh, Chủ Mệnh and Chủ Thân; versioned removal of `score`. |
| **M7** Temporal T01 | Contract review and adoption pending | **PARTIAL.** Contract verified; not adopted; execution `DENIED`. | `temporalClauseReadiness.js:29-31` (`PROPOSED_NOT_ADOPTED`, `DENIED`, `WITHHELD`). `temporalCanonicalProposal.js:47`. `M7_T01_CONTRACT_VERIFICATION.md:5-7` (#299). Private Tết helper `backend/src/calendar/b3TetDate.js:1` (#288). Scope `SCOPE_APPROVED_CONTRACT_PENDING` (`OD_P7_T01_SCOPE_DECISION.md:87`). | Owner contract adoption (conditions 1 and 5; D-T01-1/3/3b/4); Rule E integration (`BLOCKED_BY_M3_M5`); public T01 also waits for P4/P5. |
| **M8** Production readiness | Needs OD-CHART; staging, rate limit, smoke, query string, axe | **PARTIAL.** Smoke and sentinel coverage for the 3 routes is done locally; everything else is open. | `deploy/smoke.mjs:228-277`; `backend/test/httpSecuritySmoke.integration.test.mjs` (#309). Sentinel in `ci.yml:272-287`, never run hosted. Public limiter `trustProxy:false` (`backend/src/app.js:28-30`); `compose.staging.yml:40`; `nginx.conf:93`. Birth data in query string (`frontend/src/App.jsx:126-130`). Axe A11Y-1..3 pinned (`frontend/src/a11y.axe.test.jsx:60-79`). OD-CHART `OWNER_DECISION_PENDING` (`OD_CHART_DECISION_RECORD.md:3`). Performance #328: snapshot/digest speed-ups, byte-equivalent, cold init about −50% (`PERFORMANCE_OPTIMIZATION_2026-11.md`). | OD-CHART; real staging with TLS, HSTS and CSP; proxy identity; deploy and rollback; birth data out of the URL; axe fixes and contrast check. |

## 5. Separate metrics

Never add these together.

| Metric | Value | Denominator | Evidence |
| --- | --- | --- | --- |
| Research passages located | 167 | 168 major cells | Ledger README:60-82 |
| Authored V3 units | 119 Ref001 + 313 Mệnh waves (104 + 209) | n/a | Wave handoffs :12-16 / :22-26 |
| Cells with authored units | 27 distinct: the 14 Ref001 cells across 10 palaces (ledger), plus the 14 `menh:*` wave cells, minus 1 overlap (`menh:thien_phu`). 141 cells have no units. The ledger is not regenerated. | 168 | Ledger README:45; `cell-ledger.generated.json` |
| Compiled M3 units (private) | 303 compiled (313 registered; 5 archived per wave) | 313 | `M3_DOMAIN_CONTRACT_RUNTIME.md:145-148` |
| Engine-cast witness observations | 1,437 on 496 distinct charts (previous doc: 0) | n/a | `M3_DOMAIN_CONTRACT_RUNTIME.md:139-141` |
| Verified applicability, gate closed (positive and negative engine-cast witness) | 17 verified, 3 partial, 20 positive-eligible | 303 compiled | `M3_DOMAIN_CONTRACT_RUNTIME.md:145` |
| Verified applicability, **simulated** all decisions (test-only capability) | 46 verified, 11 partial, 57 eligible; 53/35/88 with simulated R6 approval | 303 | `M3_DOMAIN_CONTRACT_RUNTIME.md:146-148`; "never adoption" `:158` |
| Owner decisions adopted since the 2026-10-29 baseline, research and CI | **1**: OD-RESEARCH-FREEZE-EOL-01 R-1, applied in owner-signed `783bd7a6` (#334). Owner identity is `OWNER_IDENTITY_UNVERIFIABLE` until OA-0/OA-1 (§6). Earlier standing decisions (OD-IR-01, OD-REL-01..04, OD-P2-01..04, OD-P7-T01-SCOPE-01) are unchanged. | n/a | `scripts/research/research-ci.config.json:319-356`; §2 |
| Adopted authority, domain decisions | **0** | D-1…D-8a, D-2/D-4/D-5, T01 contract | `authority.js:35`; `docs/planning/adoption/*.adoption.proposed.json` |
| AI-recorded, not owner-confirmed | OD-CALC-LH-01 (Lưu Hà default, in code) | n/a | `OD_CALC_LH_01_DECISION_RECORD.md:5` |
| Recorded AI review decisions | 3, all `tu_vi` | n/a | §2 |
| Released records | 1/14 general, 0/12 supporting, 0/161 contextual, 0/4 V3 | per artifact | §2 builder `--check` |
| Production readiness | Not ready: no hosted CI, no staging, OD-CHART open | n/a | §4 M0, M8 |
| Latest full local backend run | 273/273 files, 1,943 cases, 0 fail, on QA tree `6169df95` (main `ecad6c3f`). Not on `351d146a`. | n/a | `INDEPENDENT_TRUST_INTEGRATION_QA_2026-10-31.md:5,17` |

## 6. Trust caveats

**Hosted CI.** Actions is disabled, so no claim in the CURRENT_STATUS or MASTER_ROADMAP rebaseline rests on a hosted run. The QA reports state the same: `FINAL_MAIN_HEAD_QA_2026-10-31.md:281`, `FINAL_INTEGRATION_DELTA_QA_2026-10-31.md:166`, `INDEPENDENT_TRUST_INTEGRATION_QA_2026-10-31.md:126`.

**OA-0 is not met.** Agents still act through the owner's `hptbee` credentials (`OD_M1_FINAL_DECISIONS.md:29,41`). The owner's signing key also sits in the same Windows account that the agents run in. That caveat comes from the orchestrator's brief for this rebaseline; it is not recorded elsewhere in the repository. Three consequences:
- The `783bd7a6` signature verifies, but it does not prove that the human owner, rather than an agent, signed it.
- OA-1 asks for the key to be hardware-backed or kept off the agent host (`OD_M1_FINAL_DECISIONS.md:49,193`). The registered key is a plain `ssh-ed25519`.
- `authorizedBy` is a syntax check only (F1, `OD_M1_FINAL_DECISIONS.md:201`).

R-1 is counted as **applied**, in the owner-signed commit the runbook asked for. The runbook says that, without OA-0 and OA-1, the result must be recorded as `OWNER_IDENTITY_UNVERIFIABLE` (`OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md:19`). It is recorded that way here, in CURRENT_STATUS and in MASTER_ROADMAP.

**Stale R-1 wording.** `OD_RESEARCH_FREEZE_EOL_CORRECTION.md:3,100` and `OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md:3` still say PROPOSED and RECOMMENDED. They are not edited here; CURRENT_STATUS records the applied state. Issue #332 is still open.

**Activation trust is open.** E-2, T1, C1, F1, CO-1 and X1 remain (`OD_M1_FINAL_DECISIONS.md:201,221,229`; `INDEPENDENT_TRUST_INTEGRATION_QA_2026-10-31.md:44,98-110`).

## 7. Stale documents found (not edited)

| Document | Stale claim | Fact |
| --- | --- | --- |
| `docs/engineering/quality/SUPPORTING_PLACEMENT_VERIFICATION.md:9`, `docs/engineering/TEST_FIXTURES.md:37` | #281 "open / not merged" | #281 merged 2026-10-30 |
| `OD_RESEARCH_FREEZE_EOL_CORRECTION.md:3,100`; runbook `:3` | R-1 proposed | Applied in `783bd7a6` |
| `v3-p2-cell-coverage-ledger` | UNIT_AUTHORED 14 cells | Frozen research; it does not include the waves. Regeneration is a research task. |

## 8. Review

A fresh reviewer (model `opus`, run in the foreground) checked every status claim in this file, CURRENT_STATUS and MASTER_ROADMAP against the cited evidence. Its findings and the fixes are recorded in the PR description.
