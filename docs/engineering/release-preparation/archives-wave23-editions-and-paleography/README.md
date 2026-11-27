# Anti 2 Wave 23 (Cohort C2 — Workstreams C04–C05) — Independent Editions & Expert-Review Paleographic/Provenance Dossiers

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - **Critical Honesty Guard:** Every plate reading here is `AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH` (direct JPEG visual inspection only; DjVu/Tesseract OCR excluded). Bibliographic discovery never substitutes for physical witness authentication (`0` human paleographer sign-offs; `0` legal clearances claimed).
> - Zero mutations to `backend/src/**`, `backend/private/**`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or historical pinned Wave 22 files.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave23-editions-and-paleography.v1.json`](wave23-editions-and-paleography.v1.json) | Workstream C04 (`13` independent witnesses vs `8` derivative reproductions + live 2026-11-27 API/catalog survey) & Workstream C05 (`10` expert-review paleographic dossiers + `5` legal/provenance escalation packets) | `4033591b66fa1c479e3e477eb0fdbd1a61e7f4fe647c1e93c9d84a8cffc3a7cd` |
| [`README.md`](README.md) | Human-readable synthesis and 5-point Anti 1 handoff | Pins `4033591b66fa...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, `17` `proofReceiptSha256` digests, governance locks, `14` pinned upstream anchors, and `J2`/`J3` comparator hashes | Deterministic check |
| [`anti2Wave23EditionsAndPaleography.test.mjs`](../../../../backend/test/anti2Wave23EditionsAndPaleography.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Workstream C04 — Independent Edition & `《紫微斗數全集》` Archival Acquisition Survey

Builds directly atop [`wave22-archives-paleography-provenance.v1.json`](../archives-wave22-paleography-and-provenance/wave22-archives-paleography-provenance.v1.json) (`454a9f8760f8...`, PR #987), [`edition-witness-matrix.json`](../../classical-source-research/historical-editions-witness-v1/edition-witness-matrix.json), and [`toyo-bunko-jielan-research-v2/sources.json`](../toyo-bunko-jielan-research-v2/sources.json) without duplicating them.

- **Live Catalog & API Survey Results (`2026-11-27`):**
  - **Chinese Wikisource API (`zh.wikisource.org/w/api.php`):** Confirmed `紫微斗數` (`revid=11135824`, DZ1485 3-*juan*), `紫微斗數全書/卷二` (`revid=1963110`), `卷三` (`revid=2268626`), and detected live revision drift on **`紫微斗數全書/卷一`** (`revid=13706661`, `parentid=7913704`, `2026-11-27T08:57:56Z` punctuation change on `天同` `不宜六庚生人`). Confirmed **`0`** pages for `紫微斗數全書/卷四`, `紫微斗數全集`, `紫微斗數捷覽`, and `十八飛星策天紫微斗數全集`.
  - **Archive.org AdvancedSearch & Metadata API:** Filtered out HK newspaper noise (`325–389` raw hits) to verify `ia:20260506_20260506_1217` (`viendung67@gmail.com`, `853,249,683` byte PDF) is the sole NAJ `子060-0001` re-upload, alongside modern compilations (`20210924_20210924_0431`, `0241`, `0443`, `0445`, `0447`, `0434`, `0439`, `ziweidoushujiang0003lubi`, `tu-vi-dau-so-tan-bien-*`). **`0`** independent Ming/Qing scans of `全書`, `全集`, or `捷覽` exist on Archive.org.
  - **Toyo Bunko Kanseki API (`kanseki.toyobunko-lab.jp`):** Exhaustive live queries return exactly **`2`** items: `106001887` (`VII-3-157`, `新刊希夷陳先生紫微斗數全集`, `不分卷 1冊 鈔本`, `has_image: false`) and `103019720` (`III-13-7`, `紫微斗數`, `三卷`, `has_image: false`); `0` `全書` or `捷覽` hits.
  - **NAJ / NDL / CiNii / Taiwan NCL:** NAJ `1078787` (`子060-0001`) live HTTP `200`; NDL OpenSearch (`64` modern books) and CiNii OpenSearch (`18` modern/reprint records including `1971 竹林`, `1975 南北山人`, `1995 中州古籍`, `1997 堪輿集成`) confirm zero open Ming/Qing scans; Taiwan NCL `rbook.ncl.edu.tw` returned an unauthenticated JS-required shell (`search_web` surfaces unacquired leads for 3-*juan* `紫微斗數` and `華山陳希夷先生飛星紫微斗數原旨`).
  - **Gated / Blocked Endpoints (Zero Bypass Attempted):** `ctext.org` (Cloudflare Turnstile), `api.lib.harvard.edu` / `catalog.hathitrust.org` / `www.loc.gov` (HTTP `403`), `kanji.zinbun.kyoto-u.ac.jp` & `www.nl.go.kr` OpenAPI (connection failed; NLK catalog IDs `1143448`, `1129884`, `1303038693`, `CNTS-00129051510..513`, `729098135`, `1143483`, `15970983` preserved from pinned repo matrix).
- **Strict Witness Registry Separation:** Separates **`13` Independent Physical/Digital Witnesses** (mostly unacquired/Class D offline holdings) from **`8` Derivative Reproductions & Modern Compilations**, preventing double-counting of `ia:20260506_20260506_1217`, 2016 `子海珍本編`, `WS0–WS3`, `iztro`, 2016 `心一堂` / `shixingji.club` / `qiankunyoushu.com`, and modern Taiwan reprints.

---

## 3. Workstream C05 — Expert-Review-Ready Paleographic & Provenance Dossiers

### 3.1 Ten Paleographic Escalation Review Packets (`expertVerified: false`)

| Dossier ID | Locus / Issue | Observed Plate Reading vs Comparator | Affected Rules & Canonical Cells |
| :--- | :--- | :--- | :--- |
| `PALEO-W23-01` | Hỏa/Linh brightness tables | `n186 L c5` (`火星` omits `卯未亥`), `n187 R c1` (`鈴星` `廟 寅卯午戌 / 地 辰巳未申 / 陷 子丑酉亥`) vs Qing `WQC/WS3` (`6/12` branch clash, `5` reversals) & `J2:480/485` (zero palace table) | `FORBIDDEN_BRIGHTNESS_5`, `OD-SUPBR-EXT-01` (`6` `hoa_tinh` + `7` `linh_tinh` cells) |
| `PALEO-W23-02` | `痼疾烟霞` & `OD-SUP-KV-01` Pt 4 | `n187 R c7` `痼疾烟霞` vs `J3:495` `痼疾尤多`; `n142 L c1` `魁鉞` vs `J2:685` `羊鈴`; `n134` `天馬` `得妻才`; `n157` `魁鈴` | `OD-SUP-KV-01` Pt 1/2/4/5, `OD-INTERP-01` (`thien_khoi:tat_ach`, `phu_the`, `phu_mau`, etc.) |
| `PALEO-W23-03` | `HW-02` & `HW-06` restorations | `n153 L c6-7` (`v2_f0025`) restores solo `文曲`; `n134 L c13-14` (`v2_f0006`) separates `天馬` (`得妻才`) from `天魁天鉞` | `GATE-PLATE-NAJ-03`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPCTX/1` (`van_khuc:phuc_duc`, `thien_ma:phu_the`) |
| `PALEO-W23-04` | 6 R1C female polarity inversions | `n160 R c1-6` (`v2_f0032`) `為吉 / 不佳 / 七宮為陷` vs `J3:99` `為兇 / 則佳 / 七殺為陷` | `GATE-EDITION-VARIANT-04`, `OD-SPEC-AUX-VAR-01`, `HW-07` (`dao_hoa` ×4, `thien_hinh` ×2) |
| `PALEO-W23-05` | `耗忌` vs `J2:654 家忌` | `n139 L c10` & `n140 R c2-5` carve `耗忌` (`n146 R c7` inverted `忌耗`) vs `J2:654` `家忌` | `OD-SUP-VERB-HAO-01` (`VH-2`), `MDC-P2SETS/1#P2-HAO`, `MDC-D3/1#L-10` (`6` cells) |
| `PALEO-W23-06` | `武殺` vs `J2:623 破殺` | `n137 L c1-2` carves `武殺` (matching `n134` & `卷五 53L c2`) vs `J2:623` `破殺` | `OD-SUP-VERB-HAO-01` (`VH-3` / `PHA_SAT_TOKEN`) (`ta_phu:tu_tuc`) |
| `PALEO-W23-07` | `遞回` vs `逆回` (`Q-734-01`) | Direct visual inspection of `n76_w1500.jpg` (`冊1 v1_f0077 R c5`) confirms `逆回便是天空鄉` (reconciling Wave 22 `遞回` / `v1_f0076 R` off-by-one); `Q-734-01` unchanged under both readings | `Q-734-01 / GR-01`, `OD-SUP-TK`, `source-identity.json:67` (`dia_khong` / `thien_khong`) |
| `PALEO-W23-08` | `羅陀` Ming transposition | `n137 L c5` carves `羅陀` verbatim on Ming block (proving Ming carver transposition of `陀羅`, not `iztro` OCR error) | `OD-SUP-VERB-HAO-01` (`VH-3` / `ODD_TOKEN_LUO_TUO`) (`van_khuc:tu_tuc`) |
| `PALEO-W23-09` | `魁鈴` carving typo | `n157 R c3` (`v2_f0029`) carves `魁鈴` after `火星/鈴星` vs `n138`/`n142` & `J2:845` `魁鉞` | `OD-SUP-KV-01` Pt 4, `W1-W3-P12` (`thien_khoi:phu_mau`, `thien_viet:phu_mau`) |
| `PALEO-W23-10` | Missing *Juan 4* folios `1–3` | Direct inspection of `n130_w1500.jpg` confirms `n130 R` blank flyleaf and `n130 L` opens `卷之四 四 〇二兄弟` (folios `1–3` physically absent) | `AUTH-PREREQ-04`, `GATE-PLATE-NAJ-03` (blocks claiming `NAJ W1` as complete `卷之四 命宮` witness) |

### 3.2 Five Legal & Provenance Escalation Packets

`ESC-W23-PALEO-NAJ-03` (`GATE-PLATE-NAJ-03` + [`OD-SUP-KV-01.decision.md`](../../../planning/adoption/OD-SUP-KV-01.decision.md) + [`source-identity.json`](../../../knowledge/research/evidence-integration/source-identity.json)), `ESC-W23-LEGAL-WS-02` (`GATE-RIGHTS-WIKISOURCE-02` + live `revid=13706661` drift + [`sources.json`](../../../knowledge/sources.json)), `ESC-W23-LEGAL-IZTRO-01` (`GATE-RIGHTS-IZTRO-01`), `ESC-W23-LEGAL-TB-01` ([`OD-SRC-TB-01.decision.md`](../../../planning/adoption/OD-SRC-TB-01.decision.md)), and `ESC-W23-HIST-AUTH-04` (`GATE-HIST-AUTH-04` / `AUTH-PREREQ-01..05`).

---

## 4. Five-Point Anti 1 Handoff

1. **Handoff Point 1 — Strict `INERT` / `v3Release` Non-Mutation (`claimedReleasedDelta: 0`):**
   Zero `backend/src/**` files, `v3-release.v1.json` records, `tuviRules.mjs` (`vn-tam-hop-default`), or `starStatus.json` isolations are touched. Every C04/C05 record remains `status: "INERT"`, `publication: "WITHHELD"`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, and `expertVerified: false`.
2. **Handoff Point 2 — Paleography Escalation Routing (`ESC-W23-PALEO-NAJ-03`):**
   Route the `10` C05 paleographic dossiers (`PALEO-W23-01..10`) to a qualified human paleographer inspecting original NAJ IIIF frames (`冊1` `v1_f0077.jpg` for `n76`, `冊2` `v2_f0002`, `v2_f0006`, `v2_f0009`, `v2_f0010`, `v2_f0011`, `v2_f0014`, `v2_f0025`, `v2_f0029`, `v2_f0032`, `v2_f0058`, `v2_f0059`) with mandatory `「国立公文書館所蔵」` credit, correcting the Wave 22 `v1_f0076 R` -> `v1_f0077 R` / `逆回` erratum in signed human review notes without mutating frozen Wave 22 files.
3. **Handoff Point 3 — Legal & Rights Escalation (`ESC-W23-LEGAL-WS-02`, `ESC-W23-LEGAL-IZTRO-01`, `ESC-W23-LEGAL-TB-01`):**
   Hold all `GATE-RIGHTS-WIKISOURCE-02`, `GATE-RIGHTS-IZTRO-01`, and `OD-SRC-TB-01` dependents fail-closed pending legal counsel review, Owner amendment to `sources.json:21`, Owner decision `OD-RIGHTS-IZTRO-01`, and explicit lock/pin reconciliation of today's live Wikisource `紫微斗數全書/卷一` edit (`revid=13706661` vs pinned `7913704`).
4. **Handoff Point 4 — Lacuna & Anti-Double-Counting Discipline (`PALEO-W23-10` & C04 Registry):**
   Never treat `NAJ 子060-0001` as a complete `卷之四` *Mệnh* witness (`folios 1–3` physically absent at `n130 L`), never treat `ia:20260506_20260506_1217` or 2016 `子海珍本編` as independent of `NAJ 子060-0001`, and preserve quarantine over unacquired `全集` (`Toyo Bunko VII-3-157`, `NLK 1129884`), `1581 捷覽` (beyond `7` public preview plates), and modern derivatives (`shixingji.club`, `qiankunyoushu.com`, `2016 ISBN 9789888317127`).
5. **Handoff Point 5 — Semantic Gate Preservation:**
   Do not auto-unlock `FORBIDDEN_BRIGHTNESS_5` (`OD-SUPBR-EXT-01`), `OD-SUP-KV-01` (Pt 2/4), `OD-SUP-VERB-HAO-01` (`耗忌`/`武殺`/`羅陀`), `GATE-EDITION-VARIANT-04` (6 R1C female polarity cells), or `OD-SRC-TB-01` (`pha_toai` `SOURCE_BLOCKED`) until both signed human paleographic/legal receipts and pinned Owner decisions (`ownerStatement`) land.

---

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/archives-wave23-editions-and-paleography/verify.mjs --check
node --test backend/test/anti2Wave23EditionsAndPaleography.test.mjs
```
