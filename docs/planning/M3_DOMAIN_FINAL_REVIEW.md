# M3 domain final review (Workstream A)

| Field | Value |
| --- | --- |
| **Status** | **AI_DECISION_PENDING_OWNER_ADOPTION.** This file makes the technical and domain choice it was delegated to make. It is **not** an owner adoption, approval, review or authorization. It names no owner, reviewer or signatory, and nothing in it activates. |
| Prepared by | Lead A, Principal Tử Vi Domain Architect (Claude Opus 5.5, model id `claude-opus-5-5`), from a task delegated by the orchestrator. The delegation is not an owner decision. |
| Independent review | A separate Claude Opus subagent (model `opus`), in a fresh context, given the source files and this decision set but not the reasoning behind it. See [§9](#9-independent-adversarial-review). |
| Baseline | `main` at `e30e0987` |
| Reviews | PR #313: [MDC-D8/1](M3_DECISION_CONTRACT_D8.md), [MDC-D1-D6/1](M3_DECISION_CONTRACT_D1_D6.md), [MDC-D3/1](M3_DECISION_CONTRACT_D3.md), [MDC-D8A/1](M3_DECISION_CONTRACT_D8A.md), [index](M3_DECISION_CONTRACTS_INDEX.md). Those files are not edited here. |
| Machine-readable spec | [m3-domain-decisions.v1.json](m3-domain-decisions.v1.json) (`M3-DFR/1`): verdicts, versioned predicates, unit ids, regression cases, activation gates |
| Owner adoption proposals | [adoption/](adoption/): [M3-D8](adoption/M3-D8.adoption.proposed.json), [M3-D1-D6](adoption/M3-D1-D6.adoption.proposed.json), [M3-D3](adoption/M3-D3.adoption.proposed.json), [M3-D8A](adoption/M3-D8A.adoption.proposed.json). Explanations only, never edited into an adoption. The owner writes a separate `<name>.adoption.json` record in the exact `ownerSection.recordTemplate` shape (the spec's `adoptionRecordContract`). It activates only from the trusted base, with OA-1 (see [runtime](../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md)). |
| Policy | [Interpretation and editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md); [domain contract](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) §5, §7 |

## 1. Verdicts

Every #313 recommendation was challenged against the frozen packets, the registry, the profiles and the J2 text. All four are accepted **with amendments**. Each amendment either fixes an internal inconsistency in #313 or keeps an uncertainty that #313's count did not see. None of them adds coverage.

| Decision | Verdict | Selected result | Source evidence (re-checked here) | Adoption status | Engineering-ready | Owner-gated |
| --- | --- | --- | --- | --- | --- | --- |
| **D-8** | ACCEPT_WITH_AMENDMENTS (`M3-DFR-D8/1`) | D8-REG over **11** registry entries. **PVE is withheld.** D8-L-AGREE/2 covers packet-local rulings, unregistered alternatives recorded under registry ids, and RU.READING_OPEN alternatives. OQ-3, OQ-4, F1, F4, W1A-YEAR-PILLAR, M3W2B-STEM-BRANCH-LIST and OQ-5 are withheld. | `conventions.json` (SHA-256 `87c7cae6…`, pinned in the Wave 1/2 registry pins); all 313 units' `conventions`, `nodes`, `alternatives` and `notComputable` | Not adopted | D8REG-DECIDE/1 with flags derived from data; D8-L-AGREE/2; CONVENTION-NOT-ADOPTED/1; the row-2 rule; fixtures | D8-REG statement (11 ids plus the registry hash); a separate D8-L-AGREE/2 statement; the integrity blocker cleared first |
| **D-1/D-6** | ACCEPT_WITH_AMENDMENTS (`M3-DFR-D1D6/1`) | Source-bound to `w2-iztro-juan2` v1. A1′ covers **three** J2 cross-line contests (天梁 申; 太陰 酉戌亥; 貪狼 辰戌丑未), using leaf agreement. A2 with COMBINED as defined. DN boundary fixed to 子/午. D6-B display. Attribution rule. | Profile content hash `f5bfb1c5…99555` (`unapproved`, 0 reviewers); J2 scan of J2:126–386; W2C `packetDisputes` | Not adopted | BR-BIND/1, BR-CONTEST/1, DN-AGREE/1, DN-GRADE-COMBINED/1 (pure, unwired), attribution fields, D6-B behind a flag | OD-D1-D6 §6 adoption; a profile approval with ≥2 reviewers (R6) and INF-W2-FOLD-01; AM-DAY-NIGHT; the visible D-6 change |
| **D-3** | ACCEPT_WITH_AMENDMENTS (`M3-DFR-D3/1`) | L-10 over the 5 registered profiles (4 distinct contents). The **lexical/temporal guard is kept** (化吉 and 化…祿 lists). The 化X lexical reading (MARKER_IN_HOST/HOST_CARRIER) stays withheld. HUA_AUSPICIOUS_ONLY and HOST_KY_NOT_COUNTED join the agreement product. RUNTIME_ENGINE stays the chart-casting default. | `tuHoaCarrier` over all 40 cells: 36 agree; 4 disputed (庚 Khoa, 庚 Kỵ, 辛 Quyền, 壬 Khoa); `verifyRuntimeEngineProfile` ok | Not adopted | TUHOA-L10/1, TUHOA-GUARD/1, profile-set hash, the joint product | OD-D3 §6 second question ticked by the owner |
| **D-8a** | ACCEPT_WITH_AMENDMENTS (`M3-DFR-D8A/1`) | D8a-0 with solo agreement. The DIRECTIONAL waiver is machine-checkable. `host_stars exact` must fail closed on an incomplete inventory. | All 46 encodings are `or(host_stars exact [host], unresolved)`, with DIRECTIONAL `NOT_COMPUTABLE_YET`; standard placement shows a solo seat for each of the 9 hosts | Not adopted | SCOPE1-SOLO-AGREE/1; HOST-STARS-EXACT/2, which is needed whether or not D-8a is adopted | The D8a-0 statement with solo agreement |

## 2. Recount (tag level, not chart-positive)

**Method.** A Node script read the six frozen packet files (hashes in the spec `pins.packets`) and reimplemented the package §2 blocker-group rule. A unit counts as unlocked when every one of its blocker groups is in {D1, D3, D8REG, D8A}. Rule A2 removes Thái Dương units that carry a D1 group. The script is in [§10](#10-method-and-reproduction).

**Reproduced.** 313 units, 313 distinct ids, 22 READY, 291 blocked, 0 unclassified. The #313 figure, **71**, reproduces exactly. So do 19 (D-1 with A2), 2 (D-3), 14 (D8-REG), 15 (D-8a), 35 and 44.

**What the tag rule cannot see.** A unit's own record can carry an uncertainty that is not written as a blocker string. Three kinds were found inside the 71:

| Kind | Effect here | Units |
| --- | --- | --- |
| An alternative recorded under one of the 11 D8-REG ids that the registry does not list (D8-AM2) | Agreement-gated | liem_trinh:11a (DSP-12/ALL_MEMBERS, PAIR_THEN_KY) |
| A recorded RU.READING_OPEN alternative other than 化X (D8-AM3) | Agreement-gated | liem_trinh:11a (HOST_KY_NOT_COUNTED); thai_duong:20a (HUA_AUSPICIOUS_ONLY) |
| The 化吉 / 化…祿 guard (D3-AM2) | Withheld | pha_quan:21b (化祿科權); liem_trinh:14c (逢化祿); thai_am:05e (化科權祿); thai_am:03b (化吉科權祿) |
| The 化X lexical reading, MARKER_IN_HOST/HOST_CARRIER (D3-AM3) | Withheld | tham_lang:03 (and thai_am:03b, thai_am:05e, already withheld above) |
| PVE (D8-AM1) | Withheld | liem_trinh:06 |
| A chosen form with an unresolved formation arm (it can never be positive) | Withheld | cu_mon:03 (it also has the unregistered DSP-59/LIKED_NOT_A_CONDITION) |

**Result under this review.**

| Figure | #313 | This review |
| --- | ---: | ---: |
| D-1 (A2) + D-3 + D8-REG + D-8a, tag-level | 71 | **62 strict** + 2 agreement-gated + 7 withheld |
| … of the 62, solo-host charts only (D-8a) | — | 27 |
| … of the 62, with a Rule E `contradicts`/LIVE_PEER relation (CONTESTED whenever the peer is live) | — | 14 |
| D-1 (A2) alone | 19 | 19 |
| D-3 alone | 2 | **0** strict (thai_duong:20a gated; pha_quan:21b withheld) |
| D8-REG alone | 14 | **12** (cu_mon:03 and liem_trinh:06 withheld) |
| D-8a alone | 15 | 15 (solo-host charts only) |
| D-1 (A2) + D8-REG | 35 | 33 |
| D-1 (A2) + D-3 + D8-REG | 44 | 35 |

**Definitions.**
- **Strict:** the decision set lifts every tag, and the unit's own record carries no further recorded uncertainty of the kinds above. Rule E peers are an exception: the 14 units with live-peer relations are pha_quan 19, 21a, 24a; vu_khuc 03b, 07a, 17; cu_mon 10, 12; thien_co 03c; liem_trinh 02; that_sat 02, 03a; thai_am 08, 13a. Under domain contract §7.1 row 6, each of these returns CONTESTED whenever its peer is live.
- **Agreement-gated:** the unit is determinate only on charts where all of its recorded alternatives agree. The per-chart count needs the evaluator and is not quoted.
- **Withheld:** no positive result on any chart under this decision set.

All counts are **tag-level**, not chart-positive. 閑, no-referent 陷, UNKNOWN or folded cells, contested cells, profile-dependent Hóa and co-hosted SCOPE-1 seats still give `UNRESOLVED` or `CONTESTED` on some charts.

The "alone" figures assume that any D8-REG-id node inside those units can be evaluated. They therefore also depend on D8-REG: pha_quan:08, pha_quan:24b and vu_khuc:03b, for example, are counted in "D-1 alone" but contain such nodes.

**The 62 strict units:**
- 35 on any chart: pha_quan 08, 19, 24b; vu_khuc 03b, 06a, 07a; cu_mon 10, 12, 16, 20, 22; thien_tuong 03, 15a, 15b, 17; thien_co 03a, 03c, 10; thien_luong 04; liem_trinh 04, 07, 11b, 13, 21; that_sat 04, 08b, 09b, 17a, 20; thai_am 06b, 08, 13a; tham_lang 05b, 10, 17.
- 27 on solo-host charts only: pha_quan 02, 03, 21a, 24a; vu_khuc 02, 17; cu_mon 02a, 02b, 08a, 08b, 08d; thien_tuong 02, 05a; thien_co 02a, 05; thien_luong 02, 07a; liem_trinh 02, 03a; that_sat 02, 03a, 19; thai_am 02; tham_lang 02a, 02b, 04a, 05a.

Full ids are in the spec (`recount.underThisReview`). No unit was added to any count.

## 3. D-8: registry and packet conventions

### 3.1 Challenges and outcomes

| Challenge | Evidence | Outcome |
| --- | --- | --- |
| Are exactly 12 registry entries used, and is the per-entry table right? | Union of `conventions[].id` and `nodes[].conventions`: 156 units use one of the 12, 158 use one of the 13 counting FDEF. The `notComputable` flags recount as EX-1/PAIR_LEVEL 23, EX-1/ENTRY_LEVEL 23, DSP-11/RULED_ZONE 6, DSP-65/DISJUNCTIVE 3, DSP-12/PAIR_CONJUNCTIVE 2. | Confirmed. |
| **PVE** | The registry records no alternative for PVE. It calls PVE "a meta-rule … not itself a node alternative" and says, under `codex`, "Not attached to nodes". liem_trinh:06 attaches it to node `$.items[1]`. Under domain contract §7.2 the only fallback is NEUTRALIZE, and NEUTRALIZE would measure only whether the node matters at all, not PVE's narrower-reading effect. | **Withheld (D8-AM1).** A node with PVE evaluates `UNRESOLVED` (CONVENTION_NOT_ADOPTED:PVE). liem_trinh:06 stays `DOES_NOT_APPLY` where Liêm Trinh is absent and `UNRESOLVED` where it is present. #313's "adopt with an owner note" would have adopted an effect that cannot be audited, to gain one tag-level unit. A recorded alternative was also considered and rejected: treat the tag as a packet defect and evaluate the unit by DSP-12. That waits for a governed packet errata. |
| Does adopting a registry id also adopt everything a unit records under that id? | 34 units record alternatives under D8-REG ids that `conventions.json` does not list. By alternative: EX-2/ANY_SINGLE, 21 units; DSP-64/ZONE_TAM_PHUONG, 6; EX-4/WHICH_ENTRY_*, 6 (the OQ-4 alternatives); DSP-12/ANY_MEMBER, ALL_MEMBERS and PAIR_THEN_KY, 3; DSP-59/LIKED_NOT_A_CONDITION, 1. DSP-12 registers only PAIR_CONJUNCTIVE, and only for 左右 and 空劫; liem_trinh:06 applies it to 火鈴, and liem_trinh:11a to 昌曲. | **Amended (D8-AM2).** A D8-REG id decides only through registered content. An unregistered alternative is packet-local and goes into D8-L-AGREE/2. The listed instantiations stay registry alternatives: DSP-11/RULED_ZONE_COUNTS\|EXCLUDES; the generated NEUTRALIZE forms of EX-4 and EX-1; and DSP-65/LOC_AS_LOC_TON, which is part of DSP-65's chosen form and is used for a decisiveness check only. **The scope is the 11 ids only.** SCH.BRIGHTNESS and SCH.TU_HOA projections (SEAT_LABEL_OWN_TABLE, SOURCE_BOUND_W2, B10D18_QA_LAYER, …) are never inputs (OD-D1-D6 R17). |
| RU.READING_OPEN alternatives with no OPEN tag | 18 units record one, in `alternatives[]`; the GAP units also record them in `readingAlternatives[]`. The W2C handoff says the other 化X reading "is always an RU.READING_OPEN alternative, so it can be decisive". | **Amended (D8-AM3).** These are agreement inputs, except MARKER_IN_HOST and HOST_CARRIER, which stay withheld (D3-AM3). No adoption covers RU.* placeholders. |
| Exclusion scope: "all 99 UNRESOLVED because LITERAL_EX4 is not computable" | 96 of 99 list LITERAL_EX4 or LITERAL_BLOCK as not computable. thien_co:04, thien_co:17 and thien_luong:17b carry the EX-DOMAIN tag through a LIVE_PEER relation instead; their alternative is ENTAILED_AS_ARM (side `relation`, rewrite RELATION_DROP), which is UNCOMPUTABLE in the evaluator. | The conclusion stands; the reason is corrected (D8-AM4). An uncomputable alternative on the exclusion or relation side cannot change decision-table row 2, so a condition-side NO_MATCH stays `DOES_NOT_APPLY` (D8-AM5). Read literally, "UNRESOLVED on every chart" would also have blocked negatives. |
| Is the thien_tuong:03 asymmetry discarding uncertainty? | DSP-12/PAIR_CONJUNCTIVE is a registered alternative. It is undefined inside a DSP-59 quorum, and the unit has no DSP-12 node. | Kept. The owner adopts the named DSP-59 chosen form, and the uncomputable alternative is disclosed by an unconditional flag. Withholding it would make adoption meaningless. Rejecting the asymmetry is listed as a rejected alternative. |
| D8-L-AGREE completeness | Alternatives are AI-enumerated. | Residual risk, as #313 states. Alternative sets are frozen with the packet, and adding one re-pins the unit. |

### 3.2 Runtime (spec `contracts[0].runtime`)

- **D8REG-DECIDE/1.** Applies to the 11 adopted ids at registry SHA-256 `87c7cae6…`. The chosen form decides. Registry alternatives are reported for decisiveness. A positive result with a decisive adopted id is `APPLIES_UNDER_CONVENTION`, never `APPLIES`. The `ALTERNATIVE_NOT_COMPUTABLE:<id>/<alt>` flags are derived from each unit's `notComputable` list, not from an id list.
- **D8-L-AGREE/2.** Takes the Cartesian product over the packet-local, unregistered and RU.READING_OPEN alternatives. The D8-REG forms stay fixed. The product is capped at 64. An uncomputable element gives `UNRESOLVED`, except in the row-2 case. A disagreeing element gives `CONVENTION_ALTERNATIVES_DISAGREE`. A one-at-a-time shortcut needs a recorded proof that the paths are disjoint and that each subtree is invariant.
- **CONVENTION-NOT-ADOPTED/1.** A node carrying PVE, CO-1, R-GRADE, FDEF, DSP-60, TREE-LIMIT, a deferred id or an unregistered id evaluates `UNRESOLVED`.

### 3.3 Rejected

| Option | Reason |
| --- | --- |
| MDC-D8/1 as proposed (12 entries with PVE) | PVE has no alternative and is attached to a node contrary to the registry's own text. |
| D8-A-extended | It puts AI arm-selection on 99 units behind a convention label. |
| Agreement over registry alternatives too | It turns adoption into non-adoption, and the 4 READY units lose their basis. |
| D8-C | It withholds all 199 units for good. |

## 4. D-1/D-6: brightness

### 4.1 Challenges and outcomes

| Challenge | Evidence | Outcome |
| --- | --- | --- |
| Profile authority | Content hash `f5bfb1c5202d5c0e…99555` matches. `approval.status` is `unapproved`, reviewers `[]`. The label reads "AI-read … not human-verified". | Binding accepted. **Activation** needs an R6 approval record (D1-AM4). This decision does not presume that an AI reviewer counts toward R6; the owner must say so explicitly. |
| "Only one verse-against-table conflict is known" (MDC-D1-D6 §9.4) | A regex scan of the 14 major-star Mệnh sections (J2:126–386) for `<branches>(宮\|垣)?(為)?<grade>` against the profile finds exactly two real conflicts. The first is 天梁 申: J2:338 申宮陷地 against J2:341 子午寅申為入廟. The second is **太陰 酉戌亥**: J2:258 酉戌亥宮入廟 against J2:260 酉戌亥垣為得地. The second is already recorded in the W2C packet as `M3W2C-TA-SEAT-LABEL`. The scan's other hits were not conflicts: J2:297 (巳亥旺宮, which matches the profile) and lines J2:389–391, which belong to the 文昌 section. The independent review found a third conflict that a branch-list regex cannot see: **J2:282 四墓貪狼廟旺宮** (四墓 = 辰戌丑未; the table has 入廟 at all four). This review reads 廟旺 as the set {廟, 旺}, the same reading COMBINED uses, so the cell is contested. | **Amended (A1′).** All three are contested cells: 天梁 申; 太陰 酉戌亥; 貪狼 辰戌丑未. At chart level tham_lang:02a and 04a (入廟 leaves) become `CONTESTED` at those seats. |
| A1 semantics (a 申 leaf "never MATCH or NO_MATCH") | A leaf whose status is the same under every candidate grade loses nothing by being determinate. Examples: a 旺 leaf at 天梁 申 is NO_MATCH under both 陷地 and 入廟; a 陷 leaf at 太陰 酉 is NO_MATCH under both 入廟 and 得地. | **Amended.** Leaf agreement over the candidate grades, using the same R12/R13/fold rules; otherwise `CONTESTED`. This is the same pattern as COMBINED and D8-L-AGREE. It **explicitly amends** OD-D1-D6 §4 item 4 ("a CONTESTED cell gives a CONTESTED leaf") and MDC-D1-D6 §8 test 3; the adoption statement says so. |
| COMBINED | §1.1 is exact. A looser variant, CONSISTENT_SEAT, would use g(s) whenever g(s) ∈ B. That would read the compound 廟旺 at J2:164 as "whatever the seat says" without a reader. | Accepted as written (strict). CONSISTENT_SEAT is rejected. |
| The DN boundary that COMBINED inherits | DN-A…DN-D agree on day {辰, 巳, 午, 未} and night {戌, 亥, 子, 丑}. DN-E (sunrise to sunset) needs the birthplace, which B3 does not hold as chart data. | **Decided (D1-AM2).** DN-AGREE/1: 子 is night, 午 is day, every other hour is `UNRESOLVED` (DN_BOUNDARY_OPEN). COMBINED can then be determinate only at hour 午 with a Mệnh seat in Dần–Ngọ, or at hour 子 with a seat in Tý, Sửu, Tuất or Hợi, and in each case only when the leaf agrees. A residual is disclosed: near the June solstice, sunset falls after 00:00 at about 63°–66.5° latitude, and DST or time-zone offsets move clock time away from solar time. Owner-gated through AM-DAY-NIGHT. |
| The non-J2 variants B10D18 (Ming Q&A: 太陰 未 陷地; 酉戌亥子丑 得垣) and B4D08 (the Ming 天機 chart) | Both are untranscribed and marked HUMAN_REVIEW_NEEDED (SA-09, SA-08). They **would** change results. With B10D18, a 陷 leaf at 太陰 未 becomes MATCH, against NO_MATCH on J2's 利益 (thai_am:06b, 03b). B4D08 is recorded on thien_co:02a, 05 and 10. | Not grade inputs (D1-AM3); importing them would be a crosswalk. Where a variant would give a different leaf status, the reading must carry a `disputes[]` entry naming it, and must never be presented as uncontested. Both are disclosed in the adoption text. |
| Displayed against evaluated grade | The chart shows T1 (`starStatus.json`, committed blob SHA-256 `2e354de3…`); clause evaluation uses J2. The two differ on at least one branch in 37 of 50 Wave 1 units (OD-D1-D6 R2). | BR-ATTRIBUTION/1: a reading carries `evaluatedGrade{source: J2, profileId, version, contentSha256, branch, grade \| candidates}` and never the displayed grade. Where the J2 grade differs from the T1 grade, the user-facing text states the J2 grade and its source. D6-B shows "theo Tân Biên" and "chưa có nguồn". |
| Effect on the count | The Thái Âm units affected by J2:258/260 (thai_am:10a, 11b) are not tag-lifted. The J2:282 cells affect tham_lang:02a and 04a at chart level only. | 19 stays 19. |

### 4.2 Rejected

A1 as written, because it misses a conflict and blocks leaves on which the candidate grades agree. CONSISTENT_SEAT. Leaf agreement without grade agreement. One universal table. SEAT_TABLE_GOVERNS, BIRTH_TIME_GOVERNS and SEAT_HALF. DN-A…DN-D agreement without DN-E.

## 5. D-3: Tứ Hóa

| Challenge | Evidence | Outcome |
| --- | --- | --- |
| All five profiles complete and the disputed cells | Computed here with `tuHoaCarrier` from `profiles.v1.json` (committed blob SHA-256 `b6688669…`), not cited. 36 cells agree across all five. The 4 disputed cells: 庚 Khoa (Ming: Thiên Đồng; the others: Thái Âm); 庚 Kỵ (Ming: Thiên Tướng; the others: Thiên Đồng); 辛 Quyền (T1: Thiên Lương; the others: Thái Dương); 壬 Khoa (Ming and Qing: Thiên Phủ; the others: Tả Phù). | Confirmed. |
| Duplicate witness | RUNTIME_ENGINE and iztro share content hash `0ee546cd…`. | D3-AM1: the result reports the profile set with its hash, as 4 distinct contents. Agreement is unanimity, never a vote. |
| Preservation of the natal default | `DEFAULT_CHART_CASTING_PROFILE_ID` is `RUNTIME_ENGINE`; `verifyRuntimeEngineProfile()` returns ok with 0 mismatches. | Kept as invariants: chart output byte-identical, `chartRef.tuHoaTable` unchanged. |
| **The #313 inconsistency** | MDC-D3 §4 says that L-10 does not lift `TU_HOA_BINDING_UNRESOLVED` for the 化X lexical reading or for natal-against-temporal 化祿, so such units "stay UNRESOLVED for that reason". The D3 spec §5.4 says the same for 化吉. Yet MDC-D3 §5 counts pha_quan:21b (化祿科權喜異常) as a D-3-alone unlock, and the 71 includes pha_quan:21b, liem_trinh:14c (逢化祿) and thai_am:03b (化吉科權祿). | **Amended (D3-AM2).** The guard stays, and it is defined on data: the clause matches `化吉\|化[^，。]{0,3}祿` and the tree has a Hóa leaf. That covers 化科權祿, which the independent review found the first draft's literal regex missed. The 8 guarded units are pha_quan:21b, cu_mon:18, liem_trinh:12, liem_trinh:14c, thai_duong:21b, thai_am:03b, thai_am:05e and tham_lang:15b. The smallest subtree that holds the phrase's Hóa leaves is `UNRESOLVED`, and a sibling Hóa leaf inside it cannot rescue it. D-3 alone now unlocks 0 strict units. |
| 化X reading alternatives | MDC-D3 §4 keeps MARKER_IN_HOST and HOST_CARRIER (AM-TRANSFORM, PROPOSED_NOT_ADOPTED) `UNRESOLVED`. HUA_AUSPICIOUS_ONLY and HOST_KY_NOT_COUNTED are other recorded alternatives. | D3-AM3: the 14 MARKER_IN_HOST/HOST_CARRIER units stay withheld (TU_HOA_LEXICAL_HUA_X_OPEN). The other two alternatives are evaluated as profiles × D8-L-AGREE/2. That second part can make results determinate, so it is a separate tick for the owner. |
| Source disagreement kept visible | 庚 (L-07, L-15), 辛 (L-09, L-16), 壬 (L-08). | Unchanged. The user text names the witnesses. |

**Rejected:** one named profile; the 全書-family set (it is more determinate, but rests on one AI read and a single text family; kept on record); dropping the Ming read; lifting the lexical guard together with L-10.

## 6. D-8a: SCOPE-1

| Challenge | Evidence | Outcome |
| --- | --- | --- |
| Solo-host agreement | All 46 units encode `or(host_stars exact [host], unresolved)` on the condition side. On a solo chart REPLACE keeps the opening, ADD keeps it, and DIRECTIONAL has no co-host clause to oppose it. | Accepted. |
| Solo seats exist | From the standard placement of the 14 stars, each of the 9 hosts of the 15 D-8a-only units has a solo Mệnh seat. Vũ Khúc's are Thìn and Tuất; Liêm Trinh's are Dần and Thân; each of the other seven has six. | Confirmed, from placement geometry, not from engine casting. The packets' solo positive witnesses are engine-cast. |
| Co-host ambiguity | J2:577, 590, 665 and the 獨守 lines are all outside the Mệnh section. | Co-hosted charts are `UNRESOLVED`, whether the co-host is listed or unlisted. No reading is chosen. |
| The uncomputable DIRECTIONAL reading | It is vacuous only on solo charts. | **Amended (D8A-AM1).** The waiver applies only for SCOPE-1, the exact node shape, and `host_stars exact` MATCH on a complete inventory. "No other waiver" covers D8-L-AGREE/2 inputs only. Registry alternatives of adopted ids only raise flags, as with thien_tuong:03. |
| Clause scope / predicate code | `condition.js` `hostStars()` builds the main-star set from the one target palace and checks nothing about completeness. A partial chart could therefore give a false solo MATCH. `adaptChartFacts` rejects duplicate stars but not missing ones, and the facts snapshot carries no calendar certainty. | **Amended (D8A-AM2).** HOST-STARS-EXACT/2 returns `UNRESOLVED` unless all 14 main stars are placed exactly once and, where the chart carries one, the calendar certainty is COMPUTED. This is needed whether or not D-8a is adopted. |
| Rule E peers | liem_trinh:02 has `contradicts` peers (liem_trinh:24, 15b). | Its regression expects `APPLIES` only when no peer is live; otherwise `CONTESTED`. |

**Rejected:** REPLACE, DIRECTIONAL and ADD as readings; D8a-0 without solo agreement.

## 7. Findings against PR #313

| # | Severity | Finding | Fixed by |
| --- | --- | --- | --- |
| F1 | HIGH | MDC-D3 §4 keeps the lexical/temporal guard and the 化X reading `UNRESOLVED`, but MDC-D3 §5 and the joint 71 count units under them (pha_quan:21b, liem_trinh:14c, thai_am:03b, thai_am:05e, tham_lang:03). | D3-AM2, D3-AM3 |
| F2 | HIGH | Adopting a registry id would also have let the chosen form decide over alternatives that the registry never recorded (34 units). In the 71 these are cu_mon:03 and liem_trinh:11a, and liem_trinh:06 also has PVE. | D8-AM2 |
| F3 | MEDIUM | PVE would be adopted although its registry text says it is not attached to nodes and it has no alternative. | D8-AM1 |
| F4 | MEDIUM | "Only one conflict is known" was wrong. A second J2 cross-line grade conflict, 太陰 酉戌亥 (J2:258 against J2:260), was already recorded in W2C. A third, 貪狼 辰戌丑未 (J2:282 against the table), is found by reading, not by the regex. | A1′ |
| F4b | MEDIUM | Units tagged as unlocked still have Rule E live peers (14 of the 62). | Live-peer caution |
| F4c | MEDIUM | Non-J2 variants (B10D18, B4D08) would change results, contrary to the "never decisive" label. | D1-AM3 disclosure |
| F5 | MEDIUM | RU.READING_OPEN alternatives on tag-lifted units were not treated as agreement inputs. | D8-AM3 |
| F6 | MEDIUM | `host_stars exact` has no inventory-completeness check, although MDC-D8A §4 relies on one. | D8A-AM2 |
| F7 | MEDIUM | COMBINED depends on a DN boundary that was left undefined. | D1-AM2 |
| F8 | LOW | Exclusion-domain reason: 3 of the 99 units are blocked by ENTAILED_AS_ARM, not LITERAL_EX4. | D8-AM4 |
| F9 | LOW | "UNRESOLVED on every chart" contradicts decision-table row 2 for condition-side NO_MATCH. | D8-AM5 |
| F10 | LOW | A1 marks leaves CONTESTED even where every candidate grade agrees. | A1′ |

## 8. Owner adoption: what the owner must authenticate

Each [adoption proposal](adoption/) lists the exact statements, the pinned files and hashes, and the questions only the owner can answer. Every owner field is absent: there is no signature, no `authorizedBy`, no approval and no date. An agent must not complete them.

The proposals are never edited into adoptions. An adoption is a separate record that identifies itself as the adoption. It counts only when it is authenticated under **OA-1**: every commit that carries it must be signed with an owner-held SSH or GPG key that GitHub verifies as `valid`. OA-1 is defined in [OD_M1_FINAL_DECISIONS](OD_M1_FINAL_DECISIONS.md), merged to `main` through PR #320. It is on `main` but not adopted.

| Record | The owner authenticates |
| --- | --- |
| [M3-D8](adoption/M3-D8.adoption.proposed.json) | The 11 ids and the registry SHA-256. That SCOPE-1, D-2 and OQ-4 are not decided. That PVE is not adopted. D8-L-AGREE/2 as a separate statement. Clearing of the integrity blocker. |
| [M3-D1-D6](adoption/M3-D1-D6.adoption.proposed.json) | The profile id, version and content hash. A1′ cells. A2/COMBINED. DN-AGREE/1, through AM-DAY-NIGHT. D6-B. The reviewer names for R6, and whether an AI reviewer counts. The B10D18 disclosure. |
| [M3-D3](adoption/M3-D3.adoption.proposed.json) | The 5 profile ids and their hashes. L-10 with D3-AM1…AM3. That the chart-casting table is unchanged. |
| [M3-D8A](adoption/M3-D8A.adoption.proposed.json) | D8a-0 with solo agreement and D8A-AM1. That no reading is chosen. |

Each record also pins the decision spec by its SHA-256 at the commit the owner reviews. Every file hash in the spec and the proposals is taken over the committed LF blob (`git show origin/main:<path> | sha256sum`), never over a CRLF working copy.

## 9. Independent adversarial review

**Reviewer.** A separate Claude Opus subagent (model `opus`), working read-only in a fresh context. It was given the source files and this decision set, not the reasoning behind it. It is not an owner and not a registered release reviewer.

**What it reproduced.** Every count and hash: 313 / 22 / 291 / 0; 71, 19, 2, 14, 15, 35, 44; and the first-draft strata, 62 / 5 / 4 with 27 solo-host-only. It also confirmed the PVE registry text, the 34 units with unregistered alternatives, 96 + 3 exclusion units, the flag families, the 36/4 Tứ Hóa cells, all 46 SCOPE-1 encodings, the solo seats and the `hostStars` defect. Its first-draft verdict was **UNKNOWN / INCOMPLETE** as an adoption candidate.

**Findings and their status:**

| Finding | Severity | Status |
| --- | --- | --- |
| R-H1: the guard regex missed 化科權祿 (thai_am:05e; tham_lang:15b) | HIGH | Applied. The guard is data-defined; thai_am:05e is withheld. |
| R-H2: "registry id" literally included the SCH.BRIGHTNESS projections | HIGH | Applied. The scope is the 11 ids, and the projections are never inputs. |
| R-H3: the D8A-AM1 "no waiver" text contradicted D8-REG's flag-only rule | HIGH | Applied. It is scoped to D8-L-AGREE/2 inputs. |
| R-M1: "strict" ignored Rule E peers | MEDIUM | Applied. Live-peer caution (14 units); the liem_trinh:02 regression is fixed. |
| R-M2: D3-AM3 loosened MDC-D3 §4 | MEDIUM | Applied. MARKER_IN_HOST/HOST_CARRIER stay withheld; tham_lang:03 is withheld. |
| R-M3: B10D18/B4D08 would decide in practice | MEDIUM | Applied. A `disputes[]` entry is required, and both are disclosed. |
| R-M4: J2:282 was missed | MEDIUM | Applied. Contested cells were added. |
| R-M5: leaf agreement amends OD §4.4 and the MDC test silently | MEDIUM | Applied. The amendment is named. |
| R-M6: the adopted set was undefined, and the "alone" counts depend on D8-REG | MEDIUM | Applied. |
| R-M7: the adoption files were missing | MEDIUM | Applied. The files are created. |
| R-M8: the guard's granularity was ambiguous | MEDIUM | Applied. The guard covers the smallest subtree that holds the phrase's Hóa leaves. |

The 11 LOW findings were all applied:
- the row-2 side test, now exclusion or relation side;
- the prefix-based flag rule;
- `readingAlternatives[]`;
- the DSP-65 LOC rule;
- the DN residual;
- the HOST-STARS calendar field;
- the EX-4 WHICH_ENTRY count, corrected to 6;
- cu_mon:03, reclassified as withheld;
- the PVE no-op alternative, now listed;
- the attribution user text;
- this section.

The strata changed from 62 / 5 / 4 to **62 / 2 / 7**. No HIGH or MEDIUM finding was left open.

**Re-review of `626422c4`.** A second fresh Opus review, run by the orchestrator, gave **PASS**. It reproduced 62 / 2 / 7 and found no adoption wording. It raised one MEDIUM and three LOW findings, all applied in the next commit:

| Finding | Severity | Fix |
| --- | --- | --- |
| Two pins were hashed from CRLF working copies, not from the committed blobs: `profiles.v1.json` and `starStatus.json` | MEDIUM | Re-pinned to the LF blob hashes `b6688669…` and `2e354de3…`. Every other pin was re-checked the same way and is unchanged. |
| `recount.method` did not state the full strict rule | LOW | It now states it in full. |
| The spec's and this section's wording on the LOW fixes did not match | LOW | Aligned. |
| Where the adoption is recorded, and OA-1 authentication | LOW | Adoption is a separate record that identifies itself, authenticated under OA-1 (§8). |

## 10. Method and reproduction

- **Inputs, read only:** the six packet files; `conventions.json`; `w2-iztro-juan2.v1.json`; `profiles.v1.json` through `tuHoaProfiles.js`; and `derived-juan2.txt`.
- **Not touched:** no frozen research, `scripts/research`, backend code or release artifact.
- **Scripts:** the counting, J2-scan, Tứ Hóa and placement scripts were run from the session scratchpad and not committed. The core rule:

```js
// group(s): package §2 first-match rule (MIG, DN, BR_READ, D1, D3, D8A, D8EX, D8REG, D8ATT, BODY, SOLO, SET, YB, REGION, OPEN)
// unlocked(u) = u.blocked && every group(u.blockers) ∈ {D1, D3, D8REG, D8A} && !(u.starId === 'thai_duong' && groups.has('D1'))
// withheld(u) = uses PVE || (D3 && /化吉|化[^，。]{0,3}祿/.test(clause)) || has RU MARKER_IN_HOST|HOST_CARRIER alternative || cu_mon:03 (chosen form never positive)
// gated(u)    = !withheld && (unregistered alternative under one of the 11 D8-REG ids, excluding listed instantiations || other RU.* alternative)
// strict      = unlocked && !gated && !withheld   (live-peer caution reported separately)
```

- **J2 scan regex,** per star section (header line = the bare star name): `([子丑寅卯辰巳午未申酉戌亥]{1,6})(?:宮|垣|上)?(?:為|爲|乃|是)?(入廟|廟旺|廟|旺地|旺|得地|不得地|利益|利|和平|平和|陷地|陷|閑)`. Grades were folded before comparison (入廟=廟, 旺地=旺, 陷地=陷, 利益=利, 和平=平和=平).
- **Solo seats:** Tử Vi at z; Thiên Cơ z−1, Thái Dương z−3, Vũ Khúc z−4, Thiên Đồng z−5, Liêm Trinh z−8; Thiên Phủ p = 4−z (Tý = 0); Thái Âm p+1, Tham Lang p+2, Cự Môn p+3, Thiên Tướng p+4, Thiên Lương p+5, Thất Sát p+6, Phá Quân p+10.

## 11. Not verified

- **Per-chart determinacy** under D8-L-AGREE/2, COMBINED or solo agreement. This needs the evaluator.
- **Whether J2 has conflicts the regex cannot see**, such as phrasing without a branch list. A human read of J2 is still required.
- **The source bytes behind the Tứ Hóa cells.** The profile contents were evaluated, not the source images.
- **Whether an AI reviewer may satisfy R6.** That is the owner's question.
- **The inherited frozen-manifest integrity blocker.** It is unchanged.
