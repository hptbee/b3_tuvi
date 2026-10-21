# Provisional profile audit: `b3-provisional-editorial/v1`

**Scope.** This is an independent engineering audit of the opt-in internal profile `b3-provisional-editorial/v1`, gate `internal-provisional-profile/v1`, status `PROVISIONAL_AI_BOARD`. It was run on branch `claude/provisional-audit` from `main` 760c76b on 2026-10-21. The auditor is `claude-opus-5-5`, doing AI engineering work.

**Authority.** This audit is not a human, classical-expert, Source Review or owner review. It is not an approval or a release, and all 14 claims stay withheld.

**What was audited:**
- the board record: [DECISIONS.json](adjudication-board/DECISIONS.json), `round1/`, `round2/`, [CODEX_HANDOFF.md](adjudication-board/CODEX_HANDOFF.md) and [INTERNAL_WORDING_PROPOSALS.md](adjudication-board/INTERNAL_WORDING_PROPOSALS.md);
- the profile and its evaluator: [J_PROVISIONAL_PROFILE.md](../semantic-engine/J_PROVISIONAL_PROFILE.md), `backend/src/knowledge/semantics/{provisionalProfile.js, shadow.js, diagnostics.js}` and `profiles/b3-provisional-editorial.v1.json`;
- Codex's earlier audit in #152 (`backend/test/adjudicationHardeningAudit.test.mjs`, `adjudicationShadowOracle.test.mjs` and `docs/engineering/quality/independent-adjudication-audit/`).

## 1. Deliverables

| File | Role |
| --- | --- |
| `backend/scripts/provisionalProfileAudit.mjs` | Independent oracle and audit. Read-only. `--write` writes the JSON and `--check` checks it; with no flag the script prints a summary. |
| `docs/engineering/semantic-engine/provisional-profile-audit.json` | The committed audit. It is also the **witness fixture** (`witnesses`, 53 entries). |
| `backend/test/provisionalProfileAudit.test.mjs` | 6 tests: oracle self-tests, witness replay through both the oracle and the profile, sex/brightness scans with mutation controls, a full-cohort audit plus a staleness check, and the default applicability hash `f6ba17c8`. |

**Reproduce:**

```
cd backend
node scripts/provisionalProfileAudit.mjs --check
node test/provisionalProfileAudit.test.mjs
```

## 2. Method: the independent oracle

**What the oracle reads.** For each of the 1,152 cohort charts (`solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`), the oracle reads the **raw engine placement**: the `calculateTuVi` boxes. It maps each palace label to a function id through a literal table, and each `chiName` to a branch. It strips the one brightness suffix `" (X)"` from star names and then compares names **exactly**. It does not use any of the following:
- `normalizeChart`;
- the semantic condition engine, the qualifier engine or the claim adapter;
- the scenario files or the diagnostics output;
- `provisionalProfile.js`.

**Predicates.** The predicates are written out literally from the claim condition trees and from the decision texts:

