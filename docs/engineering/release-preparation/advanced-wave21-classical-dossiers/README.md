# Anti 2 Wave 21 (Workstream F) — Advanced Interpretation Classical Evidence Dossiers

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - Zero Anti 1 (`backend/src/**`), Anti 3 (`backend/private/**`), `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or canonical release artifacts are modified by this package.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave21-advanced-classical-dossiers.v1.json`](wave21-advanced-classical-dossiers.v1.json) | Workstream F (`14` topics `WF21-01..WF21-14`, `42` pinned Wikisource spans across `紫微斗數全書/卷一..卷三` & `紫微斗數` 萬曆續道藏本, `24` live `ENGINE_CAST` `COMPUTED` witnesses, `15` live `validateTreeV3Ext`-validated AST trees, `0/12` & `0/518,400` & `120`-state mathematical invariants) | `243763a3d332e14ae780a2dbc98d439b212f0cb63c0432d515457fd3b2e5d8bd` |
| [`README.md`](README.md) | Human-readable 14-topic summary, provenance matrix, and 5-point Anti 1 & Anti 3 handoff | Pins `243763a3d332...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, `14/14` `proofReceiptSha256`, `42` primary passage spans, `15` live `validateTreeV3Ext` AST trees, `24` live `ENGINE_CAST` `COMPUTED` witnesses, and mathematical proofs | Deterministic check |
| [`anti2Wave21AdvancedDossiers.test.mjs`](../../../../backend/test/anti2Wave21AdvancedDossiers.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Primary Wikisource Editions Pinned (Non-Duplicating Wave 15 / Wave 16)

Builds without duplicating spans already captured in [`advanced-wave15-formations-and-tuhoa`](../advanced-wave15-formations-and-tuhoa/README.md) or [`advanced-wave16-rights-and-formations`](../advanced-wave16-rights-and-formations/README.md):

- **`紫微斗數全書/卷一`** (`pageid=342316`, `revid=13706661`, `sha1=82bc45a4f97760738d6e6cee78fb8ed3ea83a1e3`)
- **`紫微斗數全書/卷二`** (`pageid=342317`, `revid=1963110`, `sha1=0e567caa9f0f1235b9b06a172d9b8b23a8b5b400`)
- **`紫微斗數全書/卷三`** (`pageid=342318`, `revid=2268626`, `sha1=c66d7a54e31beb557e106c27f4a3d5d93cd7371f`)
- **`紫微斗數` (萬曆續道藏本)** (`pageid=254072`, `revid=11135824`, `sha1=39f9407b166d40e8235ae471f4c362dfbe022d5f`)

---

## 3. Summary of the 14 Workstream F Dossiers (`WF21-01..WF21-14`)

| Topic ID | Topic | Primary-Text Status | Outcome (`CANONICAL_7`) | Key Finding / Witness Summary |
| :--- | :--- | :--- | :--- | :--- |
| `WF21-01` | Trung Châu Thành–Phá–Biến (`成格/破格/變格`) | `CLASSICAL_PRIMARY_ATTESTED_WITH_MODERN_TAXONOMY_SPLIT` | `NEEDS_DOMAIN_DECISION` | *Toàn Thư* `卷一`/`卷三` & Daozang attest conditional formation breaking (`巨機居卯` `甲` vs `乙`) and `反為奇` reversals; Trung Châu 6-state taxonomy is post-Ming systematization (`2` witnesses). |
| `WF21-02` | Formation Coexistence (`多格並存`) | `CLASSICAL_PRIMARY_ATTESTED` | `NEEDS_DOMAIN_DECISION` | `增補太微賦 L193` & `論格星數高下` establish non-exclusive multi-label coexistence without scoring or polarity netting (`2` witnesses). |
| `WF21-03` | Formation-Breaking Conditions (`破格 / 三夾`) | `CLASSICAL_PRIMARY_ATTESTED` | `NEEDS_DOMAIN_DECISION` | `卷一` & `卷三` (`三夾命凶`, `羊陀夾忌`, `火鈴夾命`, `劫空夾命`); proves `羊陀夾` always implies natal `Lộc Tồn` inside the flanked palace (`2` witnesses). |
| `WF21-04` | Source-Supported Restoration (`救應 / 制煞為用`) | `CLASSICAL_PRIMARY_ATTESTED` | `NEEDS_DOMAIN_DECISION` | Zero-invented-restoration policy (`紫微/天府/天梁`); proves `0/12` `Thiên Tướng`↔`Thất Sát` mutual TPTC exclusion (while `12/12` co-occurring in `Thiên Phủ`/`Phá Quân` TPTC) and `0/518,400` natal `Lộc Tồn + Kình/Đà` TPTC impossibility (`1` witness). |
| `WF21-05` | Vô Chính Diệu (`命無正曜` & `借星安宮`) | `CLASSICAL_PRIMARY_ATTESTED_WITH_SCHOOL_DIVERGENCE` | `NEEDS_DOMAIN_DECISION` | *Toàn Thư* reads `đối cung` + `Tài Quan` directly without copying stars into `Mệnh` (only `J2:602` / `卷二 L1375` `Tử Tức` `D5-S1`); universal `借星安宮` is Trung Châu/modern (`D5_NOT_ADOPTED`, `1` witness). |
| `WF21-06` | Mệnh–Thân Interactions (`身命同宮` / `身居六宮`) | `CLASSICAL_PRIMARY_ATTESTED` | `NEEDS_DOMAIN_DECISION` | Proves `Thân` occupies strictly `6` even-offset palaces (`Mệnh, Phúc, Quan, Di, Tài, Phối`) and flags `定富局 L814` `"身臨田宅"` as `0/518,400` anomaly (`6` witnesses). |
| `WF21-07` | Cung Can Phi Hóa (`宮干飛化`) | `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` | `BLOCKED_WITH_EVIDENCE` | *Toàn Thư* `卷二 L18–20` uses `Ngũ Hổ Độn` only for `Nạp Âm Cục` and `L76–84` restricts Tứ Hóa to `生年干`; `宮干飛化` is post-Ming Bắc Phái (`D-3` blocked, `1` witness). |
| `WF21-08` | Tự Hóa (`自化離心 / 對宮向心`) | `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` | `BLOCKED_WITH_EVIDENCE` | `0` occurrences in *Toàn Thư* & Daozang; post-Ming Bắc Phái geometry (`to === from` `LY_TAM` vs `to === opposite17(from)` `HUONG_TAM`) (`1` witness). |
| `WF21-09` | Song Lộc (`雙祿 / 明祿暗祿 / 祿逢沖破`) | `CLASSICAL_PRIMARY_ATTESTED` | `NEEDS_DOMAIN_DECISION` | *Toàn Thư* pairs `Lộc Tồn + Hóa Lộc` (`重逢`/`重返` variant, `明祿暗祿`, `祿逢沖破`) vs modern multi-plate `Trùng Điệp Hóa Lộc` (`2` witnesses). |
| `WF21-10` | Song Kỵ (`雙忌 / 疊忌 / 忌沖`) | `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` | `BLOCKED_WITH_EVIDENCE` | *Toàn Thư* has only `1` natal `Hóa Kỵ` (`Đà La 化氣曰忌` + `羊陀迭併` are antecedents); two-`Hóa Kỵ` overlap is post-Ming multi-plate (`D-3`/`D-7` blocked, `1` witness). |
| `WF21-11` | Natal ↔ Đại Vận (`原局` vs `大限`) | `CLASSICAL_PRIMARY_ATTESTED` | `NEEDS_DOMAIN_DECISION` | *Toàn Thư 卷三* reads natal stars inside the `Đại Hạn` palace + `Nam/Bắc Đẩu` 5-year split (NO `Đại Hạn Tứ Hóa`), proving `傷使夾限` occurs iff `Thiên Di` (`1` witness). |
| `WF21-12` | Đại Vận ↔ Lưu Niên (`大限` vs `太歲/流年`) | `CLASSICAL_PRIMARY_ATTESTED` | `NEEDS_DOMAIN_DECISION` | *Toàn Thư 卷三* layers `Đại Hạn + Tiểu Hạn + Thái Tuế + Lưu Lộc/Dương/Đà + Đẩu Quân` (contrasted with Daozang `12` annual spirits); zero `Lưu Tứ Hóa`, zero dated predictions (`1` witness). |
| `WF21-13` | Lai Nhân Cung (`來因宮`) | `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` | `BLOCKED_WITH_EVIDENCE` | `0` occurrences in *Toàn Thư* & Daozang; Bắc Phái Khâm Thiên `Ngũ Hổ Độn` bijection on `{Dần(3)..Hợi(12)}` excluding `Tí(1)/Sửu(2)` (`Tân`/`Nhâm` collision proof, `2` witnesses). |
| `WF21-14` | Nhất Lục Cộng Tông (`一六共宗 / 命疾同宗`) | `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` | `BLOCKED_WITH_EVIDENCE` | `0` occurrences in *Toàn Thư* & Daozang; originates in *Hà Đồ* (`天一生水，地六成之`), adapted onto CCW 12-palace ring (`Mệnh(1) ↔ Tật Ách(6)`) by Bắc Phái (`1` witness). |

---

## 4. Five-Point Anti 1 & Anti 3 Handoff

1. **Handoff Point 1 — Anti 3 (`backend/private/formationsV3Ext/**` & `trungChau60/**`):**
   Consume `WF21-01..06, 09` AST specs (all `15/15` trees across the package verified live against `validateTreeV3Ext`) with strict non-netting multi-label coexistence (`WF21-02`), zero-invented-restoration guards (`WF21-04`), and the `0/12` `Thiên Tướng`↔`Thất Sát` mutual TPTC exclusion / `0/518,400` `Lộc Tồn + Kình/Đà` / `0/518,400` `身臨田宅` mathematical constraints so impossible conjunctive clauses never emit false negatives silently.
2. **Handoff Point 2 — Anti 3 (`backend/private/phiTinh/**`):**
   Preserve explicit `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` provenance metadata on `WF21-07` (`Cung Can Phi Hóa`), `WF21-08` (`Tự Hóa Ly Tâm/Hướng Tâm`), `WF21-10` (`Song Kỵ`), `WF21-13` (`Lai Nhân Cung`), and `WF21-14` (`Nhất Lục Cộng Tông`). Keep all `Phi Tinh` / `Khâm Thiên` tables isolated behind `AI_NO_DECISION` and `BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED`.
3. **Handoff Point 3 — Anti 3 (`D-7` Temporal & Multi-Plate Overlay):**
   `WF21-11` and `WF21-12` bind verbatim *Toàn Thư 卷三* `Đại Hạn` / `Tiểu Hạn` / `Thái Tuế` / `Lưu Dương-Đà` rules and Wanli Daozang `18`-star contrasts into `b3.formations-ast/3-ext` `temporal_limit` specs while enforcing `D7_NOT_ADOPTED`, `LUNAR_YEAR_BOUNDARY_UNCERTAIN -> UNRESOLVED`, and `definiteFutureEventPredictionsAllowed: false`.
4. **Handoff Point 4 — Anti 1 (`backend/src/**` Awareness & Non-Mutation):**
   Zero `backend/src/**` files are altered. Retains full compatibility with `natalCast.js` (`castLocalChart`), `tuHoaMap.json` (`9701e02c...`), `D-3` natal-only lock (`MDC-D3/1#L-10`), `D-5` held state (`D5-B/v1-narrow`), `D-7` unadopted state, and the non-blocking `normalizeChart.js` `palace.canIndex` / `stemName` representation notice.
5. **Handoff Point 5 — Owner, Paleography & Rights Escalation Gates:**
   No topic in this package may move to `EVIDENCE_READY` or public release until external gates clear: (a) physical print collation for Wikisource `紫微斗數全書/卷一..卷三` and `紫微斗數` (`sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`), (b) Class D copyrighted book acquisition for Trung Châu & Bắc Phái Khâm Thiên (`WF21-01, 07, 08, 10, 13, 14`), and (c) formal Owner decisions on `D-3`, `D-5`, and `D-7`.

---

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/advanced-wave21-classical-dossiers/verify.mjs --check
node --test backend/test/anti2Wave21AdvancedDossiers.test.mjs
```
