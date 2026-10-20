# A5 — Vietnamese interpretation terminology (glossary, inconsistencies, style guide)

Scope: Vietnamese product convention (question 2 of CONTRACT.md). This document makes no historical-reading or scientific-validity claim. Chinese terms below are source-specific metadata, never assumed equal to the Vietnamese label. starStatus.json matches T1 (Tân Biên) for the 14 major-star rows; minor-star rows are undocumented. Usage counts come from `TERMS.json` (raw literal substring counts, tests included; short forms such as "Mệnh", "Bình", "hạn", "Thân" also occur inside other words or as earthly branches, so they are upper bounds).

## 1. Canonical glossary

| Concept | Canonical Vietnamese | Accepted variants | Chinese (metadata only) | Record |
| --- | --- | --- | --- | --- |
| 12 palaces | Mệnh, Phụ Mẫu, Phúc Đức, Điền Trạch, Quan Lộc, Nô Bộc, Thiên Di, Tật Ách, Tài Bạch, Tử Tức, Phu Thê, Huynh Đệ (Title Case) | sentence case in running UI text; ALL CAPS chartLabel as a key | 命宮 父母宮 福德宮 田宅宮 官祿宮 奴僕宮 遷移宮 疾厄宮 財帛宮 子女宮=子息宮 夫妻宮 兄弟宮 (Giao Hữu / Tử Nữ only as labelled aliases) | A5-T01 |
| Mệnh / Thân | Cung Mệnh (or Mệnh); Thân as overlay: "Thân cư <cung>" | "Mệnh / Thân" as an input form | 命宮 / 身宮 | A5-T02 |
| Star classes | Chính tinh, Phụ tinh | "sao phụ" in prose | 主星, 輔星/雜曜 (not assumed equal) | A5-T03 |
| Traditional class names | Cát tinh, Sát tinh, Bại tinh (labelled as classification, not verdict) | Hung tinh (1 use) | 吉星 煞星 敗星 | A5-T03 |
| Grades | Miếu, Vượng, Đắc, Bình, Hãm (codes M V Đ B H) | Đắc địa, Hãm địa in prose | source-labelled only (廟/旺/得地/平和/落陷/閑); no crosswalk (A3) | A5-T04, T04b |
| Formation | cách cục; thành cách; phá cách | "Cách cục" as heading | 格局 成格 破格 | A5-T05 |
| Tứ Hóa | Tứ Hóa; Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ | tứ hóa (prose), Hoá, Hóa Kị | 四化 化祿 化權 化科 化忌 | A5-T06 |
| Periods | Đại hạn, Tiểu hạn, Lưu niên, tuổi mụ | đại hạn (casing in PalaceBox) | 大限 小限 流年 虛歲 (小限 and 流年 distinct, never aliased: E-A5-02) | A5-T07 |
| Orthography | Tả Phù; Hỷ Thần and Thiên Hỷ; chi Tí/Tị | Tả Phụ; Hỉ; Tý/Tỵ | 左輔 喜神 天喜 | A5-T08 |

Brightness note: a missing grade code means "no grade recorded", never Bình. Per A3 the VN terms map to the runtime scale M/V/Đ/B/H only; Chinese grade terms are source-labelled metadata per witness and no one-to-one crosswalk is asserted (陷 vs Hãm overlap partially: 18 of 21 WQC 落陷 cells vs 50 runtime H cells).

## 2. Inconsistencies found (inventory of backend/src and frontend/src)

1. **Palace case**: backend `palaceCatalog.js:12-23` Title Case ("Phụ Mẫu"); frontend `structuredAnalysisContract.js:2-15` sentence case ("Phụ mẫu", "Quan lộc", "Tật ách", "Phu thê"); chart keys ALL CAPS (`constants.js:8-11`). Same concept, three renderings.
2. **Cung Thân vs Thân overlay**: `legacy-palaces.v1.json:204` presents "Cung Thân" as a palace, while `palaceCatalog.js:6` and `StructuredAnalysis.jsx:44` say Thân is an overlay, not a 13th palace.
3. **Hỉ vs Hỷ** inside one file: "Hỉ Thần" (`constants.js:50`, `bsArray.json:9`) vs "Thiên Hỷ" (`constants.js:57`).
4. **Tả Phù vs Tả Phụ**: engine canonical Tả Phù (23 raw hits), alias Tả Phụ mapped at `starNames.js:5`. Thai Phụ (`constants.js`, `tuviRules.mjs`) and the Phù stars (Quan/Tử/Bệnh/Trực/Đường Phù) use different letters on purpose; no auto-normalisation.
5. **Tí/Tị vs Tý/Tỵ**: engine chi are Tí/Tị (`constants.js:5`); prose and catalog text use Tý (25) and Tỵ (21); normalisation exists at `starNames.js:23-26`; `conditionEval.js:15` notes "Tý is not Tỵ".
6. **Đắc/Hãm vs Đắc địa/Hãm địa**: runtime labels short (`starCatalog.js:38-44`); `combinations.json` context strings use "Đắc địa" (lines 146, 265, 422, 494, 529, 1523) and "Hãm địa" (1046, 1110, 1744); legacy seed uses title case "Đắc Địa"/"Hãm Địa" (`legacy-stars.v1.json:38,42,75,79`).
7. **Hóa group code**: catalog group `tu_hoa` vs legacy seed `hoa_tinh` (internal; documented in `starCatalog.js`). UI casing: "Tứ Hóa" (`StructuredAnalysis.jsx:406,432`) vs "Tứ hóa hạn" (`:28`) vs lowercase "tứ hóa" (`formulaV1.mjs`).
8. **Period umbrella**: "vận hạn" (11 prose uses, e.g. `Pages.jsx`, `TuViChart.jsx`, `PalaceBox.jsx`) and "Vận hạn tháng nhuận" (`StructuredAnalysis.jsx:29`) vs the specific Đại hạn / Tiểu hạn / Lưu niên. PalaceBox uses lowercase "đại hạn" (line 47).
9. **Cát/Hung/Sát labels**: "Cát Cách", "Hung Bại Cách" (`CachCucPanel.jsx:7-9`), "Sát tinh"/"sát tinh" in both cases, "Hung tinh" once; engine array names good/bad/minor differ from these class names.
10. **thành cách / phá cách tokens**: Vietnamese terms next to English status tokens ("unknown", "not_implemented") at `StructuredAnalysis.jsx:84`.

