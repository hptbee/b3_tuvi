# Wave 26 — Trung Châu 60 Tinh Hệ Semantic Engine, Palace Applicability & VCD / D-5 Decision Package (`b3.research-wave26.trung-chau-60-and-vcd-d5/1`)

- **Scope:** `[Anti3]` Phase 2 PR 1 — Phases A + C (additive private semantic engine, source-bounded palace applicability, 60-vs-63 orthogonal reconciliation, shared-ready D-5 VCD predicate & Carbon High advisory package).
- **Governance Locks:** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `httpRoutes: false` | `scoring: "NONE"` | `netting: false` | `winner: null` | `winnerProfileId: null` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `d5AuthorityState: "D5_NOT_ADOPTED"` | `borrowedStarsMutateOccupancy: false`.
- **Canonical Artifact:** [`wave26-trung-chau-60-and-vcd-d5.v1.json`](./wave26-trung-chau-60-and-vcd-d5.v1.json)
- **Pinned `artifactSha256`:** `2b3d32fcc52a6522050afe190208e614c1415b8c53516096f9251c10d7c59cf0`
- **Deterministic Builder & Verifier:** [`build-and-verify.mjs`](./build-and-verify.mjs)
- **Carbon High Advisory Record (`MDC-D5/1`):** [`CARBON_HIGH_D5_DECISION_PACKAGE.md`](./CARBON_HIGH_D5_DECISION_PACKAGE.md)

---

## 1. Additive Modules Delivered

| File | Role |
|---|---|
| [`sixtySystemsSemanticsEngine.js`](../../../../backend/private/trungChau60/sixtySystemsSemanticsEngine.js) | Compiles relational semantic profiles for all `60/60` Tinh Hệ (`SYS_01..SYS_60`) + `12/12` VCD axis hooks without naive single-star concatenation; exports `SIXTY_SYSTEMS_SEMANTIC_CATALOG`, `evaluateSixtySystemSemanticsOnPalace`, `evaluateAll12PalacesSixtySemantics`, and `reconcile60TinhHeVs63Formations`. |
| [`palaceApplicability60.js`](../../../../backend/private/trungChau60/palaceApplicability60.js) | Source-bounded palace applicability across prioritized palaces (`menh`, `than`, `quan_loc`, `tai_bach`, `phuc_duc`, `phu_the`, `thien_di`) and contract-bounded secondary subsets (`tu_tuc`, `dien_trach`, `tat_ach`), leaving `phu_mau`/`no_boc`/`huynh_de` unvarianted (`0/60`) and tracking 5 separate coverage metrics (`blind60x12MultiplicationPrevented: true`). |
| [`d5SharedPredicateSpec.js`](../../../../backend/private/trungChau60/d5SharedPredicateSpec.js) | Shared-ready `INERT` D-5 VCD predicate separating `physicalOccupancy`, `oppositePalaceBorrowing`, `trineRelationships`, `localSupportingStars`, `stemNonBorrowing` (Bắc Phái `借星不借干`), and `schoolComparison`; encodes the `0/518,400` `R_LITERAL` bijection proof and executable negative-control verifier `verifyD5NegativeControls`. |

---

## 2. Verified Key Metrics

- **60 Tinh Hệ Real `ENGINE_CAST` Sweep (`12` full-orbit charts, `144` cells):** `60/60` distinct systems (`120/120` poles) + `12/12` VCD axes (`24/24` poles) = `144/144` bijective cells verified live; `SYS_55` vacuum and `8` Orbit-6 self-reflected poles verified; `antiConcatenationVerified: true` on all `60/60`.
- **5 Separate Coverage Metrics (Zero Blind `60 × 12 = 720` Multiplication):**
  1. `structuralSystemCoverage`: `60/60` populated systems (`12/12` VCD axes, `144/144` cells) — `STRUCTURAL_COMPLETE`.
  2. `structuredSemanticCoverage`: `60/60` private structured profiles — `INTERPRETATION_STRUCTURED_PRIVATE`.
  3. `palaceSpecificVariantCoverage`: `360` prioritized canonical (`6 × 60`) + `94` contract-bounded secondary (`tu_tuc`, `dien_trach`, `tat_ach`) + `0` unvarianted secondary (`phu_mau`, `no_boc`, `huynh_de`) = **`454 / 720`** canonical variants (`266` unvarianted, `blind60x12MultiplicationPrevented: true`), plus `60` `than` dual-palace overlay tracked separately.
  4. `releaseReadyCoverage`: **`0/60`**.
  5. `publiclyServedCoverage`: **`0/60`** (`publicExposure: false`, `httpRoutes: false`).
- **60-vs-63 Orthogonal Denominators:** `60 + 12 = 144` bijective cells vs `36 + 12 + 10 + 1 + 4 = 63` classical formations (`sharedIdentifierOverlapCount: 0`, `conflationAllowed: false`).
- **D-5 Bijection & Negative Controls:** `4/4` real `ENGINE_CAST` `D5-S1` trigger fixtures matched, `2/2` isolated synthetic boundary probes verified (`MATCH` and `D5_MARKER_READING_OPEN`), `16/16` real charts confirmed `allPalacesRLiteralOccupied === true` (`minAuxAnyPalace >= 2`), `4/4` negative controls (`NC-D5-01..04`, `192` palace checks, `34` VCD palaces, `22` brightness-shift witnesses) and `5/5` security regression probes passed with `0` violations and `0` forbidden evaluative keys.

