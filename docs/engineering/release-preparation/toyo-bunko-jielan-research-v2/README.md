# Toyo Bunko 《全集》 & 《紫微斗數捷覽》 Deep Bibliographic Research — v2

> **BIBLIOGRAPHIC & PROVENANCE RESEARCH PACKET ONLY.**
> `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `eligibility: "BIBLIOGRAPHIC_RESEARCH_ONLY_NOT_SOURCE_READY"`.
> This packet continues the leads opened in PR #711 ([jielan-edition-lead-v1](../jielan-edition-lead-v1/README.md)) and PR #712 ([luo-attribution-scholarship-v1](../luo-attribution-scholarship-v1/README.md)) while preserving all v1 files untouched. No copyrighted transcription or modern punctuated edition is reproduced here, and no passage is promoted to `SOURCE_READY`.

All structured metadata and local witness hashes are pinned in [sources.json](sources.json) and verified by [validate-toyo-bunko-jielan-v2.mjs](../../../../scripts/research/validate-toyo-bunko-jielan-v2.mjs).

> **Errata & Reconciliation (`REC-TB-01` / `REC-TB-02` / `REC-TB-03`, reconciled from PR `#718` & `#726`):**
> - **`REC-TB-01`:** Direct layout extraction of `7502.pdf` confirms Chen Chao-Yin (2021) carries an unresolved internal tension: `p. 36 fn. 7` asserts Tang Qian *全集* carries Luo's preface, whereas **`pp. 60–61` Table Rows 3–4 (`無〈序〉`) and `p. 62` prose** explicitly classify both Toyo Bunko 1942-06 *全集* and merged 6-*juan* Tang Qian *策天全集* as lacking Luo's preface (`ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4`, correcting the earlier PR `#719` `PRESENT_IN_CHEN_2021_TABLE` field).
> - **`REC-TB-02`:** Toyo Bunko Kanseki DB item **`106001887`** (`VII-3-157`, Maema `前閒` collection) is cataloged as **`不分卷`, `1冊`, `鈔本`** (manuscript copy, `hasImage: false`, empty publisher/year fields) alongside Tagawa (1970) microfilm lead `records/7031` (metadata only, no PDF). Whether MS `VII-3-157` is identical to Chen (2021) p. 60 Row 3 remains `UNVERIFIED`.
> - **`REC-TB-03`:** Open Class D archival/print gaps remain explicit: Tagawa (1970) microfilm reel ID, physical dimensions/columns, internal folio text & preface leaves of `VII-3-157`, 1581 *Jielan* Wanli 9 colophon & Anhui holding split, and Luo preface status in ISBN `9789888317127`.

---

## 1. Toyo Bunko 《新刊希夷陳先生紫微斗數全集》 (Jinling Yixuan Tang Qian)

### 1.1 Verified bibliographic record vs unresolved catalog fields

In [Chen Zhaoyin (2021)](../luo-attribution-scholarship-v1/source.json) (*成大中文學報* 75, pp. 33–74, esp. pp. 57–62; 7-edition table on pp. 60–61; conflicting note p. 36 fn. 7), Toyo Bunko is cited as holding:

- **Title & credits:** 《新刊希夷陳先生紫微斗數全集》 — 大宋華山希夷陳圖南著、隱逸玉蟾白先生增、十八代孫了然陳道校、金陵益軒唐謙梓.
- **Accession date:** **June 1942 (昭和17年 / 民國31年6月)**.
- **Preface status (`無〈序〉` on pp. 60–61 Table Rows 3–4, `p. 36 fn. 7` tension):** Classified as **`無〈序〉` (ABSENT)** in Chen's pp. 60–61 Table Rows 3–4 and p. 62 prose (matching 1607 *Xu Daozang* Row 1 and NAJ `W1` Row 2, while conflicting with Chen's own `p. 36 fn. 7` assertion). Chen separately marks post-1904 Shanghai lithographs (Rows 5–6) and the Taipei 集文出版社 reprint (Row 7) under `有〈序〉`.
- **Maema Kyōsaku & Toyo Bunko DB (`VII-3-157` / `106001887`) context:** Toyo Bunko Kanseki API item **`106001887`** (`VII-3-157`) records 《新刊希夷陳先生紫微斗數全集》 as **`不分卷`, `1冊`, `鈔本` (manuscript copy, NOT `刊本` Ming woodblock print, `hasImage: false`, empty publisher/year fields)** in the **`前閒`** collection (Maema Kyōsaku 前間恭作, 1868–1942, 在山樓, whose remaining collection transferred in 1942). Whether MS `VII-3-157` is the exact physical holding behind Chen (2021) p. 60 Row 3 remains `UNVERIFIED`.

