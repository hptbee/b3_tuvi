# combo_15 grade: correction proposal (R3)

This is a recommendation for a **separate** pull request. Nothing here is implemented. No code, test or production formula was edited. The proposal is AI research. It is not source verification and not a release grant.

- **Recommended:** candidate **A1**. Keep the served grade and label it. A1 is runtime-neutral but CI-touching (§3).
- **Owner decision:** the behaviour-changing candidates B, C and D stay UNRESOLVED_CONFLICT.

## 0. Common facts

**Grid.** All counts come from 259,200 charts: 60 years × 12 lunar months × days 1-30 × 12 hours, gender 1, leap false. The pipeline is `calculateTuVi` → `normalizeChart` → `evaluateRule`, run read-only. The grid is uniform; it is **not** a birth distribution.

**Formation charts.** 3,600 (Tí 1,872, Ngọ 1,728). Today the grade is `met` on 36 of them.

**Input notation.** `[can, chi, day, month, hour]` means `calculateTuVi(can, chi, day, month, hour, 1, false)` with `lunarInfo { canIndex: can, chiIndex: chi }`. This is the convention of the section 8 pin. `can` 0 = Giáp … 7 = Tân, 9 = Quý, and `chi` is 1-based (1 = Tý).

**Where flips show.** A flip changes `gradeStatus` on two public routes:
- the `POST /api/combinations/match` DTO (`combinationPublic.js:50`);
- `POST /analyze`, in `statements[].formulaEvaluations[]` (`pipeline.js:139` and `:194-205`; route `interpretationRoutes.js:8`).

At a3e34e2 no `gradeStatus` read was found in `frontend/src`. Inside the pipeline, eligibility uses the value only as a layer and unlocks nothing on `met` (`eligibility.js:163`, `:177`). But it is served, so it is not merely diagnostic.

## 1. Candidates

| Id | Reading | Rule shape (`grade.rule`, `target: 'menh'`) | Met | Differs from today | met→not | not→met |
| --- | --- | --- | --- | --- | --- | --- |
| A0 | Today, documentation only | unchanged | 36 | 0 | 0 | 0 |
| **A1** | Today, labelled on the grade object | unchanged rule; grade gains `basis`, `sourceProfile`, `sourceRef`, `interpretiveChoices` | 36 | 0 | 0 | 0 |
| B | 卷一 L663, zone tam hợp (Mệnh plus the trine) | `branches: ['Tí','Ngọ']`, clauses `[Hóa Khoa]@tam_hop` and `[Hóa Lộc]@tam_hop` | 90 | 126 | 36 | 90 |
| B-p | L663 with the Ming commentary zone, trine partners only, Khoa **and** Lộc | `[Hóa Khoa]@tam_hop_partners`, `[Hóa Lộc]@tam_hop_partners` | **0** | 36 | 36 | 0 |
| B-po | Same zone, Khoa **or** Lộc | `[Hóa Khoa, Hóa Lộc]@tam_hop_partners any` | 552 | 588 | 36 | 552 |
| B-t | L663, zone 三方四正 | `[Hóa Khoa]@tptc`, `[Hóa Lộc]@tptc` | 120 | 156 | 36 | 120 |
| B-o | L663, Khoa **or** Lộc, tam hợp | `[Hóa Khoa, Hóa Lộc]@tam_hop any` | 954 | 990 | 36 | 954 |
| C | 卷二 L843, with the negative clause read as a gate | `branches: ['Tí','Ngọ']`, `absent: {at: tptc, stars: [Kình, Đà, Hỏa, Linh, Hóa Kỵ]}`, `[Hóa Khoa, Hóa Quyền, Hóa Lộc]@tptc any` | 324 | 288 | 0 | 288 |
| C-n | L843 without the gate | same, no `absent` | 2,448 | 2,412 | 0 | 2,412 |
| D1 | 卷三 L495 / T1 L3277, all three Hóa in the statement | `[Hóa Khoa]@tptc`, `[Hóa Quyền]@tptc`, `[Hóa Lộc]@tptc` | 120 | 156 | 36 | 120 |
| D2 | L495 stem grade, Tân and Quý upper | **not expressible**: needs a year-stem fact (SP-03 lists that need) | 792 | 756 | 0 | 756 |
| E1 | Today plus Ngọ | `branches: ['Tí','Ngọ']` | 72 | 36 | 0 | 36 |
| E2 | Today, without Địa Không / Địa Kiếp in the 煞 list | `absent.stars` = 4 sát plus Hóa Kỵ | 72 | 36 | 0 | 36 |
| E4 | Today, 同宮加會 read as meeting within 三方四正 | clause `[Hóa Lộc, Hóa Quyền, Lộc Tồn]@tptc any` | 84 | 48 | 0 | 48 |
| E5 | Today, without Lộc Tồn | `[Hóa Lộc, Hóa Quyền]@target any` | 36 | **0** | 0 | 0 |
| E6 | Today, plus Hóa Khoa at target | `[Hóa Lộc, Hóa Quyền, Lộc Tồn, Hóa Khoa]@target any` | 36 | **0** | 0 | 0 |

