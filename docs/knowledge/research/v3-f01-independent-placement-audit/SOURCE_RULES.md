# Source rules and exact provenance

[sources.authored.json](sources.authored.json) pins16 bounded passages by file, inclusive LF line span and SHA-256. Nine new short Tân Biên spans additionally pin PDF text offsets and surrounding-context digests; `verify-pdf.mjs` verifies them against the exact working PDF. The acquisition receipt pins its2202452 bytes and SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`. All other corpora remain references, not copies.

T1 is Vân Đằng Thái Thứ Lang, *Tử Vi đẩu số tân biên*, registered digital working edition `tan-bien-retypeset-277-cover-1956`. Printed and PDF page numbers coincide for these passages. Rendering pages10/14/17/36 confirmed direction prose, Tân's table row, Triệt contradiction and Thiên Phủ grades. Independent review also inspected11/15. This is verification of a modern digital working edition, not authentication of an original1956 printing. Ming W1 is AI-only transcription; Qing WS2 is the existing revision1963110 Wikisource family; modern iztro documentation is a captured contemporary report. Repetition across mirrors is not independent historical corroboration.

## Hỏa/Linh

All branch arithmetic uses Tí=0 through Hợi=11 and birth-hour *steps* from Tí=0. Starting palace counts as Tí, so a Sửu birth moves one step, not two.

| Year group | T1 §8.6.3 p11 Hỏa / Linh start | Modern report §17 Hỏa / Linh start |
|---|---|---|
| Thân–Tí–Thìn | Dần / Tuất | Dần / Tuất |
| Tị–Dậu–Sửu | Mão / Tuất | Mão / Tuất |
| Dần–Ngọ–Tuất | Sửu / Mão | Sửu / Mão |
| Hợi–Mão–Mùi | **Dần / Tuất** | **Dậu / Tuất** |

T1 p10 explicitly gives Dương nam/Âm nữ: Hỏa forward, Linh reverse; Âm nam/Dương nữ: Hỏa reverse, Linh forward. Formal tree: validate stem/branch/hour/sex → select year group → source-local starts → determine sex/year-polarity direction → signed hour steps modulo12. Source nodes: T1-HL-START and T1-HL-DIRECTION. No brightness or interpretation follows from placement.

The modern capture preserves `亥卯未人酉戌房` and a Nhâm Thìn/Mão-hour worked example counting both stars forward. `MODERN_FORWARD_CANDIDATE` generalizes that example for comparison with separately executed iztro default. The example alone is not proof of universal historical or sex-independent doctrine. The actual iztro default agrees on all20 Hỏa/Linh comparisons across these10 inputs. A universal school attribution remains blocked.

The B3 formula combines T1-like sex directions with the modern Dậu start for Hợi/Mão/Mùi. The audit preserves this as a documented **engine convention**, without inventing a single historical source for the hybrid. An unexpected branch outside all evidenced alternatives is MISMATCH, not an automatic school variant. No runtime profile is activated here.

## Thiên Mã

Modern §16 and Qing WS2 original58 give year-branch table: Dần/Ngọ/Tuất→Thân; Thân/Tí/Thìn→Dần; Tị/Dậu/Sửu→Hợi; Hợi/Mão/Mùi→Tị. These are the four independently derived outputs. Their source locators, branches and table binding remain explicit. Ten actual fixtures cover all four groups and cross-check iztro. Other placements are negative controls, not alternative dates manufactured to force a result.

T1 p15 **prints** `Tân, Tý, Thìn` in the Dần row. The image agrees with the text layer: it is not an OCR correction. Reading `Thân` is an editorial inference supported by the parallel Qing/modern table, not an authenticated repair of T1. The audit executes the explicit modern/Qing rule instead of silently correcting T1.

## Tứ Hóa

The frozen [variant matrix](../knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json) is reused by exact profile/row pointers, target hashes and full-file hash. Every tuple is ordered Lộc, Quyền, Khoa, Kỵ. Each fact records the transformed **carrier ID** separately from its branch; co-location alone cannot identify a carrier. Four source profiles are compared: MING_W1_AI, QING_WS2, T1_TANBIEN and IZTRO_DOC. The engine table is observed, not used as an expectation source.

| Stem / slot | Ming W1 AI | Qing WS2 | T1 working PDF | Modern / engine observation |
|---|---|---|---|---|
| Canh Khoa | Thiên Đồng | Thái Âm | Thái Âm | Thái Âm |
| Canh Kỵ | Thiên Tướng | Thiên Đồng | Thiên Đồng | Thiên Đồng |
| Tân Quyền | Thái Dương | Thái Dương | **Thiên Lương** | Thái Dương |
| Nhâm Khoa | Thiên Phủ | Thiên Phủ | Tả Phù | Tả Phù |

W1 f76L c10 preserves `庚日武同相為首…壬梁紫府武宿是`; it remains AI-only, not image-authenticated here. Qing original80/82 has `庚日武阴同为首` (simplified spelling in the captured witness) and `壬梁紫府武宿是`. T1 p14 visually confirms **Thiên Lương** in the Tân Quyền cell. This closes that working-PDF image-check gap, not the possibility of a typesetting error or the historical edition question. Other stems retain their complete source-row bindings through the frozen matrix; no hybrid transformation table is created.

## Tuần / Triệt

Tuần: determine the Giáp start branch of the birth year's ten-year sexagenary decade, then use the literal six-pair table. With stem index `s`, year branch `b`, start=`b−s mod12`; its two unpaired branches are start−2 and start−1. The implementation uses the literal table, with six independent Giáp-start controls. Opposite-parity stem/branch tuples are impossible sexagenary inputs and are rejected. T1 p17 and Qing original169–171 agree. Adjacent actual dates1994-02-09/10 cross Quý Dậu → Giáp Tuất and Tuần Tuất/Hợi → Thân/Dậu.

Triệt: Giáp/Kỷ→Thân/Dậu; Ất/Canh→Ngọ/Mùi; Bính/Tân→Thìn/Tị; Đinh/Nhâm→Dần/Mão; Mậu/Quý→Tí/Sửu. Modern §25 and Qing original166 give this table. T1 p17 table and diagram agree, but its Canh Ngọ example says **Thân/Dậu**. Both are preserved; Canh/T1 comparisons are SOURCE_AMBIGUOUS even where the table matches. No textual correction is selected.

These are marker *placements*, not definitions of 空, 空亡, blocking effects, or marker interpretation predicates. F-10 interpretation remains separate.

## Brightness

Reused source matrix T1/W2/WQC gives original labels and locators per cell. At the independently derived natal branch, the audit compares the engine display mark against those source labels. A moved engine star cannot pass a grade check at its old branch. The comparison-only family fold maps miếu/廟/入廟→M, vượng/旺/旺地/旺宮→V, đắc/得地→Đ, bình hòa/平和/和平/平→B, hãm/陷/陷地/落陷→H. All raw strings remain visible. 利/利益/不得地 and multi-label values have no guessed fold; these remain SOURCE_AMBIGUOUS. This diagnostic crosswalk is not approval to use a grade in interpretation or to equate every source term.

All112 compared major-star grade instances match T1's source matrix; W2/WQC disagreements remain visible. Ref001 Thiên Phủ/Dậu: T1 `Bình hòa: Mão, Dậu, Sửu` (p36), W2 J2:239 `酉宮旺地`, WQC 旺. F-05 therefore has a real grade-discriminating leaf witness: a source-scoped 廟旺 requirement tests false with the T1 B family and true with W2 V. No overall applicability is inferred while D-1 and other conjuncts remain open; B vs V is not a hard polarity contradiction.

The other eight displayed grade rows retain earlier provenance gaps. No engine Hóa/Xương/Khúc/Mã/Lộc display grade is promoted to an interpretation operand.

## Period facts

T1 §10.1 p20 preferred method: Cục at Mệnh, then +10 per palace in the sex/year-polarity direction. Modern §4 agrees on direction and Mệnh start; its Cục age link is retained through #217 source context.96 labels across eight covered cores match both B3 and iztro. T1 p21 preserves an alternate next-palace start, and Qing original175 explicitly starts at Phụ Mẫu or Huynh Đệ. No alternate is selected or erased. The ambiguous alternate prose is inventoried but not made a synthetic passing oracle.

T1 §10.3 p22 / modern §5: year groups start Tiểu hạn at Thìn, Tuất, Mùi, Sửu respectively for Dần/Ngọ/Tuất, Thân/Tí/Thìn, Tị/Dậu/Sửu, Hợi/Mão/Mùi; male forward, female reverse by nominal age. The packet derives ages1–12, and iztro confirms the age1 branch on all10 inputs. B3's audited output does not emit Tiểu hạn: NOT_VERIFIED is preserved. Age-boundary policy beyond that, Lưu đại hạn, lưu niên and other temporal interpretations remain gaps. No P7 interpretation begins.