---

## 3. Verification Command

```bash
node --v8-pool-size=1 docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/build-and-verify.mjs --check
```

---

## 4. Five-Point Handoffs

### 4.1 Handoff: `Anti 3 -> Anti 1` (Release Commander & Runtime Integration)
1. **Delivered Artifacts:** Additive `INERT` modules [`sixtySystemsSemanticsEngine.js`](../../../../backend/private/trungChau60/sixtySystemsSemanticsEngine.js), [`palaceApplicability60.js`](../../../../backend/private/trungChau60/palaceApplicability60.js), [`d5SharedPredicateSpec.js`](../../../../backend/private/trungChau60/d5SharedPredicateSpec.js), and deterministic verification package [`wave26-trung-chau-60-and-vcd-d5.v1.json`](./wave26-trung-chau-60-and-vcd-d5.v1.json) (`artifactSha256: 2b3d32fcc52a6522050afe190208e614c1415b8c53516096f9251c10d7c59cf0`) + [`CARBON_HIGH_D5_DECISION_PACKAGE.md`](./CARBON_HIGH_D5_DECISION_PACKAGE.md).
2. **Runtime & Isolation Guarantee:** Zero edits to `backend/src/**`, `frontend/src/**`, `backend/test/**` (exact `696` files preserved), `backend/scripts/**`, `docs/knowledge/releases/**`, or existing `backend/private/trungChau60/**` barrels. All modules pass Test 1b raw-text bans and `publicToPrivateIsolationVerified: true`.
3. **Owner Decision Readiness (`MDC-D5/1`):** Ready to route `CARBON_HIGH_D5_DECISION_PACKAGE.md` for lightweight Owner decision on `R_SECTION` vs `R_LITERAL` (`0/518,400` bijection proof) for narrow `D5-S1` (`tu_tuc` evidence only). Keep `D5-S1b`, `D5-S2`, `D5-S3` `WITHHELD` and `d5VoChinhDieu.js` unchanged until Owner adoption + Anti 2 collation close.
4. **Denominator Discipline:** Never merge `60` Tinh Hệ (`144` cells) with `63` classical formations (`36+12+10+1+4`), and never present `454` private palace variants or `60` private structured profiles as `releaseReady` (`0/60`) or `publiclyServed` (`0/60`).
5. **Next Integration Gate:** Do not wire any `backend/private/trungChau60/*` symbol into `backend/src/**` until PRs 2–4 land, Owner domain rulings (`D-1`, `D-3`, `D-5`, `SP-01`) are recorded, and editorial release verification (`b3-release-policy/3`) passes.

### 4.2 Handoff: `Anti 3 -> Anti 2` (Knowledge Production & Source Verification)
1. **Primary Print Verification Gap (`DR-T20` / `TSV-02`):** All `60/60` Tinh Hệ profiles in `SIXTY_SYSTEMS_SEMANTIC_CATALOG` are strictly tagged `INTERPRETATION_STRUCTURED_PRIVATE` / `releaseReady: false` pending primary Trung Châu print collation (Lục Bân Triệu *Giảng Nghĩa* vs Vương Đình Chi *60 Tinh Hệ* / *Đoạn Chú*) and `b3-release-policy/3` editorial review.
2. **Supporting-Star Evidence Requests (`anti2SupportingEvidenceRequests`):** Each system profile flags concrete supporting-star interactions requiring primary classical sourcing: `Tả/Hữu` pair vs singleton `單見` (`W1_E_172`), `Hỏa/Linh` exclusion under `W1_F_105`, `Thiên Hình` + `Đại/Tiểu Hao` in `Thiên Phủ`/`Thiên Tướng`/`Cự Môn`, `Đào Hoa`/`Hồng Loan`/`Thiên Riêu`, and `Thiên Mã` mobility conditions.
3. **`D5-S1` Required Evidence Items 1 & 3:** Collate the `31`-star candidate `R_SECTION` roster against exact line locators in `derived-juan2.txt:601-631` (confirming `刑`, `耗`, `忌` and `Tuần`/`Triệt` marker handling), and seek an independent second classical witness for `J2:602` (`如本宮無星曜專看對宮有何星宿主有幾子`) or flag for Owner secondary-transcription acceptance.
4. **Anti-Concatenation Rule for Dual-Host & VCD Content:** Never generate dual-host (`24/60`) Tinh Hệ readings by concatenating two single-star P2 units, and never apply `J2:605-631` occupying (`守`) child-count statements to borrowed opposite stars (`D5-S1b` strictly `WITHHELD`).
5. **Preserved Unvarianted Palaces:** `phu_mau`, `no_boc`, and `huynh_de` remain intentionally at `0/60` palace-specific Tinh Hệ variants (`266` total canonical cells unvarianted) — only add palace-specific variants where Anti 2 verifies authentic primary classical differentiation.
