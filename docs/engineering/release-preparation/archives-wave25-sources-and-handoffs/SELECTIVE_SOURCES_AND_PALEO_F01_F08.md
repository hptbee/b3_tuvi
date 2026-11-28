# Wave 25 Workstream F (`F01–F08`) — Selective Lawful Sources, *Juan 4* ff. 1–3, Human Paleography Packets, Wikisource Drift & Selective Closure

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`, 21 Locks):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false` | `universalPrecedence: null`
> - **Paleographic Honesty Guard:** `aiVisualReading !== humanPaleographerAuthentication` (`readingMethod: "AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH"`, `expertVerified: false`).
> - **Canonical JSON:** [`wave25-sources-and-handoffs.v1.json`](wave25-sources-and-handoffs.v1.json) (`packageSha256 = 972213195e623198631ead841c00944dd03e1190fbbe1e76541086e9a0bbba05`).

---

## 1. `F01–F02` — Selective Lawful Re-Probe of 14 Blocked Editions & Missing *Juan 4* Folios `1–3` (`2026-11-28`)

Consumes [`wave24-archives-and-reconciliation.v1.json`](../archives-wave24-editions-and-reconciliation/wave24-archives-and-reconciliation.v1.json) (`#1002`: `13` independent witnesses + `8` derivative reproductions, `14` `ACCESS_BLOCKED`) without rescanning any of the `54` already-inspected NAJ/IA plates (`#987`/`#993`) or rerunning `#993`'s exhausted `34 + 400` scan. Zero paywalls, logins, or CAPTCHAs were bypassed.

Live read-only API receipts on `2026-11-28` (`00:00Z–00:03Z`):
1. **Chinese Wikisource (`HTTP 200`):** `allpages` prefix `紫微斗數` returns `5` pages; `紫微斗數全書/卷四`, `紫微斗數全集`, `紫微斗數捷覽`, and `十八飛星策天紫微斗數全集` remain **`missing`**.
2. **Archive.org (`HTTP 200`):** Clean non-newspaper query returns `numFound=11` (identical to `#988`/`#1002`; `0` new Ming/Qing *Quanshu*/*Quanji*/*Jielan* scans). ISBN query returns `numFound=3`, verifying `ia:ziweidoushujiang0003lubi` (`ISBN 9787309094718`) and newly confirming `ia:xingfajituiduans0000wang` (`ISBN 9787309096651`), both `access_restricted_item=true`.
3. **OpenLibrary (`HTTP 200` / `HTTP 404`):** `7/7` baseline OLIDs live (`200`) plus `2` newly verified Fudan 2013 cards (`OL27892678M` for `9787309094718` and `OL28203807M` for `9787309096651`). Jielan (`9789888317127`) and Bắc Phái ISBNs returned `404`; search query returned `numFound=0`.
4. **Toyo Bunko (`HTTP 200`), NAJ (`HTTP 200`/`404`), NDL (`HTTP 200`), CiNii (`HTTP 307->202`):** Toyo Bunko `106001887` (`VII-3-157`) live with `hasImage=false`; NAJ `/img/4468520` & `/file/1078787.html` live (`200`) while legacy `/DAS/meta/listPhoto` & `/item/1078787` return `404`; NDL OpenSearch returns `64` modern `紫微斗數` hits and `0` hits for `紫微斗數全集` or `紫微斗數捷覽`.
5. **Access-Blocked Endpoints (`ACCESS_BLOCKED`):** `api.lib.harvard.edu` (`HTTP 403`), `www.loc.gov` (`HTTP 403` Cloudflare), `catalog.hathitrust.org` (`HTTP 403` Cloudflare), `ctext.org` (`HTTP 200` JS/Turnstile bot shell), `www.nl.go.kr` OpenAPI (`HTTP 200` XML `error_code 010` key required; onsite/donor-room only), `kanji.zinbun.kyoto-u.ac.jp` (`FETCH_ERROR`), `www.googleapis.com/books/v1/volumes` (`HTTP 429`), and `rbook.ncl.edu.tw` (`HTTP 200` meta-refresh JS UI shell).
6. **Missing *Juan 4* Folios `1–3` (`十二宮廟旺落陷圖` & `〇一命宮`):** **`ACCESS_BLOCKED_UNRECOVERED`** (`0/14` blocked editions unlocked). Repo Ming *Juan 3* (`v1_f0088L–89R`) and Qing `WS2`/`derived-juan2.txt:545–552` NEVER substitute for physically missing *Juan 4* folios `1–3`.

