# Wave 24 Workstream E (E01–E10) — Edition Lineage, Paleography, Trung Châu / Bắc Phái & Rights Audit

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - **Paleographic Honesty Guard:** `aiVisualReading !== humanPaleographerAuthentication` (`readingMethod: "AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH"`, `expertVerified: false`).
> - **Canonical JSON:** [`wave24-archives-and-reconciliation.v1.json`](wave24-archives-and-reconciliation.v1.json) (`packageSha256 = 08e45950d425c7720d6466f3db840ff9da2ed8c2ca3ad23033c372e3cc84d429`).

---

## 1. E01 — Edition Access Triage (`13` Independent + `8` Derivative Entries from `#988`)

Consumes [`wave23-editions-and-paleography.v1.json`](../archives-wave23-editions-and-paleography/wave23-editions-and-paleography.v1.json) (`#988`) without double-counting derivative copies. Strictly separates catalog discovery (`21/21` `CATALOG_DISCOVERED`) from text acquisition:
- **`TEXT_ACQUIRED_PUBLIC_PLATES` (`2`, representing `1` physical witness):** `WIT-IND-NAJ-Z060-0001` (`NAJ 子060-0001`, 266 frames, 54 Vols. 4–7 plates inspected across `#987`/`#993`, **missing *Juan 4* folios 1–3**) and its derivative mirror `WIT-DER-IA-20260506-1217` (counts as `0` independent witnesses).
- **`TEXT_ACQUIRED_PUBLIC_WIKITEXT` (`3`):** `WIT-IND-DAOZANG-DZ1485` (`1607`, exhausted across `44` compatibility records in `#978`/`#993`), `WIT-DER-WS-QUANSHU-WS0-WS3` (`GATE-RIGHTS-WIKISOURCE-02`), and `WIT-DER-IZTRO-DERIVED-J2-J3` (`GATE-RIGHTS-IZTRO-01`).
- **`PARTIAL_PREVIEW_ONLY_7_PLATES` (`1`):** `WIT-IND-JIELAN-1581-CLAIM` (`7` NCC preview plates inspected; 462-pp. 2016 facsimile `ISBN 9789888317127` unacquired; modern 心一堂 punctuation & `shixingji.club`/`qiankunyoushu.com` quarantined).
- **`TEXT_ACQUIRED_RESTRICTED_LOCAL_WORKING_ONLY` (`1`):** `WIT-DER-MODERN-VN-TREATISES` (bounded by `OD-SRC-TB-01` & [`sources.json`](../../../knowledge/sources.json)).
- **`ACCESS_BLOCKED` (`14` total: `10` unacquired independent witnesses + `4` derivative/library prints):** Led in blocker-resolution power by `WIT-IND-NLK-1129884` (Qing 6-*juan* 4-*ce* *Toàn Tập*, NLK terminal-only), `WIT-IND-TB-VII-3-157` (Toyo Bunko `106001887` MS, `特別複写許可申請書` required), `WIT-IND-NLK-1143448` (71-leaf MS, NLK donor room), `WIT-IND-XUBAILU-QUANJI-LIANYUAN-WENCHENG`, `WIT-IND-TANGQIAN-6JUAN-CHEN2021-ROW4`, and `WIT-IND-MINGJINGGE-1870-6JUAN`.

---

## 2. E02–E04 — Independent Editions Probing & Missing *Juan 4* Folios `1–3` Hunt

