# Phase 10C (`P10C-01`..`P10C-05`) — Predicate, Operand & Residual Unknown Hardening Report

- **Base Commit:** `2ee91631d0bf20e24d01ccc6d339e12c201f63f8` (Post-Scope-008 activation; `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e`, `74` active authority keys = `2` V1 + `72` V2; `1,354` `RELEASED` / `8` `WITHHELD`)
- **Machine-Readable Companion Artifact:** [`phase10c-168-cell-post-scope008.v1.json`](phase10c-168-cell-post-scope008.v1.json) (`deterministicDigest`: `fd89b2da24eb019bb56a58a01e9ccc3c3a883287f1d10711903926fa2e9442d2`, live dev `postOutcomeVectorSha256`: `7aeda808737ec2dee038c1b33493c42f77d548470a05edb04bae6d623c456fc7`)
- **Reproducible Generator & Verifier:** [`build-and-verify.mjs`](build-and-verify.mjs) + [`p10c-worker.mjs`](p10c-worker.mjs) (`--write` / `--check`)
- **Executable Regression Suite:** [`phase10cPredicateAndOperandHardening.test.mjs`](../../../../backend/test/phase10cPredicateAndOperandHardening.test.mjs)
- **Evaluation & Governance Boundary:** Strictly read-only on the `10,000`-chart fixed development corpus (`140,000` occupied major-star placements) and the Tết Đinh Mùi 2027 priority cohort (`624` inputs / `338` distinct natal groups + `96` adjacent controls). **The sealed `2,400`-chart Phase 10 holdout (`SEALED_FOR_PHASE_10H_ONLY`) was NOT touched.** Zero mutations to `AUTHORITY_V2`, `contracts.js`, `v3-release.v1.json`, `ai-release-ledger.json`, or P3 formation specs (`claimedReleasedDelta: 0`, `scoring: NONE`, `netting: false`, `winner: null`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`).

---

## Executive Audit Verdict

Across all `140,000` fixed development placements and `624` Tết Đinh Mùi 2027 priority inputs on live post-Scope-008 (`2ee91631`):

- **Zero evaluator code defects (`0` `IMPLEMENTATION_DEFECT`, `0` `UNEXPLAINED`):** Every residual unknown (`33,184` dev / `2,262` Tết) and every unresolved peer (`2,674` dev / `158` Tết) is accounted for by an exact, source-grounded fail-closed gate (undefined formation / `D-04` `Thiên Không` / opposite-palace `B3-ADJ-v1-016` / `CO-1` supporting-star arms / `DN_BOUNDARY_OPEN` / `Q-BR-01a` `閑` / `BR-CONTEST` / `SUPBR-EXT` / `D-3 L-10` disputed stems / Mệnh `D8A-SOLO` / `Rule E CONTESTED`).
- **Zero regressions:** `0` clean losses, `0` newly unknown slots (`no_applicable -> not_evaluable` or `clean -> not_evaluable`), `0` unknown-to-peer shifts, and `100%` preservation of all 4 deferred/rejected Scope-008 groups (`B3-ADJ-v1-016`, `Q-BR-01a`, `DN_BOUNDARY_OPEN`, `SUPBR-EXT`).
- **Exact transition accounting (`58,682 -> 33,184` unknowns; `3,931 -> 2,674` unresolved peers):**
  - `unknown -> clean`: **`0`** (zero silent positive lifts)
  - `unknown -> excluded` (`no_applicable` via `EX-1` / exclusion settlement): **`9,026`**
  - `unknown -> does_not_apply` (`no_applicable` via `SCOPE-1` listed-pair settlement): **`16,472`**
  - `unknown -> no_applicable` total: **`25,498`** (`9,026 + 16,472`)
  - `undet_peer -> clean`: **`1,257`** (`+1,081` explicit, `+176` formation-only)
  - `newly unknown`: **`0`**

---

## 1. `P10C-01` — `Thiên Lương @ Tài Bạch` (`532`) & Top `tai_bach` Residual Unknowns (`4,126`)

After Scope-008 cut `tai_bach` `not_evaluable` from `7,646 -> 4,126` (`-3,520`: `1,395` `unknown -> excluded`, `2,125` `unknown -> does_not_apply`) and resolved `510 / 527` unresolved peers (`527 -> 17`), the top three target cells account for `1,763 / 4,126` (`42.73%`) of remaining `tai_bach` unknowns.

### 1.1 `thien_luong|tai_bach` (`744 -> 532` residual unknowns; `90` clean, `212` no-app, `15` undet-peer)

Active released units: `P2:thien_luong:tai_bach:1` (solo/entry opening, `MDC-P2BR/1#P2-BR`), `P2:thien_luong:tai_bach:2` (`thien_dong` co-host, Phase 9C-K1), `P2:thien_luong:tai_bach:3` (`thien_co` co-host, Phase 9C-K1).

- **By host configuration (`532`):** solo `thien_luong` (`277`), `thai_duong+thien_luong` (`130`), `thien_dong+thien_luong` (`88`), `thien_co+thien_luong` (`37`).
- **By exact cause & AST guard (`532 / 532` reconciled, `0` unexplained):**

| Taxonomy Bucket | Unit Driver(s) | Exact Reason / Guard | Count | Share of `532` |
| --- | --- | --- | ---: | ---: |
| Opposite-palace malefic guard (`B3-ADJ-v1-016` family) | `:1`, `:2`, `:3` | `FORMATION_UNDEFINED` (`exclusion` `opposite` 6-malefics) | `139` | `26.13%` |
| `EX-1` held beside unresolved unlisted co-host | `:1` | `CONVENTION:EX-1` with active `condition` `thai_duong+thien_luong` `FORMATION_UNDEFINED` (`core.unresolved.length > 0`) | `133` | `25.00%` |
| `CO-1` supporting-star arm guard | `:1`, `:2`, `:3` | `FORMATION_UNDEFINED` (`exclusion` supporting-star `star_present` arms) | `80` | `15.04%` |
| Unlisted co-host guard (`NM-S1-B`) | `:1` | `FORMATION_UNDEFINED` (`condition` `same_palace(thien_luong, thai_duong)`) | `58` | `10.90%` |
| Combined opposite-malefic + `CO-1` guard | `:1`, `:2`, `:3` | `FORMATION_UNDEFINED` (both `opposite` and `CO-1` supporting arms match) | `49` | `9.21%` |
| `SCOPE-1` held beside masked `BR-CONTEST` | `:1` | `CONVENTION:SCOPE-1` with `meta.reasons = ['CROSS_LINE_GRADE_CONTEST']` at `Thân(9)` | `26` | `4.89%` |
| **`D-04` `Thiên Không` undefined formation** | `:1` | `FORMATION_UNDEFINED` (`exclusion $.items[4]` `star_present: thien_khong`) | `22` | `4.14%` |
| `Q-BR-01a` idle seat (`閑`) | `:1` | `OVERLAY_ONLY` (`Thiên Lương @ Tỵ(6)`) | `18` | `3.38%` |
| Unlisted brightness seat (`Hợi(12)`) | `:1` | `NOT_LISTED` / `UNKNOWN_CELL` (`w2-iztro-juan2` omits `thien_luong@12`) | `7` | `1.32%` |
| **Total** | | | **`532`** | **`100.00%`** |

### 1.2 `thai_duong|tai_bach` (`787 -> 777` residual unknowns; `3` clean, `34` no-app, `2` undet-peer)

Active released units: `P2:thai_duong:tai_bach:1` (`P2-BR` + `P2-BR-DN`), `P2:thai_duong:tai_bach:2` (`thai_am` + `ta_phu` + `huu_bat`).

- **By host configuration (`777`):** solo `thai_duong` (`379`), `thai_am+thai_duong` (`138`), `cu_mon+thai_duong` (`135`), `thai_duong+thien_luong` (`125`).
- **By exact cause (`777 / 777` reconciled):**
  - `dn_boundary_open` (`P2:thai_duong:tai_bach:1` `DN_BOUNDARY_OPEN` on 10 intermediate hours): **`439`** (`56.50%`)
  - `solo_status_scope1_hold` (`P2:thai_duong:tai_bach:1` `CONVENTION:SCOPE-1` held because masked `brightness` leaf carries `meta.reasons = ['DN_BOUNDARY_OPEN']`): **`271`** (`34.88%`)
  - `dn_grade_disagree` (`P2:thai_duong:tai_bach:1` `DN_GRADE_DISAGREE` seat vs `子/午` hour): **`55`** (`7.08%`)
  - `undefined_formation_co1_supporting_arm` (`:1` / `:2` `CO-1` supporting arm): **`7`** (`0.90%`)
  - `undefined_formation_opposite_malefic_b3_adj` (`:1` / `:2` opposite 6-malefics): **`4`** (`0.51%`)
  - `undefined_formation_opposite_and_co1` (`:1` combined): **`1`** (`0.13%`)

### 1.3 `tham_lang|tai_bach` (`603 -> 454` residual unknowns; `52` clean, `319` no-app, `0` undet-peer)

Active released unit: `P2:tham_lang:tai_bach:2` (`MDC-P2BR/1#P2-BR`).

- **By host configuration (`454`):** solo `tham_lang` (`306`), `tham_lang+vu_khuc` (`148`).
- **By exact cause (`454 / 454` reconciled):**
  - `br_contest` (`CROSS_LINE_GRADE_CONTEST` on `tham_lang` contested seats such as `Tuất(11)`/`Thìn`): **`287`** (`63.22%`)
  - `undefined_formation_co1_supporting_arm` (`FORMATION_UNDEFINED` `CO-1` `hoa_tinh`/supporting-star exclusion arms): **`131`** (`28.85%`)
  - `q_br_01a_idle_seat` (`OVERLAY_PENDING_QBR01A` `閑` seat at `Dần(3)`/`Thìn(5)`): **`36`** (`7.93%`)

### 1.4 Real Verified `ENGINE_CAST` Chart Witnesses (`P10C-01`, All Tested Live)

| Cell | Outcome Class | Corpus ID | Birth Input (`Y-M-D H, G`) | Host Config & Seat | Observed Runtime Result / Driver |
| --- | --- | --- | --- | --- | --- |
| `thien_luong\|tai_bach` | Positive (`:1`) | `P8C-00193` | `1995-12-30 02:00, -1` | `thien_luong` @ `Mùi(8)` | `released` (`undetermined: false`), `P2:thien_luong:tai_bach:1` |
| `thien_luong\|tai_bach` | Positive (`:2`) | `P8C-00567` | `2176-08-18 04:00, -1` | `thien_dong+thien_luong` @ `Dần(3)` | `released` (`undetermined: false`), `P2:thien_luong:tai_bach:2` |
| `thien_luong\|tai_bach` | Positive (`:3`) | `P8C-00375` | `1989-05-17 06:00, -1` | `thien_co+thien_luong` @ `Tuất(11)` | `released` (`undetermined: false`), `P2:thien_luong:tai_bach:3` |
| `thien_luong\|tai_bach` | Negative (`EXCLUDED` + `DNA`) | `P8C-00101` | `2011-07-30 10:00, +1` | `thien_co+thien_luong` @ `Tuất(11)` | `no_applicable` (`:1` `DNA`, `:2` `DNA`, `:3` `EXCLUDED`) |
| `thien_luong\|tai_bach` | `UNRESOLVED` (`D-04` Thiên Không) | `P8C-00136` | `2046-05-04 18:00, -1` | `thai_duong+thien_luong` @ `Mão(4)` | `not_evaluable` (`:1` `D04_THIEN_KHONG_GUARD`) |
| `thien_luong\|tai_bach` | `UNRESOLVED` (`EX-1` + unlisted cohost) | `P8C-00013` | `2096-01-04 00:00, +1` | `thai_duong+thien_luong` @ `Dậu(10)` | `not_evaluable` (`:1` `EX-1` held beside `FORMATION_UNDEFINED`) |
| `thien_luong\|tai_bach` | `UNRESOLVED` (`Q-BR-01a` `閑`) | `P8C-01028` | `2105-01-27 08:00, +1` | `thien_luong` @ `Tỵ(6)` | `not_evaluable` (`:1` `OVERLAY_ONLY`) |
| `thien_luong\|tai_bach` | `UNRESOLVED` (`NOT_LISTED`) | `P8C-00602` | `2055-12-09 16:00, +1` | `thien_luong` @ `Hợi(12)` | `not_evaluable` (`:1` `NOT_LISTED` / `UNKNOWN_CELL`) |
| `thien_luong\|tai_bach` | `UNRESOLVED` (`CO-1` + opposite) | `P8C-00019` | `2113-06-10 12:00, +1` | `thien_luong` @ `Mùi(8)` | `not_evaluable` (`:1` `OPPOSITE_MALEFIC_GUARD` + `CO1_SUPPORTING_ARM_GUARD`) |
| `thai_duong\|tai_bach` | Positive (`:1`) | `P8C-00418` | `2155-03-19 00:00, -1` | `thai_duong` @ `Hợi(12)` (`Tý` hour) | `released` (`undetermined: false`), `P2:thai_duong:tai_bach:1` |
| `thai_duong\|tai_bach` | Negative (`DOES_NOT_APPLY`) | `P8C-00177` | `1973-05-29 00:00, +1` | `thai_am+thai_duong` @ `Sửu(2)` | `no_applicable` (`:1` `DNA`, `:2` `DNA`) |
| `thai_duong\|tai_bach` | `UNRESOLVED` (`DN_BOUNDARY_OPEN`) | `P8C-00062` | `2023-06-13 04:00, +1` | `thai_duong` @ `Hợi(12)` (`Dần` hour) | `not_evaluable` (`:1` `DN_BOUNDARY_OPEN`) |
| `thai_duong\|tai_bach` | `UNRESOLVED` (`DN_GRADE_DISAGREE`) | `P8C-00013` | `2096-01-04 00:00, +1` | `thai_duong+thien_luong` @ `Dậu(10)` | `not_evaluable` (`:1` `DN_GRADE_DISAGREE`) |
| `thai_duong\|tai_bach` | `UNRESOLVED` (`SCOPE-1` + `DN`) | `P8C-00010` | `2173-09-25 20:00, +1` | `thai_am+thai_duong` @ `Mùi(8)` | `not_evaluable` (`:1` `SCOPE-1` held by masked `DN_BOUNDARY_OPEN`) |
| `tham_lang\|tai_bach` | Positive (`:2`) | `P8C-00112` | `2122-09-05 22:00, +1` | `tham_lang` @ `Ngọ(7)` | `released` (`undetermined: false`), `P2:tham_lang:tai_bach:2` |
| `tham_lang\|tai_bach` | Negative (`DOES_NOT_APPLY`) | `P8C-00079` | `2129-08-24 02:00, -1` | `tham_lang+tu_vi` @ `Mão(4)` | `no_applicable` (`:2` `DOES_NOT_APPLY` settled by Scope-008) |
| `tham_lang\|tai_bach` | Negative (`EXCLUDED`) | `P8C-00054` | `2117-03-06 12:00, +1` | `liem_trinh+tham_lang` @ `Tỵ(6)` | `no_applicable` (`:2` `EXCLUDED` brightness gate) |
| `tham_lang\|tai_bach` | `UNRESOLVED` (`BR-CONTEST`) | `P8C-00008` | `2158-04-13 04:00, -1` | `tham_lang` @ `Tuất(11)` | `not_evaluable` (`:2` `CROSS_LINE_GRADE_CONTEST`) |
| `tham_lang\|tai_bach` | `UNRESOLVED` (`Q-BR-01a` `閑`) | `P8C-00281` | `2089-09-01 04:00, -1` | `tham_lang` @ `Dần(3)` | `not_evaluable` (`:2` `OVERLAY_PENDING_QBR01A`) |
| `tham_lang\|tai_bach` | `UNRESOLVED` (`CO-1` arm) | `P8C-00076` | `2065-08-30 08:00, +1` | `tham_lang` @ `Tý(1)` | `not_evaluable` (`:2` `CO1_SUPPORTING_ARM_GUARD`) |

---

## 2. `P10C-02` — Three-Way Replay: `Quan Lộc (+1,044)`, `Phúc Đức (+799)`, `Phu Thê (+557)`

All `35,042` placements across `quan_loc` (`11,576`), `phuc_duc` (`11,723`), and `phu_the` (`11,743`) were replayed under **three exact runtime states** on the identical `10,000`-chart corpus:
1. **Old (Pre-Phase 9C):** `cef7ab00` (`71` keys) excluding the `32` Phase 9C-K1/K2 added units (`14` `quan_loc`, `5` `phuc_duc`, `13` `phu_the`) — matches frozen `phase8eRefMetrics.byPalace` **byte-for-byte (`exactOldPre9cMatchesPhase8eRef === true` on all 3 palaces)**.
2. **Phase 9H (Pre-Scope-008):** `cef7ab00` (`71` keys) with all `1,354` released units — matches frozen `phase10a-diagnosis.v1.json` **byte-for-byte**.
3. **Post-Scope-008 (`2ee91631`):** `a4d1dd91` (`74` keys) with all `1,354` released units.

| Palace | Stage | Clean (Explicit) | Undet Peer | No Applicable | Not Evaluable | Delta vs Old (`Clean` / `NotEval`) | Clean Losses |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **`quan_loc`** (`11,576`) | Old (Pre-9C = Phase 8E) | `1,993` (`1,149`) | `84` | `7,642` | `1,857` | — | — |
| | Phase 9H (Pre-S008) | `2,351` (`1,507`) | `84` | `6,240` | `2,901` | `+358` / `+1,044` | **`0`** |
| | **Post-Scope-008** | **`2,435`** (`1,591`) | **`0`** | `6,531` | **`2,610`** | **`+442`** / `+753` (`-291` vs 9H) | **`0`** |
| **`phuc_duc`** (`11,723`) | Old (Pre-9C = Phase 8E) | `1,835` (`1,015`) | `15` | `7,123` | `2,750` | — | — |
| | Phase 9H (Pre-S008) | `2,121` (`1,301`) | `15` | `6,038` | `3,549` | `+286` / `+799` | **`0`** |
| | **Post-Scope-008** | **`2,136`** (`1,316`) | **`0`** | `7,708` | **`1,879`** | **`+301`** / **`-871`** (`-1,670` vs 9H) | **`0`** |
| **`phu_the`** (`11,743`) | Old (Pre-9C = Phase 8E) | `1,790` (`953`) | `52` | `5,283` | `4,618` | — | — |
| | Phase 9H (Pre-S008) | `2,024` (`1,187`) | `235` | `4,309` | `5,175` | `+234` / `+557` (`+740` in, `-183` to peer) | **`0`** |
| | **Post-Scope-008** | **`2,259`** (`1,422`) | **`0`** | `6,179` | **`3,305`** | **`+469`** / **`-1,313`** (`-1,870` vs 9H) | **`0`** |

### Per-Clause Root-Cause Attribution

- **`quan_loc (+1,044)`:** `100%` of the `+1,044` inflow (`5 -> 6`) came from the `14` newly added Phase 9C-K1 clauses carrying honest fail-closed guards (`FORMATION_UNDEFINED` opposite-malefic / `CO-1` supporting-star arms: `975`; `Q-BR-01a` `OVERLAY_PENDING_QBR01A`: `69` across `that_sat:3` [`181`], `pha_quan:6` [`178`], `tham_lang:2` [`152`], `thien_phu:4` [`63`], `liem_trinh:3` [`56`], `liem_trinh:4` [`56`], `thien_phu:2` [`56`], `thien_tuong:8` [`55`], `thien_co:4` [`52`], `thien_phu:3` [`52`], `thien_co:3` [`44`], `vu_khuc:2` [`35`], `thien_tuong:9` [`33`], `liem_trinh:5` [`31`]). Scope-008 preserved `100%` of those legitimate holds (`2,130` `FORMATION_UNDEFINED`, `231` `CO-1`, `86` `Q-BR-01a`, `77` `SUPBR-EXT`, `73` `B3-ADJ-v1-016`, `13` `READING_OPEN`) while settling `-291` prior `EX-1`/`SCOPE-1` unknowns and promoting all `84 -> 0` unresolved peers to clean explicit readings.
- **`phuc_duc (+799)`:** `100%` of the `+799` inflow (`5 -> 6`) came from the `5` Phase 9C-K2 clauses (`thien_dong:3` [`200`], `thien_tuong:2` [`181`], `cu_mon:2` [`180`], `thien_co:2` [`179`], `tu_vi:2` [`59`]), all honest `FORMATION_UNDEFINED` guards. Scope-008 cut `phuc_duc` unknowns by `-1,670` (`1,171` `SCOPE-1` `DNA` + `499` `EX-1`/`SCOPE-1` `EXCLUDED`), finishing `-871` below pre-Phase 9C while preserving `100%` of legitimate holds (`1,164` `FORMATION_UNDEFINED`, `499` `B3-ADJ-v1-016`, `200` `CO-1`, `11` `Q-BR-01a`, `5` `SUPBR-EXT`) and clearing `15 -> 0` peers.
- **`phu_the (+557 net = +740 gross inflow - 183 peer promotion)`:** `6` Phase 9C-K2 clauses contributed `+740` gross `5 -> 6` inflows (`thien_luong:3` [`204`], `that_sat:3` [`201`], `pha_quan:4` [`184`], `thai_duong:2` [`58`], `vu_khuc:2` [`48`], `pha_quan:5` [`45`], all honest `FORMATION_UNDEFINED` guards), while `183` previously `not_evaluable` placements gained a newly-released co-host peer (`6 -> 4`, raising `undetPeer` from `52 -> 235`). Scope-008 then resolved **all `235 -> 0`** `phu_the` unresolved peers to clean explicit readings (`+235` explicit clean) and settled `-1,870` `SCOPE-1`/`EX-1` unknowns, finishing `-1,313` unknowns below pre-Phase 9C with `0` clean losses and `100%` preservation of all legitimate holds (`2,691` `FORMATION_UNDEFINED`, `330` `SUPBR-EXT`, `173` `B3-ADJ-v1-016`, `95` unsettled `EX-1`, `16` `CO-1`).

---

## 3. `P10C-03` — Verified Brightness, Hour, Hóa Kỵ & School Boundaries

All boundary invariants are enforced by executable assertions in [`phase10cPredicateAndOperandHardening.test.mjs`](../../../../backend/test/phase10cPredicateAndOperandHardening.test.mjs):

1. **Brightness (`MDC-BR-COMPLETE/1#BR-MV-PAIR`, `MDC-P2BR/1#P2-BR` vs held `Q-BR-01a` & `BR-CONTEST`):**
   - `BR-MV-PAIR` accepts strictly ordered `['M', 'V']` (`廟旺`); reversed `['V', 'M']`, duplicate `['M', 'M']`, 3-element `['M', 'V', 'Đ']`, and other multi-letter arrays `['B', 'H']` fail closed (`UNSUPPORTED_LEAF_ENCODING`).
   - Adjacent seats on the same star stay strictly distinct: e.g., `tham_lang` at `Thìn(5)` (`閑` -> `OVERLAY_PENDING_QBR01A`, held even under `['M', 'V']`) vs adjacent `Tỵ(6)` (`陷` -> determinate `NO_MATCH` on `['M','V']`) vs `Ngọ(7)` (`旺` -> `MATCH`) vs `Tuất(11)` (`BR-CONTEST` `{廟, 旺}` -> single-letter `['M']` returns `CONTESTED` / `CROSS_LINE_GRADE_CONTEST`, while `BR-MV-PAIR` `['M','V']` agrees `MATCH` across both candidate grades with `contest.agreed === true`); `thien_luong` at `Tỵ(6)` (`OVERLAY_ONLY`) vs `Mùi(8)` (`入廟` in `J2`, displayed `Đắc` in Tân Biên) vs `Thân(9)` (`BR-CONTEST`) vs `Hợi(12)` (`NOT_LISTED` / `UNKNOWN_CELL`).
   - `P2-BR` refuses `menh` (`MENH_NOT_IN_P2_SCOPE`); `D1` refuses non-`menh` (`PALACE_BRIGHTNESS_NOT_DECIDED`); `MDC-SUPBR/1#SUP-BR` covers strictly `van_khuc`, `kinh_duong`, `da_la`, while `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat` stay unrouted (`BRIGHTNESS_UNAPPROVED`, `MDC-SUPBR-EXT/2` absent).
2. **Hour (`DN-AGREE/1`):**
   - Exhaustively verified across all `12` branches (`1..12`): `hourBranch === 1 (子)` -> `NIGHT`, `hourBranch === 7 (午)` -> `DAY`, and **all `10` intermediate hours (`2, 3, 4, 5, 6, 8, 9, 10, 11, 12`) -> strictly `UNRESOLVED` (`DN_BOUNDARY_OPEN`)**; missing/invalid hour -> `HOUR_UNKNOWN`.
3. **Hóa Kỵ & Tứ Hóa (`MDC-D3/1#L-10` 5-profile unanimity):**
   - Verified across all `10` stems × `4` slots × `5` pinned profiles (`quanshu-ming-w1-ai`, `quanshu-qing-ws2`, `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, `RUNTIME_ENGINE`):
     - **`hoa_ky`:** `Canh (6)` disputed (`thien_tuong` on `quanshu-ming-w1-ai` vs `thien_dong` on 4 profiles) -> fail-closed `TU_HOA_PROFILE_DEPENDENT` when decisive; all other 9 stems unanimous on `hoa_ky`.
     - **`hoa_quyen`:** `Tân (7)` disputed (`thien_luong` on `t1-tan-bien-8-23` vs `thai_duong` on 4 profiles) -> fail-closed `TU_HOA_PROFILE_DEPENDENT`.
     - **`hoa_khoa`:** `Canh (6)` (`thien_dong` vs `thai_am`) and `Nhâm (8)` (`thien_phu` vs `ta_phu`) disputed -> fail-closed `TU_HOA_PROFILE_DEPENDENT`.
     - **`hoa_loc`:** all `10/10` stems unanimous.
   - Non-`NATAL` layers (`DECADAL`, `ANNUAL`) fail closed with `TU_HOA_DECADAL_OUT_OF_SCOPE`.
4. **School Boundaries & Adopted Subset Only:**
   - Non-`J2` clauses (`createProfileNotBoundHook`) fail closed with `PROFILE_NOT_BOUND` (zero implicit school substitution).
   - `BR-ATTRIBUTION/1` strictly separates `evaluatedGrade` (`J2` `w2-iztro-juan2`) from `displayedGrade` (`theo Tân Biên`); chart display metadata never alters evaluation.
   - Non-default school (`chartRef.schoolId !== 'vn-tam-hop-default'`) is rejected by `applyScope008P2NegSettle`.
   - Live runtime activates strictly the `74` adopted keys (`2` V1 + `72` V2); held groups (`B3-ADJ-v1-016`, `Q-BR-01a`, `DN_BOUNDARY_OPEN`, `SUPBR-EXT`) remain closed.

---

## 4. `P10C-04` — Unresolved Peers (`3,931 -> 2,674`) & `24/24` Dual-Major Symmetry

Scope-008 legitimately resolved `1,257` unresolved peers (`3,931 -> 2,674`, `-31.98%`) solely by settling non-Mệnh negative `SCOPE-1`/`EX-1` peers (never suppressing a conflicting or applicable peer). Seven non-Mệnh palaces dropped to **`0`** unresolved peers (`phu_mau`, `phuc_duc`, `quan_loc`, `thien_di`, `tu_tuc`, `phu_the`, `huynh_de`).

### 4.1 Complete Decomposition of All `2,674` Remaining Unresolved Peers (`menh: 2,386` + `non-menh: 288`)

- **By Palace (`2,674`):** `menh: 2,386` (`89.23%`, `194` distinct served->undet pairs), `tat_ach: 203` (`7.59%`, `4` pairs), `no_boc: 51` (`1.91%`, `2` pairs), `dien_trach: 17` (`0.64%`, `1` pair), `tai_bach: 17` (`0.64%`, `2` pairs).
- **By Primary Cause (`2,674`):**
  - `UNLIFTED_CONVENTION|CONVENTION_OPEN:SCOPE-1`: `1,259` (all Mệnh `D8A-SOLO` isolation)
  - `DISPUTED_RULE|RULE_E_CONTESTED`: `704` (Mệnh Rule-E contested peers, e.g., `that_sat:19` vs `that_sat:02`, `pha_quan:02/03/24a/25`)
  - `LEFT_UNRESOLVED_OPERAND|DN_BOUNDARY_OPEN`: `293` (`menh` `thai_duong:02a/06a` + `tat_ach` `thai_duong:tat_ach:2`)
  - `LEFT_UNRESOLVED_OPERAND|FORMATION_UNRESOLVED:P3:formation:nhat_sinh_co_ban:1`: `85`
  - `UNLIFTED_CONVENTION|CONVENTION:SCOPE-1`: `85` (non-Mệnh `no_boc:51`, `dien_trach:17`, `tai_bach:17` where masked `DN_BOUNDARY_OPEN`/`BR-CONTEST` keeps `SCOPE-1` held)
  - `DISPUTED_RULE|DN_GRADE_DISAGREE`: `73`
  - `UNLIFTED_CONVENTION|CONVENTION_OPEN:DSP-11+DSP-64`: `69` (Mệnh `thien_co:03a`)
  - `LEFT_UNRESOLVED_OPERAND|FORMATION_UNDEFINED`: `60` (`tat_ach` `thai_am:tat_ach:1` [`57`] + `thai_duong:tat_ach:2` [`3`])
  - `UNLIFTED_CONVENTION|CONVENTION:DSP-64+EX-1` (`35`) + `CONVENTION:DSP-64` (`9`) + `FORMATION_UNRESOLVED:de_ngo_hung_do:1` (`2`)

#### All `9` Non-Mệnh Remaining Peer Pairs (`288 / 288` Exact)

| Palace | Star | Served Unit(s) | Undetermined Peer Unit(s) | Cause | Count |
| --- | --- | --- | --- | --- | ---: |
| `tat_ach` | `thai_duong` | `P3:formation:nhat_nguyet_tat_ach:1` | `P2:thai_duong:tat_ach:2` | `DN_BOUNDARY_OPEN` | `130` |
| `tat_ach` | `thai_am` | `P3:formation:nhat_nguyet_tat_ach:1` | `P2:thai_am:tat_ach:1` | `FORMATION_UNDEFINED` | `57` |
| `no_boc` | `thai_duong` | `P2:thai_duong:no_boc:4` | `P2:thai_duong:no_boc:1`, `:2` | `CONVENTION:SCOPE-1` (masked `DN`) | `31` |
| `no_boc` | `thai_duong` | `P2:thai_duong:no_boc:3` | `P2:thai_duong:no_boc:1`, `:2` | `CONVENTION:SCOPE-1` (masked `DN`) | `20` |
| `dien_trach` | `tham_lang` | `P2:tham_lang:dien_trach:2` | `P2:tham_lang:dien_trach:1` | `CONVENTION:SCOPE-1` (masked `BR-CONTEST`) | `17` |
| `tai_bach` | `thien_luong` | `P2:thien_luong:tai_bach:2` | `P2:thien_luong:tai_bach:1` | `CONVENTION:SCOPE-1` (masked `BR-CONTEST`) | `15` |
| `tat_ach` | `thai_duong` | `P3:formation:nhat_nguyet_tat_ach:1` | `P2:thai_duong:tat_ach:2` | `DN_GRADE_DISAGREE` | `13` |
| `tat_ach` | `thai_duong` | `P3:formation:nhat_nguyet_tat_ach:1` | `P2:thai_duong:tat_ach:2` | `FORMATION_UNDEFINED` | `3` |
| `tai_bach` | `thai_duong` | `P2:thai_duong:tai_bach:2` | `P2:thai_duong:tai_bach:1` | `CONVENTION:SCOPE-1` (masked `DN`) | `2` |

- **Top Mệnh Peer Pairs (`2,386` total):** `that_sat` (`served: M3:menh:that_sat:19`, `undet: M3:menh:that_sat:02`, `RULE_E_CONTESTED`, `170`); `thien_tuong` (`served: 04c`, `undet: 02`, `SCOPE-1`, `136`); `thai_duong` (`served: nhat_nguyet_tat_ach_menh:1`, `undet: 02a+06a`, `DN_BOUNDARY_OPEN`, `87`); `thai_am` (`served: nhat_nguyet_tat_ach_menh:1`, `undet: 02`, `SCOPE-1`, `85`); `thai_duong` (`served: nhat_nguyet_tat_ach_menh:1`, `undet: 02a+06a`, `SCOPE-1`, `74`); `cu_mon` (`served: cu_nhat_dong_cung:1`, `undet: 08d`, `SCOPE-1`, `72`).
- **Disclosure & Non-Suppression Proof:** Real `ENGINE_CAST` witnesses across `menh`, `tat_ach`, `no_boc`, `dien_trach`, and `tai_bach` verify `availability === 'released'`, `interpretations.length >= 1` (applicable reading preserved), and `undetermined === true` (unresolved alternative disclosed; zero conflicting peers suppressed).
- **`24/24` Dual-Major Symmetry Proof:** Verified directly against canonical `v3-release.v1.json` — all `24/24` feasible dual-major pairs have released reciprocal co-host coverage (`0` asymmetric pairs; exact per-pair counts recorded in `p10c04UnresolvedPeersAndSymmetry.dualMajorSymmetry24`).

---

## 5. `P10C-05` — All `168` Cells Post-Scope-008 Matrix, `Tật Ách`, `Huynh Đệ` & Tết 2027 Deep Dives

The full `168`-cell machine-readable matrix (`cells168[]`, `14` major stars × `12` palaces) lives in [`phase10c-168-cell-post-scope008.v1.json`](phase10c-168-cell-post-scope008.v1.json).

### 5.1 Per-Palace Post-Scope-008 Transition Summary (`140,000` Dev Slots)

| Palace | Attempted | Clean (`Before -> After`) | Undet Peer (`Before -> After`) | Not Evaluable (`Before -> After`) | `unk -> clean` | `unk -> excl` | `unk -> dna` | `peer -> clean` | `newly unk` | Clean Losses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `menh` | `11,606` | `3,236 -> 3,236` | `2,386 -> 2,386` | `2,868 -> 2,868` | `0` | `0` | `0` | `0` | **`0`** | **`0`** |
| `phu_mau` | `11,673` | `846 -> 884` | `38 -> 0` | `4,194 -> 1,948` | `0` | `834` | `1,412` | `38` | **`0`** | **`0`** |
| `phuc_duc` | `11,723` | `2,121 -> 2,136` | `15 -> 0` | `3,549 -> 1,879` | `0` | `499` | `1,171` | `15` | **`0`** | **`0`** |
| `dien_trach` | `11,584` | `2,157 -> 2,253` | `113 -> 17` | `4,822 -> 2,411` | `0` | `563` | `1,848` | `96` | **`0`** | **`0`** |
| `quan_loc` | `11,576` | `2,351 -> 2,435` | `84 -> 0` | `2,901 -> 2,610` | `0` | `291` | `0` | `84` | **`0`** | **`0`** |
| `no_boc` | `11,644` | `990 -> 1,034` | `95 -> 51` | `5,514 -> 3,068` | `0` | `1,362` | `1,084` | `44` | **`0`** | **`0`** |
| `thien_di` | `11,720` | `2,494 -> 2,524` | `30 -> 0` | `5,230 -> 2,357` | `0` | `940` | `1,933` | `30` | **`0`** | **`0`** |
| **`tat_ach`** | `11,656` | `2,940 -> 3,083` | `346 -> 203` | **`6,277 -> 3,074`** | `0` | `296` | `2,907` | `143` | **`0`** | **`0`** |
| `tai_bach` | `11,602` | `1,571 -> 2,081` | `527 -> 17` | `7,646 -> 4,126` | `0` | `1,395` | `2,125` | `510` | **`0`** | **`0`** |
| `tu_tuc` | `11,771` | `735 -> 742` | `7 -> 0` | `4,275 -> 2,548` | `0` | `717` | `1,010` | `7` | **`0`** | **`0`** |
| `phu_the` | `11,743` | `2,024 -> 2,259` | `235 -> 0` | `5,175 -> 3,305` | `0` | `1,012` | `858` | `235` | **`0`** | **`0`** |
| **`huynh_de`** | `11,702` | `676 -> 731` | `55 -> 0` | **`6,231 -> 2,990`** | `0` | `1,117` | `2,124` | `55` | **`0`** | **`0`** |
| **Total** | **`140,000`** | **`22,141 -> 23,398`** | **`3,931 -> 2,674`** | **`58,682 -> 33,184`** | **`0`** | **`9,026`** | **`16,472`** | **`1,257`** | **`0`** | **`0`** |

### 5.2 Priority Deep Dive: `Tật Ách` (`6,277 -> 3,074`, `-3,203`; `346 -> 203` undet-peer)

- **Scope-008 gain:** `-3,203` unknowns settled (`2,907` `SCOPE-1` `DNA` + `296` `EX-1` `EXCLUDED`) and `+143` clean hits (`+39` explicit, `+104` formation-only) from resolved peers (`0` losses, `0` newly unknown).
- **Residual `3,074` decomposition:**
  1. **`READING_OPEN` unlisted anatomical/disease reading facts (`1,160`, `37.74%`):** led by solo `P2:pha_quan:tat_ach:1` (`278`), `P2:cu_mon:tat_ach:1` (`272`), `P2:that_sat:tat_ach:1` (`252`), `P2:thien_tuong:tat_ach:1` (`243`) — requires pure-source clause authoring (`P10D`), not predicate changes.
  2. **Unlisted co-host `FORMATION_UNDEFINED` (`868`, `28.24%`):** `vu_khuc+thien_phu`, `cu_mon+thien_co`, `that_sat+tu_vi`, `pha_quan+vu_khuc`, `tham_lang+tu_vi` — requires pure-`J2` co-host pair clauses (`P10D`).
  3. **`CO-1` supporting-star arms (`342`, `11.13%`) + combined opposite/CO-1 (`52`) + opposite-malefic (`65`):** `CO-1` channel is now active under `MDC-CO1-NONNET/1` for clean additive authoring.
  4. **Deferred/disputed holds preserved fail-closed:** `DN_BOUNDARY_OPEN` (`246`), `EX-1` held beside unresolved cohost (`133`), `B3-ADJ-v1-016` (`125`), `Q-BR-01a` (`39`), `DN_GRADE_DISAGREE` (`27`), `TU_HOA_PROFILE_DEPENDENT` (`9`), other `FORMATION_UNDEFINED` (`8`).

### 5.3 Priority Deep Dive: `Huynh Đệ` (`6,231 -> 2,990`, `-3,241`; `55 -> 0` undet-peer)

- **Scope-008 gain:** `-3,241` unknowns settled (`2,124` `SCOPE-1` `DNA` + `1,117` `EX-1` `EXCLUDED`) and all `55 -> 0` unresolved peers resolved (`+55` explicit clean, `0` losses, `0` newly unknown).
- **Residual `2,990` decomposition:**
  1. **`FORMATION_UNDEFINED` guards (`1,842`, `61.61%`):** opposite-malefic (`512`), `CO-1` supporting-star arms (`462`), unlisted co-host (`352`), other formation (`288`), combined opposite + `CO-1` (`224`), `D-04` `Thiên Không` (`4`).
  2. **Unsettled `EX-1` beside unresolved peers (`384`, `12.84%`)** and **`SCOPE-1` beside masked disputes (`60`, `2.01%`)**.
  3. **Deferred/disputed holds preserved fail-closed:** `DN_BOUNDARY_OPEN` (`277`), `BR-CONTEST` (`162`), `B3-ADJ-v1-016` (`137`), `Q-BR-01a` (`79`), `DN_GRADE_DISAGREE` (`39`), `NOT_LISTED` (`9`), `TU_HOA_PROFILE_DEPENDENT` (`1`).
- **Top residual stars in `huynh_de`:** `thien_luong` (`448`), `tham_lang` (`432`), `tu_vi` (`421`), `thien_phu` (`324`), `thai_duong` (`322`).

### 5.4 Priority Deep Dive: Tết Đinh Mùi 2027 Cohort Post-Scope-008 (`624` Inputs / `338` Distinct Groups)

- `notEvaluable`: `3,782 -> 2,262` (`-1,520`, `-17.40 pp`); `clean`: `1,324 -> 1,400` (`+76`); `unresolvedPeers`: `234 -> 158` (`-76`); `emptyDistinctGroups`: `29 -> 27`; `errors`: `0`.
- **Top Post-Scope-008 Residual Unknown Cells (by distinct natal groups affected out of `338`):**
  1. `thai_duong|tai_bach`: `28` groups (`28 -> 28`; `DN_BOUNDARY_OPEN`)
  2. `thai_duong|no_boc`: `25` groups (`25 -> 25`; `DN_BOUNDARY_OPEN`)
  3. `cu_mon|thien_di`: `24` groups (`24 -> 24`; `FORMATION_UNDEFINED`)
  4. `tham_lang|huynh_de`: `24` groups (`34 -> 24`, `-10`; `BR-CONTEST` / `FORMATION_UNDEFINED`)
  5. `thien_phu|tu_tuc`: `22` groups (`26 -> 22`, `-4`; `FORMATION_UNDEFINED`)
  6. `tu_vi|huynh_de`: `21` groups (`33 -> 21`, `-12`; `FORMATION_UNDEFINED`)
  7. `thai_duong|tat_ach`: `20` groups (`DN_BOUNDARY_OPEN`)
  8. `tham_lang|dien_trach`: `18` groups (`26 -> 18`, `-8`)
  9. `that_sat|menh`: `18` groups (`Mệnh` `SCOPE-1` / `RULE_E_CONTESTED`)
  10. `vu_khuc|tat_ach`: `18` groups (`34 -> 18`, `-16`)
  11. `thien_luong|tai_bach`: `17` groups (`28 -> 17`, `-11`)
  12. `thien_phu|huynh_de`: `17` groups (`24 -> 17`, `-7`)

---

## 6. Next Permitted Actions (`P10D` / `P10E` Handoff)

With `P10C-01`..`P10C-05` proving `0` evaluator defects and `100%` fail-closed boundary integrity on live Scope-008 (`2ee91631`), the highest-leverage next workstreams without reopening deferred Scope-008 holds are:
1. **`CO-1` additive non-netting authoring under already-active `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`** (`6,449` dev placements across non-Mệnh palaces where supporting-star `CO-1` arms currently block clean readings).
2. **Pure-`J2` co-host and anatomical clause expansion (`P10D`)** targeting `tat_ach` (`1,160` `READING_OPEN` + `868` unlisted co-host), `huynh_de` (`352` unlisted co-host), `cu_mon|thien_di`, and top Tết 2027 cells (`tham_lang|huynh_de`, `thien_phu|tu_tuc`, `tu_vi|huynh_de`).
