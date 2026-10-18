# Source selection policy (evidence-based, research scope)

No single source is authoritative for everything, and no numeric quality score is assigned. Roles:

| Source | Role | Limits |
| --- | --- | --- |
| **W1**: Ming print, 内閣文庫 子060-0001 (NAJ IIIF; the archive.org copy is the same copy and, by AI visual comparison, a derivative of the same digitization) | **Parallel historical reference** with verified custody. Record per-passage variants against W2. | Not automatically correct in every glyph. All readings are AI-only. It is one copy of one recension. Use `ziwei-quanshu-tradition` as the work; no registry edition yet (see [edition-metadata-proposal.json](edition-metadata-proposal.json)). |
| **W2**: iztro pin `iztro-juan2-2f00e2ab0c80` (+ Wikisource, iztro Q&A) | **Bound source for all existing approved Quanshu claims** | A later recension with confirmed operand differences (C01, X1). Never silently corrected. |
| **V1**: Vũ Tài Lục, *Tử Vi Đẩu Số Toàn Thư* (Ngân Hà Thư Xã; year unknown) | **Provisional downstream translation** | Translates an unread Taiwan 竹林 text. Never independent support for a Chinese reading. Known omissions, a mislabelled entry and a cohost slip. |
| **V2**: Đan Long (NXB Thời Đại) | Not counted | Identical to V1 in the six sampled passages. No independent credit for them; the rest is unexamined. |
| **T1**: Thái Thứ Lang, *Tân Biên* (registered 1956 re-typeset edition) | **Separately scoped Vietnamese authored profile** (already the bound source of `interp-tu-phu-dong-cung-giap-menh`) | Not a Quanshu translation. It mirrors reciprocal items and omits some adverse tails (Tham + Hỏa/Linh). |
| **H1**: Hàm Số web excerpt | **Source-limited** | Self-described excerpt. Three structurally impossible operands. No printed edition verified. |
| Thiên Lương, *Nghiệm Lý* | **Bibliographic only** | Not read |

Rules:
1. A translation or excerpt never counts as an independent witness of Chinese wording.
2. Agreement among AI readings is consistency, not authentication.
3. Structural impossibility under the standard placement rule constrains a *same-palace or 三方四正* reading only; it does not decide authorial intent or another school's rule.
4. Registry changes (`sources.json`) and claim changes require separate authorization and the existing review process.
