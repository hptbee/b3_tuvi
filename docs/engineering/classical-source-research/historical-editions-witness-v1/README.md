# Historical Editions & Primary Witness Collation Packet (`historical-editions-witness-v1`)

> **Governance Lock:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `promotionEligibility: "RESEARCH_AND_COLLATION_ONLY"`.
> This engineering research packet documents primary bibliographic records, archival witness classifications, and character-level textual collations. It does **not** promote any source to `SOURCE_VERIFIED`, authorize runtime publication, clear redistribution rights, or modify frozen `docs/knowledge/**` artifacts.

## 1. Epistemic Framework & Copyright Boundary

- **Class A (`A_PRIMARY_OBSERVED_RECORD_OR_TEXT`):** Institutional catalog/API metadata, high-resolution National Archives of Japan (`NAJ`) IIIF folio images, public unpunctuated Ming facsimile preview leaves, and SHA-256-verified witness files directly read in this session.
- **Class B (`B_ATTRIBUTED_SECONDARY_SCHOLARSHIP`):** Attributed academic scholarship (notably Chen Chao-Yin 陳昭吟, 2021, *成大中文學報* 75, pp. 33–74, `7502.pdf`) whose bibliographic and historical arguments are recorded without converting secondary conclusions into primary witnesses.
- **Class C (`C_UNVERIFIED_BOOKSELLER_PUBLISHER_OR_FORUM_CLAIM`):** Publisher/bookseller/website descriptions lacking independent folio inspection.
- **Class D (`D_INACCESSIBLE_OR_GATED_RECORD`):** Records gated behind physical donor rooms, library terminals, CAPTCHAs (`ctext.org`), HTTP 403/404/410/503, WAF challenges, or TLS errors. Zero gates were bypassed.
- **Strict Copyright Exclusion (`modernCopyrightedTextExcluded: true`):** Modern copyrighted punctuation, annotations, or transcriptions from 心一堂 (2016 ISBN `9789888317127`), `shixingji.club`, and `qiankunyoushu.com` are excluded. Only bibliographic metadata and unpunctuated 1581 Ming facsimile table/TOC headings visible in public `ncc_preview` leaves are cited.

See [edition-witness-matrix.json](./edition-witness-matrix.json) and [primary-passage-collations.json](./primary-passage-collations.json) for full machine-verifiable records.

---

## 2. Summary Edition & Witness Matrix

