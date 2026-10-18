# Major star audit (14 stars × 12 palaces)

Source of counts: `KNOWLEDGE_RECORD_INDEX.json` metrics and Batch 36 `COVERAGE.md` at `5c4000b`. Nothing in the index or record files changes here.

## 1. Coverage by dimension

| Dimension | Measure | Value | Meaning |
| --- | --- | --- | --- |
| Document coverage | contextual cells | 165 / 168 (98.2 %) | a located, contextual own-entry record exists |
| Document coverage | locator-only cells | 3 | no own entry in the bound profile |
| Semantic completeness | cells compared across witnesses | 41 | conditions collated across at least two witnesses |
| Semantic completeness | cells with contradiction flags | 20 | wording or scope differs between witnesses |
| Semantic completeness | cells with conflicting research status | 7 | records disagree on status |
| Prediction validity | — | not measured | no B3 research measures it |

**Semantic completeness is the weak dimension.** About a quarter of cells (41 of 168) have any cross-witness comparison. W1 contributes AI readings only.

## 2. The three locator-only cells

| Cell | Result |
| --- | --- |
| Thất Sát × Tài Bạch | No own entry in W1 (冊2 frame 11), W2 or V1 (p.80–81). The only Quanshu text is cohost: 七殺同白手生財成家 under 武曲 and 七殺同鬧中取 under 廉貞. T1 has its own entry (p.193 §12.13). |
| Thất Sát × Điền Trạch | No own entry in W1 (冊2 frames 22–23), W2 or V1 (p.88–89). Cohost only: 七殺同心不欲 (武曲), 七殺同自置 (廉貞). T1 has its own entry (p.152–153 §7.13). |
| Tham Lang × Tật Ách | No own entry in W1 (冊2 frame 13), W2 or V1 (p.90). Cohost only: 貪狼同廟旺無疾… (武曲), 遇貪狼同陷地眼疾災多 (廉貞). T1 has its own entry (p.183–184 §11.2.7). |

**Decision under the existing contract.** The cells stay `LOCATOR_ONLY`, for three reasons:
- W2 and the W1 print (AI read, pending HQ-03) have no own entry, and V1 (dependent) has none either;
- cohost lines may not fill a cell;
- T1 is a separate profile.

The T1 entries are recorded in [EVIDENCE_COMPLETION_LOG.md](EVIDENCE_COMPLETION_LOG.md#locator-only-cells) as separate-profile supplements, available if Codex or a reviewer ever opens a T1-profile coverage track.

**What 100 % would require.** On the witnesses read, the Quanshu profile cannot reach 168/168, because they do not contain these entries. A claim of complete coverage would be false. Quanshu chapters outside juan 2 and other editions were not checked, so this is a ceiling for the available witnesses only.

## 3. Per-star notes

| Star | Coverage | Notes from this audit |
| --- | --- | --- |
| Tử Vi, Thiên Cơ, Thái Dương, Vũ Khúc, Thiên Đồng, Liêm Trinh, Thiên Phủ, Thái Âm, Cự Môn, Thiên Tướng, Thiên Lương, Phá Quân | 12/12 | Brightness disputes: Thiên Lương (B4D03), Thiên Cơ (B4D08), Thái Âm (B10D18). H1's brightness tables are identical to T1 §3, consistent with a relay (DISPUTE_RESOLUTION_AUDIT). |
| Tham Lang | 11/12 | Tật Ách: no own entry in W1 (AI read) or W2 |
| Thất Sát | 10/12 | Tài Bạch and Điền Trạch: no own entry in W1 (AI read) or W2 |

## 4. New W1 observation

In 財帛 (冊2 frame 11), W1 orders 天梁 before 天相, the reverse of W2. In the 天梁 entry, 天機同 clause, W1 also appears to read 勞心力 … 發財不少 where W2 reads 勞心用力 … 發財不多. This is a single AI read: FKA-MAJ-006, human check HQ-01. No record changes.

## 5. Brightness tables

Three Vietnamese tables and the Quanshu's own statements give brightness:
- T1 §3;
- H1, whose tables are identical to T1's;
- V1's star Q&A (p.26–58);
- the Quanshu statements, scattered through juan 2.

They are different profiles or layers. This audit keeps the existing rule: no default table is chosen, and each record stays source-scoped. The runtime `starStatus.json` (22 stars) has no source trace in the research corpus; tracing it is NEXT_RESEARCH_PRIORITIES R4.
