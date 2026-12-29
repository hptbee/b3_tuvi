# Phase 10A — Baseline Diagnosis, Transition Reconstruction, Sealed Holdout & Tết 2027 Priority Cohort

**Scope:** `P10A-01`, `P10A-02`, `P10A-03`, `P10A-04`, `P10A-05`, plus **Special Owner Priority Cohort — Tết Đinh Mùi 2027** (`23/12 Bính Ngọ` → `06/01 Đinh Mùi`, `2027-01-30` → `2027-02-11` UTC+7).  
**Base Commit:** `ef5ae03dcaab2f4c09ede787b9bb7c60cae13896` (PR `#1181` MERGED; `1,362` registered = `1,354` `RELEASED` + `8` `WITHHELD`; `AUTHORITY_V2` unchanged at `71` active keys on `cef7ab004cc4688c225f8e1d76e8c8da6d89ff17`).  
**Governance Lock:** Pure read-only evaluation & freezing campaign — `0` runtime changes, `0` authority changes, `0` release changes, `0` individual holdout chart inputs exposed in committed JSON.

---

## 1. `P10A-01` — Zero-Drift Phase 9H Benchmark Reproduction (`10,000` Dev Charts, `140,000` Slots)

- [`phase10a-diagnosis.v1.json`](phase10a-diagnosis.v1.json) (`deterministicDigest`: `f0550db7c5e860fe72351cc5096fd01b504545f4eb3ea5f2c438f7139009d713`) reproduces Phase 9H byte-for-byte (`matchesPhase9HOutcomeVector: true`, `exactPhase9HParity: true`, `0` drift, `0` errors):
  - **`22,141` Clean (`15.82%`)** (`13,937` explicit [`9.96%`], `6,577` derived_rule, `1,627` formation_only)
  - **`3,931` Released with Unresolved Peers (`2.81%`)** (led by `menh: 2,386`, `tai_bach: 527`, `tat_ach: 346`, `phu_the: 235`)
  - **`55,246` No Applicable (`39.46%`)**
  - **`58,682` Not Evaluable (`41.92%`)**
  - **Total:** `22,141 + 3,931 + 55,246 + 58,682 = 140,000` (`0` errors)
  - **Distinct Charts:** **`9,144` charts (`91.44%`)** with `>= 1` clean hit; **`856` empty charts (`8.56%`)**.

---

## 2. `P10A-02` & `P10A-03` — Phase 8 → Phase 9 Transitions & Root-Cause Decomposition of All `58,682` Unknowns

Adding `+67` pure-`J2` major contextual units (`#1177`, `#1178`) and `+5` P3 formations (`#1179`) shifted `6,259` previously `no_applicable` placements (`61,505 -> 55,246`) into `+1,684` clean (`+1,595` explicit, `+89` formation-only), `+926` unresolved peers (primarily Mệnh `+419` from new formation peers beside existing undetermined M3 units), and `+3,649` honest `not_evaluable` placements (largest inflows: `quan_loc +1,044`, `phuc_duc +799`, `phu_the +557`, `tu_tuc +535`, `no_boc +487`, `phu_mau +326`).

### Primary Cause Breakdown of All `58,682` `not_evaluable` Placements (`0` Unexplained)

| Primary Cause Category | Placements | Share of `58,682` | Top Drivers |
| --- | ---: | ---: | --- |
| **`UNLIFTED_CONVENTION`** | **`33,975`** | **`57.90%`** | `SCOPE-1` (`24,652` total / `20,939` primary), `EX-1` (`9,705` total / `8,886` primary), `CO-1` (`6,449` total / `634` primary), `B3-ADJ-v1-016` (`4,788` total / `2,983` primary) |
| **`LEFT_UNRESOLVED_OPERAND`** | **`23,097`** | **`39.36%`** | `FORMATION_UNDEFINED` (`18,442`), `READING_OPEN` (`1,802`), `DN_BOUNDARY_OPEN` (`1,670`), `BRIGHTNESS_UNAPPROVED` / `SUPBR-EXT` (`656`), `OVERLAY_PENDING_QBR01A` / `OVERLAY_ONLY` (`501`) |
| **`DISPUTED_RULE`** | **`1,610`** | **`2.74%`** | `CROSS_LINE_GRADE_CONTEST` (`739`), `RULE_E_CONTESTED` (`591`), `DN_GRADE_DISAGREE` (`224`), `TU_HOA_PROFILE_DEPENDENT` (`56`) — preserve fail-closed |

### `856` Empty Charts (`11,984` Occupied Major-Star Placements)

- `5,951` `not_evaluable`, `5,684` `no_applicable`, `349` `released_with_undetermined_peers`.
- Highest unknown palaces inside the `856` empty charts: `tat_ach (721)`, `huynh_de (716)`, `dien_trach (689)`, `tai_bach (606)`, `thien_di (523)`, `phu_the (464)`, `no_boc (461)`, `menh (440)`.

---

## 3. `P10A-04` — Frozen Sealed Phase 10 Holdout (`2,400` New Synthetic Charts)

