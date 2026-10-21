# Codex handoff: semantic diagnostics (F)

**AI engineering handoff (model `claude-opus-5-5`), landed on `claude/semantic-engine-v1` (`3bb24ae`); review fixes on `claude/se-diagnostics-fix`, 2026-10-21.** Nothing here is an owner decision, approval, Source Review score or release. Every scenario qualifier is `inactive`, no brightness profile is approved, and R-CO / R-ZONE are not defaults. Purpose: give Codex enough to build **independent** oracles for the diagnostics runner without reading its code. Design: [F_DIAGNOSTICS.md](F_DIAGNOSTICS.md).

## 1. Contracts and versions

| Contract | Version | Where |
| --- | --- | --- |
| Diagnostics gate | `internal-semantic-diagnostics/v1` (`DIAGNOSTICS_GATE`) | `backend/src/knowledge/semantics/diagnostics.js` |
| Record label | `EXPERIMENTAL_NOT_APPROVED` | every record |
| Scenario file | `semantic-scenario/v1` | `backend/src/knowledge/semantics/scenarios/<claimId>.json` |
| Report | `semantic-diagnostics-report/v1` | `docs/engineering/semantic-engine/diagnostics-report.json` |
| Condition engine | `semantic-condition/v1` (13 Sprint 3B operators plus `host_stars`; resolver op `brightness_in`) | [A_CONDITION.md](A_CONDITION.md) |
| Qualifiers | six kinds, `activation` `inactive` or `approved`, source-scoped `precedence` | [B_QUALIFIERS.md](B_QUALIFIERS.md) |
| Brightness profiles | `brightness-profile/v1`; `w2-iztro-juan2` version 1 (SOURCE_TABLE, registered, **unapproved**) | [D_BRIGHTNESS.md](D_BRIGHTNESS.md) |
| Cohort | `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`, 1152 charts, input sha256 `832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630` | `fixedCoverageInputs()` in `backend/scripts/interpretationApplicability.mjs` |

Call: `runClaimDiagnostics(claimId, normalizedChart, { enabled: true, scenarios, profiles })`. Anything other than an own `enabled: true` returns `{ enabled: false, gate }` and does no work. Tuples are `YYYY-MM-DD hH gG` (solar date, hour 0-23, gender 1 male or -1 female). The chart is cast exactly as in `interpretationApplicability.mjs` (`solarToLunar`, `calculateTuVi`, `normalizeChart({ input: {}, lunarInfo, tuviInfo })`).

Oracle rules an independent implementation should reproduce:

1. `fires` counts charts whose `hypotheticalApplicability` is `APPLIES`. `comparison` is `UNRESOLVED` whenever the applicability is `UNRESOLVED`; otherwise `SAME`, `GAINED` or `LOST` against the runtime `eligible` flag.
2. `REPLACES_CONDITION_TREE`: the reading condition replaces the stored tree, which overrides only `conditions_not_met`. Any other runtime reason forces `NOT_APPLICABLE` (`NON_CONDITION_GATE_FAILED`). A runtime `conditions_not_evaluated` with no other reason (data-integrity failure) forces `UNRESOLVED` (`RUNTIME_CONDITIONS_NOT_EVALUATED`). `CONJOINS_RUNTIME_GATE` (#1 only): the full runtime gate must hold, then the reading condition and qualifiers decide.
3. Qualifiers (hypothetical view, all inactive): a determinate exclusion (EXCLUSION with condition MATCH, or ALTERNATIVE_CASE MATCH with `ALTERNATIVE_OVERRIDES`) gives `EXCLUDED`. Otherwise any unresolved qualifier gives `UNRESOLVED`. `BASE_PREVAILS` only adds a note.
4. `brightness_in` on an unapproved profile is `UNRESOLVED` (`PROFILE_NOT_APPROVED`). There is no fallback profile. The leaf is bound to the scenario's `sourceEdition` (passed as `expected`; another edition gives `PROFILE_MISMATCH`), and a folded W2 cell needs the fold inference `INF-W2-FOLD-01` covered by the approval (`FOLD_NOT_APPROVED` otherwise).
5. An unrepresentable reading is `UNRESOLVED` on every chart.

## 2. Scenario ids

| # | Claim | Palace | Composition | Baseline | Representable readings | Not representable |
| --- | --- | --- | --- | --- | --- | --- |
| #1 | `interp-tu-phu-dong-cung-giap-menh` | `menh` | CONJOINS_RUNTIME_GATE | `I1-A` | `I1-A`, `I1-B4`, `I1-B6`, `I1-C4`, `I1-C6`, `I1-D4`, `I1-D6`, `I1-X` | - |
| #2 | `interp-quanshu-tai-bach-tu-vi-four-adverse-host` | `tai_bach` | REPLACES_CONDITION_TREE | `I2-A` | `I2-A`, `I2-B`, `I2-C`, `I2-C2`, `I2-D4`, `I2-D6`, `I2-E4`, `I2-E6`, `I2-Z6` | - |
| #7 | `interp-quanshu-quan-co-cu-mao-host` | `quan_loc` | REPLACES_CONDITION_TREE | `I7-A` | `I7-A`, `I7-B6`, `I7-B4`, `I7-Bz` | `I7-G` (year_stem) |
| #9 | `interp-quanshu-no-boc-thien-luong-host` | `no_boc` | REPLACES_CONDITION_TREE | `9A` | `9A`, `9B`, `9C`, `9D` | - |
| #12 | `interp-quanshu-huynh-de-tu-vi-host` | `huynh_de` | REPLACES_CONDITION_TREE | `12A` | `12A`, `12B-host`, `12B-hostTK`, `12B-tptc`, `12C-host`, `12C-hostTK`, `12C-tptc` | - |
| #13 | `interp-quanshu-phu-the-thien-luong-host` | `phu_the` | REPLACES_CONDITION_TREE | `13A` | `13A`, `13B-host`, `13B-hostTK`, `13B-tptc`, `13C-host`, `13C-hostTK`, `13C-tptc`, `13G-neutral`, `13G-keep` | `13G-male`, `13G-male+B-host` (owner_sex) |
| #14 | `interp-quanshu-phu-the-thien-tuong-host` | `phu_the` | REPLACES_CONDITION_TREE | `14A` | `14A`, `14B-host`, `14B-hostTK`, `14B-tptc`, `14C-host`, `14C-hostTK`, `14C-tptc`, `14G-neutral`, `14G-keep`, `14V`, `14L`, `14T`, `14P-T`, `14P-L` | `14G-male`, `14G-male+B-host`, `14P-T+male` (owner_sex) |

Each reading also carries `dependsOnDecisions` (register ids), `adjudicationRef` (a JSON pointer into the adjudication file) and the witness tuples copied from the adjudication JSON.

## 3. Expected outcomes (1152-chart cohort)

"Expected" is copied from the adjudication JSON (`firesBefore -> firesAfter`; notes from `alternativeCaseNoteFires`). "Fires" and `+ / - / ?` (GAINED / LOST / UNRESOLVED against runtime) are this runner. Parity `MATCH` is exact. `BOUNDED_UNRESOLVED` means `fires <= firesAfter <= fires + unresolved`. `NOT_REPRESENTABLE` means no evaluation.

| # | Reading | Representable | Fires | + / - / ? | Notes (computed / expected) | Expected | Parity |
| --- | --- | --- | --- | --- | --- | --- | --- |
| #1 | `I1-A` | yes | 2 | +0 / -0 / ?0 | - | 2 -> 2 | MATCH |
| #1 | `I1-B4` | yes | 2 | +0 / -0 / ?0 | - | 2 -> 2 | MATCH |
| #1 | `I1-B6` | yes | 2 | +0 / -0 / ?0 | - | 2 -> 2 | MATCH |
| #1 | `I1-C4` | yes | 2 | +0 / -0 / ?0 | - | 2 -> 2 | MATCH |
| #1 | `I1-C6` | yes | 2 | +0 / -0 / ?0 | - | 2 -> 2 | MATCH |
| #1 | `I1-D4` | yes | 0 | +0 / -2 / ?0 | - | 2 -> 0 | MATCH |
| #1 | `I1-D6` | yes | 0 | +0 / -2 / ?0 | - | 2 -> 0 | MATCH |
| #1 | `I1-X` | yes | 0 | +0 / -2 / ?0 | - | 2 -> 0 | MATCH |
| #2 | `I2-A` | yes | 22 | +0 / -0 / ?0 | - | 22 -> 22 | MATCH |
| #2 | `I2-B` | yes | 28 | +6 / -0 / ?0 | - | 22 -> 28 | MATCH |
| #2 | `I2-C` | yes | 34 | +12 / -0 / ?0 | - | 22 -> 34 | MATCH |
| #2 | `I2-C2` | yes | 34 | +12 / -0 / ?0 | - | 22 -> 34 | MATCH |
| #2 | `I2-D4` | yes | 11 | +0 / -11 / ?0 | - | 22 -> 11 | MATCH |
| #2 | `I2-D6` | yes | 11 | +0 / -11 / ?0 | - | 22 -> 11 | MATCH |
| #2 | `I2-E4` | yes | 5 | +0 / -17 / ?0 | - | 22 -> 5 | MATCH |
| #2 | `I2-E6` | yes | 5 | +0 / -17 / ?0 | - | 22 -> 5 | MATCH |
| #2 | `I2-Z6` | yes | 72 | +50 / -0 / ?0 | - | 22 -> 72 | MATCH |
| #7 | `I7-A` | yes | 18 | +0 / -0 / ?0 | - | 18 -> 18 | MATCH |
| #7 | `I7-B6` | yes | 14 | +0 / -4 / ?0 | - | 18 -> 14 | MATCH |
| #7 | `I7-B4` | yes | 14 | +0 / -4 / ?0 | - | 18 -> 14 | MATCH |
| #7 | `I7-Bz` | yes | 1 | +0 / -17 / ?0 | - | 18 -> 1 | MATCH |
| #7 | `I7-G` | no (year_stem) | - | ?1152 | - | 18 -> 16 | NOT_REPRESENTABLE |
| #9 | `9A` | yes | 92 | +0 / -0 / ?0 | - | 92 -> 92 | MATCH |
| #9 | `9B` | yes | 74 | +0 / -18 / ?0 | - | 92 -> 74 | MATCH |
| #9 | `9C` | yes | 92 | +0 / -0 / ?0 | 18 / 18 | 92 -> 92 | MATCH |
| #9 | `9D` | yes | 70 | +0 / -22 / ?0 | - | 92 -> 70 | MATCH |
| #12 | `12A` | yes | 88 | +0 / -0 / ?0 | - | 88 -> 88 | MATCH |
| #12 | `12B-host` | yes | 45 | +0 / -43 / ?0 | - | 88 -> 45 | MATCH |
| #12 | `12B-hostTK` | yes | 38 | +0 / -50 / ?0 | - | 88 -> 38 | MATCH |
| #12 | `12B-tptc` | yes | 15 | +0 / -73 / ?0 | - | 88 -> 15 | MATCH |
| #12 | `12C-host` | yes | 88 | +0 / -0 / ?0 | 43 / 43 | 88 -> 88 | MATCH |
| #12 | `12C-hostTK` | yes | 88 | +0 / -0 / ?0 | 50 / 50 | 88 -> 88 | MATCH |
| #12 | `12C-tptc` | yes | 88 | +0 / -0 / ?0 | 73 / 73 | 88 -> 88 | MATCH |
| #13 | `13A` | yes | 96 | +0 / -0 / ?0 | - | 96 -> 96 | MATCH |
| #13 | `13B-host` | yes | 56 | +0 / -40 / ?0 | - | 96 -> 56 | MATCH |
| #13 | `13B-hostTK` | yes | 50 | +0 / -46 / ?0 | - | 96 -> 50 | MATCH |
| #13 | `13B-tptc` | yes | 11 | +0 / -85 / ?0 | - | 96 -> 11 | MATCH |
| #13 | `13C-host` | yes | 96 | +0 / -0 / ?0 | 40 / 40 | 96 -> 96 | MATCH |
| #13 | `13C-hostTK` | yes | 96 | +0 / -0 / ?0 | 46 / 46 | 96 -> 96 | MATCH |
| #13 | `13C-tptc` | yes | 96 | +0 / -0 / ?0 | 85 / 85 | 96 -> 96 | MATCH |
| #13 | `13G-neutral` | yes | 96 | +0 / -0 / ?0 | - | 96 -> 96 | MATCH |
| #13 | `13G-keep` | yes | 96 | +0 / -0 / ?0 | - | 96 -> 96 | MATCH |
| #13 | `13G-male` | no (owner_sex) | - | ?1152 | - | 96 -> 48 | NOT_REPRESENTABLE |
| #13 | `13G-male+B-host` | no (owner_sex) | - | ?1152 | - | 96 -> 30 | NOT_REPRESENTABLE |
| #14 | `14A` | yes | 114 | +0 / -0 / ?0 | - | 114 -> 114 | MATCH |
| #14 | `14B-host` | yes | 62 | +0 / -52 / ?0 | - | 114 -> 62 | MATCH |
| #14 | `14B-hostTK` | yes | 60 | +0 / -54 / ?0 | - | 114 -> 60 | MATCH |
| #14 | `14B-tptc` | yes | 21 | +0 / -93 / ?0 | - | 114 -> 21 | MATCH |
| #14 | `14C-host` | yes | 114 | +0 / -0 / ?0 | 52 / 52 | 114 -> 114 | MATCH |
| #14 | `14C-hostTK` | yes | 114 | +0 / -0 / ?0 | 54 / 54 | 114 -> 114 | MATCH |
| #14 | `14C-tptc` | yes | 114 | +0 / -0 / ?0 | 93 / 93 | 114 -> 114 | MATCH |
| #14 | `14G-neutral` | yes | 114 | +0 / -0 / ?0 | - | 114 -> 114 | MATCH |
| #14 | `14G-keep` | yes | 114 | +0 / -0 / ?0 | - | 114 -> 114 | MATCH |
| #14 | `14V` | yes | 86 | +0 / -28 / ?0 | - | 114 -> 86 | MATCH |
| #14 | `14L` | yes (brightness `w2-iztro-juan2`) | 96 | +0 / -0 / ?18 | - | 114 -> 96 | BOUNDED_UNRESOLVED |
| #14 | `14T` | yes (brightness `w2-iztro-juan2`) | 96 | +0 / -0 / ?18 | - | 114 -> 114 | BOUNDED_UNRESOLVED |
| #14 | `14P-T` | yes (brightness `w2-iztro-juan2`) | 41 | +0 / -58 / ?15 | - | 114 -> 56 | BOUNDED_UNRESOLVED |
| #14 | `14P-L` | yes (brightness `w2-iztro-juan2`) | 41 | +0 / -58 / ?15 | - | 114 -> 41 | BOUNDED_UNRESOLVED |
| #14 | `14G-male` | no (owner_sex) | - | ?1152 | - | 114 -> 57 | NOT_REPRESENTABLE |
| #14 | `14G-male+B-host` | no (owner_sex) | - | ?1152 | - | 114 -> 32 | NOT_REPRESENTABLE |
| #14 | `14P-T+male` | no (owner_sex) | - | ?1152 | - | 114 -> 29 | NOT_REPRESENTABLE |

Totals: 61 readings, 55 representable; 51 MATCH, 4 BOUNDED_UNRESOLVED, 0 MISMATCH, 6 NOT_REPRESENTABLE. Runtime fires per claim (baseline readings, all `SAME` on 1152 charts): #1 2, #2 22, #7 18, #9 92, #12 88, #13 96, #14 114. Cohort totals unchanged: 647 charts with any claim, 770 claim hits; `node backend/scripts/interpretationApplicability.mjs` output sha256 `f6ba17c85af1dae369ca8beed70ed9e770e685e0cc33eefd786e2af026052ccb`.

Other checked facts an independent oracle can target:

- #1, #2, #7: the computed lost and gained chart lists equal `cohort.lost` and `cohort.gained` in `claims_01_02_07.json` exactly.
- #9 to #14: the lost lists split by owner sex equal `removedBySex`.
- 14L and 14T: the 18 `UNRESOLVED` charts are exactly the charts with Liêm Trinh and Thiên Tướng together in Phu Thê. 14P-T and 14P-L: 15 of those 18 (the other 3 are already excluded by the host tail).
- With W2 approved **in memory only** (`syntheticApprovalProfiles` in the report script, ref `SYNTHETIC_IN_MEMORY_APPROVAL_NOT_A_DECISION`; the report stores the result per reading as `syntheticApprovalCheck` and `--check` requires exact parity, because the bound alone accepts 14L and 14T swapped; pinned to version and content hash, two fixture reviewers, covers `INF-W2-FOLD-01`), 14L, 14T, 14P-T and 14P-L give 96, 114, 56 and 41 with no `UNRESOLVED`. Without the fold covered they stay `UNRESOLVED` (`FOLD_NOT_APPROVED`).

## 4. Unresolved assumptions

1. **Flanks of Mệnh are Phụ Mẫu and Huynh Đệ** (I1-D4, I1-D6). Exact for the fixed function-palace ring; the adjudication evaluated a branch-neighbour zone. Parity agrees (2 -> 0).
2. **#1 structural core.** The structural part of the formula is restated as `host_stars(menh, [tu_vi, thien_phu], includes)` and `branch(menh, [3, 9])`, conjoined with the unchanged runtime gate. The year stem and the formula binding are not expressible and stay with the runtime gate.
3. **Kinds.** Tails and Sát conditions are `EXCLUSION`. Co-host clauses that displace the opening are `ALTERNATIVE_CASE` with `ALTERNATIVE_OVERRIDES`. Note readings are `ALTERNATIVE_CASE` with `BASE_PREVAILS`. These are encoding choices for diagnostics, not owner rulings on X-01 to X-04.
4. **Solo Tử Vi** (I2-E4, I2-E6) is `host_stars(tai_bach, [tu_vi], exact)`; the adjudication listed the five possible co-host majors. Parity agrees (22 -> 5).
5. **入廟 readings** (14L, 14T, 14P-T, 14P-L) read grade `廟` from `w2-iztro-juan2` for Liêm Trinh (L) or Thiên Tướng (T). The profile is unapproved, so these stay `UNRESOLVED` on the Liêm co-host charts until Q-BR-04 and D-13 (= Q-BR-05) are decided.
6. **Not representable:** owner sex (5 readings) and lunar year stem (I7-G). Neither is a chart operand of the semantic grammar, and no approximation is attempted.
7. The #1 outside-cohort scan (120 charts) is not reproduced.

## 5. Exact commands

```sh
cd backend && npm ci
node --test test/semanticDiagnostics.test.mjs              # 18 tests
cd ..
node backend/scripts/semanticDiagnosticsReport.mjs          # table; exit 1 on MISMATCH
node backend/scripts/semanticDiagnosticsReport.mjs --write
node backend/scripts/semanticDiagnosticsReport.mjs --check  # stale report, MISMATCH or synthetic-approval MISMATCH: exit 1
node backend/scripts/interpretationApplicability.mjs | sha256sum   # f6ba17c8...
node backend/scripts/claimTraceability.mjs --check          # representable readings show DIAGNOSTIC_ONLY
```

Registration is done: `test/semanticDiagnostics.test.mjs` is in `backend/scripts/runTests.mjs` `unitTests` and has its line in `docs/engineering/TEST_FIXTURES.md` (commit `3bb24ae`).

## 6. Observed flake (Codex-owned file, not changed here)

`backend/test/verificationMutationHarness.test.mjs` fails inside the full `npm run test:ci` on Windows with `INCOMPLETE` where `KILLED` is expected, and passes standalone (6/6). Likely cause: the `B3_MUTATION_APPLIED` marker is written with `process.stderr.write` from the loader hook thread (`backend/scripts/verificationMutationHook.mjs:9`). When the mutated child then exits on an uncaught exception, that write can be lost, so the harness sees no marker. The owner of that file should make the marker flush deterministic, for example with a synchronous write to fd 2, or a marker file written before the mutated source is returned and read by the parent after the child exits.
