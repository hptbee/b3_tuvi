# Phase 5A Independent Primary Doctrinal Analysis (`OD-DEL-CARBON-PHASE5A-01` / `PHASE5A-DOCTRINAL`)

- **Role & Attribution Note:** `PRIMARY_ANALYSIS` compiled in Antigravity Orchestrator primary session `4b439f51-c831-4dee-b2a7-ee3fd1549918` (active `inherit` model in this Antigravity workspace) synthesizing direct source/catalog inspections across research sessions `4b47061145d3aba84aae27a596d72ecb` (C1–C2), `e0efa629819b1f19bbfefaa2d273e077` (C4–C5), and `49c3449aecc9840c76c93bbc0082b8fc` (C3–C6), reconciled with tightening corrections from independent adversarial session `024a44cb30a6b1e3906d2c4b05b9f5c7`. *Truthfulness note:* dedicated `gemini-4-carbon-high` API header binding for downstream `delegatedRecordProblems` (`agentId` `/^a[0-9a-f]{16}$/` & editorial release under `b3-release-policy/3`) remains preserved cleanly as a prerequisite in Batch 2–4 / Scope-006 formal activation.
- **Target Pin Path:** `docs/planning/adoption/records-2026-12-13/PHASE5A-DOCTRINAL.primary-analysis.md`
- **Verified Clean Baseline on Checkout:**
  - Branch `anti1/p5a-domain-authority-and-neon-handoffs` atop `origin/main` `9a1f4c9d` (post-PR `#1097`, advancing past `6363221b`).
  - `V3_DOMAIN_AUTHORITY_BASE`: `57eee2073cd44fc8c19cfb8aad15f92f2804af3f` (`v3Runtime.js:23`).
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `fd6c5e1ad851531c5b3273fdcfc70be535bb4759` (`v3Runtime.js:34`, `publishedAuthority.js:24`), pinning `AUTHORITY_V2.genesis.json` + `scope-001..005` (`53` unique V2 keys directly verified in `docs/planning/adoption/v2/AUTHORITY_V2.*.json` alongside V1 baseline; `CURRENT_STATUS.md:36` cites `54` active keys, `24` SHA-256 pins in `adoptionPins.v2.json`).
  - Canonical `v3-release.v1.json` (LF SHA-256 `2164e9a5058dac127b73be801241df2ca9e9795375b0f8d6af827ff032ddbec8`, rebuilt in PR `#1097`): **`1,236 / 1,247` `RELEASED`** (`11` `WITHHELD`, `1,197` runtime-authorized, `168/168` Major [`160` explicit + `8` derived], `926/926` reachable Supporting [`124` explicit / `169` units + `802` active derived + `22` unreachable], `10` publicly released P3 formations, `14/14` general Major, `79/79` general Supporting). `ai-release-ledger.json` LF SHA-256 `ab3aad68d2aa9064c7ba656c458e5043a44aaa1cb6690e2c6ce10b64a86986c6`.

---

## 0. Mandatory Fail-Closed Governance Invariants

1. **Architectural Add-Only Constraint (`authorityV2.js:68-96`, `contracts.js:531`):** `AUTHORITY_V2` scope extensions cannot widen `scope-001..005` in place, and every decision suffix ID in `ALL_DECISION_KEYS` must be globally unique (`DECISION_ID_NOT_UNIQUE`). Neither `MDC-D2P3/1#D2P-3` nor `MDC-D3/1#L-10` may be reused or expanded in place; all Phase 5A new contract keys MUST carry fresh contract IDs (`MDC-SCOPE006-FORM/1`, `MDC-D4-SUMMARY/1`, `MDC-D5-MENH-STRUCT/1`, `MDC-D7-ASSESS/1`) and globally unique decision IDs inside `AUTHORITY_V2.scope-006.json` under `OWNER-DELEGATION-2026-12-13` via Owner-merged adoption PR (`Adoption PR A`) + base-move PR (`Base-Move PR B`).
2. **Zero Automatic Editorial Releases:** Substantive domain selection authorizes zero public units; every new or modified unit requires clean registration plus independent `b3-release-policy/3` (`carbon-high-editorial` `gemini-4-carbon-high`, `hydrogen-high-editorial`, or `gemini-4-carbon-medium` on escalation) digest-bound review.
3. **Non-Delegable Holds Preserved Untouched:** `GATE-PLATE-NAJ-03` (`expertVerified: false`), `OD-RIGHTS-WIKISOURCE-02` (`rights: "UNRESOLVED"`), `GATE-HIST-AUTH-04` (`sourceAuthentication: "UNRESOLVED"`), `OD-SRC-TB-01` (zero new *Tân Biên* text), Class D *Trung Châu* / *Khâm Thiên* print unavailability, `Docker DEFERRED`, and `M0/M1 DEFERRED`.
4. **Doctrinal Policy Locks (`OD-INTERP-01/02`, `OD-UX-01`, Domain Contract):** No softening of adverse or mortality/moral motifs (`OD-INTERP-02`), `scoring: "NONE"`, `netting: false`, `winner: null`, `governs != occupies`, `Mệnh != Thân`, `borrowedStarsMutateOccupancy: false`, `datedEventProblems() === 0`, competing schools non-merged.