---

## 2. `F03` — Prioritized Human Paleographic Escalation Packets (`10` `PALEO-W23` + `13` `#993`)

All `10` `PALEO-W23-01..10` dossiers from [`wave23-editions-and-paleography.v1.json`](../archives-wave23-editions-and-paleography/wave23-editions-and-paleography.v1.json) and all `13` codicological/textual/brightness findings (`COD-03`, `VAR-J4-01..07`, `VAR-J5-01..05`) from [`wave23-ming-quanshu-and-source-expansion.v1.json`](../sources-wave23-ming-quanshu-expansion/wave23-ming-quanshu-and-source-expansion.v1.json) (`#993`) are packaged into `6` actionable human-sign-off packets under [`rights-and-auth-external-receipt-contracts.v1.json`](../advanced-wave16-rights-and-formations/rights-and-auth-external-receipt-contracts.v1.json) (`naj-paleographer-signoff-receipt.v1`, `expertVerified: false`):

| Priority | Packet ID | Covered Dossiers & `#993` Findings | Target NAJ Frames & Concrete Ambiguity |
| :--- | :--- | :--- | :--- |
| `1` (`P0`) | `PALEO-PKT-01_JUAN4_FF1_3_LACUNA` | `PALEO-W23-10` | `v1_f0004`, `v2_f0001–0002` (`n3, n130`): verify physical absence of *Juan 4* ff. `1–3` (`十二宮廟旺落陷圖`, `〇一命宮`). |
| `2` (`P1`) | `PALEO-PKT-02_HOA_LINH_BRIGHTNESS_AND_VAR_J5_04` | `PALEO-W23-01`, `VAR-J5-04` | `v2_f0058 L c5–6`, `v2_f0059 R c1`, `v2_f0057 L c7–8` (`n185` `羊鈴`), `v1_f0088–0089`: `6/12` branch clash + `5` reversals & clipped `戌/辰` (`FORBIDDEN_BRIGHTNESS_5`). |
| `3` (`P1`) | `PALEO-PKT-03_KHOI_VIET_PT4_AND_VAR_J4_07` | `PALEO-W23-02`, `PALEO-W23-09`, `VAR-J4-07` | `v2_f0059 R c7` (`痼疾烟霞`), `v2_f0014 L c1` (`魁鉞`), `v2_f0006 L c13–14`, `v2_f0029 R c3` (`魁鈴`), `v2_f0028 L c6–7` (`n156` `祿存` `中末自成家計`), `v2_f0026 R c2` (`n154`). |
| `4` (`P1`) | `PALEO-PKT-04_FEMALE_POLARITY_R1C_6_CELLS` | `PALEO-W23-04`, `VAR-J5-05` | `v2_f0032 R c1–6` (`n160` `為吉/不佳/七宮為陷` vs `J3:99`), `v2_f0063 L c1` (`n191` `福德/娼妓`). |
| `5` (`P2`) | `PALEO-PKT-05_HW02_HW06_RESTORATIONS_AND_J4_J5_VARIANTS` | `PALEO-W23-03`, `COD-03`, `VAR-J4-01..06`, `VAR-J5-01..03` | `v2_f0025 L c6–7` (`HW-02`), `v2_f0006 L c13–14` (`HW-06`), `n131/132/136/149/151/165/178/179/180/183`. |
| `6` (`P2`) | `PALEO-PKT-06_COMPOUND_STAR_NAMES` | `PALEO-W23-05..08` | `v2_f0011 L c10` (`耗忌`), `v2_f0018 R c7` (`忌耗`), `v2_f0009 L c1–2, c5` (`武殺`, `羅陀`), `v1_f0077 R c4–7` (`逆回` vs `遞回`, preserving `Q-734-01` `dia_khong`). |

---

## 3. `F04` — Live `zh.wikisource.org` Revision Drift Comparison

