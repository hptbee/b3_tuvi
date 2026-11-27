# Anti 2 Wave 23 Cohort C1 (Workstreams C01–C03) — Ming Quanshu Vols. 4–7 Visual Expansion & Locator/NO_SOURCE Audit

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - **Critical Honesty Guard:** Every plate transcription in this package is `AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH` based on direct visual inspection of downloaded Archive.org JPEG plate images (never DjVu/Tesseract OCR). `ia:20260506_20260506_1217` is a derivative re-upload of `NAJ 子060-0001` (`iaLeaf = 128 + najV2Frame`), never an independent exemplar. Zero fabricated or stretched cells.
> - Zero Anti 1 (`backend/src/**`), Anti 3 (`backend/private/**`), `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or historical pinned artifacts are modified by this package.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave23-ming-quanshu-and-source-expansion.v1.json`](wave23-ming-quanshu-and-source-expansion.v1.json) | Workstreams C01 (`35` newly visually inspected Vols. 4–7 plates + `13` codicological/variant findings), C02 (`34` `SOURCE_LOCATOR_ONLY` audit -> `0` upgrades), C03 (`400` `NO_SOURCE` across `52` stars audit -> `0` new cells) | `f2412450f1ebd90094128652b98bdb33b75c9cc1ce6329e7a613ae697f2de74c` |
| [`README.md`](README.md) | Human-readable synthesis and 5-point Anti 1 & Anti 3 handoff | Pins `f2412450f1eb...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, `proofReceiptSha256`, governance locks, Wave 22 plate disjointness, J2/J3 comparator hashes, dynamic 34/400 set audit, and live `castLocalChart` reachability spot-check | Deterministic check |
| [`anti2Wave23MingQuanshuExpansion.test.mjs`](../../../../backend/test/anti2Wave23MingQuanshuExpansion.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Workstream C01 — Ming Quanshu Vols. 4–7 Visual Expansion (`35` New Plates, `0` Overlap with Wave 22)

Direct visual inspection of **`35` brand-new uninspected JPEG plates** from `ia:20260506_20260506_1217` (`NAJ 子060-0001`, `「国立公文書館所蔵」`, `https://www.digital.archives.go.jp/file/1078787`), strictly disjoint from all `24` Wave 22 inspected/companion leaves (`n130, n134, n137, n138, n139, n140, n142, n145, n146, n147, n148, n153, n157, n160, n162, n177, n186, n187, n188, n190, n192, n243, n249, n264`):

- **`卷之四` (`15` plates):** `n131, n132, n133, n135, n136, n141, n143, n144, n149, n150, n151, n152, n154, n155, n156` (spanning `〇二兄弟`, `〇三妻妾`, `〇四子女`, `〇六疾厄`, `〇七遷移`, `〇八奴僕` opening, `〇九官祿` + `定公卿/定兩官府/定文官/定武官/定曹吏`, `〇十田宅`, `〇十一福德`, `〇十二父母`).
- **`卷之五` (`16` plates):** `n158, n159, n163, n164, n165, n166, n178, n179, n180, n181, n182, n183, n184, n185, n189, n191` (spanning `譚星要論`–`男女命同異`, `二限太歲`–`陰騭延壽`, `羊陀迭併/七殺重逢/大小二限過十二宮`, `立命行限宮歌/太歲小限`, `諸星同位垣` for `太陰` through `羊鈴[擎羊]`, `科權祿/劫空/傷使/命宮`, and `卷之五` closing palace-summary epilogue).
- **`卷之七` (`4` plates):** `n250, n254, n258, n262` (`批貴命`, `批貧賤/雜命`, and `〇批女命` opening).

### Key New Codicological & Textual Variant Findings (`COD-03`, `VAR-J4-01..07`, `VAR-J5-01..05`)

1. **`COD-03` (`n178 R` & `n179 R`):** Both openings photograph the exact same `卷之五 二十二r` (`日卯月亥…陰陽左右家為佳`), while `n178 L` carries `太陰` (`二十一v`) and `n179 L` carries `日月羊陀…文昌` (`二十二v`).
2. **`VAR-J4-01` (`n131 R c4` vs `J2:559`):** Ming `〇二兄弟` `廉貞` cleanly ends at `見羊陀火鈴空劫有尅且不和`, proving `J2:559` `"兄弟感情融洽，但兄弟不多。"` is a modern interpolation.
3. **`VAR-J4-02..07` (`卷之四` vs `derived-juan2.txt`):**
   - `n131 R c8` `太陰` carves `天同同五人` (vs `J2:561 科權同四五人`); `n132 R c7` carves `羊陀` (resolving `J2:572 羊玲`); `n136 R c2` carves `側室` (resolving `J2:609 成至`);
   - `n149 L c5` carves `金魚玉帶` (vs `J2:122 金章玉帶`), while `n149 R c6` `定兩官府` matches `qs_j2:L1553`;
   - `n151 L` carves `耗忌` on `破軍` and already omits `右弼` in `〇十田宅` (`左輔` -> `祿存`, shared with `J2:782–783`);
   - `n154 R c2` confirms `魁鉞` in `〇十一福德` (bound under `OD-SUP-KV-01` Pt 2 bar);
   - `n156 L c6-c7` `祿存` carves `中末自成家計` (vs `J2:840 中不自成家計` polarity flip).
