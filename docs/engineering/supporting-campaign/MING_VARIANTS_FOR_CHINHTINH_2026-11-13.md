# Ming-edition variants in two Chính Tinh section lines (handoff note, 2026-11-13)

**Research note only.** This note changes, withholds and releases nothing. It is handed to the Chính Tinh (main-star) campaign, which owns the affected records. Source authentication and rights stay `UNRESOLVED`.

## Finding

During supporting-star research (wave 2), four lines of the Qing 《紫微斗數全書》 read differently in the Ming 葆和堂 新鋟 edition on 識典古籍 (SDZJ0170). B3 pins the Qing lines in the iztro transcriptions `derived-juan2.txt` (J2) and `derived-juan3.txt` (J3). V1 to V3 are in 卷四 of SDZJ0170 and change the **subject stars** of a line, not just its wording. V4, in 卷五, differs in wording only.

| Id | Section | Qing (B3 pin) | Ming SDZJ0170 | Effect |
| --- | --- | --- | --- | --- |
| V1 | 疾厄 (Tật Ách) | `J2-685` 羊鈴主一生災少，身體健旺伶俐。 | 魁鉞主一生灾少 | A favourable "few calamities" line moves from the Kình Dương/Linh Tinh pair (adverse stars) to the Thiên Khôi/Thiên Việt pair (auspicious stars). |
| V2 | 父母 (Phụ Mẫu) | `J2-845` 魁鉞主父母榮貴同吉星雙全。 | 魁鈴主父母榮貴 | The Ming text pairs Khôi with Linh Tinh. This is probably a transcription error. |
| V3 | 妻妾 (Phu Thê) | `J2-598` 天魁天鉞多主夫婦美麗，坐妻宮必主得妻財，加吉星同主貴美夫婦。 | 天魁、天鉞多主夫婦美麗。天馬坐妻宫，必主得妻才 | The Ming text adds 天馬. Whether 得妻財 then belongs to Thiên Mã rests on the platform's modern punctuation and is unverified. No B3 unit cites J2-598. |
| V4 | 魁鉞 section (Qing 卷三, Ming 卷五) | `J3:495` 魁鉞重逢殺湊痼疾尤多 | 重逢殺凑，痼疾烟霞 | 痼疾烟霞 reads as an idiom of a recluse's love of landscape, not as chronic illness. The polarity of the clause may differ, so neither reading may be shown alone. Its use in B3 units was not checked. |

**How these readings were seen.**
- A first wave-2 pass read the platform's server-rendered chapter HTML (卷四 and 命圖 only) and found V1 and V2.
- A second pass, the same day, rendered the pages in an anonymous browser (no login, no CAPTCHA, no download). It saw all four lines character by character in the platform's standardized traditional-character display.
- The platform marks this transcription 粗校 (rough proofread).
- Neither pass checked the woodblock scan: its viewer could not be made legible. None of the four lines has been checked against the W1 National Archives of Japan print images either. All four need an image check before anyone relies on them.

## Released main-star units that cite these lines

Each unit lists the line among the section sources of every sentence (`sentenceMap[*].sourceIds`). The cohort files are under `docs/engineering/release-preparation/`.

| Line | Cohort | Units (all RELEASED in `v3-release.v1.json`) |
| --- | --- | --- |
| `J2-685` | `tat-ach-batch1-cohort` | `P2:tu_vi:tat_ach:1`, `P2:thien_phu:tat_ach:1`, `P2:thien_tuong:tat_ach:1`, `P2:that_sat:tat_ach:1`, `P2:pha_quan:tat_ach:1` |
| `J2-685` | `tat-ach-d2-cohort` | `P2:cu_mon:tat_ach:1` |
| `J2-845` | `phu-mau-batch2-cohort` | `P2:vu_khuc:phu_mau:1`, `P2:that_sat:phu_mau:1`, `P2:pha_quan:phu_mau:1` |

Where the public text depends on these lines:

- **`P2:vu_khuc:phu_mau:1`**
  - Its exclusion cites the Khôi Việt line ("chủ phụ mẫu vinh quý") as one reason the reading is not shown when Thiên Khôi or Thiên Việt is in Phụ Mẫu.
  - Under V2 the Ming line would name Khôi and Linh Tinh. Linh Tinh is already in that unit's adverse exclusion set, so the favourable line would then point at a star already excluded for another reason.
- **`P2:cu_mon:tat_ach:1`**
  - Its exclusion lists the minor stars whose own Tật Ách lines "say more" about the case. The set includes Kình Dương and Linh Tinh, but not Thiên Khôi or Thiên Việt.
  - Under V1 the favourable line would belong to Khôi/Việt instead, which the exclusion set does not cover.
- **The other units** cite the lines only as section context. The Chính Tinh campaign should confirm that no sentence depends on the subject stars of these two lines.

## Suggested next steps (for the Chính Tinh campaign; nothing is done here)

1. Image-check both lines in the W1 print (NAJ 子060-0001) and, if possible, a second Ming witness.
2. If V1 or V2 is confirmed as a genuine edition variant, decide through that campaign's normal path how the affected units treat it:
   - show the disagreement,
   - make the exclusion cover both readings, or
   - leave it withheld as UNRESOLVED.
   Any text change goes through the governed revision and fresh-review path.
3. Do not adopt a precedence between the Qing and Ming readings without an owner decision.

Research source: the wave-2 SDZJ0170 / 全集 packet (session file, not in the repository). Wave-1 context: [WAVE1_RESEARCH_2026-11-13.md](WAVE1_RESEARCH_2026-11-13.md).