`tptc` stands for `tam_phuong_tu_chinh`.

**Operand choice.** B, C and D use the three Hóa stars only. In 全書 usage 科權祿 are the Hóa stars. A8 measured the variants that also count Lộc Tồn (`a8-engine/ENGINE_COMPATIBILITY.md` §4): its S_B (Lộc Tồn counted, tptc) differs on 588, against 156 here. The Lộc Tồn choice therefore matters only for zones wider than tam hợp: at tam hợp, the variant of B that counts Lộc Tồn (scratch reading `Q1e`) gives the same 126.

### Met-set structure, for writing pins

| Candidate | can | chi | (month, hour) → days |
| --- | --- | --- | --- |
| Today, A0, A1 | 9 | 2,4,6,8,10,12 | (3,5) and (11,1) → 14, 24, 27 |
| B | 7 | 2,4,6,8,10,12 | (3,11), (7,3), (11,7) → 3, 9; (3,5), (7,9), (11,1) → 6, 18, 30 |
| D1 | 7 | 2,4,6,8,10,12 | the B pairs, plus (1,9) → 3, 9 and (1,3) → 6, 18, 30 |
| E2 | 9 | as noted | today's 36, plus chi 2,6,10 at (4,6), (12,2) and chi 4,8,12 at (6,8), (10,12) → 14, 24, 27 |
| E4 | 6 and 9 | as noted | today's 36, plus can 6 chi 1,3,5,7,9,11 at (7,9), (11,1) and chi 3,7,11 at (1,3), (3,5), (5,7), (9,11) → 8, 22 |
| C | 6 (180), 9 (144) | 12 shapes | see `FINDINGS.json` `behaviour` and the scratch `metsets-out.json`; pin with the scenarios below rather than the full list |

## 2. Regression scenarios (AI_DESIGNED_NOT_C9)

These inputs were designed by AI from the grid. They are not c9 human-designed cases and verify nothing about the sources. Each value is the expected `gradeStatus` under that candidate. `—` means the formation does not match, so no row is emitted.

| Id | Input | Stem, Mệnh | Why chosen | Today / A | B | B-po | C | D1 | D2 | E1 | E2 | E4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SC-01 | [9,2,14,3,5] | Quý, Tí | today's met; Quyền and Lộc Tồn in Mệnh, no sát | met | not_met | not_met | met | not_met | met | met | met | met |
| SC-02 | [9,2,5,1,9] | Quý, Ngọ | Linh Tinh in tptc (already in the pin) | not_met | not_met | not_met | not_met | not_met | met | not_met | not_met | not_met |
| SC-03 | [7,2,6,3,5] | Tân, Tí | Cự Môn Hóa Lộc; Đà La and Hóa Kỵ in tptc | not_met | met | met | not_met | met | met | not_met | not_met | not_met |
| SC-04 | [7,2,3,3,11] | Tân, Ngọ | same at Ngọ; Kình Dương and Hóa Kỵ | not_met | met | met | not_met | met | met | not_met | not_met | not_met |
| SC-05 | [6,1,8,7,9] | Canh, Tí | Hóa Lộc and Lộc Tồn in tptc, not in Mệnh; no sát | not_met | not_met | met | met | not_met | not_met | not_met | not_met | met |
| SC-06 | [6,1,2,2,10] | Canh, Ngọ | Hóa Lộc in tptc; Địa Không only | not_met | not_met | met | met | not_met | not_met | not_met | not_met | not_met |
| SC-07 | [9,2,5,3,11] | Quý, Ngọ | today's shape at Ngọ | not_met | not_met | not_met | met | not_met | met | met | not_met | not_met |
| SC-08 | [9,2,14,4,6] | Quý, Tí | only Địa Không and Địa Kiếp block | not_met | not_met | not_met | met | not_met | met | not_met | met | not_met |
| SC-09 | [0,1,4,1,9] | Giáp, Ngọ | control: Hỏa, Linh and Kỵ; no Hóa in Mệnh | not_met | not_met | not_met | not_met | not_met | not_met | not_met | not_met | not_met |
| SC-10 | [9,2,14,3,6] | Quý, Hợi | control: no formation | — | — | — | — | — | — | — | — | — |

Existing tests that a behaviour change would also touch:
- **`formulaV1.test.mjs:222-234`.** The synthetic chart with Cự Môn and Hóa Lộc in a Tí Mệnh expects `met`. That becomes `not_met` under B, B-p and D1, and stays `met` under C, E1, E2 and E4. Adding Hóa Kỵ gives `not_met` everywhere.
- **`formulaV1.test.mjs:720-723` and `sprint9Closure.test.mjs:105-109`.** Input [2,0,9,1,9] (Bính, Ngọ) expects `not_met`. Measured: still `not_met` under every candidate except B-po, where it becomes `met`.

## 3. Candidate A1: exact change (recommended; runtime-neutral, CI-touching)

