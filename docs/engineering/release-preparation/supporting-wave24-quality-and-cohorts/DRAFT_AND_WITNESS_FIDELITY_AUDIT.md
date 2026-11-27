# Wave 24 Independent Draft Fidelity, Witness Quality & Released-Backup Audit (B02, B03, B11)

> **FAIL-CLOSED GOVERNANCE LOCK:** `status: "INERT"`, `publication: "WITHHELD"`, `claimedReleasedDelta: 0`, `ownerAuthorized: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`.

---

## 1. B02 — Independent Audit of All `25` Staged Editorial Drafts in `#990`

Audited each of the `25` drafts in `wave23-supporting-activation-readiness.v1.json` directly against its pinned classical source (`supporting-wave20`, `supporting-wave21`, `tier1-pure-j2-editorial-remediated.v2.json`, `tier1-split-regime-candidates.v1.json`) and live B3 engine semantics (`tuviRules.mjs` / `natalCast.js` / `starStatus.json`).

### Verdict Histogram (`25` Drafts)

| Verdict | Count | Draft IDs |
| --- | ---: | --- |
| `PASS_FIDELITY_PENDING_GOVERNANCE` | 2 | `DRAFT-22` (`da_la:menh`), `DRAFT-23` (`loc_ton:tat_ach`) |
| `PASS_WITH_CELL_BUNDLE_CAVEAT` | 2 | `DRAFT-24` (`van_khuc:no_boc`), `DRAFT-25` (`kinh_duong:thien_di`) |
| `PROSE_FAITHFUL_SCHOOL_ISOLATED` | 2 | `DRAFT-19` (`thien_hu:phu_the`), `DRAFT-21` (`thien_dieu:thien_di`) |
| `PARTIAL_SCHOOL_ISOLATED_MISSING_COSTAR_AST` | 4 | `DRAFT-16`, `DRAFT-17`, `DRAFT-18`, `DRAFT-20` |
| `DEFECTIVE_NEEDS_REMEDIATION` | 15 | `DRAFT-01` .. `DRAFT-15` |
| **TOTAL** | **25** | **`10` improper temporal-to-natal AST/scope generalizations; `25/25` unverified source/rights** |

### Per-Draft Audit Findings

