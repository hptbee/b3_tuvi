# Star library v2: Vietnamese editorial revision (reviewer note)

Input file: [inputs/editorial-vi.json](inputs/editorial-vi.json) (`b3.star-library-v2-editorial/1`). The packet assembly reads it; the shape is documented in the file's `shapeDoc` block. Plan: [STAR_KNOWLEDGE_V2_PLAN.md](../../../planning/STAR_KNOWLEDGE_V2_PLAN.md).

The text is AI-written (`author: ai_editorial_agent`, `secondReview: pending`). It grants nothing: every star stays withheld until the human review gates in the plan approve its `contentDigest`.

## Method (clean room)

- **What the author read:** only the structured facts of the V1 packet ([README](../star-library-v1/README.md)):
  - attribute values and confidence;
  - themes (key, `labelVi`, polarity);
  - `disputedReadings` (state, alternatives, affects);
  - `limitationsVi`, `gaps` and `excludedScopes` kinds;
  - V1's own Vietnamese text.
- **Terminology** comes from two project files:
  - [A5 terminology](../vietnamese-editorial-adjudication-v1/a5-terminology/TERMINOLOGY.md);
  - [the terminology standard](../full-knowledge-audit/TERMINOLOGY_STANDARD.md).
- **What the author did not open:** no classical source file, no evidence locator target and no legacy meaning seed. `sourceTextVisibleToAuthor` is `false`.
- **Han text:** none appears in the file. Supporting-star names that occur in V1's Han dispute alternatives are written as their standard Vietnamese names, such as Kình Dương, Đà La and Quan Phù.

## What changed versus V1, and why

1. **Structure.** V1 had one dense paragraph per star. V2 has three parts:
   - a 2–4 sentence `summaryVi`;
   - 2–5 `explainerVi` paragraphs in a fixed order: attributes (hành, nhóm sao, hóa khí, cung chủ), then favourable and neutral themes, then cautionary themes, then disputes and interactions;
   - `limitationsVi`.

   Non-expert readers get one idea per paragraph.
2. **Disputes in the reader's text.** Each V1 dispute is now stated plainly in the reader-facing text, using the pattern "các nguồn ghi khác nhau…" or "có nguồn ghi…, có nguồn ghi…". Each one is also mirrored in `disputeNotes`: every V1 `disputedReadings` entry is covered, and every attribute in its `affects` is a key. The notable fixes:
   - **Cự Môn:** V1 privileged Thủy ("theo ghi chép chính"); both readings are now equal.
   - **Tham Lang element:** V1's limitation said three readings, but the facts list four (including khí Mộc / thể Thủy). All four are given.
   - **Thái Dương and Thái Âm dipper:** V1 stated Nam and Bắc đẩu as settled, and the Trung thiên practice note lived only in `gaps`. The text now says both, with how weakly each is supported. Recorded as `basis: v1_gaps`.
   - **Liêm Trinh:** the three readings of hóa khí are spelled out, along with the conditional Quan Lộc role and the scope of thứ đào hoa.
   - **Thiên Phủ:** V1 said "một số sao khác". The text now names the Kình Dương / Đà La conflict.
   - **Phá Quân:** V1 mentioned "một sao khác" and omitted the Tử Vi conflict. Both conflicts, with Tử Vi and with Thiên Phủ, are now named.
   - **Thiên Tướng:** V1 first asserted steadfastness and then hedged. The text now presents it as an open conflict.
   - **Thiên Cơ:** V1 said "phạm vi… hiểu theo nhiều cách". The text now explains which condition is in question.
3. **Removed wording not backed by a structured fact.** These details were in V1 prose but have no theme or attribute behind them:
   - Tử Vi: "khiêm cung";
   - Thái Âm: "ngay thẳng" and "rượu và sắc";
   - Tham Lang: "cờ bạc, rượu chè";
   - Thiên Tướng: "phụ tá bên cạnh Tử Vi" and "thích chuyện ăn uống".

   V1's corrector had the source lines in view, so some of these may be faithful. They were dropped only because the clean-room rule allows nothing else. Restoring any of them is a source-review decision, not an editorial one.
