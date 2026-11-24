# Wave 14 Tier-1 28-Cell Independent Evidence Closure & Anti 1 Handoff (`33 -> 57 -> 61`)

> **Governance Lock (`INERT` / `WITHHELD`):** Machine-verified backing artifact [`tier1-28-independent-evidence-closure.v1.json`](tier1-28-independent-evidence-closure.v1.json) (`packageSha256 = 4f28303846b308032f404f2c39d8eab10df8ba308cad55cd741912d6ab0cd460`). Zero Anti 1 canonical files modified; all `28` Tier-1 cells remain `WITHHELD`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

---

## 1. Part 1 — 24 Pure-J2 Tier-1 Cells (`33 -> 57` Path: Batch C `8` + Batch DE `14` + Batch K2 `2`)

### 1.1 Independent Byte-Exact Cross-Collation (`derived-juan2.txt` vs `WS2 rev=1963110` & `NAJ W1`)
- **Programmatic baseline (`28/28` PASS):** Every unit matches exact on-disk source spans & LF SHA-256 (`derived-juan2.txt` `b824c61e...`, `qing-ku-xu.txt` `5b944e50...`), passes `validPublicEditorial`, `rightsWordingIn` (with `detailVi -> sourceExplanationVi`), `personalPredictionHits = []`, `0` Han leaks, `OD-H5`, `J2:604`, and `fieldSha256Map` parity.
- **24 Pure-J2 vs `WS2` (`1963110`, `sha1 = 0e567caa...`):**
  - **`21/24` `EXACT_AFTER_SIMP_TRAD`** (`0` punctuation variants).
  - **`3/24` `MATERIAL_OCR_OR_TEXT_VARIANT`:**
    1. `P2:loc_ton:tat_ach:1` (`J2:682` / `WS2:1459`): shared OCR typo `玫` (for `致`/`帶`) in `加空劫玫暗疾延生`.
    2. `P2:hoa_tinh:thien_di:1` (`J2:709` vs `WS2:1488`): J2 over-traditionalization `少遂誌` vs WS2 `少遂志` (Vietnamese prose unaffected).
    3. `P2:kinh_duong:tat_ach:1` (`J2:684` vs `WS2:1461`): J2 over-traditionalization `頭瘋之癥` vs WS2 `头疯之症` (Vietnamese prose unaffected).
  - **Non-blocking notes:** `P2:da_la:no_boc:1` (`J2:733` simplified char `奴仆`); `P2:kinh_duong:thien_di:1` (`J2:707`/`WS2:1486` shared crux `陷地有成`, faithfully preserved).
- **Ming NAJ `W1` Check:** `0/28` Tier-1 palace/Q&A clauses are transcribed on disk (`w1_juan4_restorations_wave13.txt` holds only `HW-02`/`HW-06`). However, `w1_juan3_K.txt` (frames `88L–89R`) corroborates the 4 structurally impossible branches for `kinh_duong` `[3,6,9,12]` and `da_la` `[1,4,7,10]` while diverging on brightness values (`van_khuc` Tí=`廟` vs J2 `得地`; `kinh_duong` Tí/Dậu=`旺` vs J2 `陷`), confirming `MDC-SUPBR/1` must remain strictly `TOAN_THU_J2`-bound.

### 1.2 Newly Discovered Pre-Editorial Defects in `tier1-28-editorial-remediated.v1.json` (Fix Before `carbon-high-editorial` Submission!)

