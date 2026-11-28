# Wave 25 Workstream G (`G01–G06`) — Cross-PR Registry, Anti 1 & Anti 3 Handoffs, Test Registration & Final Accounting

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`, 21 Locks):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false` | `universalPrecedence: null`
> - **Canonical JSON:** [`wave25-sources-and-handoffs.v1.json`](wave25-sources-and-handoffs.v1.json) (`packageSha256 = 972213195e623198631ead841c00944dd03e1190fbbe1e76541086e9a0bbba05`).
> - **Baseline:** `origin/main` `ad32ee8f09efb03559c95f232fd834e31240b69c` (initial Wave 25 base `ef398e6382d982b92acfb20c4f3b52db01718263`; concurrent Anti 1 PRs `#1006`, `#1007`, `#1008` @ `66a1ff1b`, and `#1013` @ `86e79899` landed cleanly on disjoint paths).

---

## 1. `G01` — Cross-PR Registry (`#1011`, `#1012`, `#1014` & PR 4)

All four Wave 25 Anti 2 packages sit on disjoint owned paths (`0` file overlap), keep JSON `< 4,500` lines, and preserve `claimedReleasedDelta: 0`:

| PR / Role | Branch & HEAD / Merge SHA | JSON Lines & `packageSha256` | Verified Scope & Status |
| :--- | :--- | :--- | :--- |
| **PR `#1011` (`WS-A/B`)** | `anti2/wave25-draft-semantic-repair-and-witnesses` @ `23a84b0a694a62862d515a86c454025af269cb25` -> merged `2fc7f884599836ad2cf5c5fc69b4b96f93ab6e14` | `4,052`L; `4b7cf46e1502b3fa01874312622dde19b8b3575898901d5297fb1d0283419e02` | `25`-draft repair (`3` corrected, `4` partial, `7` source-only, `11` blocked, `0` forced), `10` temporal `ast: null`, `150` `sentenceMap` hashes, `75` `#990` + `53` W25 casts + `5` temporal checks. **MERGED.** |
| **PR `#1012` (`WS-C/D`)** | `anti2/wave25-gated-184-and-p2-editorial-audit` @ `43051e8a82d9716ec45c98c914e704a86bd714a3` -> merged `c60f2333cf323cf0ea8db67ad8666ae64f2fc8a5` | `2,571`L; `f177b21d1628333df45ee431dbe77e694e49a37a6a55bf0e87332f9798108584` | `184` gated (`105 DOMAIN + 29 TEMPORAL_D7 + 27 HUMAN_PLATE_NAJ + 23 RIGHTS`), `22` Hao (`17+5`), `#999` `33`-unit pin, `91 = 16 + 75`, `116` beyond-91 P2 (`0` Rule G hits, `4` findings `W25-D-01..04`). **MERGED.** |
| **PR `#1014` (`WS-E`)** | `anti2/wave25-anti3-evidence-validation` @ `bd0d8c96e2522200d7702ec8e3381f1e426e1298` -> merged `ad32ee8f09efb03559c95f232fd834e31240b69c` | `2,061`L; `ec57484d6d50297ed74cd6f23a9bc9af29b44de48250fc950282f4ab1270165e` | `combo_22` D-3 bypass open, `combo_46` fixed, `combo_01` omission open, `63/63` catalog, `400` Tứ Hóa (`381/19`, Khâm Thiên `21/40`), `44` Wanli, `WPQ-01..08`, `7` axes / `18` rules (`5+8+5`), `106 + 10` (`W25-GC-01..10`). **MERGED.** |
| **PR 4 (`WS-F/G`)** | `anti2/wave25-selective-sources-and-handoffs` atop `ad32ee8f09efb03559c95f232fd834e31240b69c` | `1,855`L; `972213195e623198631ead841c00944dd03e1190fbbe1e76541086e9a0bbba05` | `F01–F08` + `G01–G06` across `6` owned files; `0` overlap; `claimedReleasedDelta: 0`. **READY FOR PR 4.** |

---

## 2. `G02` & `G03` — 5-Item Anti 1 & Anti 3 Handoff Contracts

