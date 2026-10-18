# Evidence completion log

This log records every evidence action taken in this audit. Local reading copies stay outside the repository (no book bodies or images in B3) and are identified by hash or URL.

## Artifacts read

| ID | Artifact | Identity | How read |
| --- | --- | --- | --- |
| T1 | Tân Biên PDF, 277 pages | sha256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458` = registry `contentSha256` of `tan-bien-retypeset-277-cover-1956` | text layer (pypdf), page markers |
| V1 | Vũ Tài Lục PDF, 170 pages | sha256 `38ca2325340ff7cf55e1165edc07d1fc1d64c83f69bd0c89a27d08f6e122641b` (the PR #81 manifest) | text layer, VNI-converted |
| H1 | Hàm Số web excerpt | the PR #81 local copy | text |
| W2 | `derived-juan2.txt` | in B3 | text |
| W1 | NAJ 內閣文庫 子060-0001 冊2, full-page IIIF images at 1575 px: frames 11, 13, 16, 17, 20, 21, 22, 23 | `https://www.digital.archives.go.jp/…/M2019050811103949308_00NN.jp2/full/1575,/0/default.jpg` | AI visual reading (single pass) |

## Actions

| # | Target | Action | Result | Register |
| --- | --- | --- | --- | --- |
| 1 | 39 formations without passages | diacritic-insensitive search of full T1, V1 and W2 with name variants and condition phrases; every hit read in context | 33 with at least one located passage, 6 none (FORMATION_AUDIT) | FKA-FOR-* |
| 2 | 24 decided formations | resolved each T1 locator on the hash-matched PDF text layer | all 24 resolve; formation names found on the cited Phú Giải pages | FKA-FOR-PAGE |
| 3 | V1 Cách Cục list (p.141–143) | compared with T1 §19 | 7 variant notes for decided formations | FKA-FOR-VAR |
| 4 | Three locator-only cells | W1 frames read; V1 and T1 sections located | see below | FKA-MAJ-001…003 |
| 5 | W1 財帛 | entry order and wording compared with W2 | new variants (天梁/天相 order; 勞心力/勞心用力; 不少/不多) | FKA-MAJ-006 |
| 6 | Brightness disputes B4D03, B4D08, B10D18 | T1 §3 tables, H1 tables, V1 lists compared | H1 copies T1 §3.6 and §3.12; observations recorded, dispositions unchanged | FKA-DSP-* |
| 7 | Placement arithmetic | rings checked against `tuviRing.json`, `phuRing.json`, `locMap.json`, `bsArray.json` (read-only) | 24 same-palace pairs; Kình/Đà/Lộc and Song Hao facts | FKA-SUP-003 |
| 8 | Runtime formulas | read `combinations.json` (read-only) for comparison | mismatch list for Codex; runtime spelling "Tả Phù" | H-02, H-05 |
| 9 | Epithets | T1 glosses for Ấm, Ấn, Tài, Hình, Tù, Kỵ, Thọ tinh, Thiên Ất, Ám tinh | TERMINOLOGY_STANDARD §1 | FKA-TRM-001 |

## Locator-only cells

| Cell | W1 (AI read) | W2 | V1 | T1 separate-profile own entry |
| --- | --- | --- | --- | --- |
| Thất Sát × Tài Bạch | 冊2 frame 11: 天府, 太陰, 貪狼, 巨門, 天梁, 天相, 破軍, then supporting stars; no 七殺 | 634–662: no own entry; 七殺同 at 639 (under 武曲), 642 (under 廉貞) | p.80–81 "Tứ Tài Bạch cung": no Thất Sát among its "Có sao …" entries | p.193 §12.13: entries by placement (Dần/Thân, Tý/Ngọ, Thìn/Tuất) and by cohost (Tử, Liêm, Vũ) |
| Thất Sát × Điền Trạch | 冊2 frames 22–23 (〇十田宅): 紫微 … 破軍, then 文昌 …; no 七殺 own entry; 七殺同 under 武曲 and 廉貞 | 765–788: no own entry; 七殺同 at 770, 772 | p.88–89 "Cửu Điền Trạch cung": no Thất Sát | p.152–153 §7.13 |
| Tham Lang × Tật Ách | 冊2 frame 13: 太陽 … 天府, 太陰, 巨門, 天相, 七殺 …; no 貪狼 own entry; 貪狼同 under 武曲 and 廉貞 | 663–686: no own entry; 貪狼同 at 668, 670 | p.90 "Thập Tật Ách cung": no Tham Lang | p.183–184 §11.2.7 |

Limits: frames 10 (start of 財帛) and 12 (start of 疾厄) were not read. The canonical slots for 七殺 and 貪狼 are on frames 11 and 13 and are empty there. Quanshu chapters outside juan 2 and other editions were not checked.

Outcome:
- **No own entry in W2 or the W1 print (AI read); cell state is unchanged** (`LOCATOR_ONLY`).
- The T1 entries are separate-profile supplements. They may not fill a Quanshu-profile cell (KNOWLEDGE_STANDARDIZATION S4).
- Human confirmation of the W1 absence is HQ-03.

The frames 16, 17, 20 and 21 were fetched while locating the 田宅 section. They show 遷移, 奴僕 and 官祿; no readings from them are used.

## Not done, and why

| Item | Reason |
| --- | --- |
| Update `combination-research.json` decisions or evidence | Those are review decisions. The supplement goes to Codex (H-02). |
| New disposition carry-forward | Would change `latestDispositions` in the research CI config (engineering configuration) |
| New knowledge records or an index refresh | No own entry was found for any missing cell, and supporting-star records need an index-policy decision |
| `sources.json` edition records for W1/V1 | Runtime-visible frozen registry; review-only proposal (H-01) |
| Recompute passage digests for the 24 decided formations | That is the provenance contract's tool chain (engineering); page presence was checked instead |
