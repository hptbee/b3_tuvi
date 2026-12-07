# OD-CU-MON-TU-TUC-RETIRE-01: Registration of `P2:cu_mon:tu_tuc:2` and Conditional Subtractive Retirement of `P2:cu_mon:tu_tuc:1`

## How this decision was given and recorded

- On `2026-12-06`, the repository owner issued explicit written delegation **`OD-DEL-CARBON-ULTIMATE-01`** ([`OD-DEL-CARBON-ULTIMATE-01.decision.md`](OD-DEL-CARBON-ULTIMATE-01.decision.md)) and recorded it on GitHub at [`https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225`](https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225), authorizing **`gemini-4-carbon-high`** to evaluate and decide eligible domain, technical, and campaign-dependency rulings across the `ULTIMATE-SUPPORTING` scope (including Major-Star campaign dependency §7: `P2:cu_mon:tu_tuc:1 -> P2:cu_mon:tu_tuc:2` atomic subtractive replacement upon `carbon-high-editorial` approval).
- Under `OD-DEL-CARBON-ULTIMATE-01`, two independent `gemini-4-carbon-high` passes examined Family 7 (`P2:cu_mon:tu_tuc` replacement):
  - Primary domain analysis: [`ULTIMATE-SUPPORTING.primary-analysis.md`](records-2026-12-06/ULTIMATE-SUPPORTING.primary-analysis.md) (`sha256: 614a962cb29a2b172a0a2d4ed89b5c8939010356327bf178a997f3bf063844a2`, §3.7).
  - Independent adversarial review: [`ULTIMATE-SUPPORTING.adversarial-review.md`](records-2026-12-06/ULTIMATE-SUPPORTING.adversarial-review.md) (`sha256: 1a14eaeda8468459429509e1a0873a3e29d42d05276d275ddc11b46b872b04f6`, §4.7).
- Under the simplified owner-decision workflow (effective `2026-11-01`), no cryptographic key or commit signature is required or claimed. Every option selection recorded here is an AI choice made under Owner delegation, not an Owner-authored option selection.

## Defect in `P2:cu_mon:tu_tuc:1` and Append-Only Packet Constraint

1. **Live exclusion defect on `P2:cu_mon:tu_tuc:1`:** Released `P2:cu_mon:tu_tuc:1` (`v3u-UDI6Y3VfbW9uOnR1X3R1Yzox`, `contentDigest: bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289`) omits the `P2-JI` (`吉星`, `CO-1`) limb (`J2:617`: `有吉星同二人`) from its exclusion tree, causing it to serve `"nhất nhân"` ("một con") even when `Cự Môn + Thiên Cơ` co-host `Văn Xương` or another core `吉星` in `Tử Tức`. It also lacks the `P2-J2-604` (`S8`) notice and is the sole remaining entry (`1/75`) in `v3TrineDisclosureBaseline.json`.
2. **Append-only packet & ledger invariants:** `V3_UNIT_IDS` / `V3_RECORD_IDS` and `ai-release-ledger.json` are strictly append-only (`v3Policy.js` and `check-star-ledger.mjs`), and `palaceSourceSuccessorProblem` forbids same-ID source successors for any once-approved record. Therefore, `P2:cu_mon:tu_tuc:1` cannot be deleted or overwritten in place, while releasing `P2:cu_mon:tu_tuc:2` without withholding `:1` would dual-serve `:1` and `:2` on clean charts and still falsely serve `:1` when `吉星` are present.

## Decision as implemented (`OD-CU-MON-TU-TUC-RETIRE-01`)

1. **Register `P2:cu_mon:tu_tuc:2` as `WITHHELD`:**
   - Register frozen research packet `docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json` (`sha256: 14face6dbb5604f153b09dcb8b9348a9ab9e4e9168319699fedd0b23076ea3a7`, family `tutuccm2`) in `palace-registry-pins.v1.json`.
   - Register cohort `tu-tuc-cm2-r2-cohort` (`docs/engineering/release-preparation/tu-tuc-cm2-r2-cohort/candidates.authored.json`, `sha256: 42abc3111938c168b622797af09955416511ed9b43cb384c7a6409a0b1b0ebfe`, `contentDigest: 16ef77bf19bcff4e1e88e966b0bbb96121934b2cd8578e674d261815c81e6947`, preserving frozen draft `tu-tuc-cm2-cohort` unchanged) as `WITHHELD` pending independent `b3-release-policy/3` `carbon-high-editorial` verification.
2. **Conditional atomic subtractive retirement in `v3Policy.js`:**
   - Keep `P2:cu_mon:tu_tuc:1` (`v3u-UDI6Y3VfbW9uOnR1X3R1Yzox`) in `V3_UNIT_IDS`, `V3_RECORD_IDS`, and `ai-release-ledger.json` with its historical approval immutable.
   - In `v3Policy.js` `evaluate(args)`, apply conditional subtractive retirement: whenever `byId.get(tokenOf('P2:cu_mon:tu_tuc:2'))?.eligible === true`, mark `tokenOf('P2:cu_mon:tu_tuc:1')` as `{ ...r, eligible: false, reasons: [...r.reasons, 'SUPERSEDED_BY_CU_MON_TU_TUC_2'] }`.
   - Pre-review (while `P2:cu_mon:tu_tuc:2` is `WITHHELD`), `P2:cu_mon:tu_tuc:1` remains `released` with zero regression; upon independent editorial approval of `P2:cu_mon:tu_tuc:2`, `:2` becomes `released` and `:1` atomically transitions to `withheld` in the same artifact build, allowing `v3TrineDisclosureBaseline.json` to shrink from `["P2:cu_mon:tu_tuc:1"]` to `[]`.

## What it does not decide

- Grants **zero** automatic editorial approval or publication to `P2:cu_mon:tu_tuc:2` (`AI_NO_DECISION` until independently reviewed).
- Does **not** delete or mutate historical `ai-release-ledger.json` entries or review reports for `P2:cu_mon:tu_tuc:1`.
- Does **not** authenticate any source or clear any rights.
