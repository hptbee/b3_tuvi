# Wave 15 Workstream B — Supporting Release Blockers Closure & Anti 1 Surgical Handoff

> **Governance Lock (`INERT` / `WITHHELD` — `evidence-ready != release-authorized`):**
> - Machine-verified backing artifact: [`supporting-release-blockers-closure.v1.json`](supporting-release-blockers-closure.v1.json) (`packageSha256 = 6124b8faa64537c5e7dc9d1dc44d3f6d7b2150c1df52a4a66eed38b73b04211c`).
> - Verified matrix invariant on `9c8bb9b1`: `33` released supporting cells (`34` released units in `v3-release.v1.json`) + `208` unreleased pipeline cells (`211` active units) = **`241 / 948`** distinct pipeline cells (`+ 43` barred/unreachable `+ 664` remaining = `948`). `claimedReleasedDelta: 0`.

---

## 1. Priority 1 — PR `#920` vs PR `#917` Cross-Check (`4` Surgical Pure-J2 Patches for Anti 1)

Programmatic comparison confirms **`24/24` editorial objects** in Anti 1's merged PR `#920` ([`tier1-24-pure-j2-staged-batches.v1.json`](../supporting-wave14-tier1-batches/tier1-24-pure-j2-staged-batches.v1.json)) are **byte-identical** to Wave 12 (`tier1-28-editorial-remediated.v1.json`). Consequently, all **4 pure-J2 pre-editorial prose defects** surfaced in PR `#917` remain unpatched in PR `#920`:

| Unit ID | Wave (`#920`) | Severity (`#917`) | Defect Still Present in PR `#920` | Surgical Fix Delivered in JSON |
| :--- | :---: | :---: | :--- | :--- |
| `P2:van_khuc:no_boc:1` | `WAVE_14A` | **HIGH** | `detailVi` & `exclusionVi` contradict `p2Unit.predicate` AND `normalizedExplicitUnionPredicate` (which still omit the 3rd `malefic_tail` regime) | Live-validated Option A prose alignment + Option B 3-regime split (`beforeFieldSha256` & `afterFieldSha256` pinned) |
| `P2:da_la:tai_bach:1` | `WAVE_14A` | **MODERATE** | `exclusionVi` promises an adverse switch on `miao + KongJie` where both `bundledStatus` & `normalizedStatus` return `EXCLUDED` | Live-validated Option A `exclusionVi` alignment + Option B 3-regime split |
| `P2:loc_ton:tat_ach:1` | `WAVE_14B` | **MODERATE** | `paragraphs[1]` & `detailVi` misgloss `延生` as lifelong illness & soften `四肢必傷殘` (`OD-INTERP-02`); `exceptions[1].disclosureVi` misreads `玫` as `"mân"` | Live-validated Option A patches restoring classical *đái tật diên sinh*, `"tứ chi tất gặp thương tật"`, and `"mai"` |
| `P2:da_la:menh:1` | `WAVE_14A` | **MINOR** | `sourceDisclosureVi` mislabels 4×7-char quatrain (`J2:472`) as `"câu thơ lục ngôn"` | Live-validated Option A patch (`"bài thơ thất ngôn"`) |

- **Multi-Regime Normalization Note (`#920`):** On `P2:da_la:phuc_duc:1` & `P2:kinh_duong:thien_di:1`, PR `#920` added `normalizedExplicitUnionPredicate` (`zeroOrphanedKeys: true`) but left `p2Unit.predicate` collapsed (Boolean OR absorption still collapses `widerArmUnresolved` to `MATCH` whenever `miao`/`xian` holds). On `P2:van_khuc:no_boc:1` & `P2:da_la:tai_bach:1`, `normalizedExplicitUnionPredicate === p2Unit.predicate` (still omits the 3rd adverse sub-regime).

---

## 2. Priorities 2–6 — Actionable Blocker Closure Dossiers

1. **Priority 2 — `4` Wikisource Batch K1 Khốc–Hư Cells (`57 -> 61`):**
   - **DONE on `main` (`b568cebc`, PR `#920`):** `v3Inputs.js:90` `namedStars()` now extracts `supgrp_cohost.stars` (`['thien_hu', 'thien_khoc']`).
   - **Exact `4` remaining blockers:** (a) `OD-SUP-TIER1-01` adoption + base-move + `V3_DECISION_FOR_BLOCKER`, (b) dedicated `J1`/`WS-CONTRIB` cohort verifier in `v3Inputs.js`, (c) `GATE-RIGHTS-WIKISOURCE-02`, (d) surgical `"bán"` (`賣田莊`) patch on `P2:thien_hu:phu_mau:1` (live-validated in JSON).
2. **Priority 3 — `2` NAJ Plate-Gated Cells (`HW-02` `van_khuc:phuc_duc`, `HW-06` `thien_ma:phu_the`, `61 -> 63`, `3` units):**
   - Verified `17` controls + `PASS_PRECHECK` with Wave 11 overlay (`expertVerified: false`). `P2:van_khuc:phuc_duc:1` fails closed (`PROFILE_NOT_BOUND`) on explicit `source="W1_NAJ"` because `MDC-SUPBR/1` binds `TOAN_THU_J2` only and Ming W1 diverges on `van_khuc` brightness (`Tí=廟` vs J2 `得地`).
