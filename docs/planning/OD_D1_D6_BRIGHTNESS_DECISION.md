# OD-D1-D6: brightness authority (D-1) and engine brightness display (D-6)

| Field | Value |
| --- | --- |
| **Decision status** | **OWNER_ADOPTION_REQUIRED.** Nothing in this file is adopted. It does not record an owner decision. |
| Prepared by | Agent A, brightness domain lead (Claude, model `claude-opus-5-5`, self-reported), worktree branch `claude/d1-d6-resolution` from `main` `4bd83010` |
| Prepared on | 2026-10-30 |
| Basis | [v3-d1-d6-brightness-authority](../knowledge/research/v3-d1-d6-brightness-authority/README.md) (PR #285, merged); [OWNER_DECISION_OPTIONS](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md) D-1 and D-6; [BRIGHTNESS_ADJUDICATION](../engineering/BRIGHTNESS_ADJUDICATION.md) Q-BR-02 to Q-BR-04; [BRIGHTNESS_PROFILES](../engineering/BRIGHTNESS_PROFILES.md); Q-BR-01 ([BRIGHTNESS_DECISION](../knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md)) |
| Engineering companion | [D1_D6_IMPLEMENTATION_SPEC](../engineering/D1_D6_IMPLEMENTATION_SPEC.md): infrastructure that changes no output and needs no adoption |
| Roadmap items | [TUVI_INTERPRETATION_ROADMAP_V3](TUVI_INTERPRETATION_ROADMAP_V3.md) §5 D-1 and D-6; [CURRENT_STATUS](CURRENT_STATUS.md) F-06 |

The person who delegated this task asked for a preferred strategy. That delegation is **not** an authenticated owner decision. Anything below that would change chart output, approve a profile, or bind a source to a table is marked `OWNER_ADOPTION_REQUIRED`. This record does not authenticate a source, verify a reading, clear rights, or release any text.

## 1. Labels used

| Label | Meaning |
| --- | --- |
| `SOURCE_FACT` | Read from a committed source text, profile or frozen research record, and checked again for this record (§2) |
| `DOMAIN_RECOMMENDATION` | The domain lead's reading of the evidence. Not binding. |
| `ENGINEERING_DECISION` | A choice about code structure or fail-closed behaviour that changes no chart output and adopts no convention. The spec may implement it now. |
| `OWNER_ADOPTION_REQUIRED` | Changes chart output, binds a clause to a table, approves a profile, or adopts a convention. Needs a recorded owner decision. |
| `BLOCKED` | Cannot be decided from the evidence in the repository. A named input is missing. |

## 2. Independent checks done for this record

The research packet was not repeated. Its claims were checked against the committed data by a separate script (scratch only, not committed):

| Check | Result |
| --- | --- |
| `rt-engine-convention` cells equal `starStatus.json` for the 14 major stars | 168 / 168 |
| `w2-iztro-juan2` cells against the W2 column of the frozen wave-2 matrix (`BRIGHTNESS_SOURCE_MATRIX.json`, sha256 `1b9a6511…8fca86`): grade, gap and 閑 overlay | 168 compared, 0 mismatches |
| W2 cell classes | 159 `DOCUMENTED`; 9 `UNRESOLVED` (7 `UNMARKED_IN_SOURCE`, 1 `OVERLAY_ONLY`, 1 `NOT_LISTED`); 15 cells carry the 閑 overlay; 0 cells carry two grades |
| Hard polarity conflicts, T1 against WQC | 16, the same cells as the frozen record |
| Hard polarity conflicts, T1 against W2 | 17 |
| T1 and J2 seat sets for the 8 Wave 1 leaf rows (Phá Quân 陷/廟, Vũ Khúc 廟/陷, Cự Môn 廟/旺/陷/不入廟, Thiên Tướng 廟) | All 8 rows equal the research handoff table |
| Wave 1 units blocked by D-1; decisive units; implementable after D-1 | 50; 37; 6 (counted from `brightness-authority.json` `wave1Handoff`) |
| Leaf encodings used by the 50 units | Only `[M]`, `[V]`, `[H]` and `[V, Đ, B, H]` |
| Research reproducers | `build.mjs --check`, `validate.mjs` and `validate.test.mjs` (32/32) pass at `4bd83010` |

The polarity classes used for the two conflict counts are the frozen wave-2 crosswalk classes. They detect contradictions only, and this record never uses them to evaluate a clause.

## 3. Critical review of the proposal

| # | Question | Finding | Label |
| --- | --- | --- | --- |
| R1 | Is the runtime table a Toàn Thư (全書) table? | No. It equals Tân Biên §3 (T1) in 168/168 cells, on the T1 text layer. The page images are not in the repository (HW-09, HW3-B-10 open). | `SOURCE_FACT` |
| R2 | Does one universal table fit all clauses? | No. T1 and the J2 seat table give different results on at least one branch in 37 of the 50 blocked Wave 1 units. Example: Phá Quân 陷宮 matches Dần, Mão, Tị, Thân, Dậu and Hợi under T1, but only Mão and Dậu in J2's own table. The difference reaches cells whose polarity agrees, because the grades and the 閑 overlay differ. | `SOURCE_FACT` |
| R3 | Can the grade systems be mapped onto each other? | No source read in the repository glosses 廟/旺/得地/利益/平和/不得地/落陷, or relates them to the five T1 grades. Any mapping would be invented. | `SOURCE_FACT` |
| R4 | Source-bound brightness against one universal table | Source-bound brightness keeps each school's grades with its own text and needs no crosswalk. Its cost is more `UNRESOLVED` leaves (unmarked cells, pending readings) and more than one profile to maintain. One universal table would impose one tradition on another's text and change 37 unit outcomes. | `DOMAIN_RECOMMENDATION`: source-bound |
| R5 | Binding `w2-iztro-juan2` to J2 clauses | The W2 cells are J2's own seat labels, from the same edition (`iztro-juan2-2f00e2ab0c80`) the clauses cite. For Phá Quân, Vũ Khúc, Cự Môn and Thiên Tướng they are the same lines the Mệnh units cite. For other stars and palaces, the binding is by edition, not by passage. That is still the source's own grading, but no future non-Mệnh unit has been checked line by line. | `SOURCE_FACT` (identity); binding itself `OWNER_ADOPTION_REQUIRED` |
| R6 | Approval prerequisites for `w2-iztro-juan2` | The current validator (`brightnessProfiles.js`) accepts an approval only with `decisionRef` matching `Q-BR-nn`, **at least two distinct reviewers**, the version and the content hash. The proposal forbids invented reviewers. So adoption alone cannot make the profile serve cells: two real reviewers must be named in the approval record. `decisionRef` should be `Q-BR-04` (the draft that the adoption settles for this use), with `ref` pointing to the adoption record. The approval must also cover `INF-W2-FOLD-01`, otherwise the 111 folded cells return `FOLD_NOT_APPROVED`. | `BLOCKED` until the owner names the reviewers; format `ENGINEERING_DECISION` |
| R7 | Can the existing resolver evaluate J2 clauses once W2 is approved? | No. Three gaps: (a) `evaluateBrightnessLeaf` compares the leaf's letters (M/V/Đ/B/H) with the cell's printed Han label, so a J2 cell would never equal a letter and would give a silent `NO_MATCH`; (b) it never reads the 閑 overlay (the profile lists 閑 in `normalisation.dropOverlays`); (c) it has no no-referent rule and no `CONTESTED` outcome. Only an internal tool calls it today, so nothing goes wrong now. A source-bound evaluator in new files closes the gaps. | `SOURCE_FACT` (code); remedy `ENGINEERING_DECISION` |
| R8 | Tân Biên for chart display | The chart already shows the T1 values. Labelling them "theo Tân Biên" attributes them correctly at the text-layer level. The label must not claim a page-image check or a provenance that is unknown (wave-2 §E3). Adding the label changes what users see. | `DOMAIN_RECOMMENDATION`; `OWNER_ADOPTION_REQUIRED` |
| R9 | A T1 source profile for T1 clauses | None exists. `rt-engine-convention` is engine output, and its own record forbids using it as a fallback. Registering T1 is Q-BR-02 and should follow the page-image check. Until then T1 clauses are `UNRESOLVED` (`PROFILE_NOT_BOUND`). No Wave 1 unit is a T1 clause. | `BLOCKED` (HW-09) |
| R10 | Unknown and incomplete cells | A cell the bound table does not grade is `UNKNOWN`, so its leaf is `UNRESOLVED`. It is never filled from another table or from the runtime. W2 has 9 such cells: 紫微 子卯酉, 天府 子午, 天梁 巳亥, 破軍 巳亥. | `DOMAIN_RECOMMENDATION`; enforcement is `ENGINEERING_DECISION` |
| R11 | Contested cells | A cell with two grades from the same source is `CONTESTED`. The existing schema can mark one only as `UNRESOLVED` with reason `MULTI_LABEL`. W2 has 0 such cells, so the rule is exercised by synthetic fixtures only. | `SOURCE_FACT` (count); mapping `MULTI_LABEL` → `CONTESTED` is `ENGINEERING_DECISION` |
| R12 | The 閑 overlay | Its meaning is open (Q-BR-01 part A: A1–A4, A-OTHER). The research rule is: pending when the leaf's word is the printed grade, or the word is 陷. This record restates it as an equivalent set rule: a 閑 seat is decided only if the leaf gives the same result for each candidate value {printed grade, 陷, 閑 as a separate grade}. Otherwise it is `UNRESOLVED`. The set rule also covers negated leaves, such as 不入廟 at 七殺 辰 入廟;閑. Readings A1–A4 yield no other candidate. If part A is answered A-OTHER, the candidate set must be revised. | `DOMAIN_RECOMMENDATION`; the set rule is `ENGINEERING_DECISION` |
| R13 | Words with no seat in the host's own table | Five stars have no seat graded 陷 in J2: Tử Vi, Thiên Phủ, Cự Môn, Vũ Khúc and Thất Sát. Under strict binding such a leaf has no referent and is `UNRESOLVED`, never an always-`NO_MATCH`. For Tử Vi, Vũ Khúc and Thất Sát, which also carry 閑 seats, the result is the pending 閑 reading (`OVERLAY_PENDING_QBR01A`, Q-BR-01 part A reading A3), not a bare no-seat. The same holds for a seatless word inside a multi-word condition: it is unknown, never false. The reader questions are Q-BR-01 part B: Thất Sát is group G1 and Vũ Khúc group G2; Cự Môn, Thiên Phủ and Tử Vi have no reader question yet and need a new group. | `DOMAIN_RECOMMENDATION`; new reader question `BLOCKED` (no reader) |
| R14 | 利 against 利益 | W2 prints 利 once (天同 寅) and 利益 at 12 cells. INF-W2-FOLD-01 does not fold them, and no source says whether 利 abbreviates 利益. A leaf naming either word must be `UNRESOLVED` at a seat carrying the other, never `NO_MATCH`. No Wave 1 leaf uses either word. | `SOURCE_FACT` (cells); rule `ENGINEERING_DECISION` |
| R15 | 陷 and 落陷; 不得地; 平 | 落陷 (WQC, 7-grade scale) and 陷 (J2) are never equated across profiles. 不得地 and 利益 are separate grades, not hãm or đắc. The Wave 1 letter `B` decodes to 平和 inside J2 only. | `DOMAIN_RECOMMENDATION` |
| R16 | Profile identity and compatibility | A binding must name the profile id, version and content hash (`w2-iztro-juan2`, v1, `f5bfb1c5…99555`). Any edit to the profile changes the hash, and the binding is then `UNRESOLVED` until a reviewed change re-pins it. The chart-level `chartRef.brightnessProfile` field of the V3 runtime stays `null`: under source-bound brightness the profile follows the clause, never the chart or the user. | `ENGINEERING_DECISION` |
| R17 | Reusing the frozen Wave 1 `SEAT_LABEL_OWN_TABLE` alternatives | Not allowed. They turn no-referent leaves into `NO_MATCH` and drop 閑. They stay research projections. | `DOMAIN_RECOMMENDATION` (agrees with the research handoff) |
| R18 | Hiding the 8 unsourced rows (D6-B) | They have no single source (Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Tứ Hóa stars; Hóa Kỵ is H in all 12 branches against T1 §3.26). Hiding them is a visible change. | `DOMAIN_RECOMMENDATION`; `OWNER_ADOPTION_REQUIRED` |
| R19 | The 13 tradition-difference cells and the 7 `INSUFFICIENT_EVIDENCE` cells | Adoption keeps them as visible school differences. The 7 need a human Ming read (HWF-05) before any 全書 claim rests on them. | `BLOCKED` (HWF-05) |

## 4. Preferred strategy (one)

**Source-bound brightness (D1-B with Q-BR-01 part C = C-STRICT), plus D6-B for display.** `DOMAIN_RECOMMENDATION`, `OWNER_ADOPTION_REQUIRED`.

1. A brightness condition is evaluated only against the table of the source that states it. There is no crosswalk, no letter equation between scales, and no fallback to another table or to the runtime.
2. J2 clauses bind to `w2-iztro-juan2` v1 (pinned by content hash), as a partial table with INF-W2-FOLD-01 applied inside J2 only.
3. Any other source, Tân Biên included, has no bound profile. Its leaves are `UNRESOLVED` (`PROFILE_NOT_BOUND`) until a later decision registers and approves a profile for that source.
4. `UNKNOWN` cells, the 閑 rule (R12), the no-referent rule (R13) and the 利/利益 rule (R14) keep leaves `UNRESOLVED`. A `CONTESTED` cell gives a `CONTESTED` leaf. Neither ever collapses to `NO_MATCH`.
5. The chart keeps today's 14 major-star values, labelled "theo Tân Biên". The 8 unsourced rows show "chưa có nguồn" instead of a grade.

The rejected options and their trade-offs are in [DECISION_PROPOSAL §2](../knowledge/research/v3-d1-d6-brightness-authority/DECISION_PROPOSAL.md).

## 5. What each part needs

| Item | Label | What it needs |
| --- | --- | --- |
| New source-bound evaluator in new files, unwired, with all bindings `adopted: false` | `ENGINEERING_DECISION` | Nothing. The spec may be implemented now. No chart output changes. |
| Binding J2 clauses to `w2-iztro-juan2` (setting `adopted: true`) | `OWNER_ADOPTION_REQUIRED` | The owner statement in §6, recorded by the owner |
| Approving `w2-iztro-juan2` v1 for evaluation (approval record) | `OWNER_ADOPTION_REQUIRED` + `BLOCKED` | Adoption, then two real reviewers named by the owner (R6). The approval covers `INF-W2-FOLD-01`, uses `decisionRef: Q-BR-04` and pins version and content hash. The profile data file is edited in its own reviewed PR. |
| Wiring the evaluator into the V3 applicability runtime for the M3 brightness leaves | `OWNER_ADOPTION_REQUIRED` | Adoption and approval. A separate PR by the P2 runtime owner (Codex B; spec §9). |
| "theo Tân Biên" label on the 14 major-star grades | `OWNER_ADOPTION_REQUIRED` | Adoption of D-6 item 1 |
| Hiding the 8 unsourced rows (D6-B) | `OWNER_ADOPTION_REQUIRED` | Adoption of D-6 item 2 |
| A T1 source profile | `BLOCKED` | Q-BR-02 and the page-image check (HW-09 / HW3-B-10) |
| The meaning of 閑; the referents of 陷 for 七殺, 武曲 and 巨門; whether 利 equals 利益 | `BLOCKED` | A qualified human reader (Q-BR-01 parts A and B, plus a new part B group for 巨門 and a new question for 利) |
| The 7 `INSUFFICIENT_EVIDENCE` cells | `BLOCKED` | A human Ming read (HWF-05) |

## 6. Owner statement (proposed text; not adopted)

The owner adopts by recording this text, or an edited version, in a decision record that names itself as the adoption of OD-D1-D6. This file then stays as the proposal it was. The adoption record keeps Q-BR-01 parts A and B open.

### English

> **OD-D1-D6 (proposed).**
> 1. **D-1.** B3 evaluates a brightness condition only against the brightness table of the source that states it. No condition is evaluated with another source's table, and no grade mapping between sources is used.
> 2. Clauses from the iztro Juan2 transcription (J2, edition `iztro-juan2-2f00e2ab0c80`) are evaluated with profile `w2-iztro-juan2` version 1 at content hash `f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555`, as a partial table. Its grade fold INF-W2-FOLD-01 applies only inside that profile. This settles draft Q-BR-04 for this use. The runtime table is not bound to any clause. A clause from any other source, Tân Biên included, is UNRESOLVED until a later decision approves a profile registered to that source.
> 3. A cell the bound table does not grade is UNKNOWN, and the condition is UNRESOLVED. It is never filled from another table or from the runtime. A cell the bound table grades twice is CONTESTED.
> 4. A condition stays UNRESOLVED while a reading it depends on is open: the meaning of 閑 (Q-BR-01 part A), the seats meant by 陷 where the host's own table grades no seat 陷 (Q-BR-01 part B, with a new group for 巨門), and whether 利 equals 利益. This decision does not answer those questions.
> 5. The Qing 12-palace chart (`wqc-qing-ws2`) is kept as a comparison profile only. The Ming chart is not a profile.
> 6. The approval record of `w2-iztro-juan2` v1 cites this decision. Its `decisionRef` is `Q-BR-04`, and it covers INF-W2-FOLD-01. It names only reviewers who actually reviewed the table. The approval is for evaluation only: it does not authenticate any source, verify any reading or release any text. Each release still follows Release governance V2.
> 7. **D-6.** The chart shows the brightness of the 14 major stars from the runtime table, labelled "theo Tân Biên". For Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn, Hóa Lộc, Hóa Quyền, Hóa Khoa and Hóa Kỵ it shows "chưa có nguồn" instead of a grade, until a sourced table is approved. No runtime brightness value is changed.

### Tiếng Việt

> **OD-D1-D6 (đề xuất).**
> 1. **D-1.** B3 chỉ đánh giá một điều kiện về độ sáng theo bảng độ sáng của chính nguồn nêu ra điều kiện đó. Không đánh giá điều kiện bằng bảng của nguồn khác, và không dùng bất kỳ phép quy đổi cấp độ nào giữa các nguồn.
> 2. Các câu từ bản chép iztro Juan2 (J2, ấn bản `iztro-juan2-2f00e2ab0c80`) được đánh giá bằng hồ sơ `w2-iztro-juan2` phiên bản 1, mã băm nội dung `f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555`, như một bảng không đầy đủ. Phép gộp nhãn INF-W2-FOLD-01 chỉ áp dụng bên trong hồ sơ này. Điều này giải quyết dự thảo Q-BR-04 cho mục đích này. Bảng của hệ thống không gắn với câu nào. Câu từ mọi nguồn khác, kể cả Tân Biên, là CHƯA XÁC ĐỊNH cho đến khi một quyết định sau phê duyệt hồ sơ đăng ký cho nguồn đó.
> 3. Ô mà bảng được gắn không ghi cấp độ là KHÔNG RÕ, và điều kiện là CHƯA XÁC ĐỊNH. Ô đó không bao giờ được lấp bằng bảng khác hay bằng bảng của hệ thống. Ô mà bảng được gắn ghi hai cấp độ là CÓ TRANH CHẤP.
> 4. Điều kiện giữ trạng thái CHƯA XÁC ĐỊNH khi cách đọc mà nó phụ thuộc vẫn còn mở: nghĩa của 閑 (Q-BR-01 phần A); các cung mà chữ 陷 chỉ tới khi bảng riêng của sao chủ không ghi cung nào là 陷 (Q-BR-01 phần B, thêm một nhóm mới cho 巨門); và 利 có bằng 利益 hay không. Quyết định này không trả lời các câu hỏi đó.
> 5. Bảng 12 cung đời Thanh (`wqc-qing-ws2`) chỉ được giữ làm hồ sơ đối chiếu. Bảng đời Minh không phải là hồ sơ.
> 6. Hồ sơ phê duyệt của `w2-iztro-juan2` phiên bản 1 dẫn chiếu quyết định này. Trường `decisionRef` là `Q-BR-04`, và phê duyệt bao gồm INF-W2-FOLD-01. Hồ sơ chỉ ghi tên những người thật sự đã xem xét bảng. Phê duyệt chỉ dùng cho việc đánh giá: nó không xác thực nguồn nào, không kiểm chứng cách đọc nào và không phát hành văn bản nào. Mỗi lần phát hành vẫn theo Quy chế phát hành V2.
> 7. **D-6.** Lá số hiển thị độ sáng của 14 chính tinh theo bảng của hệ thống, ghi chú "theo Tân Biên". Với Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn, Hóa Lộc, Hóa Quyền, Hóa Khoa và Hóa Kỵ, lá số hiển thị "chưa có nguồn" thay cho cấp độ, cho đến khi một bảng có nguồn được phê duyệt. Không giá trị độ sáng nào của hệ thống bị thay đổi.

## 7. What this record does not do

- It records no adoption, approval or reviewer.
- It edits no profile, no runtime file, no frozen packet, no CURRENT_STATUS or MASTER_ROADMAP entry, and no release-governance file.
- It does not settle Q-BR-01 parts A or B, Q-BR-02, Q-BR-03 or HWF-05.
- It does not claim that any source is authenticated or that rights are cleared.
