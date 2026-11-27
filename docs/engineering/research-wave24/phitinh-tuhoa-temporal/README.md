# Anti 3 Wave 24 Cohort 2 (`[Anti3][PhiTinh][Temporal]`) — Tứ Hóa, Phi Tinh, Khâm Thiên & Temporal `WPQ-01..08` Reconciliation

> **GOVERNANCE LOCK (FAIL-CLOSED):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `promotedToCatalog: false`, `runtimeActivated: false`, `d3NonNatalActivated: false`, `d7TemporalActivated: false`, `namPhaiCastRulesUnchanged: true`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `netting: false`, `proseAllowed: false`.

- **Audit Schema:** `b3.wave24.anti3.phitinh-tuhoa-temporal-audit/1`
- **Deterministic Audit Artifact:** [`wave24-phitinh-temporal-audit.v1.json`](./wave24-phitinh-temporal-audit.v1.json) (`artifactSha256 = b3ae7bb670998e9eb3591a42a05d3e0b16db8356b5d6f3096993794a578a979f`)
- **Deterministic Verifier:** [`build-and-verify.mjs`](./build-and-verify.mjs)
- **Verification Test Suite:** [`anti3Wave24PhiTinhTemporal.test.mjs`](../../../../backend/test/anti3Wave24PhiTinhTemporal.test.mjs)
- **Pinned Read-Only Inputs:**
  - Wave 23 Anti 3 Handoff ([`wave23-advanced-anti3-handoffs.v1.json`](../../release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json)): `packageSha256 = 4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545` (`workstreamD02_tuHoaPhiTinhKhamThienContracts.proofReceiptSha256 = 5567dcca05f74f5bd631c202473f357a26cc3b68cae38c2d74554f61a8674c6d`)
  - Wave 22 44-Record Wanli 1607 Reconciliation ([`wave22-corrected-948-accounting-and-school44.v1.json`](../../release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json)): `packageSha256 = d66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1`
  - Wave 22 M3B Cross-School Tứ Hóa & Temporal Dossier ([`wave22-bacphai-khamthien-tuhoa-temporal.v1.json`](../../release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json)): `packageSha256 = 42def6b6e8f6d4ae9fc4de87bb3452db4b473bb1d2bb04af89de4cbf8ed03d5d`
  - Canonical Runtime Pins (untouched): [`tuHoaMap.json`](../../../../backend/src/data/tuHoaMap.json) (`lfSha256 = 9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494`), [`profiles.v1.json`](../../../../backend/src/knowledge/tuHoa/profiles.v1.json) (`profileSetSha256 = c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea`)

---

## Private `backend/private/phiTinh/` Architecture & Clean-Worktree Packaging

- [`chartDigestLocal.js`](../../../../backend/private/phiTinh/chartDigestLocal.js): Pure `ajv`-free SHA-256 chart digest and local cast re-export from `natalCast.js`, decoupling all private `phiTinh` modules from `interpretationV3/preview/evaluate.js` (`0` `ajv` imports across `backend/private/phiTinh/*.js`).
- [`wanli1607HistoricalComparison.js`](../../../../backend/private/phiTinh/wanli1607HistoricalComparison.js): Read-only, SHA-256-pinned consumer of PR `#978`'s 44-record Wanli 1607 (`十八飛星`) corpus (`6` `CONDITIONAL_EQUIVALENCE`, `10` `NAME_COLLISION`, `23` `PLACEMENT_CONFLICT`, `5` `PALACE_SCOPE_CONFLICT`; `0` `VERIFIED_EQUIVALENT`), keeping every record (`autoEquivalentToNamPhai: false`, `releasableInV3: false`) strictly isolated from Nam Phái cast rules.
- [`songLocAndSongKyContracts.js`](../../../../backend/private/phiTinh/songLocAndSongKyContracts.js): Two-stratum Song Lộc & Song Kỵ contract evaluator (`A3-D02-SONG-LOC-SONG-KY`) separating Stratum 1 Classical Natal Static antecedents (`Lộc Tồn` + natal `Hóa Lộc`, `MINH_LOC_AM_LOC` Nhị Hợp, non-netting `LOC_PHUNG_XUNG_PHA`, single natal `Hóa Kỵ` max 1 + `Đà La`) from Stratum 2 Post-Ming Multi-Plate overlaps (`TRUNG_DIEP_HOA_LOC`, `DOI_CUNG_SONG_LOC`, `TRUNG_DIEP_HOA_KY`, `XUNG_BAN_MENH`, `XUNG_DAI_VAN`), enforcing `duplicatePathCount === 0` and zero polarity inference or netting.
- [`temporalWpqContracts.js`](../../../../backend/private/phiTinh/temporalWpqContracts.js): Reconciles all 8 `WPQ-01..08` temporal contracts, 5-year Nam/Bắc Đẩu sub-window & dual-star `UNRESOLVED` guard (`WPQ-06`), Đẩu Quân 3-anchor + Khâm Thiên exclusion + leap-day-10 vs day-15 boundary locks (`WPQ-04` + `WPQ-08`), `1-6` *Nhất Lục Cộng Tông* vs `1-9` *Khí Số Vị* palace partners, `D3-A/B/C/D3-EXT-01` Owner options, and unattested folk Tứ Hóa swap auditing.
- [`multiPlateInteractions.js`](../../../../backend/private/phiTinh/multiPlateInteractions.js) & [`index.js`](../../../../backend/private/phiTinh/index.js): Enriches multi-plate overlaps and trigger chains with `periodKey`, `carrierRelation` (`DUPLICATE_CARRIER_SAME_STAR` vs `DISTINCT_CARRIERS_CO_LOCATED`), `triggerSelfEdge`, `triggerOppositeEdge`, `triggerEdgeOrientation`, `distinctPeriodSummary`, `unresolvedOutcomeSummary`, and `#983` call-scoped `TemporalEvalContext` sharing (`evaluateMultiPlatePhiTinhInteractionsWithContext`).

