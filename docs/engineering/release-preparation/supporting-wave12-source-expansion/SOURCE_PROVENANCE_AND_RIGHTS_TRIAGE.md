# Source Provenance, Edition Transmission & Rights Triage (Wave 12 Track A — P1)

> **Governance Lock ([`RELEASE_GOVERNANCE_V2.md`](../../../tuvi/RELEASE_GOVERNANCE_V2.md)):**
> - `sourceAuthentication`: `"UNRESOLVED"` across all cohorts (`authenticatedSourcesCount: 0`).
> - `rights`: `"UNRESOLVED"` across all cohorts (`clearedRightsCount: 0`).
> - `publication`: `"WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `releaseAuthorized: false`, `impersonatesRightsHolderOrPaleographer: false`.
> - **Pinned JSON Artifacts:**
>   - [`wave12-supporting-source-discoveries.v1.json`](./wave12-supporting-source-discoveries.v1.json) — `packageSha256`: `7d143dfdfa1677de8547ce9cb691fb2217434d3c163d89e5d7f76ffc6a2c692f` (`lfSha256`: `827907358858eb59a53a6e0a0e2b4093844b1b885ccd8e3546ef4142013563f5`)
>   - [`wave12-source-rights-triage.v1.json`](./wave12-source-rights-triage.v1.json) — `packageSha256`: `bf8ff318d00f1835ca658b7cabf677d1236f25af3ff1f29e2b9d52691d961bdb` (`lfSha256`: `d729c3262139405ae1efa03f8727e7830ea606760123b2c4fbf5087145c2de01`)

---

## 1. Anti-Double-Counting Cohort Accounting (`73` Distinct Supporting Cells Triaged)

Cross-verified in [`build-and-verify.mjs`](./build-and-verify.mjs) against [`tier1-28-editorial-and-source-readiness-audit.v1.json`](../supporting-wave11-readiness/tier1-28-editorial-and-source-readiness-audit.v1.json), [`tier1d-plate-gated-hw02-hw06.v1.json`](../supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json), [`sources.json`](../../../knowledge/sources.json), and [`RIGHTS_MATRIX.json`](../../../knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json):

| Cohort | Units | Distinct Cells | Underlying `RIGHTS_MATRIX` Layers | Current Policy Disposition |
| --- | ---: | ---: | --- | --- |
| **1. Wave 10/11 Clean Tier-1 (`TOAN_THU_J2`)** | `24` | `24` | `QS-WORK` + `IZ-TRANSCRIPTION` + `REPO-DISTRIBUTION` | `POLICY_ELIGIBLE_UPON_OWNER_ADOPTION_RIGHTS_AND_AUTH_UNRESOLVED` |
| **1b. Wave 10/11 Clean Tier-1 (`TOAN_THU_J1_QA`)** | `4` | `4` | `QS-WORK` + `WS-CONTRIB` + `REPO-DISTRIBUTION` | `POLICY_ELIGIBLE_UPON_OWNER_ADOPTION_RIGHTS_AND_AUTH_UNRESOLVED` |
| **2. Stage 4 Plate-Gated Tier-1D (`HW-02`, `HW-06`)** | `3` | `2` | `QS-WORK` + `NAJ-OBJECT` / `NAJ-IMAGES` / `NAJ-METADATA` (+ `IZ-TRANSCRIPTION` on `HW-06` `:1`) | `BLOCKED_ON_HUMAN_PLATE_SIGNOFF_AND_OWNER_SCOPE_GATE` (`expertVerified: false`) |
| **3. Wave 12 Newly Discovered (`J1` / `J2-Anxing` / `J3`)** | `43` | `43` | `QS-WORK` + `WS-CONTRIB` (+ `NAJ-OBJECT` / `IZ-TRANSCRIPTION` corroboration on `21/43`) | `DISCOVERED_INERT_AWAITING_OWNER_SOURCE_AND_CONTRACT_RULING` |
| **Total Disjoint Supporting Cells Triaged** | **`74`** | **`73`** | Pairwise disjoint (`28 ∩ 2 = ∅`, `28 ∩ 43 = ∅`, `2 ∩ 43 = ∅`) | **`0` authenticated / `0` rights-cleared / `0` released** |

---

## 2. Wave 10/11 Tier-1 (`28` Cells) & Stage 4 (`HW-02` / `HW-06`) Triage

### 2.1 `IZ-TRANSCRIPTION` (`24` Tier-1 J2 Cells)
- **Transmission Chain:** Classical *Tử Vi Đẩu Số Toàn Thư* quyển 2 (`QS-WORK`, Luo Hongxian preface dated 1550; attribution analyzed as pseudepigraphic commercial Ming attribution in [`luo-attribution-scholarship-v1`](../luo-attribution-scholarship-v1/source.json)) → `SylarLong/iztro` commit `2f00e2ab0c80b1632e55bc362f2ae26e121245cb` (`docs/zh_TW/learn/ancientBook-2.html`, `sha256: 438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a`) → committed `derived-juan2.txt` (`lfSha256: b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`).
- **Provenance Gaps:** `ancientBook-2.html` names no physical Qing or modern print exemplar; modern punctuation and simplified/traditional normalization are uncollated against a physical print except where independently checked against NAJ Ming `W1`.
- **Rights Evidence & Conflict:** Root `LICENSE` (`sha256: e6c7b6e3...48b36`) grants permissive MIT (`"software and associated documentation files"`), whereas `ancientBook-2.html` carries a conflicting site footer `"© 2025 iztro.com All rights reserved"`. Only bounded classical spans and original Vietnamese prose are stored; Owner/legal gate `GATE-RIGHTS-IZTRO-01` remains open.

### 2.2 `WS-CONTRIB` (`4` Tier-1 Khốc/Hư J1 Q&A Cells)
- **Transmission Chain:** Classical *Toàn Thư* quyển 1 〈諸星問答論〉 (`QS-WORK`) → Chinese Wikisource `紫微斗數全書/卷一` (`oldid=7913704`, `EV-WS1-RENDER` `sha256: 77f24993...07ec`) → committed `qing-ku-xu.txt` (`lfSha256: 5b944e504295962041a721d271810a68728245e996f71e8020c61f00061d227b`).
- **Provenance Gaps:** Contributor-transcribed wikitext without a scan-backed `Page:` proofread index or PD woodblock colophon.
- **Rights Evidence:** Contributors license transcription/punctuation under **CC BY-SA 4.0 and GFDL** (`EV-WS-COPYRIGHT` `sha256: 03342144...ffd0`; `EV-WMF-TOU` `sha256: c96ef93b...8832`). Requires Owner gate `GATE-RIGHTS-WIKISOURCE-02` on attribution placement, share-alike boundary for segregated excerpts vs Vietnamese prose in a public unlicensed GitHub repo (`EV-GH-REPO`), and reconciling `"Không chép nguyên văn."` on `ziwei-quanshu-tradition` in [`sources.json`](../../../knowledge/sources.json).

### 2.3 Stage 4 Plate-Gated Tier-1D (`HW-02` `van_khuc:phuc_duc:1` & `HW-06` `thien_ma:phu_the:1,:2`)
- **Transmission Chain:** NAJ 内閣文庫 Ming 7-juan print 《新鋟希夷陳先生紫微斗數全書》 (`子060-0001`, 2 vols, `NAJ-OBJECT`) digital archive frames `v2_f0025.jpg` (`sha256` prefix `63a473e8936c6ead`, restoring solo Văn Khúc Phúc Đức omitted between `J2:806-807`) and `v2_f0006.jpg` (`sha256` prefix `470fa0ebc8bfa336`, paired with `derived-juan3.txt:518`).
- **Rights vs Paleographic Gate:** NAJ metadata is **CC0 1.0** (`NAJ-METADATA`) and NAJ secondary-use terms (`EV-NAJ-SECONDARY-USE` `sha256: ad98ef4a...dd1e`) expressly permit commercial and non-commercial reproduction/redistribution without application (recommending credit `「国立公文書館所蔵」`), **but** `expertVerified` remains `false` pending human plate inspection (`GATE-PLATE-NAJ-03`) and Owner non-J2 locator authorization.

---

## 3. Newly Discovered Wave 12 Sources (`43` Cells) & Textual Variants

1. **`TOAN_THU_WIKISOURCE_J1` (`29` cells, `oldid=7913704`):**
   - Covers 〈太微賦〉, 〈形性賦〉, 〈斗數骨髓賦〉, 〈重補斗數彀率〉, 〈斗數準繩〉, 〈斗數發微論〉, 〈定富貴貧賤十等論〉, and 〈諸星問答論〉.
   - **Ming NAJ `W1` Corroborations & Scope Gates:** `w1_gusui_G.txt:226` corroborates `刑殺同廉貞於官祿枷杻難逃` and exposes `官府` (Quan Phủ) vs Wikisource `官符` (Quan Phù) at `遷移`; `w1_gusui_G.txt:169-170` supplies the Ming inline gloss `〔夫吊客喪門本主刑孝但不逢七殺刑刄猶或可免若災病則必有也〕`; 〈問巨門〉 (`對宮遇火鈴、白虎`) sits under `十二宮中若無廟樂照臨` and is gated neutrally under `OPEN:DUIGONG-JUMEN-ANY-PALACE-VS-MENH-THIEN-DI` without interpolating `巨門守命`; 〈斗數準繩〉 prints `專在擎囚耗殺，逢之則喜，妻妾亦然`, flagged as `DISPUTED` (`OPEN:ZHUNSHENG-XI-VS-JI-COLLATION`) against *Hình Tính Phú* (`加惡星忌耗，不為奇特`).
2. **`TOAN_THU_WIKISOURCE_J2_ANXING` (`8` cells, `oldid=1963110`):**
   - Covers pre-palace verses 〈安紅鸞天喜訣〉 (`thien_hy:menh`) and 〈安十二宮太歲殺祿訣〉 (`tieu_hao`, `tau_thu`, `phi_liem`, `hi_than`, `benh_phu`, `dai_hao`, `phuc_binh` at `menh`), outside `derived-juan2.txt` `J2:553-847`.
   - **Ming NAJ `W1` Resolution & `benh_phu` Ring Identity:** `w1_juan3_K.txt:153-159` (`冊1 frame 84R`) corroborates every star's nature and resolves Wikisource's graphic corruption `蜚廉主弧` to `飛廉屬火主孤` (solitude). B3's engine (`bsArray[8]` in `tuviRules.mjs:142-154`) places `Bệnh Phù` (`benh_phu`) at position 9 of the Lộc Tồn / Bác Sĩ ring — matching 〈安十二宮太歲殺祿訣〉 directly — whereas B3's `tueArray[11]` (position 12 of Thái Tuế) is `Trực Phù` (`truc_phu`), and Thái Vi Phú's `病符官符皆作禍` (`w1_gusui_G.txt:229-230`) refers to the Thái Tuế-ring `病符` homonym. Note `oldid=1963110` (2020-09-04) predates the June 7, 2023 Wikimedia Terms of Use update (edits licensed under CC BY-SA 3.0 + GFDL at contribution time).
3. **`TOAN_THU_WIKISOURCE_J3` (`6` cells, `oldid=2268626`):**
   - Covers 〈論男女命同異〉 (`dao_hoa` × `{phu_the, tu_tuc, tai_bach, dien_trach}` and `thien_hinh` × `{phu_the, tai_bach}`).
   - **Polarity-Reversing Ming vs Qing Split (`GATE-EDITION-VARIANT-04`):** Wikisource (`oldid=2268626`, pre-2023 ToU) and Qing `derived-juan3.txt:99` read `若桃花刑殺要敗絕空亡為凶（兇），若諸吉廟旺則佳`, whereas Ming NAJ `W1` (`w1_juan5a_I.txt:68-69`, `冊2 frame 32R`) reads the exact opposite: `若桃花刑殺要敗絕空亡為吉若諸吉廟旺不佳` (Peach Blossom & Hình/Sát *need* Bại/Tuyệt/Không Vong to neutralize malefic licentiousness into auspiciousness, whereas auspicious stars in Miếu/Vượng meeting Bại/Tuyệt/Không Vong become unfavorable!). Both traditions remain explicitly visible (`polarity: "DISPUTED"`).

---

## 4. Boundary Sources Quarantined & Classical False Friends Excluded

Tracked in `comparativeBoundarySourcesTriage` and `excludedFalseFriendsAndContaminatedLeads` ([`toyo-bunko-jielan-research-v2`](../toyo-bunko-jielan-research-v2/sources.json), [`vietnamese-source-provenance-v2`](../vietnamese-source-provenance-v2/sources.json)):

- **Classical False Friends & Court-Rank Homonyms Excluded (`0` false claims):**
  - `EX-FF-01`: 〈問七殺〉 `實成敗之孤辰` is an epithet of **Thất Sát (`七殺`)**, never `co_than` (`CAT7C` quarantine preserved).
  - `EX-FF-02`: 〈女命骨髓賦〉 `武曲之宿為寡宿` characterizes **Vũ Khúc (`武曲`)**, never `qua_tu`.
  - `EX-FF-03`: 〈定貧賤局〉 `兩重華蓋〔謂祿存化祿坐命遇空刼是也〕` is a Lộc + Không/Kiếp metaphor, never `hoa_cai`.
  - `EX-FF-04`: Bare `孤星` (without `寡`) and bare `耗殺` / `擎囚耗殺` (without literal `劫殺`) are deferred rather than overclaimed onto `qua_tu` or `kiep_sat`.
  - `EX-FF-05` (`GR-04`): In 〈問紫微〉 `如魁鉞三台星會吉星，則三台八座矣`, only `三台星` (`tam_thai`) stands in the condition clause (with earlier `三臺` flanking-palace ambiguity noted on `W12-SRC-23`), whereas `八座` stands solely in the imperial court-rank outcome predicate `則三台八座矣`; `bat_toa:quan_loc` is strictly excluded.
- **Contaminated / Restricted / System-Mismatched Sources Excluded from Verbatim Ingestion:**
  - **Wanli *Xu Daozang* `DZ1485` (`zh.wikisource.org/wiki/紫微斗數`):** 3-juan 18-flying-star system (`十八飛星`); hard-barred by `MDC-SUPGRP/1` system mismatch.
  - **Heart-One Hall 2016 *Jielan* (`ISBN 9789888317127`) & Web Mirrors (`shixingji.club` / `qiankunyoushu.com`):** Modern commercial punctuated/hybrid 2-vol edition with supplemented `卷五`; quarantined from verbatim scraping pending physical facsimile inspection.
  - **Toyo Bunko `VII-3-157` (`106001887`):** Manuscript `鈔本`, `hasImage: false`, site notice `無断利用禁止`; catalog metadata cited only.
  - **Shidianguji `SDZJ0170`:** Unverified rough OCR (`粗校`) of a 4-juan Qing-structured text; not used as primary witness.
  - **`destiny.to` Topic `122653` (`全集卷三`, 2009):** Uncollated forum user transcription without facsimile; excluded from the 43 discoveries.
  - **Thái Thứ Lang *Tân Biên* (`OD-SRC-TB-01`) & Vương Đình Chi *Trung Châu* (`ISBN 9571300292`):** Zero verbatim extraction; referenced strictly as analytical school-isolation boundaries.

---

## 5. Open Human & Owner Decision Gates

| Gate ID | Required Actor | Scope | Action Required |
| --- | --- | --- | --- |
| `GATE-RIGHTS-IZTRO-01` | Owner / Legal | `24` Tier-1 J2 cells + existing J2/J3 transcriptions | Rule on bounded `iztro` classical spans given root MIT `LICENSE` vs `© 2025 iztro.com All rights reserved` page footer. |
| `GATE-RIGHTS-WIKISOURCE-02` | Owner / Legal | `4` Tier-1 J1 Q&A cells + `43` Wave 12 cells | Rule on CC BY-SA 3.0/4.0 & GFDL attribution notice, share-alike boundary in public repo, and `sources.json` `"Không chép nguyên văn"` note. |
| `GATE-PLATE-NAJ-03` | Human Paleographer + Owner | Stage 4 `HW-02` (`v2_f0025.jpg`) & `HW-06` (`v2_f0006.jpg`) | Inspect NAJ `子060-0001` IIIF frames directly (`expertVerified`) and add `「国立公文書館所蔵」` attribution addendum. |
| `GATE-EDITION-VARIANT-04` | Owner | `6` Wave 12 J3 cells + `2` Wave 12 〈斗數準繩〉 cells | Decide precedence/display between Ming NAJ `W1` (`為吉`) vs Qing `J3`/Wikisource (`為凶`), and textual crux on `逢之則喜`. |