Zero plates from `#987` (`19` + 5 companion = `24` leaves) or `#993` (`35` plates) were rescanned (`54` total disjoint plates preserved). Zero paywalls or CAPTCHAs were bypassed. Live read-only checks on `2026-11-27` established:
1. **Chinese Wikisource API (`HTTP 200`):** Confirmed `紫微斗數全書/卷四`, `紫微斗數全集`, `紫微斗數捷覽`, and `十八飛星策天紫微斗數全集` remain **`missing`** (`0` pages). Confirmed `紫微斗數全書/卷一` remains drifted at `revid=13706661` (`2026-11-27T08:57:56Z`, `sha1=82bc45a4f97760738d6e6cee78fb8ed3ea83a1e3`, `parentid=7913704`).
2. **Archive.org API (`HTTP 200`):** Clean title-scoped book query returned `4` Vietnamese items (`bwb_Y0-CHB-767` *Tử Vi Hàm Số*, `bwb_S0-EGG-090` *Tử Vi Nghiệm Lý Toàn Thư*, plus user uploads `TVnghiemlyLyMenhHoc-dv`, `TViNghihmLToanThu-dv`) and `0` new Ming/Qing *Quanshu*/*Quanji*/*Jielan* scans. Metadata inspection of `ia:ziweidoushujiang0003lubi` proved `ISBN 9787309094718` (2013 Fudan University Press, `access_restricted_item=true`) is Lục Bân Triệu's *《紫微斗數講義：星曜性質》* (annotated by Vương Đình Chi), refining `#979`.
3. **OpenLibrary Editions API (`HTTP 200`, `7/7`):** Verified catalog metadata for `OL58348980M`, `OL58348981M` (Lục Bân Triệu Vol. 1–2, 1987 `時報文化`), `OL61732989M` (*Tân Biên* 1981 Đại Nam), `OL59448046M` (*Hàm Số*), `OL61656821M` (*Tổng Hợp*), `OL13885769M` (*Nghiệm Lý Toàn Thư* 1985), and `OL4091985M` (*Tử Vi Áo Bí* 1979).
4. **NAJ & Toyo Bunko (`HTTP 200`):** Confirmed NAJ `1078787` and Toyo Bunko `106001887` (`VII-3-157`, `hasImage=false`) live.
5. **Blocked Endpoints (`ACCESS_BLOCKED`):** `api.lib.harvard.edu` (`HTTP 403`), `www.loc.gov` (`HTTP 403` Cloudflare), `catalog.hathitrust.org` (`HTTP 403` Cloudflare), `ctext.org` (`HTTP 200` JS/Turnstile bot shell), `www.nl.go.kr` OpenAPI (timeout), `kanji.zinbun.kyoto-u.ac.jp` (fetch failed), and `www.googleapis.com/books/v1/volumes` (`HTTP 429`).
6. **Missing *Juan 4* Folios `1–3` (`十二宮廟旺落陷圖` & `〇一命宮`):** **`ACCESS_BLOCKED_UNRECOVERED`** (`0` independent pre-1904 witness folios acquired). Repo holdings of Ming *Juan 3* `v1_f0088L–89R` / [`w1_juan3_K.txt`](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt) and Qing `WS2`/`derived-juan2.txt:545–552` are explicitly NOT substitutes for missing *Juan 4* folios `1–3`.

---

## 3. E05 — Paleographic Escalation (`10` `PALEO-W23` Dossiers + `13` `#993` Variants)

