# Contextual stars v1: Vietnamese editorial (reviewer note)

Input file: [inputs/editorial-vi.json](inputs/editorial-vi.json), schema `b3.contextual-editorial-vi/1`. It holds one entry for each of the 88 PILOT_READY candidates in [PILOT_SPECS.json](PILOT_SPECS.json) (spec revision 3) and no entry for the 59 EXCLUDED ones. The candidate id is the `editorialRef` key.

**Status: AI draft, not human-reviewed.** The file says `author: AI (Worker E), not human-reviewed` and `secondReview: pending`. A human Vietnamese editor must review every entry before any of it is used. The text grants nothing: every candidate stays disabled and withheld, as [PILOT.md](PILOT.md) states.

## Shape

```
{ schema, method: 'clean_room_from_structured_facts', author, secondReview: 'pending', glossary: [...],
  entries: { "<candidateId>": { paragraphs: [1-3 strings], conditionNote, cautionNote?, conflictNote? } } }
```

- **`paragraphs`:** two paragraphs per entry, 70 to 113 words in total (mean 85). They say what the traditional source describes for this star, in this palace, under these conditions.
- **`conditionNote`:** the condition in plain words: the palace and its branch, the birth stem and the co-host stars.
- **`cautionNote`:** what cancels the reading or puts it on hold. It is drawn from the exclusion tree and the exclusion audit. All 88 entries have one.
- **`conflictNote`:** present on exactly 21 entries (round 3, Lead ruling).
  - Both sides of the 7 co-matchable `SOURCE_CONFLICT` pairs (`coMatch: POSSIBLE`): tu_vi-menh-08 ↔ -18, -09 ↔ -11, -10 ↔ -02, -10 ↔ -11, -25 ↔ -11, thien_phu-menh-08 ↔ -03 and thien_phu-menh-11 ↔ -03.
  - The members of the REPORT_BOTH_WITH_CONFLICT groups MX-01, MX-02, MX-11, MX-12, MX-14 and MX-15.

  No other entry has one. The 22 `NEVER_BY_EXCLUSION` pairs are an opening and its own tail, and are not presented as a disagreement. The same holds for the MX-06 and MX-07 source-tail exclusions, the now disjoint DE-P2-05 pair, the cross-text and cross-edition records, and the reading disputes. The `SCHOOL_VARIANT` sentence (Nhâm Hóa Khoa) appears only on thien_phu-menh-08.

Glossary entries use the shape of the star-library-v2 glossary, `{termVi, concept, meaningVi, avoid[]}`.

## Method (clean room)

- **Read:** the PILOT_READY candidates of `PILOT_SPECS.json`, field by field:
  - `statement` (valence, timing, origin, domain, `meaningSummary`);
  - `scope.summary`;
  - the condition and exclusion trees, and `exclusionAudit.fragments` (rule and example text);
  - `qualifierNotes` and `entryDraft.qualifiers`;
  - `entryDraft.disputes`, the `disputes` and `groups` arrays;
  - `sensitivity` and `limitations`.

  [PILOT.md](PILOT.md) was read in full. The terms and voice follow the star-library-v2 glossary and [EDITORIAL.md](../star-library-v2/EDITORIAL.md).
- **Not opened:** the classical source text (`derived-juan*.txt`), the W1 transcriptions, the IZQA excerpts, and `COVERAGE_MATRIX.json` slices and gists.
- **Disclosure.** The structured English summaries contain short Han anchors (at most 4 characters) and a few English glosses of source idioms. Examples are "granaries full", "one call, a hundred answers" and "robed in brocade". The author saw these. They were rendered as described images, never as quotations, and no Han text appears in the file. The clean-room label holds in the same narrower sense as star-library-v2 revisions 2 and 3.
- **Trees.** Condition and exclusion trees were rendered to readable form by a scratch script, which is not committed. Each `cautionNote` follows the direct exclusion triggers and the compound CO-1 triggers of its tree:
  - **EXCLUDED:** "mô tả này không được áp dụng khi…". The source states the counter-condition ("sách cổ có câu phú theo hướng khác…"); the method, not the book, withholds the reading. Since round 2 no text says "sách cổ không giữ".
  - **UNRESOLVED (brightness, an undefined set, or an unestablished meeting zone):** "mô tả được tạm gác lại vì chưa đánh giá được / chưa xác định được …".

## How cautions are phrased

