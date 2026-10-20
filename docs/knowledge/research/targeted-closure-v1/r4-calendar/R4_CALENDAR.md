# R4 calendar convention closure

Inherited decisions are in `vietnamese-editorial-adjudication-v1/a9-fortune/` (A9-02, A9-04, A9-06, A9-07), `escalations/ESCALATION_RULINGS.json` (E-A9-01 to E-A9-04) and `reviews/V2_VIETNAMESE_DOMAIN.md` (V2-02). This note only records the new searches. Machine form: [FINDINGS.json](FINDINGS.json).

## Result

`NO_NEW_EVIDENCE` for all four conventions, scoped to the sources actually searched: the T1 and V1 text layers and the committed repo files. Every inherited outcome stands. `ESCALATIONS.json` is empty because no conflicting classical reading was found.

## What was searched

Case-insensitive greps of the T1 text layer (T1: 10,414 lines by `grep -c ""`; V1: 7,538; sha256 in README) and the V1 text layer, plus the repo files. Counts are hits per file; T1 first, then V1.

| Term | T1 | V1 | Reading |
| --- | --- | --- | --- |
| giờ Tý / 23 giờ | 20 / 2 | 0 / 0 | T1 hour table only (lines 174-181): 23-1 is Tý. No day-change statement. |
| Tý muộn | 0 | 0 | Absent. |
| tháng nhuận | 0 | 0 | Absent. |
| nhuận | 3 | 4 | All unrelated senses (skin, to moisten, a verse). Not the leap month. |
| Tết / Lập Xuân / âm lịch | 0 | 1 (Tết) | The V1 hit is a narrative about a court custom. |
| tuổi mụ / tuổi ta | 0 | 0 | Absent. |

Absence in a pypdf text layer is not proof about the print (as already noted in A9-02).

## Per convention

- **Tý rollover (A9-07):** the table fixes the branch for 23:00-01:00 and nothing else. The date-change half of the engine convention has no located source in these layers. Alternatives B (roll at 23:00) and C (23:xx is same-date Hợi) remain named profiles. State unchanged.
- **Birth-year boundary (A9-02):** no witness states the boundary. Tết stays the Vietnamese-profile default, 立春 a named profile.
- **Leap-month day 15 (A9-04):** no witness states any leap rule. `lunar.js` only flags `isLeapMonth` and contains no rule or rationale comment. The repo docs describe the engine rule and are not sources.
- **Tuổi mụ (A9-06):** no source text. The helper remains conditional on `view.date` or an explicit lunar year, and on the Tý rollover profile.

## Documentation inconsistency to flag (not evidence)

`docs/tuvi/TU_VI_SCHOOL_VARIANTS.md:26` describes the `leapMonth: day15` key as "treat leap month as ordinary", while `DOMAIN_KNOWLEDGE.md:52` and the engine apply the day-15 split. This is a wording mismatch inside repo documentation. It was not edited here (outside the worker's directory); the Lead may route it to the docs owner. It does not change any state.

## Web search

Not performed. Nothing in the local layers pointed to a specific citable primary Vietnamese source, and an unfocused search would not discriminate between conventions.

## Not claimed

No human or expert verification, no `SOURCE_VERIFIED`, no change to runtime, release grants or `RECORD_GRANTS`.

## Open follow-up (not a finding)

The Vietnamese manuals newly identified in `r2-tuhoa/` (Thiên Lương, Tử Vi Nghiệm Lý Toàn Thư; Hoàng Thường and Hàm Chương, Tử Vi Khảo Luận) were not searched by R4. They may state leap-month, Tý-hour or age conventions. Until they are searched, the NO_NEW_EVIDENCE result does not cover them.