---

## 1. Workstream C1 — Scope-006 Substantive Ambiguity Resolutions (`9` Keys + `D-5` Boundary)

> **Cross-Cutting Backend Wiring Blockers Blocking ALL `Scope-006` Evaluations Today (`scope006FormationReadiness.js`, `d2FormationAuthority.js`, `definitions.js`, `leaves.js`, `v3ChartReadings.js`):**
> 1. `d2FormationAuthority.js:154,172` reads `definition.readings` & `exclusions` ONLY (never `definition.condition` / `schoolProfiles` used by all `catalogW1Ext.js` formations), hard-blocks `brightness`, `tu_hoa`, `marker`, `undefined_set`, `unresolved`, `convention:*`, non-empty `qualifiers`, `conflictHold`, `evidenceHolds`, `no_major`, and `usage !== 'source_bound'`, and hardcodes `isD2P3Tier1Allowed` to `{FD-V07A, FD-V12A, FD-V55A}`.
> 2. **CRITICAL `stars_in_zone ['hoa_loc']` `D-3` Bypass:** `catalogW1Ext.js:3551,3565` (`dinggui-25`) encodes `"op": "stars_in_zone", "starIds": ["hoa_loc"]`, and `leaves.js:53-58` (`starsInZoneLeaf` -> `scope006FormationReadiness.js:1040`) reads `palace.stars` (`starCatalog.js:30-33`) without checking `D-3` or blocked-op gates. `d2FormationAuthority.js` and `leaves.js` MUST forbid `tu_hoa` star IDs inside `stars_in_zone` unless gated through `D-3`.
> 3. `definitions.js:20-36` (`ALLOWED_LEAF_KEYS`) omits `EXT-01..EXT-10` (`relative_offset_branch`, `tu_hoa_on_star`, `birth_stem`), and `catalogV1.js:238` `TRUSTED_FORMATION_DEFINITIONS` omits `FORMATION_DEFINITIONS_W1_EXT_33`.
> 4. `scope006FormationReadiness.js` simulator discrepancies: (a) `ALLOWED_SIM_GATE_KEYS` (`:149-164`) declares `d2p3AllowedReadings`, `d2p5ConventionAssignment`, `ext07Direction` without reading them in `evaluateCandidateSimulated` (`:1155-1275`); (b) `:865-877,881,967` bypass 5-profile `D3_PROFILE_ORDER` unanimity for non-`hoa_loc` `tu_hoa` and ALL `tu_hoa_on_star`/`one_per_palace`; (c) `:1194-1197` unconditionally downgrade `APPLIES -> UNRESOLVED` (`QUALIFIER_UNRESOLVED`) on non-empty `def.qualifiers`; (d) `:1219-1274` (`def.condition` / `def.schoolProfiles`) skip qualifiers, `closedEvidenceFor`, `evidenceHolds`, `simGates.d2Struct`, and `d2p3AllowedReadings`; (e) `NON_GATING_PREFACE_LABELS` (`:96-99`) only lists `combo_36` and `combo_33`.
> 5. **`v3Inputs.js` / `v3Runtime.js` / `v3ChartReadings.js` mismatches:** All 21 Bucket B + 5 Wave-4 candidates carry invalid `"SCOPE-006#..."`/`"BEYOND_34#..."` `servedUnder.decisions` strings (and Bucket A omits `D2P-7`/`d3AdoptionRecordSha256`) vs `v3Runtime.js:82` `sortedEqual`; `v3Inputs.js:2683-2708` ignores `c.servedUnder`; and `v3ChartReadings.js:26` filters `s.category === 'chinh_tinh'`, silently hiding `phu_tinh`/`tu_hoa`-hosted peer formations (`combo_36`, `combo_33`, `dingpin-08`, `dinggui-22`, `dinggui-25`, `patterns-21`, `patterns-27`, `combo_58`).