### 1.2 Catalog & digital-availability searches conducted (2026-11-18)

| System checked | Outcome | URL / Reference |
| --- | --- | --- |
| *東洋文庫所蔵漢籍分類目録 子部* (1993) | Printed catalog confirmed; no open full-text PDF publicly distributed | — |
| Toyo Bunko Chinese Classics DB (`東洋文庫漢籍データベース`) | **Item resolved (`106001887`, `VII-3-157`):** `不分卷`, `1冊`, **`鈔本`** (manuscript), `hasImage: false`, empty publisher/year | `https://kanseki.toyobunko-lab.jp/item/106001887` |
| Toyo Bunko Academic Repository (NII) | Tagawa (1970) pp. 57–69 Maema microfilm catalog lead (**metadata only, no PDF**) | `https://toyo-bunko.repo.nii.ac.jp/api/records/7031` |
| Toyo Bunko Media Repository & NII Digital Silk Road | IIIF infrastructure exists for select collections, but **no digitized images or IIIF manifest** found for this title | `https://app.toyobunko-lab.jp/` · `https://dsr.nii.ac.jp/toyobunko/` |
| NII CiNii Research / Books | No catalog holding record indexed for 《新刊希夷陳先生紫微斗數全集》 | `https://cir.nii.ac.jp/` · `https://ci.nii.ac.jp/books/` |
| National Union Catalog of Chinese Classics (`全国漢籍データベース`) | No indexed hit for `紫微斗數` / `紫微斗数` | `https://kanji.zinbun.kyoto-u.ac.jp/` |
| Chen Zhaoyin (2021) pp. 33–74 (table pp. 60–61) | Classifies Toyo Bunko Row 3 under **`無〈序〉`** (tension vs `p. 36 fn. 7`); omits call number, `刊本` vs `鈔本`, ce count, and microfilm | [source.json](../luo-attribution-scholarship-v1/source.json) |

**Explicitly UNVERIFIED fields (`REC-TB-02/03`, never inferred):** physical identity link between Chen (2021) p. 60 Row 3 and MS `VII-3-157`, any distinct Chen Row 3 Tang Qian imprint copy, internal folio text & preface leaves of `VII-3-157`, leaf/physical dimensions & columns, and Tagawa (1970) microfilm reel ID.

### 1.3 Toyo Bunko access & reproduction rules

Per Toyo Bunko's official library and image-use policies (`https://toyo-bunko.or.jp/`):
1. **Closed-stack reading:** Research library (generally age 18+ with ID; rare books require advance reservation; no lending).
2. **Special reproduction (`特別複写`):** Copying rare books or microfilms requires submitting a **Special Reproduction Permission Application Form (`特別複写許可申請書`)** and paying preservation-sharing fees (`図書保存分担料`) plus copying/vendor fees.
3. **Publication / web / digital reuse:** **Unauthorized reproduction is strictly prohibited (`無断利用禁止`)**. Any publication, web display, e-book, broadcast, or reprint requires advance application and screening (1+ month lead time), fee payment, mandatory credit (`公益財団法人東洋文庫所蔵` or `(公財)東洋文庫蔵`), deposit copies (e.g., 1 book / 2 catalogs / 3 reprints), and no secondary redistribution. **`rights` remains `UNRESOLVED`.**

---

## 2. 《紫微斗數捷覽》 (*Tử Vi Đẩu Số Tiệp Lãm*)

### 2.1 Wanli 9 (1581) claim & physical/holding ambiguity

- **Claimed print identity:** Full title 《新刻纂集紫微斗數捷覽》, **4 juan** (4 ce thread-bound in secondary notes), attributed 【宋】陳希夷撰 / 【宋】白玉蟾增輯, bearing a **Wanli 9 (1581, 辛巳) 金陵書坊王氏洛川** imprint claim.
- **Reported layout:** Secondary bibliographic notes describe **半葉十行二十二字，白口，四周雙邊** (10 columns × 22 characters per half-leaf, white mouth, double-border on four sides).
- **Unresolved holding discrepancy:** Secondary Chinese summaries and book listings alternate between **Anhui Museum / Anhui Provincial Museum (`安徽博物院` / `安徽省博物館`)** and **Anhui Provincial Library (`安徽省圖書館`)**, while `mybookone.com.hk` does not name a public repository. Similarly, the claim that 1581 is the earliest dated print bearing the title "紫微斗數" is a **publisher/secondary claim** not verified by B3 against original colophon photography.