| Lineage | Key Witnesses / Catalog IDs | Luo Preface (1550) | Structure | Epistemic Status & B3 Relationship |
|---|---|---|---|---|
| **1607 *萬曆續道藏* (`DZ1485`)** | Wikisource `rev11135824`; Toyo Bunko `III-13-7` (`103019720`); 1997 《堪輿集成》 (`BA60700365`) | Absent | 3 *juan* (Bazi + miscellaneous star system) | **Class A.** Distinct work (*十八飛星* lineage); cannot verify 14-major-star *全書* palace readings. |
| **1581 *紫微斗數捷覽* (Wanli 9)** | 金陵王氏洛川 (claimed); 2016 心一堂 ISBN `9789888317127`; 7 `ncc_preview` images | Unverified | Claimed 4 *juan* | **Class A (public TOC/table leaves) / C / D.** Leaf 5 verifies `○安天空訣`; Leaf 3 lists `地空` without `天空`. Modern dependent sites (`shixingji`, `qiankunyoushu`) and 心一堂 notes excluded. |
| **Ming `NAJ W1` (*全書*, 7 *juan*)** | NAJ `子060-0001` (`漢15856`), Vol. 1 (`4468520`, 129 ff.) + Vol. 2 (`4469314`, 137 ff.); [manifest](../../../../docs/knowledge/research/independent-source-research-claude/witness-image-manifest.json) | Absent | 7 *juan* (`v1_f0002` `南陽堂較梓` + `v1_f0005` `書林葆和堂葉　梓行` .. `v2_f0136` `卷之七終`) | **Class A.** Earliest fully imaged *全書* print witness in B3; resolves dozens of corruptions in `W2`/`WS`/`DJ2–DJ3`. |
| **Jinling Tang Qian (*全集*) & Toyo Bunko `VII-3-157`** | `金陵益軒唐謙` (attested 1592 in NLK `51899613`, TB `103020863`); TB `106001887` (`VII-3-157`, `前閒恭作`); Tagawa 1970 (`records/7031`) | Contested tension in Chen (2021) | TB `106001887`: `不分卷`, 1 vol., **`鈔本` (MS)**, `hasImage: false` | **Class A (catalog) / B (Chen 2021) / D (no images).** Zero `唐兼` in Chen (2021); `p. 36 fn. 7` vs `pp. 60–62` internal tension. Do NOT cite `VII-3-157` as a read Ming woodblock. |
| **NLK Parallel MSS/Prints & 1904+ Lithographs/Taiwan Reprints** | NLK `1143448` (MS), `1129884` (Qing 6-*juan*), `1303038693` (`廣益書局`), `CNTS-00129051510..513` (`校經山房`), `729098135` (`錦章`), `1143483` (1958 `竹林`); CiNii `BA73215453`/`BA73215996` (1975 `南北山人`) | Present in post-1904 Shanghai & 1958+ Taiwan prints | 4 *juan* or 6 *juan* | **Class A (catalog) / D (offline/terminal-only).** Demonstrates 1550 Luo preface circulation in late Shanghai/Taiwan prints; modern Taiwan reprints cannot substitute for Ming Tang Qian. |
| **Early Qing Woodblock Leads** | `文光堂` (`敦化堂`/`繼述堂`), `文誠堂`, `連元閣`; 了無居士 (1991, HOLLIS `99159244404703941`) | Unverified | Uninspected 4–6+ *juan* woodblocks | **Class C / D.** Zero original copies located in HOLLIS/NDL/NLK/NCL; uninspected. |
| **`W2` / Wikisource & `iztro`** | Wikisource `WS0` (`850736`), `WS1` (`7913704`), `WS2` (`1963110`), `WS3` (`2268626`); [iztro pin](../../../../docs/knowledge/sources.json); [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt); [derived-juan3.txt](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt) | Present (`WS1:5–8`, 嘉靖庚戌 羅洪先) | Reorganized 3 *juan* (`W1 1+2→WS1`, `3+4→WS2`, `5→WS3`, `6–7` dropped) | **Class A.** Historical B3 baseline ([EXCERPT_INDEX.json](../../../../docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json)); proven OpenCC `s2tw` mirrors (`DJ2`/`DJ3`) carrying copyist/OCR/OpenCC corruptions. |

---

## 3. Highlights of Primary Textual Collations (`primary-passage-collations.json`)

1. **`NAJ W1` Imprint Reconciliation (`v1_f0002.jpg` & `v1_f0005.jpg`):** `v1_f0002` reads `陳希夷先生著 / 紫微斗數全書 / 南陽堂較梓` while `v1_f0005` opens `新鋟希夷陳先生紫微斗數全書卷之一 ... 書林葆和堂葉　梓行`, closing at `v2_f0136` `新鐫陳希夷先生紫微斗數全書卷之七終`.
2. **Major `WS2` / `derived-juan2.txt` Defect Repairs in `W1 卷之四` (`v2_f0002`–`0028`):**
   - `no_boc:liem_trinh` (`BOD` `FABRICATED_PAIR`): `v2_f0017` reads **`天府同多奴多婢`**, fixing corrupt `天同同`.
   - `quan_loc:thien_dong` (`SL` `MID_ENTRY_TAIL` / [QUAN_743_ANALYSIS.md](../../../../docs/knowledge/research/independent-source-research-claude/QUAN_743_ANALYSIS.md)): `v2_f0019` reads **`...巨門同先小後太太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論`**, fixing `天姿，同權貴`, `太陽昌曲科`, and `胥更`. (Note: primary image `v2_f0019` and `QUAN_743_ANALYSIS.md` read `太陰同加權祿吉美`, not `太陽`.) Also `天機` reads **`不見`** (corrupted to `巨，見` in `WS2`/`DJ2`).
   - `thien_di:thien_phu` (`SL` `CLAUSE_BOUNDARY`): `v2_f0015` unpunctuated **`貴人扶持同紫微發福`** proves `扶，持` is modern mis-punctuation.
   - `phuc_duc:van_khuc` (`v2_f0025`): restores the entire standalone `文曲` entry omitted between `文昌` (`DJ2:806`) and `左輔` (`DJ2:807`).
   - `phu_the:thien_ma` (`v2_f0006`): restores separate `天馬坐妻宮必主得妻才` (`才` verbatim), wrongly fused into `天魁天鉞` (`DJ2:598`).
   - `huynh_de:liem_trinh` (`v2_f0003`): ends cleanly at `有尅且不和`, proving `兄弟感情融洽，但兄弟不多。` is a modern interpolation.
   - Confirmed pre-digital `NS`/`SL` absences & `W1` baseline checks: `tai_bach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`, `dien_trach:that_sat`, and `phuc_duc:thien_luong` are already absent in `W1`; `phu_the:vu_khuc` (`v2_f0005`) literally reads `加吉星因妻得財凶娶因妻去產`; `phu_mau:cu_mon` (`v2_f0027`) reads `...過太陽同少和天机同重拜天同同或退祖無刑`.
