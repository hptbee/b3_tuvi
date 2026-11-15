# M6 released-unit synthesis (private)

**Schema:** `b3.private-released-synthesis/1`. **Code:** [`backend/src/interpretation/releasedSynthesis.js`](../../backend/src/interpretation/releasedSynthesis.js). **Audience:** `PRIVATE_INTERNAL`. **Status:** implemented, not routed, not public.

This layer builds per-function-palace dossiers and a whole-chart structure from **only** the records the V3 release runtime is authorized to serve on the chart. It adds no interpretation engine, prose, score, verdict, publication grant or owner decision.

## 1. What already existed

| Layer | Input | Status |
| --- | --- | --- |
| Legacy `interpretation/wholeChart.js`, `pipeline.js`, `publicAnalysis.js` | Pilot claims and the formation catalog | Public structure only; prose `null`; legacy `score: null` kept for compatibility |
| `interpretationV3/palaceDossiers.js`, `wholeChartDossier.js`, local preview (`/__internal/v3-preview`) | Private P2 corpus (119 units), including unreleased units | `method: NONE`, `WITHHELD` |
| M6 evidence `/1`, successor `/2`, unified evidence `/1`, `/2` (`backend/private/`) | Private corpus plus M5 formations | `method: NONE`, `WITHHELD`, unwired |
| `domainContracts/d4Synthesis.js` | Inert claim-reference index | `D4_NOT_ADOPTED` |
| `v3Release/v3ChartReadings.js` | Runtime-authorized V3 records | Public; chính tinh only; `formations` and `synthesis` stay `withheld` |

None of these synthesized over the **released** units. This layer fills that gap. It does not replace any of them.

## 2. What D-4 allows

`D4-SYNTHESIS-METHOD/v1` (D4-A/v1) is `RECOMMENDED_PENDING_OWNER_ADOPTION`. It is not in the runtime's active decisions (`wholeChart.domain.d4.status: NOT_ADOPTED`). Even if it were adopted, it would allow only claim-reference indexes, presentation-order metadata and unknown propagation. It would not allow prose or publication. This layer applies the recommended holds anyway:

- `method: NONE` everywhere (D4-R5);
- evidence is referenced by unit id and digest (D4-R1, D4-R4);
- every unknown is disclosed (D4-R3);
- there is no conclusion, score, ranking or netting (D4-R6);
- opposite polarity alone is never a contradiction (D4-R2).

## 3. WITHHELD isolation by construction

- **Unit identities.** These come only from `interpretIdentified`, an additive server-internal method on the existing interpreter in `v3Runtime.js`. It uses the same evaluation as `interpret`, which is unchanged, and records the `{unitId, candidateId, contentDigest, servedUnder}` of each served item and of each undetermined record, copied from the interpreter's authorized set.
- **Which selections are queried.** `authorizedSelections()` returns star × palace pairs that have at least one authorized record. It returns no content.
- **Active decisions.** `activeDecisionIds()` returns the decision keys active under the runtime's own capability. It returns `null` when the runtime loaded no capability, which happens when no authorized record declares `servedUnder`. The synthesis then reports `UNKNOWN_NO_CAPABILITY`, never `NOT_ADOPTED` or `INACTIVE`, and treats no decision as active.
- **Trace completeness.** `interpretIdentified` also returns `traceStatus`, one of these values:
  - `COMPLETE`;
  - `RESPONSE_BUDGET_EXCEEDED`: the 64 KiB overflow turned a released selection into `not_evaluable`;
  - `EVALUATION_FAILED`: a late exception occurred, so the undetermined list may be partial;
  - `SERVED_TRACE_DISCARDED`.

  Any value other than `COMPLETE` is disclosed in the synthesis as an `unresolved` entry, `SELECTION_TRACE_INCOMPLETE`.
- **What the module never reads.** It never reads the V3 packet, the release artifact, a ledger, a review report or the private P2 corpus.
- **Request inputs.** A request cannot supply units, permissions, a base or a decision.
- **General supporting knowledge.** This comes only from `defaultSupportingStarRelease.entry()`. Only `released` envelopes count.

## 4. Data contract

