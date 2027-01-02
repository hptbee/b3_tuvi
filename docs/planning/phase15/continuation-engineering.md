# W03 T16/T18 – existing brightness and Tứ Hóa authority, exact reuse

Inspected immutable PR #1215 engineering tree `0df3c4f9e91272615b3ccad7c2fe150c5fb43c45` against accepted main `585f53ecf7625bd0a04be4ddea8ce9fc7e72b8a9`; no authority, table, source, profile or right changes. T16/T18 are **reviewed but not adjudicated anew**. Preserve the exact adopted rules and disputed source cells. Neither an owner delegation nor this audit supplies missing human verification, independent QA/editorial approval, rights or source authentication.

## T16 — brightness and day/night

`backend/src/knowledge/semantics/domainContracts/d1Brightness.js` `dnAgree`: only Tý (branch 1) and Ngọ (7) give NIGHT and DAY. Remaining ten hour branches are `DN_BOUNDARY_OPEN`; a missing/invalid hour is `HOUR_UNKNOWN`. J2:164, J2:165–170: evaluate the source own-table seat grade against the DN grade set DAY={廟,旺}, NIGHT={陷}; `combinedThaiDuongLeaf` returns `UNRESOLVED` with `DN_GRADE_DISAGREE` if seat not in the set or the leaf truth differs over candidates. Tân Biên display grade is not an evaluation input. Existing scoped MDC-P2BR/1 and extensions, exact ordered M/V pair MDC-BR-COMPLETE/1#BR-MV-PAIR, and CT13 J2:604 Tử Tức exclusion-side 陷 special case remain exactly as adopted. No generic day/night clock threshold, grade crosswalk, or interpolation of unknown seats. Existing domain tests already exercise these boundaries; did not repeat them. A new primary textual/graphic witness must resolve the exact line and applicability before a different DN boundary or a grade replacement could be reviewed.

## T18 — Tứ Hóa