### 2.2 Heart-One Hall (心一堂) 2016 commercial edition

- **Edition:** *《紫微斗數捷覽（明刊孤本）〔原（彩）色本〕附點校本》* (2 volumes, sold together), edited by **馮一** & **心一堂術數古籍整理編校小組**, published by **心一堂** (Hong Kong), **2016-02-01**, ISBN **`9789888317127`**, **462 pages**.
- **Two-part construction:**
  1. Color facsimile of the claimed Ming copy (blurred/damaged pages left unaltered).
  2. Modern punctuated/collated edition drafted by 馮一 and revised by 心一堂編校小組 using three external editions from **虛白廬 (Xubailu)**:
     - 虛白廬藏 明末清初刻本《紫微斗數全集》
     - 虛白廬藏 清中期文誠堂刊本《紫微斗數全書》
     - 虛白廬藏 清代連元閣刊本《紫微斗數全集》
  - **Implication:** The punctuated text is a **modern editorial hybrid**, not an unmediated transcript of the 1581 print.

### 2.3 Transmission dependency chain & original vs supplemented boundary

```
[Tier 0] Claimed 1581 Wanli 9 金陵王氏洛川 print (4 juan; Anhui holding unverified)
   │
   ▼
[Tier 1] 心一堂 / 馮一 2016-02-01 (ISBN 9789888317127, 462 pp., 2 vols)
   ├── Color facsimile leaves (uninspected by B3)
   └── Punctuated edition (+ variants/notes from 虛白廬 Qing 文誠堂 全書 & 連元閣 全集)
          │
          ▼
[Tier 2] shixingji.club/public/ziweidoushujielan (March 2025 revision per PR #711)
   ├── Displays 5 juan (卷一..卷五) instead of 4 juan
   ├── 卷之五「增補諸篇賦文斷訣」 is explicitly supplemented (NON-ORIGINAL to 4-juan Ming print)
   └── Editorial notes admit missing end material / absent sections supplemented from other works
          │
          ▼
[Tier 3] qiankunyoushu.com/library/ziwei-doushu-jielan (per PR #711)
   └── Explicitly derived from shixingji.club + 心一堂 punctuated edition (notes belong to 心一堂)
```

- **Anti-double-counting rule:** Tier 1 punctuated text, Tier 2 (`shixingji.club`), and Tier 3 (`qiankunyoushu.com`) are **dependent transmission layers**, NEVER independent corroborating witnesses. Furthermore, `shixingji.club`'s `卷之五` and any supplemented end sections must NEVER be cited as 1581 *Tiệp Lãm* evidence; only directly inspected leaves of the 2016 color facsimile (once lawfully obtained) can separate original Ming leaves from Qing *Quanshu*/*Quanji* supplements.
- **Other mirrors/sites checked:** `shuge.org` contains community discussions of *Jielan* but hosts **no scan**; `ctext.org` and study blogs carry only secondary references/snippets; no full mirror was found on `wikisource.org`, `archive.org`, `github.com`, or `zhonghuashu.com`.

### 2.4 Lawful acquisition paths

- **Commercial purchase (2-vol print, ISBN `9789888317127`):**
  - 三民網路書店: `https://www.sanmin.com.tw/Product/index/005510617`
  - 星僑中國五術網 (NCC): `https://www.ncc.com.tw/books/goods.php?id=12865`
  - 誠品線上 (Eslite): `https://www.eslite.com/product/10011100775963` (historical URL recorded in [SOURCE_INVENTORY.md](../../../knowledge/research/independent-source-research-claude/SOURCE_INVENTORY.md): `https://www.eslite.com/product/1001265462491624`)
  - 一本 My Book One: `mybookone.com.hk` (product listing for ISBN `9789888317127`)
- **Library catalog check:** Web searches of WorldCat, Taiwan NCL, NTU, CUHK, HKU, HKBU, and CiNii found no indexed holdings for ISBN `9789888317127`. Direct purchase of the 2-volume edition (or direct library/museum inquiry in Anhui / publisher inquiry to 心一堂) is required; scraping or redistributing the copyrighted modern punctuation/annotations on web transcriptions is not cleared (`rights: "UNRESOLVED"`).

---