---

## Workstreams D, E, F Status Summary (`D01..F09`)

| ID | Workstream Requirement | Status | Key Verified Evidence |
| --- | --- | --- | --- |
| `D01` | 10 stems × 10 profiles × 4 slots matrix parity | `PASS` | `400/400` exact cell parity with `#980`/`#989` (`381` attested + `19` `UNRESOLVED_OR_GATED`), consensus `Giáp, Ất, Bính, Đinh, Kỷ` vs disputed `Mậu, Canh, Tân, Nhâm, Quý` |
| `D02` | Disputed variants, folk swap audit & zero winner | `PASS` | B3 D-3 `4` disputed cells vs extended `6` (`+ Mậu:hoa_khoa, Quý:hoa_khoa`), `9/9` unattested folk swaps rejected, `winnerProfileId: null` |
| `D03` | Partial Bắc Phái / Khâm Thiên (`21/40` vs `19/40`) | `PASS` | `bac-phai-kham-thien-attested-partial` keeps all `19/40` missing cells `UNRESOLVED` with zero cross-profile slot borrowing |
| `D04` | `D3-A/B/C`, `D3-EXT-01` & D-3 adversarial guards | `PASS` | Valid consensus `MATCH`, disputed `TU_HOA_PROFILE_DEPENDENT`, missing `TU_HOA_UNASSIGNED_CELL`, wrong-profile, `11/11` non-natal layers `TU_HOA_DECADAL_OUT_OF_SCOPE`, forged spoof blocked |
| `D05` | `#978` 44-record Wanli 1607 read-only comparison API | `PASS` | `6` conditional, `10` name collision, `23` placement conflict, `5` palace scope conflict; `0` auto-equivalent or releasable; Nam Phái chart digest immutable |
| `E01` | 48-edge Ngũ Hổ Độn palace-stem graph | `PASS` | `12` nodes, `48` unique `(sourceBranchId, hoaSlot)` edges, `PHI_NHAP_XUAT` vs `PHI_NHAP_BAT_XUAT`, tampered stem & uncertain calendar fail-closed |
| `E02` | All `120` Lai Nhân Cung states & collisions | `PASS` | `Dần..Hợi` (`0` Tí/Sửu), `Tân` `[2,4]->4` & `Nhâm` `[1,3]->3`, `10/120` `NOI_CUC_TU_LAP_MENH`, fixed-Mệnh bijection vs global `12-to-1`, `1-6` vs `1-9` partners |
| `E03` | Tự Hóa Ly Tâm (`to === from`) vs Hướng Tâm (`1-7`) | `PASS` | Carrier/target/orientation/profile verified across schools; zero dated-event claims |
| `E04` | Song Lộc two-stratum separation & non-netting | `PASS` | Natal `Lộc Tồn + Hóa Lộc` (`MINH_LOC_AM_LOC`, `LOC_PHUNG_XUNG_PHA` `bothKept: true`) strictly separated from multi-plate `TRUNG_DIEP_HOA_LOC` / `DOI_CUNG_SONG_LOC`; `duplicatePathCount: 0` |
| `E05` | Song Kỵ antecedents vs dual-Hóa-Kỵ multi-plate | `PASS` | Single natal `Hóa Kỵ` (`max 1`) + `Đà La` antecedent separated from multi-plate `TRUNG_DIEP_HOA_KY` / `XUNG_BAN_MENH` / `XUNG_DAI_VAN`; disputed stems fail closed |
| `E06` | Bounded `Kỵ Chuyển Kỵ` traversal (`maxHops: 12`) | `PASS` | 1-hop self-loop, 2-hop cycle, 12-hop ring cycle, `maxHops` truncation, `DUPLICATE_OUTGOING_HOA_KY_EDGE`, unresolved slot halt, immutable `edgesSha256` |
| `E07` | Multi-plate engine contract reconciliation | `PASS` | `DUPLICATE_CARRIER_SAME_STAR` vs `DISTINCT_CARRIERS_CO_LOCATED`, self vs opposite trigger chains, distinct/repeated period stems, `#983` context parity, `winner: null`, `netting: false` |
| `F01` | Exact 8 `WPQ-01..08` contract & profile mapping | `PASS` | `8/8` `WPQ-01..08` mapped to exact profile IDs with `silentSubstitutionAllowed: false` |
| `F02` | Đại Vận boundaries, start-age & 5-year Nam/Bắc Đẩu | `PASS` | 5-row `startAge = cucNumber` divergence, `[startAge, startAge+4]` vs `[startAge+5, startAge+9]`, dual-star `UNRESOLVED`, Khâm Thiên exclusion, pre-birth / pre-period / post-period refusal |
| `F03` | Tiểu Vận & Khâm Thiên exclusion (`WPQ-02`) | `PASS` | `iztro-pinned-age1-sex-triad`, T1 `LN-2` conflation `BLOCKED`, Khâm Thiên `EXCLUDED_BY_SCHOOL_DOCTRINE` |
| `F04` | Lưu Niên / Thái Tuế fixed pointer (`WPQ-03`) | `PASS` | `quanshu-ming-qing-year-branch-palace-v1`, `flowYearMenhRotation: "not_applied"`, `P7-T01` emphasis flag, zero cross-year state leak |
| `F05` | Đẩu Quân lock & leap-month day-10 block (`WPQ-04/08`) | `PASS` | `D7_DAU_QUAN_BOUNDARY_LOCK` (`11` non-Mệnh palaces gated), `1995-10-03` leap-day-10 `BLOCKED` (`LEAP_MONTH_NATAL_CONVENTION_CONFLICT`) vs leap-day-15 `SUPPORTED_WITH_CONVENTION` |
| `F06` | Calendar V4 uncertainty, Tết, late-Tí & hour guards | `PASS` | All `4` Calendar V4 dates (`2117-02-01`, etc.) `LUNAR_YEAR_BOUNDARY_UNCERTAIN`, `1967-07-07` `CALENDAR_CERTAINTY_NOT_COMPUTED`, Tết rollover, `23:00` `NATAL_YEAR_TY_ROLLOVER_CONVENTION`, missing/invalid hour blocked |
| `F07` | Cross-period transformations (`WPQ-07`) | `PASS` | Toàn Thư / VN Tam Hợp zero Đại/Lưu Tứ Hóa, D-3 non-natal refusal, Trung Châu 3-plate & Bắc Phái multi-plate `WITHHELD` / `BLOCKED_UNADOPTED` |
| `F08` | D-7 & D-3 adversarial controls | `PASS` | Forged D-7 capability stays `NOT_ADOPTED`; authority spoofing flags & Proxy/throwing-getter inputs rejected with `trapCount === 0` |
| `F09` | `#983` call-scoped context & `#976` cache isolation | `PASS` | Mutated birth/view inputs & alternating independent charts on shared `TemporalEvalContext` match fresh evaluations with zero global mutable cache |

