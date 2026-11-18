# SA-06 — Extended Batch H/I/J SUPSET Blocker Resolution & Partial-Match Extraction

- **Schema:** `b3.wave6-sa06-ext-hij-resolutions/1`
- **Resolution Artifact:** [`ext-batch-hij-ast-resolutions.v1.json`](./ext-batch-hij-ast-resolutions.v1.json)
- **Status:** `PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)
- **Primary Source Base:** [`derived-juan2.txt`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`)

## 1. Scope & Source Batch Inventory (`23` Cohorts / `23` Cells / `71` Controls)

| Batch ID | Canonical Artifact | Cohorts | Cells | Controls | Required Contracts | Extended Blockers |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `batch-h-supset-ext-gated-1` | [`batch.v1.json`](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json) | 8 | 8 | 24 | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `OD-P3-COSTARS`, `OD-SUP-THAN-01`, `OD-SUP-VERB-HAO-01`, `OD-SUPBR-EXT-01` |
| `batch-i-supset-ext-gated-2` | [`batch.v1.json`](../../supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json) | 8 | 8 | 26 | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `OD-P3-COSTARS`, `OD-SUP-VERB-HAO-01`, `OD-SUPBR-EXT-01` |
| `batch-j-supset-ext-gated-3` | [`batch.v1.json`](../../supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json) | 7 | 7 | 21 | `MDC-SUPCTX/1`, `MDC-SUPSET/1` | `OD-D3-TUHOA`, `OD-P3-COSTARS`, `OD-SUP-VERB-HAO-01`, `OD-SUPBR-EXT-01` |
| **Total** | — | **23** | **23** | **71** | — | — |

Reference blocker matrices:
- [`supbr-ext-primary-witness-matrix.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json) (`OD-SUPBR-EXT-01`, 26 targeted cells, `FORBIDDEN_BRIGHTNESS_5`: `hoa_tinh`, `huu_bat`, `linh_tinh`, `ta_phu`, `van_xuong`)
- [`verb-hao-18-clause-decomposition.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json) (`OD-SUP-VERB-HAO-01`, 18 decomposed clauses across `VH-1`, `VH-2`, `VH-3`)

## 2. Separation of `2` `or`-Branching Partial-Match Cohorts in Batch H

Two cohorts in [`batch-h-supset-ext-gated-1`](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json) have top-level `or`-branching predicates whose clean adverse limb **already achieves positive `MATCH`** under `MDC-SUPCTX/1 + MDC-SUPSET/1` while keeping their contested brightness/verb limb fail-closed (`UNRESOLVED`):

1. **`P2:hoa_tinh:no_boc:1`** (`J2:734`: `火星獨守怨主不得力，加吉星入廟可招一二。`):
   - **Clean limb (`MATCH`):** Adverse solo limb `火星獨守怨主不得力` encoded via `supctx_solo(target: "no_boc", hostStarId: "hoa_tinh")`. Evaluates to `MATCH` on `witnesses.engineCastControls.positive` (Hỏa Tinh solo at Dậu, branch 10) and `NO_MATCH` on `notSoloNegative` and `negative`.
   - **Contested limb (`UNRESOLVED`):** `加吉星入廟可招一二` (`見吉星` / `加吉星入廟` verb/attachment + brightness limb) fails closed as `UNRESOLVED` (`BRIGHTNESS_NO_J2_TABLE:HOA_TINH`) on `withJiUnresolved`.
2. **`P2:linh_tinh:dien_trach:1`** (`J2:787`: `鈴星退祖，入廟加吉星自有置，見空劫全無。`):
   - **Clean limb (`MATCH`):** Adverse `見空劫全無` limb (`supctx_zone_tail` with `verb: "kien"`, `tailStars: ["dia_khong", "dia_kiep"]`, `mode: "adverse_only"`) and adverse base `鈴星退祖` limb without `吉星` softening (`supset_ji` with `mode: "softening"`). Evaluates to `MATCH` on both `positive` (Linh Tinh at Tị, branch 6, no Không/Kiếp or JI) and `kongJieAdverse` (Linh Tinh + Địa Không at Mùi, branch 8), and `NO_MATCH` on `negative`.
   - **Contested limb (`UNRESOLVED`):** `入廟加吉星自有置` (`入廟有吉星` / `入廟加吉星` limb) fails closed as `UNRESOLVED` (`BRIGHTNESS_NO_J2_TABLE:LINH_TINH` / `TAIL_VERB_YOU_UNRESOLVED` / `JI_WIDER_ARM_UNRESOLVED`) on `withJiUnresolved` and `widerArmUnresolved`.

