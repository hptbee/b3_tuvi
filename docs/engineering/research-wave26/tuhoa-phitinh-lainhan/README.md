# Anti 3 Phase 2 PR 3 (Wave 26) — Tứ Hóa Cross-School Semantic Catalog, Visualizable Phi Tinh Patterns & 3-School Lai Nhân Cung Engine

> **GOVERNANCE LOCK (FAIL-CLOSED):**
> `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `httpRoutes: false` | `scoring: "NONE"` | `netting: false` | `winner: null` | `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `temporalActivation: "INERT_RESEARCH_SPEC_ONLY"` | `runtimeActivated: false` | `expertVerified: false`.
> Strictly additive under `backend/private/phiTinh/` and `docs/engineering/research-wave26/tuhoa-phitinh-lainhan/`: zero edits to `backend/src/**`, `frontend/src/**`, `backend/test/**` (`696` files unchanged), `backend/scripts/**`, `docs/knowledge/releases/**`, `docs/planning/**`, `deploy/**`, or existing `backend/private/phiTinh/` files.

---

## 1. Deliverables & Canonical Digests

| Deliverable | Scope | Path / Pin |
| :--- | :--- | :--- |
| **Phase D1 & D2 Module** | `400`-entry cross-school matrix reconciliation (`381/400` attested, `19/400` `UNRESOLVED_OR_GATED`, `9/9` rejected folk swaps) & `18`-carrier (`14` major + `4` supporting, `43` active entries + `that_sat` zero-Hoa boundary) non-universal contextual semantic catalog | [`tuHoaSemanticCatalog.js`](../../../../backend/private/phiTinh/tuHoaSemanticCatalog.js) |
| **Phase D3 Module** | Visualizable `12`-node / `48`-edge Phi Tinh Graph DTO with per-edge claim provenance & `TOPOLOGY_ONLY_NO_SEMANTIC_RULE` lock, plus Wave 22 `WN-06`/`WN-09` evaluators (`detectLocChuyenKy`, `detectPhapTuong`, `detectXuyenLien`) integrated into `evaluateCompletePhiTinhPatterns` | [`phiTinhVisualGraphAndPatterns.js`](../../../../backend/private/phiTinh/phiTinhVisualGraphAndPatterns.js) |
| **Phase E Module** | Non-merged 3-School Lai Nhân Cung comparator (`nam_phai_toan_thu`, `trung_chau_three_plate`, `bac_phai_kham_thien`) & `120/120` `(canIndex × menhBranchId)` reference corpus builder | [`laiNhanThreeSchoolComparator.js`](../../../../backend/private/phiTinh/laiNhanThreeSchoolComparator.js) |
| **Deterministic Builder & Verifier** | Recomputes Phases D & E across all `10` stems (`ENGINE_CAST`), `120` Lai Nhân states, calendar-uncertainty negative controls, and hygiene scans (`--check`) | [`build-and-verify.mjs`](./build-and-verify.mjs) |
| **Wave 26 Package Snapshot** | Canonical verification artifact (`artifactSha256 = c61959fd28951cfa4846e2de98ead315f6c0f0fa6dc259357babf8b99d587472`) | [`wave26-tuhoa-phitinh-lainhan.v1.json`](./wave26-tuhoa-phitinh-lainhan.v1.json) |
| **Committed 120-State Lai Nhân Corpus** | Complete `120/120` state table (`corpusSha256 = f7437176be598ab4b3bf21f3b8ccb5e390926bd1e17686c32f3d340df44e09fd`) | [`lai-nhan-120-reference-corpus.v1.json`](./lai-nhan-120-reference-corpus.v1.json) |

---

## 2. Verified Technical Highlights

### Phase D1 & D2 — Tứ Hóa Cross-School Matrix & Semantic Catalog
- **Exact `400`-cell reconciliation (`reconcileCrossSchool400Matrix`):** `381/400` attested (`360/360` across `9` complete profiles + `21/40` in `bac-phai-kham-thien-attested-partial` / `19/40` `UNRESOLVED_OR_GATED`), `36/40` B3 D-3 unanimous vs `4/40` B3 D-3 disputed (`Canh:hoa_khoa`, `Canh:hoa_ky`, `Tân:hoa_quyen`, `Nhâm:hoa_khoa`), `34/40` extended unanimous vs `6/40` extended disputed (`+ Mậu:hoa_khoa`, `+ Quý:hoa_khoa`), and `9/9` unattested folk swaps rejected fail-closed.
- **`18`-Carrier Semantic Catalog (`TU_HOA_CARRIER_SEMANTIC_CATALOG`, `43` active `(carrierStarId, hoaType)` entries):** Covers all `14` major stars (explicitly locking `that_sat` with `0` Hoa slots across all `10` profiles and isolating `thien_tuong:hoa_ky` as Ming `W1` `GYWTX`-only disputed) and all `4` Tứ Hóa-eligible supporting carriers (`van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`).
- **Anti-universal polarity lock:** Every entry sets `contextualPolarity.universalPolarityAllowed: false`, encoding Tứ Mộ / Thủy cục / Tài-Điền storage vs rupture distinctions (`vu_khuc:hoa_ky`, `thai_am:hoa_ky`, `thien_dong:hoa_ky`, `cu_mon:hoa_ky`, `liem_trinh:hoa_ky`, `tham_lang:hoa_ky`), `Hóa Lộc + Không/Kiếp/Kỵ` non-netting coexistence, and `Hóa Khoa` bounded mitigation limits across `namPhaiToanThu`, `trungChau`, and `bacPhaiTheDung`.
- **Authority lock (`evaluateChartTuHoaSemantics`):** Evaluates `NATAL` only; refuses `DAI_HAN`, `LUU_NIEN`, `PHI_HOA`, and all other non-natal layers with `NON_NATAL_LAYER_BLOCKED_D3`.

