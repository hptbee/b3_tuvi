# Contextual Interpretation V2: Vietnamese editorial (Layer C)

**Status:** AI draft (Worker A, model `claude-opus-5-5`, 2026-10-24, branch `claude/civ2-editorial` from `origin/claude/contextual-interpretation-v2` @ `f7a0e11`). `secondReview: pending`. It is not a human, editorial, classical-expert or owner review, and it grants nothing: every candidate stays disabled and WITHHELD.

**Data:** [inputs/editorial-vi.json](inputs/editorial-vi.json) (`b3.contextual-editorial-vi/2`; its `shape` key documents every field). **Inputs:** [SPECS.json](SPECS.json) (Layer B, specs revision 2), [CLAIMS.json](CLAIMS.json) (Layer A), [EDITORIAL_AUDIT.md](EDITORIAL_AUDIT.md) and the frozen V1 text in [contextual-stars-v1/inputs/editorial-vi.json](../contextual-stars-v1/inputs/editorial-vi.json). **Policy:** [interpretation and editorial policy](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01).

## 1. Coverage

| | Entries |
| --- | ---: |
| Candidates with an `entryDraft` in SPECS.json | 144 |
| Editorial entries | 144 (one each, none for any other candidate) |
| Carried V1 entries (revised) | 88 |
| Promoted V1 exclusions (new text) | 20 |
| Thiên Đồng pilot (new text) | 36 |
| With a `conflictNote` | 31 |
| With a `publicationRestriction` code (KIN, HEALTH, LONGEVITY) | 25 |
| Carried entries with at least one audit fix | 50 |

Polarity is copied from SPECS.json for every entry (95 favourable, 35 unfavourable, 8 mixed, 6 neutral) and the text was written to that polarity and to the CLAIMS.json strength.

## 2. Method

1. **Read the source first.** Every new entry was written from its J2 (or J3) line, the Layer A claim and the SPECS.json condition and exclusion trees. Source lines were read but never copied; the Vietnamese contains no Han.
2. **Carried entries** start from the V1 round-3 text (87 of 88 have unchanged trees; `tu_vi-menh-21` changed under Lead ruling 3) and are revised for:
   - every EDITORIAL_AUDIT.md case that applies (listed per entry in `auditFixes`);
   - the counter-verse content of the Mệnh cautions;
   - method attribution of holds.
3. **Three voices are kept apart** (Rule D):
   - the source: "Toàn Thư ghi…", "sách cổ…", "câu phú…";
   - B3's method: "phương pháp của B3 không áp dụng…", "B3 tạm gác mô tả lại", "theo cách đọc của B3";
   - disputes: "các nguồn ghi khác nhau… nêu song song, không chọn bên nào".
4. **Preconditions are always named** in `conditionNote`: palace, branch, co-host, birth stem, solo host, and the quorum B3 reads (for example "ít nhất hai trong bốn sao" for `thien_phu-menh-12`).
5. **`cautionNote`** gives:
   - the source's own tails and exceptions, with their content;
   - the minor-star clauses the specs use as exclusions;
   - every UNRESOLVED hold (brightness, meeting zone, quorum, Tứ Hóa school variant, Tuần/Triệt), marked as B3's hold.
6. **`conflictNote`** appears only where a REPORT_BOTH group, a co-matchable SOURCE_CONFLICT, a source-disputed classification or a co-matchable cross-text dispute remains. Structurally impossible conflicts were removed (see §5).
7. **Rule G.** There is no "sẽ" and no second-person address. Illness, injury, eye ailment and longevity images are framed as traditional symbolism ("theo quan niệm truyền thống…, không phải lời chẩn đoán…").

## 3. Main corrections against V1

