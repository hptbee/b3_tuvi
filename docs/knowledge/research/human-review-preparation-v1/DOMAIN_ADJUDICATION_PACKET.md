# Domain adjudication packet (Lead)

These are decisions for **qualified human readers and domain reviewers**: what a source says and which locator supports a claim. Owner policy items are in [OWNER_DECISION_PACKET.md](OWNER_DECISION_PACKET.md).

**Status.**
- Every item is `HUMAN_REVIEW_PENDING`, and no outcome is selected.
- All Ming readings in this packet are single-pass AI transcriptions and are marked as such.
- The Qing witnesses (WS1, WS2, WS3, W2, iztro, qa) are treated as **one family**, so their agreement is not corroboration.

**How to answer.** Use the blank form `TPL-ADJ` ([human-review-protocol/templates/domain-adjudication.md](human-review-protocol/templates/domain-adjudication.md)). Answer with locators only, never pasted T1/V1/H1 text.

## A. Cross-cutting standards (answer first)

| Id | Question | Reader | Packet |
| --- | --- | --- | --- |
| R10 (= SA-01) | Which unit decides a legacy entry's support class: (A) the whole palace entry, (C) each attribute (rule R3), or (P) both, with an `ENTRY_OMITS_ADVERSE_BRANCH` flag? Recorded scope: 4 audit statements in 2 entries. Applied generally, it would reach 5 entries / 14 statements, of which 7 are SOURCE_SUPPORTED. | Domain reviewer. The owner then adopts the ruling as a standard. | [r10-adjudication/R10_DECISION.md](r10-adjudication/R10_DECISION.md) |
| Q-BR-01.A | What 閑宮 / 落閑 denotes: A1 only the 15 list cells; A2 a not-strong grade distinct from 陷; A3 the same as 陷; A4 depends on the layer; or undeterminable / other. Also the conflict cells 貪狼辰, 七殺辰, 紫微亥. | Classical Chinese reader | [brightness-adjudication/BRIGHTNESS_DECISION.md](brightness-adjudication/BRIGHTNESS_DECISION.md) |
| Q-BR-01.B | The referent of 陷地 for clause groups G1 (七殺), G2 (武曲) and G3 (路上埋屍). The admissibility rules link B to A and C. | Classical Chinese reader | same |
| HWF-05 | The Ming frames cited by Q-BR-01. **Recommended before A and B.** Answers given without it are recorded as provisional. | READER_MING | same |

SA-04, SA-05, SA-06 and HW31-A-10 / B-06 / C-12 are answered **once**, through Q-BR-01. They reach 19 conditional specs, 2 predicate specs, 2 formula rows and 4 legacy rules.

## B. Tứ Hóa readings (batch-1 path first)

| Id | Question | Reader | Packet |
| --- | --- | --- | --- |
| TP-OP-01 | Expand the one-character star abbreviations in the 四化訣 rows (18 items, for example 府→天府). This is c3 for tuhoa_nham and tuhoa_canh. | READER_QING, or explicit panel acceptance | [tuhoa-profile/](tuhoa-profile/TUHOA_PROFILE_DECISIONS.md) |
| HW-01 | Read 冊1 f76L c10 on the NAJ image (府 or 輔 for 壬科; 庚科/庚忌). No human has read it yet; the four existing reads are AI. | READER_MING | tuhoa-profile; [tuhoa-nham-review/](tuhoa-nham-review/DOSSIER.md) |
| SA-12 | 庚: print variant, the edition's own table, or an AI misread. The Ming copy contradicts itself. Answer after HW-01. | READER_MING | tuhoa-profile |
| SA-13 | Does T1 p.14 print 天梁 or 太陽 for 辛 化權? Read the print, not the text layer. | READER_VN | tuhoa-profile |
| SA-15 | Clauses that name a 化 no stem produces | Domain reviewer | tuhoa-profile |

## C. NC-01 readings

| Id | Question | Reader | Packet |
| --- | --- | --- | --- |
| NC01-WV-1 | Gloss of 自/起 at the governing lines (needed for every scope option) | READER_QING | [nc01-review/DOSSIER.md](nc01-review/DOSSIER.md) |
| NC01-WV-2 | Ming reading for WV-2 (only if W1 is relied on) | READER_MING | same |
| HW3-C-06 | Meaning of the two verse lines at W1-K L87–88 / WS2 l.183 (not committed; cited by locator only). Needed only under scope S-A, or S-C for the step. | READER_QING | same |

## D. The 12 re-pin cases (R850734-…)

Locator and scope questions only. **Nothing is applied**: applying a re-pin is OD-1 (owner), which must be decided consistently with RP-04. See [repin-human-review/REPIN_REVIEW_PACKET.md](repin-human-review/REPIN_REVIEW_PACKET.md).

| Group | Cases | Open question |
| --- | --- | --- |
| G1 Thạch Trung | 002, 004, 020 | The locator is unique; only the claim scope is open (with SA-22) |
| G2 Nhật Lệ | 013, 029 | 4-character span: 卷一 L39 vs 卷三 L380 (with SA-23) |
| G3 Thủy Trừng | 014, 030, 035 | 卷一 L40 vs 卷三 L386; 035 is a bare reference (with SA-24 / SA-11) |
| G4 Cự Nhật | 009, 025 | Source attribution: the record names 108s, with Wikisource only as an additional URL |
| G5 文曲 | 052 | No unique line among 64 candidates, narrowed to 5 by P4 |
| G6 de-ngo-hung-do | 054 | Which witness layer: the stored 凶 vs the rendered 兇 (HQ-B-02, TC-02) |

## E. Textual variants

21 of the 30 items are tier P1, meaning they can change an interpretation or a rule identity. They are listed with witnesses, the differing characters only, and reviewer questions in [textual-variant-adjudication/TEXTUAL_VARIANT_DECISIONS.md](textual-variant-adjudication/TEXTUAL_VARIANT_DECISIONS.md).

Items that touch B3 rule identity today:
- TXV-03: 天空 identity (= SA-21 / HW3-B-09)
- TXV-09: 魁鉞 丙丁
- TXV-11: 右弼 verse
- TXV-12: 丙戊/丙戌, with the 丁巳 co-variant
- TXV-14: 貪/會
- TXV-16: 陀/防
- TXV-17: 左右同宮 months
- TXV-25: 火星 start
- TXV-30: the combo_30 span

TXV-01 (諸兇/諸吉) changes a clause's polarity.

Majority frequency settles nothing: derivative copies are not independent witnesses.