### 1.1 `D2P-3` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-D2P3-EXT`
- **Scope & Mechanism:** `REQUIRES_OWNER_DECISION` under `OWNER-DELEGATION-2026-12-13` + `AUTHORITY_V2.scope-006.json` (`D2-R2` forbids silent school winners; `MDC-D2P3/1#D2P-3` stays immutable at `{FD-V07A, FD-V12A, FD-V55A}`).
- **Committed Passages & Ambiguities (`12` Bucket B candidates):**
  - `combo_01` (`FD-01`, `definitions.js:74-98`, `tu-phu-dong-cung/span.txt:1-2`): `REVIEW_A` includes `exclusion: undefined_set('Sát')` vs `REVIEW_B` `null`; `readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT'`.
  - `combo_06` (`FD-P3-06`, `catalogV1.js:50-68`): `decisions/minh-chau-xuat-hai.json` records `formulaComparison: 'CONFLICT'`.
  - `combo_15` (`W3-GATED-01-COMBO_15`, `catalogW1Ext.js:54-205`): `w1_shisi_A.txt:90-92` (`身命逢之... 三方科祿拱`, omits `Quyền`) vs `w1_tongyuan_E.txt:77` (`科權祿... 辛癸人上格丁己次之丙戊主困`).
  - `combo_19` (`FD-P3-19`, `catalogV1.js:95-117`): `evidenceHolds: ['ANCHOR_NOT_SOURCE_STATED', 'SUPPLEMENTARY_LOCATOR_NEEDS_FRESH_REVIEW']` on `loc-ma-giao-tri/span.txt:1` vs `q3-t1-ma.txt:1,14-15` `3.30 Thiên Mã`.
  - `combo_25` (`FD-P3-25`, `catalogV1.js:119-141`, `loc-phung-xung-pha/span.txt:1-2`) & `dingfu-03` (`W3-PURE-06-DINGFU-03`, `catalogW1.js:308-355`, `w1_dingju_C.txt:30`): bare `"Lộc"`/`"祿"` (`R-LOC-TON` vs `R-HOA-LOC`; `combo_25` also carries `formulaComparison: 'CONFLICT'`).
  - `combo_27` (`FD-P3-27`, `catalogV1.js:143-161`): `formulaComparison: 'PARTIAL'`.
  - `patterns-21` (`W3-DISP-20-PATTERNS_21`, `catalogW1Ext.js:3279-3345`, `w1_tongyuan_E.txt:159`, companion `w1_shisi_A.txt:21-25`) & `patterns-27` (`W3-DISP-21-PATTERNS_27`, `catalogW1Ext.js:3347-3415`, `w1_tongyuan_E.txt:151`, companion `w1_shisi_A.txt:30-34`): `conflictHold.disputed: true` over identical `flank_split` ASTs.
  - `dinggui-08` (`W3-DISP-22-DINGGUI_08`, `catalogW1Ext.js:3417-3503`, `w1_dingju_C.txt:38` `"祿馬佩印〔馬前有祿印星同宮是也〕"`): both `+1` (`1,512/518,400`) and `-1` (`864/518,400`) are reachable; **blocking divergence (`CW-62`)**: catalog `[thien_ma+thien_tuong]@menh + [loc_ton|hoa_loc]@±1` vs candidate/witness `thien_ma@menh + [loc_ton+thien_tuong]@menh+1`.
  - `dinggui-25` (`W3-DISP-23-DINGGUI_25`, `catalogW1Ext.js:3505-3622`): W1 internal duality `w1_gusui_G.txt:118-119` (`nhị hợp`, `6,768`) vs `w1_shisi_A.txt:13` (`Thiên Cơ Hóa Lộc` @ `Mão` co-residence, `3,024`).
  - `dingfu-02` (`W3-DISP-24-DINGFU_02`, `catalogW1Ext.js:3624-3779`): `W1_QUANSHU` (`w1_dingju_C.txt:29`, `14,400` states) vs `TRUNG_CHAU` (`w1_tongyuan_H.txt:53` `"日月夾財加吉曜不權則富〔如財帛宮在未天府星守日 / 在午月在申夾財是也〕"`, `2,880` states, carrying `加吉曜` `undefined_set`); companion verse in *Thái Vi Phú* (`w1_gusui_G.txt:210`), NOT *Cốt Tủy Phú*.