4. **Polarity wording.** Each theme's V1 polarity is signalled with one fixed phrase: "mặt thuận lợi", "trung tính" or "điểm cần lưu ý".
5. **Limitations.** Every star carries the same five boundary statements:
   - general meaning, not a reading;
   - classical text concerns cung Mệnh or the cung có Thân cư;
   - the whole chart decides;
   - no health, life, childbirth or money predictions;
   - few witnesses, all from one text family, not checked against print and not expert-reviewed.

   Star-specific lines follow: thin evidence for Thiên Cơ and Thiên Lương, LOW-confidence attributes, withheld gender and kinship material for Thái Dương and Thái Âm, and Phá Quân's Phu Thê / Tử Tức role saying nothing about anyone's marriage or children.
6. **One term per concept.** The `glossary` has 32 entries, each with the variants to avoid. Examples:
   - "cung có Thân cư" replaces V1's "nơi Thân cư";
   - only "sách cổ" is used, never "sách xưa";
   - only "luận giải", never "lời luận";
   - only "sáng" / "tối", never "lạc hãm";
   - "điểm cần lưu ý" replaces "mặt / lời lưu ý";
   - "thọ" is always marked as a symbol, never "tuổi thọ".
7. **Palace glosses** are added for non-experts, for example "cung Quan Lộc, cung nói về công danh, sự nghiệp".

## Style rules

- Frame every attribute or theme as tradition: "theo sách cổ", "truyền thống xem / mô tả", "được ghi là", "được cho là". Never write a statement about a person: no "bạn", no "người có sao này sẽ".
- Never present a disputed value as settled. Give each reading, and do not rank them unless V1 does.
- Avoid deterministic words, verdicts and moralised grades. That rules out "chắc chắn", "nhất định", "sao tốt / sao xấu" and "hung tinh"; cát tinh and sát tinh appear only as traditional class names.
- Make no health, life, childbirth or financial prediction. Wealth and longevity themes are marked as symbols.
- Names: star names in Title Case; palace names in Title Case after a lowercase "cung"; hóa khí terms capitalised. Keep Ám (Cự Môn) and Ấm (Thiên Lương) distinct.
- Format: plain text only, with no `<` or `>`, no HTML, no control characters and no Han.
- Limits per star: at most 24 paragraphs, ≤4000 characters each and ≤24000 in total. The current maximums are 12 paragraphs (Thái Âm) and 2,540 characters (Liêm Trinh).

## What a human Vietnamese editor should check

1. **Language:** naturalness, register and rhythm for a general reader, and the same tone across the 14 records.
2. **Glosses written from general knowledge rather than V1 facts.** Confirm or correct:
   - the palace glosses (especially Nô Bộc "bạn bè, người dưới" and Phúc Đức "phúc phần");
   - the hóa khí glosses: Đế tọa "ngôi vị của bậc đế vương", Ấm "che chở như bóng cây", Ấn "con dấu của người giữ chức vụ", Hao "hao tán, tiêu hao".
3. **Readings that need a domain check:**
   - Thiên Cơ's condition, simplified to "khi sao sáng" (the underlying term is the top brightness grade);
   - Thất Sát's variant "giáng tinh";
   - Liêm Trinh's "Quan Phù";
   - Thiên Phủ's "Lệnh tinh";
   - Tham Lang's "vị thần giải trừ tai ách";
   - Phá Quân's "một từ có thể nghĩa là vợ con hoặc chỉ là vợ".
4. **Public text that mentions the app:** Thất Sát's explainer says the app's chart data uses Kim only. Decide whether this belongs in released text.
5. **Sensitive cautionary wording:** Phá Quân's "khắc nghiệt với người thân" and Tham Lang's desire themes. Check them against the A5 personal-verdict list.
6. **The removed V1 details** in item 3 above: decide with the source reviewer whether any should return.
7. **Re-review on change:** any change must bump that record's `editorialVersion`. It also changes the record's `contentDigest`, which voids prior approvals.

## Revisions

`skv2-editorial-1` covers all 14 records. If source re-verification (Worker A) corrects an attribute, only that star's text is revised, and its `editorialVersion` moves to `skv2-editorial-2`.