1. **Counter-verses are stated, not hidden (22 Mệnh entries, audit C6).**
   - **Tử Vi Mệnh grades.** The cautions now say what the verses say: two sát, life not long in traditional terms; the four sát, only the monastic gate; with the four sát, the prose says wealth needs many auspicious stars and reaches commoner level only. For Tử Vi with Thất Sát they add the L139 verse: mostly not noble, deceit, solitude, injury; a monk fares well.
   - **Thiên Phủ Mệnh grades.** The cautions state L246 and L237: crafty and toiling with the four sát in the three directions; not good with Không/Kiếp, only a monastic is blessed; fond of deceit.
   - **Who holds the reading back.** The withholding is described as B3's method ("đây là cách B3 giữ một lời đọc lại, không phải sách cổ xóa bỏ cách"), not as the book cancelling the grade.
2. **`tu_vi-menh-21` and `-22` (audit C9).** The L274 line's own Hỏa Tinh nobility is now in the text. Hỏa Tinh no longer withholds -21. The conflict with the L137 monastic verse and with the L138 moral verse is reported both ways (MX-04, SOURCE_CONFLICT).
3. **Wealth grades restored (C1).** The grades are now rendered as follows:
   - 富足: "giàu có, sung túc";
   - 大富: "đại phú, tức rất giàu có";
   - 豐足倉箱: "phong túc, kho lẫm đầy ắp";
   - 財氣橫進: "tài khí hoạnh tiến, tiền của đến dồn dập, bất ngờ";
   - 富奢翁: "giàu có và xa hoa";
   - 發財: "phát tài".

   V1 had "đủ đầy", "không thiếu thốn" and "đủ dùng".
4. **Unfavourable verdicts kept as verdicts (C2, C3).**
   - `thien_phu-menh-03`: "không quý, trước lớn sau nhỏ, có đầu mà không có cuối". It is no longer a reminder about persistence.
   - `tu_vi-dien_trach-02`: "thoái tổ: không giữ được cơ nghiệp tổ tiên". It is no longer "movement, not a loss".
   - The "lời lưu ý" or "lời nhắc" framing and the purpose disclaimers ("để lưu ý chứ không để phán xét") are gone from every tail.
5. **Negative halves restored (C4).**
   - `tu_vi-menh-03` now mentions the Bính/Mậu half of L129 (rise and fall with illness, as symbolism).
   - `tu_vi-menh-01` names the Nhâm/Quý "not lasting" half.
   - `tu_vi-phuc_duc-01` and `thien_phu-no_boc-01` carry the attributed cross-text weak-palace notes.
6. **Unsupported glosses removed (C5, C8).**
   - The temperament reading of 保守 and the cross-palace temperament gloss in `thien_phu-phuc_duc-01`.
   - The "no amount of wealth" sentences.
   - The modern-workplace reinterpretations of the master–servant palace.
   - The psychological redefinition of 福.
7. **Readings attributed.**
   - `tu_vi-tai_bach-05` gives both readings of the homophone "phú": wealthy official (J2) or revenue official (J3, Ming).
   - The "one of the two is enough" readings of 左右 are marked as B3's reading.
   - `tu_vi-menh-23` no longer says "every stem".
   - `tu_vi-phuc_duc-08` renders 晚年 as the last years of life.
8. **Impossible conflict notes fixed.**
   - Lộc Tồn never sits at the four tomb seats and sits at Tí only in Quý years.
   - So the Lộc Tồn conflict is now limited to Quý (`tu_vi-menh-02`, `-10`) and removed from `tu_vi-menh-11`.
   - `tu_vi-menh-10` gains the co-matchable conflict with the L138 moral verse.

## 4. New entries

- **Promoted V1 exclusions (20).**
  - Moral, monastic and character verses are rendered at the source's strength, attributed, with their quorum and zone holds: `tu_vi-menh-16`, `-19`, `-20`, `-22`, `thien_phu-menh-12`, `-13`.
  - The illness half of L129 is `tu_vi-menh-04`.
  - Kin counts and kin harm in Huynh Đệ and Phu Thê are written faithfully. Each count is framed as the book's traditional count, never a fact about a family; publication is restricted separately.
  - `tu_vi-phuc_duc-09` and `thien_phu-phuc_duc-05` (DSP-55) keep both halves of the delayed verdict. Each states that the co-host's undelayed temple clause differs only in onset.
