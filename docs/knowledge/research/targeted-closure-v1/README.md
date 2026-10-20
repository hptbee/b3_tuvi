# Targeted research closure v1

A bounded AI research pass on six gaps left after #112:
- **R1:** missing palace coverage (Phụ Mẫu, Tử Tức, Tật Ách);
- **R2:** Tứ Hóa cells 辛權, 壬科, 庚科 and 庚忌;
- **R3:** the combo_15 source and grade;
- **R4:** calendar conventions;
- **R5:** the 850734 re-pin addendum;
- **R6:** rights and the publication path.

It is research only:
- no human or expert verification;
- no MET gate;
- no release grant (`RECORD_GRANTS` stays empty);
- no runtime, table, test or frozen-file change.

## Read first

- [FINAL_ASSESSMENT.md](FINAL_ASSESSMENT.md): outcomes, new findings, Lead decisions, what is still unresolved, models used and disclosures.
- [CONTRACT.md](CONTRACT.md): shared rules and outcome vocabulary.
- [VALIDATION.md](VALIDATION.md): checks run before the freeze.
- Reviews: [V1 historical](reviews/V1_HISTORICAL_DOMAIN.md), [V2 engineering and rights](reviews/V2_ENGINEERING_RIGHTS.md).

## Workers

| Directory | Topic | Main file |
| --- | --- | --- |
| [r1-palaces/](r1-palaces/README.md) | Phụ Mẫu, Tử Tức, Tật Ách | [R1_COVERAGE.md](r1-palaces/R1_COVERAGE.md) |
| [r2-tuhoa/](r2-tuhoa/README.md) | 辛權, 壬科, 庚科, 庚忌 | [R2_TUHOA.md](r2-tuhoa/R2_TUHOA.md) |
| [r3-combo15/](r3-combo15/README.md) | combo_15 source and grade | [R3_COMBO15.md](r3-combo15/R3_COMBO15.md) |
| [r4-calendar/](r4-calendar/README.md) | calendar conventions | [R4_CALENDAR.md](r4-calendar/R4_CALENDAR.md) |
| [r5-repin/](r5-repin/README.md) | 850734 re-pin addendum | [R5_REPIN.md](r5-repin/R5_REPIN.md) |
| [r6-rights/](r6-rights/README.md) | rights and publication path | [PUBLICATION_PATH.md](r6-rights/PUBLICATION_PATH.md) |

## Checks

Run from the repository root.

```
node docs/knowledge/research/targeted-closure-v1/validate-targeted-closure.mjs
node --test docs/knowledge/research/targeted-closure-v1/validate-targeted-closure.test.mjs
```

The copyright guards run only when `B3_T1_TEXT` and `B3_V1_TEXT` point to local text layers, which are not committed. Passing these checks covers structure and licensing guards only; it is not review or release.