---

## Exact `WPQ-01..08` Contract Mapping

| Spec ID | Implementation Status | D-7 Runtime Gate | Bound Profile / Contract IDs |
| --- | --- | --- | --- |
| `WPQ-01` | `PARTIAL_PRIVATE_GATED` | `NOT_ADOPTED` (`DV-5_PARALLEL_NAMED_CANDIDATES`) | `quanshu-classical-major-v1`, `iztro-pinned-menh-cuc-decadal`, `iztro-pinned-menh-cuc-decadal-stem-v1`, `iztro-pinned-menh-cuc-decadal-mutagen-v1` |
| `WPQ-02` | `PRIVATE_GATED` | `NOT_ADOPTED` (`BLOCKED`) | `iztro-pinned-age1-sex-triad`, `BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET` |
| `WPQ-03` | `PRIVATE_GATED` | `LN-1 NOT_ADOPTED`; `LN-3/LN-4 BLOCKED` | `quanshu-ming-qing-year-branch-palace-v1`, `TRUNG_CHAU_THREE_PLATE` |
| `WPQ-04` | `PRIVATE_GATED` | `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL UNRESOLVED` | `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL`, `quanshuAnnualThaiTue`, `t1NatalThaiTue`, `t1TieuHanAnchor`, `BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET` |
| `WPQ-05` | `PARTIAL_PRIVATE_GATED` | `BLOCKED / PROPOSED_ONLY` (`ANNUAL_THIEN_MA_T1`) | `tan-bien-annual-ma-working-edition-v1`, `P7-C-T1-ANNUAL`, `BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET` |
| `WPQ-06` | `PARTIAL_PRIVATE_GATED` | `BLOCKED` (`STAR_MEMBERSHIP_AND_DUAL_STARS_UNRESOLVED`) | `quanshu-classical-major-v1`, `iztro-pinned-menh-cuc-decadal`, `BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET` |
| `WPQ-07` | `PRIVATE_GATED` | `BLOCKED` under `MDC-D3/1#L-10` & `MDC-D7/1#D7-LN1` | `MDC-D3/1#L-10`, `MDC-D7/1#D7-LN1`, `TRUNG_CHAU_THREE_PLATE`, `b3.private.phi-tinh-multi-plate-interactions/1` |
| `WPQ-08` | `IMPLEMENTED_PRIVATE_INERT` | `CONVENTION_GATED` (`CALENDAR_V4_CERTAINTY_REQUIRED`) | `b3-vietnamese-utc7/v1`, `quanshu-classical-major-v1`, `quanshu-ming-qing-year-branch-palace-v1` |

