# Turnkey 8-Part Owner Decision Package — Final 13 Unreleased Chính Tinh Cells (`CHINHTINH-FINAL-13`)

> **Status: `RESEARCH_AND_DECISION_PACKAGE_INERT` (`activationAuthorized: false`, `selectedOption: null`, `releasedCountDelta: 0`).**
> Prepared independently by Anti 2 against verified `origin/main` baseline `7dea1dd038c2711251d2290be3a28f4d4aacaf05` (post-PR `#852`). Machine-verified ledger: [`chinh-tinh-final-13-evidence.v1.json`](./chinh-tinh-final-13-evidence.v1.json) (LF SHA-256 `b761b3063d39bbb17a1e8ab21a9cd21cf4cfeb6c9ae4b2ceca07fa5d5ecb5a2e`), generated and checked by [`build-and-verify.mjs`](./build-and-verify.mjs).
> **Separate Open PRs:** PR `#854` (`OD-SUPCTX-W7-01` `MDC-SUPCTX/1` adoption PR 1) and PR `#853` remain `OPEN` on GitHub and unmerged on `origin/main`; nothing here modifies runtime authority, release artifacts, or `WITHHELD` records, authenticates any source (`sourceAuthentication: UNRESOLVED`), or clears redistribution rights (`rights: UNRESOLVED`).

---

## 1. Verified Baseline & 13-Cell Master Evidence Quality Table

| Metric | Verified `origin/main` (`7dea1dd0`) | Source Artifact |
|---|---:|---|
| V3 contextual candidates registered | `229` (`218` `RELEASED` / `11` `WITHHELD`) | [`v3-release.v1.json`](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) |
| Chính Tinh cells covered | **`155 / 168`** (`13` unreleased) | [`v3-release.v1.json`](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) & [`COVERAGE_MATRIX.md`](../../../chinhtinh-campaign/COVERAGE_MATRIX.md) |
| Phụ Tinh contextual cells covered | **`14 / 948`** (`15` `RELEASED` units, `1` `WITHHELD`) | [`v3-release.v1.json`](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) |
| `11` `WITHHELD` V3 units preserved untouched | `6` `OD-PP-1` + `4` `quan_loc` (`1` active cell has `:2` released) + `1` `P2:loc_ton:dien_trach:1` | [`v3-release.v1.json`](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) |

All `13` remaining Chính Tinh cells are `100%` disjoint from the `155` released cells (`releaseReadiness: NOT_READY`):

