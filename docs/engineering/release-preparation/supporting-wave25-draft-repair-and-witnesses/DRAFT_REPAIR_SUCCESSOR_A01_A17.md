# Wave 25 Workstream A — Draft Semantic Repair & Successor Packaging (`A01–A17`)

> **GOVERNANCE LOCK (21 LOCKS):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`.

- **Canonical `packageSha256`:** `4b7cf46e1502b3fa01874312622dde19b8b3575898901d5297fb1d0283419e02`
- **Workstream A `proofReceiptSha256`:** `5f6cbfc64c15cb9f437c0b5ea7ea32dd02d3cdb45f151c16f63dab390f903f71`

---

## 1. `A01–A02` — Pinned Baselines & Disjoint `25`-Draft Partition

- **Pinned `#997` (`wave24-supporting-quality-and-cohorts.v1.json`):** `0b50abb95717421488a0376f84a64bfe486e9ebe41b585f422dcd5a5537171e9`
- **Pinned `#990` (`wave23-supporting-activation-readiness.v1.json`):** `729d675475bbee5496545795567049f4975c3fa933aac12081128789481db5f2`
- **Reproduced `#990` / `#997` Findings:** All `75/75` `#990` syntactic witness evaluations and all `8/8` `#997` adversarial counterexamples (`W24-ADV-01..08`) reproduce deterministically on `castLocalChart`.

| `#997` B02 Verdict | Count | Draft IDs | Wave 25 Disposition(s) |
| --- | ---: | --- | --- |
| `DEFECTIVE_NEEDS_REMEDIATION` | 15 | `DRAFT-01` .. `DRAFT-15` | `1` `corrected` (`15`), `2` `partial` (`01, 13`), `1` `source-only` (`11`), `11` `blocked` (`02..10, 12, 14`) |
| `PARTIAL_SCHOOL_ISOLATED_MISSING_COSTAR_AST` | 4 | `DRAFT-16, 17, 18, 20` | `4` `source-only` |
| `PROSE_FAITHFUL_SCHOOL_ISOLATED` | 2 | `DRAFT-19, 21` | `2` `source-only` |
| `PASS_FIDELITY_PENDING_GOVERNANCE` | 2 | `DRAFT-22, 23` | `2` `corrected` |
| `PASS_WITH_CELL_BUNDLE_CAVEAT` | 2 | `DRAFT-24, 25` | `2` `partial` (`1`-of-`3` bundle caveat) |
| **TOTAL** | **25** | **Disjoint (`overlap = 0`, `omission = 0`)** | **`3` `corrected` + `4` `partial` + `7` `source-only` + `11` `blocked` = `25`** |

---

## 2. `A03–A07` — Temporal-Transit Successors (`DRAFT-02..10, 12`: `0/10` Static Natal ASTs)

All `10` temporal-transit passages are strictly converted to `TEMPORAL_NON_EXECUTABLE_SPEC` (`executableNatalAstEmitted: false`, `ast: null`) retaining `MDC-D7/1` blockers and routing temporal operators to Anti 1 / Anti 3:

1. **Địa Võng / Thiên La (`DRAFT-04, 05, 06, 07`):** Shared `EXT_ZWDSS_QUANSHU_JUAN3` passage (`辰生人忌行辰年...`) mapped cleanly to two distinct fixed seats (`dia_vong` at Tuất=`11` for `tai_bach`/`tat_ach`; `thien_la` at Thìn=`5` for `tai_bach`/`tat_ach`). Removed redundant fixed-seat `palace_branch_in` natal clauses and reconciled the `辰生人` (`birth_year_branch=5`) inconsistency between `04/06` and `05/07` under one open domain question `OD-QUANSHU-CHEN-BIRTH-SCOPE`.
2. **Tang Môn / Điếu Khách (`DRAFT-08, 09`):** Eliminated the `100%` natal tautology `star_in_tam_phuong` (`dist=4` invariant between `tang_mon` and `dieu_khach` in B3 natal charts). Separated natal placement from `Lưu Tang Môn` / `Lưu Điếu Khách` transit meeting, preserved `Cự Môn + Hóa Kỵ + Thái Tuế + Quan Phù` (`quan_phu_f9`) context, and enforced zero certainty of illness or death (`OD-INTERP-01/02`).
3. **Thái Tuế (`DRAFT-10` `thai_tue:tat_ach`, `DRAFT-12` `thai_tue:menh`):**
   - `DRAFT-10`: Replaced static natal AST with annual `Lưu Thái Tuế` branch arrival at natal `tat_ach`; fixed `直符` star ID from `quan_phu_1ee7` (`Quan Phủ`) to `truc_phu` (`Thái Tuế+11`, which shares `0%` natal co-occurrence with `thai_tue`); eliminated the `100%` natal tautology caused by `thien_su` fixed at `menh+7 = tat_ach`.
   - `DRAFT-12`: Linked annual `Lưu Thái Tuế` at natal `menh` (`WPQ-03` / inert proposal `P7-T01`) with Tam Phương auspicious/malefic balance, kept strictly isolated (`rejectDropInReplacement: true`) from released natal `v3u-UDI6dGhhaV90dWU6bWVuaDox` (`1c2098be...`).
