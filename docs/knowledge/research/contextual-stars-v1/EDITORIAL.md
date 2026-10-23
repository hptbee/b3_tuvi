# Contextual stars v1: Vietnamese editorial (reviewer note)

Input file: [inputs/editorial-vi.json](inputs/editorial-vi.json), schema `b3.contextual-editorial-vi/1`. It holds one entry for each of the 99 PILOT_READY candidates in [PILOT_SPECS.json](PILOT_SPECS.json) and no entry for the 48 EXCLUDED ones. The candidate id is the `editorialRef` key.

**Status: AI draft, not human-reviewed.** The file says `author: AI (Worker E), not human-reviewed` and `secondReview: pending`. A human Vietnamese editor must review every entry before any of it is used. The text grants nothing: every candidate stays disabled and withheld, as [PILOT.md](PILOT.md) states.

## Shape

```
{ schema, method: 'clean_room_from_structured_facts', author, secondReview: 'pending', glossary: [...],
  entries: { "<candidateId>": { paragraphs: [1-3 strings], conditionNote, cautionNote?, conflictNote? } } }
```

- **`paragraphs`:** two paragraphs per entry, 70 to 107 words in total (mean 85). They say what the traditional source describes for this star, in this palace, under these conditions.
- **`conditionNote`:** the condition in plain words: the palace and its branch, the birth stem and the co-host stars.
- **`cautionNote`:** what cancels the reading or puts it on hold. It is drawn from the exclusion tree and the exclusion audit. All 99 entries have one.
- **`conflictNote`:** present on 75 entries. It is required on 72 of them: members of a REPORT_BOTH_WITH_CONFLICT group, or entries whose draft carries a `SOURCE_CONFLICT` or `SCHOOL_VARIANT` dispute. Three more entries carry an optional note for a reading dispute (DSP-04, DSP-16, DSP-33).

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
  - **Directly cancelled:** "sách cổ không giữ…" / "mô tả không được giữ…".
  - **UNRESOLVED (brightness, an undefined set, or an unestablished meeting zone):** "mô tả được tạm gác lại".

## How cautions are phrased

- **Malefic stars.** The sát tinh are named in full, with their zone: the palace itself, the two tam hợp palaces, the opposite palace, or tam phương tứ chính.
  - Tử Vi in Mệnh excludes on the four sát in Mệnh itself.
  - Thiên Phủ in Mệnh excludes on Địa Không or Địa Kiếp in Mệnh, and on the four sát in Mệnh or in its tam hợp palaces.
  - When a trigger sits only in a wider zone, the text says the source does not define the meeting zone and the reading is put on hold.
- **Minor-star counter-clauses (CO-1).** These are cases where a supporting star has its own clause in the same palace that runs the other way. They are named as "một số sao phụ có lời riêng trong cùng cung", with examples such as Văn Khúc with Hóa Kỵ, or Tả Phù, Hữu Bật and Lộc Tồn with Đại Hao, Tiểu Hao or Hóa Kỵ.
- **Brightness.**
  - Where a branch table names the seat grade (Ngọ for Tử Vi; Mão and Dậu, Dần, and Tí and Ngọ for Thiên Phủ pairs), the paragraph says the source ties the reading to brightness and that the reading here rests on the palace position only, with the star's own brightness not assessed.
  - Where an exclusion trigger is keyed to a grade (`brightness: BLOCKED`), the caution says the brightness is not yet assessed and the reading is put on hold.
  - No text uses the Miếu, Vượng, Đắc, Bình, Hãm scale.
- **Tứ Hóa.**
  - Each transformation is named with the star that carries it: Hóa Kỵ on Văn Xương, Văn Khúc, Thiên Tướng, Tham Lang, Liêm Trinh or Vũ Khúc; Hóa Quyền and Hóa Lộc on Vũ Khúc.
  - **School variants:**
    - DSP-01 (Nhâm-year Hóa Khoa, Thiên Phủ or Tả Phù) is stated in every Thiên Phủ conflict note that carries `SCHOOL_VARIANT`. The note adds that the reading does not key on Hóa Khoa. For thien_phu-menh-08, whose stem set includes Nhâm, the variant is stated for Nhâm-year charts.
    - DSP-02 (Canh-year Hóa Kỵ on Thiên Tướng) is stated in the Tử Vi with Thiên Tướng Tài Bạch cautions, as a Canh-year hold.
- **Unfavourable readings** are framed as images and never as fate:
  - "lời nhắc", "hình ảnh … không phải lời phán";
  - the monastic verses are "hình ảnh lịch sử … không phải lời khuyên";
  - the moral and character images (tu_vi-menh-19, thien_phu-menh-12) say explicitly that they are not a judgement of any person.

## How conflicts are phrased

Every conflict note names where the other statement sits (which entry, verse or prose layer) and which way it points. It then uses the fixed frame "các nguồn ghi khác nhau … được nêu song song, không chọn bên nào". No note ranks one statement over another.