4. **`VAR-J5-01..05` (`卷之五` vs `derived-juan3.txt`):**
   - `n165 R c6` carves **`主災晦水厄之險`** (water calamity) vs `J3:166 災晦疾厄之險`;
   - `n180 R c1` `文曲` has a distinct 3-tier brightness table `(廟) 子辰巳丑酉 / (旺) 亥卯未 / (陷) 午戌` (whereas `J3:355` erroneously duplicates `文昌`);
   - `n183 L c1` `巨門` prints `(平) 未辰巳` with no `陷` row (vs `J3:423 陷辰戌`);
   - `n185 L c7-8` carves block typo **`羊鈴`** for `擎羊` with a full 12-branch 3-tier table `(廟) 辰戌丑未 / (旺) 子申酉亥 / (陷) 寅卯巳午` (whereas `J3:467` collapses `旺` and shifts `子` to `陷`);
   - `n191 L c1` (folio `三十五r`) cleanly preserves `七殺單居福德女人娼妓無疑` (vs `J3:457 幅德…切忌賤無疑`).

---

## 3. Workstreams C02 & C03 — Honest Audit of `34` `SOURCE_LOCATOR_ONLY` & `400` `NO_SOURCE` Cells

Cross-checking all `34` `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` and `400` `NO_SOURCE` (`52` stars) cells from [`wave22-corrected-948-accounting-and-school44.v1.json`](../supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json) against:
1. All `35` newly inspected Ming `卷之四`, `卷之五`, `卷之七` plates (`n131`–`n262`);
2. Full Chinese Wikisource `紫微斗數全書` Vols. 1–3 (`qs_j1`, `qs_j2`, `qs_j3`) and `萬曆續道藏 《紫微斗數》` (`1607`, `wanli_1607`);
3. Bibliographic/anti-bot boundaries (`ctext.org` Cloudflare Turnstile gate respected without scraping; Yu Yue's Qing *Youyilu* `紫微斗數篇` lacks 12-palace star-interpretation prose).

**Audit Result (Zero Fabrication / Honest Exhaustion):**
- **`34` `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` -> `0` upgrades (`34/34` exhausted)**
- **`400` `NO_SOURCE` (`52` stars) -> `0` new cells (`400/400` exhausted)**
- Non-overlapping accounting preserved identically to Wave 22: `335` historical cumulative distinct research scope, `334` active eligible scope, `34` locator-only, `400` no-source, `8` quarantined, `22` mathematically unreachable, `171` barred Tân Biên (`OD-SRC-TB-01`), `12` barred Khôi/Việt Pt 2, `1` barred Pt 4 (`thien_khoi:tat_ach`). Zero overlap with `W19/W20/W21` or barred/quarantined/unreachable cells.

---

## 4. Five-Point Anti 1 & Anti 3 Handoff

1. **Handoff Point 1 — Source & Target:** Anti 2 Wave 23 Cohort C1 (`anti2/wave23-ming-quanshu-and-source-expansion`) -> Anti 1 Release Commander & Anti 3 Private Research Pipeline.
2. **Handoff Point 2 — Scope & Stage:** Strictly read-only additive research dossier (`wave23-ming-quanshu-and-source-expansion.v1.json`, `README.md`, `verify.mjs`, `anti2Wave23MingQuanshuExpansion.test.mjs`), `status: "INERT"`, `publication: "WITHHELD"`, `claimedReleasedDelta: 0`, zero mutations to `backend/src/**`, `backend/private/**`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or Wave 19–22 artifacts.
3. **Handoff Point 3 — Paleographic Escalation (`C01`):** Route the `35` newly inspected `NAJ 子060-0001` (`iaLeaf = 128 + najV2Frame`) Vols. 4–7 plates and `13` newly documented findings (`COD-03`, `VAR-J4-01..07`, `VAR-J5-01..05` — notably `J2:559` modern interpolation, `J2:840` polarity flip, `n165 R 水厄之險`, `n180 R 文曲` 3-tier brightness, and `n185 L 羊鈴/擎羊` 3-tier brightness) for human paleographic verification (`GATE-PLATE-NAJ-03`) with mandatory `「国立公文書館所蔵」` credit.
4. **Handoff Point 4 — Exhaustion & Remaining Gates (`C02`–`C03`):** Treat all `34` `SOURCE_LOCATOR_ONLY` and `400` `NO_SOURCE` cells as honestly exhausted across `NAJ 子060-0001` Vols. 4–7, `Quanshu` Vols. 1–3, and `Wanli 1607`. Any future expansion requires acquiring physical/facsimile leaves of unacquired 6-*juan* `紫微斗數全集` (`羊城明經閣` / Toyo Bunko `VII-3-157`) or 1581 `紫微斗數捷覽` alongside legal/rights clearance (`GATE-RIGHTS-WIKISOURCE-02`, `GATE-RIGHTS-IZTRO-01`, `OD-SRC-TB-01`, `OD-SUP-KV-01`).
5. **Handoff Point 5 — Verification:** Run `verify.mjs --check` and `node --test backend/test/anti2Wave23MingQuanshuExpansion.test.mjs` as the deterministic acceptance gate.

---

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/sources-wave23-ming-quanshu-expansion/verify.mjs --check
node --test backend/test/anti2Wave23MingQuanshuExpansion.test.mjs
```