- **Malefic stars.** The sát tinh are named in full, with their zone: the palace itself, the two tam hợp palaces, the opposite palace, or tam phương tứ chính.
  - Tử Vi in Mệnh excludes on the four sát in Mệnh itself.
  - Thiên Phủ in Mệnh excludes on Địa Không or Địa Kiếp in Mệnh, and on the four sát in Mệnh or in its tam hợp palaces.
  - When a trigger sits only in a wider zone, the text says the source does not define the meeting zone and the reading is put on hold.
- **Minor-star counter-clauses (CO-1).** These are cases where a supporting star has its own clause in the same palace that runs the other way. They are named as "một số sao phụ có lời riêng trong cùng cung", with examples such as Văn Khúc with Hóa Kỵ, or Tả Phụ, Hữu Bật and Lộc Tồn with Đại Hao, Tiểu Hao or Hóa Kỵ.
- **Brightness.**
  - Where a branch table names the seat grade (Ngọ for Tử Vi; Mão and Dậu, Dần, and Tí and Ngọ for Thiên Phủ pairs), the paragraph says the source ties the reading to brightness and that the reading here rests on the palace position only, with the star's own brightness not assessed.
  - Where an exclusion trigger is keyed to a grade (`brightness: BLOCKED`), the caution says the brightness is not yet assessed and the reading is put on hold.
  - No text uses the Miếu, Vượng, Đắc, Bình, Hãm scale.
- **Tứ Hóa.**
  - Each transformation is named with the star that carries it: Hóa Kỵ on Văn Xương, Văn Khúc, Thiên Tướng, Tham Lang, Liêm Trinh or Vũ Khúc; Hóa Quyền and Hóa Lộc on Vũ Khúc.
  - **School variants:**
    - DSP-01 (Nhâm-year Hóa Khoa, Thiên Phủ or Tả Phụ) is stated only where the stem set includes Nhâm: thien_phu-menh-08, for Nhâm-year charts. Round 1 repeated it on every Thiên Phủ entry with `SCHOOL_VARIANT`; it was removed where no reading depends on it. thien_phu-menh-12 and -13 still carry it, pending their reclassification.
    - DSP-02 (Canh-year Hóa Kỵ on Thiên Tướng) is stated as a Canh-year hold in the Tử Vi with Thiên Tướng cautions: Tài Bạch (-02, -03), Phu Thê (-04) and Nô Bộc (-03, -05).
- **Unfavourable readings** are framed as images and never as fate:
  - "lời nhắc", "hình ảnh … không phải lời phán";
  - the monastic verses are "hình ảnh lịch sử … không phải lời khuyên";
  - character and vocational images that could read as judgements (the monastic verses, the moral verse and the character verse) are now EXCLUDED candidates and have no entry.

## How conflicts are phrased

Every conflict note names where the other statement sits (which entry, verse or prose layer) and which way it points. It then uses the fixed frame "các nguồn ghi khác nhau … được nêu song song, không chọn bên nào". No note ranks one statement over another.

- **REPORT_BOTH groups:** the note names the counterpart statement.
  - MX-01: the Tử Vi and Tham Lang tables at Mão and Dậu.
  - MX-02: the "có của mà không quý" verse against the Thiên Tướng table at Thìn and Tuất.
  - MX-11, MX-12, MX-14 and MX-15: the palace pairs (the origin of the estate, ease, worry, and the strength of the verdict).
- **Co-matchable `SOURCE_CONFLICT` pairs:**
  - the Tử Vi and Phá Quân tables against the clerk prose;
  - Lộc Tồn with Tử Vi against the Nhâm and Quý line and against the clerk prose;
  - the Tử Vi and Thiên Tướng table against the verse;
  - the Thiên Phủ and Liêm Trinh tables against the prose at Thìn (Giáp, Canh).

  Agreeing tables (AG-19, AG-20, AG-21) are named as agreeing, not as a conflict.
- **An opening against its own tail** (`NEVER_BY_EXCLUSION`, MX-06, MX-07): no conflict note. The paragraph or caution may say that the source has a different statement for the malefic case, which then takes over.
- **Cross-text records** (IZQA), the cross-edition claim (DSP-26) and **reading disputes** no longer get a conflict note. Where the spec asks for it, the point is kept in the cautionNote: tu_vi-no_boc-01 says that another text rates Nô Bộc weak for Tử Vi (DSP-05). Where a condition depends on the chosen reading, the reading is kept in the paragraph or caution: Lộc as Hóa Lộc or Lộc Tồn (DSP-35) in thien_phu-tai_bach-05, and Không as Địa Không (DSP-34) in thien_phu-quan_loc-02.
- **Agreement groups** (AG-nn) are described as two entries that go in one direction. Stem lists that differ are described as "chỗ mỗi mục nói thêm", silence rather than conflict, following DSP-22.