Not found in code (zero raw hits): Hoá (old tone), Hóa Kị, Đại vận, Tiểu vận, Phu Mẫu, Giao Hữu, Bàng tinh, Trung tinh.

## 3. Recommended rules (summary)

- One Title Case name per palace in headings and API; sentence case allowed in running text; ALL CAPS only as chart key.
- Never describe Thân as a 13th palace.
- Use "Chính tinh" and "Phụ tinh" in UI; do not label star groups "tốt/xấu". Cát/Sát/Bại are traditional class names, labelled as such.
- Use short grade names in UI; accept "đắc địa/hãm địa" in prose; "Nhập Miếu" is a formation-title idiom only.
- "khớp mẫu" is not "thành cách"; "phá cách" only when the source's breaking conditions are implemented.
- Keep Đại hạn, Tiểu hạn, Lưu niên distinct; say "tuổi mụ" for nominal age.
- Star and branch spellings: change only through aliases and a separate PR (A5-T08).

## 4. Brightness terms and Chinese metadata

Keep 廟/旺/得地/平和/落陷/閑 as per-witness metadata beside each source, never as the Vietnamese label and never crosswalked. 閑/閑宮 is not mapped to any VN grade; the only link is the T1 gloss "hãm địa", to be labelled T1-specific. Verse 閑宮 vs 陷 stays open in A3 (Q-BR-01.A).

## 5. Escalations

E-A5-01 grade mapping and 閑 (RESOLVED_BY_A3; verse 閑宮 vs 陷 residual stays with A3); E-A5-02 (小限 distinct from 流年, never aliased) and E-A5-03 (Nô Bộc and Tử Tức canonical; Giao Hữu unattested in repo witnesses, Tử Nữ labelled alias) are RESOLVED_BY_E1 (escalations/ESCALATION_RULINGS.json). E-A5-01 is RESOLVED_BY_A3. See `ESCALATIONS.json`.

## 6. Uncertainty and confidence phrasing (style guide)

Principles: attribute to a named source or school; state the condition; say "thường được luận" rather than a certain outcome; separate "cấu trúc sao khớp" from "lời luận"; never use numeric probabilities; make no health, financial, legal, relationship-outcome or lifespan claims.

Permitted patterns (Vietnamese):
- "Theo [nguồn], khi [điều kiện] thì thường được luận là [ý]."
- "Lá số này khớp mẫu [tên cách]; điều kiện thành cách theo nguồn chưa được kiểm tra."
- "Đây là mô tả cấu trúc sao, không phải dự đoán hay lời khuyên."
- "Một số trường phái luận khác; hồ sơ hiện dùng là [tên hồ sơ]."
- "Chưa đủ dữ kiện (thiếu giờ sinh chính xác / thiếu điều kiện) để luận."
- "Có thể được hiểu là ...", "mang tính tham khảo", "tùy trường phái".

Phrases to avoid:
- Deterministic: "bạn sẽ", "chắc chắn", "nhất định", "tuyệt đối", "số phận đã định", "không thể tránh".
- Unsupported health or life claims: "bị bệnh ...", "đoản mệnh", "tai nạn", "sinh tử", "vô sinh", "tuổi thọ".
- Financial promises: "sẽ giàu", "phát tài chắc chắn", "đầu tư ... sẽ lãi".
- Personal verdicts: "người xấu", "số khổ", "khắc chồng/vợ/cha mẹ", "ly hôn chắc chắn".
- Moralised grades: "sao tốt / sao xấu", "cách tốt / cách xấu" without "theo tên phân loại truyền thống".
- Authority claims: "đã được chuyên gia xác nhận", "kiểm chứng khoa học".
- Unattributed absolutes about Hãm: "Hãm nghĩa là xấu".

Existing wording to keep as the model: `combinationMatch.js:30-31` disclaimer, `CachCucPanel.jsx:134,190`, `StructuredAnalysis.jsx:292`, `TuViChart.jsx:121`. Legacy catalog descriptions (for example `combinations.json:587` "may mắn tột bậc", `:809`) are stronger than this guide and are outside A5 scope.

Confidence labels for UI/docs: use the three-level words "Cao / Trung bình / Thấp" with a one-line reason; do not show percentages or scores.