3. **Priority 4 — Extended J2 Cohort (`CAT3C` `5` + `CAT3D` `59` = `64` cells / `66` units) & `Batch Q1` (`12` cells) = `76` P3 Cells (`63 -> 139`):**
   - **No-Owner-Action Prep Closable Now:** apply Wave 12 overlay to `11` `NEEDS_OVERLAY_APPLICATION` units (`66/66` pass precheck); refresh `5/6` Batch Q1 palaces (`10` units) missing `entryHeadMajorStarId` using `6/6` already-verified `COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json` witnesses; fix Wave 12 audit defects (`2` `SUP-BR` traps, `27` unused-key units, `66` schema divergences, `14` shifted witnesses, `2` `J2:655` non-disjoint cells).
   - **New Geometric Caveat (`Q1-C2-ALL-6`):** All `4` Tứ Sát + Không/Kiếp in the *same* host palace is **mathematically impossible** (`kinh_duong = locPos+1`, `da_la = locPos-1`, distance = `2`), leaving `Q1-C2-SPLIT-Q1A` (`6` pure 空劫 cells first) or disjunctive `Q1-C2-KONGJIE-PLUS-ANY-SISHA` as realizable same-palace rulings.
4. **Priority 5 — Hao Identity Resolution Brief (`GATE-P2-HAO-IDENTITY-05`, Reusing `W14-WSC-FIND-01`):**
   - Exhaustively verified angular distances in `tuviRules.mjs:139-148`: `dist(bac_si_hao, loc_ton) = {3}`, `dist(bac_si_hao, kinh_duong/da_la) = {2, 4}` (never `0` same-palace and never `6` opposite), whereas `tue_pha` co-occupies with `loc_ton` (`2004-03-01 h18 g1`) and `da_la + liem_trinh` (`2018-03-09 h22 g1`).
   - Across all **`20` `dai_hao`/`tieu_hao` GATE-05 cells** (`+ 1` cross-ref `thien_su:tat_ach = 21`): **`9` cells** are cleanly evaluable under natal Bác Sĩ Hao geometry, while **`4` core impossible clauses** (`J2:656`, `J2:731`, `J2:628`, `J1:86` affecting 8 Wave 13 cells) + **`2` downstream W1 clauses** (`W1_TONGYUAN:84`, `W1_SHISI:149`) require an explicit Owner ruling (`tue_pha` vs `tam hợp` vs `UNREACHABLE_NATAL_BAC_SI`).
5. **Priority 6 — Classical Variants (`GATE-EDITION-VARIANT-04`) & La Võng (`GATE-BRANCH-LOCUS-LAVONG-06`, Reusing `W14-WSC-FIND-02`):**
   - **`GATE-EDITION-VARIANT-04` (`10` cells):** `6` R1C double polarity reversals (`dao_hoa` ×4, `thien_hinh` ×2: Ming W1 `w1_juan5a_I.txt:67-69` `為吉/不佳` vs Qing J3 `derived-juan3.txt:99` `為兇/則佳`) + `4` variant-noted cells (`hong_loan`/`thien_hy:phu_the`, `thien_dieu:phu_the`, `thien_hinh:tu_tuc`); display options preserve explicit school disagreement.
   - **`GATE-BRANCH-LOCUS-LAVONG-06` (`R2A` `thien_la:menh`, `dia_vong:menh`):** Exact branch-locus AST (`palace_branch_in([5])` / `[11]` + strict opposite `tu_vi`/`pha_quan` across `Thìn–Tuất` per `W14-WSC-FIND-02`, verified on `1981-03-06 h10 g1`) + mandatory pre-editorial fixes (`POLISH-GEOM-01`, `POLISH-PROV-02`).

---

## 3. Priority 7 — Evidence-Readiness Progression (`evidence-ready != release-authorized`)

| Stage | Trigger / Evidence Closure Action | Evidence-Ready Cells | Delta | Claimed Released Cells |
| :---: | :--- | ---: | ---: | ---: |
| `S0` | Current `9c8bb9b1` baseline (`33` released + `20` clean `#920` pure-J2) | `53 / 241` | — | **`33`** |
| `S1` | Apply PR `#920` `4` surgical pure-J2 prose patches & multi-regime alignment | `57 / 241` | `+4` | **`33`** |
| `S2` | Apply Batch K1 `"bán"` patch + `J1` verifier (still gated on `OD-SUP-TIER1-01` + `GATE-RIGHTS-WIKISOURCE-02`) | `61 / 241` | `+4` | **`33`** |
| `S3` | Apply P3 `11` overlays, Q1 `10`-unit witness refresh & `CAT3C/3D` audit fixes | `136 / 241` | `+75` | **`33`** |
| `S4` | Close Wave 13 Hao (`11` J2 + `2` WS1) Owner ruling via `W14-WSC-FIND-01` brief | `149 / 241` | `+13` | **`33`** |
| `S5` | Clear `GATE-PLATE-NAJ-03` (`37` cells) & `GATE-EDITION-VARIANT-04` (`6` R1C cells) | `192 / 241` | `+43` | **`33`** |
| `S6` | Close remaining P4 WS/ring/Mệnh–Thân + P5 temporal `MDC-D7/1` (`29` temporal cells total) | `241 / 241` | `+49` | **`33`** |
