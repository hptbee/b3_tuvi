# Independent source research (Claude track) — proposed evidence handoff

Status: **proposed evidence, not accepted knowledge.** This packet changes no canonical record, disposition, index, claim, runtime or validator. Codex or another integrator must independently re-read the cited page images before any canonical update.

Baseline: `origin/main` `39da83171141ede6a3e9828ce1b7f19e2b2d8512` (PR #76). Branch `claude/independent-source-research`, isolated worktree. Access date for every artifact below: **2026-10-18**.

## What was actually found

One new print witness, read directly from page images:

> 《新鋟希夷陳先生紫微斗數全書》 7 卷, Ming 刊本, National Archives of Japan, 內閣文庫 漢書 子の部, call no. **子060-0001** (2 冊; former owner 紅葉山文庫; 公開). 卷首 (read from image): 「江西負鼎子潘希尹補輯 / 閩關西後裔楊一宇忝閱 / 書林葆和堂葉□□梓行」.

This is an identified **printed** edition, not another digital transcription. No earlier B3 packet used it; earlier attempts on the old `das/meta` URL failed (see [Batch 21 acquisition](../knowledge-first-batch-21/ACQUISITION_AND_INDEPENDENCE.md)). The current archive serves page images through `/img/<item>` and an IIIF Image API. Exact image regions and SHA-256 hashes are in [witness-image-manifest.json](witness-image-manifest.json).

Headline results, each documented with locators:

| Target | B3 retained text (iztro / Wikisource) | Ming 葆和堂 print (W1) | File |
| --- | --- | --- | --- |
| Đồng/Quan (B19D20) | 太陽昌曲科權祿吉美天姿，同權貴太陰同，陷宮胥更論 | 太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論 | [QUAN_743_ANALYSIS.md](QUAN_743_ANALYSIS.md) |
| Đồng branch (B19D19) | prose 亥 / Q&A 酉 | prose **亥** and Q&A **酉** both already present | [DONG_BRANCH_VARIANT.md](DONG_BRANCH_VARIANT.md) |
| Phủ/Phu Thê | …遲娶免刑，晚娶得諧老 | …遲娶免刑紫微同諧老 | [TRACK_D_PRINT_COLLATION.md](TRACK_D_PRINT_COLLATION.md) |
| Tham/Điền Trạch | …但恐火焚屋宅 | same terminal exception present | [TRACK_D_PRINT_COLLATION.md](TRACK_D_PRINT_COLLATION.md) |
| Cơ/Quan (adjacent) | 會文曲為良巨，見羊陀火鈴方宜 | 會文曲為良不見羊陀火鈴方宜 | [QUAN_743_ANALYSIS.md](QUAN_743_ANALYSIS.md) |

## What this is not

- W1 is a **different edition of the same work** (Quanshu tradition). It is a stronger textual witness, not an independently authored commentary, and it does not by itself establish a meaning, a school profile or an executable predicate.
- Readings come from a visual transcription of scanned woodblock pages by an AI researcher. They are reproducible from the manifest URLs but must be independently re-read by a human or other reviewer before acceptance. No expert approval is implied.
- No independently authored commentary on the exact configurations was read. The Daozang 《紫微斗數》 (DZ1485) was read and found to be a different work that cannot test these targets ([SOURCE_INVENTORY.md](SOURCE_INVENTORY.md)).

## Files

- [SOURCE_INVENTORY.md](SOURCE_INVENTORY.md) — sources read versus leads, evidence classes, witness/independence matrix.
- [QUAN_743_ANALYSIS.md](QUAN_743_ANALYSIS.md) — Track B, including glyph controls for 吏/更 and 梁/姿.
- [DONG_BRANCH_VARIANT.md](DONG_BRANCH_VARIANT.md) — Track C side-by-side.
- [TRACK_D_PRINT_COLLATION.md](TRACK_D_PRINT_COLLATION.md) — Phủ/Phu Thê and Tham/Điền print collation.
- [TERMINOLOGY.md](TERMINOLOGY.md) — bounded notes on 胥吏, 吏員, 曹吏, 衛家.
- [EVIDENCE_GAIN.md](EVIDENCE_GAIN.md) — gains, limits and final classification.
- [HANDOFF_TO_CODEX.md](HANDOFF_TO_CODEX.md) — reproducible verification and proposed (unapplied) updates.

Final classification: **NEW_INDEPENDENT_EVIDENCE** (a new, identified, independently transmitted print witness; see [EVIDENCE_GAIN.md](EVIDENCE_GAIN.md) for exactly what "independent" does and does not mean here).