- **Selected Narrowest Defensible Option (`S6-D2P3-EXT`):**
  1. Key lifting strictly by `(definitionId, definitionDigestV1)` allowlist preserving `D2-R2` (`winner: null`).
  2. Authorize identical-AST disputed pairs `patterns-21` & `patterns-27` (with explicit D-6 / Hỏa-Linh disclosures + `w1_shisi_A` source pinning) and `dinggui-25` (disclosing `nhị hợp` + `shisi_A:13` after closing `stars_in_zone` `D-3` bypass).
  3. Authorize `dingfu-02` **strictly as `CONTESTED`** (`W1_QUANSHU` vs `TRUNG_CHAU`, `winner: null`) after fixing `anchors: ['menh','tai_bach']`, *Thái Vi Phú* attribution, `w1_tongyuan_H:53` pin, and `加吉曜` non-gating disclosure (`S6-D2P7-PREFACE`).
  4. Resolve bare `"Lộc"` (`dingfu-03` v2): adopt `Lộc Tồn` primary match (`W3-PURE-06-DINGFU-03`) with explicit mandatory competing `Hóa Lộc` disclosure after replacing placeholder `servedUnder`, re-pinning `v2` in `v3Inputs.js:2626`/`v3Policy.js:191`, and cleaning `scope006FormationReadiness.js:437` (`combo_25` stays held on `R-LOC-TON` vs `R-HOA-LOC` + `CONFLICT`).
  5. Keep `dinggui-08` (`CW-62`), `combo_19` (`evidenceHolds`), `combo_15` (`than`/`menh` & unsourced exclusion AST defects), `combo_01`, and `combo_06` held until their specific preconditions close.

### 1.2 `D2P-5` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-D2P5-HOIHOP`
- `combo_27` (`FD-P3-27`): `Kình Dương = Lộc Tồn + 1` and `Đà La = Lộc Tồn - 1` guarantee **`tam_hop` (`{0,+4,+8}`) = `0/518,400`**, making `tam_phuong_tu_chinh` the **sole mathematically satisfiable** interpretation (still held on `D2P-7` + `OD-INTERP-02`).
- `combo_03` (`FD-06`): Both `tam_hop` and `tam_phuong_tu_chinh` are satisfiable (`COMBO_03-POS-1` fits inside `tam_hop`). Selecting `tam_phuong_tu_chinh` is a pure Owner doctrinal choice with mandatory `tam_hop` disclosure and a discriminative `Thiên Di` near-miss witness. Keep `CONV-CHIEU-ZONE` and `CONV-HOP-CHIEU-ZONE` strictly `UNAPPROVED`.

### 1.3 `D2P-7` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-D2P7-PREFACE`
- Separate laudatory non-gating prefaces (`combo_36` `"nhiều sao sáng sủa tốt đẹp"`, `combo_33` `"Cung Mệnh sáng sủa tốt đẹp"` — zero closed list invented; disclosed in `conditionVi`) from breaking/benefic `undefined_set` clauses (`combo_01 REVIEW_A` `vô Sát`, `combo_27` `nhiều sao xấu xa ác độc`, `combo_06/09` `Q-19.5` `Sát/Bại tinh`, `dinggui-01` `吉星`, `dingfu-02` `w1_tongyuan_H:53` `加吉曜`). Authorize allowlisted prefaces on `combo_36`, `combo_33`, and optional disclosed non-gating caveat on `dingfu-02`'s `加吉曜` if Owner approves; forbid `dinggui-01`'s hardcoded 7-star substitution unless explicitly ratified.

### 1.4 `D2P-8` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-D2P8-OPS`
- Reject global `D2P-8` unlock; decompose into per-extension gates: route `D-3` natal formations via `S6-D3-NATAL` (5-profile `D3_PROFILE_ORDER` unanimity), adopt deterministic `EXT-01` (`'than'`, labeled `Thân != Mệnh`, fixing `dingpin-05` closed gate & `combo_15` `than`/`menh` mismatch), `EXT-04` (`birth_stem`), and `EXT-08` (`tu_hoa_on_star` with 5-profile unanimity), and require explicit Owner rulings for `S6-D1-MENH`, `S6-SP01-KONG`, `S6-EXT07-OFFSET`, and `D2P-6` (`Q-19.5` strictly as non-gating `DIMINISHES` caveat with `scoring: "NONE"`, `netting: false`, never suppressing unfavorable clauses).

### 1.5 `D-1` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-D1-MENH`
- Narrowly apply `w2-iztro-juan2` brightness exclusively to Mệnh-anchored W1 formation leaves (`dingpin-06` `pha_quan@Mão='H'`, `dinggui-22` `thien_co/thien_luong@Tuất='M'`), failing closed `CONTESTED` on `BR-CONTEST` cells (`Thái Âm Dậu/Tuất/Hợi`, `Thiên Lương Thân`, `Tham Lang Tứ Mộ`), disclosing `W1` vs `J2`, keeping non-Mệnh formation brightness (`combo_34, 54, 59`) `BLOCKED`, and keeping `D-6` (`patterns-21`) display-only.