All **17** `#989` D02 discriminating live witnesses (`6` `phiTinhAndLaiNhanWitnesses6` + `5` `disputedStemD3AndGraphWitnesses5` + `6` `temporalAndGateWitnesses6`) verify `17/17` (`passedCount = 17`).

---

## Anti 1 / Anti 3 Coordinator Handoff (5-Point Contract)

1. **Source & Target:** Anti 3 Wave 24 Cohort 2 (`[Anti3][PhiTinh][Temporal]`, worker `w24-phitinh`) -> Anti 3 Coordinator / Anti 1 Release Commander on branch `anti3/wave24-phitinh-tuhoa-temporal`.
2. **Scope & Stage:** Private Layer-3 reconciliation strictly inside `backend/private/phiTinh/**`, `backend/test/anti3Wave24PhiTinhTemporal.test.mjs`, and `docs/engineering/research-wave24/phitinh-tuhoa-temporal/**`. Strictly `INERT` / `WITHHELD`, zero public exposure, zero changes to `backend/src/**`, `tuHoaMap.json`, `profiles.v1.json`, or Nam Phái cast rules.
3. **Evidence & Verification:** Executed `node docs/engineering/research-wave24/phitinh-tuhoa-temporal/build-and-verify.mjs --check`, `node --test backend/test/anti3Wave24PhiTinhTemporal.test.mjs`, full `phiTinh` + `temporal` + `multiPlate` + `cache` regression suites, and `npm run docs:links`. Unrun checks: Docker/container packaging (`DEFERRED` per Owner directive), formal source authentication, and legal rights clearance.
4. **Remaining Blockers & Owner Decisions:** `D3-B` / `D3-C` multi-profile or Canh unblock rulings (`HW-01`, `HW-09`, `TSV-02`), primary Class D Bắc Phái / Khâm Thiên text ingestion (`19/40` cells still `UNRESOLVED_OR_GATED`), `MDC-D7/1` temporal profile adoption (`WPQ-01..07`), `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL`, `WPQ-06` dual-star membership, and Owner decision on keeping Wanli 1607 isolated in research-only mode.
5. **Next Implementation Task:** Consume `backend/private/phiTinh/index.js` exports (`inspectWanli1607HistoricalMatrix`, `evaluateSongLocAndSongKyContract`, `inspectWpqTemporalContractMapping`, `evaluateAllWpqTemporalPredicates`, `evaluateMultiPlatePhiTinhInteractionsWithContext`) in downstream private Wave 24 integration verification without activating runtime D-3 non-natal or D-7 layers.

## Verification

```bash
node docs/engineering/research-wave24/phitinh-tuhoa-temporal/build-and-verify.mjs --check
node --test backend/test/anti3Wave24PhiTinhTemporal.test.mjs
npm run docs:links
```