All `10` `PALEO-W23-01..10` dossiers from `#988` and `13` findings (`COD-03`, `VAR-J4-01..07`, `VAR-J5-01..05`) from [`wave23-ming-quanshu-and-source-expansion.v1.json`](../sources-wave23-ming-quanshu-expansion/wave23-ming-quanshu-and-source-expansion.v1.json) (`#993`) remain **`expertVerified: false`**, **`sourceAuthentication: "UNRESOLVED"`**, and **`rights: "UNRESOLVED"`**:
- **Khôi Việt (`OD-SUP-KV-01` Pt 4):** `PALEO-W23-02` (`n187 R c7` `痼疾烟霞` vs `J3:495` `痼疾尤多`; `n142 L c1` `魁鉞` vs `J2:685` `羊鈴`; `n134` `天馬` `得妻才`), `PALEO-W23-09` (`n157 R c3` eye-skip `魁鈴` vs `n138`/`n142`/`J2:845` `魁鉞`), and `#993` `VAR-J4-07` (`n154 R c2` `魁鉞` under Pt 2 bar).
- **Hỏa / Linh (`FORBIDDEN_BRIGHTNESS_5` / `OD-SUPBR-EXT-01`):** `PALEO-W23-01` (`n186 L c5` `火星` omits `卯未亥`, `n187 R c1` `鈴星` vs Qing `WQC/WS3` `6/12` branch clash & `5` reversals, `J2:480/485` zero palace table) and `#993` `VAR-J5-04` (`n185 L c7-8` `羊鈴` for `擎羊`).
- **Female Polarity (`GATE-EDITION-VARIANT-04` / `HW-07`):** `PALEO-W23-04` (`n160 R c1-6` `為吉 / 不佳 / 七宮為陷` vs `J3:99` `為兇 / 則佳 / 七殺為陷` across `6` R1C cells: `dao_hoa` ×4, `thien_hinh` ×2).
- **`HW-02` / `HW-06` & *Juan 4/5* Restorations:** `PALEO-W23-03` (`n153 L c6-7` solo `文曲`, `n134 L c13-14` separate `天馬`), plus `#993` `VAR-J4-01..06` (`J2:559` modern interpolation, `J2:572 羊玲` -> `羊陀`, `J2:609 成至` -> `側室`, `J2:840` polarity flip).
- **Compound Star Names & Lacuna:** `PALEO-W23-05` (`耗忌`/`忌耗` vs `J2:654 家忌`), `PALEO-W23-06` (`武殺` vs `J2:623 破殺`), `PALEO-W23-07` (`逆回` vs `遞回` at `冊1 v1_f0077 R c5`, preserving `Q-734-01` `天空 = dia_khong` under both), `PALEO-W23-08` (`羅陀` Ming block transposition), and `PALEO-W23-10` (missing *Juan 4* folios `1–3` at `n130 L`).

---

## 4. E06 — Trung Châu Lineage Attribution (Lục Bân Triệu & Vương Đình Chi)

Targets specific unresolved rules in [`wave22-trungchau-namphai-formations.v1.json`](../schools-wave22-trungchau-namphai-formations/wave22-trungchau-namphai-formations.v1.json) (`#979`) and [`wave23-advanced-anti3-handoffs.v1.json`](../advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json) (`#989`) using legally accessible catalog/TOC citations only (`0` copyrighted modern prose reproduced):
- **Bibliographic Disambiguation Fix:** `ia:ziweidoushujiang0003lubi` confirms `ISBN 9787309094718` (*《紫微斗數講義：星曜性質》*, Fudan 2013, 271 pp.) is Lục Bân Triệu's text with Vương Đình Chi's *Bổ Chú* (matching 1987 `時報文化` Vol. 1 `ISBN 9571300292` / `OL58348980M` & Vol. 2 `ISBN 9571300306` / `OL58348981M`), whereas `ISBN 9787309096651` (*《安星法及推斷實例》*, Fudan 2013, 143 pp.) is Vương Đình Chi's own manual alongside *《初級講義》* (4 parts) and *《深造講義》* (*上篇：星曜論* / *下篇：宮垣論*).
- **Targeted Unresolved Rule Mapping:**
  - `LV22-03 / LV22-04 / LV22-05 / WKL22-09` (`Canh/Nhâm/Mậu/Quý` Tứ Hóa): mapped to Lục *Giảng Nghĩa* Vol. 1 (`如何排命盤`) + Vương *補註* & *Thâm Tạo* 上篇 `〈化曜〉` (`庚陽武府同` / `壬梁紫府武` vs `Tả/Hữu` rejection & `DR-T20` print split).
  - `LV22-11` (`ESC-A1-02` Hỏa/Linh) & `WKL22-06`: mapped to Vương *初級講義* 第2篇 Ch.1 `〈安星法〉` & *安星法及推斷實例* Part 1 `〈安星口訣及掌訣〉` (`ISBN 9787309096651`).
  - `WKL22-01..05` & `D01` (`WM22-01..12`): mapped to Vương *深造講義* 上篇 (`〈十四正曜〉`, `〈六十星系〉`, `〈輔佐煞曜總論〉`) & 下篇 (`〈宮垣論〉`).
  - `WKL22-07 / WKL22-08 / LV22-15` (`借星安宮`, 3-plate `Thiên/Địa/Nhân`, `36 流曜` `LN-4`): mapped to Lục Vol. 1 (`〈天地人三個盤圖〉`), Vương *初級講義* 第2篇 Ch.3, and *深造講義* 上篇 (`〈流曜總論〉`).