```text
{ schema, ok, audience:'PRIVATE_INTERNAL', publication:'WITHHELD', schoolId, synthesisDigest,
  palaces: [12 × PalaceDossier in PALACE_FUNCTION_ORDER],
  wholeChart }
refused: { schema, ok:false, code, audience, publication:'WITHHELD', palaces:[], wholeChart:null }
  code ∈ INVALID_CHART_INPUT | RUNTIME_UNAVAILABLE | NOT_EVALUABLE_CALENDAR | NOT_EVALUABLE_CHART | STRUCTURE_UNAVAILABLE | SYNTHESIS_FAILED
```

**PalaceDossier:** `{functionId, structure, evidence[], groups, gaps[], generalKnowledgeRefs[], method:'NONE', interpretation:null, publication:'WITHHELD'}`.

`publication: 'WITHHELD'` appears on every dossier, on `wholeChart`, on the top-level DTO and on the refused DTO. It is the D4 §5 hold, and it does not change while D-4 is unadopted.

### `structure` (calculated facts only)

- **Position:** branch, `isMenh`, `isThan`, `trangSinh`, `daiHanStartAge`.
- **Tuần/Triệt:** `tuan` and `triet`. Their effect is `ONLY_VIA_RELEASED_UNITS`.
- **Vô chính diệu:** `voChinhDieu`, with `borrowing: 'UNRESOLVED_D5'`.
- **Stars:** engine brightness for each star (`brightnessDisplay: ENGINE_FACT_DISPLAY_ONLY`; D-6 labels stay display-only and unwired). Every listed star occupies the palace (`hosted: true`). A star that carries Tứ Hóa has it in `tuHoaCarried`. Each star has `reading.status`: `RELEASED_SERVED`, `AUTHORIZED_NOT_APPLICABLE`, `AUTHORIZED_NOT_EVALUABLE` or `NO_AUTHORIZED_RECORD`, from runtime-authorized identities only.
- **Brightness authority (chính tinh, per function palace):** `brightnessAuthority.authority` is `MENH_D1` (Mệnh, `MDC-D1-D6/1#D1`), `MENH_D1_DN` (Thái Dương at Mệnh, plus `#DN-COMBINED`), `PALACE_P2BR` (any other function palace, `MDC-P2BR/1#P2-BR`), `PALACE_P2BR_DN` (Thái Dương at Nô Bộc or Tài Bạch, plus `#P2-BR-DN`) or `NONE` (Thái Dương elsewhere, `DN_GRADE_OPEN`). `decisionStatus` is `ACTIVE`, `INACTIVE`, `UNKNOWN_NO_CAPABILITY` or `NOT_IN_SCOPE`. `leafOutcome` is `UNRESOLVED` or `PER_UNIT_LEAF`, never `MATCH`/`NO_MATCH`: an active authority decides only the leaves of authorized units on the chart. MDC-P2BR/1 never decides a Mệnh leaf. `brightnessInterpretation` is `UNRESOLVED` or `ONLY_VIA_RELEASED_UNITS`.
- **Tứ Hóa:** the Tứ Hóa stars present. Their effect is `ONLY_VIA_RELEASED_UNITS`.
- **`satGiai`:**
  - `tuSat` lists the members present in the palace itself under the active `MDC-P2SETS/1#P2-SISHA`. Presence in the tam phương is `UNRESOLVED`.
  - `shaUnresolvedArm` lists the S3 star arm when present, under `P2-SHA`: Thất Sát, Địa Không, Địa Kiếp and Kiếp Sát (七殺, 地空, 地劫, 劫殺). The S3 terms 兇殺, 惡殺, 諸殺 and 耗殺 are categories, not stars, and are not listed.
  - Without a loaded capability, `tuSatSet` is `UNKNOWN_NO_CAPABILITY`.
  - `resolverNamed` lists Giải Thần, Thiên Giải and Địa Giải when present, with `resolverSet: 'UNRESOLVED_NO_ADOPTED_SET'`.
  - `interpretiveEffect` is `NOT_AUTHORIZED`.
- **Formations:** structural `MATCH` from the existing formula catalog only. `interpretation` is `null` and the reason is `FORMATION_PROSE_NOT_RELEASED`.
- **`relations`:** tam phương tứ chính, tam hợp, xung chiếu and giáp as function-palace ids, with `causalRelation: 'NOT_ASSERTED'`.