### 1.6 `D-3` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-D3-NATAL`
- Apply strict **all-5-profile `D3_PROFILE_ORDER` unanimity across every `tu_hoa`, `tu_hoa_on_star`, `one_per_palace`, and `stars_in_zone ['hoa_*']` leaf (`layer === 'NATAL'` only)**: `hoa_loc` is `10/10` unanimous (`combo_33`, `dingpin-08`, `dinggui-25`, `combo_25 R-HOA-LOC`), while `Canh Khoa/Kỵ`, `Tân Quyền`, `Nhâm Khoa` (+ `Mậu/Quý Khoa`) fail closed `UNRESOLVED` whenever decisive (`combo_15`, `combo_44`, `dinggui-22`). `MDC-D3/1#L-10` and `tuHoaMap.json` remain untouched.

### 1.7 `SP-01` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-SP01-KONG`
- Narrowly authorize `target`-palace `(Tuần || Triệt || Địa Không)` ONLY when `markersKnown === true` for `combo_45`, `dinggui-01`, and `dingpin-01` (disclosing `Thiên Không` and `Tuần`/`Triệt` distinctions); route `Q-19.5` markers via `D2P-6` non-gating caveat; keep `D5`'s `5,090` `Tuần/Triệt` `tu_tuc` states `UNRESOLVED`.

### 1.8 `EXT-07` -> Proposed Key `MDC-SCOPE006-FORM/1#S6-EXT07-OFFSET`
- Authorize non-zero mod-12 `relative_offset_branch` in `definitions.js`/`d2FormationAuthority.js` per audited definition, keep `dingfu-02` `CONTESTED`, and **hold `dinggui-08` blocked** pending explicit Owner adjudication between `[馬+印]@Mệnh + 祿@±1` vs `馬@Mệnh + [祿+印]@+1` and `+1` (`1,512`) vs `-1` (`864`), followed by AST/candidate/witness alignment.

### 1.9 `D-5` Boundary Confirmation (`OUT_OF_SCOPE_KEEP_WITHHELD`)
- `0 / 24` Bucket A+B formations depend on `D-5` (`combo_32` sits in Bucket C). `D-5` remains `OUT_OF_SCOPE_KEEP_WITHHELD` in Scope-006.

---

## 2. Workstream C2 — Complete 29-Formation Dispositions (`24` Bucket A/B + `5` Wave-4 Bucket C)

Reconciled with independent adversarial review (`0` immediately `ELIGIBLE_AFTER_ADOPTION` under current Scope-005 & unamended candidate/registration bytes; `0` double-counting, `0` omissions, `0` `REJECTED`):

- **`ELIGIBLE_AFTER_ADOPTION` (`0`):** None today; `dingfu-03` is the nearest-ready candidate once `"SCOPE-006#BARE-LOC-LOC-TON"` is replaced, `v3Inputs.js:2626`/`v3Policy.js:191` re-pin v2, `scope006FormationReadiness.js:437` is cleaned, and Owner `Scope-006` adopts `S6-D2P3-EXT` bare-`Lộc`.
- **`REQUIRES_OWNER_DECISION` (`17` = `3` Bucket A + `11` Bucket B + `3` Wave-4 Bucket C):**
  - *Bucket A (`3`):* `combo_36` (`S6-D2P7-PREFACE` + `servedUnder` + `v3Inputs`), `combo_33` (`S6-D2P7-PREFACE` + `S6-D2P8-OPS` + `S6-D3-NATAL` + `d3AdoptionRecordSha256` + `v3Inputs`), `dingpin-08` (`S6-D2P8-OPS` + `S6-D3-NATAL` + `catalogW1Ext.js` runtime promotion + `d3AdoptionRecordSha256` + `v3Inputs`).
  - *Bucket B (`11`):* `combo_01` (runtime `UNRESOLVED`), `combo_03` (`S6-D2P5-HOIHOP` + `Thiên Di` witness), `combo_06` (`Q-19.5` + `S6-D2P3-EXT`/`D2-R2` + `:1194-1197` fix), `combo_09` (`Q-19.5` + `:1194-1197` fix), `combo_25` (runtime `UNRESOLVED`), `dinggui-22` (`S6-D1-MENH` + `S6-D3-NATAL` + 5-profile fix), `dingfu-02` (`S6-D2P3-EXT` `CONTESTED` + `S6-EXT07-OFFSET` + `S6-D2P7-PREFACE` `加吉曜` + *Thái Vi Phú* `w1_gusui_G:210` & `w1_tongyuan_H:53` pin + `anchors: ['menh','tai_bach']`), `dingfu-03` (`S6-D2P3-EXT` bare-`Lộc` + v2 re-pin), `dingpin-01` (`S6-SP01-KONG` + `S6-D2P8-OPS`), `dingpin-05` (`S6-D2P8-OPS` `EXT-01` + closed-gate fix), `dingpin-06` (`S6-D1-MENH` + `S6-D2P8-OPS`).
  - *Wave-4 Bucket C (`3`):* `combo_05` (`PROOF-09` + `S6-D2P3-EXT` + `Q-19.5`), `combo_11` (`S6-D2P3-EXT` + `Q-19.5`), `combo_38` (`PROOF-09` + `FD-V38B` + `Q-19.5`).