## 3. Categorization of the Remaining `21` All-Host Fail-Closed Cohorts

### 3.1 `OD-SUPBR-EXT-01` (`BRIGHTNESS_NO_J2_TABLE`)

- **Sole Narrow Option B Candidate — `hoa_tinh` (`WQC`/`W1V`/`WS3` 9-branch consensus):**
  - `J2:480` grades birth-year triads rather than palace branches, but `WQC`, `W1V`, and `WS3` agree with zero polarity reversals across all 9 branches listed in `W1V`/`WS3` (`寅午戌=廟`, `丑巳酉=得地`, `子辰申=陷`, with `卯未亥=利益` in `WQC`/`W1C` and omitted in `W1V`/`WS3`).
  - Standalone Option B unlock candidates: `P2:hoa_tinh:no_boc:1` (contested `入廟` limb) and `P2:hoa_tinh:tai_bach:1` (`J2:659` `陷宮辛勤`).
  - Co-gated `hoa_tinh` units: `P2:hoa_tinh:huynh_de:1` (`J2:573`, co-gated on `逢有` and `廉殺破鈴`) and `P2:hoa_tinh:tu_tuc:1` (`J2:629`, co-gated on `逢…同`).
- **Multi-Branch Polarity Reversals — `van_xuong` and `linh_tinh` (Option B Blocked):**
  - `van_xuong` (`polarityConflictBranches: [2, 3, 6, 7, 8, 11]`): `J2:389` grades `寅午戌` as `得地` (+) with zero `旺` or `陷` in `J2:389-392`, whereas `WQC`/`W1C`/`W1V`/`WS3` grade `寅午戌` as `落陷`/`失陷`/`陷` (-); `W1C` grades `卯` as `旺` vs `J2`/`WQC` `利益`; `starStatus.json` flips `丑,巳` to `H` (-) and `午,戌` to `Đ` (+). Blocks `P2:van_xuong:phu_mau:1`, `P2:van_xuong:phuc_duc:1`, `P2:van_xuong:quan_loc:1`, `P2:van_xuong:tai_bach:1`.
  - `linh_tinh` (`polarityConflictBranches: [2, 4, 5, 9, 10, 12]`): Ming `W1V` (`廟寅卯午戌 地辰巳未申 陷子丑酉亥`) and `W1C` (`卯=廟`) clash with Qing `WQC`/`WS3` (`廟寅午戌 得地丑巳酉 利益卯未亥 落陷子辰申`) across 6 branches including 5 hard polarity reversals (`丑,辰,申,酉,亥`), and zero witness assigns `旺` to `linh_tinh`. Blocks `P2:linh_tinh:dien_trach:1` (contested limb), `P2:linh_tinh:no_boc:1`, `P2:linh_tinh:quan_loc:1`, `P2:linh_tinh:tu_tuc:1`.
- **Missing Primary Tables — `ta_phu` and `loc_ton:menh` (Option B Impossible):**
  - `ta_phu`: Zero 12-branch brightness table exists across `J2`, `WQC`, `W1C`, `W1V`, `WS3`, or `starStatus.json`; Batch I/J units `P2:ta_phu:phuc_duc:1` and `P2:ta_phu:tu_tuc:1` obey `FORBIDDEN_BRIGHTNESS_5`.
  - `loc_ton:menh` (`P2:loc_ton:menh:1`): `J2:436` writes `陷地減福` and `J2:442` writes `祿存入命陷宮來`, yet all witnesses (`WQC`, `W1V`, `WS3`, `RT`) grade `loc_ton` as `廟` or `得地` on all 8 reachable branches while the Four Tombs (`丑辰未戌`) are unreachable.

### 3.2 `OD-SUP-VERB-HAO-01` (Verb, `耗忌`, Co-Star, & Token Blockers)

