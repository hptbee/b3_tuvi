# Supporting Brightness Prepared Cohorts — Bugfix Audit (`SUPBR-BUG-01` .. `SUPBR-BUG-04`)

- **Date:** 2026-11-18 Asia/Saigon
- **Status:** Prepared cohort bugfixes & documentation only (`PENDING_SUPBR_ADOPTION` / `INERT` under `AUTHORITY_V2`, `NOT_REGISTERED` in `v3-release.v1.json`). No domain decision adoption, no editorial approval, and no V3 release is claimed.
- **Target bundle:** [`supbr-prepared-cohorts.json`](./supbr-prepared-cohorts.json) (`schema: "b3.supporting-supbr-prepared-cohorts/1"`, `count: 7`).
- **Source audit reference:** [`blocker-and-semantic-audit.json`](../../supporting-campaign/contextual-wave-12/blocker-and-semantic-audit.json) (`agentF_SemanticAndContractAudit`).

---

## Summary of Fixes & Findings

| Audit ID | Target | Severity | Resolution |
| --- | --- | --- | --- |
| `SUPBR-BUG-01` | `P2:kinh_duong:dien_trach:1` (`J2:784`) | HIGH | Moved `supctx_zone_tail` (`dia_khong`, `dia_kiep`) out of top-level `SUP-EX1` exclusion into `mode: "adverse_only"` strictly inside the `陷地` branch; `入廟先破後成` (`MIXED`) is never falsely excluded by `空劫`. |
| `SUPBR-BUG-02` | `P2:van_khuc:quan_loc:1` (`J2:756`) | HIGH | Restored real solo `旺地` positive witness (`1986-11-01 h22`, `Mão`), wired `MDC-SUPCTX/1#SUP-SOLO` on the `廟旺` solo limb, restored `coStarDependencies` + `disclosedUnresolvedCoStarBranches` (`COSTAR_RELATION_SCOPE` / `OD-P3-COSTARS` for `陷宮與天機太陰同宮` and `會紫府左右`), and removed unsourced `得地`/`和平` brightness `MATCH`. |
| `SUPBR-BUG-03` | `kinh_duong:tai_bach:1`, `kinh_duong:no_boc:1`, `da_la:tai_bach:1`, `van_khuc:no_boc:1` (+ `dien_trach`/`quan_loc`) | MEDIUM | Replaced collapsed brightness leaves with explicit per-regime leaves, `polarityByRegime`, executable `regimeSplit` sub-units, split `sentenceMap` clauses, and clean Vietnamese `editorial.*` fields without false `SUP-EX1` exclusions of adverse `陷地` bases. |
| `SUPBR-BUG-04` | `W3-J2-L783` (`loc_ton:dien_trach`, `田園多旺自置`) | LOW | Documented below as a lexical false-positive brightness flag in frozen Wave 3 research; **no frozen research file was mutated**. |

---

## `SUPBR-BUG-01`: `P2:kinh_duong:dien_trach:1` (`J2:784`)

- **Classical text (`derived-juan2.txt` `J2:784`):** `擎羊入廟先破後成陷地加空劫退祖業。`
- **Previous defect:** `p2Unit.predicate` `AND`ed `brightness(['入廟', '陷地'])` with a top-level `supctx_zone_tail(dia_khong, dia_kiep)` in default exclusion mode. This had three semantic failures:
  1. An `入廟` chart (`辰戌丑未`) with `dia_khong` or `dia_kiep` in `dien_trach` returned `EXCLUDED`, contradicting `J2:784` (where `加空劫` conditions `陷地`, not `入廟`).
  2. A `陷地` chart (`子午卯酉`) without `空劫` returned `MATCH` for the whole unit despite `退祖業` requiring `加空劫`.
  3. A `陷地` chart with `空劫` in `dien_trach` returned `EXCLUDED` instead of matching the adverse `陷地加空劫退祖業` clause.
