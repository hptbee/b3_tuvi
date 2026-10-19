# Final assessment: Vietnamese editorial adjudication v1

## Outcome

**A coherent Vietnamese-oriented recommendation exists: keep the current engine and data.** Specifically:
- `vn-tam-hop-default`;
- the current Tứ Hóa table, labelled as a Vietnamese editorial synthesis;
- the M/V/Đ/B/H brightness scale;
- the Tết boundary and the current Tý-hour handling.

Historical and school alternatives stay separate, named and measured. See [VN_PROFILE_RECOMMENDATIONS.md](VN_PROFILE_RECOMMENDATIONS.md), and [PRODUCT_DECISION_REPORT.md](PRODUCT_DECISION_REPORT.md) for the Vietnamese version.

**Measured effect on users:** 0 chart changes and 0 formula changes.

**Status of these results:**
- None of this is human or expert verification.
- c7 and c9 stay NOT_MET for every candidate, and eligibility stays 0 of 19.
- No release gate changed.

## Backlog: 92 rows, each with exactly one disposition

| Class | Rows |
| --- | ---: |
| VN_EDITORIAL_CHOICE | 14 |
| SOURCE_SPECIFIC_CHOICE | 21 |
| VALID_ALTERNATIVE | 1 |
| UNRESOLVED_EVIDENCE | 18 |
| RIGHTS_OR_POLICY_BLOCKER | 24 |
| LOW_PRIORITY_NO_PRODUCT_IMPACT | 14 |

The source is [DECISION_MATRIX.json](DECISION_MATRIX.json), built by `build-integration.mjs`. Every row has `humanGateUnchanged: true`.

## Work done

- **Research:** 12 workers produced 136 decision records with evidence, counterarguments and measured runtime impact.
- **Escalations:** 11 Sonnet escalations were ruled by an Opus adjudicator, and 4 engine escalations were ruled by reviewers.
- **Reviews:** 4 independent adversarial reviews found 0 BLOCKER and 11 MAJOR, all fixed. One bounded follow-up review followed; its result is in [VALIDATION.md](VALIDATION.md).
  - Caveat: every reviewer is the same model family as the workers. Their agreement is not independent historical corroboration and not expert certification.

## Important findings beyond the backlog

- **Inert profile keys.** Only 2 of the 9 `DEFAULT_SCHOOL` keys change a chart. This is now documented and pinned.
- **combo_15 grade.** The served Thạch Trung Ẩn Ngọc grade rule is not a transcription of the 全書 line it might be cited for.
  - Its current behaviour is pinned.
  - Re-specifying it is an owner decision and a separate PR.
- **Sprint 3B defect.** The contract accepts the Tuần/Triệt marker ids but ignores their flags, which gives a wrong MATCH or NO_MATCH. No production consumer; to be fixed in a separate PR.
- **T1 vs the 全書.** T1, the 2014 Tân Biên file, differs from the 全書 and the engine on:
  - Khôi Việt for Canh, where T1 is the outlier;
  - the Hỏa Tinh start for 亥卯未, where the file prints Dần, confirmed by glyph check;
  - 辛權, where it prints 天梁.

  The engine follows the 全書 / iztro reading in each case. This is labelled as an editorial choice.
- **Hidden Tứ Hóa coupling.** Catalog Tứ Hóa star ids silently follow the runtime table. A future source-scoped Tứ Hóa clause must not use them.

## Remaining genuine blockers

These need human processes or owner and policy decisions:
- the panel's c7 decisions and independent human c9 case design for tuhoa_nham and NC-01;
- registering a Wikisource 卷二 edition;
- the source-scoped Tứ Hóa and natal operands;
- the combo_15 reading;
- the meaning of 閑宮;
- rights clearance for T1, V1 and H1, where the holders are UNKNOWN;
- the R10 schema field;
- the OD-1 re-pin addendum;
- human readers for the Ming prints (all AI-only) and for other T1 printings.

## What this PR does not do

- It does not replace or merge any table or formula.
- It does not activate or approve any rule.
- It does not change public output.
- It claims no rights.
- It does not treat AI agreement as corroboration.