### `evidence[]` (one item per served unit, deduplicated across the chart)

`{evidenceId:'unit:<unitId>', kind:'RELEASED_UNIT', unitId, candidateId, contentDigest, palaceId, starId, hostCategory, cohostStarIds, sourcePolarity, applicability:'APPLIES', servedUnder, requiredPairPeer, content}`.

- `content` is the served released record, copied verbatim. It already carries the attribution, condition and caution fields.
- `sourcePolarity` is copied from the source and never aggregated.

### `groups` (reference views over `evidence`; structural roles, not weights)

| Group | Contents |
| --- | --- |
| `majorStarHosted` | Units hosted by a chính tinh of this palace. This is a structural role, never a rank or weight (D4-R6). |
| `supporting` | Supporting-star contextual units in this palace |
| `countervailing` | Present only when source-favourable and source-unfavourable units coexist (increment 2): `{groupId, functionId, basis:'OPPOSITE_SOURCE_POLARITY', labelVi, bySourcePolarity, sides:{favourable[], unfavourable[], mixed[]?, neutral[]?}, sideLabelsVi, contradiction:false, winner:null, netting:false, bothSidesKept:true}`. Each side entry carries `evidenceId`, `unitId`, `contentDigest`, `starId`, and `attributionVi` and `sourceDisclosureVi` copied from the released record. Mixed and neutral units are listed beside the two sides, in `sides` and `bySourcePolarity`, so the group omits no released unit of the palace. Mixed or neutral units alone never form a group. |
| `conditional` | Units served under an owner-adopted decision, with the decision keys |
| `unresolved` | `SELECTION_NOT_EVALUABLE`, `AUTHORIZED_RECORD_UNDETERMINED` (with unit id and digest), `SELECTION_TRACE_INCOMPLETE` (with `traceStatus`), `VO_CHINH_DIEU_BORROWING`, `FORMATION_STRUCTURE_ONLY`, `BRIGHTNESS_PROFILE_INACTIVE` and `BRIGHTNESS_DN_OUT_OF_SCOPE` (one per chính tinh, with `authority`, `decisions`, `decisionStatus`), `BRIGHTNESS_AUTHORITY_SCOPE_MISMATCH` (a served unit's `servedUnder` names a brightness key outside the palace's scope) |
| `periodDependent` | Always `[]`, with `periodDependentReason: 'NO_RELEASED_TEMPORAL_UNIT'` |

Each dossier also carries `groupLabelsVi`, the fixed Vietnamese headings for the six groups (section 4.1), and `formationLinks[]`, the live formationsV3 definitions anchored on this palace (`{definitionId, usage, status, anchorMatched, interpretationAllowed:false}`). `usage` is copied from the formation evaluation, so FD-P58 `unsourced_peer` can be told apart from a sourced definition.

### `gaps[]`

The only Vietnamese this layer writes is the fixed marker `Chưa có luận giải được phát hành.`. It is used in three places:

- the palace has no served unit: `NO_RELEASED_READING_IN_PALACE`;
- a chính tinh has no authorized record: `NO_AUTHORIZED_RECORD`;
- a chính tinh's authorized records do not apply on this chart: `NO_APPLICABLE_RELEASED_READING`.

### `generalKnowledgeRefs[]`

`{starId, scope:'general', contextual:false, envelopeDigest, presentation:'COLLAPSED_OPTIONAL'}` for each released general supporting-star envelope in the palace. These are references only. They never enter `evidence` or `groups` and must never stand in for a contextual reading (OD-UX-01, policy §7).

### `wholeChart`

