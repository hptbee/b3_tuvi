# Anti 2 Wave 21 — 94 Non-Tier-1 Domain Clusters (Workstream D) & 13 Unreleased Major-Star Cells + `M3:menh:that_sat:19` (Workstream E)

> **GOVERNANCE LOCK (FAIL-CLOSED / `INERT`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"`
> - Canonical Artifact: [`wave21-domain-94-and-ct13-evidence.v1.json`](wave21-domain-94-and-ct13-evidence.v1.json) (`packageSha256 = f0057528f3037304ee796d2613415383bffc54de29d21f1d7cd93396e567c9f7`)
> - Verifier: [`verify.mjs`](verify.mjs) | Test Suite: [`anti2Wave21DomainAndMajorStars.test.mjs`](../../../../backend/test/anti2Wave21DomainAndMajorStars.test.mjs)

---

## 1. Workstream D — 94 Non-Tier-1 Domain-Gated Cells (4 Clusters)

Disjoint accounting verified against [`supporting-wave17-domain-clusters.v1.json`](../supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json) and [`evidence-readiness-contract-and-241-ledger.v1.json`](../supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json) (`0` overlap with the `24` Tier-1 Pure-J2 cells; `94/94` live positive & negative `ENGINE_CAST` witnesses verified via `castLocalChart`):

| Cluster ID | Decision Key | Cells | Core Unresolved Research Findings |
| :--- | :--- | ---: | :--- |
| `CLUSTER_HAO_INTERPRETATION` | `OD-P2-HAO-01` | `8` | Bác Sĩ ring (`dai_hao`/`tieu_hao`, Quanshu Vol. 2 `天耗`/`小耗`) vs Thái Tuế `tue_pha` (`歲破`) vs Phá Quân (`化耗`); `dist(dai_hao, tieu_hao)=6`, `dist(hao, loc_ton)=3`, `dist(hao, kinh/da)∈{2,4}`; dual-star mirroring on `J2:528/579/798` + `耗使`/`耗忌`. |
| `CLUSTER_COSTAR_PAIRING` | `OD-COSTAR-PAIRING-01` | `46` | Single vs pair & `同宮` vs `Tam Phương Tứ Chính` (`Tả-Hữu`/`Xương-Khúc` co-host only at `Sửu/Mùi`; `Khôi-Việt` `dist∈{2,4,6}`, never same-palace); `OD-Q1-COSTAR-01` (`Q1-C1`/`Q1-C2`); `J3` couplets `財福`/`財宅`; tail verbs `有/逢/遇/同`; odd tokens (`羅陀`/`美陀`/`破殺`/`J2:807`). |
| `CLUSTER_EXTENDED_BRIGHTNESS` | `OD-SUPBR-EXT-01` | `26` | Cross-edition Hỏa/Linh conflict: Qing Toàn Thư (`ws2-1963110`/`WS3`: `寅午戌=廟, 巳酉丑=得地, 申子辰=陷, 亥卯未=利益`) vs Ming `W1V` (`Linh Tinh` 6-branch clash at `丑,卯,辰,申,酉,亥`) vs Wave 17 `RULE-BRIGHT-01/02` (`Thân-Tý-Thìn=đắc`); `J2:480` birth-year triads; `OD-SUP-QUANTITY-01`. |
| `CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS` | `OD-SPEC-AUX-VAR-01` | `14` | `6` R1C female-chart direct Ming W1 (`為吉/不佳`) vs Qing J3 (`為兇/則佳`) polarity inversions; `thien_dieu:phu_the` `玄媼三宮`; `thien_hinh:tu_tuc` `子宮`; `loc_ton` (`陷地減福` vs all-Miao tables, `截路空亡`, `相生`); `kiep_sat:tu_tuc` preamble. |
| **Total** | **`OD-DOM-CLUSTERS-94-01`** | **`94`** | **`94` unique cells, `94/94` pos/neg `ENGINE_CAST` witnesses** |

---

## 2. Workstream E — 13 Remaining Unreleased Major-Star Cells + `M3:menh:that_sat:19`

Verified against [`wave14-chinhtinh-disposition.v1.json`](../chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json), [`chinh-tinh-final-13-evidence.v1.json`](../../../planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json), [`wave16-that-sat-19-isolated-handoff.v1.json`](../chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json), Wikisource `紫微斗數全書/卷一..卷三`, and `紫微斗數` (1607 *Wanli Xu Daozang* 18-Flying-Star check):

- **`OD-CT13-01` (`3` cells — `huynh_de:thai_duong`, `tu_tuc:thai_duong`, `tat_ach:thai_duong`):** Wikisource Vol. 1 `問太陽星所主若何` confirms `男女宮得八座...主生貴子` and `目下有憂`; still blocked on `OPEN:TD-DN-GRADE-P2` (`Tý/Ngọ` vs `DN_BOUNDARY_OPEN`), `OPEN:J2-604-LEFT`, `OPEN:SET-OUTSIDE-PALACE`, and `MDC-D3/1#D3-HUA-AGREE`.
- **`OD-CT13-02` (`1` cell — `phu_the:thai_am`):** `NO_NEW_PRIMARY_EVIDENCE_FOUND`; blocked on `OPEN:HAOJI-COMPOUND`, `D3-HUA-AGREE`, and `W1` frame 5-6 check (`夫同同` -> `天同同`).
- **`OD-CT13-03` (`1` cell — `phu_the:thien_phu`):** `NO_NEW_PRIMARY_EVIDENCE_FOUND`; blocked on `OPEN:XIANGSHENG-LEFT` (Earth star beyond `寅`) and `W1-R09/R10` (`紫微同諧老`) vs B3 (`晚娶得諧老`).
- **`OD-CT13-04` (`1` cell — `thien_di:liem_trinh`):** `NO_NEW_PRIMARY_EVIDENCE_FOUND`; blocked on `OPEN:SET-OUTSIDE-PALACE` (`三方`), `OPEN:SHA-UNDEFINED` (`兇殺`), and `OD-INTERP-01` mortality-tail guard (`死於外道`).
- **`OD-CT13-05` (`2` cells — `quan_loc:thien_dong`, `thien_di:thien_phu`):** `NO_NEW_PRIMARY_EVIDENCE_FOUND`; blocked on human paleographic sign-off (`HQ-01` on `v2_f0019.jpg`, `W1-J4-THIENDI-HUYNHDE` on `v2_f0015.jpg`), `CSI-D-055`, and `OD-TEXT-J2-694-FUCHI`.
- **`OD-CT13-06` (`5` cells — `tai_bach:that_sat`, `phuc_duc:thien_luong`, `dien_trach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`):** `問天梁` full Vol. 1 context captured (`居奴僕、疾厄、相貌作豐餘之論。見廉貞刑忌，必無災厄克激之虞`), while `萬曆續道藏本` confirms `0` entries for these 8 major stars; all 5 retain `SOURCE:NO_ENTRY` / `OD-UX-01` (`6/12` reciprocal J2 pairs already released on host stars).
- **`M3:menh:that_sat:19` (`1` additional unit on `that_sat:menh`):** Vol. 1 `女命旺地，財權服眾` vs Vol. 2 `女命愁逢七殺星...刑夫歷苦辛` confirms dual-tradition qualification; isolated `wave2ThatSat19IsolatedSuccessor.js` (`CONJUNCTIVE_ZONE` + `W2B-TS19-TS09A` `LIVE_PEER`) closes all 6 Case (a)/(b) traps with `0/237` V3 drift pending Owner opt-in + fresh Round-2 `gemini-4-carbon-high` review.

---

## 3. Five-Point Anti 1 Handoffs (Non-Mutating, Fail-Closed)

### Handoff A — Workstream D (`OD-DOM-CLUSTERS-94-01`: 94 Non-Tier-1 Supporting Cells)
1. **Exact Scope & Identifiers:** `94` disjoint non-Tier-1 supporting cells (`8` `OD-P2-HAO-01` + `46` `OD-COSTAR-PAIRING-01` + `26` `OD-SUPBR-EXT-01` + `14` `OD-SPEC-AUX-VAR-01`), `0` overlap with Tier-1 (`24`) or live released supporting cells (`33`).
2. **Pinned Artifacts & Digests:** [`wave21-domain-94-and-ct13-evidence.v1.json`](wave21-domain-94-and-ct13-evidence.v1.json) (`packageSha256 = f0057528f3037304ee796d2613415383bffc54de29d21f1d7cd93396e567c9f7`), pinning [`supporting-wave17-domain-clusters.v1.json`](../supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json) and [`evidence-readiness-contract-and-241-ledger.v1.json`](../supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json).
3. **Unresolved Owner Decisions & External Gates:** Owner rulings required on `OD-P2-HAO-01` / `GATE-P2-HAO-IDENTITY-05`, `OD-COSTAR-PAIRING-01` (`OD-Q1-COSTAR-01`, `OD-P3-COSTARS`, `OD-SUP-VERB-HAO-01`, `OD-SUP-J3-COMPOUND-PALACE-01`), `OD-SUPBR-EXT-01` (explicit choice among Qing `WQC/WS3`, Ming `W1V`, or Wave 17 Nam Phái Hỏa/Linh tables + `OD-SUP-QUANTITY-01`), and `OD-SPEC-AUX-VAR-01` (`GATE-EDITION-VARIANT-04` dual-polarity display + `OD-SUPCTX-S4-01`), alongside `GATE-RIGHTS-WIKISOURCE-02` and `GATE-PLATE-NAJ-03`.
4. **Anti 1 Non-Mutating Integration Steps:** Do NOT activate any predicate or mutate `v3-release.v1.json` / `AUTHORITY_V2` until explicit Owner adoption PRs land per sub-decision; when drafting contracts, consume `proposedSemanticPredicateSpec` and competing-interpretation disclosures directly from `workstreamD_nonTier1Domain94`, and keep Wave 17 `RULE-BRIGHT-01/02` separated from Toàn Thư `WQC/WS3` provenance.
5. **Fail-Closed Verification & Release Invariants:** Preserve `publication: "WITHHELD"`, `ownerAuthorized: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, and `claimedReleasedDelta: 0`; require independent verification + digest-bound `gemini-4-carbon-high` review before any future V3 registration.

### Handoff B — Workstream E (`OD-CT13-01..06` & `M3:menh:that_sat:19`)
1. **Exact Scope & Identifiers:** `13` unreleased non-Mệnh Major-Star cells (`OD-CT13-01..06`, `8` `NON_ABSENT_J2_WITHHELD_SUCCESSOR` + `5` `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4`) plus `1` additional Mệnh unit (`M3:menh:that_sat:19`, `v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ`), preserving `155/168` released Major-Star cells and `237/248` V3 units.
2. **Pinned Artifacts & Digests:** `workstreamE_majorStars13PlusThatSat19` inside [`wave21-domain-94-and-ct13-evidence.v1.json`](wave21-domain-94-and-ct13-evidence.v1.json) (`f0057528f3037304ee796d2613415383bffc54de29d21f1d7cd93396e567c9f7`), cross-pinned against [`wave14-chinhtinh-disposition.v1.json`](../chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json), [`chinh-tinh-final-13-evidence.v1.json`](../../../planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json), and [`wave16-that-sat-19-isolated-handoff.v1.json`](../chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json).
3. **Unresolved Owner Decisions & External Gates:** `M3:menh:that_sat:19` awaits Owner isolated-loader opt-in + fresh Round-2 `gemini-4-carbon-high` editorial review; `OD-CT13-01..06` await Owner rulings (`P2-BR-DN`, `HAOJI`, `XIANGSHENG-LEFT`, `SANFANG`/`XIONG_SHA`, `OD-UX-01` boundary) and human paleographic sign-offs (`HQ-01`, `W1-J4-THIENDI-HUYNHDE`, `W1-R09/R10`, `v2_f0012`, `v2_f0015`).
4. **Anti 1 Non-Mutating Integration Steps:** Keep `wave2-*` and `REVISIONS-32.json` untouched; wire `M3:menh:that_sat:19` strictly via isolated opt-in `wave2ThatSat19IsolatedSuccessor.js` once Owner authorizes, preserving `M3:menh:liem_trinh:09` digest `18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`; do not fabricate entries for the `5` `OD-CT13-06` own-entry-absent cells.
5. **Fail-Closed Verification & Release Invariants:** All `14` Major-Star entries remain `WITHHELD` with `0/237` V3 drift, verified by [`verify.mjs`](verify.mjs) (`--check`) and [`anti2Wave21DomainAndMajorStars.test.mjs`](../../../../backend/test/anti2Wave21DomainAndMajorStars.test.mjs).

---

## 4. Verification Commands

```bash
node docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/verify.mjs --check
node --test backend/test/anti2Wave21DomainAndMajorStars.test.mjs
```
