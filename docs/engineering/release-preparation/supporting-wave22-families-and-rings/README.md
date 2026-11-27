# Anti 2 Wave 22 — Cohort M4A: Lục Cát / Lục Sát / Lộc Mã, Three Rings & Remaining Supporting-Star Families

> **GOVERNANCE LOCK (FAIL-CLOSED / `INERT` / `WITHHELD`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - Preserves `OD-SRC-TB-01` (Tân Biên), `OD-SUP-KV-01` Points 2 & 4, quarantined cells, and the 22 mathematically unreachable cells; zero mutations to `backend/src/**`, `backend/private/**`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or `v3-release.v1.json`.

- **Schema:** `b3.supporting-wave22-families-and-rings/1`
- **Canonical `packageSha256`:** `dc1b3de895515b9bd2c46ca9c8d1be5704ad8465b3fffa25c4015658b5f05964`
- **Artifact:** [`wave22-supporting-families-and-rings.v1.json`](wave22-supporting-families-and-rings.v1.json)
- **Verifier:** [`verify.mjs`](verify.mjs) (`--check`)
- **Test Suite:** [`anti2Wave22SupportingFamiliesAndRings.test.mjs`](../../../../backend/test/anti2Wave22SupportingFamiliesAndRings.test.mjs)

---

## 1. Workstream G — Lục Cát, Lục Sát & Lộc Mã (14 Core Supporting Stars + 7 Combinations)

Covers all `14` core supporting stars (`ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`, `loc_ton`, `thien_ma`) plus `7` core combination specs (`Lộc Mã Giao Trì`, `Lộc Phùng Xung Phá`, `Kình Đà Giáp Kỵ / Lộc`, `Hỏa Linh Giáp / Hội`, `Không Kiếp Giáp / Hội`, `Tả Hữu Đồng Cung / Giáp`, `Xương Khúc Đồng Cung / Giáp / Hội`):

- **Primary Sources:** Verbatim Wikisource `revid`-pinned passages from *Ziwei Doushu Quanshu* (`紫微斗數全書/卷一..卷三`: `諸星問答論`, `太微賦`, `骨髓賦`, `定貧賤局`, `卷二` placement & palace chapters, `卷三` `論諸星同垣`) without generalizing verses to unattested palaces.
- **AST & Live Witnesses:** `21/21` `b3.formations-ast/3-ext` predicate trees validated live via `validateTreeV3Ext`, and `14/14` star + `7/7` combination positive/negative `ENGINE_CAST` `COMPUTED` witnesses verified via `castLocalChart`.
- **Key Proven Geometric & School Invariants:**
  - `Lộc Mã Giao Trì`: `thien_ma` only occupies Tứ Sinh `{Dần, Tị, Thân, Hợi}`; `loc_ton` only enters Tứ Sinh on Yang stems `{Giáp, Bính, Mậu, Canh, Nhâm}`, making `Lộc Mã` co-residence/TPTC impossible on Yin stems.
  - `Kình Đà Giáp Lộc / Kỵ`: `Kình = Lộc+1`, `Đà = Lộc-1` guarantees `Kình Đà Giáp Lộc` (`100%` of charts) and constrains `Kình Đà Giáp Kỵ` to charts where natal `hoa_ky` lands on `locPos` (`10%`); `da_la` only occupies 8 branches (never Tứ Chính `{Tí, Ngọ, Mão, Dậu}`).
  - `Không Kiếp`: `dia_khong + dia_kiep ≡ 0 (mod 12)` forces co-residence/flanking strictly on `{Tị, Hợi}` and opposition strictly on `{Dần-Thân}` (exposing the `卷三 L1059` `"命亥劫子空亥"` print typo vs `卷二 L162`).
  - `Tả Hữu` & `Xương Khúc`: share `sum ≡ 4 (mod 12)`, forcing co-residence/flanking strictly on `{Sửu, Mùi}` (months `10/4` and `9,11 / 3,5`; hours `Dậu/Mão` and `Thân,Tuất / Dần,Thìn`), exposing `卷三 L983` `"辰戌正月七月"`.
  - **Governance Locks Preserved:** `thien_khoi` and `thien_viet` preserve all `OD-SUP-KV-01` Point 2 (`6` barred cells each) & Point 4 (`thien_khoi:tat_ach`) locks and `OD-SRC-TB-01` exclusions.

---

## 2. Workstream H — Thái Tuế, Bác Sĩ & Tràng Sinh Rings

Verified against [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs) and [`starCatalog.js`](../../../../backend/src/engine/starCatalog.js) across `2,880` exhaustive `(can, chi, gender, hour)` chart states:

| Ring | Anchor & Formula | Polarity / Gender Direction | Key Geometric & Collision Findings |
| :--- | :--- | :--- | :--- |
| **Thái Tuế 12** | `fixChi(chiYearIndex + i)` (`i=0..11`) | Always clockwise (`+i`) | Opposite pairs (`dist=6`): `thai_tue↔tue_pha`, `tang_mon↔bach_ho`, `quan_phu_f9↔dieu_khach`; `dist(long_duc, thien_duc) === 2` (`0/2880` co-residence). |
| **Bác Sĩ 12** | `fixChi(isThuan ? locPos+i : locPos-i)` | `isThuan = (gender===1 && isDuong) \|\| (gender===-1 && !isDuong)` | `bac_si === loc_ton`; `luc_si === kinh_duong` iff `isThuan`, `=== da_la` iff `!isThuan`; `dist(tieu_hao, dai_hao) === 6`. |
| **Tràng Sinh 12** | `tsStart={2:9, 3:12, 4:6, 5:9, 6:3}[cucId]` | `isThuan` in B3 (diverges from `Quanshu 卷二 L207` `男順女逆`) | Stored as Vietnamese strings (`Trường Sinh`..`Dưỡng`) on `palace.trangSinh`; **NOT** in `starCatalog.js` (`truong_sinh`..`duong` absent from 79-star matrix). |

- **4 Homonymous Collision Audits (`neverInferMeaningFromGeometryAlone: true`):**
  1. `quan_phu_f9` (`Quan Phù` Thái Tuế+4) vs `quan_phu_1ee7` (`Quan Phủ` Bác Sĩ+11) — co-residence verified possible (`ENGINE_CAST` co-residing & disjoint witnesses included).
  2. `dai_hao` (`Đại Hao` Bác Sĩ+9) vs `tue_pha` (`Tuế Phá` Thái Tuế+6, often called `Đại Hao` in Tân Biên / modern VN).
  3. `phuc_duc` star (Thái Tuế+9) vs `phuc_duc` functional palace vs `thien_phuc` (`福星` in Daozang 1607).
  4. `long_duc` (Thái Tuế+7) vs `thien_duc` (`chiYearIndex + 9`, always `dist === 2`).

---

## 3. Workstream I — Remaining Supporting Stars, Fixed-Seat Valid Palaces & Corrected 948-Cell Audit

- **Corrected Post-Wave 21 948-Cell Accounting (`79 × 12 = 948`, `claimedReleasedDelta: 0`):**
  - Historical Wave 21 structured pipeline: **`335`** -> Active post-Wave 21: **`334`** (`33` `RELEASED` + `24` Tier-1 + `184` L241 gated + `6` W18 ready + `34` `SOURCE_LOCATOR_ONLY` + `53` W20/W21 new/upgraded, after reclassifying `thien_khoi:tat_ach` under `OD-SUP-KV-01` Point 4).
  - Barred: **`184`** (`171` `OD-SRC-TB-01` + `12` `OD-SUP-KV-01` Point 2 + `1` Point 4).
  - Quarantined: **`8`**.
  - Mathematically unreachable: **`22`** (`2` `thien_thuong:menh`/`thien_su:menh` + `20` `thien_thuong`/`thien_su` non-seat palaces).
  - Remaining `NO_SOURCE`: **`400`**.
- **Classical Exhaustion Audit (`0` New Pipeline Additions):** Re-audited all `400` `NO_SOURCE` and `34` `SOURCE_LOCATOR_ONLY` cells against Wikisource `紫微斗數全書/卷一..卷三` and `紫微斗數` (1607); rejected `9` homonym/false-positive traps (`恩光`, `台輔/文星`, `定兩官府`, `天喜到白羊`, `天廚`, `死符`, `福星`, `官非`, `小兒`).
- **Fixed-Seat Valid-Palace Specs (`4` AST-validated specs + live witnesses):** `thien_thuong:no_boc` (`menh+5`), `thien_su:tat_ach` (`menh+7`), `thien_thuong+thien_su` flanking `thien_di` (`100%` of charts), and `thien_la:Thìn` / `dia_vong:Tuất` temporal limit seats.
- **Full 79-Star Partition:** `14` (Workstream G) + `24` (Workstream H rings) + `41` across `6` auxiliary families (Workstream I, covering all `39` listed stars + `dao_hoa` + `thien_khong`) = `79/79` catalog `phu_tinh` stars with zero omissions.

---

## 4. Five-Point Anti 1 Handoff

1. **Handoff Point 1 — Scope & Pinning:** Cohort M4A delivers [`wave22-supporting-families-and-rings.v1.json`](wave22-supporting-families-and-rings.v1.json) (`packageSha256 = dc1b3de895515b9bd2c46ca9c8d1be5704ad8465b3fffa25c4015658b5f05964`), pinning [`supporting-948-canonical-classification.v1.json`](../supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json), [`supporting-wave20-external-classical-acquisition.v1.json`](../supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json), [`supporting-wave21-external-classical-acquisition.v1.json`](../supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json), and [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs).
2. **Handoff Point 2 — Census Reconciliation (`334` Active / `400` `NO_SOURCE` / `34` `SOURCE_LOCATOR_ONLY` / `22` `MATHEMATICALLY_UNREACHABLE`):** Anti 1 should update the next canonical 948-cell census successor to adopt the `20` fixed-seat unreachable `thien_thuong`/`thien_su` cells and move `thien_khoi:tat_ach` to `BARRED_KV_POINT4_OD_SUP_KV_01`, preserving `0` newly acquired pipeline additions (`400` `NO_SOURCE` exhausted across checked Ming/Qing Wikisource texts).
3. **Handoff Point 3 — Ring & Tràng Sinh Representation:** Anti 1 & Anti 3 should keep `quan_phu_f9` vs `quan_phu_1ee7`, `dai_hao` vs `tue_pha`, `phuc_duc` star vs palace, and `long_duc` vs `thien_duc` strictly segregated, and note that `Tràng Sinh` 12 stages live on `palace.trangSinh` (Vietnamese labels) and are absent from `starCatalog.js` (`79` `phu_tinh`).
4. **Handoff Point 4 — Unresolved Owner & Rights Gates:** All `25` `b3.formations-ast/3-ext` specs (`14` stars + `7` combos + `4` fixed-seat specs) remain `INERT_SPEC_CANDIDATE` / `WITHHELD` pending `GATE-RIGHTS-WIKISOURCE-02`, `OD-SUPBR-EXT-01`, `OD-COSTAR-PAIRING-01`, `OD-SUP-KV-01`, `OD-SRC-TB-01`, `OD-P2-HAO-01`, and `MDC-D7/1` (`temporal_limit`).
5. **Handoff Point 5 — Verification & Non-Mutation Invariants:** Zero files in `backend/src/**`, `backend/private/**`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or `v3-release.v1.json` were modified (`claimedReleasedDelta: 0`). Verified via [`verify.mjs`](verify.mjs) (`--check`) and [`anti2Wave22SupportingFamiliesAndRings.test.mjs`](../../../../backend/test/anti2Wave22SupportingFamiliesAndRings.test.mjs).

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/supporting-wave22-families-and-rings/verify.mjs --check
node --test backend/test/anti2Wave22SupportingFamiliesAndRings.test.mjs
```