## 3. Structural & Bibliographic Comparison: Toyo Bunko 《全集》, 《捷覽》, `W1`, `J2`, and `J3`

| Witness / Lead | Work / Imprint | Juan Structure | Luo Preface | Physical / Digital Status | Relation to B3 `W1`/`J2`/`J3` |
| --- | --- | --- | --- | --- | --- |
| **`W1`** ([SOURCE_INVENTORY.md](../../../knowledge/research/independent-source-research-claude/SOURCE_INVENTORY.md); [CLASSICAL_FORMATION_SOURCE_MAP.md](../../../knowledge/research/knowledge-wave-2/CLASSICAL_FORMATION_SOURCE_MAP.md)) | 《新鋟希夷陳先生紫微斗數全書》 (潘希尹補輯 / 楊一宇忝閱 / 葆和堂葉□□梓行; `NAJ 子060-0001`) | **7 juan** (卷1 賦論/問答; 卷2 賦註/十四等/諸局; 卷3 安星圖表+命宮; 卷4 兄弟..父母; 卷5 譚星要論..同位垣; 卷6-7 命圖/活套) | **Absent (`無〈序〉`)** | Ming print, 2 ce, 半葉10行, unpunctuated; NAJ IIIF public images; 11 AI transcription files in [w1-transcriptions/](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt) | B3's primary identified physical print witness |
| **`J2`** ([derived-juan2.txt](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt)) | iztro / Qing 《紫微斗數全書》 卷二 (`SylarLong/iztro` `2f00e2ab0c80`) | **Qing 卷二** (lines 47–846) | N/A (chapter extract) | Digital re-typesetting; combines **end of `W1 卷3`** (金鎖鐵蛇關..命宮) + **`W1 卷4`** (兄弟..父母) | Same *Quanshu* tradition as `W1`, rearranged Qing recension; not independent of Wikisource 卷二 |
| **`J3`** ([derived-juan3.txt](../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt)) | iztro / Qing 《紫微斗數全書》 卷三 (`SylarLong/iztro` `2f00e2ab0c80`) | **Qing 卷三** (lines 47–566) | N/A (chapter extract) | Digital re-typesetting; corresponds to **`W1 卷之五`** (譚星要論..諸星同垣) | Same *Quanshu* tradition as `W1` 卷五 with known wording variants (`命宮`/`命主`, `重返`/`重逢`); not independent of WS3 |
| **Toyo Bunko 《全集》** | 《新刊希夷陳先生紫微斗數全集》 (`VII-3-157`, 前閒 `106001887`; Chen 2021 Row 3 `1942-06` accession) | **`VII-3-157`: `不分卷`, `1冊`** (related *合併十八飛星策天紫微斗數全集* Row 4 is `6 juan`: 卷1–2 十八飛星, 卷3–6 紫微斗數) | **Absent (`無〈序〉`) in Chen 2021 pp. 60–61 Rows 3–4 & p. 62** (conflicts `p. 36 fn. 7`; `VII-3-157` leaves uninspected) | **`VII-3-157` (`106001887`): `鈔本` (manuscript), `hasImage: false`**; Tagawa 1970 microfilm lead without PDF; link to Chen Row 3 unverified | Title attribution differs from `W1`; independence/leaves/Tagawa reel ID unverified |
| **《紫微斗數捷覽》** | 《新刻纂集紫微斗數捷覽》 (1581 Wanli 9 金陵王氏洛川 claim) | **4 juan claimed** (卷1 安星, 卷2 廟陷/十二宮便覽/流年, 卷3 指南/骨髓賦註/諸局, 卷4 正雜曜論); **`shixingji` adds 卷5 增補** | Unverified against 2016 facsimile | Secondary claim 半葉10行22字 (same 10-col density as `W1`); 2016 facsimile uninspected; online texts contaminated with Qing supplements | **Online texts (`shixingji`, `qiankunyoushu`) must NOT be treated as independent pre-*Quanshu* witnesses** |

---

## 4. Validation

Run the metadata, dependency-chain, and local-witness integrity check from the worktree root:

```sh
node scripts/research/validate-toyo-bunko-jielan-v2.mjs
node --test scripts/research/validate-toyo-bunko-jielan-v2.test.mjs
```

A passing check verifies pinned hashes of PR #711, PR #712, `SOURCE_INVENTORY.md`, `W1`, `J2`, and `J3` files and enforces `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, and anti-double-counting flags; it does **not** authenticate any historical edition or clear third-party rights.