- **Thiên Đồng pilot (36).**
  - J2 entries are attributed to quyển 2; the J3 verses (`menh-28`, `-29`, `-32`) to quyển 3 as an unregistered transcription.
  - `menh-29` reports the DSP-57 cross-text dispute neutrally. J3 states no counter-condition; J2 states an idle-seat verse and the malefic prose. B3 does not import the J2 conditions into the J3 claim.
  - The Tứ Hóa school variants for Canh are named where a Hóa Kỵ trigger depends on them (`menh-06`, `huynh_de-06`, `dien_trach-05` and the CO-1 holds). The run-together Khoa/Quyền/Lộc clause (DSP-48) is noted in `quan_loc-07`.
  - The Nhâm Hóa Khoa variant (DSP-01) is noted as context in `thien_phu-menh-12` and `-13`.

## 5. Glossary

The V1 glossary is kept (with "Tả Phụ" spelling and method-hold wording). These terms were added:

| Term | Use |
| --- | --- |
| Toàn Thư ghi; sách cổ chép | Mandatory attribution frame for every traditional statement |
| B3 tạm gác lại; theo cách đọc của B3 | A method decision, never presented as the book cancelling a grade |
| cửa thiền; đường tu hành | The monastic image, kept as written, never advice |
| thọ không dài; có thọ | Longevity symbolism, always framed as traditional; no age, no "sẽ" |
| tật bệnh; tật ở mắt; hình thương | Health or injury symbolism, never a diagnosis |
| gian trá; ưa dối trá; thất nghĩa | Moral images, at the source's strength and attributed |
| giàu có, sung túc; đại phú; phong túc | Wealth grades as the source states them; never lowered to "đủ đầy" |
| hạ cục; hạ cách | Low grade, kept as low |
| thoái tổ | Not keeping the ancestral estate; unfavourable |
| vãn niên | The last years of life, a life stage, not an age |
| phản bối | The reversed seat of quyển 3 |
| nghề cửu lưu | The nine trades of the old society, as the book's image |

## 6. Checks

- **Coverage and polarity.** 144 drafts, 144 entries, no entry without a draft, 0 polarity mismatches.
- **Rule G (interim).** There are 0 certainty markers from the V1 linter's `CERTAINTY_TERMS` list, 0 second-person forms and 0 certain personal predictions (a certainty or second-person marker together with a health, death or fertility term).
  - The V2 linter (`CERTAIN_PERSONAL_PREDICTION`, `POLARITY_MISMATCH`) is not on `origin/claude/contextual-interpretation-v2` at `f7a0e11`. These checks reimplement it from the V1 term lists; Worker C's linter must be run when it lands.
- **Topic terms (informational under the policy).** The V1 `SENSITIVE_TERMS` list matches money terms in 25 entries and health terms in 4. These are faithful renderings of source wealth grades and illness symbolism, attributed, and Rule A requires them; under the V1 linter they would have been blockers.
- **Validators.** `validate-contextual-stars-v2.mjs` reports OK (6 of 6 tests pass), `scripts/research/validate-research.mjs` PASSED, and the doc-link check PASSED.

## 7. Limits and open items

- **An AI draft of one registered transcription.** A human Vietnamese editor must review it (`secondReview: pending`). Readings of 財富/財賦, 天家, 二殺, 性剛 and every quorum stay open for a human classical reviewer.
- **CO-1 cautions.** The minor-star cautions summarise the SPECS.json exclusion audit; they are only as exact as that coding. A spec change requires the caution to be regenerated.
- **A conflict the specs still declare but that cannot happen.** SPECS.json still declares `tu_vi-menh-10` against `tu_vi-menh-11` as a co-match POSSIBLE. Lộc Tồn can never share Sửu or Mùi with Tử Vi and Phá Quân, so the editorial reports no such conflict; the spec entry should become never-co-match.
- **Out of scope.** The L804 female-solo clause (a woman with Thất Sát alone in Phúc Đức) is a separate solo statement and is not part of `tu_vi-phuc_duc-09`.