4. **Thiên Mã (`DRAFT-02` `thien_ma:tat_ach`) & Kiếp Sát (`DRAFT-03` `kiep_sat:tai_bach`):**
   - `DRAFT-02`: Split natal vs annual transit (`P7-T05` `PROPOSED_NOT_ADOPTED`), restored omitted `逢空亡` (`Không Vong`) and `居絕死` (`Tràng Sinh = Tuyệt/Tử`) clauses, and flagged `OD-QUANSHU-PALACE-SPECIFICITY`.
   - `DRAFT-03`: Re-homed `Cốt Tủy Phú` (`先富後貧，只為運限逢劫殺`) under `WPQ-01/02/07` limit transit, flagging unstated `tai_bach` specificity and `劫殺` (`kiep_sat`) vs `地劫` (`dia_kiep`) token ambiguity.

---

## 3. `A08–A17` — Natal Repairs, School Isolation, Vietnamese Revalidation & Dispositions

- **`DRAFT-01` (`benh_phu:tat_ach` -> `partial`):** Repaired `classicalStatementVi` and `exceptionsAndExclusionsVi` to assign `耗退祖` (`hao thoái tổ`) strictly to `Đại Hao` rather than `Bệnh Phù` (`đái tật`); retained `OD-QUANSHU-PALACE-SPECIFICITY` gate for the 12-star Bác Sĩ verse.
- **`DRAFT-11` (`thien_khong:menh` -> `source-only`):** Preserved Wanli 1607 `天空/天中` (`chiYear+2`, `6-M-H`, DZ1485 variants `又日`/`抱膫`) strictly isolated from B3 (`chiYear+1`, `0/12` match) and from released `v3u-UDI6dGhpZW5fa2hvbmc6bWVuaDox` (`b0495479...`).
- **`DRAFT-13` (`tuong_quan:menh` -> `partial`):** Restored `廉貞入廟` (`brightness(menh, liem_trinh, ["入廟"])`) plus 9-stem/branch scope (`Nhâm` omitted) **without** borrowing unadopted tables (`wqc-qing-ws2` is unregistered/unadopted, `w2-iztro-juan2` is J2-only, `starStatus.json` is display-only Tân Biên, `supbr-j2-wave3` omits `liem_trinh`). Kept isolated from released `v3u-UDI6dHVvbmdfcXVhbjptZW5oOjE` (`e28031ba...`).
- **`DRAFT-14` (`kiep_sat:menh` -> `blocked`):** Removed the corrupted `any_star_present(menh, [kinh_duong, da_la, hoa_tinh])` disjunction. Proved mathematically (`0/120` charts) that `kinh_duong` (`{1,2,4,5,7,8,10,11}`) and `kiep_sat` (`{3,6,9,12}`) never co-occur in the same B3 palace; emitted non-executable conjunction spec (`idle_palace(kinh_duong)` + `opposes(da_la, hoa_tinh)` + `than_or_menh(kiep_sat)`) routed to Anti 1 / Anti 3. Kept isolated from `v3u-UDI6a2llcF9zYXQ6bWVuaDox` (`4ac4c796...`).
- **`DRAFT-15` (`kiep_sat:tat_ach` -> `corrected`):** Stripped `thien_phu` conflation from `Liêm Trinh + Kiếp Sát + Không Vong`; restored `Không Vong` as `dia_khong` under `KONG-A` (`MDC-P2SETS/1#P2-KONG`), distinguishing `thien_khong` (`chiYear+1`), `dia_khong` (`12-hour+1`), and `KONG-B` (`Tuần/Triệt` under `SP-01`). Kept isolated from `v3u-UDI6a2llcF9zYXQ6dGF0X2FjaDox` (`11126fa2...`).
- **`DRAFT-16, 17, 18, 20` (`source-only`) & `DRAFT-19, 21` (`source-only`):** All `6` Wanli 1607 conditional-equivalence drafts remain isolated under `WANLI_XU_DAOZANG_SHIBA_FEIXING_1607` (`executableNatalAstEmitted: false`) due to `6-M-H` palace geometry, unresolved leap-month rule, and missing catalog co-stars (`Thiên Dị`, `Mao Đầu`, `Thiên Nhận`).
- **`DRAFT-22..25` (`2` `corrected`, `2` `partial`):** Revalidated Tier-1 pure-`J2` drafts; `DRAFT-24` (`P2:van_khuc:no_boc:1`) and `DRAFT-25` (`P2:kinh_duong:thien_di:1`) remain explicitly flagged as `1`-of-`3` atomic representatives requiring `:1/:2/:3` coherent bundle coverage under `evaluateAntiPartialCoverageGuard`.
- **Vietnamese `sentenceMap` Revalidation (`A16–A17`):** All `25 x 6 = 150` `repairedEditorialDraftVi` fields preserve classical polarity, quantifiers, exceptions, and condition scope, verified by canonical `digestOf` hashes.
