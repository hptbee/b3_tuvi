# V1 review: historical and domain accuracy (R1–R4), Lead summary

The Lead's summary of an AI review. It is not human or expert review. Reviewer: Opus 5.5 (`claude-opus-5-5`, self-reported), high effort requested. Read-only; no git, no repo edits, no downloads.

**Verdict:** no BLOCKER, 2 MAJOR, 9 MINOR items. Every finding was routed to its worker as one bounded fix batch. No follow-up review round was run; the Lead spot-checked each fix (grep of the cited locations).

## MAJOR

| Id | Finding | Disposition |
| --- | --- | --- |
| V1-M1 | R2 counted three Vietnamese manuals as independent; they are more likely one Thiên Lương lineage (same uploader for the TL and T1 "-DV" items; HTHC post-dates TL; all share TL's 庚 order). | Fixed: one lineage throughout; alternative renamed P-VN-THIEN-LUONG-CANH. |
| V1-M2 | The 辛權 upgrade to HIGH rested on that overcounted base. | Fixed: rationale rebased on committed Qing `ws2-1963110.txt:24`, iztro and the TL lineage. Lead decision: keep MEDIUM (strengthened). |

## MINOR

| Area | Finding | Disposition |
| --- | --- | --- |
| R2 | 庚 MEDIUM with `MULTIPLE_VALID_PROFILES` holds even from one lineage; whether the 同/陰 order is a Chinese variant is unverified. | Recorded as open. |
| R2 | 1956 = 2014 typesetting is shown only for dv01 and §8.23; 21 pages unexplained; IA OCR not independent. | Fixed: scope limits stated. |
| R1 | The 怕臨 wording understated an adverse-for-parents valuation. | Fixed: stated, plus a rule forbidding harm paraphrase. |
| R1 | The WS1 L440 北方生人 exception was missing. | Fixed. |
| R1 | Structural confound: all 90 Kình positives are Lộc Tồn-in-Mệnh charts. | Fixed: noted, and checked by `counts.mjs`. |
| R3 | "Condition for condition" overstated. | Fixed: 5 explicit conditions plus 2 B3 choices; the wider 加會 reading may be the more natural one. |
| R3 | "Every 全書 layer names 科" was false. | Fixed: limited to L663, L843, L495. |
| R3 | The Ming commentary `w1_gusui_G.txt:117` annotates the L594 couplet. | Fixed: relabelled; the L594 row is Qing-layer only. |
| R3 | The README cited 2,412 with no C-n table row. | Fixed: row added. |
| R4 | "644 lines" was the file mode. | Fixed: 10,414 lines by `grep -c ""` (10,413 newline-terminated; the file has no trailing LF). |
| R4 | NO_NEW_EVIDENCE covered only T1 and V1. | Fixed: scoped; the R2 manuals are listed as unsearched. |

## Reproduced by the reviewer

- **R1:** excerpt and Juan2 range hashes; readings of the cited lines; the OR predicate.
- **R2:** IA metadata hashes and sizes for every cited file; the Qing cells.
- **R3:** the 108s span (56 code points, `490ffee1…`), the grade code, the line hashes and the stem logic.
- **R4:** the layer hashes and every term count, under NFC.

## Residual uncertainty

The reviewer did not view the IA page images, so the manual table readings remain unverified AI visual reads. The dates of the TL original and of LQL are not established.
