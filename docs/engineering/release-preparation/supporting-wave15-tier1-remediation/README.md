# Supporting-Star Wave 15 (Workstream B) — Tier-1 Pure-J2 Editorial Defect Remediation (`v2`) & 13 Atomic `SPLIT_REGIME_CANDIDATES`

> **Strict Governance Lock (`INERT` / `WITHHELD`):** `ownerAuthorized: false`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `editorialReviewStatus: "NOT_REVIEWED_AUTOMATED_PRECHECK_ONLY"`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
> Automated prechecks (`validPublicEditorial === true`, `rightsWordingIn === false`, `personalPredictionHits === []`, `0` CJK/snake_case leaks) are **never** equated with human or registered AI (`gemini-4-carbon-high`) editorial approval.

## 1. Executive Summary

- **Consumed Evidence & Baselines:**
  - Anti 2 PR `#917` closure: [`tier1-28-independent-evidence-closure.v1.json`](../supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json) (`packageSha256: 4f28303846b308032f404f2c39d8eab10df8ba308cad55cd741912d6ab0cd460`) & [`TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md`](../supporting-wave14-rights-and-tier1-closure/TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md)
  - Wave 14 Workstream B staged batches: [`tier1-24-pure-j2-staged-batches.v1.json`](../supporting-wave14-tier1-batches/tier1-24-pure-j2-staged-batches.v1.json)
  - Wave 12 forward-only pack: [`tier1-28-editorial-remediated.v1.json`](../supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json)
- **4 Pure-J2 Pre-Editorial Defects Remediated (`tier1-pure-j2-editorial-remediated.v2.json`):**
  - `24` pure-`TOAN_THU_J2` candidates across `24` cells (`112` real `ENGINE_CAST` controls: `0` live `MATCH` under active `048371b3`, `112/112` simulated `scope-003` parity, `112/112` Kleene order-hardened parity).
- **13 Atomic `SPLIT_REGIME_CANDIDATES` Specification (`tier1-split-regime-candidates.v1.json`):**
  - Replaces the `4` multi-regime bundled units (`P2:da_la:phuc_duc:1`, `P2:kinh_duong:thien_di:1`, `P2:van_khuc:no_boc:1`, `P2:da_la:tai_bach:1`) with `13` atomic regime candidates (`4 + 3 + 3 + 3`), yielding **`20` single-regime + `13` split-regime = `33` total atomic pure-J2 candidates** across `24` cells with **`0` orphaned `requiredDecisions`** and **`85/85`** control parity.
- **Strict Wikisource `Batch K1` Isolation (`excludedBatchK1`):**
  - All `4` Khốc–Hư `WS-CONTRIB` cells (`thien_khoc:menh`, `thien_khoc:phu_mau`, `thien_hu:menh`, `thien_hu:phu_mau`) remain isolated in `excludedBatchK1` behind `GATE-RIGHTS-WIKISOURCE-02` (`absorbedIntoPureJ2ReleasePath: false`), explicitly tracking the 5th minor defect from PR `#917` (`"bán"` omission for `賣田莊` on `P2:thien_hu:phu_mau:1`).

## 2. Remediated Pure-J2 Pre-Editorial Defects (PR `#917` §1.2)

| Unit ID | Severity | J2 Line | Changed Fields | `contentDigest` (`before -> after`) | Resolution Summary |
| --- | :---: | :---: | --- | --- | --- |
| `P2:da_la:menh:1` | `MINOR` | `J2:472` | `sourceDisclosureVi` | `b10cd7150783... -> 263941047efe...` | Corrected sourceDisclosureVi meter label for J2:472 (4×7-character heptasyllabic quatrain) from "câu thơ lục ngôn" to "câu thơ thất ngôn". |
| `P2:da_la:tai_bach:1` | `MODERATE` | `J2:658` | `exclusionVi` | `53620bb92b34... -> a00e50d1e40e...` | Closed the exclusionVi EXCLUDED dark hole on 入廟 + 空劫 by clarifying that the miao branch is excluded on the bundled unit while delivering 3 atomic SPLIT_REGIME_CANDIDATES (:miao_clean, :xian, :gia_kong_jie adverse_only) where :1 excludes and :3 fires. |
| `P2:van_khuc:no_boc:1` | `HIGH` | `J2:728` | `exclusionVi, detailVi` | `597a795442cb... -> 68a40404c834...` | Aligned detailVi with brightness ∈ {入廟, 陷地} predicate (removing false claim that the 7 unstated branches apply the malefic limb on the bundled unit) and aligned exclusionVi so 入廟 + 6 malefics states exclusion of the miao branch rather than promising an unregistered switch, while pairing with 3 atomic SPLIT_REGIME_CANDIDATES (:miao_clean, :xian, :gia_luc_sat adverse_only). |
| `P2:loc_ton:tat_ach:1` | `MODERATE` | `J2:682` | `paragraphs, detailVi` | `059f0e755b91... -> 2bfcff491b3d...` | Restored classical adverse strength ("tứ chi tất gặp thương tật" with non-certain classical framing per OD-INTERP-01/02), corrected 延生 gloss to "mang tật nhưng vẫn kéo dài tuổi thọ" (consistent with J2:683–684), and corrected 玫 transliteration from "mân" to "mai". |

## 3. 13 Atomic `SPLIT_REGIME_CANDIDATES` Replacing the 4 Bundled Units (PR `#917` §1.3)