### Anti 1 Release Commander (`G02`)
1. **Owner-Adoption Queue:** `OD-SUP-TIER1-01` (`scope-003` -> `#999` `33` atomic units), `OD-CT13-01..06`, `OD-P2-HAO-01`, `OD-COSTAR-PAIRING-01`, `OD-SUPBR-EXT-01`, and `MDC-D7/1` (zero auto-adoption).
2. **Post-Release Editorial & `W25-D-01..04` Queue:** Land `#991` (`16` `REVISIONS-33`) + `#998` (`75` `COHORT_A1..A5`) = `91` disjoint drafts first, then route `W25-D-01..04` (`P2:loc_ton:thien_di:1`, `P2:da_la:quan_loc:1`, `P2:tham_lang:phuc_duc:2`, `P2:thien_luong:no_boc:2`) and `#1011` repaired drafts through `b3-release-policy/3` (`gemini-4-carbon-high` / `gemini-4-hydrogen-high`).
3. **Human Paleography (`PALEO-PKT-01..06`):** Route `10` `PALEO-W23-01..10` + `13` `#993` findings under `GATE-PLATE-NAJ-03` / `naj-paleographer-signoff-receipt.v1` (`expertVerified: false`).
4. **Rights & Authentication Packets:** Route `GATE-RIGHTS-WIKISOURCE-02` (`revid=13706661` drift vs `7913704`), `TRUNG_CHAU_AND_BAC_PHAI_CLASS_D_RIGHTS` (`ia:ziweidoushujiang0003lubi`/`OL27892678M` & `ia:xingfajituiduans0000wang`/`OL28203807M`), and `GATE-HIST-AUTH-04` to counsel.
5. **Zero Release Delta:** Keep `33/948` Phụ Tinh, `155/168` Chính Tinh, and `237/248` V3 unchanged (`claimedReleasedDelta: 0`) unless Owner acts.

### Anti 3 Advanced Engineering (`G03`)
1. **`combo_22` D-3 Bypass (Open):** Fix `relative_offset_branch` missing `d3TuHoaActive` check in `backend/private/formationsV3Ext/operatorsBasicExt.js` (`L1017-1045` & `L1385-1416`, reproduced on `1975-03-14 h=22`, `W25-GC-01`).
2. **`combo_01` `hoa_tinh`/`linh_tinh` Breaker Omission (Open):** Fix `backend/private/trungChau60/wave24FormationsReconciliation.js:1010` (`1977-06-23 h=8`) omitting `hoa_tinh` and `linh_tinh`.
3. **`combo_46` Parity (Verified Fixed):** Preserve verified `evaluateExt.js:909` fix (`W25-GC-02`, `W25-GC-03`) alongside payload limits.
4. **`#1011` `B10` Unsupported AST Operators (`9`):** Implement `annual_thai_tue_at_palace`, `temporal_limit_star_hit`, `temporal_luu_tinh_tang_dieu_meeting`, `annual_thien_ma_with_costar`, `trang_sinh_in`, `khong_vong_marker_set`, `brightness_quanshu_j3_liem_trinh`, `idle_palace_opposes_and_than_or_menh`, and `wanli_1607_chart_geometry_and_stars` only after Owner contract adoption.
5. **`10` New Golden Fixtures (`W25-GC-01..10`):** Register non-duplicate live charts alongside the `106` committed corpus (`298663ea...`) via Anti 1.

---

## 3. `G04` — [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) & Standalone Test Handoff (Not Mutated in Anti 2 PRs)

Anti 1 should append the following four entries under `## Regression fixture` (never `## Expert-verified golden case`) in [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) and note that upstream `origin/main` `node backend/test/fixtureClasses.test.mjs` currently fails on pre-existing `anti3Wave24ControlledSynthesis.test.mjs` (`0 !== 1`), unrelated to Wave 25 Anti 2:

1. `anti2Wave25DraftRepairAndWitnesses.test.mjs`: `node --test backend/test/anti2Wave25DraftRepairAndWitnesses.test.mjs` & `node docs/engineering/release-preparation/supporting-wave25-draft-repair-and-witnesses/verify.mjs --check --strict-pr-scope`
2. `anti2Wave25GatedAndEditorialAudit.test.mjs`: `node --test backend/test/anti2Wave25GatedAndEditorialAudit.test.mjs` & `node docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/verify.mjs --check --strict-pr-scope`
3. `anti2Wave25Anti3Validation.test.mjs`: `node --test backend/test/anti2Wave25Anti3Validation.test.mjs` & `node docs/engineering/release-preparation/advanced-wave25-anti3-validation/verify.mjs --check --strict-pr-scope`
4. `anti2Wave25SourcesAndHandoffs.test.mjs`: `node --test backend/test/anti2Wave25SourcesAndHandoffs.test.mjs` & `node docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/verify.mjs --check --strict-pr-scope`

---

## 4. `G05–G06` — Final Accounting & 7-Layer Distinction Guard

- **Live V3 Release (`ad32ee8f`):** `237/248` `RELEASED` (`11` `WITHHELD`), `155/168` Chính Tinh, `33/948` Phụ Tinh (`241` distinct Supporting-Star pipeline), `335` historical cumulative / `334` active eligible (`0` reintroduction of `339`), `0/34` & `0/400` reopened.
- **Wave 25 Metrics:** `25` draft successors (`3` corrected + `4` partial + `7` source-only + `11` blocked, `0` forced), `184` gated (`105 + 29 + 27 + 23`), `91 = 16 + 75` + `116` beyond-91 P2 (`0` Rule G hits, `4` findings `W25-D-01..04`), `400` Tứ Hóa (`381/19`, Khâm Thiên `21/40`), `44` Wanli (`0` exact equivalent), `14` blocked editions (`0` unlocked).
- **7-Layer Guard:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`; `runtime_served: NOT_VERIFIED`, `deployed: NOT_VERIFIED`, `claimedReleasedDelta: 0`.