- **`REQUIRES_EDITORIAL_REVISION` (`6` Bucket B — mandatory source/prose repair BEFORE C3):**
  - *Hard `OD-INTERP-02` repairs (`2`):* `combo_27` (`cu-hoa-kinh-duong/span.txt:2` `"tất thắt cổ hay đâm đầu xuống sông mà chết"` softened in `P0`, plus `S6-D2P5-HOIHOP`/`D2P-7`) and `combo_45` (`w1_tongyuan_D.txt:152` `"腰陀目瞽"` *gù lưng, mù mắt* softened in `P0` + `menh` omitted from `anchors`, plus `S6-SP01-KONG`/`D2P-8`).
  - *Wrong-attribution / out-of-span citation & candidate-AST alignment (`4`):* `combo_44` (`de-ngo-hung-do` wrong *Cốt Tủy Phú* attribution -> **Thái Vi Phú** `w1_gusui_G.txt:217-218` + `w1_tongyuan_D:40` pin + 5-profile `S6-D3-NATAL`), `patterns-21` (unpinned `w1_shisi_A.txt:21-25/29` + `S6-D2P3-EXT`/`D-6` table note), `patterns-27` (unpinned `w1_shisi_A.txt:30-34` + `S6-D2P3-EXT`), `dinggui-25` (unpinned `w1_shisi_A.txt:13` + `COND`/3rd-disjunct alignment + closing `stars_in_zone ['hoa_loc']` `D-3` bypass).
- **`REQUIRES_IMPLEMENTATION_FIX` (`5` = `3` Bucket B + `2` Wave-4 Bucket C):**
  - *Bucket B (`3`):* `combo_15` (`catalogW1Ext.js:108-190` allows `cu_mon` at `'than'` while `tu_hoa`/`exclusion` stay hardcoded on `'menh'`, zero-witness `[Kình,Đà,Hỏa,Linh] + Hóa Kỵ` exclusion, `w1_shisi_A:92` omits `Quyền`, `w1_tongyuan_E:77` `丙戊主困` outcome framing + unpinned `w1_tongyuan_E:77` editorial fix + 5-profile D-3), `dinggui-01` (`catalogW1Ext.js:357-393` `anchors: ['menh','than']` vs `menh`-only AST + hardcoded unapproved 7-star `吉星` list + unpinned *Cốt Tủy/Thông Huyền* prose), `dinggui-08` (**`CW-62` seating divergence** `[馬+印]@Mệnh + 祿@±1` vs `馬@Mệnh + [祿+印]@+1` + `EXT-07`).
  - *Wave-4 Bucket C (`2`):* `combo_57` (`FD-P57` is `unsourced_peer`, omits `如命嫌化忌` `D-3` `hoa_ky`, `hostStarId: "menh_anchor"` fails `v3Runtime.js:176`, `COMBO_57-POS-1` places `hoa_ky` in `Thiên Di` not `Mệnh`) and `combo_58` (`FD-P58` is `unsourced_peer`, matches 100% of `Lộc Tồn @ Mệnh` charts, omits `命嫌化忌` + `Lộc Tồn M/V + 吉星`, `COMBO_58-POS-1` satisfies the auspicious exception).
- **`SOURCE_BLOCKED` (`1` Bucket B):** `combo_19` (`ANCHOR_NOT_SOURCE_STATED` + `SUPPLEMENTARY_LOCATOR_NEEDS_FRESH_REVIEW` on `loc-ma-giao-tri/span.txt:1` vs `q3-t1-ma.txt:1-15` `3.30 Thiên Mã`).

---

## 3. Workstream C4 — Controlled Whole-Chart Synthesis Authority (`MDC-D4-SUMMARY/1`)