## Sensitive content

- No health, illness, death, lifespan, accident, fertility or child outcome appears. "thọ", "con cái" and "vợ con" are not used.
- **Finance (Tài Bạch, Điền Trạch, the cách tài quan labels).** Every reading is framed as an image or a rank label of the source, with "không phải lời hứa hẹn / dự đoán về tiền bạc, tài sản". The terms "giàu có", "phú quý" and "phát tài" are not used. "Great wealth" and "wealthy" are rendered as "hết sức sung túc" or "có của", always as described images.
- **Kin (Phu Thê).** The text uses "hình ảnh tượng trưng" and states that it gives no marriage prediction and no spouse traits. The referent of the firm temperament (DSP-14) is left open, as in the spec.
- **Servants (Nô Bộc).** The text uses "người giúp việc, người dưới" within an explicit "quan hệ chủ tớ của xã hội xưa".
- **Estate (Điền Trạch).** The fixed terms are cơ nghiệp tổ tiên, cơ nghiệp sẵn có, tự gây dựng and rời xa cơ nghiệp tổ tiên. No legal term such as thừa kế is used.
- **Timing.** DELAYED readings use "trước khó sau dễ", with no age or date.
- **No mention** of the app, of AI, or of a prediction made by the product.

## Glossary additions (24)

The star-library-v2 glossary (41 entries) stays the base. Its terms are reused unchanged: sách cổ, cung có Thân cư, sát tinh, đồng cung, độ sáng, Tứ Hóa, ngoại lệ có điều kiện, and the palace glosses. The additions are:

| Term | Concept |
| --- | --- |
| bảng xếp cách | The Mệnh branch-and-stem table, kept distinct from bảng tra |
| cách; cách quý; cách tài quan | Rank labels |
| văn võ | Civil and military paths |
| can năm sinh | Birth stem |
| đứng một mình; Chính tinh duy nhất trong cung | Solo host (not vô chính diệu) |
| cung đối diện | Opposite palace |
| hai cung tam hợp; tam phương tứ chính | Meeting zones |
| sáu sát tinh; bốn sát tinh | Malefic sets |
| sao Hao | Đại Hao and Tiểu Hao |
| supporting-star names | Tả Phụ, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt, Địa Không, Địa Kiếp, Đại Hao, Tiểu Hao |
| Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ | Named transformations |
| các trường phái ghi khác nhau | School variants |
| mục (của sao) | Star entry |
| câu phú; phần văn xuôi | Verse and prose layers |
| phần đuôi | Source tail |
| tạm gác lại | Fail-closed hold |
| độ sáng chưa được đánh giá | Brightness not assessed |
| các nguồn ghi khác nhau; nêu song song, không chọn bên nào | The conflict frame |
| quý nhân | Patron |
| người giúp việc, người dưới; quan hệ chủ tớ xưa | Servants |
| cơ nghiệp tổ tiên; cơ nghiệp sẵn có; tự gây dựng; rời xa cơ nghiệp tổ tiên | The origin of an estate |
| đường tu hành; cửa chùa | Monastic image |
| trước khó sau dễ | Delayed timing |
| cung Thiên Di | Palace gloss |

## Checks run (author's scratch scripts, not committed)

