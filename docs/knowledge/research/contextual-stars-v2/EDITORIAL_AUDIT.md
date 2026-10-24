# Contextual Star V1 editorial audit

**Status:** PROVISIONAL INTERNAL review notes (Worker A, model `claude-opus-5-5`, 2026-10-24). AI review, not human or editorial approval. It feeds the V2 Vietnamese rewrite (`inputs/editorial-vi.json`), which is a later task.

**Target:** the 88 Vietnamese entries of [contextual-stars-v1/inputs/editorial-vi.json](../contextual-stars-v1/inputs/editorial-vi.json) (editorial round 3), read against their J2 lines and the Layer A claims in [CLAIMS.json](CLAIMS.json), under the [interpretation and editorial policy](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (Rules A, D, E, G, H). The V1 file is frozen and was not edited.

**Method:** every paragraph, condition note, caution note and conflict note was compared with the claim, its stated conditions and exceptions, and the co-host and counter-verse lines it cites. A case is listed when the Vietnamese departs from the source in either direction: weaker, softer, more generic or more reassuring than the source, or stronger, broader or more certain. Conflict notes were also checked for structural possibility (whether the two readings can ever apply to the same chart).

## 1. Result

**61 cases in 50 of the 88 entries.** Severity: 7 HIGH, 37 MEDIUM, 17 LOW. No case of a certain personal, medical, mortality or fertility prediction was found, and no Han text appears in the Vietnamese.

| Class | Problem | Cases |
| --- | --- | ---: |
| C1 `REMOVED_STRONG_JUDGEMENT` | removed or weakened a strong classical judgement | 8 |
| C2 `SOFTENED_UNFAVOURABLE` | softened unfavourable wording | 10 |
| C3 `SPECIFIC_TO_GENERIC` | turned a specific conditional statement into generic advice or a generic statement | 2 |
| C4 `OMITTED_NEGATIVE_READING` | omitted a negative reading | 4 |
| C5 `UNSUPPORTED_QUALIFICATION` | added a qualification the source does not support | 9 |
| C6 `MORAL_IMAGE_AS_APPLICABILITY` | confused a moral or fate description with an applicability rule | 22 |
| C7 `SPECIFIC_AS_UNIVERSAL` | treated a source-specific statement as universal | 1 |
| C8 `STRONGER_OR_BROADER` | made a reading stronger or broader than the source | 4 |
| C9 `OMITTED_FAVOURABLE_READING` | omitted a favourable reading (mirror of C4; both directions are errors) | 1 |
| | **Total** | **61** |

**Overall pattern.** The V1 text errs mostly in one direction: toward the safer, weaker reading. That follows from the V1 rules that OD-INTERP-01 has revoked: moral and fate images as counter-conditions only, "prefer hình ảnh đủ đầy" for money imagery (Reviewer F2 EDITORIAL 8), and unfavourable tails framed as "lời lưu ý". The few broadening cases are modern reinterpretations of the master–servant palace. Both directions are errors under Rule H.

## 2. Most important corrections

1. **Counter-verses hidden behind an applicability gate (C6, 22 Mệnh entries).** Every favourable Tử Vi and Thiên Phủ Mệnh entry says only that "a verse runs in another direction, so the description does not apply". The verse itself (monastic path, short life, deceit, solitude, injury; crafty and toiling) is never stated, and B3's fail-closed withholding is presented as the source's ruling. The V2 text must state the counter-verse as a reading in its own right, with attribution, and separate "sách cổ chép" from "B3 tạm không áp dụng".
2. **`tu_vi-menh-21` excludes the very star its own line praises (C9).** L274 says the Tử Vi and Tham Lang pair is noble with Hỏa Tinh; the caution withholds the description when Hỏa Tinh is present and never mentions the praise. With `tu_vi-menh-22` now `SOURCE_DISPUTED`, both readings must appear.
3. **Wealth grades lowered to sufficiency (C1).** 大富, 富足, 豐足倉箱, 財氣橫進, 富奢翁 and 發財 are rendered as "đủ đầy", "không thiếu thốn" or "đủ dùng". The source makes wealth claims; Rule A and the policy's first example require "giàu có, sung túc" (attributed), not sufficiency.
4. **Unfavourable verdicts reframed as reminders (C2, C3).** `thien_phu-menh-03` (有始無終 as a "reminder about persistence") and `tu_vi-dien_trach-02` (退祖 as mere "movement, not a loss") invert or neutralise the source's polarity.
5. **Structurally impossible conflict notes (C5).** Lộc Tồn never sits at the four tomb seats and sits at Tí only for Quý-year charts, so the Lộc Tồn conflicts in `tu_vi-menh-02`, `-10` and `-11` partly or wholly cannot arise.
6. **The negative half of a line omitted (C4).** `tu_vi-menh-03` gives only the favourable stems of L129; the same line grades Bính and Mậu births as rise-and-fall with illness. Rule E requires both halves; Rule G governs how the illness symbolism is phrased.

## 3. Cases

Severity: HIGH = polarity inverted or a strong judgement removed; MEDIUM = meaning or scope materially changed; LOW = wording drift. Han in the source column is anchor text only.

### C1 REMOVED_STRONG_JUDGEMENT (8)

_removed or weakened a strong classical judgement._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `thien_phu-dien_trach-02` | HIGH | 大富: great wealth, the strongest wealth grade (Rule A). | "hình ảnh rất đủ đầy"; "một biểu tượng của sự đầy đủ". | Render as rất giàu có (đại phú) per the source, attributed; keep the image framing without lowering the grade. |
| `thien_phu-tai_bach-01` | HIGH | 富足: rich and ample. | "đầy đủ, không thiếu thốn"; "hình ảnh về sự đủ dùng". | Render as giàu có, sung túc (sách cổ chép), not "đủ dùng". |
| `tu_vi-tai_bach-04` | MEDIUM | 富足 … 終身保守: rich and ample, conserving it for life. | "hình ảnh đủ đầy đi cùng tính dè dặt". | Render 富足 as giàu có, sung túc, and 保守 as giữ được của suốt đời. |
| `tu_vi-tai_bach-01` | LOW | 豐足倉箱: abundant, granaries and coffers full. | "kho lẫm đầy đủ … sự đủ đầy". | Use phong túc, kho lẫm đầy ắp: abundance, not sufficiency. |
| `tu_vi-tai_bach-03` | MEDIUM | 財氣橫進: wealth surges in (windfall). | "sự đủ đầy đến bất ngờ". | Render as tiền của đến dồn dập, bất ngờ (hoạnh tiến). |
| `thien_phu-tai_bach-05` | MEDIUM | 富奢翁: a rich and lavish householder (rich, and spending freely). | "gia chủ đủ đầy, nếp sống rộng rãi". | Render both halves: giàu có và xa hoa (phú, xa); do not drop 奢. |
| `tu_vi-thien_di-03` | MEDIUM | 在外發財: makes a fortune away from home. | "việc làm ăn ở nơi xa nhà được mô tả theo hướng thuận lợi". | Render as ra ngoài thì phát tài. |
| `tu_vi-menh-10` | LOW | 奇特: remarkable, extraordinary. | "chỉ là một dấu hiệu thuận lợi chung … không phải một cách cục đầy đủ". | Keep "đặc biệt, khác thường theo hướng tốt" without the diminishing "chỉ là". |

### C2 SOFTENED_UNFAVOURABLE (10)

_softened unfavourable wording._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `tu_vi-menh-02` | LOW | 不耐久: standing and gains do not last; a verdict. | "ghi một lời lưu ý"; "không phải lời nói rằng một người thiếu năng lực" (the source says nothing about ability). | Render as the table's verdict (sách cổ xếp là không bền lâu) and drop the ability disclaimer. |
| `thien_phu-menh-03` | HIGH | Not noble; big first and small later; a beginning and no end (不貴 … 有始無終). | "một lời lưu ý"; "lời nhắc về sự bền bỉ hơn là một lời phán về số phận". | State the verdict: sách cổ xếp là không quý, trước lớn sau nhỏ, có đầu không có cuối; no reframing as a reminder. |
| `tu_vi-dien_trach-02` | HIGH | 退祖: retreats from, fails to keep, the ancestral estate; an unfavourable property verdict (V1 valence UNFAVOURABLE). | "sách không mô tả đó là mất mát hay suy sụp. Đây là hình ảnh về sự dịch chuyển". | Render 退祖 as không giữ được cơ nghiệp tổ tiên (thoái tổ), a traditionally unfavourable sign, and keep the Phá Quân counter-reading. |
| `thien_phu-tai_bach-02` | MEDIUM | 有成敗: success and failure alternate. | "đây là lời nhắc về sự thăng trầm". | Present it as the source's grading (thành bại xen nhau), not as a reminder. |
| `tu_vi-thien_di-07` | LOW | 不安靜: not settled or at peace away from home. | Introduced as "một lời lưu ý". | Introduce it as the entry's unfavourable tail (sách cổ chép …). |
| `tu_vi-no_boc-07` | LOW | 欠力: servants lack strength. | "một lời lưu ý"; "không phải lời chê trách những người xung quanh". | Drop the "lưu ý" framing and the added disclaimer; state the tail. |
| `tu_vi-no_boc-08` | MEDIUM | 招怨逃走: resentment is incurred and servants run away. | "dùng để lưu ý chứ không để phán xét". | Delete the purpose claim; the source states an outcome, attributed as such. |
| `thien_phu-no_boc-05` | MEDIUM | 多背主 … 逃走: servants often turn on the master and run away. | "một lời lưu ý"; "nhằm lưu ý chứ không nhằm quy lỗi cho ai". | State the tail as written, with attribution; delete the purpose claim. |
| `tu_vi-phuc_duc-04` | LOW | 勞心費力 … 不安: mind and body toil, not at ease. | "ít được thảnh thơi"; "một nếp sống bận rộn, nhiều lo toan". | Use không được yên (not at ease) rather than "ít" (seldom). |
| `thien_phu-phuc_duc-06` | LOW | 勞苦過日: days pass in toil. | "một lời lưu ý"; "không phải lời phán về hạnh phúc hay giá trị của một đời người". | State the tail; drop the "lưu ý" framing and the over-wide disclaimer. |

### C3 SPECIFIC_TO_GENERIC (2)

_turned a specific conditional statement into generic advice or a generic statement._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `thien_phu-menh-03` | HIGH | A stem- and seat-specific verdict (Giáp, Canh at five seats). | Reframed as a general reminder about persistence ("lời nhắc về sự bền bỉ"). | Keep the specific verdict with its stem and seat conditions; no advice. |
| `tu_vi-phuc_duc-08` | MEDIUM | 晚年快樂: happy in the late years of life (a stated life stage). | "đến về sau … không gắn với một tuổi hay một mốc thời gian nào". | Render 晚年 as những năm cuối đời / tuổi già; it is a life stage, though not an age. |

### C4 OMITTED_NEGATIVE_READING (4)

_omitted a negative reading._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `tu_vi-menh-03` | HIGH | L129 grades the same Ngọ seat for Bính and Mậu births as rise-and-fall with illness (成敗帶疾). | Only the Giáp, Đinh, Kỷ grade is given; the unfavourable half of the same line is absent (it was the topic-excluded menh-04). | Mention that the same table line gives Bính and Mậu births 成敗 with 帶疾, as traditional symbolism, no diagnosis (Rule E, G). |
| `tu_vi-menh-01` | LOW | L128 gives Nhâm and Quý births at the same seat "does not last" (不耐久). | "Những can năm khác … được ghi theo hướng khác" names no content. | Say plainly that Nhâm and Quý births are recorded as not lasting. |
| `tu_vi-phuc_duc-01` | LOW | IZQA (unregistered) calls Phúc Đức a weak palace for Tử Vi in a man's chart (DSP-09). | No mention of the cross-text reading, unlike tu_vi-no_boc-01, which does mention DSP-05. | Add one attributed sentence that another text grades this palace weak for men (một văn bản khác …). |
| `thien_phu-no_boc-01` | LOW | IZQA (unregistered) grades Nô Bộc weak for Thiên Phủ (DSP-06). | Not mentioned. | Add the attributed cross-text note, as for tu_vi-no_boc-01. |

### C5 UNSUPPORTED_QUALIFICATION (9)

_added a qualification the source does not support._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `tu_vi-tai_bach-04` | MEDIUM | 保守 is about keeping the wealth. | Adds a temperament ("tính dè dặt, biết giữ gìn") the line does not state. | Remove the temperament; keep the wealth-keeping image. |
| `tu_vi-tai_bach-05` | MEDIUM | J2 財富之官 (an official of wealth); J3 and W1 read 財賦之官 (an official of revenue) (RD-04). | Silently follows the revenue reading ("vị quan coi giữ việc tiền của") and adds "Sách không nói đến mức của cải riêng"; conditionNote states "một trong hai là đủ" as fact. | Give both readings with attribution; drop the "no wealth" sentence; mark the Tả/Hữu "one is enough" as B3's reading (DSP-12). |
| `thien_phu-thien_di-03` | LOW | 作巨商: becomes a great merchant. | "Sách không nêu mức của cải nào". | Drop the sentence; 巨商 already states the scale. |
| `thien_phu-phuc_duc-01` | LOW | L798 says calm and enjoying blessings; nothing about temperament. | "hợp với tính ôn hòa thường được gán cho Thiên Phủ" imports the Mệnh temperament line into Phúc Đức. | Remove the cross-palace temperament gloss. |
| `tu_vi-phuc_duc-01` | LOW | 福厚 … 安樂: rich in blessings, ease and comfort. | "phúc phần ở đây là sự an ổn trong tâm …, không phải lời hứa về hoàn cảnh vật chất" (a modern psychological gloss). | Keep the traditional 福 image without redefining it. |
| `tu_vi-menh-02` | LOW | Lộc Tồn sits at Tí only for Quý-year charts (Nhâm: Hợi). | conflictNote: the Lộc Tồn conflict is said to apply to Nhâm or Quý charts. | Restrict the note to Quý. |
| `tu_vi-menh-10` | MEDIUM | Lộc Tồn never sits at the four tomb seats, so Tử Vi with Phá Quân (Sửu/Mùi) can never have Lộc Tồn in the palace; at Tí only Quý-year charts can. | conflictNote lists the Tử Phá clerk prose and the Nhâm/Quý line as co-applying with Lộc Tồn. | Drop the Tử Phá half; restrict the Tí half to Quý. |
| `tu_vi-menh-11` | MEDIUM | As above: Lộc Tồn cannot share Sửu/Mùi with Tử Vi and Phá Quân. | conflictNote cites the Lộc Tồn "remarkable" prose as a conflicting reading. | Remove the Lộc Tồn clause from the note; keep the branch-table conflict. |
| `tu_vi-thien_di-01` | LOW | 左右 (with Tử Vi): Tả and Hữu; whether one suffices is DSP-12. | conditionNote "(một trong hai là đủ)" states B3's disjunctive reading as the condition. | Attribute: theo cách đọc của B3, một trong hai sao là đủ. |

### C6 MORAL_IMAGE_AS_APPLICABILITY (22)

_confused a moral or fate description with an applicability rule._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `tu_vi-menh-01` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-03` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-05` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-06` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-07` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-08` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-09` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-10` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-18` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-21` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-23` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-24` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `tu_vi-menh-25` | MEDIUM | L137 and L139 counter-verses (only fit for the monastic gate; life not long with the two sát; mostly not noble, deceit, solitude, injury) and the L127 tail narrow this grade; they are readings in their own right. | cautionNote: "Sách cổ có câu phú theo hướng khác …; vì vậy mô tả này không được áp dụng khi …" (the verse's content is never stated) | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-01` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-02` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-04` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-05` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-06` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-07` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-08` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-10` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |
| `thien_phu-menh-11` | MEDIUM | L246 counter-verse and L237 prose (crafty and toiling with the four sát meeting; not good with Không/Kiếp, only monastic life blessed; fond of deceit) narrow this grade. | cautionNote: "Sách cổ có câu phú theo hướng khác … vì vậy mô tả này không được áp dụng khi …" | State the counter-verse content with attribution ("Sách cổ có câu phú: … thì chỉ hợp đường tu hành / thọ không dài …") and say separately that B3 tạm không áp dụng mô tả này khi đó; do not present the withholding as the source's ruling. |

### C7 SPECIFIC_AS_UNIVERSAL (1)

_treated a source-specific statement as universal._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `tu_vi-menh-23` | MEDIUM | L316 names no stem; silence, not a statement that every stem qualifies (DSP-22). | "cặp sao này được đánh giá thuận lợi cho mọi can năm, rộng hơn bảng trong mục Tử Vi". | Say the Thiên Tướng line names no stem condition; do not say "mọi can năm". |

### C8 STRONGER_OR_BROADER (4)

_made a reading stronger or broader than the source._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `tu_vi-no_boc-01` | MEDIUM | A historical master–servant image (奴仆). | "ngày nay có thể hiểu rộng là những người cùng làm việc dưới quyền hay hỗ trợ mình". | Keep the historical frame; any modern analogy must be marked as B3 commentary, not the source. |
| `thien_phu-no_boc-01` | MEDIUM | As above (一呼百諾 of servants). | "nay có thể hiểu là sự hỗ trợ từ những người cùng làm việc". | As above. |
| `tu_vi-no_boc-05` | LOW | 多奴多婢: many male and female servants. | "một gia đình hay một nơi làm việc có nhiều người qua lại, nương tựa". | Drop "nơi làm việc"; keep the household image. |
| `tu_vi-no_boc-03` | LOW | 得力: capable servants. | "được việc, đáng tin cậy trong công việc chung". | Keep "đắc lực" in the master–servant frame. |

### C9 OMITTED_FAVOURABLE_READING (1)

_omitted a favourable reading (mirror of C4; both directions are errors)._

| Candidate | Sev. | Source meaning | V1 text | Correction direction |
| --- | --- | --- | --- | --- |
| `tu_vi-menh-21` | HIGH | The same line (L274) says that with Hỏa Tinh the pair is noble (見火星貴). | cautionNote withholds the description when Hỏa Tinh is in Mệnh and never mentions that the line itself treats Hỏa Tinh as ennobling. | Add the L274 Hỏa Tinh nobility and present it beside the L137 verse as a source disagreement (tu_vi-menh-22, SOURCE_DISPUTED). |

## 4. Entries with no case

38 entries showed no fidelity problem beyond the systematic caution wording above: `thien_phu-dien_trach-01`, `thien_phu-dien_trach-03`, `thien_phu-dien_trach-04`, `thien_phu-dien_trach-05`, `thien_phu-dien_trach-06`, `thien_phu-no_boc-02`, `thien_phu-no_boc-03`, `thien_phu-no_boc-04`, `thien_phu-phu_the-03`, `thien_phu-phuc_duc-02`, `thien_phu-phuc_duc-03`, `thien_phu-phuc_duc-04`, `thien_phu-quan_loc-02`, `thien_phu-quan_loc-03`, `thien_phu-quan_loc-04`, `thien_phu-tai_bach-03`, `thien_phu-thien_di-01`, `thien_phu-thien_di-02`, `thien_phu-thien_di-04`, `tu_vi-dien_trach-01`, `tu_vi-dien_trach-03`, `tu_vi-dien_trach-04`, `tu_vi-dien_trach-05`, `tu_vi-phu_the-01`, `tu_vi-phu_the-02`, `tu_vi-phu_the-04`, `tu_vi-phuc_duc-02`, `tu_vi-phuc_duc-03`, `tu_vi-phuc_duc-05`, `tu_vi-phuc_duc-07`, `tu_vi-quan_loc-02`, `tu_vi-quan_loc-03`, `tu_vi-quan_loc-06`, `tu_vi-quan_loc-07`, `tu_vi-tai_bach-02`, `tu_vi-thien_di-02`, `tu_vi-thien_di-05`, `tu_vi-thien_di-06`.

## 5. Limits

- An AI reading of one registered transcription; the classical readings (財富 or 財賦, 天家, 性剛) need a human reviewer.
- The audit judges fidelity to the source, not readability or style. Accepted V1 frames that remain correct (hình ảnh truyền thống, no promise about a person) are not cases.
- The Vietnamese corrections are directions only; the rewrite is a separate task and must pass the V2 fidelity linter and fixtures.