- **`menh`, `than`:** Thân is an overlay (`overlay: true`) and is never a 13th palace. `coLocatedWithMenh` is reported.
- **`calculatedFacts`:** cục, bản mệnh, the Mệnh–Cục relation, Âm Dương, thuận/nghịch lý, Chủ Mệnh and Chủ Thân, copied from the normalized chart. `factStatus` is `CALCULATED`, `interpretation` is `null` and `interpretiveStatus` is `NO_RELEASED_UNIT`.
- **`phucTaiQuan`:** the evidence ids for Mệnh, Tài Bạch, Quan Lộc and Phúc Đức, plus two computed geometry facts: `taiQuanInMenhTamHop` and `phucDucOpposite`. `causalRelation` is `NOT_ASSERTED`.
- **`crossPalace`:** for each palace, the evidence found in its tam phương tứ chính palaces, and its declared atomic pair peers (`requiredPairPeerOf`, with `peerServed`). These are references only.
- **`menhThanCuc`** (increment 2): a Mệnh–Thân–Cục section.
  - `menh` and `than` reference the released evidence ids of the Mệnh palace and of Thân's host palace. Thân is an overlay; `thanCuFunctionId` names the palace it sits in.
  - `cuc` holds cục, bản mệnh and the Mệnh–Cục relation as `CALCULATED` facts. No released unit exists for them.
  - Chủ Mệnh and Chủ Thân are included as facts.
  - Every empty slot carries `gapTextVi`. `interpretation` is `null`.
- **`phucTaiQuanLinkage`** (increment 2): one slot for each of Mệnh, Phúc Đức, Tài Bạch and Quan Lộc, with its released evidence ids or `gapTextVi`. Its `geometry` holds `taiQuanInMenhTamHop`, `phucDucOpposite` and `phucDucTamHop`, with `relation: 'GEOMETRY_ONLY'`. `causalRelation` is `NOT_ASSERTED`. The older `phucTaiQuan` object is kept unchanged for the preview inspector.
- **`formationLinkage`** (increment 2): every registered formationsV3 V1 definition evaluated on the engine-cast chart (`scope: 'REGISTERED_V1_DEFINITIONS_NATAL'`). Each item is `{definitionId, formationId, name, usage, status, anchors, matchedAnchors, reasonCodes, structureOnly:true, interpretationAllowed:false, interpretation:null}`.
  - A failure of the evaluator or its sources gives `status: 'NOT_EVALUABLE'` with a reason code, never a negative.
  - Per-palace links appear in each dossier's `formationLinks`. A palace is linked to a definition whose status is APPLIES, APPLIES_UNDER_CONVENTION, UNRESOLVED or CONTESTED and whose anchors include that palace.
  - The legacy catalog match in `structure.formations` is unchanged.
- **`evidenceIndex`** (increment 2): chart-wide deduplication.
  - There is one entry per released unit: `{evidenceId, unitId, contentDigest, homeFunctionId, citedBy[], fullCitationCount:1}`.
  - The unit is cited in full only in its home palace's `evidence`.
  - Every other mention is a `citedBy` cross-reference, with `via` set to one of these: `TAM_PHUONG_TU_CHINH`, `PAIR_PEER`, `SECTION:menhThanCuc`, `SECTION:phucTaiQuan` or `SECOND_SELECTION`. `SECOND_SELECTION` means another star × palace selection surfaced the same unit; such an entry also has `starId`.
- **`countervailingGroups`** (increment 2): every palace countervailing group, collected chart-wide.
- **`sectionLabelsVi`:** fixed Vietnamese headings for the chart-level sections.
- **`gaps`, `unresolvedDisclosed`, `periodDependent`:** the chart-wide lists.
- **`domain`:** the active decision keys (`null` when no capability is loaded), the D-4 status (`ACTIVE`, `NOT_ADOPTED` or `UNKNOWN_NO_CAPABILITY`) and the scoped brightness status: `menh` (D-1), `menhDayNight` (DN-COMBINED), `palaces` (P2-BR, excludes Mệnh), `palaceDayNight` (P2-BR-DN, Nô Bộc and Tài Bạch), `displayLabels` (D-6, display only), each `ACTIVE`, `INACTIVE` or `UNKNOWN_NO_CAPABILITY`.
- **`method`** is `NONE` and **`interpretation`** is `null`.

**Determinism:** the same chart and runtime give the same `synthesisDigest`, which is a sha256 of the canonical body. No birth input or name is retained. The output is private: the chart-derived content must not become a public identifier.

### 4.1 Vietnamese labels

The labels are fixed headings defined in `backend/src/interpretation/releasedSynthesisSections.js`. Each names a structural role; none is a conclusion, ranking or weight. They contain no Han characters and no status about review or source rights.