- **Coverage:** all 88 PILOT_READY ids, and no EXCLUDED id. The top-level and entry keys are exact.
- **Word counts:** 70 to 113 per entry (the limit is 40 to 120).
- **Framing:** every paragraph carries a traditional frame (sách cổ, theo truyền thống, a named mục, câu phú or bảng xếp cách).
- **Certainty words:** none, checked against the linter list plus chắc, luôn, không bao giờ and bảo đảm.
- **Sensitive terms:** none, checked against the linter list plus a wider health, death, kin, money, legal and app list.
- **Format:** no Han, no `<` or `>`, no control characters, and all text is NFC.
- **conflictNote:** present on every entry that requires one, with the neutral phrase. The trường phái difference is named wherever a SCHOOL_VARIANT entry's stem set includes Nhâm, and the Nhâm Hóa Khoa sentence appears nowhere else (apart from the two entries awaiting reclassification).
- **Wording (round 2):** no "sách cổ không giữ" or "không được giữ", and no "Tả Phù".
- **Brightness:** explained on every entry with `brightness: BLOCKED` or a named seat grade. Tứ Hóa is named on every `tu_hoa: ENCODED` entry.
- **conflictNote set:** exactly the REPORT_BOTH members plus both sides of the `coMatch: POSSIBLE` disputes (21 entries). The check fails on a missing note and on any extra one.
- **Shingles:** the largest 8-word shingle overlap between two entries' paragraphs is 0.15. The notes share fixed phrasing by design, for example the same Mệnh malefic caution.
- **`lintContextualProfile`:** run over the `entryDraft`s with `editorialRef` set to the candidate id and the editorial text (paragraphs and notes joined) as `{editorial}`:
  - per star × palace batch: 16 batches, all valid, 0 findings;
  - across palaces: Thiên Phủ as one profile (38 entries) and Tử Vi as two mixed-palace profiles (23 and 35), with 0 findings;
  - the largest cross-palace text similarity is 0.559 for Tử Vi and 0.606 for Thiên Phủ, against the 0.8 threshold.

## Known limits

1. **AI draft.** A human Vietnamese editor must review naturalness, register and the consistency of the glosses. A domain reviewer must confirm the renderings of rank labels and images.
2. **Clean room in the narrow sense.** The text rests on Worker B's English summaries. Any error in a summary carries into the Vietnamese. In particular, the images for Nô Bộc, Điền Trạch and Phúc Đức are short summaries of single clauses.
3. **Simplified cautions.** Large CO-1 exclusion trees (for example thien_phu-tai_bach-02, tu_vi-thien_di-07, thien_phu-thien_di-01, thien_phu-phuc_duc-06) are summarised in prose. The tree, not the prose, is authoritative. Round 2 re-checked these four entries, plus thien_phu-thien_di-03 and tu_vi-phu_the-01, against their trees: EXCLUDED triggers say "không được áp dụng" and UNRESOLVED triggers say "tạm gác lại". Some minor UNRESOLVED branches of other entries are still grouped under "một số tổ hợp sao phụ".
4. **Structurally narrow matches.** Some unfavourable tails can match only rarely, because most sát triggers are brightness-keyed and therefore on hold (tu_vi-no_boc-07, thien_phu-no_boc-05). The cautions say so, but an editor may prefer shorter wording.
5. **Repeated note phrasing.** The Mệnh malefic cautions and the Thiên Phủ Mệnh conflict note are shared constants across entries of the same palace. They are accurate but repetitive. An editor may vary them.
6. **Interpretive glosses written from general knowledge:**
   - Thiên Phủ's "tính ôn hòa", from the star-library-v2 summary ("kho tàng của lá số" was removed in round 2);
   - Vũ Khúc "được gắn với tiền tài";
   - the modern gloss of văn võ and of the servants image.

   An editor should confirm them or remove them.
7. **No release.** Nothing here is source-verified, human-verified or approved for publication.

## Round 2 (Worker B spec fixes and Reviewer F2)

**Spec fixes applied:**
- **tu_vi-menh-18:** the caution now carries the Tử Vi malefic counter-conditions. Four sát in Mệnh means the reading does not apply; any of the six sát only elsewhere in tam phương tứ chính means it is held back. The "mọi lá số" wording is gone.
- **Thiên Tướng Hóa Kỵ (Canh, school variant):** stated as a hold in tu_vi-phu_the-04, tu_vi-no_boc-03 and tu_vi-no_boc-05.
- **thien_phu-no_boc-05 and thien_phu-phuc_duc-06:** the conditionNote and cautionNote were rewritten from the new scope summaries and the trees. The added minor cases are Lộc Tồn for no_boc-05, and Hữu Bật, Lộc Tồn, Văn Xương and Tả Phụ for phuc_duc-06. phuc_duc-06 also has a neutral note for DSP-36.
- **MX groups:**
  - tu_vi-menh-05, -09, -19, -21 and -25 now describe the agreeing table as agreeing.
  - MX-01 and MX-02 notes name only the opposing statement.