---

## 5. E07–E08 — Bắc Phái & Khâm Thiên Lineage (3-Category Epistemic Separation)

Strictly separates `(a) HISTORICAL_ANTECEDENT`, `(b) DOCUMENTED_DOCTRINE`, and `(c) ENGINEERING_INFERENCE` across all five mechanics (`Cung Can Tứ Hóa`, `Tự Hóa Ly Tâm/Hướng Tâm`, `Song Kỵ / Kỵ Chuyển Kỵ`, `Lai Nhân Cung`, `Nhất Lục Cộng Tông / Khí Số Vị`), attributing modern Taiwanese works by catalog metadata only (`0` verbatim copyrighted prose):
- **Lương Nhược Du (瑞成書局 / 育林):** `ISBN 9789577856166` (*十二宮六七二象*, 2007), `9789577857644` (*生命解碼（周師手法）*), `9789577858214` (*說命*, 2016), `9789577858597` (*專論四化*, 2021), `9789577856791` (*道藏飛秘的邏輯與功法*, 2024).
- **Thái Minh Hồng (紫雲慈航 / 育林):** `ISBN 9786668774262` (*華山欽天四化紫微斗數飛星秘儀*, 2015), plus Từ Tăng Sinh (2010).
- **Mandatory Preservation:** `bac-phai-kham-thien-attested-partial` remains strictly **`21/40` attested, `19/40` `UNRESOLVED_OR_GATED`**. Absence from checked Ming corpora (`NAJ W1`, `1607 DZ1485`, `WS1–WS3`) establishes `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` in checked witnesses, which is **NOT** proof of doctrinal invalidity and **NOT** a complete historical negative.

---

## 6. E09–E10 — Selective Gate Extensions & Selective Closure Audit

- **Selective Gate Extensions (only where E01–E08 changed evidence):**
  - `GATE-RIGHTS-WIKISOURCE-02` (`evidenceChangedInWave24: true`): persists with `revid=13706661` live drift on `卷一` and missing `卷四`; still `NEEDS_RIGHTS_CLEARANCE`.
  - `GATE-PLATE-NAJ-03` (`evidenceChangedInWave24: true`): consolidates all `10` `PALEO-W23-01..10` dossiers + `13` `#993` variants onto NAJ-IIIF (`0` human sign-offs).
  - `GATE-HIST-AUTH-04` (`evidenceChangedInWave24: true`): adds `7` verified OpenLibrary cards, `ia:ziweidoushujiang0003lubi` correction, and fresh `2026-11-27` `HTTP 403`/timeout/Turnstile receipts.
  - `TRUNG_CHAU_AND_BAC_PHAI_CLASS_D_RIGHTS` (`NEW_WAVE24_EXTENSION`): records Class D copyright & unacquired status for Lục, Vương, Lương, and Thái Minh Hồng ISBNs.
  - Unchanged gates (`GATE-RIGHTS-IZTRO-01`, `OD-SRC-TB-01`, `OD-SUP-KV-01`): baseline pins preserved untouched.
- **Selective Closure (`E10`):** Respects all barred/quarantined/unreachable sets (`171` Tân Biên, `12` KV Pt 2, `1` KV Pt 4, `8` quarantined, `22` unreachable). Does **not** rerun `#993`'s `400 + 34` scan; reopens **`0/34`** `SOURCE_LOCATOR_ONLY` and **`0/400`** `NO_SOURCE` cells (`335` historical / `334` active eligible, `claimedReleasedDelta: 0`).
