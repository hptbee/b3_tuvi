# Supporting placement C1 — identity, source variants and unadmitted rules

Baseline main: `54e7189a` (merged #369/#370). This audit adds source-bound regressions, **zero formulas/corrections**, no interpretation activation and no release changes. Agent 1's P2 registration/Xương–Khúc and Claude's Mệnh records are untouched.

| Candidate | Exact retained evidence | Engineering disposition |
| --- | --- | --- |
| Thiên Vu / 天巫 | modern iztro documentation capture `fortune/modern-minor/review-context.txt` L2551–2553 | Literal twelve-month proposal retained; absent from engine. Classical placement evidence not located in audited packets; profile admission pending. |
| Thiên Nguyệt / 天月 | same capture L2554–2556 | Same boundary; do not confuse with Thiên Việt / 天鉞 or different month/day/hour variants. |
| Âm Sát / 陰煞 | same capture L2557–2560 | Same boundary. No unsupported classical attribution or formula adoption. |
| Thiên Khôi / Thiên Việt | Tân Biên §8.10 `v3-p3-source-fixture-verification/evidence/t1-p11-khoi-viet.txt` L4–10; modern setup L2505–2510 | Canh differs: T1 Ngọ/Dần versus current Sửu/Mùi. Tân agrees Ngọ/Dần. Both literal tables retained; no majority vote or default change. Existing all-stem engine tests reused; new controls bind exact source variants. |
| Thiên Quý | Tân Biên §8.13 `v3-f01-final-placement-and-boundary-audit/evidence/n-t1-p12.txt` L7–11 | Reverse inclusive day count is explicit; “lùi lại” can mean retracing the preceding reverse traversal or absolute branch decrement. Current result uses endpoint +1; endpoint −1 remains a distinct unresolved reading. No correction justified. |
| Thiên Không / Địa Không | T1 §8.36 `v3-f01-supporting-placement-audit/evidence/k-t1-thien-khong.txt` L1–3; Ming `knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt` L60–63; Qing `juan2-palace/foundational-single-star-packet/derived-juan2.txt` L505–511 | Engine Thiên Không is birth-year Thái Tuế +1. Ming 天空 is Hợi backward by birth hour, matching engine Địa Không geometry. Qing mixes 天空 wording inside 地空 entry. Keep two identities even when colocated; do not transfer meanings, element claims or introduce a global alias. |

Paths in the table are under `docs/knowledge/research/`. Exact span/full-file LF hashes and literal independent tables are in `backend/test/fixtures/supportingIdentityEvidence.json`; it contains compact source references, not copied full transcripts. A correct hash proves retained bytes, not image authentication. Ming evidence is AI-only transcription. The modern missing-star verses are **not classical proof**, and their proposal tables cannot be used as a runtime profile.

## Executable verification

`node backend/test/supportingIdentityPlacement.test.mjs`: six tests, 6 PASS / 0 FAIL, exit 0 (0.200 s in the initial focused run). Registered with the existing backend runner. Tests cover:

- All 12 birth-year branches × 12 birth hours × both sexes, including distinct and colocated Không identities after normalization; unsupported historical aliases remain unknown.
- Every Khôi/Việt stem row, with separate T1/modern literal evidence and Canh discriminator.
- Thiên Quý source-reading controls and all 12 hours × 30 birthday positions; existing convention is tested, not proclaimed resolved.
- Three absent stars' literal modern month proposals, all-month catalog/chart nonadmission controls.
- Leap days14/15/16 and month12, invalid solar date and 1967-07-20 BOUNDARY_UNCERTAIN. Calendar algorithm/certification is reused, unchanged; no source or meaning authorization follows from a calculated position.

Existing `supportingPlacementOracle`, `supportingPlacementAxes` and `calculationAudit` remain the oracles for already covered placements; this cohort does not claim those stars as newly discovered. No browser, hosted CI, Docker or deployment work.

## Required next evidence

For each missing star: obtain an inspectable classical source/edition and exact placement passage, settle its applicable lunar-month/leap convention and source-profile authority, independently verify fixtures, then propose a separate narrow engine admission. A modern software agreement cannot fill those requirements. For Canh Khôi/Việt and Thiên Quý: a scoped source/Owner decision must identify the exact variant and affected records before changing defaults. For classical 天空: source image and naming decision are still needed; geometric agreement does not resolve textual identity.

General supporting meaning release stays **0/12**. The existing V3 artifact stays **23 RELEASED / 29 records**, with six withheld. None of these placement checks is interpretation VERIFIED, editorial approval or publication permission.

## Local regression evidence

Six canonical-runner files passed **52 tests, exit 0**, bounded two-worker pool **10.473 s**: `supportingIdentityPlacement`, `supportingPlacementOracle`, `supportingPlacementAxes`, `calculationAudit`, `supportingStarRoutes.integration` and `supportingStarRelease` (all under `backend/test/`, suffix `.test.mjs`). The new six-test file also passed independently during source/code review.

`node scripts/research/freeze-research.mjs --check`, `node scripts/research/validate-research.mjs`, `node backend/scripts/buildStarRelease.mjs --check`, `node backend/scripts/buildV3Release.mjs --check`, `node scripts/release/check-star-ledger.mjs`, `node scripts/check-doc-links.mjs` and `git diff --check`: **PASS, exit 0**, on the baseline above plus this proposed tree. The ledger was checked against the accepted main base, not an untrusted local bypass. Source review and independent implementation review completed; the Quý wording finding was corrected and independently rechecked. No remaining confirmed HIGH/MEDIUM finding. No full backend/frontend suite or hosted CI PASS is claimed.