| Draft | Cell | Source / School | Temporal-as-Natal? | Verdict | Key Audit Findings |
| --- | --- | --- | --- | --- | --- |
| `W23-B04-DRAFT-01` | `benh_phu:tat_ach` | Quanshu J2 (`EXT_ZWDSS_QUANSHU_JUAN2`) | No (general 12-star verse) | `DEFECTIVE_NEEDS_REMEDIATION` | `classicalStatementVi` folds `耗退祖` (Đại Hao) into Bệnh Phù, diverging from W20's accurate translation; verse does not specify `tat_ach` alone. |
| `W23-B04-DRAFT-02` | `thien_ma:tat_ach` | Quanshu J1 (`EXT_ZWDSS_QUANSHU_JUAN1`) | **Yes** (`流年值之依此斷`) | `DEFECTIVE_NEEDS_REMEDIATION` | Encodes static natal AST while passage covers annual transit (`MDC-D7/1`) and omits `逢空亡` & `居絕死` clauses from AST; palace specificity unstated. |
| `W23-B04-DRAFT-03` | `kiep_sat:tai_bach` | Quanshu J1 (Cốt Tủy Phú) | **Yes** (`運限逢劫殺`) | `DEFECTIVE_NEEDS_REMEDIATION` | Limit-transit passage (`MDC-D7/1`) without `tai_bach` naming encoded as static natal `star_present(tai_bach, kiep_sat)`; `劫殺`/`地劫` token ambiguity open. |
| `W23-B04-DRAFT-04` | `dia_vong:tai_bach` | Quanshu J3 (`EXT_ZWDSS_QUANSHU_JUAN3`) | **Yes** (`行到戌為地網`) | `DEFECTIVE_NEEDS_REMEDIATION` | Limit/annual transit encoded as natal AST; `palace_branch_in([11])` is redundant with fixed-seat `dia_vong` at Tuất. |
| `W23-B04-DRAFT-05` | `dia_vong:tat_ach` | Quanshu J3 (same passage as `04`) | **Yes** (`限遇此`) | `DEFECTIVE_NEEDS_REMEDIATION` | Same passage as `DRAFT-04`, yet inconsistently drops `birth_year_branch_in([5])`; temporal transit encoded as natal AST; tautological branch clause. |
| `W23-B04-DRAFT-06` | `thien_la:tai_bach` | Quanshu J3 (same passage) | **Yes** (`行到辰限為天羅`) | `DEFECTIVE_NEEDS_REMEDIATION` | Limit/annual transit encoded as natal AST; redundant fixed-seat `palace_branch_in([5])`. |
| `W23-B04-DRAFT-07` | `thien_la:tat_ach` | Quanshu J3 (same passage as `06`) | **Yes** (`限遇此`) | `DEFECTIVE_NEEDS_REMEDIATION` | Same passage as `DRAFT-06`, yet inconsistently drops `birth_year_branch_in([5])`; temporal transit encoded as natal AST; tautological branch clause. |
| `W23-B04-DRAFT-08` | `dieu_khach:tat_ach` | Quanshu J1 (Cốt Tủy Phú) | **Yes** (`運身命限`) | `DEFECTIVE_NEEDS_REMEDIATION` | Temporal transit (`MDC-D7/1`) encoded with **100% natal-tautological** `star_in_tam_phuong(tat_ach, tang_mon)` (`dist=4` invariant); omits `巨門忌星`/`太歲官符`. |
| `W23-B04-DRAFT-09` | `tang_mon:tat_ach` | Quanshu J1 (Cốt Tủy Phú) | **Yes** (`運身命限`) | `DEFECTIVE_NEEDS_REMEDIATION` | Symmetric defect to `DRAFT-08`: temporal transit encoded with **100% natal-tautological** `star_in_tam_phuong(tat_ach, dieu_khach)`. |
| `W23-B04-DRAFT-10` | `thai_tue:tat_ach` | Quanshu J3 (`太歲行至...`) | **Yes** (`太歲行至`) | `DEFECTIVE_NEEDS_REMEDIATION` | Three defects: (1) annual Lưu Thái Tuế transit (`MDC-D7/1`) encoded as natal; (2) wrong starId `quan_phu_1ee7` for `直符` (`truc_phu`); (3) includes `thien_su`, which `tuviRules.mjs:227` fixes at `menh+7 = tat_ach` in 100% of charts (**tautological 2nd clause**). |
| `W23-B04-DRAFT-11` | `thien_khong:menh` | Wanli 1607 (Shiba Feixing) | No (1607 natal collision) | `DEFECTIVE_NEEDS_REMEDIATION` | 1607 `天空/天中` (`chiYear+2`, `6-M-H` Mệnh, DZ1485 variants `又日`/`抱膫`) has `0/12` placement match with B3 (`chiYear+1`), yet AST runs on B3 `castLocalChart`. |
| `W23-B04-DRAFT-12` | `thai_tue:menh` | Quanshu J3 (`論流年太歲...`) | **Yes** (`太歲在命宮行者`) | `DEFECTIVE_NEEDS_REMEDIATION` | Explicit annual Lưu Thái Tuế transit at natal Mệnh (`MDC-D7/1`) + Tam Phương polarity; AST reduces to static natal `star_present(menh, thai_tue)`. |
| `W23-B04-DRAFT-13` | `tuong_quan:menh` | Quanshu J3 (`仲由威猛...`) | No | `DEFECTIVE_NEEDS_REMEDIATION` | Passage requires `廉貞入廟` (`M`) + 9-stem/branch table (omits Nhâm). AST omits brightness, allowing positive witness (`liem_trinh="H"`) to pass falsely. |
| `W23-B04-DRAFT-14` | `kiep_sat:menh` | Quanshu J2 (`擎羊一曜落閒宮...`) | No | `DEFECTIVE_NEEDS_REMEDIATION` | Verse requires `Kình Dương` in `nhàn cung` + `Đà/Hỏa xung` + `Thân/Mệnh Kiếp Sát`; AST turns conjunction into `any_star_present(menh, [kinh_duong, da_la, hoa_tinh])` `OR` disjunction. |
| `W23-B04-DRAFT-15` | `kiep_sat:tat_ach` | Quanshu J2 (`廉貞同加劫殺空亡`) | No | `DEFECTIVE_NEEDS_REMEDIATION` | AST drops `Không Vong` (`空亡`), firing on `Liêm Trinh + Kiếp Sát` alone; W21 `conditions` also conflated `Thiên Phủ` from prior sentence. |
| `W23-B04-DRAFT-16` | `thien_dieu:no_boc` | Wanli 1607 | No (1607 isolated) | `PARTIAL_SCHOOL_ISOLATED_MISSING_COSTAR_AST` | Prose & boundary notice faithful; 1607 verse (`姚異須婢得力`) depends on `Thiên Dị` (absent in B3) + 1607 palace geometry + unresolved leap month. |
| `W23-B04-DRAFT-17` | `thien_hinh:no_boc` | Wanli 1607 | No (1607 isolated) | `PARTIAL_SCHOOL_ISOLATED_MISSING_COSTAR_AST` | Prose & boundary notice faithful; 1607 verse depends on `Mao Đầu` (absent in B3) + 1607 palace geometry + unresolved leap month. |
| `W23-B04-DRAFT-18` | `thien_hu:huynh_de` | Wanli 1607 | No (1607 isolated) | `PARTIAL_SCHOOL_ISOLATED_MISSING_COSTAR_AST` | Prose faithful; verse mentions `虛異刑姚` co-stars absent from bare `star_present` AST; 1607 palace geometry differs. |
| `W23-B04-DRAFT-19` | `thien_hu:phu_the` | Wanli 1607 | No (1607 isolated) | `PROSE_FAITHFUL_SCHOOL_ISOLATED` | Translation & non-deterministic framing faithful; `Thiên Hư` matches `12/12` years, gated by 1607 slot 7 vs B3 Phu Thê geometry & rights/auth. |
| `W23-B04-DRAFT-20` | `thien_hu:thien_di` | Wanli 1607 | No (1607 isolated) | `PARTIAL_SCHOOL_ISOLATED_MISSING_COSTAR_AST` | Prose separates solo benefit vs `毛頭刑刃` risk, but AST lacks split/co-star gating and runs on B3 slot geometry. |
| `W23-B04-DRAFT-21` | `thien_dieu:thien_di` | Wanli 1607 | No (1607 isolated) | `PROSE_FAITHFUL_SCHOOL_ISOLATED` | Translation & solo scope faithful; `Thiên Diêu` matches `12/12` ordinary months, gated by 1607 slot 9 geometry, leap month, and rights/auth. |
| `W23-B04-DRAFT-22` | `da_la:menh` | Toàn Thư J2 (PR #928) | No | `PASS_FIDELITY_PENDING_GOVERNANCE` | Faithful to J2 L472 (male, `hãm` `[3,6,9,12]`), accurate impossible/Tứ Mộ exclusions; pending `OD-SUP-TIER1-01` + editorial review + `GATE-RIGHTS-IZTRO-01`. |
| `W23-B04-DRAFT-23` | `loc_ton:tat_ach` | Toàn Thư J2 (PR #928) | No | `PASS_FIDELITY_PENDING_GOVERNANCE` | Faithful to J2 L682 base limb with 7-star `SUP-JI` self-exclusion and disclosed Tứ Sát / Không Kiếp (`mai` odd-token) limbs. |
| `W23-B04-DRAFT-24` | `van_khuc:no_boc` | Toàn Thư J2 (PR #928) | No | `PASS_WITH_CELL_BUNDLE_CAVEAT` | Faithful for `:1` (`miao_clean`: `[2,6,10]` + no 6 malefics), explicitly discloses sibling units `:2` (`xian`) & `:3` (`gia_luc_sat`). |
| `W23-B04-DRAFT-25` | `kinh_duong:thien_di` | Toàn Thư J2 (PR #928) | No | `PASS_WITH_CELL_BUNDLE_CAVEAT` | Faithful for `:1` (`miao`: `[2,5,8,11]`), discloses impossible Tứ Sinh and sibling units `:2` (`miao_gia_cat`) & `:3` (`xian`). |

---

## 2. B03 — Independent Witness Quality Audit (`75` Witnesses + `8` Adversarial Counterexamples)

- **Syntactic Live Cast & AST Match:** `75/75` witnesses reproduce `castLocalChart` + `evalPredicateAst` values reported in Wave 23.
- **Duplicate Cast Concentration:** Only `23` unique birth inputs appear across all `75` witnesses; `{ year: 1976, month: 1, day: 17, hour: 1, gender: 1 }` is reused **`25` times**.
- **Quality & Boundary Separation Breakdown (`25` Drafts / `75` Witnesses):**
  - `GENUINE_BOUNDARY_PASS`: **`9` drafts (`27` witnesses)** — `DRAFT-02, 04, 06, 14, 15, 22, 23, 24, 25` (`matchedTargetPalace=true` on boundary while secondary AST clause fails; note `DRAFT-24` tested non-miao `[true, false, true]` and lacked a `gia_luc_sat` `[true, true, false]` test).
  - `DOCTRINAL_POSITIVE_INVALID`: **`1` draft (`3` witnesses)** — `DRAFT-13` (`tuong_quan:menh`, positive witness has `liem_trinh.brightness === "H"`, violating `廉貞入廟`).
  - `NO_GENUINE_BOUNDARY_SINGLE_CLAUSE`: **`10` drafts (`30` witnesses)** — `DRAFT-01, 03, 11, 12, 16, 17, 18, 19, 20, 21` (single `star_present` clause; boundary simply moves star to another palace, functionally indistinguishable from negative).
  - `NO_GENUINE_BOUNDARY_STAR_MOVE_OR_TAUTOLOGY`: **`5` drafts (`15` witnesses)** — `DRAFT-05, 07, 08, 09, 10` (multi-clause AST where boundary fails clause `0`, either due to natal `dist=4` Tam Phương tautologies in `08/09`, fixed `thien_su` at `tat_ach` tautology in `10`, or fixed-seat `dia_vong`/`thien_la` tautology after dropping `birth_year_branch_in([5])` in `05/07`).

### Targeted Live Adversarial Counterexamples Added in Wave 24 (`8` Casts)

1. `W24-ADV-01` (`DRAFT-13`): Re-verifies `{1976-08-24 h=21 g=1}` — `ast=true` despite `liem_trinh="H"`.
2. `W24-ADV-02` (`DRAFT-13`): `{1977-02-27 h=7 g=-1}` — genuine chart where `tuong_quan` and `liem_trinh` (`M` at Tuất) co-occur in `menh`.
3. `W24-ADV-03` (`DRAFT-14`): `{1985-02-15 h=23 g=1}` — `kiep_sat + da_la` in `menh` without `kinh_duong`, proving `OR` disjunction over-fires.
4. `W24-ADV-04` (`DRAFT-15`): `{1976-01-04 h=23 g=1}` — `kiep_sat + liem_trinh` in `tat_ach` without `Không Vong`/`Tuần`/`Triệt`, proving `DRAFT-15` false-positive.
5. `W24-ADV-05` (`DRAFT-02`): `{1976-04-15 h=17 g=1}` — `thien_ma + dia_khong` in `tat_ach` (`Vong Mã`) without `Hình/Hỏa/Đà`, proving `DRAFT-02` false-negative.
6. `W24-ADV-06` (`DRAFT-05`): `{1977-03-10 h=21 g=1}` (`Đinh Tị`, non-Thìn) — `dia_vong` in `tat_ach` at Tuất, proving `DRAFT-05` inconsistency with `DRAFT-04`.
7. `W24-ADV-07` (`DRAFT-07`): `{1977-03-10 h=9 g=1}` (`Đinh Tị`, non-Thìn) — `thien_la` in `tat_ach` at Thìn, proving `DRAFT-07` inconsistency with `DRAFT-06`.
8. `W24-ADV-08` (`DRAFT-24`): `{1976-05-15 h=17 g=1}` — `van_khuc` at Sửu (`miao`) in `no_boc` with `linh_tinh`, exercising the untested `gia_luc_sat` `[true, true, false]` boundary.

---

## 3. B11 — Audit of `5` Already-Released V3 Cells with Wave 21 Alternatives

Zero released V3 texts or digests are modified (`replacementSpecsAuthorized: 0`, `releasedFilesOrPinsMutated: false`).

| Cell | Live V3 Candidate & Digest (Tân Biên) | Wave 21 Alternative | Risk | Verdict |
| --- | --- | --- | --- | --- |
| `thien_khong:menh` | `v3u-UDI6dGhpZW5fa2hvbmc6bWVuaDox` (`b0495479...`, §3.22/3.36 `Không + Đào`) | Wanli 1607 J1 L373 (`天空/天中` at `chiYear+2`) | **HIGH** (`0/12` placement collision) | `SEPARATE_RESEARCH_ALTERNATIVE` (`rejectDropInReplacement: true`) |
| `thai_tue:menh` | `v3u-UDI6dGhhaV90dWU6bWVuaDox` (`1c2098be...`, §3.58/3.44 `Tuế + Cái`) | Quanshu J3 L118 (`流年太歲在命宮行者`) | **HIGH** (annual transit `MDC-D7/1`) | `SEPARATE_RESEARCH_ALTERNATIVE` (`rejectDropInReplacement: true`) |
| `tuong_quan:menh` | `v3u-UDI6dHVvbmdfcXVhbjptZW5oOjE` (`e28031ba...`, §3.67 female solo) | Quanshu J3 (`仲由威猛` `Liêm M + Tướng Quân`) | **MEDIUM** (co-star + brightness + 9-stem note) | `SEPARATE_RESEARCH_ALTERNATIVE` (`rejectDropInReplacement: true`) |
| `kiep_sat:menh` | `v3u-UDI6a2llcF9zYXQ6bWVuaDox` (`4ac4c796...`, §3.53 solo) | Quanshu J2 L1115 (`Kình nhàn cung + Đà Hỏa xung + Kiếp Sát`) | **MEDIUM** (AST OR-bug + token `劫殺/地劫`) | `SEPARATE_RESEARCH_ALTERNATIVE` (`rejectDropInReplacement: true`) |
| `kiep_sat:tat_ach` | `v3u-UDI6a2llcF9zYXQ6dGF0X2FjaDox` (`11126fa2...`, §3.53 solo) | Quanshu J2 L1448 (`Liêm Trinh + Kiếp Sát + Không Vong`) | **MEDIUM** (dropped `Không Vong` + `Thiên Phủ` conflation) | `SEPARATE_RESEARCH_ALTERNATIVE` (`rejectDropInReplacement: true`) |