- **REPORT_BOTH groups:** the note names the counterpart statement.
  - MX-01 to MX-05 cover the Mệnh tables against the verses and prose.
  - MX-10 to MX-12 and MX-14 to MX-16 cover the palace pairs: timing, the origin of the estate, ease, worry, and the strength of the verdict.
- **Auto-declared `SOURCE_CONFLICT`** between a favourable opening and a malefic tail of the same star and palace: the note says the same section has a less favourable statement for the malefic case, and that both are reported side by side.
- **Cross-text records.** IZQA's weak-palace grades (DSP-05, DSP-06, DSP-09) and the Lộc Tồn condition (DSP-31) are stated as "một văn bản khác…" and never presented as the only reading. This follows DSP-05's instruction.
- **The cross-edition claim** (DSP-26, Giáp only) is stated as "một văn bản khác nêu … với riêng can Giáp". The quarantined claim's wording is not reused.
- **Reading disputes are named neutrally** ("được hiểu khác nhau", "các cách đọc khác nhau"), together with the reading the condition uses. Examples are the pair lists (DSP-12), Lộc as Hóa Lộc or Lộc Tồn (DSP-35), Không as Địa Không (DSP-34), the attachment of a tail (DSP-13, DSP-33) and the repunctuation (DSP-16).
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
| supporting-star names | Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt, Địa Không, Địa Kiếp, Đại Hao, Tiểu Hao |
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

- **Coverage:** all 99 PILOT_READY ids, and no EXCLUDED id. The top-level and entry keys are exact.
- **Word counts:** 70 to 107 per entry (the limit is 40 to 120).
- **Framing:** every paragraph carries a traditional frame (sách cổ, theo truyền thống, a named mục, câu phú or bảng xếp cách).
- **Certainty words:** none, checked against the linter list plus chắc, luôn, không bao giờ and bảo đảm.
- **Sensitive terms:** none, checked against the linter list plus a wider health, death, kin, money, legal and app list.
- **Format:** no Han, no `<` or `>`, no control characters, and all text is NFC.
- **conflictNote:** present on every entry that requires one, with the neutral phrase. Every SCHOOL_VARIANT entry names the trường phái difference.
- **Brightness:** explained on every entry with `brightness: BLOCKED` or a named seat grade. Tứ Hóa is named on every `tu_hoa: ENCODED` entry.
- **Shingles:** the largest 8-word shingle overlap between two entries' paragraphs is 0.16. The notes share fixed phrasing by design, for example the same Mệnh malefic caution.
- **`lintContextualProfile`:** run over the `entryDraft`s with `editorialRef` set to the candidate id and the editorial text (paragraphs and notes joined) as `{editorial}`:
  - per star × palace batch: 16 batches, all valid, 0 findings;
  - across palaces: Thiên Phủ as one profile (39 entries) and Tử Vi as two mixed-palace profiles (28 and 42), with 0 findings (the full Tử Vi set exceeds the snapshot bound);
  - the largest cross-palace text similarity is 0.558 for Tử Vi and 0.496 for Thiên Phủ, against the 0.8 threshold.

## Known limits

1. **AI draft.** A human Vietnamese editor must review naturalness, register and the consistency of the glosses. A domain reviewer must confirm the renderings of rank labels and images.
2. **Clean room in the narrow sense.** The text rests on Worker B's English summaries. Any error in a summary carries into the Vietnamese. In particular, the images for Nô Bộc, Điền Trạch and Phúc Đức are short summaries of single clauses.
3. **Simplified cautions.** Large CO-1 exclusion trees (for example thien_phu-tai_bach-02, tu_vi-thien_di-07, thien_phu-thien_di-01, thien_phu-phuc_duc-06) are summarised as "một số tổ hợp sao phụ". The tree, not the prose, is authoritative. Where the tree mixes EXCLUDED and UNRESOLVED triggers of the same star, the caution may say "không được giữ" for a case that is technically on hold. Both mean that the reading is not shown.
4. **Structurally narrow matches.** Some unfavourable tails can match only rarely, because most sát triggers are brightness-keyed and therefore on hold (tu_vi-no_boc-07, thien_phu-no_boc-05). The cautions say so, but an editor may prefer shorter wording.
5. **Repeated note phrasing.** The Mệnh malefic cautions and the Thiên Phủ school-variant sentence are shared constants across entries of the same palace. They are accurate but repetitive. An editor may vary them.
6. **Interpretive glosses written from general knowledge:**
   - Thiên Phủ as "kho tàng của lá số" and its "tính ôn hòa", both from the star-library-v2 summary;
   - Vũ Khúc "được gắn với tiền tài";
   - the modern gloss of văn võ and of the servants image.

   An editor should confirm them or remove them.
7. **No release.** Nothing here is source-verified, human-verified or approved for publication.
