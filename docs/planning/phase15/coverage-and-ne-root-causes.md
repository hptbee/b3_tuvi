# Anti 2 Phase 15 — Coverage & `NOT_EVALUABLE` Root-Cause Analysis (`T045–T054`, `T096`)

- **Accepted Baseline:** `origin/main` `867e8933` (post-Phase-14B-2 PR `#1217`; `1,879` registered / `1,655` `released` / `224` `withheld`; `86` active authority keys).
- **Independent Coverage Analyst:** Subagent E (`ba53bbf2`, `Gemini Carbon (High)`).

## 1. Three-Snapshot Baseline Reconciliation (`T045–T046`: `624` Priority / `8,736` Slots + `96` Controls / `1,344` Slots)

| Metric | `585f53ec` (P14A, Dot Base) | `f7086a52` (P14B-1, `+20` CO1) | `867e8933` (P14B-2, `+12` CO1) | Anti 1 Accepted Delta (`585f53ec → 867e8933`) | Anti 2 Candidate Delta (`vs 867e8933`) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Registered / Released / Withheld | `1,847 / 1,655 / 192` | `1,867 / 1,655 / 212` | `1,879 / 1,655 / 224` | `+32 / 0 / +32` | `0 / 0 / 0` (no unauthorized release) |
| Priority Clean Major (`codes 0..3`) | `2,248` (`25.73%`) | `2,294` (`+46`) | `2,356` (`26.97%`) | `+108` (`+1.24 pp`) | **`2,356` (`0` delta; `1,788` explicit clean)** |
| Priority-4 Clean Major (`/ 2,880`) | `852` | — | `890` (`30.90%`) | `+38` (`+1.32 pp`) | **`890` (`0` delta)** |
| Priority Undetermined Peers (`code 4`) | `212` | `200` (`-12`) | `170` (`-30`) | `-42` | **`170` (`0` delta)** |
| Priority `no_applicable` (`code 5`) | `3,614` | `3,656` (`+42`) | `3,696` (`+40`) | `+82` | **`3,696` (`0` delta)** |
| Priority `NOT_EVALUABLE` (`code 6`) | `2,662` (`30.47%`) | `2,586` (`-76`) | `2,514` (`28.78%`) | `-148` (`-1.69 pp`) | **`2,514` (`0` delta)** |
| Priority Major-Empty Groups (raw) | `7 (10)` (`3F/4M`) | `7 (10)` (`3F/4M`) | `7 (10)` (`3F/4M`) | `0` | **`7 (10)` (`7:10: 4`, `1:4: 4`, `11:1: 2`)** |
| Priority `Tier1`-Empty Groups (raw) | `1 (2)` (`T01`) | `0 (0)` | `0 (0)` | `-1 (-2)` | **`0 (0)`** |
| Runtime Errors / `COMPLETE` Traces | `0 / 8,736` | `0 / 8,736` | `0 / 8,736` | `0` | **`0 / 8,736` (`warmSucceeded: true`, `86` keys)** |

*Executed `T096` Receipt (`phase13EvalWorker.mjs`, `2027-01-03` on Anti 2 HEAD `76ed7925` atop `867e8933`):* `releasedCount = 1,655`, `activeDecisions = 86`, `warmSucceeded = true`, `readinessStatus = "ready"`, `bootDiagnostics = []`, `slots = 8,736`, `clean = 2,356` (`explicitClean = 1,788`), `undetPeers = 170`, `noApp = 3,696`, `ne = 2,514`, `noneRel = 0`, `err = 0`, `COMPLETE = 8,736/8,736`, `emptyMajorCharts = 10` (`{"7:10":4,"1:4":4,"11:1":2}`), `emptyTier1Charts = 0`. Top-10 post-P14B-2 NE cells: `tu_vi|huynh_de` (`46`), `thai_duong|no_boc` (`44`), `cu_mon|thien_di` (`40`), `thai_duong|tat_ach` (`40`), `thien_luong|tai_bach` (`36`), `that_sat|tu_tuc` (`36`), `thien_co|tai_bach` (`32`), `tham_lang|huynh_de` (`32`), `pha_quan|tai_bach` (`32`), `thai_duong|huynh_de` (`32`).
*Latest `origin/main` Reconciliation (`T094`):* Fetched `origin/main` `ccdb2785` (`[Anti1] Phase 14C-1: REVISIONS-93`, 60 Level-C cards); `0` semantic conflicts with Anti 2 Phase 15 (`v3-release.v1.json`, `ai-release-ledger.json`, `v3Revisions.js`, `v3Policy.js` untouched by Anti 2).