**Reviewer F2 findings applied:**
- **Attribution.** Withholding is attributed to the method, not the book: "sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …". Every "sách cổ không giữ" is gone.
- **EXCLUDED and UNRESOLVED wording.** thien_phu-thien_di-03 (Đà La), tu_vi-phu_the-01 (Lộc Tồn), thien_phu-thien_di-01 (Lộc Tồn in tam phương), thien_phu-tai_bach-02 (Hỏa Tinh, Liêm Trinh) and tu_vi-thien_di-07 (Văn Khúc, Tả Phụ) now match their trees.
- **tu_vi-quan_loc-02:** the counterpart is now stated correctly. It is the opening that needs the star to be very bright plus auspicious stars, and it is held back for brightness. "lời nhắc nhẹ" was removed.
- **Tham Lang pairs:** tu_vi-quan_loc-08, tu_vi-tai_bach-09 and tu_vi-dien_trach-06 now say that the reading is held back when Tham Lang sits where the book rates it dark.
- **Embellishments removed:**
  - "đầy đặn nhất";
  - "qua nhiều đời";
  - "trường hợp hiếm";
  - "trở thành một thương nhân lớn", now "theo lối buôn bán lớn";
  - "kho tàng của lá số".
- **Money imagery softened** to "đủ đầy": tu_vi-tai_bach-01, -03, -04, -09; thien_phu-tai_bach-05; thien_phu-dien_trach-02; tu_vi-thien_di-03.
- **The Nhâm Hóa Khoa sentence** is kept only where the stem set includes Nhâm. The note on tu_vi-tai_bach-04, which carried only that sentence, was dropped.
- **tu_vi-menh-10:** "khác thường" becomes "đặc biệt".
- **Terminology:** "Tả Phụ" replaces "Tả Phù" throughout, following the star-library-v2 records and the engine star names. "Tí" and "Tị" are kept; an editor may choose "Tý" and "Tỵ".

Round 2 left three items waiting on Worker B: the entries expected to become EXCLUDED, the conflict notes for disputes that never co-match, and the Tham Lang brightness hold. Round 3 resolves all three.

## Round 3 (spec revision 3: 88 ready, 59 excluded)

- **Removed (13 entries, now EXCLUDED):**
  - Mệnh: thien_phu-menh-12, -13; tu_vi-menh-16, -19, -22;
  - Tài Bạch: tu_vi-tai_bach-08, -09;
  - Nô Bộc: tu_vi-no_boc-02, -04;
  - Quan Lộc: tu_vi-quan_loc-04, -05, -08;
  - Điền Trạch: tu_vi-dien_trach-06.

  The three Tham Lang pair entries that carried the round-2 brightness hold are among them, so that hold no longer appears in the file.
- **Added (2 entries), written from their specs:**
  - thien_phu-thien_di-04: Thiên Phủ with Vũ Khúc in Thiên Di, the same trading image as the Liêm Trinh pair. The note says that the Vũ Khúc opening is solo-scoped and is not used for the pair.
  - tu_vi-phuc_duc-08: Tham Lang with Tử Vi in Phúc Đức, a delayed reading of ease with no age or date. The caution lists the Hỏa Tinh, minor-star and brightness or set holds.
- **Conflict notes:** cut to the final list of 21 entries; see the Shape section. The notes on tu_vi-menh-02 (against Lộc Tồn, menh-10) and on menh-10 and menh-11 were rewritten to name only co-matchable statements. The DSP-36 note on thien_phu-phuc_duc-06 and the DE-P2-05 note on tu_vi-tai_bach-01 were removed.
- **Stale caution:** thien_phu-tai_bach-02 no longer says that Vũ Khúc withholds the reading.
- **Trees re-checked** for the EXCLUDED and UNRESOLVED wording, including the structurally implied branch leaves (SI-1):
  - tu_vi-phu_the-01 now lists Lộc Tồn and Văn Xương with Địa Không or Địa Kiếp as EXCLUDED;
  - tu_vi-phuc_duc-01 drops "bị loại";
  - the conditionNotes of tu_vi-thien_di-07 and tu_vi-quan_loc-02 follow the widened scopes.
- **Small wording:** tu_vi-dien_trach-05 now describes AG-14 as two sides of one favourable direction.
- **Scope note for Worker B:** the scope summary of thien_phu-tai_bach-02 says that Tả Phụ and Hữu Bật exclude and that a Văn Khúc grade clause is UNRESOLVED. Neither appears in the tree. The caution follows the tree.
