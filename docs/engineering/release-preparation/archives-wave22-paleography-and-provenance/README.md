# Anti 2 Wave 22 (Milestone 2 — Workstreams C, D, E, U) — Classical Archive Recovery, Visual Plate Paleography & Provenance/Rights Research

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - **Critical Honesty Guard:** Every plate transcription in this package is `AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH` based on direct visual inspection of downloaded Archive.org JPEG plate images (never DjVu/Tesseract OCR). Zero human paleographic sign-offs and zero legal clearances are claimed.
> - Zero Anti 1 (`backend/src/**`), Anti 3 (`backend/private/**`), `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or historical pinned artifacts are modified by this package.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave22-archives-paleography-provenance.v1.json`](wave22-archives-paleography-provenance.v1.json) | Workstreams C (`266`-leaf map + `19` visually inspected Vols. 4-7 transcriptions), D (`6`-lineage *Toàn Tập* / *Toàn Thư* / *Xu Daozang* / *Tiệp Lãm* map), E (`5` human-review paleographic dossiers), U (`5` legal & provenance dossiers) | `454a9f8760f82c4b981ea390f09af092f7dc7aaf709747fdb7d2123d49846fc1` |
| [`README.md`](README.md) | Human-readable synthesis and 5-point Anti 1 & Anti 3 handoff | Pins `454a9f8760f8...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, `14` `proofReceiptSha256` digests, governance locks, pinned repo anchors, and J2/J3 comparator hashes | Deterministic check |
| [`anti2Wave22ArchivesPaleography.test.mjs`](../../../../backend/test/anti2Wave22ArchivesPaleography.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Workstream C — `ia:20260506_20260506_1217` (`NAJ 子060-0001`) Visual Mapping & Vols. 4–7 Recovery

Direct visual inspection of cover slips (`n0`, `n129`), title page (`n1`), TOC (`n1`–`n4`), opening colophon (`n4 L`: `書林葆和堂葉　函實梓行`), and volume boundaries proves `ia:20260506_20260506_1217` (`266` leaves `n0..n265`) is a derivative re-upload of National Archives of Japan [`子060-0001`](https://www.digital.archives.go.jp/file/1078787) (`漢 15856`, `2冊`, `南陽堂較梓` / `書林葆和堂葉　函實梓行`, `「国立公文書館所蔵」`), with exact Fascicle 2 frame parity `iaLeaf = 128 + najV2Frame`. Under anti-double-counting, it counts as **one** institutional digitization witness, never two.

- **Exact Volume Leaf Map (`n0..n265`):**
  - `目錄`: `n1 L–n4 R` (`目錄 一..三`)
  - `卷之一`: `n4 L–n38 R` (`34` folios, `太微賦`..`星垣問答論`)
  - `卷之二`: `n38 L–n72 R` (`36` folios, `斗數骨髓賦註解`..`定雜局`, sequentially through `n70` = `三十四`, `n71` = `三十五`)
  - `卷之三`: `n72 L–n127` (`55` folios, `安身命例`..`斗君`, continuing sequentially `n73..n82` = folios `二..十一`; cancelled double-struck duplicate `五十五v` at `n127 R`, `n128` back cover)
  - `卷之四`: `n130 L–n157 R` (`folios 4–27`, `〇二兄弟`..`〇十二父母`; **folios `1–3` `十二宮廟旺落陷圖` & `〇一命宮` physically absent** from this copy)
  - `卷之五`: `n157 L–n192 R` (`folios 1–35`, `〇譚星要論`..`11-palace summary epilogue` + `五卷終`)
  - `卷之六`: `n192 L–n249 R` (`folios 1–58`, `古今富貴貧賤夭壽命圖`, opening with `孔仲尼命`, ending `張侍郎命`)
  - `卷之七`: `n249 L–n264 R` (`folios 1–15`, `新鋟紫微斗數全書譚命活套卷之七` `〇批貴命`..`批女命活套` `卷之七終`; `n265` back cover)
- **Visually Transcribed Vols. 4–7 Passages (`19` entries, `AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH`):** Covers `卷之四` (`兄弟`, `妻妾`, `子女`, `財帛`, `疾厄`, `遷移`, `奴僕`, `官祿`, `福德`, `父母`), `卷之五` (`譚星要論`, `男女命同異`, `大限傷使夾限`, `太陽/太陰`, `火星/鈴星/魁鉞`, `天馬`, closing `身宮/納音/財帛/妻妾/奴僕/疾厄` epilogue absent in `WS3/J3`), `卷之六` (`孔仲尼命`, `廩生之命` `無正曜` chart without `借星安宮`), and `卷之七` (`批貴命`, `批女命活套`).

---

## 3. Workstream D — `《紫微斗數全集》` & Alternative Historical Editions Lineage Map

Searches across Archive.org AdvancedSearch API, `ctext.org`, Toyo Bunko Kanseki DB / NII CiNii / Kyoto Jinbun (`toyo-bunko-jielan-research-v2`), Taiwan NCL / National Taiwan Library, Harvard-Yenching, and WorldCat establish **6 separated textual lineages**:

1. **1607 *Wanli Xu Daozang* (`萬曆續道藏` DZ1485, 3 *juan*):** `ctext.org` `file=2351114` / Wikisource `revid=11135824` / Toyo Bunko `103019720` (`hasImage=false`) — independent 18-flying-star / Bazi-hybrid tradition, no Luo preface, excluded from *Toàn Thư* synthesis (`OD-SUP-PAIR-01`).
2. **1581 *Tiệp Lãm* Claim (`新刻纂集紫微斗數捷覽`, 4 *juan*):** Only `7` NCC commercial preview plates inspected in repo (`安恩光天貴`, `安天才天壽台輔封誥`, `地空`); 2016 心一堂 punctuated text (`ISBN 9789888317127`), `shixingji.club` (`5` *juan* supplemented), and `qiankunyoushu.com` are **dependent hybrid layers**.
3. **Ming 7-*juan* *Toàn Thư* (`NAJ 子060-0001`):** No Luo preface; `ia:20260506_20260506_1217` is a derivative re-upload (1 physical witness only).
4. **6-*juan* / MS *Toàn Tập* (`紫微斗數全集` / `十八飛星策天紫微斗數全集`):** Toyo Bunko `106001887` (`VII-3-157` `不分卷 1冊 鈔本`, `hasImage=false`), Tongzhi 9 (1870) `羊城明經閣` 6-*juan*, `金陵益軒唐謙` 6-*juan*, `連元閣`, and Taipei `集文`/`大元` reprints. **0** scans on Archive.org; physical leaves remain unacquired (`UNRESOLVED`).
5. **Qing–Modern Reorganized 3/4-*juan* *Toàn Thư* (`文誠堂` / `廣益書局` / `WS1–WS3` / `iztro` / Archive.org `南北山人`, `顧祥弘`, `大德山人`):** Dependent reorganizations; introduces pseudepigraphic 1550 Luo preface (Chen 2021) and downstream corruptions.
6. **20th-Century Vietnamese Treatises (`T1 Tân Biên`, `V1 Vũ Tài Lục`, `H1 Nguyễn Phát Lộc`, `Thiên Lương`):** Modern secondary works under strict `"Không chép nguyên văn."` and `OD-SRC-TB-01`.

---

## 4. Workstream E — 5 Human-Review-Ready Paleographic Dossiers (`expertVerified: false`)

| Dossier ID | Locus / Issue | Direct Visual Plate Finding (`AI_ASSISTED_PRELIMINARY`) | Affected Gate / Cells |
| :--- | :--- | :--- | :--- |
| `PALEO-E1` | `痼疾烟霞` vs `痼疾尤多` & `OD-SUP-KV-01` Pt 4 | `n187` (`v2_f0059 R c7`) clearly carves **`痼疾烟霞`** (not `尤多` of `J3:495`); `n142` (`v2_f0014 L c1`) carves **`魁鉞`** (not `J2:685 羊鈴`); `n134` separates `天馬` `得妻才`; `n157` carves `魁鈴` typo. | `OD-SUP-KV-01` Pt 4 (`thien_khoi:tat_ach`) |
| `PALEO-E2` | Hỏa/Linh brightness tables (Ming vs Qing) | `n186 L c5` (`火星`: `廟 寅午戌 / 地 丑巳酉 / 陷 申子辰`, `卯未亥` omitted) & `n187 R c1` (`鈴星`: `廟 寅卯午戌 / 地 辰巳未申 / 陷 子丑酉亥`), clashing with Qing `WQC/WS3` across `6/12` branches (`5` hard reversals). | `FORBIDDEN_BRIGHTNESS_5` (`OD-SUPBR-EXT-01`) |
| `PALEO-E3` | `HW-02` & `HW-06` restorations | `n153` (`v2_f0025 L c6-7`) restores standalone `文曲` in `福德`; `n134` (`v2_f0006 L c13-14`) confirms separate `天馬` heading in `妻妾`. | `GATE-PLATE-NAJ-03` (`van_khuc:phuc_duc`, `thien_ma:phu_the`) |
| `PALEO-E4` | 6 R1C female-chart polarity inversions | `n160` (`v2_f0032 R c1-6`) confirms `w1_juan5a_I.txt` (`為吉/不佳/七宮為陷`) vs `derived-juan3.txt:99` (`為兇/則佳/七殺`). | `GATE-EDITION-VARIANT-04` (`dao_hoa` ×4, `thien_hinh` ×2) |
| `PALEO-E5` | Ambiguous compound-star names | **`n139 L c10` resolves `J2:654 家忌` -> `耗忌`**; **`n137 L c1-2` resolves `J2:623 破殺` -> `武殺`**; `n137 L c5` confirms Ming block carves `羅陀`; `n76 R` (`v1_f0076 R`, `遞回便是天空鄉`) confirms `天空 = dia_khong`; `n157 R c3` vs `n138/n142` isolates `魁鈴` typo. | `OD-SUP-VERB-HAO-01` (`VH-2/VH-3`) & `Q-734-01` |

---

## 5. Workstream U — Legal & Provenance Evidence Dossiers (`5` Gates)

Reuses pinned SHA-256 evidence from [`supporting-wave15-rights-and-blockers`](../supporting-wave15-rights-and-blockers/README.md) and [`advanced-wave16-rights-and-formations`](../advanced-wave16-rights-and-formations/README.md), separating out-of-copyright historical text status from unresolved modern reproduction/transcription/database rights across:
- **`GATE-RIGHTS-WIKISOURCE-02`** (`NEEDS_RIGHTS_CLEARANCE` — CC BY-SA 3.0/4.0 + GFDL share-alike vs [`sources.json`](../../../knowledge/sources.json) line 21)
- **`GATE-RIGHTS-IZTRO-01`** (`NEEDS_RIGHTS_CLEARANCE` — root MIT `LICENSE` vs `ancientBook-2.html` `"© 2025 iztro.com All rights reserved."`)
- **`GATE-PLATE-NAJ-03`** (`NEEDS_SOURCE_AUTHENTICATION` — `0/22` human-verified NAJ loci, [`source-identity.json`](../../../knowledge/research/evidence-integration/source-identity.json) line 30 addendum needed, strict ban on substituting `ia:20260506_20260506_1217` for NAJ-IIIF)
- **`OD-SRC-TB-01`** (`NEEDS_RIGHTS_CLEARANCE` — locator + hash reproducibility under [decision file](../../../planning/adoption/OD-SRC-TB-01.decision.md), `pha_toai` `SOURCE_BLOCKED`)
- **`OD-SUP-KV-01`** (`NEEDS_SOURCE_AUTHENTICATION` — Point 4 Ming-plate gate under [decision file](../../../planning/adoption/OD-SUP-KV-01.decision.md), awaiting human paleographic sign-off on `n187`/`n142`)

---

## 6. Five-Point Anti 1 & Anti 3 Handoff

1. **Handoff Point 1 — Anti 3 (`backend/private/supportingBridge/**` & `formationsV3Ext/**`):**
   Consume the newly resolved Ming woodblock readings (`n139 L c10` **`耗忌`** resolving `J2:654 家忌`, `n137 L c1-2` **`武殺`** resolving `J2:623 破殺`, `n137 L c5` block-carved `羅陀`, `n146 R c7` `忌耗`, and `n187 R c7` **`痼疾烟霞`**) strictly as **read-only research provenance annotations** behind `expertVerified: false` and `AI_NO_DECISION`; never auto-unlock `OD-SUP-VERB-HAO-01`, `OD-SUP-KV-01`, or `FORBIDDEN_BRIGHTNESS_5` without formal Owner and human paleographer gates.
2. **Handoff Point 2 — Anti 1 (`backend/src/**` Non-Mutation & `v3Release` Isolation):**
   Zero `backend/src/**` files are altered. All `248` `v3-release.v1.json` records remain untouched (`claimedReleasedDelta: 0`), `tuviRules.mjs` `vn-tam-hop-default` stays immutable, and `starStatus.json` remains isolated from V3 brightness evaluations.
3. **Handoff Point 3 — Paleography Escalation (`GATE-PLATE-NAJ-03` & `OD-SUP-KV-01` Pt 4):**
   Use the 5 human-review dossiers (`PALEO-E1..E5`) and exact `iaLeaf = 128 + najV2Frame` index table to route named human paleographic sign-offs onto NAJ IIIF frames (`v2_f0006.jpg`, `v2_f0009.jpg`, `v2_f0011.jpg`, `v2_f0014.jpg`, `v2_f0025.jpg`, `v2_f0029.jpg`, `v2_f0032.jpg`, `v2_f0058.jpg`, `v2_f0059.jpg`) with mandatory `「国立公文書館所蔵」` credit, never substituting `ia:20260506_20260506_1217` as an independent exemplar.
4. **Handoff Point 4 — Legal & Rights Escalation (`GATE-RIGHTS-WIKISOURCE-02`, `GATE-RIGHTS-IZTRO-01`, `OD-SRC-TB-01`):**
   Keep all `5` rights/provenance gates `UNRESOLVED` pending legal counsel review, Owner decision on `OD-RIGHTS-IZTRO-01`, Owner amendment to `sources.json:21`, and disposition of legacy pre-2026-11-14 Tân Biên evidence files.
5. **Handoff Point 5 — Unacquired *Toàn Tập* / *Tiệp Lãm* Editions (Workstream D):**
   Maintain strict quarantine against dependent web derivatives (`shixingji.club`, `qiankunyoushu.com`, Archive.org `南北山人`/`顧祥弘`/`大德山人`, `iztro` OpenCC mirrors) and do not cite *Toàn Tập* 6-*juan* (`羊城明經閣` / Toyo Bunko `VII-3-157`) or 1581 *Tiệp Lãm* prose until lawful physical/facsimile leaves are inspected.

---

## 7. Verification Commands

```bash
node docs/engineering/release-preparation/archives-wave22-paleography-and-provenance/verify.mjs --check
node --test backend/test/anti2Wave22ArchivesPaleography.test.mjs
```