*Slot conservation law verified:* $\Delta\text{Clean}\ (+108) + \Delta\text{NoApplicable}\ (+82) = 190 = -\Delta\text{NE}\ (148) - \Delta\text{UndeterminedPeers}\ (42)$.

## 2. `NOT_EVALUABLE` & Peer-Conflict Decomposition (`T047–T051`)

1. **6-Way Unresolved Operand Audit (`T047`):**
   - Missing runtime input: **`0 / 2,514`** (`100%` `chart.ok === true`, `COMPUTED`).
   - Unpropagated live P2 facts: **`0 / 2,514`** (`natal_gender`, `than_cu_palace`, brightness, 5-profile Tứ Hóa all propagated).
   - Derived facts: source brightness (`d1Brightness.js`, never substituted with display brightness) & 5-profile Tứ Hóa (`36/40` unanimous, `4` disputed `Canh/Tân/Nhâm`).
   - Open conventions (`CONVENTION_OPEN`): `EX-2` (`tam_phuong_tu_chinh` malefic exclusions), `SCOPE-1` (unlisted co-host), `J3` compound headings.
   - Unsupported source conditions: undefined sets (`RU.UNDEFINED_SET`, `吉曜`, `兇殺`, `諸殺`, `空亡` outside `J2:639`), corrupt text (`DJ2:616/626/722`).
   - Explicit semantic `{ op: "unresolved", operand: "formation" }` AST nodes (`FORMATION_UNDEFINED`, `1,520` historical primary slots): compiled by `p2Encoding.js` for open co-host/malefic arms — **NOT** a `formationsV3` topology defect.
2. **Authority Holds vs Active-Key Opportunities (`T048`):** Hard holds (`B3-ADJ-v1-016`, `DN_BOUNDARY_OPEN` 10h, `Q-BR-01a`, `5` Cat-C formations, `J3`, contextual `D3`) stay fail-closed. Non-P14 `0`-new-key opportunities under active `86` keys: (a) `P2:dia_khong:phuc_duc:2` & `P2:dia_kiep:phuc_duc:2` (held solely by `J1_SUP_APPROVED_COMPLEMENT_DIGESTS = {}` under active `MDC-CT13-06-J1-SUP/1`), (b) `P2:thien_dong:quan_loc:2` (already Carbon-High-approved, held solely by `:1` pre-fallback digest), (c) `P15-ED-01/02` field-only disclosures, (d) clean-slate pure-`J2` remediations (`W08-F1`, `W08-PT1..2`, `W08-TT2`, `W08-PD1..2`).
3. **Peer Conflicts (`T051`):** `170` `released_with_undetermined_peers` (`code 4`, tainted released outside NE; `-42` vs `585f53ec`) vs `46` primary-gate peer `NE` (`code 6`, inside NE, e.g. `M3:menh:that_sat:02`, `P2M3:pha_quan:menh:25..28`). Never suppress or net peers.

## 3. Shared Technical Root Causes (`T052`) & Major-Empty Groups (`T053`)

