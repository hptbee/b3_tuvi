# V3 — engineering and regression safety (independent review)

| Item | Value |
| --- | --- |
| Reviewer | V3 |
| Model | `claude-opus-5-5`, effort high (requested and configured; the effort actually used is UNKNOWN). The model id is self-reported. |
| Scope | A2, A3, A4 and A8–A11, plus the Lead's implementation. Rulings on ESC-A8-03 and ESC-A8-04. |
| Mode | Read-only, no git |

The Lead wrote this summary of the reviewer's final report.

**Result: BLOCKER 0, MAJOR 2, MINOR 6.** Regression: `npm run test:ci` exits 0, and the coverage floor holds (lines 95.27, branches 90.96).

## MAJOR (all fixed by the Lead)

| Id | Finding | Fix |
| --- | --- | --- |
| V3-01 | `P-VN-EDITORIAL` was stored as overrides relative to whatever table was passed in, so "recommended = runtime" could never fail. | The recommended Tứ Hóa table is now stored as an absolute 10×4 table. The alternatives are overrides on that table. Diagnostics diff against the runtime, and a test proves a drifted runtime table is detected. |
| V3-02 | The profile-key wiring sample reached only 6 year branches and never used leap months, so a wired `chuThanNgo` went undetected. | The sample now covers all 60 stem/branch pairs, ordinary and leap months, both genders and three hours. |

## MINOR

| Id | Finding | Outcome |
| --- | --- | --- |
| V3-03 | `baselineKept` checked only the id. | Fixed: it now compares every resolved profile key. |
| V3-04 | The operand walker failed open on a full condition object, and on cycles. | Fixed by removing the helper (V3-08). The data field `runtimeTableBoundStarIds` remains, and a test checks it. |
| V3-05 | The combo_15 negative controls were invalid stem/branch pairs. | Fixed: now real Quý charts where the formation holds but the grade does not. |
| V3-06 | Calendar states had been dropped compared with A9. | Fixed: they are copied exactly, with a `decisionRecord` id, and the test cross-reads A9's DECISIONS.json. |
| V3-07 | The importer scan skipped the whole `editorial/` directory and only `src/`. | Fixed: it excludes only the module itself, scans `src/` and `scripts/`, and matches import statements only. |
| V3-08 | The helpers existed only for the test. | Accepted in part. The unused walker was removed. `tuHoaTableForProfile` and `diagnoseEditorialCompatibility` stay as read-only diagnostics, still with no production importer. |

## Rulings

- **ESC-A8-03.** Sprint 3B accepts the marker ids `tuan`/`triet` but drops the flags, which gives a wrong MATCH or NO_MATCH. This is a real latent defect with no production consumer.
  - **Fix it in a separate small internal PR, not here.** Reject marker-category ids in `contract.js` validation, which yields INVALID_CONDITION.
  - Add tests on two real charts.
  - Do not add any pin that locks in the current behaviour.
- **ESC-A8-04.** No: chart facts keep exactly one Hóa view, the runtime one.
  - Source-scoped Hóa clauses stay `unresolved: tu_hoa`.
  - A future `tu_hoa_profile` operand would be REQUIRES_POLICY_CHANGE and its own PR.

## Independently reproduced

- combo_15: 3,600 formation charts, 36 graded met.
- Formula output changes under the alternative Tứ Hóa tables: 0.64% (T1), 1.73% (Qing), 2.45% (Ming) of grid charts.
- The recommended profile and iztro change 0 formula and 0 chart outputs.

No release-policy change was found: `RECORD_GRANTS`, `publicRelease` and `releasePolicy.js` are unchanged. No Codex-owned file was touched.
