# Wave 15 Workstream A2: Shared `formationsV3` / `chartQuery` Bugfixes (`A1-FV3-01..03`)

This package resolves the three read-only `formationsV3` / `chartQuery` findings raised in [Wave-14 Trung Châu & Classical Formations Hardening Audit](../../research-wave14/trung-chau-formations-hardening/README.md) (`§3 A1-FV3-01..03`), preserves V1↔V3Ext structural parity, and documents the mathematical and governance disposition of the `catalogV2.js` conflict variants without activating any undecided domain contract (`D-2` remains closed; `publication: "WITHHELD"`, `interpretationAllowed: false`).

---

## 1. Summary of Findings & Dispositions

| Finding ID | Files Modified / Audited | Disposition | Summary |
|---|---|---|---|
| `A1-FV3-01` | [chartFacts.js](../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js), [chartQuery.js](../../../../backend/src/engine/chartQuery.js), [formationsV3ExtBasicOps.test.mjs](../../../../backend/test/formationsV3ExtBasicOps.test.mjs) | **Fixed** | `factConflicts(chart)` now rejects `> 1` `isThan === true`, non-boolean `isThan`, and `chart.thanPalaceId` mismatches as `FACT_CONFLICT` on all charts, while `ENGINE_CAST` completeness requires `isThan === true` count `=== 1` (`INCOMPLETE_ENGINE_CAST` at `$.palaces.than` when `thanPalaceId == null`, preserving `SYNTHETIC_PARTIAL` fixtures without `than`); `getPalaceByFunction(chart, "than")` returns `null` unless a unique `isThan === true` palace exists and agrees with `chart.thanPalaceId`. Synced `formationsV3ExtBasicOps.test.mjs` (`dupThanChart`) to expect fail-closed `FACT_CONFLICT`. |
| `A1-FV3-02` | [leaves.js](../../../../backend/src/knowledge/semantics/formationsV3/leaves.js), [evaluateExt.js](../../../../backend/private/formationsV3Ext/evaluateExt.js) | **Fixed & Synced** | `evaluateFormationTree` (`and`/`or`/`not`) and V3-ext `evaluateExt.js` (`visit()`) no longer return `matched` facts from `not` nodes (`matched: []`) or from `NO_MATCH` children/branches (`status === N ? [] : kids.filter(k => k.status === M).flatMap(k => k.matched)`). Intentional partial `M`-child disclosure under `UNRESOLVED` `and` is preserved. |
| `A1-FV3-03` | [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js) (read-only preserved) | **Intentionally Preserved (Pinned Literal / Open `D-2`)** | `FD-V05A/B`, `FD-V12B`, `FD-V38A/B`, and `FD-V48A/B` remain untouched because each is bound to immutable passage digests, pinned `review-*.json` condition lists (`conflictHold.decided: false`), and active conflict-group tests (`formationConflictGroups.test.mjs`) awaiting Owner `D-2` tie-break. |

---

## 2. Exact Mathematical & Governance Disposition of `A1-FV3-03` (`catalogV2.js`)

All nine conflict groups in `catalogV2.js` remain `CONFLICT` / `UNRESOLVED` (`VARIANT_CONFLICT_OPEN`) with zero catalog promotion:

1. **`FD-V05A/B` (`combo_05` — Nhật Nguyệt Tịnh Minh, `19.2.15+19.5`):**
   - Pinned `span.txt` literally prints *"an tại Sửu có Nhật tọa thủ tại Tý và Nguyệt tọa thủ tại Hợi hợp chiếu hay an tại Mùi có Nhật tọa thủ tại Mão và Nguyệt tọa thủ tại Hợi hợp chiếu"*.
   - In `tuviRing.json` / `phuRing.json`, `Sun + Moon ≡ 4 (mod 12)` (`0`-indexed) forces `Sun@Tý (1)` → `Moon@Dần (3) ≠ Hợi (12)`, so the `Sửu` disjunct hits `0 / 12` orbits (`0 / 518,400` Sexagenary charts), while the `Mùi` disjunct (`Sun@Mão`, `Moon@Hợi`) is reachable (`tv = 7`, `Ngọ`). Rewriting the `Sửu` disjunct to `W1 PS-A-03` (`Sun@Tỵ`, `Moon@Dậu`) requires an Owner `D-2` decision and would violate `formationConflictGroups.test.mjs` (`FD-V05A/B` asserted `NO_MATCH` on `CW-02`).
2. **`FD-V38A/B` (`combo_38` — Nhật Nguyệt Đồng Lâm, `19.2.14+19.5`):**
   - `FD-V38A` (`REVIEW_A`) encodes the literal `19.2.14` span whose `Sửu` disjunct (`Sun@Tý + Moon@Hợi`) hits `0 / 518,400` charts while its `Mùi` disjunct (`Sun + Moon @ Sửu`, `tv = 10`) is reachable; `FD-V38B` (`REVIEW_B`) encodes `Sửu/Mùi` with opposite `Sun+Moon` (`Mệnh/Quan`). `formationConflictGroups.test.mjs` explicitly asserts `FD-V38A = NO_MATCH` and `FD-V38B = MATCH` on `1984-08-15` (`Mệnh=Sửu`).
3. **`FD-V48A/B` (`combo_48` — Hình Tù Giáp Ấn, `19.2.18+19.5`):**
   - Literally encodes `flank_split(kinh_duong, liem_trinh)` around `Ấn` (`AN_IDENTITY_UNRESOLVED`). Across all `12` Tử Vi orbits and `12` `Lộc Tồn` positions, `Thiên Tướng - Liêm Trinh = 18 - 2*tv (mod 12)` is always even (never `±1`) and `Kình Dương - Quốc Ấn = +5 (mod 12)` (never `±1`), yielding `0 / 518,400` charts under both `Ấn` candidates. Rewriting to `W1 PS-A-35` co-residence (`Thiên Hình + Liêm Trinh`) requires Owner `D-2` adoption.
4. **`FD-V12B` (`combo_12` — Tham Vũ Đồng Hành, `phu-giai/83`):**
   - `docs/knowledge/reviews/tham-vu-dong-hanh/review-b.json` literally lists both `branch_suu_mui` and `branch_suu` in `conditions`. `catalogV2.js` pins `FD-V12B` to `review-b.json` (`formationsV3CatalogV2.test.mjs`) and discloses the conjunctive `Sửu`-only behavior in `limitations`; `formationConflictGroups.test.mjs` explicitly tests `FD-V12B = NO_MATCH` on `CW-81` (`Mùi`) as `ACCIDENTAL_ENCODING_ASYMMETRY`. Changing `FD-V12B` without re-pinning `review-b.json` under `D-2` would violate review-condition parity.

---

## 3. Regression & Verification Coverage

- New regression suite: [formationsV3Wave15Fixes.test.mjs](../../../../backend/test/formationsV3Wave15Fixes.test.mjs) covering `A1-FV3-01`, `A1-FV3-02`, and `A1-FV3-03`.
- Verified alongside all `formationsV3*`, `formationsV3Ext*`, `formationConflictGroups`, `trungChauWave14FormationsHardening`, `anti3Wave5FdP328Pilot`, `normalizeChart`, `qualityEdges`, `buildV3Release.mjs --check`, and `check-doc-links.mjs`.