- **Live Boundary (`AUTHORITY_V2.scope-005`):** Active `MDC-D4/1#D4-A` + `MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1` unlock private structural Bridges A/B/C (`18` rules: `5` `IMPLEMENTED`, `8` `PARTIAL`, `5` `BLOCKED_BY_GATE`) and `6+1` axes (`b3.controlled-synthesis-axes-6plus1/1`). `D4-TRACEABLE-SUMMARY/v1`, `buildControlledSevenThemesSynthesis`, and `buildPhase4WholeChartIntelligence` (`releasedSynthesisSections.js:2659-3573`) stay `WITHHELD` / `PRIVATE_INTERNAL`.
- **Adversarial & Technical Defects Caught for Neon Remediation:**
  1. `buildPhase4WholeChartIntelligence` (`:3425-3556`) logs `D4_AUTHORITY_UNADOPTED` in `unknownItems` while still returning `ok: true` and running `buildControlledSevenThemesSynthesis` with `traceStatus: 'COMPLETE'`.
  2. `buildControlledSevenThemesSynthesis` (`:2659-3021`): relies on caller flag `incompleteTrace` without scanning `palaces[].groups.unresolved`, skips `(unitId, contentDigest)` / `claimDigest` checks, mixes `'neutral'` into `supportingEvidenceIds` and `'mixed'` into `countervailingEvidenceIds` (`:2933-2934`), emits unreviewed template-interpolated `summaryLinesVi` (`:2958-2959`), and merges/drops `tat_ach` (`SYNTH-AX-07`) across `7` themes vs backend `6+1` axes.
  3. `buildD4TraceableSummary` (`:2099-2104`) runs `verifyUnitClaim` on `[...primaryStructuralThemes, ...supportingEvidence, ...mitigatingAggravatingConditions]` ONLY, skipping `contradictions`, `schoolDifferences`, and `unresolvedGaps` (`:1952-2077`).
  4. `backend/private/integrationHub/m6EvidenceBridge.js:649-657,745-780,817-820` still holds pre-Scope-004/005 `NEVER_ACTIVATED_HOLD_PREFIXES` (`'MDC-D2/'`, `'MDC-D4/'`, `'MDC-D5/'`, `'MDC-D7/'`).
  5. `frontend/src/tuvi/readingLayers.js:64-71,983-1330` (`CANONICAL_SIX_AXES` opposite pairs + client-side heuristics + `targetPosForFn` silent `chart?.menhId` fallback at `:1111`) diverges from backend `6+1` geometry (`SYNTH-AX-01..07`) and lacks `claimId`/`contentDigest` grounding in `ElevenLayerReadingHub.jsx:1403-1458`.
- **Selected Proposal (`MDC-D4-SUMMARY/1#D4-SUMMARY-V1`):** Narrow bounded public projection authorizing traceable structural indexing/grouping of already-released units only (`method: 'NONE'`, `scoring: 'NONE'`, `netting: false`, `winner: null`, `freeFormProseAllowed: false`, `bothSidesKept: true`, `silentDropCount: 0`, `datedEventProblems === 0`, `<= 256 KiB`), enforcing all 5 hardening gates above plus independent `b3-release-policy/3` approval of any fixed static templates.

---

## 4. Workstream C5 — Temporal & Vô Chính Diệu Decisions (`MDC-D5-MENH-STRUCT/1`, `MDC-D7-ASSESS/1`)

### 4.1 `D-5` Vô Chính Diệu (`D5-S2` Mệnh VCD Must Stay Borrowing-Withheld)
- **Classical Source Split (`4` incompatible conventions):** `w1_gusui_F.txt:19` (`命無正曜殀折孤貧`); `w1_juan5a_I.txt:15,18-20` & `w1_tongyuan_H.txt:29` (`財官二宮有吉星拱照` / `二姓延生` / `離祖`); `T1` *Tân Biên* `p.32,53` (`Tuần/Triệt án ngữ` + `Tam Không`); and ONLY `V1 p.18` borrowing `xung chiếu` as `chủ`.
- **Decision (`D5-S2` kept `BLOCKED`/`WITHHELD`):** Refuse `D5-S2` borrowing, `brightnessAtEmptyBranch`, occupancy mutation (`borrowedStarsMutateOccupancy: false`, `oppositeStemBorrowed: false`), `D5-S1b`, and `D5-S3`. Optional bounded **`MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1`** exposes zero-borrowing geometry & 4-school dispute disclosure ONLY, failing closed `TUAN_TRIET_UNCERTAINTY` when Mệnh or Thiên Di carries Tuần/Triệt.

