# Layer-3 Tứ Hóa, Phi Tinh, Trung Châu Three-Plate Overlay & Strictly INERT Technical Specifications (`tu-hoa-phi-tinh-temporal-v1`)

> [!CAUTION]
> **Governance & Epistemic Locks (Mandatory)**
> - `sourceAuthentication`: `"UNRESOLVED"`
> - `rights`: `"UNRESOLVED"`
> - `editorialRelease`: `"WITHHELD"`
> - `temporalActivation`: `"INERT_RESEARCH_SPEC_ONLY"`
> - `expertVerified`: `false`
> - **Baseline commit:** `fe40f2c88249b44b081346d83e4ba6065dc4ed43` (`V3_DOMAIN_AUTHORITY_BASE = 57eee2073cd44fc8c19cfb8aad15f92f2804af3f`, `V3_DOMAIN_AUTHORITY_V2_BASE = d539bf6e1f1c0464b448273265ad5457e93b8864`)
> - **Zero runtime wiring / zero upstream execution / zero quarantined prose:** This package adds **zero** changes to `backend/**`, `docs/knowledge/**`, or `docs/planning/adoption/**`. External `Renhuai123/ziwei-doushu@d4ae2ac231a47146d9e2801fc9a017d712cb3289` was statically inspected only without execution, excluding all Nghê Hải Hạ lecture modules, third-party CC BY-NC-SA Tianji-Ziwei transcripts, generated dataset fortune prose, and modern commercial/web editions.

---

## Epistemic Tag Vocabulary

| Tag | Definition |
| --- | --- |
| `PRIMARY_VERIFIED_WITNESS` | Directly verified in committed B3 repository code, hashes, primary transcriptions, or visually inspected National Archives of Japan (`NAJ`) `W1` woodblock plates (with `expertVerified: false` pending formal `HW-*` human paleographic sign-off). |
| `ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY` | Structural school doctrine summarized from attributed/secondary descriptions where primary witnesses are not yet authenticated or committed in B3. |
| `INSPECTED_EXTERNAL_SOFTWARE_RULE` | Algorithmic behavior observed via static inspection of third-party TypeScript source (`d4ae2ac`) without execution or import. |
| `UNRESOLVED_OR_GATED` | Disputed variant, secondary-only gap, missing rights/authentication, or domain-contract-blocked specification pending Owner/editorial resolution. |

---

## Package Deliverables

| Artifact | Purpose |
| --- | --- |
| [`tu-hoa-phi-tinh-methodology.json`](tu-hoa-phi-tinh-methodology.json) | `120`-state live B3 `Ngũ Hổ Độn` parity matrix, `normalizeChart()` gaps, `tuHoa/profiles.v1.json` 5-profile SHA-256 & `D-3`/`D-7` authority locks, 4-system cross-school separation (`Nam Phái Cổ Điển` incl. `NAJ W1` woodblock proof + `卷之六` 9 charts, `Việt Nam Tam Hợp`, `Trung Châu Phái`, `Bắc Phái` incl. `Lai Nhân Cung` uniqueness & collision proof), and static `d4ae2ac` audit. |
| [`inert-layer3-specifications.json`](inert-layer3-specifications.json) | Explicit `D-3` & `D-7` blocker matrix, 4 locked `b3.inert-research.layer3/*` draft-2020-12 JSON schemas, 5 pure-function specs, `tuHoa/profiles.v1.json` parity invariants, and 5 fail-closed negative spec cases (`NEG-L3-01..05`). |
| [`validate-tu-hoa-phi-tinh-specs.mjs`](../../../../scripts/research/validate-tu-hoa-phi-tinh-specs.mjs) | Offline clean-checkout validator + optional `--upstream <d4ae2ac-dir>` static LF SHA-256 verifier. |
| [`validate-tu-hoa-phi-tinh-specs.test.mjs`](../../../../scripts/research/validate-tu-hoa-phi-tinh-specs.test.mjs) | Automated `node --test` suite covering clean checkout, `--upstream` fixture verification, and negative fail-closed rejections. |

---