- **Pinned Baseline (Untouched):** `紫微斗數全書/卷一` (`pageid=342316`) `revid=7913704` (`2026-08-07T05:47:26Z`, `size=67698`, `apiSha1=b13e1db340af484c5d740ddd6f47d9dc0cdae206`, `lfSha256=9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a`), pinned in [`ws1-7913704.txt`](../../../knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt) and [`WS1_ROW_VERIFICATION.json`](../../../knowledge/research/source-reproducibility-v2/wikisource-revisions/WS1_ROW_VERIFICATION.json).
- **Live Revision (`2026-11-28T00:00:12Z`):** `revid=13706661` (`parentid=7913704`, `2026-11-27T08:57:56Z`, `size=67701`, `apiSha1=82bc45a4f97760738d6e6cee78fb8ed3ea83a1e3`, `lfSha256=619818cc77128ed58e44e4a73d638cdaea59be6b5aa1b0a6ab7fc8192f50520e`). Zero further edits occurred since `2026-11-27T08:57:56Z`.
- **Exact Line-284 Diff (`問天同星所主若何？`):** `7913704` reads `巳亥得地。不宜六庚生人居酉地` vs `13706661` reading `巳亥得地，不宜六庚生人。居酉地` (`+3` bytes, punctuation shift only; `0` impact on the `18` verified WS1 rows; Wiki derivative strictly isolated from Ming NAJ W1).

---

## 4. `F05–F06` — Trung Châu & Bắc Phái / Khâm Thiên Lawful Evidence

- **Trung Châu (`0` Copyrighted Prose):** Live `2026-11-28` Archive.org + OpenLibrary catalog verification confirms BOTH Fudan 2013 Class D volumes (`access_restricted_item=true`):
  - `ia:ziweidoushujiang0003lubi` / `OL27892678M`: `ISBN 9787309094718` (`Lu Binzhao zhu, Wang Tingzhi zhu shi`, `8, 4, 1, 258 pp.`).
  - `ia:xingfajituiduans0000wang` / `OL28203807M` (**NEW in Wave 25**): `ISBN 9787309096651` (*《安星法及推斷實例》*, `Wang Tingzhi zhu`, `143 pp.`, `OCLC 852380871/914307934`).
  - `OL58348980M` & `OL58348981M`: 1987 `時報文化` Vol. 1–2 (`HTTP 200`).
- **Bắc Phái / Khâm Thiên (`21/40` Attested, `19/40` `UNRESOLVED_OR_GATED`):** All `19` unresolved `(stem, tuHoaSlot)` pairs in `bac-phai-kham-thien-attested-partial` are enumerated explicitly (`Giáp: Khoa`, `Ất: Khoa`, `Bính: Lộc/Quyền`, `Đinh: Quyền/Khoa/Kỵ`, `Mậu: Lộc/Kỵ`, `Kỷ: Lộc/Khoa`, `Canh: Quyền/Khoa/Kỵ`, `Tân: Lộc`, `Nhâm: Lộc/Quyền/Kỵ`, `Quý: Quyền`). Absence from checked Ming corpora (`NAJ W1`, `1607 DZ1485`, `WS1–WS3`) marks `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` in checked witnesses — NOT doctrinal invalidity — while Lương Nhược Du / Thái Minh Hồng ISBNs returned `0` OpenLibrary/IA items (`HTTP 404`) and remain unacquired Class D copyrighted books alongside `ACCESS_BLOCKED` Ming/Qing MSS (`NLK 1129884`, `Toyo Bunko VII-3-157`).

---

## 5. `F07–F08` — Selective Re-Open (`335/334` Preserved) & Delta-Only Gate Extensions

- **Selective Re-Open:** `0` new compatible primary passages acquired; `#993` `400 + 34` scan NOT rerun; **`0/34`** `SOURCE_LOCATOR_ONLY` and **`0/400`** `NO_SOURCE` cells reopened. Preserves `948` total (`335` historical cumulative / `334` active eligible, `0` reintroduction of `339`, `171` Tân Biên [`OD-SRC-TB-01`](../../../planning/adoption/OD-SRC-TB-01.decision.md), `12` KV Pt 2 + `1` KV Pt 4 [`OD-SUP-KV-01`](../../../planning/adoption/OD-SUP-KV-01.decision.md), `8` quarantined, `22` unreachable, `claimedReleasedDelta: 0`).
- **Selective Rights/Provenance Extensions (Delta-Only):** Extended ONLY `GATE-HIST-AUTH-04`, `TRUNG_CHAU_AND_BAC_PHAI_CLASS_D_RIGHTS`, `GATE-RIGHTS-WIKISOURCE-02`, and `GATE-PLATE-NAJ-03` with new `2026-11-28` receipts/packets; preserved `GATE-RIGHTS-IZTRO-01`, `OD-SRC-TB-01`, and `OD-SUP-KV-01` untouched without repeating unchanged dossiers. Never self-certifies clearance (`rights: "UNRESOLVED"`, `sourceAuthentication: "UNRESOLVED"`).