- **Fix applied in `supbr-prepared-cohorts.json`:**
  - Updated `requiredContracts` / `requiredDecisions` to `["MDC-SUPBR/1#SUP-BR", "MDC-SUPCTX/1#SUP-ZONE"]` (removing the spurious top-level `SUP-EX1` gate).
  - Split `p2Unit.predicate` into `{ op: "or", items: [入廟 branch, (陷地 + supctx_zone_tail(dia_khong, dia_kiep, mode: "adverse_only")) branch] }`.
  - Added `polarityByRegime`, executable `regimeSplit` (`kinh_duong:dien_trach:miao` [`MIXED`] vs `kinh_duong:dien_trach:xian_khong_kiep` [`UNFAVOURABLE`]), `disclosedUnresolvedBranches` (`陷地` without host `空劫` vs opposite-only `OPPOSITE_ONLY`, and impossible branches `寅巳申亥`), split `sentenceMap`, clean Vietnamese `editorial.*` fields, and verified `ENGINE_CAST` controls (`positive`, `negative`, `miaoWithKongJie`, `xianWithKongJie`, `xianOppositeKongJie`).

---

## `SUPBR-BUG-02`: `P2:van_khuc:quan_loc:1` (`J2:756`)

- **Classical text (`derived-juan2.txt` `J2:756`):** `文曲廟旺文武皆宜，陷宮與天機太陰同宮，胥吏權貴，會紫府左右近君頻而執政，加羊陀火鈴空劫平常。`
- **Previous defect:**
  1. Commit `5166569c` removed all `COSTAR_RELATION_SCOPE` disclosures from `editorial.*` (to pass the internal-code filter) without preserving structured `coStarDependencies` or `disclosedUnresolvedCoStarBranches` or `{ op: "unresolved", key: "COSTAR_RELATION_SCOPE" }` guards in `p2Unit.predicate`.
  2. `5166569c` also changed `engineCastControls.positive` to `1991-01-01 h0` (`Thìn`, `得地`) and added `brightness(['得地', '和平'])` to the unit predicate, causing `supportingPreparedWitnesses.test.mjs` (`['入廟', '旺地']`) to fail and causing unstated `得地`/`和平` branches to evaluate `MATCH`.
  3. The `廟旺` solo limb lacked `MDC-SUPCTX/1#SUP-SOLO` (`supctx_solo`).
- **Fix applied in `supbr-prepared-cohorts.json`:**
  - Restored `engineCastControls.positive` to a real solo `旺地` witness (`1986-11-01 h22`, `Mão(4)`, no main stars, no other 13 minor stars, no malefics, and no `tu_vi`/`thien_phu`/`ta_phu`/`huu_bat` in tam phương tứ chính), and added `miaoSolo`, `miaoWithMalefic`, `miaoWithMainStar`, `miaoWithMinorOnly`, `deDiClean`, `soloWithZiFuTrine`, and `xianCoStar` controls.
  - Added `MDC-SUPCTX/1#SUP-SOLO` to `requiredContracts` / `requiredDecisions` and wired `supctx_solo` alongside `supctx_zone_tail` exclusion on the `入廟, 旺地` solo branch.
  - Placed `{ op: "unresolved", key: "COSTAR_RELATION_SCOPE", reason: "COSTAR_RELATION_SCOPE:XIAN_THIEN_CO_THAI_AM" }` on the `陷地` branch, and restored explicit `coStarDependencies` + `disclosedUnresolvedCoStarBranches` preserving `OD-P3-COSTARS` separation for both `陷宮與天機太陰同宮，胥吏權貴` (also noting `thien_co` and `thai_am` never co-occupy `Ngọ`/`Tuất` simultaneously under `iztro` main-star placement) and `會紫府左右近君頻而執政`.
  - Removed the unsourced `得地`/`和平` brightness `MATCH` branch and disclosed `得地`/`和平` under `disclosedUnresolvedBranches`.
  - Split `sentenceMap` into 4 entries and updated `editorial.*` cleanly (zero Han characters, zero internal codes).

---

## `SUPBR-BUG-03`: Mixed Polarity Collapse Across Reachable Brightness Branches