| Key | Label |
| --- | --- |
| `majorStarHosted` | Luận giải theo chính tinh tọa thủ |
| `supporting` | Luận giải theo phụ tinh tọa thủ |
| `countervailing` | Các luận giải có chiều hướng trái ngược (giữ nguyên cả hai phía) |
| `conditional` | Luận giải áp dụng theo quyết định quy ước đã thông qua |
| `unresolved` | Mục chưa xác định được trên lá số này |
| `periodDependent` | Luận giải phụ thuộc vận hạn |
| source polarity | Sách ghi theo chiều thuận lợi / bất lợi / có cả hai chiều / không nêu chiều thuận hay bất lợi |

The section labels are in `SECTION_LABELS_VI`: Mệnh, Thân và Cục; Liên hệ Phúc Đức, Tài Bạch và Quan Lộc; Cách cục (chỉ ghi nhận cấu trúc, chưa có luận giải); Tham chiếu chéo giữa các cung; and others.

## 5. Public vs private

| Item | Exposure |
| --- | --- |
| Released V3 readings, per chính tinh × palace | Already public through `/api/released-interpretations/v3/chart`. This change does not alter it. |
| This synthesis DTO | **Private.** No route imports it, and `app.js` is unchanged. |
| `interpretIdentified`, `authorizedSelections`, `activeDecisionIds` | Server-internal runtime methods. Public routes call only `interpret` and `releasedCount`. |

No existing public path authorizes a synthesis section: `v3ChartReadings.js` fixes `synthesis` to `withheld`.

**Not wired into the local preview worker.** Measured on one workstation:

- cold load of the default V3 runtime: about 17 s;
- first executor build: about 7 s;
- full synthesis: about 24 s cold.

The worker allows 30 s for startup and 5 s per evaluation, so routing this kind there would need a warmed runtime and a decision on the budget.

### Integration steps (for the product-integration agent)

1. Add a `selection.kind === 'released-synthesis'` branch in `interpretationV3/preview/worker.js`. Warm `defaultV3Release`, including its executor, during worker startup, and revisit the 30 s startup timer.
2. Keep it inside the loopback, bearer, size and time checks. Do not mount it on `app.js`.
3. A public synthesis section needs a versioned public contract, the D-4 adoption, an entailment successor contract and per-claim digest-bound review (D4-R7). That is outside this change.

## 6. Gaps

- No released Thân, Mệnh–Cục, Chủ Mệnh or Chủ Thân unit exists. These stay calculated facts with `NO_RELEASED_UNIT`.
- No released formation (P3) or temporal unit exists. Formations are structure only, and `periodDependent` is always empty.
- General main-star knowledge is not referenced (1/14 released). Only general supporting-star knowledge is referenced.
- Brightness has no interpretive effect outside the scoped authority that applies to the palace and star; even when active, it acts only on authorized unit leaves.
- Membership in a resolver (giải) set is undefined. Sát presence covers only P2-SISHA in the palace itself.
- Tam phương references are geometry, never asserted causation.

## 7. Checks

- `node --check` passed on the changed modules.
- After the review fixes, a smoke run with an injected runtime checked the `WITHHELD` fields, the `majorStarHosted` group and the `UNKNOWN_NO_CAPABILITY` status. Earlier, a manual smoke run on two real server-cast charts returned 12 dossiers. Repeated runs gave the same digest. The served units included a Giải Thần × Điền Trạch supporting unit and the Quan Lộc Liêm Trinh/Thất Sát pair, with `peerServed: true`. DTO size was about 56 KB.
- **Increment 2:** a smoke run on three real server-cast charts with the default runtimes returned 12 dossiers each.
  - The formationsV3 linkage evaluated all 7 registered definitions. One chart linked FD-P58 (UNRESOLVED) to Mệnh.
  - The evidence index recorded tam phương, pair-peer and section cross-references for each served unit.
  - The DTO was about 66–71 KB.
  - The cold build took about 45 s; later charts took about 1–2.5 s.
  - None of these charts had opposite-polarity units in one palace, so the countervailing wiring was checked only by the unit test.
- The focused tests `backend/test/releasedSynthesis.test.mjs` and `backend/test/releasedSynthesisSections.test.mjs` are registered in `runTests.mjs` `unitTests`. Both are **NOT_RUN** (owner-directed development mode).
