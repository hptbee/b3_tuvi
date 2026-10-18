# Self-critique — Agent B

This is an adversarial pass over this packet. Each item gives the objection, the check made, and what changed.

## A. Issues found and fixed during the pass

| # | Objection | Check | Fix |
| --- | --- | --- | --- |
| 1 | The brightness method note said the runtime B marks fill branches that T1 does not list | Re-parse of T1 §3: every one of the 14 stars lists all 12 branches; Bình hòa is explicit for Tử Vi (L1032) and Thiên Phủ (L1120) | Note corrected. 168/168 equality holds without any fill rule |
| 2 | The first T1 parser accepted prose lines such as "Hãm địa gặp Tuần…" | Tightened to `- X địa:` lines plus the two Bình hòa lines; source spans now end at the grade lines | Result unchanged (168/168), spans corrected |
| 3 | Pointer entries ("劫空 relations: see 地劫") inflated the relation count | Removed one pointer. Turned the 化祿/祿存 pointer into the actual rule 喜見祿存 | 59 relation definitions, all with a governing locator |
| 4 | The overview column "no profile differs" hid the iztro direction variant for 火星 | The column now matches any `differs` in the placement entry | 火星 now shows T1 and IZTRO |
| 5 | The 祿存 alias cited the verse 科權祿合 rather than the note that actually widens 祿 | Quote changed to 祿存亦是祿 (E:195) | — |
| 6 | First draft: "every 全書 placement gives the runtime result" | Not true for the 長生 direction (WS2 L130 男順女逆), the 辛 魁/鉞 order, or flowing-year keyed stars | Wording narrowed in SUPPORTING_STAR_SEMANTICS.md §1 |
| 7 | Several excerpt line numbers were wrong (IZM, T1 off by one; E 祿存 block off by two; multi-line W1 joins broken by column numbers) | The script check flagged 12, then 2, then 0 failures | All locators fixed; the checker strips W1 column numbers on multi-line joins |

## B. Objections checked and kept, with the reason

1. **"全書 天空 = runtime Địa Không is over-claimed."** The claim is about placement only.
   - The 全書 verse places 天空 by hour from 亥, counting backward, with worked examples. This is in two editions (W1 K:60–63, AI; WS2 L86–90).
   - The iztro doc has the same verse under the name 地空.
   - Other uses of 天空 (WS3:7 天空截空最紧; W2:536 亦畏忌天空) are linked to the hour star only as an inference, and are marked as such.
   - 天 and 地 are distinct glyphs, so the AI-misread risk is low, but HW3-B-02 is still filed.
   - The Qing edition is a second edition, not a second reading of the Ming print. Their agreement is still the best evidence available.
2. **"The 魁鉞 verse order proves the runtime 辛 assignment wrong."** Not claimed. The verse names branch pairs. Its first-named animal fits the runtime 魁 in four pairs, but not for 辛, so verse order is not used as a star assignment.
3. **Derived geometry.** Brute-force enumeration over the runtime placement formulas confirms:
   - 左右同宮 only in month 4 (未) and month 10 (丑);
   - 左右夾 only around 未 (months 3, 5) and 丑 (months 9, 11);
   - 左右 opposite only in months 1 and 7;
   - 魁鉞夾 only 丙丁 at 戌 and 壬癸 at 辰;
   - 魁鉞 opposite for 甲戊庚 (T1: 甲戊), trine for 乙己辛 (T1: + 庚);
   - 劫空 同宮 only at hour 1 (亥) and hour 7 (巳), flanks only around 亥/巳 (hours 2, 6, 8, 12), opposite only at hours 4 and 10 (寅申);
   - Lộc–Mã 同宮 or opposite only for 甲 and 庚, on 寅申;
   - Thương/Sứ always flank 遷移.

   Side finding: the wave-2 dossier lists the 劫空 flank only at k = 1 and k = 7. The flank also occurs at k = 5 and k = 11, the mirrored orientation. This does not change the "only 亥/巳" conclusion.
4. **Polarity crosswalk.** It is a finding aid. 不得地 and 利益 never create a hard conflict, and text claims (無用, bất tắc) are counted separately. The count "34 runtime cells in conflict" means a conflict with **at least one** witness. Some of these cells agree with other witnesses (e.g. Văn Xương 寅: H agrees with most 全書 tables and conflicts only with W2). The per-witness tables show this.
5. **Is the runtime Văn Xương/Văn Khúc row a shifted or mirrored copy of some witness?** All 24 rotations and reflections were tested against WQC, W2 and V1. The best match still has 1–3 hard conflicts, so no transform explains the row. It is recorded as untraced, not as a mis-indexed copy.
6. **T1 equality is not independent of extraction.** The re-parse uses the same pypdf text layer as wave 2, so it is independent of the wave-2 script only. Page-image checks remain HW-09 and HW3-B-10.
7. **H1 (Hàm Số) Hóa grades.** H1 cites "có sách ghi nhận" without naming a source. H1 relays T1 for the major stars, but its Hóa grades are not T1 (T1 grades only Hóa Kỵ). They are kept as one more profile, not as evidence about the 全書.
8. **The WS2 transcription is digital** (Wikisource, simplified characters). Visible copy errors: 免 for 兔 (L52), 戍 for 戌 (L58), and 挟火 vs W1 挨次 (L76). Each is quoted as printed.
9. **Count inflation.**
   - 30 identity records, of which 17 are full depth. The brief ones (e.g. 天使, 龍池) carry placement and at most one relation.
   - Relation definitions and placement statements are listed per record. They are not multiplied by palaces.
   - No 168-cell supporting-star index was built.
10. **Repeating wave 2.** Where this packet restates a wave-2 finding (昌曲夾 geometry, the T1 conflicts for Xương/Khúc, the Kỵ all-H row, the Tứ Hóa D1–D3 variants), it cites wave 2 and labels the point as a confirmation. The new material is listed in SUPPORTING_STAR_SEMANTICS.md §1 and README.md.

## C. Known limits

- The Ming placement verses for 昌曲, 輔弼, 魁鉞 and 天馬 (frame 75) and for 長生 (frame 78) were not read; the Ming evidence for those placements is therefore missing (HW3-B-01, HW3-B-03).
- Thiên Mã 申 Đ: "no source found" covers T1 §3.30, the wave-2 matrix witnesses and the 全書 lines read. No wider search was made.
- The Ming 卷二 palace text (W1 counterpart of W2) remains untranscribed. The W2 地空 heading has no Ming check.
- This packet does not read DZ beyond the wave-2 notes.