- **Affected cohorts:**
  1. `P2:kinh_duong:tai_bach:1` (`J2:657`): previously collapsed `入廟` (`鬧中生財`, `FAVOURABLE`) and `陷地` (`破祖不聚終不能發達，只魚鹽汙垢中生財`, `UNFAVOURABLE`) into a single `grades: ["入廟", "陷地"]` leaf and a single blended `sentenceMap` entry.
  2. `P2:kinh_duong:no_boc:1` (`J2:732`): previously mixed `陷地` (`背主招怨不得力，有也不長久`, `UNFAVOURABLE`) and `入廟` (`入廟晚年方可招`, `MIXED` late-life conditional mitigation) without `polarityByRegime`, `regimeSplit`, or split `sentenceMap`.
  3. `P2:da_la:tai_bach:1` (`J2:658`): previously placed top-level `SUP-EX1` `supctx_zone_tail(dia_khong, dia_kiep)` exclusion over both `陷地` and `入廟`, falsely excluding the adverse `陷宮辛勤求財度日` limb when `空劫` is present (violating `MDC-SUPCTX/1` S1: adverse bases are never excluded under `SUP-EX1`). Now separates `da_la:tai_bach:xian` (`UNFAVOURABLE`), `da_la:tai_bach:miao` (`FAVOURABLE`, `SUP-EX1`-excluded on host `空劫`), and `da_la:tai_bach:khong_kiep` (`UNFAVOURABLE`, `mode: "adverse_only"`).
  4. `P2:van_khuc:no_boc:1` (`J2:728`): previously placed top-level `SUP-EX1` exclusion over `陷地`, collapsed `入廟` (`FAVOURABLE`) and `陷地` (`UNFAVOURABLE`), and falsely matched unstated `旺地`/`得地`/`和平`. Now separates `van_khuc:no_boc:miao` (`FAVOURABLE`, `SUP-EX1`-excluded on host malefics), `van_khuc:no_boc:xian` (`UNFAVOURABLE`), and `van_khuc:no_boc:malefic_tail` (`UNFAVOURABLE`, `mode: "adverse_only"`), while removing the unsourced `旺地`/`得地`/`和平` brightness `MATCH`.

---

## `SUPBR-BUG-04`: `W3-J2-L783` (`loc_ton:dien_trach`) False-Positive Brightness Flag (Frozen Research Audit Note)

- **Source line (`derived-juan2.txt` `J2:783`):** `祿存田園多旺自置，會吉星承祖業榮昌，加羊陀火鈴空劫田宅少。`
- **Root cause in frozen Wave 3 generator (`docs/knowledge/research/phutinh-sources-wave3/lib.mjs`):**
  - `CONDITION_LEXICON` (`lib.mjs:76`) requires compound brightness tokens (`/入廟|廟旺|旺地|旺宮|旺相|得地|利益|和平|陷地|陷宮|落陷|在陷|閑宮|廟地/`) and correctly emits **no** `BRIGHTNESS_TERM` condition tag for `W3-J2-L783` in `sources.generated.json`.
  - However, `BRIGHTNESS_RE` (`lib.mjs:151`) matches bare single-character `/旺/u`, causing `sources.generated.json` (`lib.mjs:165, 218`) to set `"brightnessConditionUnresolved": true` and append `"SUPPORTING_STAR_BRIGHTNESS_UNRESOLVED"` to `uncertainty`, and causing `cells.generated.json` (`lib.mjs:280`) to include `"W3-J2-L783"` in `brightnessUnresolvedRowIds` for `loc_ton:dien_trach`.
- **Semantic finding:** In `田園多旺自置`, `旺` modifies `田園` ("fields and gardens prosperous/abundant"), **not** star brightness of `loc_ton`. Thus Wave 3 actually has **46** truly brightness-conditioned cells, not **47**.
- **Freeze & downstream verification:**
  - `docs/knowledge/research/phutinh-sources-wave3/*` is hash-frozen in [`scripts/research/frozen-research-manifest.json`](../../../../scripts/research/frozen-research-manifest.json) and was **left untouched**.
  - [`brightness-classification.generated.json`](../../../knowledge/research/phutinh-sources-wave3/brightness-classification.generated.json) and [`BRIGHTNESS_RESEARCH_2026-11-16.md`](../../../knowledge/research/phutinh-sources-wave3/BRIGHTNESS_RESEARCH_2026-11-16.md) already classify `loc_ton:dien_trach` (`W3-J2-L783`) as `FALSE_POSITIVE_HOST_ONLY` (`trueBrightnessCells: 46, falsePositiveCells: 1`).
  - Downstream prepared successor cohorts (`P2:loc_ton:dien_trach:2`, `:3` in `supctx-prepared-cohorts.json` and `:4` in `supset-prepared-cohorts.json`) encode `J2:783` strictly without brightness predicates.