### Phase D3 — Visualizable Phi Tinh Graph DTO & Wave 22 `WN-06`/`WN-09` Evaluators
- **Visualizable Graph DTO (`buildVisualizablePhiTinhGraph`):** Emits `nodes[12]` (`branchId`, `functionPalaceId`, `palaceStem`, `isLaiNhan`, `starAnchors`, `incomingEdgeIds[]`, `outgoingEdgeIds[]`, `selfLoopEdgeIds[]`, `oppositeChordEdgeIds[]`, `inDegree`, `outDegree`) and `edges[48]` enriched with per-edge `claimId`, `epistemicClass`, `schoolAttribution`, `d3CrossProfileDeterminate`, `witnessLocators[]`, `sourceAuthentication: "UNRESOLVED"`, and `rights: "UNRESOLVED"`.
- **Zero topology-only semantic inference:** Unbound edges explicitly carry `semanticRuleBinding: "TOPOLOGY_ONLY_NO_SEMANTIC_RULE"`; interpretive references require explicit school-specific semantic rule bindings.
- **New structural evaluators integrated into `evaluateCompletePhiTinhPatterns`:**
  - `detectLocChuyenKy(graph)` (*Lộc Chuyển Kỵ*, `WN-06`): traces `A --LOC--> B --KY--> C` across all `12` origins, tracking return-to-origin, `1-7` xung-origin, intermediate self-Kỵ, and unresolved D-3/partial-profile halts.
  - `detectPhapTuong(graph)` (*Pháp Tượng*, `WN-09`): mirrors every palace's Tự Hóa (`LY_TAM` / `HUONG_TAM`) back to the natal birth-year `生年四化` palace carrying the same Hoa type (and Lai Nhân Thể origin), halting cleanly on unresolved natal slots.
  - `detectXuyenLien(graph)` (*Xuyến Liên*): detects multi-palace same-Hoa linking across `TU_HOA_SAME_HOA_XUYEN_LIEN`, `CONVERGENT_INCOMING_SAME_HOA_XUYEN_LIEN`, `RECIPROCAL_SAME_HOA_EXCHANGE`, and `INCOMING_TO_SELF_TU_HOA_SAME_HOA_LINK`.
  - Integrated alongside existing `Tự Hóa`, `Song Lộc`/`Song Kỵ`, `Kỵ Chuyển Kỵ`, and `Lộc Tùy Kỵ Tẩu`.

### Phase E — 3-School Lai Nhân Cung Comparator & `120`-State Corpus
- **Non-merged 3-school comparator (`compareLaiNhanAcrossThreeSchools`):**
  - `nam_phai_toan_thu`: `ABSENT_NOT_USED` (`0` Ming/Qing Toàn Thư occurrences; `Ngũ Hổ Độn` used solely for Nạp Âm Cục; `laiNhanProjected: false`).
  - `trung_chau_three_plate`: `ABSENT_REPLACED_BY_THREE_PLATE` (anchored on Mệnh–Thân–Phúc Đức + 3-plate progression; `laiNhanProjected: false`).
  - `bac_phai_kham_thien`: `CORE_MANDATORY_PRIVATE_INERT` (`Dần..Hợi` unique branch, `NOI_CUC`/`NGOAI_CUC`/`NOI_CUC_TU_LAP_MENH`, `isTuChinhVi`, `1–6` *Nhất Lục Cộng Tông* & `1–9` *Khí Số Vị* partners, `10`-profile outgoing 4-Hoa Thể/Dụng vector, and structural claim slots tagged `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` / `CLASS_D_CORPUS_UNINGESTED`).
- **`120`-state corpus (`buildCommitted120LaiNhanReferenceCorpus`):** `120/120` `(canIndex × menhBranchId)` states, `0` Tí/Sửu hits, `Tân [2,4] -> 4` (`12/12`), `Nhâm [1,3] -> 3` (`12/12`), `60/60` Nội/Ngoại Cục, `10/120` `NOI_CUC_TU_LAP_MENH`, `40/120` Tứ Chính Vị, `1–6` & `1–9` partners, and 3-school slots.

---

## 3. 5-Point Cross-Anti Handoffs