| # | Cell | Matrix Class | Evidence Quality Status | Primary / W1 Witness Locators | Active Blockers | Package | Readiness |
|--:|---|---|---|---|---|---|---|
| 1 | `huynh_de:thai_duong` | `BD1` | `OWNER_DECISION_REQUIRED` | `J2:556` (`ea1a1cecd113`); rec. `J2:561`, `J2:563`; W2 profile | `OPEN:TD-DN-GRADE-P2` | `OD-CT13-01` | `NOT_READY` |
| 2 | `tu_tuc:thai_duong` | `BOD` | `OWNER_DECISION_REQUIRED` | `J2:608` (`ece7ea7d1c54`), `J2:604`; rec. `J2:615`, `J2:617` | `OPEN:TD-DN-GRADE-P2`, `OPEN:J2-604-LEFT`, `OPEN:SET-OUTSIDE-PALACE` | `OD-CT13-01` | `NOT_READY` |
| 3 | `tat_ach:thai_duong` | `BD3` | `CONFLICTED` | `J2:667` (`73a8d7dd43ac`); rec. `J2:673`; W1 `v2_f0012` lead | `OPEN:TD-DN-GRADE-P2`, `MDC-D3/1#D3-HUA-AGREE` | `OD-CT13-01` | `NOT_READY` |
| 4 | `phu_the:thai_am` | `BOD` | `CONFLICTED` | `J2:585` (`f4427862e740`); rec. `J2:578`, `J2:580`, `J2:582` (`夫同同`) | `MDC-D3/1#D3-HUA-AGREE`, `OPEN:HAOJI-COMPOUND` | `OD-CT13-02` | `NOT_READY` |
| 5 | `phu_the:thien_phu` | `BOD` | `CONFLICTED` | `J2:584` (`bfbd111110e4`) vs. W1 `W1-R09`/`W1-R10`; rec. `J2:577` | `OPEN:XIANGSHENG-LEFT` | `OD-CT13-03` | `NOT_READY` |
| 6 | `thien_di:liem_trinh` | `BOD` | `OWNER_DECISION_REQUIRED` | `J2:693` (`f5c9de54a20e`); rec. `J2:696`, `J2:698`, `J2:700` | `OPEN:SET-OUTSIDE-PALACE`, `OPEN:SHA-LEFT`, `OPEN:SHA-UNDEFINED` | `OD-CT13-04` | `NOT_READY` |
| 7 | `quan_loc:thien_dong` | `SL` | `HUMAN_VERIFICATION_REQUIRED` | `J2:743` (`3a8fdd4962ac`) vs. W1 `v2_f0019` (`W1-R12..R18`); rec. `J2:752` | `SOURCE:MID_ENTRY_TAIL` (`CSI-D-055`) | `OD-CT13-05` | `NOT_READY` |
| 8 | `thien_di:thien_phu` | `SL` | `HUMAN_VERIFICATION_REQUIRED` | `J2:694` (`b5eff2126824`) vs. W1 `v2_f0015` + [`w1_shisi_A.txt#L115`](../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt#L115); rec. `J2:688` | `SOURCE:OTHER:CLAUSE_BOUNDARY` | `OD-CT13-05` | `NOT_READY` |
| 9 | `tai_bach:that_sat` | `SL` | `VERIFIED` | Absent in own entry (`J2:633-662`, W1 `v2_f0011`, `J1` excerpt); rec. `J2:635`, `J2:639` (`P2:vu_khuc:tai_bach:1` released), `J2:642` | `SOURCE:OTHER:SOURCE_LIMITED` | `OD-CT13-06` | `NOT_READY` |
| 10 | `phuc_duc:thien_luong` | `NS` | `VERIFIED` | Absent in own entry (`J2:789-816`, W1 `v2_f0025`); rec. `J2:791` (`P2:thien_co:phuc_duc:1` released), `J2:792`, `J2:796` (`P2:thien_dong:phuc_duc:1` released) | `SOURCE:NO_ENTRY` | `OD-CT13-06` | `NOT_READY` |
| 11 | `dien_trach:that_sat` | `NS` | `PARTIALLY_VERIFIED` | Absent in `J2:765-788` & W1 `v2_f0023`; rec. `J2:770`, `J2:772` (both released on hosts); J1 lead [`qa-that_sat-excerpt.txt#L3`](../../../../knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt#L3) | `SOURCE:NO_ENTRY` | `OD-CT13-06` | `NOT_READY` |
| 12 | `tat_ach:tham_lang` | `NS` | `PARTIALLY_VERIFIED` | Absent in `J2:663-686` & W1 `v2_f0013`; rec. `J2:668`, `J2:670` (`P2:liem_trinh:tat_ach:1` released); J1 lead [`qa-tham_lang-excerpt.txt#L3`](../../../../knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt#L3) | `SOURCE:NO_ENTRY` | `OD-CT13-06` | `NOT_READY` |
| 13 | `tat_ach:thien_luong` | `NS` | `INSUFFICIENT_EVIDENCE` | Absent in `J2:663-686` & W1 `v2_f0013`; rec. `J2:666`, `J2:669`; uncaptured J1 locator [`thien-luong-tat-ach-j1`](../../../../engineering/release-preparation/thien-luong-tat-ach-j1/README.md) | `SOURCE:NO_ENTRY` | `OD-CT13-06` | `NOT_READY` |

---

## 2. Key Empirical & Primary-Source Audit Findings

1. **Why Wave 7.2's co-host method does NOT bypass `OPEN:TD-DN-GRADE-P2` (`OD-CT13-01`):**
   Direct inspection of Wave 7.2's authored packets ([`build-w72-nod-wave.mjs`](../../../../engineering/release-preparation/nod-wave-units/build-w72-nod-wave.mjs)) proves `P2:thai_duong:dien_trach:1` (`J2:768` `巨門同在寅宮旺盛`), `P2:thai_duong:phu_mau:1` (`J2:823` `巨門同加四殺空劫早克`), and `P2:thai_duong:phu_the:1` (`J2:580` `巨門同無羊陀火鈴空劫不克`) succeeded ONLY because their ASTs carried zero brightness leaves (`astHasBrightness: false`) and could preserve unclipped malefic exclusions. None of the remaining 3 Thái Dương cells enjoys a conflict-free non-brightness opening:
   - `huynh_de:thai_duong` (`J2:556`): `太陰同五人` meets Thái Dương `陷` in W2 at Sửu (`branch 2`), colliding directly with unguarded `陷地，不和欠力`; `與巨門同無殺加` diverges from reciprocal `J2:563` (`加左右昌曲`).
   - `tu_tuc:thai_duong` (`J2:608`, `J2:604`): every limb sits under section rule `J2:604` (`夜生最怕太陽照`, `OPEN:J2-604-LEFT` + `OPEN:SET-OUTSIDE-PALACE`) plus explicit `陷地有三子不成蓋`.
   - `tat_ach:thai_duong` (`J2:667`): drafted solo opening `P2:thai_duong:tat_ach:1` (`太陽頭風`) was already rejected in P6 [`REJECTED_CANDIDATES.md`](../../../../knowledge/research/v3-p6-editorial-cohort/REJECTED_CANDIDATES.md) (solo status cannot override wider opening/adverse scope), `:2` (`陷宮亦主目疾欠光明`) requires `Q-TD-DN-P2`, and `:3` (`太陰同加化忌，羊陀主眼目有傷`) requires `MDC-D3/1#D3-HUA-AGREE` plus `J2:667` vs. `J2:673` punctuation/co-host resolution.
2. **Independent Ming print witness (`NAJ_子060-0001_W1`, `書林葆和堂`) narrows 3 contested B3 passages pending human paleographic sign-off (`expertVerified: false`):**
   - `quan_loc:thien_dong` (`v2_f0019`, FR regions `W1-R12..R18`): eliminates B3's orphan-`同`, `太陽`, `昌曲`, `科`, `天姿`, and `胥更`, restoring `太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論` corroborated by reciprocal `J2:752`.
   - `thien_di:thien_phu` (`v2_f0015`, [`NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md`](../W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md)): reads unpunctuated `天府出外遇貴人扶持同紫微發福`, matching all `4` internal `J2` `扶持` controls (`J2:688`, `J2:692`, `J2:704`, `J2:705`) and already-released reciprocal `P2:tu_vi:thien_di:1`.
   - `phu_the:thien_phu` (`v2_f0005`, FR regions `W1-R09`/`W1-R10`): reads `見羊陀火鈴空劫遲娶免刑紫微同諧老`, exposing a substantive divergence from B3 `晚娶得諧老` and corroborating reciprocal `J2:577` (`天府同諧老`).
3. **5 own-entry-absent cells (`tai_bach:that_sat`, `phuc_duc:thien_luong`, `dien_trach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`) verified across 14 audited corpus artifacts:**
   - Programmatic scan across [`derived-juan2.txt`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`850` lines), `NAJ W1` woodblock checks, and committed `J3`/verse corpora confirms `0` natal palace own-entries in `J2` or `W1` `卷之四`. (`derived-juan3.txt` / `w1_juan5*` / `w1_tongyuan_D` hits are annual/decadal limit or general star-verse rules, not natal palace entries.)
   - Conversely, `J2` contains **`12` reciprocal co-host lines** inside partner star entries for these 5 cells, and **`6` of those `12` reciprocal pairs are ALREADY RELEASED** on their respective host stars in [`v3-release.v1.json`](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json): `P2:vu_khuc:tai_bach:1` (`J2:639`), `P2:thien_co:phuc_duc:1` (`J2:791`), `P2:thien_dong:phuc_duc:1` (`J2:796`), `P2:vu_khuc:dien_trach:1` (`J2:770`), `P2:liem_trinh:dien_trach:1` (`J2:772`), and `P2:liem_trinh:tat_ach:1` (`J2:670`). Exact breakdown: `tai_bach:that_sat` (1/3: `J2:639`), `phuc_duc:thien_luong` (2/3: `J2:791`, `J2:796`), `dien_trach:that_sat` (2/2: `J2:770`, `J2:772`), `tat_ach:tham_lang` (1/2: `J2:670`), `tat_ach:thien_luong` (0/2).

---

## 3. Complete 8-Part Owner Decision Packages (`OD-CT13-01` .. `OD-CT13-06`)

### `OD-CT13-01` — Thái Dương P2 Day/Night Brightness Scope Outside Nô Bộc & Tài Bạch (`Q-TD-DN-P2`)

1. **Exact question requiring resolution:** Should [`OD-D1D6-P2-01.decision.md`](../../OD-D1D6-P2-01.decision.md) Q3 (which limits `MDC-P2BR/1#P2-BR-DN` to `no_boc` and `tai_bach`, evaluated strictly at `Tý` / `Ngọ` birth hours via `DN-AGREE/1` + `COMBINED`) be amended/extended via a follow-up Owner decision to cover `huynh_de`, `tu_tuc`, and `tat_ach` (or all P2 palaces), or remain restricted?
2. **Affected records and identifiers:**
   - Cells (`3`): `huynh_de:thai_duong` (`BD1`), `tu_tuc:thai_duong` (`BOD`), `tat_ach:thai_duong` (`BD3`).
   - Contract/Code: `MDC-P2BR/1#P2-BR-DN` ([`d1Brightness.js`](../../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js)), [`P2-BR.adoption.v2.json`](../../v2/P2-BR.adoption.v2.json), `P2:thai_duong:tat_ach:1..3` in [`star-specs.json`](../../../../knowledge/research/v3-p2-ref001-star-specs/star-specs.json), [`REJECTED_CANDIDATES.md`](../../../../knowledge/research/v3-p6-editorial-cohort/REJECTED_CANDIDATES.md).
3. **Relevant source evidence:** `J2:556`, `J2:604`, `J2:608`, `J2:667`, `W2` Thái Dương grades (`Tý/Sửu/Tuất/Hợi = 陷`, `Dần/Thìn/Tỵ/Ngọ = 旺`, `Mão = 廟`, `Mùi/Thân = 得地`, `Dậu = 和平->平和`), plus `OD-D1D6-P2-01` Q3 (`Q3 — Chấp thuận có giới hạn... không nội suy hay tự đặt ranh giới ngày đêm mới`).
4. **Contradictions and alternative interpretations:**
   - Reciprocal pairs diverge: `J2:556` (`無殺`) vs. `J2:563` (`加左右昌曲`); `J2:608` (`三人`) vs. `J2:617` (`一二子`); `J2:667` (`太陰同加化忌，羊陀主眼目有傷`) vs. `J2:673` (`羊陀火鈴眼目疾`, no `化忌`).
   - Day/night boundaries for the 10 non-`Tý`/`Ngọ` hours remain undecided (`DN_BOUNDARY_OPEN`), and `tu_tuc:thai_duong` additionally depends on `J2:604` (`日生/夜生` + `照` zone) while `tat_ach:thai_duong` depends on `MDC-D3/1#D3-HUA-AGREE`.
5. **Consequences of each possible decision:**
   - **Option A (Keep Q3 restricted):** All 3 cells remain `DN_GRADE_OPEN` / blocked unless narrower source rulings exist; preserves strict `OD-D1D6-P2-01` scope (`0` brightness widening risk).
   - **Option B (Extend `P2-BR-DN` to all P2 palaces at `Tý`/`Ngọ` hours only):** Clears `OPEN:TD-DN-GRADE-P2` on `huynh_de:thai_duong` (single domain gate), `tu_tuc:thai_duong` (still needs `OPEN:J2-604-LEFT`/`SET-OUTSIDE-PALACE`), and `tat_ach:thai_duong` (still needs `D3-HUA-AGREE` / `:3` grammar), while all other 10 hours stay `DN_BOUNDARY_OPEN` / `UNRESOLVED`.
   - **Option C (Also decide `tu_tuc` `J2:604` + `tat_ach` `D3-HUA-AGREE` in a bundled successor contract):** Clears the domain layer for all 3 cells (up to `+3` ceiling after authoring, compile, and independent AI review).
6. **Recommended decision with reasoning:** **Option B (paired with Option C if pursuing `tu_tuc`/`tat_ach`) or explicit Option A hold.** Because `OD-D1D6-P2-01` Q3 explicitly limited `P2-BR-DN` to `no_boc`/`tai_bach`, agents cannot extend it autonomously. Extending the already-tested `Tý`/`Ngọ` `DN-AGREE/1` + `COMBINED` rule without altering hour-boundary conservatism preserves 100% of Q3's day/night safety while unblocking `huynh_de:thai_duong` cleanly.
7. **Confidence and unresolved uncertainty:** High confidence on code/policy diagnosis (`DN_GRADE_OPEN` in `d1Brightness.js`); medium-to-low coverage yield per hour (`Tý`/`Ngọ` alone leaves 10/12 birth hours `UNRESOLVED` unless day/night hours are ever widened separately); `J2:667` W1 plate `v2_f0012` punctuation still uninspected locally.
8. **Required Owner action:** Reply on GitHub with one selection:
   - Keep restricted: `OD-CT13-01 Option A: keep MDC-P2BR/1#P2-BR-DN restricted to no_boc and tai_bach per OD-D1D6-P2-01 Q3.`
   - Widen to remaining P2 palaces at Ty/Ngo only: `OD-CT13-01 Option B: authorize preparing a P2-BR-DN successor extending Ty/Ngo-only DN-AGREE/1 + COMBINED to remaining P2 palaces (including huynh_de, tu_tuc, tat_ach); all other 10 hours stay DN_BOUNDARY_OPEN.`

---

### `OD-CT13-02` — Compound Token `耗忌` & `夫同同` Variant (`phu_the:thai_am`, `Q-HAOJI`)

1. **Exact question requiring resolution:** In `J2:585` (`加羊陀火鈴空劫耗忌，不克主生離`), should `耗忌` be ruled as the conjunction of `耗` (`MDC-P2SETS/1#P2-HAO`: Đại Hao / Tiểu Hao, disclosing `HAO-B`) and `化忌` (`MDC-D3/1#L-10` under `D3-HUA-AGREE` adoption or explicit exclusion preservation), and should co-host authoring disclose `夫同同內助` as a scribal error for `天同同` (`J2:582`) pending W1 frame 5-6 visual check?
2. **Affected records and identifiers:** Cell `phu_the:thai_am` (`BOD`); cross-referenced `J2:648`, `J2:654`, `J2:655`; contract pin [`M3-D3.ai-delegated.v2.json`](../../v2/M3-D3.ai-delegated.v2.json) (`scope.leftUnresolved`: `"耗忌 and 家忌 compounds"`).
3. **Relevant source evidence:** `J2:585` (`太陰入廟男女皆貴美夫婦，加昌曲極美，加羊陀火鈴空劫耗忌，不克主生離，太陽同諧老，夫同同內助，天機同美好宜少年`), reciprocal `J2:578` (`太陰同內助美容`), `J2:580` (`太陰同內助`), `J2:582` (`太陰同助美容`), and `P2-SETS.ai-delegated.v2.json` (`P2-HAO`).
4. **Contradictions and alternative interpretations:**
   - Lexical ambiguity: two single-char members (`耗` + `忌`) vs. undivided historical compound (`耗忌`) vs. Ming variant `家忌` (`J2:654`).
   - Typographical error `夫同同` in B3 (`derived-juan2.txt#L585`), proven by reciprocal `J2:582` (`天同` entry).
   - Malefic tail `加…耗忌` sits on the cell alongside `D3-HUA-AGREE` (`MDC-D3/1` S3 inactive).
5. **Consequences of each possible decision:**
   - **Option A (Keep `耗忌` permanently UNRESOLVED):** `phu_the:thai_am` stays blocked (`0` units releasable where `加…耗忌` gates the limb).
   - **Option B (Adopt `HAOJI-TWO-MEMBER/1` + `D3-HUA-AGREE` or `HAO-B` + `L-10` disclosure):** Resolves `OPEN:HAOJI-COMPOUND` on `J2:585` (and cross-palace `耗忌` occurrences), enabling authoring of clean co-host/入廟 units (such as `天機同美好宜少年` or `太陰入廟`) with explicit disclosure of `夫同同` -> `天同同` after checking W1 frame 5-6.
6. **Recommended decision with reasoning:** **Option B**, because `P2-HAO` already defines `耗` in malefic lists (`J2:585` lists six malefics + `耗` + `忌`), `L-10` already defines bare `忌 = 化忌`, and decomposing `耗忌` into `{P2-HAO, 化忌}` resolves the last lexical blocker cleanly once W1 frame 5-6 is visually confirmed.
7. **Confidence and unresolved uncertainty:** High confidence on `夫同同 -> 天同同` scribal error via `J2:582`; medium uncertainty on whether W1 frame 5-6 reads `耗忌` or a variant compound (must be inspected visually before compilation).
8. **Required Owner action:** Reply on GitHub:
   - Defer: `OD-CT13-02 Option A: keep OPEN:HAOJI-COMPOUND unresolved and phu_the:thai_am held.`
   - Adopt decomposition + W1 check: `OD-CT13-02 Option B: authorize preparing a P2-SETS successor decomposing bare hao-ji (耗忌) in malefic lists into P2-HAO + L-10 (化忌) alongside D3-HUA-AGREE scoping and W1 frame 5-6 verification.`

---

### `OD-CT13-03` — Thiên Phủ × Phu Thê `相生` Beyond `寅` & W1 `紫微同諧老` Divergence (`phu_the:thien_phu`, `Q-SZ-EXT`)

1. **Exact question requiring resolution:** Should `P2-XIANGSHENG-ZHI` (presently limited by `SZ-A′` to branch `寅` only) be extended to cover Earth star Thiên Phủ (`天府`, `土`) across all 12 branches in `J2:584` (`天府相生寵愛夫主貴`), and how should the verified W1 vs. B3 witness conflict (`W1-R09`/`W1-R10`: `見羊陀火鈴空劫遲娶免刑紫微同諧老` vs. B3 `晚娶得諧老`) be governed?
2. **Affected records and identifiers:** Cell `phu_the:thien_phu` (`BOD`), [`TRACK_D_PRINT_COLLATION.md`](../../../../knowledge/research/independent-source-research-claude/TRACK_D_PRINT_COLLATION.md) (`Target 1`), [`EVIDENCE_GAIN.md`](../../../../knowledge/research/independent-source-research-claude/EVIDENCE_GAIN.md) (`R4`), [`P2-SETS.ai-delegated.v2.json`](../../v2/P2-SETS.ai-delegated.v2.json) (`P2-XIANGSHENG-ZHI`).
3. **Relevant source evidence:** `J2:584`, `W1-R09`/`W1-R10` (`冊2` frame 5 FR collation), reciprocal `J2:577` (`紫微 ... 天府同諧老`), `J2:61-64` element method.
4. **Contradictions and alternative interpretations:**
   - At `寅` (`Wood`), active `SZ-A′` yields `木剋土` (not `相生`), so the opening clause `天府相生` never evaluates `MATCH` under active rules.
   - B3 implies a standalone late-marriage reading (`晚娶得諧老`), whereas Ming print W1 has **no** standalone `晚娶得諧老` and reads reciprocal pair `紫微同諧老` (matching `J2:577`), leaving `遲娶免刑` directly adjacent to `見羊陀火鈴空劫`.
5. **Consequences of each possible decision:**
   - **Option A (Fast Path — keep `SZ-A′` `寅`-only; no new domain ruling):** Can only author a degenerate `寅`-never-matches unit or pursue human sign-off on `W1-R09`/`W1-R10` specifically for the `紫微同` pair (`Dần`/`Thân`), leaving B3 `晚娶得諧老` unauthored.
   - **Option B (Adopt `OPEN:XIANGSHENG-LEFT` non-`寅` element rule + dual-witness disclosure):** Defines branch element generation for Thiên Phủ across the 12 branches (specifically Fire branches `Tỵ`/`Ngọ` generating Earth `Thiên Phủ`, pending explicit classic-basis spec) AND preserves W1 `紫微同諧老` alongside B3 `晚娶得諧老` as visible witness variants without inventing age thresholds.
6. **Recommended decision with reasoning:** **Option B** (or explicit W1 `紫微同諧老` pair authoring after human sign-off on `W1-R09`/`R10`), because FR W1 collation is already complete, `J2:577` independently corroborates `紫微同諧老`, and preserving both W1 and B3 respects `OD-INTERP-01` non-silencing rules.
7. **Confidence and unresolved uncertainty:** High confidence on W1 vs. B3 physical text difference (`FR` crops already hashed); medium uncertainty on which classic element rule (`生扶` vs. `比和` at `辰戌丑未` Earth seats vs. `巳午` Fire generating Earth) the Owner prefers under `Q-SZ-EXT`.
8. **Required Owner action:** Reply on GitHub:
   - Keep `寅`-only: `OD-CT13-03 Option A: keep P2-XIANGSHENG-ZHI restricted to branch Yin (寅) and hold phu_the:thien_phu unless W1 Zi Wei co-host pair is submitted separately.`
   - Authorize extending `相生`: `OD-CT13-03 Option B: authorize preparing an OPEN:XIANGSHENG-LEFT decision spec for Thiên Phủ (Fire branches Ty/Ngo vs Earth seats) while preserving W1-R09/R10 Zi Wei pair and B3 late-marriage witness difference visibly.`

---

### `OD-CT13-04` — Liêm Trinh × Thiên Di `兇殺`, `三方` Zone & Mortality Tail Safety (`thien_di:liem_trinh`, `Q-XIONG`)

1. **Exact question requiring resolution:** In `J2:693` (`加羊陀並三方有兇殺死於外道`), should the project define a closed operand set for bare `兇殺` (`OPEN:SHA-UNDEFINED` / `Q-XIONG`) and authorize `三方` (`host + +/-4 trine palaces`) evaluation (`OPEN:SET-OUTSIDE-PALACE`), OR leave `thien_di:liem_trinh` permanently `UNRESOLVED`/held given `OD-INTERP-01` mortality-prediction sensitivity?
2. **Affected records and identifiers:** Cell `thien_di:liem_trinh` (`BOD`); also touches `OPEN:SET-OUTSIDE-PALACE` on `tu_tuc:thai_duong` (`J2:604` `照`) and `OPEN:SHA-UNDEFINED` (`Q-XIONG`) in [`inventory.generated.json`](../../../../knowledge/research/chinhtinh-domain-blockers-2026-11-15/inventory.generated.json).
3. **Relevant source evidence:** `J2:693` (`廉貞出外通達近貴，在家日少，貪狼同鬧中立腳，七殺同在外廣招財，天相同動中則吉，加羊陀並三方有兇殺死於外道`), reciprocal `J2:696`, `J2:698`, `J2:700`; [`P2-SETS.ai-delegated.v2.json`](../../v2/P2-SETS.ai-delegated.v2.json) (`P2-SHA` left `兇殺` unresolved; `P2-KIAN` is active).
4. **Contradictions and alternative interpretations:**
   - Undefined `兇殺`: could mean `Tứ Sát` (`擎羊陀羅火星鈴星`), `Six Malefics` (`Tứ Sát + Không Kiếp`), or wider malefics (`化忌`/`Thiên Hình`/`Kiếp Sát`). Because the tail says `死於外道` ("die on an outside road"), under-defining `兇殺` could falsely suppress an adverse exclusion on a chart carrying `Hỏa Tinh` or `Không Kiếp`.
   - `天相同動中則吉` (`J2:693`) vs. `J2:698` (`廉貞同加羊陀火鈴招是非小人不足`) shows reciprocal malefic-tail asymmetry.
5. **Consequences of each possible decision:**
   - **Option A (Permanent UNRESOLVED hold):** `thien_di:liem_trinh` remains blocked; zero risk of mis-scoping a mortality tail.
   - **Option B (Define `P2-SANFANG` for `三方`, keep `兇殺` conservative/UNRESOLVED for positive matching):** Allows honest chart disclosures without ever suppressing the `死於外道` warning arm when any trine malefic appears, though positive limbs exclude trine-malefic charts conservatively.
   - **Option C (Define `P2-SANFANG` + conservative closed `兇殺` union + mandatory `OD-INTERP-01`/`OD-INTERP-02` non-certainty mortality disclaimer + W1 `v2_f0015` Liêm Trinh verification):** Unblocks domain layer for favourable co-host/opening readings while keeping strict exclusion + full un-euphemised classical attribution and anti-fatalism warning.
6. **Recommended decision with reasoning:** **Option C** (subject to strict widest conservative exclusion union and W1 `v2_f0015` plate verification) if 163/168 completion is desired, OR **Option A** if Owner prefers no new operand inference on mortality tails. Either way, `OD-INTERP-01` ("never make a certain mortality prediction") and `OD-INTERP-02` ("never hide/euphemise unfavourable fate readings") remain mandatory hard constraints.
7. **Confidence and unresolved uncertainty:** High confidence on policy boundary; W1 `v2_f0015` Liêm Trinh characters need visual check alongside the already-captured Thiên Phủ columns; classical lexical scope of `兇殺` across Quanshu remains interpretive rather than explicitly enumerated in `J2:693`.
8. **Required Owner action:** Reply on GitHub:
   - Hold permanently: `OD-CT13-04 Option A: keep OPEN:SHA-UNDEFINED (Xiong Sha) and OPEN:SET-OUTSIDE-PALACE (San Fang) unresolved for thien_di:liem_trinh.`
   - Prepare bounded mortality-safe spec: `OD-CT13-04 Option C: authorize preparing a closed conservative P2-SANFANG and Xiong Sha (Six Malefics + Hoa Ky candidate alternatives) decision spec with mandatory OD-INTERP-01 anti-fatalism and OD-INTERP-02 fidelity guards after W1 v2_f0015 inspection.`

---

### `OD-CT13-05` — NAJ W1 Textual Repairs for `SOURCE_LIMITED` Cells (`quan_loc:thien_dong` & `thien_di:thien_phu`)

1. **Exact question requiring resolution:** Once human paleographic verification (`expertVerified: true`) is recorded on `NAJ W1` plates `v2_f0019.jpg` (`HQ-01 / W1-J4-QUANLOC-THIENDONG`) and `v2_f0015.jpg` (`W1-J4-THIENDI-HUYNHDE`), may candidate units adopt W1's witness readings (`J2:743` without `太陽/昌曲/科/天姿/胥更` using `CSI-D-055` closure; `J2:694` reading `貴人扶持 / 同紫微發福` using `OD-TEXT-J2-694-FUCHI`), while keeping all B3/WS2 variants visibly disclosed in `sourceExplanationVi`/`relationNoticeVi`?
2. **Affected records and identifiers:**
   - Cells (`2`): `quan_loc:thien_dong` (`SL`), `thien_di:thien_phu` (`SL`).
   - Registry & Specs: [`QUAN_743_ANALYSIS.md`](../../../../knowledge/research/independent-source-research-claude/QUAN_743_ANALYSIS.md), [`NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md`](../W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md), `CSI-D-055` (pending in [`p2Palaces.js`](../../../../../backend/src/knowledge/semantics/interpretationV3/p2Palaces.js)), `w1_shisi_A.txt#L115`, `P2:tu_vi:thien_di:1` (released).
3. **Relevant source evidence:**
   - `quan_loc:thien_dong`: `v2_f0019.jpg` (`743ff61ab937…`), FR controls `W1-R12..R18` (`太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論`), reciprocal `J2:752` (`天同同權貴不小`).
   - `thien_di:thien_phu`: `v2_f0015.jpg` (`2bb7f6e5b465…`), 4 internal `J2` `扶持` controls (`J2:688`, `J2:692`, `J2:704`, `J2:705`), reciprocal released `P2:tu_vi:thien_di:1`, and W1 solo verse [`w1_shisi_A.txt#L115`](../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt#L115) (`天府若居遷動位`).
4. **Contradictions and alternative interpretations:**
   - Both cells rely on Ming woodblock `NAJ W1` to resolve downstream WS2/iztro corruptions; within `W1` `v2_f0019`, `太陰同` repeats twice (`…太陰同加權祿吉美…太陰同陷宮胥吏論`).
   - Human verification `expertVerified` is currently `false` across all NAJ plates.
5. **Consequences of each possible decision:**
   - **Option A (Authorize W1 textual-witness repair rule conditional on human `HW-*` sign-off + B3 variant disclosure):** Unblocks the 2 highest-readiness `SL` cells (`155 -> 157/168` ceiling after authoring, `CSI-D-055` allowlist closure, review, and release) without needing new D-3 Tứ Hóa rulings on `quan_loc:thien_dong`!
   - **Option B (Restrict strictly to unamended B3 `derived-juan2.txt`):** Both cells remain `SOURCE_LIMITED` (`thien_dong` stays tangled with B3 `科權祿`, `thien_phu` remains blocked by comma `扶，持`).
6. **Recommended decision with reasoning:** **Option A (strictly conditioned on human `HW-*` sign-off first).** Evidence convergence is exceptionally strong (internal `J2` `扶持` controls 4/4, reciprocal `J2:752`, and already-released `P2:tu_vi:thien_di:1`), yet `RELEASE_GOVERNANCE_V2.md` and the W1 disposition packet rightly forbid substituting AI visual inspection for human paleographic sign-off.
7. **Confidence and unresolved uncertainty:** High paleographic evidence quality on W1-R13..R18 (`吏/梁`) and `扶持` compound; human sign-off (`HQ-01`, `W1-J4-THIENDI-HUYNHDE`) and exact boundary of repeated `太陰同` in `J2:743` remain open until signed off.
8. **Required Owner action:** Reply on GitHub (after or alongside scheduling human plate verification):
   - Approve W1 repair rule subject to human sign-off: `OD-CT13-05 Option A: authorize W1 witness-based repair rules (CSI-D-055 for quan_loc:thien_dong; OD-TEXT-J2-694-FUCHI for thien_di:thien_phu) conditional on human paleographic sign-off of v2_f0019.jpg and v2_f0015.jpg and full visible disclosure of B3 variants.`
   - Reject W1 overrides: `OD-CT13-05 Option B: remain strictly bounded to B3 derived-juan2.txt wording; keep both SL cells blocked.`

---

### `OD-CT13-06` — 5 Own-Entry-Absent Cells (`tai_bach:that_sat`, `phuc_duc:thien_luong`, `dien_trach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`)

1. **Exact question requiring resolution:** Where `J2` (`卷之四`) and `NAJ W1` woodblock plates independently confirm zero standalone own-entries (`0` own-entries across 14 audited corpus artifacts), should the catalog maintain strict own-entry neutral-unavailable (`OD-UX-01`, keeping these `5` cells `NO_ENTRY`/`SOURCE_LIMITED` while `6/12` reciprocal pairs already serve on host stars), OR authorize opening a `卷一` Q&A domain contract (`dien_trach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`)?
2. **Affected records and identifiers:**
   - Cells (`5`): `tai_bach:that_sat` (`SL`), `phuc_duc:thien_luong` (`NS`), `dien_trach:that_sat` (`NS`), `tat_ach:tham_lang` (`NS`), `tat_ach:thien_luong` (`NS`).
   - Reciprocal `J2` lines (`12`): `J2:635`, `639` (`P2:vu_khuc:tai_bach:1` released), `642`; `J2:791` (`P2:thien_co:phuc_duc:1` released), `792`, `796` (`P2:thien_dong:phuc_duc:1` released); `J2:770` (`P2:vu_khuc:dien_trach:1` released), `772` (`P2:liem_trinh:dien_trach:1` released); `J2:668`, `670` (`P2:liem_trinh:tat_ach:1` released); `J2:666`, `669`.
   - `卷一` Q&A leads: [`qa-that_sat-excerpt.txt#L3`](../../../../knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt#L3), [`qa-tham_lang-excerpt.txt#L3`](../../../../knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt#L3), [`thien-luong-tat-ach-j1/README.md`](../../../../engineering/release-preparation/thien-luong-tat-ach-j1/README.md).
3. **Relevant source evidence:** All 12 `J2` reciprocal lines verified with LF SHA-256 digests in [`chinh-tinh-final-13-evidence.v1.json`](./chinh-tinh-final-13-evidence.v1.json); `NAJ W1` plate absence verified in [`NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md`](../W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md) §3.4.
4. **Contradictions and alternative interpretations:**
   - Using reciprocal co-host lines alone under `that_sat`/`thien_luong`/`tham_lang` still leaves solo placements empty (`0` solo classical text in `J2`), creating false completeness unless explicitly restricted to co-host views (already served on host stars!).
   - Opening `卷一` Q&A (`Option B`) adds new undefined domain operands (`刑囚`/`會` for `that_sat`; `暗殺`/`交並` for `tham_lang`; semantic scope of `豐餘` vs. adverse `J2:666`/`669` disease limbs for `thien_luong`), plus requires W1 `卷一` plate verification and full `問天梁` capture.
5. **Consequences of each possible decision:**
   - **Option A (Recommended — Keep J2/W1 own-entry boundary & OD-UX-01 neutral-unavailable):** Maintains honest classical silence (`163/168` J2 ceiling; zero fabricated prose; users inspecting co-hosted charts still see released readings on the partner host star for `6/12` J2 pairs).
   - **Option B (Authorize `卷一` Q&A contract scoping + full `問天梁` capture):** Raises theoretical max across J2+J1 leads from `163/168` to `166/168`, requiring W1 `卷一` plates + 3 new operand rulings.
   - **Option C (Not recommended — Cross-index reciprocal co-host units onto secondary stars):** Explicitly requires a new `OD-UX-01` policy exception and does not cover solo stars in those cells.
6. **Recommended decision with reasoning:** **Option A**, reserving `Option B` as an explicit low-priority future classical expansion once `163/168` J2 cells and supporting campaigns are stabilized. Honoring classical textual boundaries prevents inflating coverage artificially.
7. **Confidence and unresolved uncertainty:** **High** (`VERIFIED`) for J2 & W1 `卷之四` absence and `6/12` reciprocal host coverage; full `問天梁` `卷一` text outside the 2 captured `疾厄` strings remains uncaptured in committed files.
8. **Required Owner action:** Reply on GitHub:
   - Confirm bounded silence (Recommended): `OD-CT13-06 Option A: retain SOURCE:NO_ENTRY / SOURCE_LIMITED neutral-unavailable (OD-UX-01) across the 5 J2/W1 own-entry-absent cells; keep reciprocal co-host readings served on their own J2 host stars.`
   - Open J1 Q&A research track: `OD-CT13-06 Option B: authorize preparing W1 Juan 1 verification and a J1 Q&A operand contract for dien_trach:that_sat, tat_ach:tham_lang, and tat_ach:thien_luong.`

---

## 4. Verified Coverage Baseline vs. Conditional Post-Decision Ceilings

*(Strict separation per governance rules: projections below require explicit Owner adoption, authoring, compilation, witness testing, and independent AI editorial review — **none** is an active release or guarantee of approval.)*

| Stage | Chính Tinh Cells | Delta | Gate Required |
|---|---:|---:|---|
| **Current Verified Baseline (`origin/main` `7dea1dd0`)** | **`155 / 168`** | `—` | Active today (`v3-release.v1.json`: `218/229` RELEASED) |
| Post-`OD-CT13-05` + Human `HW-*` Sign-Off + Review | Up to `157 / 168` | `+2` | Human verification (`HQ-01`, `W1-J4-THIENDI-HUYNHDE`) + `CSI-D-055` + Owner `OD-CT13-05 Option A` |
| Full J2 Domain Ceiling (`OD-CT13-01..05` Adopted + Reviewed) | Up to `163 / 168` | `+8` | Owner choices on `OD-CT13-01..05` + `MDC-D3/1#D3-HUA-AGREE` / `J2:604-LEFT` + reviews |
| Theoretical J2 + J1 Q&A Max (`OD-CT13-06 Option B`) | Up to `166 / 168` | `+3` | W1 `卷一` plates + `問天梁` J1 capture + new J1 Q&A domain contracts |
| Remaining Truly Absent Cells (`tai_bach:that_sat`, `phuc_duc:thien_luong`) | `168 / 168` only if external/D-8 exception | `+2` | External edition or `OD-UX-01` co-host exception (`NOT` recommended) |