- **Technical Root Causes (`T052`):** `0` false-`NE` caster/fact-propagation bugs on valid charts. `4` real fail-closed boundary/evaluator defects (`P15-RUNTIME-BINDING`, `P15-FORM-TOPO`, `P15-FORM-PEER`, `P15-FORM-ONEPER`) + `1` worker readiness blind spot (`P15-DIAG-READY`) fixed in Wave 03 (`0` coverage inflation).
- **Major-Empty Groups (`T053` — All `7` groups / `10` raw inputs `3F/4M` remain major-empty on `867e8933`; `Tier1`-empty = `0`):**
  - **Pattern A (`E01` M, `E02` F; `2027-02-02 h11`, `7:10`, `4` raw):** Blocked by `P2:that_sat:no_boc:5` (`Bính` seats `Kình Dương` opposite `Ngọ` → `B3-ADJ-v1-016`), `P2:thien_dong:phu_the:6` (`EX-2` 4-sát in `TPTC`), `M3:menh:thai_am:02` (`SCOPE-1`), `M3:menh:thai_duong:02a,06a`, `P2:thien_tuong:dien_trach:1`.
  - **Pattern B (`E03–E06`; `2M + 2F`, `2027-02-03 h0/h23`, `1:4`, `4` raw):** Blocked by `P2:thien_dong:phu_the:6` (`EX-2`), `P2:thien_phu:huynh_de:4` (`Phủ+Vũ` co-host, P14D), `M3:menh:thai_am:02` (`SCOPE-1`).
  - **Pattern C (`E07` M; `2027-02-04 h3`, `11:1`, `2` raw):** Blocked by `P2:cu_mon:tat_ach:6` (`Bính` seats `Kình Dương` locally at `Ngọ` → `J2:674 RU.READING_OPEN`), `P2:thai_duong:huynh_de:4` (`h3` `DN_BOUNDARY_OPEN`), `P2:thien_tuong:tai_bach:8` (`Địa Kiếp` opposite `Sửu` → `B3-ADJ-v1-016`).

## 4. Ranked Phase 15 Coverage & Engineering Queue (`T054`)

| Rank | ID | Non-P14 Scope | Authority Needed | Potential Ceiling | Immediate Measurable Gain (`86` Keys) |
| ---: | --- | --- | --- | --- | --- |
| 1 | `P15-Q1-DIAG` | Worker readiness (`phase13EvalWorker.mjs`) + bounded `867e8933` `624+96` matched measurement (`T096`) | `0` new keys | Full `10,080`-slot digest proof | `0` served slots (closes `T046` receipt gap) |
| 2 | `P15-Q2-ENG` | 4 fail-closed runtime/formation fixes + `P15-ARCH-01/05` + registered tests | `0` new keys | Protects `1,655` units + `37` P3 formations | `0` `tet624` slot inflation (eliminates boundary false positives) |
| 3 | `P15-Q3-J1SUP` | Upgrade `dia_khong/dia_kiep:phuc_duc:1` + populate `J1_SUP_APPROVED_COMPLEMENT_DIGESTS` + `thien_dong:quan_loc:1` (`:2` unlock) | `0` new keys (P14 `INV1` + Carbon High review) | `Phúc Đức` Không/Kiếp + `Đồng–Cự` `Quan Lộc` | `+3` live `SERVED` explicit V3 units post-P14 `INV1` |
| 4 | `P15-Q4-ED` | Field-only `P15-ED-01` (`tham_lang:tu_tuc:2`) & `P15-ED-02` (`thien_luong:dien_trach:1`) | `0` new keys (P14 `INV1` + Carbon High review) | `2` live major cells | `0` slot gain (edition transparency parity) |
| 5 | `P15-Q5-J2REM` | Non-P14 pure-`J2` clean-slate `:N` & READY M3 (`liem_trinh:15b`, `W08-F1`, `W08-PT1..2`, `W08-TT2`, `W08-PD1..2`) | `0` new keys (P14 `INV1` + Carbon High review) | `~18` clean-slate units across `Mệnh/Phu/Tử/Phúc` | Measurable `clean` & `Tier1A` lift once reviewed & released |
| 6 | `P15-Q6-EMPTY7` | Narrow Owner decision packets for `J2:582` `EX-2`, `J2:674` local `Kình/Hỏa`, `J2:265` female `Âm` | New Owner decision | Up to `7/7` major-empty groups | `0` immediate (`BLOCKED_AUTHORITY`) |
| 7 | `P15-Q7-J3-D3` | Inactive `J3` combinations, `J2:546` luminary `Hóa Kỵ`, `W1` plate repairs | Owner `J3` / contextual `D3` / `GATE-PLATE-NAJ-03` | Broad `144`-config depth | `0` immediate (`INACTIVE_RESEARCH_ONLY`) |