### A. `Anti 3 -> Anti 1` Handoff (Visualizable Graph/API Surface & D-3 Integration)
1. **Source & Target:** Anti 3 Phase 2 PR 3 (`anti3/p2-tuhoa-phitinh-and-lainhan`) -> Anti 1 Release Commander / Integration Hub Maintainer.
2. **Scope & Delivered Surface:** Three strictly additive, private, `INERT`/`WITHHELD` ESM modules (`tuHoaSemanticCatalog.js`, `phiTinhVisualGraphAndPatterns.js`, `laiNhanThreeSchoolComparator.js`) with zero changes to `backend/src/**`, `frontend/src/**`, `backend/test/**`, or `backend/private/phiTinh/index.js` (avoiding barrel merge conflicts with sibling Phase 2 PRs 1, 2, 4).
3. **Evidence & Verification:** Verified deterministically via `node --v8-pool-size=1 docs/engineering/research-wave26/tuhoa-phitinh-lainhan/build-and-verify.mjs --check`, `anti3Wave4BaselineAndPublicIsolation.test.mjs`, `backendHardening.test.mjs`, `wave25TestCompleteness.test.mjs`, and `node scripts/check-doc-links.mjs` (`0` `\r` bytes, `0` local path leaks, `0` forbidden evaluative keys, `0` Test 1b raw-text violations, `696` files in `backend/test/`). Unrun checks: Docker packaging (`DEFERRED`), hosted CI, source authentication, and rights clearance.
4. **Remaining Blockers & Owner Decisions:** Runtime exposure of visualizable Phi Tinh graph DTOs, non-natal Phi Hóa/Tự Hóa layers, and cross-school Tứ Hóa selection remain gated by `MDC-D3/1#L-10` (`D3-B`/`D3-C`/`D3-EXT-01`), `MDC-D7/1`, and `SP-01`; `winnerProfileId` stays `null` until an explicit Owner adoption record is merged.
5. **Next Implementation Task for Anti 1:** After Phase 2 PRs 1–4 land, optionally wire the 3 additive modules into the private integration barrel and register dedicated unit test suites in `backend/scripts/runTests.mjs` & `docs/engineering/TEST_FIXTURES.md` in a single-writer integration pass — while preserving `httpRoutes: false`, `publicExposure: false`, and `TOPOLOGY_ONLY_NO_SEMANTIC_RULE` until Owner approval.

### B. `Anti 3 -> Anti 2` Handoff (Source Authentication, Supporting Carriers & Class D Corpus)
1. **Source & Target:** Anti 3 Phase 2 PR 3 (`anti3/p2-tuhoa-phitinh-and-lainhan`) -> Anti 2 Knowledge Production & Source Verification.
2. **Scope & Delivered Surface:** Structured `18`-carrier (`14` major + `4` supporting) Tứ Hóa contextual semantic catalog (`43` entries), per-edge `witnessLocators[]` on the 48-edge visualizable Phi Tinh graph, and 3-school Lai Nhân structural claim slots explicitly tagged `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION` and `CLASS_D_CORPUS_UNINGESTED`.
3. **Evidence & Verification:** All `400` cross-school cells reconciled (`381` attested / `19` `UNRESOLVED_OR_GATED`), `9/9` folk swaps rejected, and `10`-stem `ENGINE_CAST` cohort + `4` Calendar V4 year-uncertain + `1967-07-07` month-uncertain negative controls verified in [`wave26-tuhoa-phitinh-lainhan.v1.json`](./wave26-tuhoa-phitinh-lainhan.v1.json).
4. **Remaining Source & Editorial Blockers:**
   - Resolve `HW-01`/`HWF-13`/`HW31-B-03` (`Canh`: `GYWTX` vs `GYWYT`), `HW-09`/`A2-ESC-01` (`Tân`: `T1 §8.23` Thiên Lương vs Thái Dương), `TSV-02`/`DR-T20` (primary Trung Châu witness for `Mậu`/`Canh`/`Quý` splits), and `Nhâm:hoa_khoa` (`Thiên Phủ` vs `Tả Phù`).
   - Acquire/authenticate primary Class D Bắc Phái / Khâm Thiên sources to close the remaining `19/40` `UNRESOLVED_OR_GATED` slots in `bac-phai-kham-thien-attested-partial` and bind school-authorized semantic rules to `Lộc Chuyển Kỵ`, `Pháp Tượng`, `Xuyến Liên`, and `Lai Nhân Cung` claim slots.
   - Authenticate primary contextual Tứ Hóa readings for supporting carriers (`van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`) and Tứ Mộ / Thủy cục Hóa Kỵ storage vs rupture conditions before any editorial V3 candidate drafting.
5. **Next Knowledge Task for Anti 2:** Prioritize primary-witness verification for the `4` B3 D-3 disputed cells and `4` supporting Tứ Hóa carriers (`van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`), then supply digest-bound editorial rules to replace `TOPOLOGY_ONLY_NO_SEMANTIC_RULE` only where authenticated and rights-cleared.

---

## 4. Reproducible Verification Commands

```powershell
node --v8-pool-size=1 docs/engineering/research-wave26/tuhoa-phitinh-lainhan/build-and-verify.mjs --check
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave4BaselineAndPublicIsolation.test.mjs backend/test/backendHardening.test.mjs backend/test/wave25TestCompleteness.test.mjs
node scripts/check-doc-links.mjs
```
