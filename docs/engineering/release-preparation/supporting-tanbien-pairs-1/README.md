# Tân Biên pair and group sections, joint general text (OD-SUP-PAIR-01)

This folder registers 24 general records, one per star. Each record's text comes from Thái Thứ Lang, *Tử Vi Đẩu Số Tân Biên*, which treats these stars only as pairs or groups. The owner authorized this approach in [OD-SUP-PAIR-01](../../../planning/adoption/OD-SUP-PAIR-01.decision.md):

- **Shared text.** Each star's record carries its section's joint text. The text states visibly that the book treats the stars together and gives none of them a meaning of its own. Partners of the same section differ only in element.
- **Palace lines.** Lines tied to a function palace are presented as the book's words but are not encoded as palace units.
- **Witness variants.** Where witnesses differ and no page image was checked, neither reading is presented. Corrections within a single printing, such as "tinh" → "tính", are disclosed neutrally.

| Section | Stars |
| --- | --- |
| §3.27 | Tiểu Hao (Đại Hao keeps its own separate Toàn Thư record; the two sources are not reconciled) |
| §3.28 | Tang Môn, Bạch Hổ |
| §3.29 | Thiên Khốc, Thiên Hư |
| §3.34 | Tam Thai, Bát Tọa |
| §3.35 | Ân Quang, Thiên Quý |
| §3.36 | Hồng Loan (Đào Hoa keeps its own separate record; the two sources are not reconciled) |
| §3.38 | Thai Phụ, Phong Cáo |
| §3.47 | Thiên Giải, Địa Giải (the section's Giải Thần line is disclosed and not applied to them) |
| §3.48 | Thiên Đức, Nguyệt Đức |
| §3.50 | Cô Thần, Quả Tú |
| §3.57 | Thiên La, Địa Võng |
| §3.61 | Tử Phù, Trực Phù |
| §3.63 | Long Đức, Phúc Đức |

## Source

- `evidence/t1-3-XX.txt` holds the whole bounded section, extracted with pypdf from the retypeset PDF `https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf`. The PDF sha256 is `941b1045…`, and the extraction is byte-identical to the committed §3.54 evidence.
- Each record cites every non-footer line of its section, so any claim that the section lacks something can be checked against the citations.
- Page footers ("Vân Đằng Thái Thứ Lang …", "-44-") are not text.
- Source authentication and rights stay `UNRESOLVED`, and no page image was checked.

Quan Phủ (`quan_phu_1ee7`) is not registered. Its identity in Tân Biên is ambiguous against Quan Phù of the Thái Tuế ring, so it needs an owner decision or an escalation review.

## Review history

Every record has two independent Opus reviews of its current digest. Reviewer A is recorded in the ledger; reviewer B is filed under [`second-reviews/`](../supporting-release-audit/second-reviews/INDEX.json).

- **Version `.1` (first round).** The rejected reports are committed under [`unrecorded-reviews/`](../supporting-release-audit/unrecorded-reviews/INDEX.json) and none was recorded. The main findings were:
  - an uncited đắc địa line;
  - generic palace exclusions;
  - an unsupported claim about the app;
  - an inference drawn from tiger imagery (§3.28).

  Only Tam Thai and Bát Tọa were approved in round one. Their version `.1` text (`jointV1`) is kept unchanged under version `.2`, so the approved digest still holds.
- **Version `.2`.** This round added whole-section citations and fixed the issues above. Every group was approved, Tiểu Hao included, except §3.47.
- **§3.47.** The section was first cited only through line 3, although the text referred to the Giải Thần line. Both reviewers rejected it, and those reports are unrecorded. The fix added a condition citing lines 4–5, so the whole section is now cited. Two new reviewers approved it.

Optional LOW findings left open, all wording: the overview repeats the joint-treatment sentence, and a few theme labels are shortened.