| Decision | Claim | Independent predicate (host palace = the claim's palace) |
| --- | --- | --- |
| -020 | #1 | provisional = false on every chart (quarantine); the default is Tử Vi + Thiên Phủ in Mệnh at Dần/Thân, year stem Giáp |
| -001 | #2 | default (Tử Vi + any of Kình, Đà, Hỏa, Linh) **or** (Tử Vi + any of the six sát), the latter **only if** the runtime gate reasons are exactly `["conditions_not_met"]` |
| -003 | #9 | Thiên Lương in Nô Bộc and **not** Thiên Cơ in Nô Bộc |
| -004 | #12 | Tử Vi in Huynh Đệ and none of the six sát in Huynh Đệ |
| -005 | #13 | Thiên Lương in Phu Thê and none of the six sát in Phu Thê |
| -006 + -007 | #14 | Thiên Tướng in Phu Thê and none of the six sát and no Vũ Khúc in Phu Thê. Liêm Trinh is not read; no brightness is read. |

- **Six sát:** Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp.
- **Not counted:** Thiên Không, Kiếp Sát, Phi Liêm and Hóa Kỵ. Exact name matching is what keeps them out; a substring match on "Kiếp" or "Không" would be wrong.

**Comparisons.** Each chart is then compared with three things:
- the unchanged runtime gate. The oracle reads it once, through its own `interpretChart` call (host palace statement, not the Thân overlay), and checks it against `defaultEligible`;
- the shadow semantic evaluation, compared per claim through the committed `shadow-parity-report.json`. A claim counts as matching only if its per-chart classification is `PARITY` on all 1,152 charts and its `legacyEligible` equals the oracle's default count. The script does not import `shadow.js`, which keeps the shadow-isolation test valid;
- the profile record: `provisionalEligible`, the **exact** `appliedDecisions`, the **exact** reason codes (`<id>:EXCLUSION_EXCLUDES`, `<id>:ALTERNATIVE_CASE_EXCLUDES`, `B3-ADJ-v1-001:WIDENED`, `WORDING_QUARANTINED`) and both flags (`wordingStatus` on the #2 gains, `disclosureStatus` on the #12–#14 provisional fires).

**Shared inputs.** The oracle shares only two things with the runtime: the placement engine (`lunar`, `hourBranch`, `calculateTuVi`) and the synthetic cohort. For #2 it also shares the runtime gate *reasons*, which it reads from the pipeline so it can test the "sole failure" rule.

**Detection check.** I mutated the profile temporarily and then restored it:
- with `dia_kiep` changed to `kiep_sat` in -004, the audit reported 10 per-chart mismatches on #12;
- with `dia_khong` changed to `thien_khong` in -005, it reported 10 on #13.

## 3. Findings

### F1. No bug in `provisionalProfile.js`; nothing was changed

Every chart agrees with the oracle: 1,152 charts × 6 changed claims, plus the 8 untouched claims.

- **Mismatches:** zero, for default eligibility, provisional eligibility, applied decisions, reason codes and flags.
- **Untouched claims:** the 8 claims without a decision keep `provisional = default`, with no decisions, reasons or flags.
- **The 161 lost and 6 gained charts:** each one is explained by exactly the cause its decision states. The per-chart list is `changedCharts` in the JSON (165 entries), plus the 2 quarantined #1 charts.

| Claim | Default | Shadow | Provisional | Oracle (default / provisional) | Change | Cause breakdown (oracle) |
| --- | ---: | ---: | ---: | --- | --- | --- |
| #1 | 2 | 2 | 0 | 2 / 0 | −2 | -020 quarantine (`1994-02-15 h0 g±1`); all 1,152 records carry `WORDING_QUARANTINED` |
| #2 | 22 | 22 | 28 | 22 / 28 | +6 | -001; the 6 gains have Địa Kiếp on all 6 and Địa Không on 2 |
| #9 | 92 | 92 | 74 | 92 / 74 | −18 | -003, Thiên Cơ co-host on all 18 |
| #12 | 88 | 88 | 45 | 88 / 45 | −43 | -004; star hits: Kình 14, Đà 10, Địa Không 8, Địa Kiếp 8, Linh 6, Hỏa 5 |
| #13 | 96 | 96 | 56 | 96 / 56 | −40 | -005; star hits: Hỏa 15, Địa Không 12, Đà 10, Địa Kiếp 8, Linh 6, Kình 4 |
| #14 | 114 | 114 | 56 | 114 / 56 | −58 | -006 only 30, -007 only 6, both 22 (Vũ Khúc 28) |
| other 8 | = | = | = | n/a | 0 | none |

Shadow equals default on every chart of every claim, so the shadow runs at parity. The profile is the only thing that diverges, and only on the six claims above. The default path is unchanged: the applicability hash still starts with `f6ba17c8`, and the test checks this.

### F2. #2 widening is exactly "sole failure"

- **I2-B matches:** 28 charts in total. Of these, 22 already fire by default.
- **The 6 widened charts:** each has runtime reasons exactly `["conditions_not_met"]`.
- **Non-condition failures:** no I2-B chart fails the runtime gate on any other reason.
- **Synthetic negatives:** the oracle self-test covers `conditionOnly: false`. The existing `provisionalProfile.test.mjs` already covers a forged school and an unknown host `functionStatus` against the real evaluator.

**Look-alike witnesses that do not gain:**
- Tử Vi + Thiên Không only;
- Không or Kiếp without Tử Vi;
- Tử Vi with no sát.

### F3. Owner sex is never an operand

- **Static scan:** the evaluator's executable lines and the profile contain no sex token (gender, sex, amDuong, Nam/Nữ, male/female). The leaf operators are only `star_present`, with keys `{op, target, starId}`.
- **Dynamic check:** on all 1,152 charts I flipped `amDuong` (Nam↔Nữ) and set `input.gender` to each of ±1. The provisional records were byte-identical in every case. A control shows that the mutation does reach the chart.

**Owner-sex hits under the profile (synthetic cohort, not prevalence):**

| Claim | Provisional female | Provisional male | Default female / male |
| --- | ---: | ---: | --- |
| #13 | **26** | 30 | 48 / 48 |
| #14 | **27** | 29 | 57 / 57 |

These counts are the false positives against the owner-reserved male-only readings 13G-male and 14G-male (26 and 27). That gate is rejected and not implemented (B3-ADJ-v1-013; owner-reserved under G-3). The per-claim perspective disclosure from -014 is wording-only and has not been added; it remains an owner item.

### F4. #14 reads no brightness, and the Liêm clause stays unevaluated

- **Static scan:** the evaluator and the profile contain no brightness or 入廟 token. The profile has no `liem_trinh` and no `thien_khong` star.
- **Dynamic check:** on all 1,152 charts I rotated every brightness code (M→V→Đ→B→H→M, with label and display suffix) and also stripped every code. No record changed, for any claim. A control confirms that the mutation reaches the legacy boxes the facts layer reads.
- **Consequence:** 15 Liêm co-host charts still fire under the profile. Those 15 are the false positives against reading L (14P-L, 41).

### Observation (LOW, not a defect in v1; not fixed)

`validateProvisionalProfile` does not require a WIDENS predicate to contain the claim's own host-star requirement. A future WIDENS entry without `tu_vi` could add charts that lack the claim's host star. The committed entry -001 does contain it, and all 6 gains have Tử Vi in Tài Bạch. I recommend adding a validation rule if WIDENS is ever reused. I made no change, because this is not a confirmed bug in the committed profile.

## 4. Risk under the recorded alternative readings

The provisional outcome is compared with each alternative reading named in the record:
- the DECISIONS reversal conditions;
- the round-2 counter-readings from G;
- the rejected and owner-reserved options.

**Definitions:**
- **FP (false positive):** the profile fires, but the reading would withhold.
- **FN (false negative):** the profile withholds, but the reading would fire.

**Reproduction:** all 38 recorded counts were reproduced independently, from the diagnostics or adjudication JSON or from the G review. Two counts are new: `14B-tptc+V` = 15 and `14B-hostTK+V` = 54. The tuple lists are in the JSON.

| Claim (provisional) | Reading (basis) | Fires | FP | FN |
| --- | --- | ---: | ---: | ---: |
| #1 (0) | I1-A / I1-B6 / I1-C6: the source fires; the quarantine is about safety, not semantics | 2 | 0 | **2** |
| | I1-D6: flanks counted as Sát (rejected by -010) | 0 | 0 | 0 |
| #2 (28) | I2-A: four stars, status quo | 22 | **6** | 0 |
| | I2-C / I2-C2: Thiên Không (the -001 reversal) | 34 | 0 | **6** |
| | I2-D6 / I2-E6: co-host restriction (the -002 reversal) | 11 / 5 | 17 / 23 | 0 |
| | I2-Z6: tam phương tứ chính zone | 72 | 0 | 44 |
| #7 (18, not in the profile) | I7-B6 / I7-B4: the -009 fail-closed fallback | 14 | **4** | 0 |
| | I7-Bz | 1 | 17 | 0 |
| #9 (74) | 9A: both clauses co-apply (C's dissent; the -003 reversal) | 92 | 0 | **18** |
| | 9D: Thiên Đồng also | 70 | 4 | 0 |
| #12 (45) | 12A: intensifier only (the -004 reversal) | 88 | 0 | **43** |
| | Host + opposite (-016 unresolved) | 22 | **23** | 0 |
| | Tam phương tứ chính / Thiên Không counted | 15 / 38 | 30 / 7 | 0 |
| | Four stars only / Phá-scoped tail (G) | 57 / 74 | 0 | 12 / 29 |
| #13 (56) | 13A: tail does not oppose the opening (the -005 reversal) | 96 | 0 | **40** |
| | Host + opposite (-016 unresolved) | 34 | **22** | 0 |
| | Tam phương tứ chính / Thiên Không counted | 11 / 50 | 45 / 6 | 0 |
| | Cơ-scoped tail (G) | 88 | 0 | 32 |
| | 13G-male / 13G-male+B-host (owner-reserved, not implemented) | 48 / 30 | 26 / 26 | 18 / 0 |
| #14 (56) | **Liêm-only tail + V (named -006 reversal)** | 83 | 0 | **27** |
| | Liêm-only tail without -007 | 111 | 0 | 55 |
| | 14B-host (the -007 reversal) / 14V (-006 reversed) | 62 / 86 | 0 | 6 / 30 |
| | 14A: both reversed | 114 | 0 | 58 |
| | Host + opposite + V (-016 unresolved) | 30 | **26** | 0 |
| | Tam phương tứ chính + V / Thiên Không + V | 15 / 54 | 41 / 2 | 0 |
| | 14P-L: reading L, the Liêm clause withholds (-008 abstains) | 41 | **15** | 0 |
| | 14G-male / 14P-T+male (owner-reserved, not implemented) | 57 / 29 | 27 / 27 | 28 / 0 |

**Reading the table.** Every decision is one-sided by construction:
- The exclusions (-003 to -007) can only produce FN relative to a *narrower* tail reading, and FP relative to a *wider* zone.
- The quarantine (-020) and the widening (-001) each have one recorded reversal; their counts are 2 FN and 6 FP or 6 FN.

**Largest open risks:**
- **#12–#14 host+opposite** (B3-ADJ-v1-016, unresolved): 23, 22 and 26 FP.
- **The #14 named reversal** (Liêm-only tail): 27 FN.
- **#13** if A's LOW reading holds: 40 FN.
- **#9** if C's dissent holds: 18 FN.

## 5. Witnesses (fixture)

The witnesses are `witnesses` in [provisional-profile-audit.json](../semantic-engine/provisional-profile-audit.json): 53 synthetic cohort tuples. They are chosen deterministically, as the first charts in cohort order. Every decision has at least 2 positive witnesses (the decision acts) and at least 2 negative ones (the claim's host star is present and the decision does not act). The negative witnesses include:
- sát in the opposite palace only (#12 still fires);
- Thiên Không or Kiếp Sát in the host (#12 still fires);
- Tử Vi + Thiên Không in Tài Bạch (#2 not gained);
- Liêm Trinh co-host with no sát and no Vũ (#14 fires; -008);
- the -006-only, -007-only and both cases for #14;
- female and male owners that fire for #13 and #14.

The test re-casts every witness and checks it twice: once through the oracle and once through the real evaluator.

## 6. Limits

- **Engineering counts, not prevalence.** The counts come from a synthetic cohort (day 15; hours Tý, Mão, Ngọ, Dậu). In this cohort the Thân overlay falls only on Mệnh (#1's host, quarantined everywhere) or Thiên Di, never on the host palace of #2, #9, #12, #13 or #14.
- **Shared placement engine.** The oracle trusts the engine's star placement. A placement bug would affect the oracle and the runtime equally.
- **Alternative readings come from the record.** They are taken from the board record and the round-2 counter-readings. The audit does not adjudicate between them.
- **Registered in CI.** `provisionalProfileAudit.test.mjs` is listed in `backend/scripts/runTests.mjs`, directly after `provisionalProfile.test.mjs`, and is classified once in `docs/engineering/TEST_FIXTURES.md`, so `fixtureClasses.test.mjs` passes.
- **Open LOW item (reviewer A, not fixed).** `validateProvisionalProfile` does not require a WIDENS predicate to include the claim's own host star. The committed -001 entry includes `tu_vi` and is fine; see the Observation in §3.
- **One line changed in an existing test.** `provisionalProfile.test.mjs` scans `backend/scripts` for references to the profile. The allow-list now includes this read-only audit script, next to `provisionalProfileReport.mjs`.
