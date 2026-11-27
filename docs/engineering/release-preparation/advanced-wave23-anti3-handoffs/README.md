# Anti 2 Wave 23 (Cohort D — Workstreams D01–D03) — Advanced Interpretation Implementation-Ready Handoffs to Anti 3

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false` | `universalPrecedence: null`
> - Zero `backend/src/**`, `backend/private/*`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, or canonical release artifacts are modified by this package.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave23-advanced-anti3-handoffs.v1.json`](wave23-advanced-anti3-handoffs.v1.json) | Cohort D (`D01`: `24`-entry gap matrix + `14` actionable formation specs with `42` `validateTreeV3Ext`-valid ASTs & `30` live `ENGINE_CAST` witnesses; `D02`: `10×10` Tứ Hóa + Phi Tinh + Khâm Thiên + `WPQ-01..08` temporal contracts & `17` live `ENGINE_CAST` witnesses; `D03`: `7` Controlled Synthesis axes `SYNTH-AX-01..07`, `7` conclusion categories, `18` rule contracts & `15` live `castLocalChart` structural witnesses) | `4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545` |
| [`README.md`](README.md) | D01–D03 gap & implementation-readiness synthesis and 5-point Anti 3 + Anti 1 handoff | Pins `4da592ca31a7...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier (LF endings, path hygiene, markdown links, `packageSha256`, per-workstream & per-spec `proofReceiptSha256`, strict governance locks, forbidden-key scan, `42/42` `validateTreeV3Ext`, and `62` live `ENGINE_CAST` + `2117-02-01` + `1995-10-03` + `D-3`/`D-7` checks) | Deterministic check |
| [`anti2Wave23AdvancedAnti3Handoffs.test.mjs`](../../../../backend/test/anti2Wave23AdvancedAnti3Handoffs.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Workstream D01 — Formation Implementation Readiness (Anti 3 Gap Analysis)

Inspects [`backend/private/trungChau60/index.js`](../../../../backend/private/trungChau60/index.js), [`backend/private/formationsV3Ext/schemaAndAuthority.js`](../../../../backend/private/formationsV3Ext/schemaAndAuthority.js), and [`backend/src/knowledge/semantics/formationsV3/catalogV1.js`](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js) (read-only) against Wave 22 PR `#979` (`WM22-01..12`) and Wave 15/16 dossiers (`24` total gap entries: `11 IMPLEMENTED`, `8 PARTIAL`, `3 DUPLICATED`, `2 MISSING`):

- **`IMPLEMENTED` (`11`):** `WM22-06` (`combo_15` Thạch Trung Ẩn Ngọc via `WF12-06` + `W3-GATED-01`), `WF16-01` (`combo_17`), `WF16-02` (`combo_23`), `WF16-03` (`combo_35`), `WF16-04` (`combo_37`), `WF16-06` (`combo_45`), `WF16-08` (`combo_47`), `WF16-09` (`combo_50`), `WF16-10` (`combo_62`), `combo_21` (`combo21TemporalPrototype.js`, fail-closed `D7_NOT_ADOPTED`), and the `4` deprecated/remapped dispositions (`combo_31, 42, 51, 52` in `extendedFormationsUnified.js`).
- **`PARTIAL` (`8`):** `WM22-01` (`combo_01` — `FD-01` base only, lacks 3-phase Thành/Phá/Cứu Giải), `WM22-02` (`combo_03` — `FD-06` gated on `CONV-HOI-HOP-ZONE`, lacks `Hóa Kỵ` target breaker & `Xương/Khúc` stabilizer), `WM22-04` (`combo_10` — `WF12-03` omits `EXT-04 birth_stem` upgrader & `sourceStarId: "thai_duong"` scoping), `WM22-05` (`combo_09` — `FD-04` lacks `sole_major`, `NIGHT` birth, `Hóa Kỵ` & stem restoration), `WM22-08` (`combo_18 + combo_25` non-netting coexistence), `WM22-10` (unified VCD + `SP-01` gate fragmented across `FD-02`/`FD-C63`/`WF16-02`), `WF16-05` (`combo_41a`/`combo_41b` bundled under one key), and `WF16-07` (`combo_46` — `astProfiles[0].breakingConditions.ast` at L1733–2133 already uses a valid `49`-node depth-`3` 12-palace disjunction with `at: "tam_phuong_tu_chinh"`, whereas procedural `evaluateWave16Formation` L3378 checks same-palace `kinh_duong`/`da_la` only).
- **`DUPLICATED` (`3`):** `WM22-03` (`combo_13/14` in `TRANS_02` + `WF12-04/05` + `SPEC-W3-COMBO_13/14`), `WM22-07` (`combo_22` in `formationStatesAndVariants.js` + `WF12-08` + `SPEC-W3-COMBO_22`, procedural evaluators not yet consuming `EXT-07` `-1/+1`), and `WM22-09` (`combo_11` *Thất Sát Triều Đẩu* `FD-V11A/B` + `FD-V11-CLEAN-*` vs `combo_04` *Sát Phá Tham* `WF12-02` + `SPEC-W3-COMBO_04` + `W3-EXTSUP-04-COMBO_04` + `RST_01`).
- **`MISSING` (`2`):** `WM22-11` (`Mệnh–Thân & Phúc–Di` `EXT-01` + `EXT-09` `palace_co_residence` + `0/518,400` `Tả Phù` in `Thân` TPTC invariant) and `WM22-12` (`combo_41b` + `co_host_any_palace` + `gender` + `EXT-10 temporal_limit` multi-formation coexistence).

All **`14` actionable specs** (`A3-SPEC-WM22-01..12`, `A3-W16-COMBO41-SPLIT`, `A3-W16-COMBO46-PARITY`) deliver `42/42` `validateTreeV3Ext`-valid ASTs and `30/30` live `ENGINE_CAST` witnesses.

---

## 3. Workstream D02 — Tứ Hóa, Phi Tinh & Khâm Thiên Machine-Readable Contracts

Consolidates Wave 21 `#973` (`WF21-07..14`), Wave 22 `#980` (`wave22-bacphai-khamthien-tuhoa-temporal.v1.json`), and [`backend/private/phiTinh/index.js`](../../../../backend/private/phiTinh/index.js) (read-only) into:
1. **`10`-Stem × `10`-Profile Tứ Hóa Contract:** Unanimous `5` (`Giáp, Ất, Bính, Đinh, Kỷ`) vs primary `D-3` disputed `3` (`Canh, Tân, Nhâm`) vs extended disputed `2` (`Mậu, Quý`), `bac-phai-kham-thien-attested-partial` (`21/40` attested + `19/40` `UNRESOLVED_OR_GATED`), and Owner options (`D3-A`/`B`/`C`/`D3-EXT-01`).
2. **`Cung Can Phi Hóa`, `Lai Nhân Cung`, `Tự Hóa`, `Song Lộc`, `Song Kỵ`:** `48`-edge `Ngũ Hổ Độn` graph, `maxHops: 12` `Kỵ Chuyển Kỵ`, `120/120` `Dần(3)..Hợi(12)` Lai Nhân bijection (`Tân`/`Nhâm` collision guard, `10/120` `NOI_CUC_TU_LAP_MENH`), `Ly Tâm` (`to === from`) vs `Hướng Tâm` (`to === opposite17(from)`), and *Toàn Thư* static vs post-Ming multi-plate separation.
3. **`WPQ-01..08` Temporal Contracts & Tradition Distinctions:** Explicit `quanshu-classical-major-v1` vs `iztro-pinned-menh-cuc-decadal` vs `quanshu-ming-qing-year-branch-palace-v1` profile bindings, `D7_DAU_QUAN_BOUNDARY_LOCK`, `1995-10-03` leap-day-10 block, `2117-02-01` `LUNAR_YEAR_BOUNDARY_UNCERTAIN` fail-closed witness, and `17` live `ENGINE_CAST` witnesses.

---

## 4. Workstream D03 — Controlled Synthesis Implementation Contracts

Converts all `7` Controlled Synthesis axes (`SYNTH-AX-01..07`, `18` rules `R-AX01-01..R-AX07-03`) from Wave 22 PR `#981` into machine-readable contracts explicitly separating all `7` conclusion categories (`INDEPENDENTLY_SUPPORTED`, `COMPATIBLE`, `CONDITIONAL_INTERACTION`, `CONFLICTING_SCHOOL`, `CONTEXT_DEPENDENT_PRECEDENCE`, `UNRESOLVED_PRECEDENCE`, `INSUFFICIENT_EVIDENCE`), preserving `scoring: "NONE"`, `netting: false`, and `universalPrecedence: null`, with `15` live `castLocalChart` structural witnesses.

---

## 5. Five-Point Anti 3 & Anti 1 Handoff

1. **Handoff Point 1 — Anti 3 (`backend/private/trungChau60/**` & `formationsV3Ext/**` Gap Closure):**
   Implement the `14` actionable D01 specs (`A3-SPEC-WM22-01..12`, `A3-W16-COMBO41-SPLIT`, `A3-W16-COMBO46-PARITY`): align `WF16-07` procedural `kinh_duong`/`da_la` scope (L3378) with its already-valid `49`-node depth-`3` `tam_phuong_tu_chinh` AST (L1733–2133), split `WF16-05` into `combo_41a`/`combo_41b`, deduplicate `combo_11`/`combo_04`, `combo_13/14`, and `combo_22` onto unified AST evaluators without conflating `combo_11` with `combo_04`, add `WM22-11` (`EXT-01`+`EXT-09`) and `WM22-12` (`EXT-04`+`EXT-06`+`EXT-10`), and preserve `bothKept: true` / `netting: false`.
2. **Handoff Point 2 — Anti 3 (`backend/private/phiTinh/**` Clean-Worktree Decoupling & Isolation):**
   Decouple `multiPlateInteractions.js`, `cyclesAndRelations.js`, `temporalAndThreePlate.js`, and `crossSchoolTuHoaMatrixExt.js` from `interpretationV3/preview/evaluate.js` (which pulls `ajv` via `validate.js`) so clean worktrees can test all Layer-3 Phi Tinh modules directly, while keeping `NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION`, `bac-phai-kham-thien-attested-partial` (`19/40` `UNRESOLVED_OR_GATED`), and `D-3`/`D-7` gates enforced.
3. **Handoff Point 3 — Anti 3 (Controlled Synthesis 7-Category Engine Contract):**
   Implement `SYNTH-AX-01..07` (`18` rules) emitting only the `7` canonical conclusion categories (`INDEPENDENTLY_SUPPORTED` through `INSUFFICIENT_EVIDENCE`), enforcing `scoring: "NONE"`, `netting: false`, `universalPrecedence: null`, and abstaining on `R-AX03-03` (`UNRESOLVED_PRECEDENCE`) and gated `D-1..D-7`/`SP-01` dependencies (`INSUFFICIENT_EVIDENCE`).
4. **Handoff Point 4 — Anti 1 (`backend/src/**` & Canonical Runtime Non-Mutation):**
   Zero `backend/src/**`, `backend/private/*`, `CURRENT_STATUS.md`, or `MASTER_ROADMAP.md` files are modified; `profiles.v1.json`, `tuHoaMap.json`, `v3-release.v1.json`, `MDC-D3/1#L-10`, `D-5` (`D5_NOT_ADOPTED`), `D-7` (`NOT_ADOPTED`), and `SP-01` remain completely untouched.
5. **Handoff Point 5 — Owner, Paleography & Rights Escalation Gates:**
   All `D01`–`D03` contracts remain strictly `status: "INERT"`, `publication: "WITHHELD"`, `interpretationAllowed: false`, `AI_NO_DECISION`, `winnerProfileId: null` until physical print/paleography checks (`HW-01`, `HW-09`, `HW3-B-02`, `HW3-B-03`, `TSV-02`), Class D book rights clearances (Trung Châu & Bắc Phái Khâm Thiên), and formal Owner rulings on `D-1..D-8a` & `SP-01` are recorded.

---

## 6. Verification Commands

```bash
node docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/verify.mjs --check
node --test backend/test/anti2Wave23AdvancedAnti3Handoffs.test.mjs
```