3. **Newly Verified `W1 卷之二` & Programmatic `w1_*.txt` Findings:**
   - `○女命骨髓賦註解` (`v1_f0052`–`0054`) and `太微賦註解` (`v1_f0055`–`0060`, including `v1_f0057` `寅宮無擎羊到位，只有陀羅所值`) + `○補遺骨髓賦註解` (`v1_f0060`–`0061`) are stripped or completely omitted in `WS1`.
   - `WS1` drops the 1st half of `○定富貴貧賤一十四等訣` and misplaces the 2nd half inside `女命骨髓賦`.
   - `WS3:668` truncates `卷之五`, losing 6 closing palace subsections (`w1_tongyuan_H.txt:67–93`), flips `敗絕空亡為吉` (`w1_juan5a_I.txt:68`) to `為凶`/`為兇`, and corrupts `左右夾命` `九月十一月生` (`w1_tongyuan_E.txt:168`) to `四七十一月` (`DJ3:499`).
   - **`地空` vs `天空`:** All 11 `w1_*.txt` transcriptions and all inspected `WS*` files contain **`0`** occurrences of `地空`, using `天空` exclusively (`W1 v1_f0054` / `WS1:633`: `天空地劫`), whereas 1581 *捷覽* Leaf 3 lists `地空`. `DJ2`'s 6 `地空` instances are modern edits in `命宮`.

---

## 4. Related Repository Documents

- [Tử Vi Interpretation & Editorial Policy](../../../../docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md)
- [Chen Chaoyin (2021) Source Lead Note](../../../../docs/engineering/release-preparation/luo-attribution-scholarship-v1/README.md)
- [1581 Tiệp Lãm Edition Lead Note](../../../../docs/engineering/release-preparation/jielan-edition-lead-v1/README.md)
- [Independent Source Research Inventory](../../../../docs/knowledge/research/independent-source-research-claude/SOURCE_INVENTORY.md)

---

## 5. Offline & External Verification Commands

Run in a clean repository checkout (offline, zero `scratch/external/` files required):

```bash
node --test scripts/research/verify-historical-edition-witnesses.test.mjs
node scripts/research/verify-historical-edition-witnesses.mjs
```

Optionally verify downloaded primary external evidence (`7502.pdf`, Wikisource downloads, `ncc_preview`, and NAJ `W1` IIIF captures):

```bash
node scripts/research/verify-historical-edition-witnesses.mjs --external-root <path-to-scratch-external>
```

Implementation: [verify-historical-edition-witnesses.mjs](../../../../scripts/research/verify-historical-edition-witnesses.mjs) · Unit tests: [verify-historical-edition-witnesses.test.mjs](../../../../scripts/research/verify-historical-edition-witnesses.test.mjs)
