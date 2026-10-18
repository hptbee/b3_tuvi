# Source identity reconciliation — Ming print (W1) and Batch 6 archive.org item

## Conclusion

The National Archives of Japan holding used by the Claude packets ("W1") and Batch 6's archive.org item `20260506_20260506_1217` (provisional witness `quanshu-naikaku-ia-20260506-1217`) are **the same physical copy**. Moreover, the archive.org images are a **cropped re-processing of the same digitization**, not a second photography. They are one witness reached by two digital routes. Neither route is counted as an independent witness of the other. Both historical identifiers are kept. See [source-identity.json](source-identity.json).

## Layers (work → reading)

| Layer | Identity | Evidence status in this run |
| --- | --- | --- |
| 1. Work | 紫微斗數全書 tradition (registry `ziwei-quanshu-tradition`) | existing |
| 2. Edition | 新鋟希夷陳先生紫微斗數全書, 7 卷. 卷首: 江西負鼎子潘希尹補輯 / 閩關西後裔楊一宇忝(恭)閱 / 書林葆和堂葉□□梓行. Catalogue: 刊本:明. | Title leaf read from images (Batch 6 reads 書林葆和堂葉梓行 with no lacuna and 恭閱; the Claude packet marks two unread glyphs after 葉). Catalogue read directly now. **No print year.** |
| 3. Physical copy | National Archives of Japan, 內閣文庫 漢書 子の部, 請求番号 **子060-0001**, 2 冊, 旧蔵者 紅葉山文庫, 選者 陳搏(宋) / 補訂者 潘希尹(明). Label slip 漢 15856, 函號 子60-1. | **Catalogue verified directly** (`https://www.digital.archives.go.jp/file/1078787`, viewed 2026-10-18). Cover label seen in NAJ image (冊2 frame 1) and in the archive.org cover leaf (Batch 6: "子60–1 / 15856"). |
| 4a. Digital reproduction (institutional) | NAJ viewer items 4468520 (冊1, 129 frames) and 4469314 (冊2, 137 frames); IIIF Image API | **33 regions re-acquired now**: HTTP 200 and byte-identical SHA-256 to the recorded manifests ([naj-region-reacquisition.json](naj-region-reacquisition.json)) |
| 4b. Digital reproduction (derivative) | archive.org `20260506_20260506_1217`; uploaded 2026-05-06 by a private uploader; PDF titled 新鋟希夷陳先生紫微斗數全書.七卷.宋.陳摶撰.明.潘希尹補.明代南陽堂刊本, 853,249,683 bytes | Metadata read now. Leaves n0, n140 and n147 re-fetched, and n95 and n150 via the blind reader: **SHA-256 identical to Batch 6's recorded values** (5 leaves). n129 hashed (not in Batch 6). The PDF title's "南陽堂" is the uploader's unauthenticated label; the title leaf reads 葆和堂. |
| 5. Transcriptions | Batch 6 (Codex) S90, S135, S140, S145, S147; Claude packets (PR #78, #81); blind AI passes | AI visual readings; no human transcription |
| 6. Vietnamese translation | V1 Vũ Tài Lục, of a *different* (Taiwan 竹林) Chinese printing | Not a translation of this copy |
| 7. Independent authored commentary | none | — |

## Why "same copy" and "same digitization"

1. **Same holding marks.** The NAJ 冊2 cover shows the 內閣文庫 slip 番號 漢15856 / 函號 子60 1. Batch 6 recorded "子60–1 / 15856" on the 冊1 cover leaf (n0), and the archive.org 冊2 cover leaf n129 shows the same slip as NAJ 冊2 frame 1.
2. **Exact leaf mapping.** archive.org leaf `n` = NAJ 冊1 frame `n+1` for n ≤ 128, and NAJ 冊2 frame `n−128` for n ≥ 129. Checked pairs:
   - n147 = 冊2 frame 19 (官祿: 天機, 太陽, 武曲, 天同)
   - n140 = 冊2 frame 12 (疾厄)
   - n0 = 冊1 cover
   - n129 = 冊2 cover
   The total leaf count was **not** established: archive.org also served n266, so leaf-count equality is not claimed.
3. **Same capture (AI visual comparison, no pixel-level check).** The archive.org cover leaf n129 contains the **same Kodak grey scale and X-Rite ColorChecker** photographed beside the book as NAJ's 冊2 frame 1. Text leaves (n147) show identical ink breaks, stains and bleed-through as NAJ frame 19, cropped without the grey surround. It is a derivative of NAJ's digitization, not a re-photograph.
4. **Derivation path (probable).** The archive.org PDF's title string and size (853,249,683 B ≈ 813.7 MiB) match the 書格 (shuge.org) description of its PDF of the 內閣文庫 copy ("PDF 高清 … 813M"). The probable chain is NAJ digitization → 書格 PDF → archive.org upload. This chain is inferred from metadata, not proven.

## Corrections and supersession (historical packets are not rewritten)

| Earlier statement | Where | Correction |
| --- | --- | --- |
| W1 is a printed witness that "no earlier B3 packet used" | PR #78 `independent-source-research-claude/README.md` | **Superseded** (first corrected in PR #81 HANDOFF_TO_CODEX.md). Batch 6 had already collated the same copy (via archive.org). PR #78's real additions were the institutional custody route and transcription of passages Batch 6 had not read. |
| 為良不見羊陀火鈴方宜 presented as a new finding | PR #78 `README.md` (table) and `QUAN_743_ANALYSIS.md` §5 | **Superseded** (first corrected in PR #81 HANDOFF_TO_CODEX.md). First observed in Batch 6 S147 (`KRB6-QL-CO-SCAN`). Count it once. |
| "B3 had no identified printed witness before this" and the label **NEW_INDEPENDENT_EVIDENCE** | PR #78 `EVIDENCE_GAIN.md` | **Superseded** (first corrected in PR #81 HANDOFF_TO_CODEX.md; label re-classed in [CORRECTED_EVIDENCE_GAIN.md](CORRECTED_EVIDENCE_GAIN.md)). Batch 6 identified the title leaf and credits. PR #78 was the first to verify **institutional custody**, and that verification is now re-confirmed directly (catalogue plus image re-acquisition). |
| 使 in 更使羊陀鈴忌 | PR #78 `DONG_BRANCH_VARIANT.md` | **Superseded** by PR #81's correction: 使/便, unresolved; not 遇 |
| Batch 34–36: catalogue/holding identity unverified, 0/31 images read | Batch 34 `PRINT_VERIFICATION.md`, Batch 36 `edition-proposal.json` | Those statements remain true **for those runs** (proxy denial). This run supplies the missing access: catalogue verified and 33 regions re-acquired with matching hashes. Glyph readings remain AI readings; see [WITNESS_DEPENDENCY_MATRIX.md](WITNESS_DEPENDENCY_MATRIX.md). |

The machine-readable supersession records are in [source-identity.json](source-identity.json) (`supersessions`).