- **`HAO_KY_IDENTITY` / `MDC-D3/1` Tứ Hóa `hoa_ky` & Operand Boundary:**
  - Primary targets: `P2:loc_ton:huynh_de:1` (`J2:571` `相生` / `見殺`), `P2:loc_ton:no_boc:1` (`J2:731` `見羊陀火鈴耗忌欠力`), `P2:loc_ton:tai_bach:1` (`J2:656` `羊陀火鈴空劫耗忌先無後有`), `P2:van_xuong:tai_bach:1` (`J2:653` `陷地將同陀火鈴空敗寒儒輩`).
  - Co-gated targets: `P2:linh_tinh:no_boc:1` (`J2:735` `加空劫耗忌`), `P2:loc_ton:menh:1` (`J2:439` `天機空劫忌相會`), `P2:van_khuc:phu_the:1` (`J2:593` `加羊陀火鈴空劫忌星有克` + `相生`), `P2:van_xuong:quan_loc:1` (`J2:755` `科權祿`).
- **`COSTAR_RELATION_SCOPE` (Cross-Palace vs Co-Host Scope):**
  - `P2:hoa_tinh:huynh_de:1` (`加廉殺破鈴`), `P2:kinh_duong:phu_mau:1` (`會日月`), `P2:loc_ton:menh:1` (`昌曲會`, `莫逢沖`, `天機空劫忌相會`), `P2:ta_phu:tu_tuc:1` (`見紫微天府`), `P2:van_khuc:phu_the:1` (`會太陰`, `同昌曲`), `P2:van_xuong:quan_loc:1` (`太陽同`, `同天府文曲`), `P2:van_xuong:tai_bach:1` (`巨門同`, `將同`).
- **`TAIL_VERB_YOU_UNRESOLVED` / `VERBLESS_ADJACENT_CLAUSE_SCOPE` & Open Quantifiers:**
  - `P2:dia_khong:menh:1` (`有吉禍輕`, `少者/多者`), `P2:hoa_tinh:huynh_de:1` (`逢有`), `P2:hoa_tinh:tu_tuc:1` (`逢…同`), `P2:kinh_duong:phu_mau:1` (`眾`), `P2:linh_tinh:thien_di:1` (`有…同`), `P2:linh_tinh:tu_tuc:1` (`看對宮吉多`), `P2:loc_ton:tai_bach:1` (verbless `羊陀火鈴空劫耗忌先無後有`), `P2:ta_phu:phuc_duc:1` (open comma `享福獨守，晚年安寧`), `P2:van_xuong:phuc_duc:1` (`遇`), `P2:van_xuong:tu_tuc:1` (`有擎陀火鈴空劫`, `更多`), plus contested limb of `P2:linh_tinh:dien_trach:1`.
- **`LUO_TUO_PO_SHA_TOKEN_IDENTITY`:**
  - `P2:ta_phu:tu_tuc:1` (`J2:623` `見破殺羊陀火鈴空劫止二人`, `PHA_SAT_TOKEN`: whether `破殺` before `羊陀火鈴空劫` denotes `[pha_quan, that_sat]` vs `破軍+四殺`, paired in `VH-3` with `羅陀` in `J2:626`).

### 3.3 `OD-SUP-THAN-01` (`ESSAY_BEFORE_J2_553_SCOPE`)

- **`P2:dia_khong:menh:1`** (`J2:506-509`): Pre-`J2:553` essay and verse `地空入命吉兇訣` (`ESSAY_BEFORE_J2_553_SCOPE`) plus `若逢四殺同身命` (`THAN_SCOPE_MENH_COMMA_THAN`), accompanied by pre-`J2:553` verse scope on `P2:loc_ton:menh:1` (`J2:437-439`).

## 4. Mandatory Invariants (`FORBIDDEN_BRIGHTNESS_5` & Self-Exclusion)

- **`FORBIDDEN_BRIGHTNESS_5` Compliance:** None of the cohorts for `hoa_tinh`, `huu_bat`, `linh_tinh`, `ta_phu`, or `van_xuong` emit a `brightness` predicate leaf or include `MDC-SUPBR/1#SUP-BR` in `requiredDecisions`.
- **Mandatory Self-Exclusion:** Every one of the 23 cohorts carries `selfExclusionDisclosure` with `rule: "EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH"`, preventing any host star (e.g., `van_xuong`, `van_khuc`, `ta_phu`, `loc_ton` in `SUP-JI` or `hoa_tinh`, `linh_tinh`, `kinh_duong`, `dia_khong` in `SUP-SISHA`/`SUP-SHA`) from matching itself.
- **No Set or Geometry Expansion:** Set memberships (`SUP-JI`, `SUP-SISHA`, `SUP-SHA`) and palace zone geometries (`SUP-ZONE`, `SUP-SOLO`, `SUP-EX1`) remain strictly within `MDC-SUPCTX/1` and `MDC-SUPSET/1`.