- [`phase10a-holdout-manifest.v1.json`](phase10a-holdout-manifest.v1.json) (`manifestSha256`: `bf150406a7e69facc3b67b4b65c3a5618838fb280838899fee183ad36a67885e`, `holdoutRowsDigest`: `66df9b91606cbcb955ec8245928c7c40c26efddca81b988d8eb55347ce71ccfe`)
- [`phase10a-holdout-baseline.v1.json`](phase10a-holdout-baseline.v1.json) (`deterministicDigest`: `b089b2270914aa495240e60ae1fc869dbecff0720cc520f8686a3afe2c8bb63e`)
- **Stratification:** `2,400` `COMPUTED` charts (`33,600` placements, `2,396` unique natal groups), **`144/144` layouts**, **`288/288` layout×gender**, `60/60` Jiazi, `300/300` Jiazi×Cục, `12/12` hours, `10/10` stems, `12/12` branches, `5/5` Cục, `4/4` eras.
- **4-Way Zero-Overlap Proof (`strictZeroOverlapVerified: true`):** `0` overlap with Phase 8 (`10,000`), `0` overlap with Phase 9 holdout (`2,400`), `0` overlap with curated witnesses (`234`), and `0` overlap with Tết 2027 priority + adjacent controls (`720`).
- **Frozen Baseline (`ef5ae03d`):** Clean `5,411` (`16.10%`), Explicit `3,368` (`10.02%`), Priority-4 `2,263 / 11,247` (`20.12%`), Not Evaluable `13,965` (`41.56%`), Unresolved Peers `985` (`2.93%`), Charts `>= 1` clean hit `2,196 / 2,400` (`91.50%`), `0` errors. **Sealed until `P10H-03`.**

---

## 4. Special Owner Priority Cohort — Tết Đinh Mùi 2027 Baseline (`624` Inputs + `96` Adjacent Controls)

- [`phase10a-tet2027-baseline.v1.json`](phase10a-tet2027-baseline.v1.json) (`deterministicDigest`: `aad706d6601a4508ac9ddd0981b41a875c8cec91e3ed43abd3fd8f389ba9a0d8`).
- **Calendar Verification (`15/15` exact match vs Calendar V4 and independent Vietnamese calendar reference):**
  - `2027-01-30` = `23/12 Bính Ngọ` → `2027-02-05` = `29/12 Bính Ngọ` (tháng Chạp thiếu `29` ngày, không có ngày `30`).
  - **Lập Xuân 2027:** `2027-02-04 08:43 UTC+7` (`28/12 Bính Ngọ`), sớm hơn Mùng 1 Tết `2` ngày → ngày `2027-02-04` và `2027-02-05` nằm đúng vùng biên `E-4b` (Tết vs Lập Xuân).
  - `2027-02-06` = `01/01 Đinh Mùi` (Mùng 1 Tết) → `2027-02-11` = `06/01 Đinh Mùi`.
  - Adjacent boundary controls: `2027-01-29` (`22/12 Bính Ngọ`) and `2027-02-12` (`07/01 Đinh Mùi`).
- **Baseline Metrics (`624` inputs, `8,736` occupied major-star placements, `0` errors):**
  - Clean: `1,324` (`15.16%`; Explicit `766` [`8.77%`], Derived `452`, Formation-only `106`, Priority-4 `544`).
  - Unresolved Peers: `234`; No Applicable: `3,396`; **Not Evaluable: `3,782` (`43.29%`)**.
  - Empty Inputs: `50 / 624`; Late-Tý (`23:00`) inputs: `26` (`4` batch `not_evaluable`).
  - **Distinct Normalized Natal Groups:** **`338`** (`29` empty, `309` non-empty) → **Target `>= 30%` = `102` distinct groups**, **Stretch `>= 50%` = `169` distinct groups**.
  - **Top Unknown Cells (by distinct natal groups):** `thien_co|tai_bach` (`36`), `tham_lang|huynh_de` (`34`), `tu_vi|phu_the` (`34`), `vu_khuc|tat_ach` (`34`), `thien_dong|thien_di` (`33`), `tu_vi|huynh_de` (`33`), `thai_duong|thien_di` (`30`), `that_sat|tu_tuc` (`30`), `thien_tuong|tai_bach` (`30`), `thai_duong|tai_bach` (`28`).

---

## 5. `P10A-05` — Scope-008 Feasibility Summary (Before Activation)

| Scope-008 Group | `not_evaluable` Placements (10k Dev) | `unresolved_peers` (10k Dev) | Notes |
| --- | ---: | ---: | --- |
| `SCOPE-1` | `24,652` | `2,835` | Largest single driver; resolving solo-host outside Mệnh also clears Mệnh/palace peers |
| `EX-1` | `9,705` | `90` | Second largest convention driver; resolves exclusion-tail unknowns |
| `CO-1` | `6,449` | `17` | Generalizes co-host non-netting beyond `P2:liem_trinh:quan_loc:1` |
| `B3-ADJ-v1-016` | `4,788` | `0` | Unadopted local convention held under `CONVENTION-NOT-ADOPTED/1` |
| `DN_BOUNDARY_OPEN` | `1,670` | — | Thái Dương 10 intermediate hours outside `子`/`午` |
| `SUPBR-EXT` | `656` | — | Supporting brightness leaves outside `SUPBR_CONTRACT_STARS` |
| `Q-BR-01a` | `501` | — | `閑` (Nhàn) overlay seats (`OVERLAY_PENDING_QBR01A` / `OVERLAY_ONLY`) |

*(Individual convention buckets overlap where one placement carries multiple undetermined leaves/units; combined attainable reductions are evaluated strictly via paired runtime replay after Scope-008 activation, never by summing overlapping buckets.)*