### 4.2 `D-7` Bounded Temporal Structural Assessment (`MDC-D7-ASSESS/1#D7-ASSESS-V1`)
- **Verified Backend Temporal Symbols & Holds:** `d7Temporal.js:65-107` **`D7_DAU_QUAN_BOUNDARY_LOCK`** & `:125-168` **`computeNatalVsAnnualDauQuanBoundary`** (`132/144` Đẩu Quân divergence between natal `§8.35` and `ws2-1963110.txt:57-61`); `DV-1` (`classicalMajor.js:65`) vs `DV-4` `T1 §10.1` (`HW-06`, `HW3-C-01/03/06`, `HW3-B-03`); `Tiểu Vận`, `Đồng Hạn` (`U-12`), `Trúc La Tam Hạn` (`TC-17`), `Nguyệt Hạn`, `Annual Thiên/Nguyệt Đức`, `Lưu Lộc/Kình/Đà`, `ANNUAL_TU_HOA`, `leapDay15` (`72/72`), `1984 UTC+7/8` (`69` days / `1,210` diffs), and `E-4b` Tết vs Lập Xuân (`~2%` civil days) remain unresolved.
- **Concrete Code & Frontend Gaps Identified for Neon:**
  1. `backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js:350,372`: defaults `options?.authority ?? null` (`:372`) and passes `authority = null` to `buildTemporalClauseReadiness` (`:350`).
  2. `frontend/src/tuvi/readingLayers.js:812-975` & `ElevenLayerReadingHub.jsx:1256-1345`: (a) `:957` falsely labels `p.daiHan` as *"khởi từ số Cục tại cung Mệnh"* vs `classicalMajor.js:65` adjacent palace; (b) `buildTemporalDisplayModel` still emits populated `luuThaiTue` & `daiVanParallel.decades` (`held: false`) when `calendarUncertainty.hasUncertainty` is `true` (`hour === 23`, `HOUR_UNKNOWN`, `BOUNDARY_UNCERTAIN`), contradicting `sharedTemporalDisplay.js`; (c) omits `1984 UTC+7/8`, `leapDay15`, and `E-4b` disclosures (plus review whether `sharedTemporalDisplay.js` should extend `leapDay15` to `viewConv` and tighten `E-4b` from disclosure-only to fail-closed).
- **Selected Proposal (`MDC-D7-ASSESS/1#D7-ASSESS-V1`):** Bounded `b3.temporal-assessment/1` (`<= 128 KiB`, `method: 'NONE'`, `scoring: 'NONE'`, `netting: false`, `winner: null`, `datedEventProblemsCount === 0`, requiring active `MDC-D7/1#D7-LN1` + `MDC-D3-TUHOA/1#OD-D3-TUHOA-AB`), strictly keeping all `10` filtered temporal surfaces, `11` `CAT3E` Đẩu Quân + `29` `TEMPORAL_D7_GATED` cells, `Phi Tinh` (`TOPOLOGY_ONLY_NO_SEMANTIC_RULE`), and boundary-uncertain charts fail-closed.

---

## 5. Workstreams C3 & C6 — Editorial Queues & `810` Derived Cells Reassessment

- **C3 Batch 1 (`CLOSED` in PR `#1097` `9a1f4c9d`):** All 4 PR `#1074` trine defects (`V3-QA-348..351` / `REVISIONS-46..47`) closed cleanly (`0` hard failures, `0` new offenders in `v3TrineDisclosure.test.mjs`). `M3:menh:that_sat:19` is already `RELEASED` & served (`fbcde21cba99...`, `OD-THAT-SAT-19-ISOLATED-01`).
- **C6 Promotion-Ready Cells (`2` Supporting — Batch 3 Queue):** `huu_bat:menh` (`derived-juan2.txt:430-431`) and `ta_phu:no_boc` (`derived-juan2.txt:729` limb 2, keeping `獨守旺相` disclosed under `FORBIDDEN_BRIGHTNESS_5_STARS`) — both `TOAN_THU_J2`, clean of external holds, awaiting Neon's additive `EXP-4` (`:2`, keeping frozen `EXP23` `exp23SourceEvidenceSha256: 758cbe28...` untouched) prior to C3 Batch 3 review.
- **C6 `119` Qualifier-Enhanced (`3` Major + `116` Supporting):** `0 / 119` promotable by routine Neon wiring (`76` `GATE-PLATE-NAJ-03`/`GATE-RIGHTS-WIKISOURCE-02`, `15` `D7`-only + `13` `D7+Plate/Rights` + `9` `Quanshu D7+Rights`, `28` domain-cluster sub-gates).
- **C6 `689` Source-Blocked (`5` Major `OD-CT13-06` + `684` Supporting):** Preserved locked without re-researching (`400` `NO_SOURCE`, `171` `OD-SRC-TB-01`, `34` locator-only, `6` Wave-18 `T1`, `13` `BARRED_KV`, `8` `QUARANTINED`, `43` `OD-WANLI-1607-SCHOOL-PROFILE`, `9` `0/518,400` impossible Hao).