**`backend/src/data/formulaV1.mjs` row 15.** This is a proposal; it has not been applied.
- Add `basis: 'B3_EDITORIAL_CONVENTION'`, `sourceProfile: 'modern-108s'`, `sourceRef: 'https://www.108s.tw/article/info/227 quý sentence (sprint-9c span sha256 490ffee1…3884)'` and `interpretiveChoices: ['同宮加會 = Mệnh palace itself', '煞 = 6 sát incl. Địa Không/Địa Kiếp, plus Hóa Kỵ']` to the `grade` object.
- Leave `grade.rule`, `complete` and the row `sourceRef` byte-identical.
- Do **not** use the key `note`: `knowledge-first-batch-32/validate-preflight.mjs:7` asserts `grade.note` against a recorded `null`.

**Why it is neutral.** `gradeStatusFor` (`combinationMatch.js:353-357`) reads only `complete` and `rule`. The grade object is not serialized anywhere else (`grep '\.grade\b'` on `backend/src`).

**Pin update, `backend/test/vnEditorialRecommendation.test.mjs` section 8:**
- The `assert.deepEqual(thachTrung.grade, …)` literal gains the four new fields with the exact values above. `rule` is unchanged.
- `metInputs` (36) and the 8 negative inputs stay unchanged.
- Add SC-03 and SC-05 as `[true, false]` assertions. They pin the two structural exclusions: Tân by the sát gate, and Hóa outside Mệnh.
- Replace the comment with: "Pins the served combo_15 grade: a labelled B3 editorial convention encoding the 108s info/227 quý sentence (modern article, identity unresolved). It is not a 紫微斗數全書 reading and must never be cited to 卷一 L663. A change in behaviour needs an owner decision and a deliberate edit of this pin."

**Knock-on effects.** Editing `formulaV1.mjs` changes its LF sha256 from `615fe1b5…8af90`.

**CI-blocking: must be updated in the same PR.**
- `backend/test/formationIntegration.test.mjs:15` asserts that every `bindings` entry of `docs/knowledge/formation-engineering-integration.json` matches its file. The `formula` binding (`:5-8`) pins `formulaV1.mjs` to `615fe1b5…`.
- That test runs in `npm run test:ci`.
- The A1 PR must set that `sha256` to the new LF hash of `formulaV1.mjs`. The file is outside `frozenScope` and has no freeze-manifest entry, so it may change.

**Drift-guarded: they WARN and exit 0.**
- `vietnamese-editorial-adjudication-v1/a8-engine/counts.mjs`;
- the a3 and a7 `counts.mjs`;
- `human-review-preparation-v1/brightness-adjudication/counts.mjs:26`.

**Not affected by A1.** These import `FORMULAS` but read no grade-object keys:
- `knowledge-wave-3/formation/counts.mjs:55`;
- `knowledge-first-batch-29/validate-formations.mjs:3`.

**Strict but not run by CI.** `knowledge-first-batch-32/validate-preflight.mjs` pins the hash strictly. It is checkpoint-bound and CI does not run it (`ci.yml:32-35`).

**Stale by design.** About eight more research JSON files record `615fe1b5…`; a grep of `docs/` finds 9 including `formation-engineering-integration.json`. Most are frozen; they are not edited and simply go stale.

**Confirmed facts.**
- `gradeStatusFor` (`combinationMatch.js:353-357`) reads only `complete` and `rule`.
- No test or validator checks the grade object's keys, apart from section 8's `deepEqual` and batch-32's `grade.note`.

**A0 alternative.** Edit only the pin comment and the research docs. `formulaV1.mjs` stays untouched and no hash drifts. The cost is that the label then lives only in prose.

## 4. Candidates B, C, D: what a behaviour PR would need

1. **Owner decision** on the reading. The owner should know three things:
   - B-p is degenerate: no chart on the grid can meet it.
   - C keeps all 36 of today's met charts and adds 288 (Canh 180, Quý 144). Tân is still excluded.
   - B and D1 drop all 36 Quý charts and admit only Tân charts.
2. **Profile labelling.**
   - A 全書 reading would make the grade consistent with the `toan-thu` formation profile.
   - Keeping the 108s grade means labelling it as A1 does.
   - Showing both would need a per-profile grade (`variants[].grade`), which `resolveRuntime` does not support today (`formulaV1.mjs:1315`). That is an engine change.
3. **D2 needs a year-stem chart fact.** That is a new operand (REQUIRES_POLICY_CHANGE, the same need as SP-03).
4. **`SAT` is shared.** It is also used at `formulaV1.mjs:832`. C and E2 must use a local list, not edit `SAT`.
5. **Tests:**
   - Replace the section 8 shape and the `metInputs` with the met-set generator for the chosen candidate (§1).
   - Add SC-01 to SC-10 with that candidate's column.
   - Update `formulaV1.test.mjs:226-227` where §2 says it changes.
6. **Research.** Re-run A8 `counts.mjs` with `FULL=1`. Record the new met count and the LF sha256 of `formulaV1.mjs`.
7. **Product text.** Do not ship a2/a6 wording saying Khoa/Quyền/Lộc grade the pattern (`a6-citations/CITATION_RESOLUTIONS.md:96`) beside a grade that does not use Khoa, unless B, C or D is adopted.