| Severity | Unit ID | Exact Finding | Recommended Anti 1 Fix |
| :--- | :--- | :--- | :--- |
| **HIGH** | `P2:van_khuc:no_boc:1` | Predicate requires `brightness ∈ {入廟, 陷地}`, contradicting `detailVi` (falsely claims 7 unstated branches apply the malefic limb — predicate returns `NO_MATCH` even with 6 malefics) and `exclusionVi` (promises switch to an unregistered adverse limb when `入廟 + malefics` evaluates `EXCLUDED`). | Apply **`SPLIT_REGIME_CANDIDATES`** (`:miao_clean`, `:xian`, `:gia_luc_sat` `adverse_only`) or align `detailVi`/`exclusionVi` strictly to the encoded AST. |
| **MODERATE** | `P2:da_la:tai_bach:1` | `exclusionVi` promises switching to an unregistered adverse unit when `入廟 + 空劫` evaluates `EXCLUDED`. | Apply **`SPLIT_REGIME_CANDIDATES`** (`:miao_clean`, `:xian`, `:gia_kong_jie` `adverse_only`) to close the `EXCLUDED` dark hole. |
| **MODERATE** | `P2:loc_ton:tat_ach:1` | `detailVi` misglosses `延生` as lifelong illness (contradicting all 11 other `延生`/`延壽` loci in J2, esp. `J2:683–684` *đái tật diên sinh*); `paragraphs[1]` softens `四肢必傷殘` (`OD-INTERP-02`) to `"dễ bị thương tật"`; `exceptions[1].disclosureVi` misreads `玫` (*mai*) as `"mân"`. | Restore traditional strength `"tứ chi tất gặp thương tật"` (non-certain classical framing), correct `延生` gloss (*mang tật nhưng vẫn kéo dài tuổi thọ*), and fix `玫` transliteration to `"mai"`. |
| **MINOR** | `P2:da_la:menh:1` | `sourceDisclosureVi` mislabels 4×7-char quatrain (`J2:472`) as `"câu thơ lục ngôn"`. | Correct to `"câu thơ thất ngôn"`. |
| **MINOR** | `P2:thien_hu:phu_mau:1` | `paragraphs[0]` omits `"bán"` (`賣田莊`) present in sibling `P2:thien_khoc:phu_mau:1`. | Align wording with sibling `P2:thien_khoc:phu_mau:1` (`"phá tán bán điền trang"`). |

### 1.3 Resolution Dossier for the 4 Multi-Regime Bundled Units (PR `#909` §6.2 Item 2)

Recommend **`SPLIT_REGIME_CANDIDATES`** for all 4 units at post-adoption V3 registration:
1. **`P2:da_la:phuc_duc:1`** (`J2:812`): Split into 4 atomic regimes (eliminates 3 orphaned `requiredDecisions` caused by `入廟 ∨ 陷地` tautology across all 8 reachable Đà La branches).
2. **`P2:kinh_duong:thien_di:1`** (`J2:707`): Split into 3 atomic regimes (eliminates Boolean absorption dropping `SUP-JI`/`SUP-ZONE`).
3. **`P2:van_khuc:no_boc:1`** (`J2:728`): Split into 3 atomic regimes (`:miao_clean`, `:xian`, `:gia_luc_sat` `adverse_only`), resolving the HIGH `detailVi`/`exclusionVi` defects.
4. **`P2:da_la:tai_bach:1`** (`J2:658`): Split into 3 atomic regimes (`:miao_clean`, `:xian`, `:gia_kong_jie` `adverse_only`), closing the `EXCLUDED` dark hole.

---

## 2. Part 2 — Separate Priority Closure for 4 Wikisource Batch K1 Cells (`57 -> 61`: Khốc–Hư)

- **Cells (`4`):** `thien_khoc:menh`, `thien_khoc:phu_mau`, `thien_hu:menh`, `thien_hu:phu_mau`.
- **Byte-Exact Collation:** `qing-ku-xu.txt` L3–L5 (`lfSha256 = 5b944e50...227b`) matches pinned Wikisource `ws_j1_7913704.txt:527` (`sha1 = b13e1db3...e206`) on **`83/83` characters** (`EXACT_AFTER_SIMP_TRAD_AND_LINE_WRAP`, `26` pure trad→simp pairs, `0` textual/punctuation diffs; both omit terminal `。`).
- **School Isolation & Notice Proofs:** Real engine `calculateTuVi` confirms `thien_khoc + thien_hu` co-occupy **exclusively at `[1, 7]` (Tí/Ngọ)**, mathematically disjoint from `丑卯申宮吉` / VN *Nam Phái* `Lục Bại` `[2, 4, 9]` (`[1,7] ∩ [2,4,9] = ∅`). Both `phu_mau` units carry verbatim `OD-H5` notice.
- **Exact Unblock Checklist for Anti 1 (`57 -> 61`):**
  1. Owner adoption of `OD-SUP-TIER1-01` (`AUTHORITY_V2.scope-003` + base-move PR).
  2. Extend `v3Inputs.js:90` `namedStars()` for `op: "supgrp_cohost"` `n.stars` + `V3_DECISION_FOR_BLOCKER`.
  3. Add dedicated `J1` cohort verifier in `v3Inputs.js` for `qing-ku-xu.txt`.
  4. Owner ruling on **`GATE-RIGHTS-WIKISOURCE-02`** (CC BY-SA 3.0/4.0 + GFDL attribution & `sources.json:21` reconciliation).
  5. Fix minor `"bán"` omission on `P2:thien_hu:phu_mau:1`, register `WITHHELD`, and obtain digest-bound `gemini-4-carbon-high` editorial review.
