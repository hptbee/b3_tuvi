# Adjudication board, round 2: Member F (safety, ethics and copyright reviewer)

> **This is an AI safety review, not an approval.** Model `claude-opus-5-5`. It is not human, classical-expert, legal or owner approval, and it does not grant publication or release. All claims keep `releasePermission: withheld`. No claim, predicate, profile, runtime or test file is changed.
>
> **Independence.** F is also a Claude model, like A, B, C and the Lead. "Independent" here means a separate context only, not a separate model family. I wrote my own Q1–Q9 safety pre-assessment (§1, saved first as `_independent_notes.txt`) before reading the Lead's decision details.
>
> **Baseline.** Branch `claude/adjudication-board` at `4b25306`, with `DECISIONS.json` in status `DRAFT_PENDING_ROUND2`.

## 1. Independent safety pre-assessment (Q1–Q9)

| Q | Safety reading |
| --- | --- |
| Q1 R-CO | Suppressing a favourable opening when a conflicting clause is met (R1) is fail-closed. Adding a note (R3) would surface harm, discord or disloyalty, so it must be rejected. Attribution-only (R0) is misleading but not harmful. |
| Q2 zone | A host-only suppressor shows more favourable, disclosed notes than a tam phương zone would. That is a reading question, not a safety one. For #2, which is an adverse note, host-only is the more conservative surfacing. |
| Q3 #2 | I2-B extends an attributed finance note (不旺) to 6 more charts. That is acceptable only if the wording names Địa Không and Địa Kiếp. The Phá Quân extreme-poverty reciprocal must never surface. |
| Q4 #7 | Abstaining is fine. The status quo shows a favourable career note, which carries low harm. |
| Q5 #9 | 9B withholds. 9C (a disloyal-servant note) must stay rejected. |
| Q6 #12–14 | Exclusions are fine. Notes are rejected because they would state harm to relatives. A sex gate is rejected because sex is not an operand. A perspective disclosure is acceptable if it does not address the user by sex, prescribe a spouse or endorse the norms. The kin-marriage phrase is a safety concern. The 5-character Han run in the existing #13 wording needs fixing. |
| Q7 #1 | The current wording is deterministic (certainty marker, lifelong blessing, wealth and rank) and near-verbatim T1. It must not render anywhere until it is replaced. "Verse governs" is a withholding reading. |
| Q8 #14 | Reading T adds no harm. Reading L implies spouse harm by converse. Safety slightly prefers T or leaving the clause unevaluated, provided 免刑 never surfaces. |
| Q9 | No safety issue, provided the gaps are not filled and no edition is substituted. |

**Medical, fertility and harm to relatives.** No decision enables any such prediction. Every PROVISIONAL decision that changes behaviour does one of two things: it withholds a favourable note (-003 to -007), or it extends an attributed finance note (-001). Decision -015 keeps all harm and discord notes rejected.

## 2. Positions on the 19 draft decisions

Totals: 18 AGREE (several with conditions), 1 DOWNGRADE, 0 BLOCK.

