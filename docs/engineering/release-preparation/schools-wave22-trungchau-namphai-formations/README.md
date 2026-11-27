# Anti 2 Wave 22 (Cohort M3A — Workstreams F, K, L, M) — Trung Châu, Vietnamese Nam Phái & Thành–Phá–Biến Formations

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - **`OD-SRC-TB-01` Enforced:** Zero new *Tân Biên* text added (`tanBienNewVerbatimQuotesCount: 0`); only bibliographic identifiers, locators/hashes, and independent structural summaries appear.
> - Zero `backend/src/**`, `backend/private/**`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or canonical release artifacts are modified by this package.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave22-trungchau-namphai-formations.v1.json`](wave22-trungchau-namphai-formations.v1.json) | Cohort M3A (`9` Trung Châu semantic specs `WKL22-01..09`, `16`-axis Lục vs Vương comparison matrix `LV22-01..16`, `7` cataloged VN Nam Phái work records `VN22-SRC-01..07`, `9` VN Nam Phái methodological pillars `VN22-METH-01..09`, `12` Workstream M AST formation specs `WM22-01..12` with `36` `validateTreeV3Ext`-verified AST trees & `25` live `ENGINE_CAST` `COMPUTED` witnesses) | `bcfc8b60ecbd5c0ccc23b656686afc0de33cd2bb770faaaa2fe736b3984c3136` |
| [`README.md`](README.md) | Attributable corpus summary, Lục vs Vương comparison overview, VN Nam Phái & `OD-SRC-TB-01` provenance boundary, Workstream M AST/witness summary, and 5-point Anti 1 & Anti 3 handoff | Pins `bcfc8b60ecbd...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, per-record `proofReceiptSha256`, `OD-SRC-TB-01` & governance locks, `36/36` live `validateTreeV3Ext` AST trees, `25/25` live `castLocalChart` + `convertB3` `COMPUTED` witnesses, and mathematical invariants | Deterministic check |
| [`anti2Wave22TrungChauNamPhaiFormations.test.mjs`](../../../../backend/test/anti2Wave22TrungChauNamPhaiFormations.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Consumed Read-Only Baselines (Zero Duplication)

- [`backend/private/trungChau60/index.js`](../../../../backend/private/trungChau60/index.js) & [`backend/private/formationsV3Ext/index.js`](../../../../backend/private/formationsV3Ext/index.js) — inspected read-only; no raw 144-cell or 60-system dumps repeated.
- [`advanced-wave15-formations-and-tuhoa`](../advanced-wave15-formations-and-tuhoa/README.md) — cross-school 40-cell Tứ Hóa dossier consumed without duplicating.
- [`advanced-wave21-classical-dossiers`](../advanced-wave21-classical-dossiers/README.md) (PR `#973`) — `14` dossiers (`WF21-01..WF21-14`) & `42` Wikisource spans consumed without duplicating.
- [`vietnamese-source-provenance-v2`](../vietnamese-source-provenance-v2/README.md) & [`OD-SRC-TB-01.decision.md`](../../../planning/adoption/OD-SRC-TB-01.decision.md) — catalog & `Tân Biên` text-bar rules enforced.

---

## 3. Summary Across Workstreams K, L, F, and M

### 3.1 Workstreams K & L — Trung Châu (Lục Bân Triệu & Vương Đình Chi)
- **Attributable Corpus & Editions:** Distinguishes **Lục Bân Triệu (陸斌兆)** *Tử Vi Đẩu Số Giảng Nghĩa* (`1950s` Hong Kong private mimeograph `油印本` → `1986` HK 博益 3 vols. → `1987` Taipei 時報文化 `ISBN 9571300292` / `9571300306`, Harvard `OCLC 25352777` / `25352894` with Vương Đình Chi `補註`) from **Vương Đình Chi (王亭之 / 談錫永, b. 1935)** *Trung Châu Phái Sơ Cấp / Thâm Tạo Giảng Nghĩa* (HK 博益 / 聚賢館 `1980s` → 遠方 `2001–2004` → 復旦大學 `2013` `ISBN 9787309094718` & *An Tinh Pháp* `9787309096651`), and explicitly separates his *Tứ Hóa Phái* commentaries from his *60 Tinh Hệ* curriculum. Unsourced internet blogs and uncollated hybrid facsimiles (`ISBN 9789888317127`) are strictly excluded.
- **9 Semantic Specs (`WKL22-01..WKL22-09`) & 16-Axis Comparison Matrix (`LV22-01..LV22-16`):** Classifies every Lục vs Vương comparison explicitly as `AGREEMENT`, `CONDITIONAL_AGREEMENT`, `TERMINOLOGY_DIVERGENCE`, `SCOPE_DIVERGENCE`, `DIRECT_CONTRADICTION`, or `UNRESOLVED_PROVENANCE` with zero winning-school selection (`winnerProfileId: null`, `AI_NO_DECISION`).

### 3.2 Workstream F — Vietnamese Nam Phái Source Research (`OD-SRC-TB-01` Compliant)
- **7 Attributable Work Records (`VN22-SRC-01..VN22-SRC-07`):** Documents Nguyễn Phát Lộc (*Tử Vi Hàm Số* & *Tử Vi Tổng Hợp*, 1974), Thiên Lương (*Tử Vi Nghiệm Lý*, 1974 & *Toàn Thư*, 1985/1986), Việt Viêm Tử (*Tử Vi Áo Bí Biện Chứng Học*, 1972/1979), Vũ Tài Lục (*Tử Vi Đẩu Số Toàn Thư*, 1973 derivative Taiwan *Trúc Lâm* translation, distinct from *Tử Vi Tinh Điển*), pre-1954 Quốc ngữ (*Số Tử-Vi*, Chiêu Đẩu 1932 BnF `cb357520761`) & pseudepigraphic *Lê Quý Đôn* *Phú Nôm* (*Tử-vi bổ-túc* 1958), while isolating *Tân Biên* (`VN22-SRC-07`) strictly to bibliographic metadata/deltas under `OD-SRC-TB-01`.
- **9 Methodological Pillars (`VN22-METH-01..VN22-METH-09`):** Covers Tam Hợp architecture, 104-star roster vs 85-star *Quanshu*, Mệnh–Thân age-30 handover vs joint reading, Phúc Đức (`Phúc–Phối–Di`), VCD + *Tam Không*, Lục Cát/Lục Sát + `Thiên Không = Thái Tuế + 1`, classical & Nôm *phú*, 5-tier vs 7-tier brightness (`16` hard conflicts), and `Đại Vận / Tiểu Vận` + `Tuần/Triệt` polemics.

### 3.3 Workstream M — Thành–Phá–Biến, Formations & Restoration (`WM22-01..WM22-12`)
- **12 AST-Compatible Formation Specs (`36/36` `validateTreeV3Ext`-Valid Trees, `25/25` Live `ENGINE_CAST` Witnesses):** Models establishment, breaking, transformation, coexistence, source-attested restoration, VCD (`SP-01` marker gate), Mệnh–Thân (`EXT-01` `than`, `EXT-09` `palace_co_residence`), and TPTC (`EXT-02`..`EXT-08`, `EXT-10` `temporal_limit`).
- **New Mathematical Invariant Verified:** `(Tả Phù - Thân) mod 12 === (3 - hourBranchId) mod 12`, proving `Tả Phù` falls inside `Thân` TPTC on **`0 / 518,400`** charts whenever `Thân` is `phuc_duc`, `thien_di`, or `phu_the`, alongside `0/12` `Thiên Tướng`↔`Thất Sát` TPTC exclusion, `0/12` `Lộc Tồn` + `Kình/Đà` co-TPTC exclusion, `0/72` double-empty VCD axes, and `2/10` (`Bính/Mậu`) `Kình@Ngọ`.

---

## 4. Five-Point Anti 1 & Anti 3 Handoff

1. **Handoff Point 1 — Anti 3 (`backend/private/trungChau60/**` & `formationsV3Ext/**`):**
   Consume `WKL22-01..09` and `WM22-01..12` (`36/36` `validateTreeV3Ext`-valid trees) inside isolated Layer-2 evaluators with strict non-netting state retention (`CUU_GIAI_RESTORED` / `BIEN_CACH` always preserve active breakers) and the `0/518,400` `Tả Phù` in `Thân` TPTC (`phuc_duc` / `thien_di` / `phu_the`) invariant.
2. **Handoff Point 2 — Anti 3 (`AI_NO_DECISION` Lục vs Vương & Trung Châu Tứ Hóa):**
   Keep all `16` Lục vs Vương axes (`LV22-01..16`) and Trung Châu stem disputes (`Nhâm`, `Mậu`, `Canh`, `Quý`) behind `winnerProfileId: null` and `decisionOutcome: "AI_NO_DECISION"`, never conflating Vương Đình Chi's *60 Tinh Hệ* curriculum with his *Tứ Hóa Phái* commentaries or unsourced blogs.
3. **Handoff Point 3 — Anti 3 (`D-5`, `D-7`, & `SP-01` Fail-Closed Gates):**
   Universal Trung Châu `借星安宮` remains strictly virtual/isolated (`d5VoChinhDieu.js` stays `D5_NOT_ADOPTED`), `WM22-10` `marker` leaves (`Tuần/Triệt`) fail closed under `SP-01`, and `WM22-12` `temporal_limit` (`Đại Hạn / Lưu Niên`) fails closed under `D7_NOT_ADOPTED` (`definiteFutureEventPredictionsAllowed: false`).
4. **Handoff Point 4 — Anti 1 (`backend/src/**` & `OD-SRC-TB-01` Compliance):**
   Zero `backend/src/**` files are altered; `vn-tam-hop-default`, `tuHoaMap.json`, and `starStatus.json` remain untouched, and `OD-SRC-TB-01` is enforced with `0` new *Tân Biên* quotes while framing legitimate Vietnamese Nam Phái historical sources (`VN22-SRC-01..06`) with explicit `primary_vs_derivative` and `rights: "UNRESOLVED"` metadata.
5. **Handoff Point 5 — Owner, Paleography & Rights Escalation Gates:**
   No record in this package may advance to `EVIDENCE_READY` or public release until external gates clear: (a) physical print collation of Lục Bân Triệu (`1986`/`1987`) and Vương Đình Chi (`1980s`/`2013` ISBNs), (b) Vietnamese 1932–1986 print collation & estate rights clearance (`VN22-SRC-01..06`), (c) `OD-SRC-TB-01` Owner quotation-rights disposition for *Tân Biên*, and (d) Owner domain decisions on `D-1..D-8a` & `SP-01`.

---

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/schools-wave22-trungchau-namphai-formations/verify.mjs --check
node --test backend/test/anti2Wave22TrungChauNamPhaiFormations.test.mjs
```