`backend/src/knowledge/semantics/domainContracts/d3TuHoa.js` uses exact five pinned profiles defined by `D3_PROFILE_ORDER` in `contracts.js` (`quanshu-ming-w1-ai`, `quanshu-qing-ws2`, `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, `RUNTIME_ENGINE`), not a vote. The D3 matrix has 36/40 agreeing cells, four disputed positions ([MATRIX](../../knowledge/research/v3-d3-tuhoa-authority/MATRIX.md), lines 50–58):

|Position|Profile disagreement|Disposition|
|---|---|---|
|Canh Khoa|W1 Thiên Đồng, remaining four Thái Âm|Preserve|
|Canh Kỵ|W1 Thiên Tướng, remaining four Thiên Đồng|Preserve|
|Tân Quyền|T1 Thiên Lương, remaining four Thái Dương|Preserve; T1 working PDF p14 was visually checked by the earlier author and reviewer, not an automatically corrected typo|
|Nhâm Khoa|W1 and WS2 Thiên Phủ; T1/iztro/runtime Tả Phù|Preserve|

External bibliographic lead `https://lhttjdr.github.io/calendar/docs/folk/ziwei` points to Ming NAJ Nanyangtang print (copy of the already-catalogued source), p73–79 and 193–250. It is not an additional independent witness. Existing repository dossier pins Ming NAJ W1 f76L c10 (`庚日武同相為首`) and corroborating 卷六 Kong/Meng charts, but conflicting 卷五 戌-list; see `docs/planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md` lines 208–209 and `docs/knowledge/research/knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.md`. The prior T1 page image check is documented in D3 MATRIX lines 108,198. Do not promote the modern secondary website, lineage spin-off or source-text duplication to a new independent profile; no edited carrier, no vote, no dropped dissenting profile. Full predicate-level agreement may legitimately establish a result even where a raw cell disagrees, but only via the existing exact D3 evaluator/literal scope.

A distinct facsimile candidate was then located by the Chinese-source workstream and independently visually re-read here: 1870 明經閣 *飛星策天紫微斗數全集*, Seoul National University Kyujanggak GI40495_00, [V3/012a](https://ziweix.com/library/quanji/facsimile/v3/012a), `定祿權科忌四化訣`. The visible rows are `庚日武陰同`, `辛門陽曲昌`, `壬梁紫左武` (門 shorthand 巨門); the left explanatory columns explicitly assign the 甲 example 廉貞祿, 破軍權, 武曲科, 太陽忌 and the 乙 example 天機祿, 天梁權, 紫微科, 太陰忌, confirming the slot order. This is a **newly examined witness**, aligned with iztro/runtime on all four disputed positions, with WS2 on Canh/Tân (not Nhâm Khoa), and T1 on Canh/Nhâm (not Tân Quyền). It does not settle lineage independence, erase W1/WS2/T1 dissent, add a sixth active profile, or supply human source authentication, independent official decision receipts or institutional scan redistribution rights. Only the online facsimile was visually examined; no scan copied.

`T16/T18`: **no newly licensed source-backed change**. Existing rule behavior is preserved; the Ming lead was classified duplicate, while the 1870 witness is a new comparison finding. No claim of reduced NOT_EVALUABLE here.

## W07 T40–44 — scoped actual API/public-content parity; no new engineering defect demonstrated

Read-only immutable checkout `0df3c4f9e91272615b3ccad7c2fe150c5fb43c45`; subsequent plan/docs-only candidate heads changed no backend/frontend/scripts. Node 22.24.0, production default runtime 1,655 authorized, ready, empty diagnostics. No injected approvals or synthetic evaluator. Selected the exact digest-matched **12 raw synthetic nonholdout inputs** belonging to E01–E07 (7 groups/10 raw, major-empty) and T01 (1 group/2 raw, Tier1-empty only). Actual local Express `POST /api/released-interpretations/v3/chart` and `POST /api/released-interpretations/v3` using production defaults; checked `HTTP 200`, `Cache-Control: no-store`; passed response directly to the existing strict frontend `normalizeChartReadings` and `normalizeV3PublicInterpretations`, respectively. No source or birth data copied to the receipt. This is API/normalizer, not browser/React DOM evidence and not additional CI, source adjudication, QA or release verification.

| Measure | Observed |
|---|---:|
| Actual chart requests + actual targeted support single requests | 12 + 34 = 46/46 HTTP/no-store PASS |
| Strict chart & single DTO validation | 12/12 + 34/34 PASS |
| Chart NE batch selections, across all 12 inputs | 62 |
| Standard chart batch items + targeted supporting single items | 4 + 34 = 38 |
| Exact, unique released artifact identity/content/provenance matches | 17 records, 38 items; sourceAuthentication unverified for every returned item |
| Targeted support single regimes (explicit, derived, derived_fallback) | 12, 12, 10 |
| Targeted support singles with undetermined peer | 2/34 |
| Chart envelope size range | 9,103–19,673 bytes |
| Summary/single count/regime or frontend validation discrepancy | 0 |
| Formation peer positive in these residual witnesses | 0 (not a formation acceptance claim) |

Every actual returned interpretation matched the released artifact's canonical text fields, selection, provenance, and appropriate regime metadata; checked item-level disclosure and provenance without storing the text. The full-chart `formations` and `synthesis` remain withheld. NE batch selections have zero content. In E01–E07 all ten raw charts have zero released batch readings and top-level `not_evaluable`, but their compact `supportingSummary` counts 74–77 individual released items (760 total). Those summary counts alone are not clean/Tier1 counts and do not establish official major interpretation or eliminate NE. The specific selected support payloads actually pass frontend normalization; they are not newly released. T01 both raw charts have identical two batch readings: `M3:menh:that_sat:19` explicit with unresolved peer (`undetermined=true`), and `P2:thien_phu:thien_di:1` derived without unresolved peer, plus 77 compact supporting items each; top-level `released` does not imply strict Tier1 coverage. No new engineering issue from this scope: no rewrite of gates and no content/role mutation.

The separate lightweight **static canonical-item envelope** audit passed 1,655/1,655 anchor projections through the normalizer (1,618 standard, 37 formation with runtime-shaped metadata). Largest standard single-item envelope 12,551 bytes. This only checks published-item shape; it does not establish predicate applicability or actual formation serving. Prior 34 scoped regressions and 12 paired-Tết digests remain valid, no rerun. Private aggregate receipt file SHA256 `3445a09628191e26e459f6979d6b78456b0c7ffbce996843f5ae4daf82bc9a5e` contains unit IDs/content digests and aggregate chart-group numbers only. Existing contract scope and holdouts remain untouched.


Denominator distinction: exact occupied-major outcome vectors show E01–E07 44 NE and T01 16 NE = 60. Chart API returned 62 NE batch entries, one extra per E07 raw member; actual immutable palace vectors confirm both E07 Mệnh VCD (zero occupying major). Existing v3ChartReadings selects authorized formation peers and VCD flanking anchors in addition to occupied-major selection. Do not call the two extra entries occupied-major errors; exact extra selection ID was not retained by this aggregate. No new bug inferred.

### Additional inactive predicate geometry controls

The planning-only [editorial packet](continuation-inactive-drafts.json) now carries six unbound diagnostic shapes (A01 Vũ or Âm host, A02 Dương/Xương Quan, A04 Cơ/Lương Mệnh, A05 Cự/Cơ Mão, A06 Cự/Cơ Dậu). Node 22 actual existing caster → normalized chart → prepareP2Chart.handle → evaluateUnboundV3Condition: 18/18 scoped controls, each geometry MATCH on a fixed synthetic lunar fixture, NO_MATCH on its paired negative and UNRESOLVED when the unresolved source operand is conjoined. No invalid result; all six explicitly interpretationAllowed=false. This is a feasibility/near-miss check, not an admitted predicate or a new release path. Existing editorial and public-editorial field validators: 28/28 each on the complete inactive packet.