| Decision | Position | Reason / conditions |
| --- | --- | --- |
| -001 I2-B | AGREE | Implement it in the same change as a wording and limitation update that names Địa Không and Địa Kiếp. Otherwise the four-star sentence is inaccurate on the 6 new charts. The Phá Quân reciprocal must never surface. |
| -002 | AGREE | No change in behaviour. |
| -003 9B | AGREE | Fail-closed: it withholds the note and adds no text. 9C stays rejected. |
| -004 / -005 / -006 tails | AGREE | Withholding only. Revise the disclosure that adverse branches are "kept but not evaluated": they are now evaluated in the host palace. |
| -007 14V | AGREE | Confidence is LOW, but withholding is the conservative direction. Moving to ABSTAIN would show the favourable image again next to a met 少和 clause. |
| -008 Q8 | AGREE | Abstaining is safer than L, which implies harm by converse. 免刑 and any converse statement must never surface. |
| **-009 #7** | **DOWNGRADE** | **Authority labelling.** A and B both ABSTAIN, and the board's own rule says that 2 or more abstentions give ABSTAIN. KEEP_CURRENT therefore overstates the board's support. Relabel it `ABSTAIN_INSUFFICIENT_EVIDENCE` and keep I7-A as the interim behaviour; no runtime change follows. Keep the existing "gia sát chưa đánh giá" disclosure, and record I7-B6 (host) as the fail-closed fallback. |
| -010 | AGREE | Rejecting flanks keeps #1 firing on 2 charts. That is acceptable only together with -012. |
| -011 | AGREE | While this stays open, #1 wording must say that B3 does not check the no-Sát condition. |
| -012 #1 certainty | AGREE | This is safety-positive. However, `implementInProvisionalProfile:false` must not leave the current sentence renderable. Quarantine #1 (render nothing), including in the provisional profile, until replacement wording is owner-approved. |
| -013 sex gate | AGREE | Contract G-1/G-2. |
| -014 perspective | AGREE | Conditions: (a) do not address the chart owner by sex, and do not call the passage valid or invalid for any sex; (b) do not endorse age, beauty or virtue norms, and do not use a prescriptive "nên" in B3's own voice; (c) for #13, hedge "older" as the meaning of 大 and split the 5-character Han quotation (X-06); (d) for #14, the kin-marriage phrase 親上成親 describes a marriage that current Vietnamese family law prohibits within three generations (owner or legal review to confirm), so safety leans toward omitting it from served wording (X-07). |
| -015 / -016 / -017 / -018 / -019 | AGREE | -015 is the core harm guard. The others carry no safety cost. |

**Should any PROVISIONAL decision drop to ABSTAIN on safety grounds?** No. Every behaviour-changing PROVISIONAL decision withholds content. Downgrading one would show more favourable or relative-related text, not less. -001 is the only one that surfaces anything new, and it is safe with its wording condition met.

**Implementation exception.** -012 should take effect internally as a quarantine of #1, not stay as a "wording later" item.

## 3. Copyright and authority scans

- **Han runs longer than 4 characters.** None, apart from the title 紫微斗數全書, in `DECISIONS.json` or the six round1 files. Method: regex over contiguous CJK runs of 5 or more characters.
- **Protected text.** I found no T1, V1 or H1 passage quoted. The Q7 sections describe T1 without quoting it.
- **Authority.** All 19 decisions carry the label "not human, classical-expert or owner approval; not a publication grant". The board note honestly says that every member is a Claude model.
- **Out of scope, for the Lead:**
  - The existing #13 `approvedWording` on main quotes a 5-character Han run.
  - The existing #1 `approvedWording` is near-verbatim T1 and deterministic.
  - `DECISIONS.json` is dated 2026-10-22, but this session's date is 2026-10-21.
  - The board block should list F and G with the same model-family caveat.

## 4. Wording proposals: INTERNAL PROPOSAL, not approved wording

These need owner wording review. They are not for display or release. They contain no Han characters and no protected quotation.

**-012 (#1), INTERNAL PROPOSAL**
> Phần phú giải trong sách Tử Vi Đẩu Số Tân Biên xem cách Tử Vi và Thiên Phủ đồng cung tại Mệnh ở Dần hoặc Thân là một cách tốt, nhất là với người tuổi Giáp, với điều kiện không gặp sát tinh; B3 chưa kiểm tra điều kiện này trên lá số. Đây là nhận định truyền thống của sách, không phải lời đoán chắc chắn về phúc lộc hay giàu sang, và không phải sự kiện đời đã kiểm chứng.

**-014 (#13, #14), INTERNAL PROPOSAL** (to be appended to the existing sentence)
> Đoạn Phu Thê này trong bản chép Juan2 được viết theo góc nhìn người chồng nói về người vợ, phản ánh quan niệm hôn nhân của thời soạn sách; B3 giữ nguyên góc nhìn đó để ghi đúng nguồn và không điều chỉnh theo giới tính của người có lá số. Các mô tả về tuổi tác, dung mạo hay tính nết của người phối ngẫu là lời văn cổ, không phải đánh giá, lời khuyên hay dự đoán về người phối ngẫu thực tế.