## 1. Live B3 State: `Ngũ Hổ Độn` (`120`-State Parity) & `tuHoa` Authority (`PRIMARY_VERIFIED_WITNESS`)

- **`120/120` `Ngũ Hổ Độn` parity:** All `10` `birthYearStemIndex` (`0..9`) × `12` `branchId` (`1..12`) states agree across [`computeCanChiForBoxes`](../../../../backend/src/engine/tuviRules.mjs#L44-L53), [`normalizeChart`](../../../../backend/src/engine/normalizeChart.js#L116-L167), and [`modernMajorStem`](../../../../backend/src/time/modernMajor.js#L35-L40), with `10` distinct 1-character Vietnamese stem prefixes (`["G", "Ấ", "B", "Đ", "M", "K", "C", "T", "N", "Q"]`).
- **Explicit `normalizeChart()` representation gap:** [`normalizeChart.js`](../../../../backend/src/engine/normalizeChart.js#L116-L141) emits **no** integer `palace.canIndex` (`0..9`) and **no** canonical un-abbreviated `palace.stemName` on `chart.palaces[]` (only truncated 1-char prefixes inside `palaces[k].fullCanChi`).
- **`tuHoa/profiles.v1.json` 5-profile SHA-256 registry:** [`verifyRuntimeEngineProfile()`](../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js#L268-L271) returns `{ ok: true, mismatches: [] }` with immutable `profileSetSha256 = "c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea"` across [`profiles.v1.json`](../../../../backend/src/knowledge/tuHoa/profiles.v1.json):
  - `quanshu-ming-w1-ai`: `2cc2ac722e342f0656645d33d9af8ede58cdcbc3dfdfbf82d6f57d67d4e0e085` (`GYWTX` at `Canh`; `HW-01` pending)
  - `quanshu-qing-ws2`: `0158f95fc7f632a623ba866c0d0efbe611033eaa7a7de855bfdfbfb2cf58028b` (`GYWYT` at `Canh`; consistent with `W1` `戌` list)
  - `t1-tan-bien-8-23`: `cbf8f23a15193169bece7bf6483a24b885a6d2d0445a017956c5c3e603612b77` (`Tân Quyền = Thiên Lương`; `HW-09` pending)
  - `iztro-nanpai-2f00e2ab`: `0ee546cdad86a5cae0db845f86a4210497efab7befc83e260af464a33a3f668b`
  - `RUNTIME_ENGINE`: `0ee546cdad86a5cae0db845f86a4210497efab7befc83e260af464a33a3f668b`
- **Authority boundary (`D-3` & `D-7`):** [`M3-D3.ai-delegated.v2.json`](../../../../docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json) activates `MDC-D3/1#L-10` strictly for `NATAL` evaluation; calling [`createD3Hook`](../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js#L158-L201) with any non-natal `layer` fails closed with `UNRESOLVED` (`TU_HOA_DECADAL_OUT_OF_SCOPE`). Meanwhile, `MDC-D7/1#D7-LN1` ([`D7.decision-record.md`](../../../../docs/planning/adoption/pending/D7/D7.decision-record.md), [`d7Temporal.js`](../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js), [`temporalEvaluation.js`](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js)) remains `NOT_ADOPTED`, keeping `DAI_VAN`, `TIEU_VAN`, `LUU_THAI_TUE`, `LUU_NIEN`, `DAI_VAN_TU_HOA`, and `ANNUAL_TU_HOA` blocked/unresolved.

---

## 2. Strict Separation of Four Non-Collapsible Systems

1. **System A — Nam Phái Cổ Điển (*Toàn Thư* `W1` / `WS*`) [`PRIMARY_VERIFIED_WITNESS` / `UNRESOLVED_OR_GATED`]:**
   - Birth-year stem Tứ Hóa only (`0` Phi Hóa, `0` Tự Hóa); temporal passages in the audited 8 `W1` transcription files treat `Đại Hạn` / `Tiểu Hạn` / `Thái Tuế` Tứ Hóa solely as encounters (`逢之`, `行至此`, `步到`) with fixed natal Tứ Hóa stars ([`TU_HOA_RESEARCH.md`](../../../../docs/knowledge/research/knowledge-wave-2/TU_HOA_RESEARCH.md)).
   - **Stream W2-D primary `NAJ W1` woodblock proof (`expertVerified: false` awaiting `HW-*`):**
     - `v1_f0076 L` literally carves `○安祿權科忌四星變化訣〔論生年干挨次而化〕` (`挨次` clear, resolving `HWSR-07`), `庚日武同相為首` (`GYWTX`), `辛巨陽曲昌至臨`, and `壬梁紫府武宿是` (`府` clear), matching [`w1_juan3_K.txt`](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt#L51-L55) while conflicting internally with [`w1_juan5b_J.txt`](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt#L177-L181) (`戌`-palace `天同庚`, matching `WS2` `GYWYT`).
     - `9` worked `卷之六` charts (`v2_f0064 L`–`v2_f0068 L`, `孔仲尼` through `蘇丞相`) actively plot `庚` (`GYWTX`), `辛` (`太陽` Quyền), and `壬` (`天府` Khoa), AND establish `startAge = Cục` (`3, 4, 5`) + adjacent-palace `Đại Hạn` (`DV-1`, matching [`w1_juan3_K.txt`](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt#L77-L80) `v1_f0080 R` box), while running `長生` by `陽男陰女順 / 陰男陽女逆` directly contradicting `v1_f0078 L c6` `〔男命順 / 女命逆〕` (`HW3-B-03`).
2. **System B — Việt Nam Tam Hợp (`T1`, Vũ Tài Lục, Thiên Lương) [`PRIMARY_VERIFIED_WITNESS` / `ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY`]:**
   - Birth-year stem Tứ Hóa (`t1-tan-bien-8-23` `Tân Quyền = Thiên Lương`), Mệnh-start `Đại Hạn` (`startAge = Cục`), `Tiểu Hạn` + `9` Lưu stars (`Đại Hạn > Tiểu Hạn > Nguyệt Hạn`), `0` Phi Hóa, `0` Tự Hóa, `0` Lưu Tứ Hóa; `T1 §10.3` `lưu niên tiểu hạn` conflation is rejected (`LN-2` in [`OD_D7_TEMPORAL_PROFILE_DECISION.md`](../../../../docs/planning/OD_D7_TEMPORAL_PROFILE_DECISION.md)).
3. **System C — Trung Châu Phái (Lục Bân Triệu & Vương Đình Chi) [`ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY` / `UNRESOLVED_OR_GATED`]:**
   - Secondary-only coverage in B3 (`TSV-02`, `LN-4` `BLOCKED`); 3 plates (`Thiên Bàn` / `Địa Bàn` / `Nhân Bàn`) + universal `借星安宮` + 12-palace functional rotation (`Đại Mệnh`, `Lưu Niên Mệnh`); 3-layer Tứ Hóa (`Nguyên Cục` / `Đại Hạn` / `Lưu Niên`) & 3-layer `Lưu Diệu`; Layer-2 `60 Tinh Hệ` temporal modulation (`Điệp/Xung Lộc/Kỵ`, `Hình Kỵ Giáp Ấn` contrasted with natal [`formulaV1.mjs`](../../../../backend/src/data/formulaV1.mjs#L400-L568)); explicit unresolved stem disputes (`Canh`: `GYWYT/GYWFT/GYWTY`; `Nhâm`: `Thiên Phủ`/`Tả Phù` + Vương Đình Chi objection to auxiliary Tứ Hóa; `Mậu`: `Hữu Bật`/`Thái Dương`; `Quý`: `Thái Âm`/`Thái Dương`).
4. **System D — Bắc Phái (`Khâm Thiên Môn` vs `Phi Tinh Tam Hợp Lai`) [`ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY` / `UNRESOLVED_OR_GATED`]:**
   - Sub-school isolation (`Khâm Thiên` `18`-star core without brightness/Tiểu Hạn/Tuần-Triệt/minor stars vs expanded `Phi Tinh Tam Hợp lai`); `Thể` (`Sinh Niên`) vs `Dụng` (`Lập Cực` palace-stem `Phi Hóa`); `Hướng Tâm` (`1-7` opposite axis pull) vs `Ly Tâm` (self-palace) `Tự Hóa`; `Lộc Tùy Kỵ Tẩu`, `Kỵ Chuyển Kỵ`, `Nhất Lục Cộng Tông` (`1↔6`), `Tứ Chính Vị` (`1-4-7-10`), `Tài–Quan–Điền–Phúc`.
   - **Mathematical `Lai Nhân Cung` proof:** Restricted strictly to `Dần(3)..Hợi(12)` (`Giáp:11, Ất:10, Bính:9, Đinh:8, Mậu:7, Kỷ:6, Canh:5, Tân:4, Nhâm:3, Quý:12`), NEVER `Tý(1)` or `Sửu(2)` — proving that a naive 12-branch scan triggers collisions on **`Tân [2, 4]`** (`Sửu`, `Mão`) and **`Nhâm [1, 3]`** (`Tí`, `Dần`).

---

## 3. Static Audit of `Renhuai123/ziwei-doushu@d4ae2ac` (`INSPECTED_EXTERNAL_SOFTWARE_RULE`)

- **Pinned LF SHA-256 digests:**
  - `lib/ziwei/sihua.ts`: `32600c0e77a3472196d14f670f569e4748205f4164996e009a8c13958bdf60cf`
  - `lib/ziwei/yunxian-context.ts`: `81d7d55a34d885d4a07e2027a27f4ff3944b28baa054b0c58cd88c8741c3207b`
  - `lib/ziwei/school-data.ts`: `029dc0b4491eecbcefa47002bae9bd2745260ff92d4f9765bd50ed8e4f851bd1`
- **Defects & boundaries:** `detectSelfSihua` omits `Hướng Tâm Tự Hóa` (`1-7` opposite pull); `findIncomingPalaces` mislabels incoming flying edges as `"来因宫"` (`Lai Nhân Cung`); `lib/ziwei/algorithm.ts` (`L13–14`, `L629–642`) suppresses `detectSelfSihua` and `daXians[].siHua`; `yunxian-context.ts` implements commercial `CHILDHOOD_MING_OFFSET` `[0, -4, -5, -2, +2]` rather than full Trung Châu 3-plate or `60 Tinh Hệ` modulation.

---

## 4. Strictly INERT Layer-3 Specs (`inert-layer3-specifications.json`)

- **Locked draft-2020-12 schemas:** `ngu-ho-don-palace-stems/1`, `palace-phi-hoa-graph/1`, `three-plate-temporal-overlay/1`, and `temporal-formation-modulation/1` (`editorialRelease: "WITHHELD"`, `temporalActivation: "INERT_RESEARCH_SPEC_ONLY"`, `proseAllowed: false`).
- **5 pure-function specs:** `resolveNgũHổĐộnPalaceStems`, `computePalacePhiHoaEdges`, `detectTuHoaTuHoa`, `buildThreePlateOverlay`, `evaluateTemporalFormationModulation`.
- **5 fail-closed negative invariants:** `NEG-L3-01..05`.
- **Policy anchors:** [`INTERPRETATION_EDITORIAL_POLICY.md`](../../../../docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md), [`INTERPRETATION_DOMAIN_CONTRACT.md`](../../../../docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [`RELEASE_GOVERNANCE_V2.md`](../../../../docs/tuvi/RELEASE_GOVERNANCE_V2.md), [`TU_VI_SCHOOL_VARIANTS.md`](../../../../docs/tuvi/TU_VI_SCHOOL_VARIANTS.md), [`M3_DECISION_CONTRACT_D3.md`](../../../../docs/planning/M3_DECISION_CONTRACT_D3.md).

---

## 5. Verification Commands

```bash
node scripts/research/validate-tu-hoa-phi-tinh-specs.mjs
node --test scripts/research/validate-tu-hoa-phi-tinh-specs.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
```

Optional external static SHA-256 verification (reads only `lib/ziwei/{sihua.ts,yunxian-context.ts,school-data.ts}` without executing upstream code or touching quarantined paths):

```bash
node scripts/research/validate-tu-hoa-phi-tinh-specs.mjs --upstream <pinned-d4ae2ac-dir>
```