| Split Unit ID | Regime ID | J2 Line | Clause Segment | Polarity | Atomic `requiredDecisions` (`0` Orphaned) | Controls (`Live / Sim`) | `contentDigest` |
| --- | --- | :---: | --- | :---: | --- | :---: | --- |
| `P2:da_la:phuc_duc:1` | `da_la:phuc_duc:doc_thu` | `J2:812` | `陀羅獨守辛勤` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-SOLO` | `7` (`0` live / `7` sim) | `e33ff43db1bb...` |
| `P2:da_la:phuc_duc:2` | `da_la:phuc_duc:miao` | `J2:812` | `入廟有福祿` | `FAVOURABLE` | `MDC-SUPBR/1#SUP-BR` | `7` (`0` live / `7` sim) | `29257cc41577...` |
| `P2:da_la:phuc_duc:3` | `da_la:phuc_duc:xian` | `J2:812` | `陷地奔馳` | `UNFAVOURABLE` | `MDC-SUPBR/1#SUP-BR` | `7` (`0` live / `7` sim) | `ba808b6895c3...` |
| `P2:da_la:phuc_duc:4` | `da_la:phuc_duc:gia_cat` | `J2:812` | `加吉星晚年有福` | `FAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPSET/1#SUP-JI` | `7` (`0` live / `7` sim) | `34c20e8713cf...` |
| `P2:kinh_duong:thien_di:1` | `kinh_duong:thien_di:miao` | `J2:707` | `擎羊入廟在外衣祿遂心` | `FAVOURABLE` | `MDC-SUPBR/1#SUP-BR` | `6` (`0` live / `6` sim) | `ed045aa89c47...` |
| `P2:kinh_duong:thien_di:2` | `kinh_duong:thien_di:miao_gia_cat` | `J2:707` | `加吉星鬧中發財` | `FAVOURABLE` | `MDC-SUPBR/1#SUP-BR, MDC-SUPCTX/1#SUP-ZONE, MDC-SUPSET/1#SUP-JI` | `6` (`0` live / `6` sim) | `9a888b2f3823...` |
| `P2:kinh_duong:thien_di:3` | `kinh_duong:thien_di:xian` | `J2:707` | `陷地有成下人多不足` | `MIXED` | `MDC-SUPBR/1#SUP-BR` | `6` (`0` live / `6` sim) | `7c76637acae3...` |
| `P2:van_khuc:no_boc:1` | `van_khuc:no_boc:miao_clean` | `J2:728` | `文曲入廟得力` | `FAVOURABLE` | `MDC-SUPBR/1#SUP-BR, MDC-SUPCTX/1#SUP-EX1, MDC-SUPCTX/1#SUP-ZONE` | `7` (`0` live / `7` sim) | `b75861ef5aa2...` |
| `P2:van_khuc:no_boc:2` | `van_khuc:no_boc:xian` | `J2:728` | `陷宮無分` | `UNFAVOURABLE` | `MDC-SUPBR/1#SUP-BR` | `7` (`0` live / `7` sim) | `04048cc0bc20...` |
| `P2:van_khuc:no_boc:3` | `van_khuc:no_boc:gia_luc_sat` | `J2:728` | `加羊陀火鈴空劫怨主逃走` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE` | `7` (`0` live / `7` sim) | `a7879284b9c0...` |
| `P2:da_la:tai_bach:1` | `da_la:tai_bach:miao_clean` | `J2:658` | `陀羅鬧中生財` | `FAVOURABLE` | `MDC-SUPBR/1#SUP-BR, MDC-SUPCTX/1#SUP-EX1, MDC-SUPCTX/1#SUP-ZONE` | `6` (`0` live / `6` sim) | `522bffd4c26b...` |
| `P2:da_la:tai_bach:2` | `da_la:tai_bach:xian` | `J2:658` | `陷宮辛勤求財度日` | `UNFAVOURABLE` | `MDC-SUPBR/1#SUP-BR` | `6` (`0` live / `6` sim) | `61d0f1d21c82...` |
| `P2:da_la:tai_bach:3` | `da_la:tai_bach:gia_kong_jie` | `J2:658` | `加空劫東來西去` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE` | `6` (`0` live / `6` sim) | `26f92853f9fd...` |

## 4. Artifact Inventory & Digests

| Artifact | Summary | `packageSha256` | File LF SHA-256 |
| --- | --- | --- | --- |
| [`tier1-pure-j2-editorial-remediated.v2.json`](./tier1-pure-j2-editorial-remediated.v2.json) | `24` pure-J2 v2 candidates (`4` remediated + `20` clean) across `112` controls + isolated `excludedBatchK1` (`4` cells) | `17d279b9e90c4e1ea0d51fa66acc2ddf0cee263247fc75144aa99962b5575fb5` | `1986da184d32d0c3c17a2215d5dc5e677b60d2aa5a25081dea9e3cc506e35ef8` |
| [`tier1-split-regime-candidates.v1.json`](./tier1-split-regime-candidates.v1.json) | `13` atomic split-regime candidates across `4` cells (`85` control evaluations) + `33`-unit atomic pure-J2 roster | `c132040610b0ef03df380ecd7994d9b00736922a22dd631e89a67192be762339` | `565e249c7cc253f60732ea13c97435830eba92cd4982ac378bceba6a44732b9f` |

### Verification Commands

- `node docs/engineering/release-preparation/supporting-wave15-tier1-remediation/build-and-verify.mjs --check`
- `node --test backend/test/supportingWave15Tier1Remediation.test.mjs backend/test/supportingWave14RightsAndTier1Closure.test.mjs backend/test/supportingWave14Tier1Prereqs.test.mjs`
- `node backend/scripts/buildV3Release.mjs --check`
- `node scripts/check-doc-links.mjs`
