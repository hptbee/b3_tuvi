# Tử Vi interpretation domain contract

**Date:** 2026-10-25. **Status:** PROPOSED. This is the domain specification for phase P1 of [TUVI_INTERPRETATION_ROADMAP_V3](../planning/TUVI_INTERPRETATION_ROADMAP_V3.md). It is binding on new interpretation work once merged. The JSON Schema, validators and migration are Codex's (see the [handoff](../engineering/INTERPRETATION_V3_CODEX_HANDOFF.md)).
**Owner:** Claude (domain), under [INTERPRETATION_EDITORIAL_POLICY](INTERPRETATION_EDITORIAL_POLICY.md) and [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`).
**Author.** AI domain work by Claude, model claude-opus-5-5. Not an expert review.

This contract defines **what an interpretation is** in B3, for every layer from a single star to the whole chart. It defines **no meaning**. Every meaning comes from a registered source through research. Where a source is silent, the contract requires `UNRESOLVED` or `NO_SOURCE`, never a fill-in.

## 1. Layers and scopes

| Layer | `scope` | Anchor | Exists today as |
| --- | --- | --- | --- |
| 1 Natal fact | `NATAL_FACT` | A computed chart property | `normalizeChart` output (no provenance per fact) |
| 2 Star identity | `STAR_IDENTITY` | `starId` only (no palace) | General star records (`scope: 'general'`) |
| 2 Star placement | `STAR_PLACEMENT` | `starId` + function palace (+ branch, co-hosts, …) | Contextual entries, for 3 stars only |
| 3 Interaction / formation | `STAR_INTERACTION`, `FORMATION` | Two or more stars and their relation | Formations: structural match only |
| 4 Palace synthesis | `PALACE_SYNTHESIS` | Function palace | Placeholder (`insufficient_evidence`) |
| 5 Chart synthesis | `CHART_SYNTHESIS` | Whole chart | Placeholder (`score: null`) |
| 6 Temporal | `TEMPORAL` | A period (Đại hạn, Tiểu hạn, lưu niên) + palace | Placement only, no interpretation |

Layers 1–3 hold **interpretation units** (IU), each bound to a source. Layers 4–6 hold **syntheses**, which aggregate units and may not introduce meaning a cited unit does not carry (§8).

## 2. The interpretation unit (IU)

Field names are normative; the exact JSON Schema is Codex's (handoff H-P1-1).

```text
InterpretationUnit {
  unitId                 stable id; the content digest is separate
  scope                  §1
  anchors                §3
  binding                §4  school + sources + edition + locators
  statement              §6  valence, domain, exact source wording class, editorial text refs
  condition, exclusion   §5  predicate trees, each leaf with its own evidence and origin
  applicability          §7  computed per chart; never stored in the unit itself
  relations              §6.3  supports | contradicts | qualifies | variant_of | supersedes
  disputes               §6.4
  status                 §10  four independent axes plus internal rights/authentication
  provenance             research packet + record id + digest
}
```

**Invariants (validator-enforced):**
1. **At least one primary locator.** A unit has at least one `binding.sources[]` with `role: primary` and a line locator with a verifiable `hash` and `hashMethod` (§14). Otherwise it is not a unit; it is a research note.
2. **Every node carries evidence and origin.** Each condition or exclusion **node** (leaf or operator, addressed by its path such as `$.items[1]`) has `evidence[]` (locators) and an `origin` (§5.2). A missing origin is a validation error, never a default.
3. **No evaluative numbers.** These are forbidden in a unit or synthesis: fields or values named or meaning `score`, `weight`, `points`, `rank`, `probability`, `confidence`, `strength`, a percentage or a ratio of cát to hung (§9). Identifiers and coordinates stay numeric where they are: line numbers, `branchId`, `palaceId`, ages, years.
4. **Statuses are never collapsed.** The four status axes (§10) are separate fields. No field means "approved" in general.
5. **No free-form applicability.** Applicability comes **only** from evaluating the trees on a chart. No prose is searched or parsed (OD-UX-01).

## 3. Anchors

### 3.1 Star and palace identity

```text
anchors {
  stars: [ { starId, role } ]            role ∈ host | co_host | meeting | opposite | flank | tu_hoa_source | named_in_condition
  palace: { functionPalaceId, branchId? } functionPalaceId ∈ menh … phu_mau (12)
  relation?: tam_hop | xung_chieu | giap | nhi_hop | tam_phuong_tu_chinh
  period?: { kind: dai_han | tieu_han | luu_nien, … }       layer 6 only
}
```

- **The function palace is the anchor; the branch is a condition.** A unit about "Tử Vi in Mệnh" anchors `functionPalaceId: menh`. A branch restriction (e.g. "at Ngọ") is a `branch` leaf in the condition, not part of the anchor.
- **The star instance is resolved by identity:** an engine `starId` whose catalog name agrees, or for a legacy star the exact main-star name rule. It is never resolved by matching text.

### 3.2 "Governs" is not "occupies"

| Relation | Meaning | Contract home | Example |
| --- | --- | --- | --- |
| **governs** (主) | A **star attribute**: the palace whose matters the star is said to rule | `STAR_IDENTITY` facts (`facts.governs`) | Tử Vi governs Quan Lộc |
| **occupies** (坐, 守) | A **chart fact**: the palace where the star is placed in this chart | `NATAL_FACT` / the `star_present` leaf | In Reference Chart 001, Tử Vi occupies Phu Thê |

- No predicate may read `governs` as a placement.
- A `STAR_PLACEMENT` unit is never selected because a star *governs* the palace.
- UI copy showing a governs-fact inside a placement view must say it is a general attribute.

## 4. School and source binding

```text
binding {
  school:   { schoolId, schoolStatus }      schoolStatus ∈ CALCULATING | RESEARCH_ONLY
  sources:  [ { sourceId, editionId, locator{file,startLine,endLine,lfSha256}, role, witnessFamily } ]
            role ∈ primary | restating | corroborating | counter | condition | exclusion | related | context | blocking  (§14)
  witnessIndependence: INDEPENDENT | SAME_FAMILY | DEPENDENT | UNKNOWN
}
```

- **Witness families must be named.** W2, QA_* and IZ* are one family (Qing iztro). Two locators from one family are `SAME_FAMILY`, never corroboration.
- **School-specific inputs are bound to the school that defines them:** brightness profile, Tứ Hóa table, Chủ Mệnh rule, VCD borrowing. A unit that depends on one names it in its leaf (§5.2). It does not inherit the engine default silently.

## 5. Conditions, exclusions and unresolved operands

### 5.1 Predicate set

These are the existing predicates (`conditional/contract.js`, `contextualLeaves.js`):

| Group | Predicates |
| --- | --- |
| Structural | `star_present`, `star_absent`, `same_palace`, `opposite`, `branch`, `tam_hop`, `tam_phuong_tu_chinh`, `nhi_hop`, `flank_split`, `host_stars` |
| Chart | `birth_stem`, `native_sex`, `tu_hoa`, `brightness` |
| Placeholder | `unresolved{operand}` |

New predicates are allowed only with a source-defined meaning and a counterexample fixture (§11). Candidates:
- `marker` (Tuần/Triệt): currently refused, SP-01;
- `solo_host`;
- `vo_chinh_dieu`;
- `meets_set{set, quorum, zone}`;
- `hoa_on{hoaKind, star}`;
- `period_palace`.

### 5.2 Node origin (new, mandatory, per node path)

Each node, addressed by path, records **who decided it**. Origin is per node because conventions sit on operator nodes too: the quorum OR, the zone operator, the exclusion union, the sex gate, an implied branch.

| `origin` | Meaning | Example |
| --- | --- | --- |
| `SOURCE_STATED` | The locator states the condition | "Thiên Đồng with Thiên Lương in Nô Bộc" (J2:717/724) |
| `SCHOOL_RULE` | A registered school table supplies the operand | The brightness profile; the Tứ Hóa table |
| `PROJECT_CONVENTION` | A B3 coding decision where the source is silent | The ML-1 meeting quorum (DSP-59, OPEN); a zone chosen for 會 |
| `EDITORIAL_SPLIT` | One source sentence split into several units | thien_phu-menh-12 vs v2-menh-01 (Reviewer D H1) |
| `RESEARCH_UNRESOLVED` | *(Amendment A1, R-P1-1.)* The node's operand or meaning is an open research question: an undefined star set (吉星, 會吉, 吉多), the identity of 二殺, 空亡 as a marker, an operand with no meaning (相生). It evaluates UNRESOLVED or is a placeholder. | 吉星 in 羊陀入廟加吉星 (J2:596): which stars count as 吉星 is not defined |

**Normative tables (R-P1-1, 2026-10-25).** The complete classification of every SPECS rule text, the convention registry with recorded alternatives as tree rewrites, and the per-node registry are in [v3-domain-rulings-p1](../knowledge/research/v3-domain-rulings-p1/README.md): `rule-classes.json`, `conventions.json` and `node-origins.json`. The rule-code table below is a **summary (informative)**. Where it differs from those files, they govern. Known differences:
- `HOST_EXACT` (a one-star solo gate) and its implied branch are `PROJECT_CONVENTION` SCOPE-1 (R-P2-1), not SOURCE_STATED.
- Every `tu_hoa` and `brightness` leaf is `SCHOOL_RULE` (SCH.TU_HOA / SCH.BRIGHTNESS), whatever its rule code.
- A leaf that only repeats its parent's rule code is `SOURCE_STATED`, with `withinConventions`.
- `liked` is `PROJECT_CONVENTION` (DSP-59, DSP-12). `two`, `many` and `auspicious` are `RESEARCH_UNRESOLVED` (RU.*).
- A host gate is B3-ADJ-v1-016 only for bare 加/見 tails, never for a malefic's own clause.

**Source of origin.**
- The runtime profile has no node-level rules.
- The origin comes from `contextual-stars-v2/SPECS.json` `nodeLocators[condition|exclusion][].rule`, joined to the profile entry by `entryId` and node path.
- The rule-code table below is normative. A code not in it is a **validation error**, escalated to Claude (R-P1-1), never defaulted.

| Rule code(s) in SPECS `nodeLocators.rule` | `origin` | Convention / dispute id to record |
| --- | --- | --- |
| `STAR_PRESENT`, `STAR_ABSENT`, `BRANCH`, `BIRTH_STEM`, `TU_HOA` (no school variant), `OPPOSITE`, `PAIR_SAME_PALACE`, `HOST_EXACT`, `AND`, `OR`, `NOT`, `CONDITION`, `MENH_VERSE`, `MENH_PROSE`, `FU_VERSE`, `FU_GLOSS`, `MENH_BRANCH_TABLE`, `MENH_OR_PALACE_CONDITION`, `SOURCE_TAIL_EXCLUSION`, quoted source phrases (e.g. `與文曲同…`) | `SOURCE_STATED` | — |
| `男命`, `女命` header gates | `SOURCE_STATED` (the header). Its use as a counter-condition is `PROJECT_CONVENTION`. | DSP-58 (lead ruling rev. 4) |
| `TU_HOA` with a school variant; brightness phrases (`in temple or strong (廟旺)`, `not in temple (不入廟)`, `fallen`, `Phá Quân 入廟 clause`, `Liêm Trinh hãm clause`, `Vũ Khúc hãm clause`, `idle seat (落閑宮)`) | `SCHOOL_RULE` | D-1 (brightness) / D-3 (Tứ Hóa) |
| `ML-1`, `quorum`, `intersection` (Lead ruling 2), `proposed` (not adopted) | `PROJECT_CONVENTION` | DSP-59 |
| `ML-1b` | `PROJECT_CONVENTION` | DSP-64 / OQ-ML1 |
| `one` (`one of the four only: quorum open`), `list` (`read disjunctively`), `support`, `左右` and `同垣` (disjunctive pair list) | `PROJECT_CONVENTION` | DSP-11, DSP-12 |
| `CO-1` | `PROJECT_CONVENTION` | RD-03 |
| `EX-1`, `EX-2`, `EX-4`, `EXCLUSION_UNION`, `L127` (V1 EX-2 zone), `malefics`, `Tử` (tail not triggered) | `PROJECT_CONVENTION` | EX-1 / EX-2 / EX-4 rulings |
| `CONDITION_WITH_IMPLIED_BRANCH`, `SI-1` | `PROJECT_CONVENTION` | SI-1 |
| `ANY_IN_HOST`, `ANY_IN_ZONE`, `host` (`見`, narrow reading) | `PROJECT_CONVENTION` | B3-ADJ-v1-016 |
| `RD-10` | `PROJECT_CONVENTION` | RD-10 (DSP-58) |
| `R-GRADE` | `PROJECT_CONVENTION` | R-GRADE |
| `DSP-65` (權祿) | `PROJECT_CONVENTION` | DSP-65 |
| `two` (`二殺` identity open), `formation`, `many` (`吉多`), `auspicious` (`加吉`), `liked`, `天機梁月…` (any-one reading), and the residual descriptive codes `Thiên`, `Phủ`, `Vũ`, `Liêm`, `Phá`, `in`, `not`, `gloss` | `PROJECT_CONVENTION` unless R-P1-1 reclassifies them. The operand stays UNRESOLVED where the identity is open. | DSP-53, A-45, R-P1-1 |
| A split of one source sentence into several entries | `EDITORIAL_SPLIT` (entry level) | The reviewer id, e.g. Reviewer D H1 |

The table covers every rule-code prefix present in SPECS at `4f43d6b`. **R-P1-1** (Claude) confirmed each residual code's origin before migration. Each convention's recorded **alternative reading** (SPECS `disputes[].alternative`, or the ruling text) is part of the convention record, because §7.2 needs it.

### 5.3 Unknown and unsupported operands

```text
unresolvedOperand { operand, reasonCode, blocker }
  operand    ∈ brightness | tu_hoa | formation | marker | vcd_borrowing | period | named_set | …
  reasonCode ∈ BRIGHTNESS_UNAPPROVED | TU_HOA_SCHOOL_VARIANT | FORMATION_UNDEFINED | PREDICATE_UNSUPPORTED | SOURCE_SILENT
  blocker    the decision or research id that would resolve it (e.g. Q-BR-01, DSP-01, A-43)
```

Three-valued (Kleene) evaluation stays: UNRESOLVED propagates, and an UNRESOLVED exclusion withholds (fail closed). **The contract adds visibility:** every UNRESOLVED leaf that *could* change the outcome is listed. A leaf that cannot change it (e.g. masked by a NO_MATCH sibling in an AND) is listed separately as `maskedUnresolved`, so masking never hides a gap.

**Placeholder mapping.** The existing `{op:'unresolved', operand}` is mapped by the node's rule code, not by the operand name:
- `operand: formation` on a quorum or zone node (DSP-11/12/59/64) gets `reasonCode: CONVENTION_OPEN`;
- only a genuinely undefined formation or named set gets `FORMATION_UNDEFINED`.

## 6. Statement, relations and disputes

### 6.1 Statement

```text
statement {
  valence        FAVOURABLE | UNFAVOURABLE | MIXED | NEUTRAL      (cát / hung kept exactly)
  domains[]      atomic set (§14): CHARACTER | MORALITY | STATUS | OFFICE | VOCATION | WEALTH | PROPERTY | KIN | MARRIAGE | CHILDREN |
                 SERVANTS | TRAVEL | PATRONS | HEALTH | LONGEVITY | DEATH | FORTUNE | FATE | WELLBEING | SEAT_GRADE
  sourceStrength { wording, gloss }   e.g. "小可" "khá, không lớn": the source's own qualifier, never a number
  timing         IMMEDIATE | PERIOD_BOUND | UNSPECIFIED
  nature         TRADITIONAL_SYMBOLIC                       (always; see §12)
  editorialRefs  ids of reviewed Vietnamese text
}
```

### 6.2 Exact conditions travel with the statement

A favourable or unfavourable reading is never served, aggregated or summarized without:
- its full `conditionVi`;
- its exclusions;
- its caution, at equal prominence.

A synthesis that cites a unit carries the unit's conditions forward (§8.2).

### 6.3 Relations between units

**Source of relations.** The relations are supplied by Claude as a reviewed list (R-P1-2). They are derived from:
- COVERAGE_MATRIX `disputeIds` (CSI-D-*);
- SPECS `conflictDisputes` and DSP `affects`;
- the profile `disputes`.

Codex does not infer a relation from valence or wording.

| Relation | Meaning | Effect |
| --- | --- | --- |
| `supports` | Same claim, another locator | Corroboration only if `witnessIndependence` is `INDEPENDENT` |
| `contradicts` | Same anchors, incompatible statements | Both shown, as a dispute (§6.4); Rule E peer |
| `qualifies` | Narrows the other (adds a condition) | Shown together |
| `variant_of` | Another school's or edition's form | Shown with the school label |
| `supersedes` | A later research decision replaces the earlier unit | The earlier unit is history, not served |

**Generalizing Rule E.** Peers are no longer only "same star, same palace". Any two units whose anchors overlap on the same function palace and that are related by `contradicts` or `qualifies` are peers, **including units for different stars in that palace**. A co-host contradiction (e.g. two stars in Phu Thê with opposite readings) is surfaced as a dispute, not resolved by order of evaluation.

**MIXED and NEUTRAL.** Valence alone never creates or removes a peer relation. Only the supplied relation list does.

**Amendment A3 (R-P1-2).** Each relation in the list carries a normative `peerEffect`, which governs the evaluator over the `type` column above:
- `LIVE_PEER`: §7.1 row 6 applies.
- `SHOWN_TOGETHER`: both are shown and neither is CONTESTED.
- `NONE`: no interaction (disjoint, or encoded as an exclusion).
- `REPLACES_RIGHT`: `supersedes`.

A relation whose type is not yet ruled (`status` UNRESOLVED, or UNVERIFIED_LINT from the packet linter) has `type: null` and is a **live peer**: fail-closed, with no contradiction asserted. A compatible pair (`COMPATIBLE_NO_RELATION`) may be `SHOWN_TOGETHER`. `peers[]` exposes `relationStatus`.

### 6.4 Disputes as data

```text
dispute { disputeId, kind, state, topic, alternatives[ { unitId|formText, sourceRefs } ], chosenForm?, decisionRef? }
  kind  ∈ SOURCE_CONFLICT | SCHOOL_VARIANT_* | SCOPE | CODING | IDENTITY
  state ∈ OPEN | DECIDED_BY_OWNER | DECIDED_BY_RESEARCH_AI
```

- A dispute is **never silently resolved**.
- `chosenForm` exists only with a `decisionRef` naming who decided. AI research decisions are labelled as such.
- The public DTO carries the dispute (handoff H-P6-2), so the UI can show "Các nguồn ghi khác nhau…" structurally, not only in prose.

## 7. Applicability result (per chart, computed, never stored in the unit)

```text
applicability {
  result   APPLIES | APPLIES_UNDER_CONVENTION | DOES_NOT_APPLY | UNRESOLVED | CONTESTED | EXCLUDED | NOT_EVALUABLE
  determiningNodes[]    the node paths that determined the result (paths + evidence)
  unresolved[]          unresolvedOperand (§5.3) that can change the result
  maskedUnresolved[]    unresolved leaves that could not change it
  conventions[]         decisive PROJECT_CONVENTION ids (§7.2), for any result (e.g. DSP-59)
  nonDecisiveConventions[]  conventions used but not decisive (e.g. SI-1 on a pair seen only at its implied branches)
  peers[]               §6.3 peers and their results
  chartRef              calculation profile + school + calendar convention (§13)
}
```

### 7.1 Decision table (evaluated top to bottom; the first row that holds wins)

| # | Condition tree | Exclusion tree | Peers | `result` |
| --- | --- | --- | --- | --- |
| 1 | A required chart input is absent (e.g. no birth hour) | — | — | `NOT_EVALUABLE` |
| 2 | NO_MATCH | any | any | `DOES_NOT_APPLY` |
| 3 | MATCH or UNRESOLVED | MATCH | any | `EXCLUDED` (an exclusion MATCH wins over an UNRESOLVED condition) |
| 4 | UNRESOLVED | NO_MATCH or UNRESOLVED | any | `UNRESOLVED` |
| 5 | MATCH | UNRESOLVED | any | `UNRESOLVED` (fail closed) |
| 6 | MATCH | NO_MATCH (or none) | a `contradicts` peer is APPLIES, APPLIES_UNDER_CONVENTION or UNRESOLVED | `CONTESTED` |
| 7 | MATCH | NO_MATCH (or none) | no live contradiction, and a decisive convention (§7.2) | `APPLIES_UNDER_CONVENTION` |
| 8 | MATCH | NO_MATCH (or none) | no live contradiction, no decisive convention | `APPLIES` |

- An unknown sex on a sex-gated node evaluates that node UNRESOLVED (the DSP-58 ruling), so the unit goes through rows 3–5, not row 1.
- A peer that is DOES_NOT_APPLY, EXCLUDED or NOT_EVALUABLE is not live.
- Its dispute is still **disclosed** in `peers[]` (e.g. DSP-60 on Thiên Đồng/Nô Bộc -10 in Reference Chart 001).
- `CONTESTED` keeps the decisive conventions in `conventions[]`.

### 7.2 Decisive convention

- **Definition.** A `PROJECT_CONVENTION` node is **decisive** for a result when re-evaluating the unit with that node replaced by any of the convention's **recorded alternative readings** (§5.2) gives a different `result`.
- **Admissible alternatives.** Only an alternative reading that concerns **this node's own operand or list**, and that is **realizable on some chart**, is used. A reading recorded for another list (e.g. DSP-12's 左右/空劫 alternative on a 羊陀火鈴 node), or a structurally impossible one (e.g. the conjunctive 七殺破軍 for Vũ Khúc, who never shares a palace with both), is not an alternative for that node.
- **No alternative** *(Amendment A2, R-P1-1)*. Where no specific alternative is recorded, the alternative is **NEUTRALIZE**: the node stops constraining the result, side-aware. In the condition tree, a child of `and` becomes MATCH and a child of `or` becomes NO_MATCH. In the exclusion tree, the node becomes NO_MATCH at every depth (it stops firing), including an `and` conjunct. A child of `not` is neutralised at the `not`. The convention is flagged `alternativeMissing` for Claude. This replaces "decisive by default", which would mark a node decisive even where removing it cannot change the result.
- **One record per convention.** A ruling and its dispute id are one convention (e.g. Lead ruling 2 is recorded under DSP-59), never counted twice.
- **Any result.** Decisive conventions are reported in `conventions[]` for **every** result, including DOES_NOT_APPLY. Only the positive case has its own name (`APPLIES_UNDER_CONVENTION`).
- **Example.** SI-1's recorded alternative is removing the implied-branch node. For a pair that can only occur at those branches, the result cannot change, so SI-1 is not decisive. ML-1 (DSP-59) is decisive for Thiên Phủ/Mệnh -12 in Reference Chart 001, because its "all members" alternative gives DOES_NOT_APPLY.

**Applicability is separate from publication.** It is computed for every unit internally. Only released units are served (§10).

## 8. Syntheses (layers 4–6)

### 8.1 Shape

```text
Synthesis {
  synthesisId, scope (PALACE_SYNTHESIS | CHART_SYNTHESIS | TEMPORAL), anchor
  method        { methodId, sourceRefs }      a source-stated method, or NONE
  sections[] {
    kind        favourable | unfavourable | mixed | conditions | contested | unresolved | not_applicable | context
    citedUnits[]  unitIds; the section kind must agree with their results (not_applicable holds DOES_NOT_APPLY / EXCLUDED
                  units that a reader needs in order not to misread the palace, e.g. a solo reading whose condition fails)
    text?       editorial text that only restates cited units (reviewed)
  }
  crossRefs[]   { palaceId, relation (tam_phuong_tu_chinh | xung_chieu | giap | …), citedUnits[] }
  gaps[]        unresolved operands and missing coverage that limit the synthesis
}
```

### 8.2 Synthesis rules

1. **No uncited conclusion.** Every sentence of synthesis text maps to at least one `citedUnits` entry. The AI review checks this; the validator checks that every section has units.
2. **Polarity is preserved, not netted.** Favourable and unfavourable readings appear side by side with their conditions. A synthesis does not compute an overall cát/hung balance unless a cited **method** (`method.sourceRefs`) states how. None is chosen today (audit A-42), so `method: NONE` and no overall verdict.
3. **Contested and unresolved are first-class.** They are listed, never dropped to make the text read cleanly.
4. **Cross-palace context is explicit.** Tam phương tứ chính and xung chiếu influence appears only through cited units whose anchors name that relation. There is no implicit "the opposite palace adds…".
5. **Vô chính diệu.** A palace with no main star gets no borrowed reading unless a VCD-borrowing unit with a school binding exists (audit A-43). Otherwise the synthesis says that the palace has no main star and that the borrowing rule is unresolved.

## 9. No arbitrary numeric scoring

- **Forbidden:** scores, weights, points, percentages, star counts used as strength, numeric confidence, ranks across units, and "% cát".
- **Allowed descriptors:**
  - the source's own strength wording (`sourceStrength`);
  - the witness count and independence class;
  - the applicability result and dispute state.
- The existing `score: null` field in `wholeChart.js` and the research `evidenceScore` are not carried into this contract.

## 10. Status axes (independent; never merged into "approved")

| Axis | Values | Who sets it | Meaning |
| --- | --- | --- | --- |
| **sourceFidelity** | NOT_REVIEWED, AI_REVIEW_PASS, AI_REVIEW_FAIL | Registered AI reviewer (`b3-release-policy/3`) | Does the text say what the cited source says, with its conditions and polarity |
| **deterministicMatch** | the applicability `result` (§7). **Computed per chart, never stored in the unit.** | Engine | Do the encoded conditions hold on this chart |
| **editorialRelease** | WITHHELD, RELEASED (digest-bound) | Release governance (AI verification + regression) | May the text be served |
| **traditionalValidation** | NONE, EXPERT_REVIEWED{reviewer, date, scope} | **Human only**; never fabricated | Has a qualified practitioner reviewed it |
| *(internal)* sourceAuthentication, rights | UNRESOLVED, … | Human owner only | Disclosed in one sentence; never claimed |

An AI review is never recorded as `traditionalValidation`. `RELEASED` means "passed AI editorial verification and regression". It does not mean "verified true", "expert-endorsed" or "rights-cleared".

## 11. Fixtures and independence (testing contract)

- **Reference Chart 001** ([REFERENCE_CHART_001](REFERENCE_CHART_001.md)) is a **domain acceptance chart**, not a golden. Its placements are engine output, which Codex must audit independently. Expected values come from source locators and placement rules, never from the function under test (`TEST_STRATEGY.md` L20).
- **Counterexample fixtures are required.**
  - **Per new predicate,** one positive and one negative witness.
  - **Per unit:**
    - a chart where the unit applies;
    - one where it does not;
    - one where it is UNRESOLVED (if it has an open operand).
  - **Per convention:**
    - a chart where the convention is decisive;
    - a chart where it is not.
  - **Per school-dependent leaf,** a chart where the schools disagree.
- **Discriminating fixtures.** Reference Chart 001 cannot discriminate some rules, so separate charts are required for each:
  - Chủ Mệnh by year branch vs by Mệnh branch (in Reference Chart 001 both are Dậu);
  - Mệnh vs Thân in different palaces (in Reference Chart 001 Thân cư Mệnh);
  - each Tứ Hóa stem variant (Canh, Tân, Nhâm);
  - each brightness-profile disagreement.

## 12. Clinical, mortality and scientific claims stay separate

- `statement.nature` is always `TRADITIONAL_SYMBOLIC`.
- HEALTH, LONGEVITY and CHILDREN units are served faithfully (OD-INTERP-02) under Rule G: attributed, symbolic and conditioned, never a certain medical, mortality or fertility prediction.
- No B3 output claims scientific validity, clinical meaning or empirical accuracy for any Tử Vi statement.
- Syntheses never combine HEALTH or LONGEVITY units into a stronger statement than any single cited unit.

## 13. Chart reference (layer 1 provenance)

Every applicability and synthesis records the calculation context it was computed under:

```text
chartRef { engineVersion, schoolId, calendarConvention (b3-vietnamese-utc7/v1), brightnessProfile, tuHoaTable, chuMenhBy, hourBranch }
```

- Natal facts that are school- or convention-dependent carry `factStatus`:
  - `CALCULATED`: a deterministic formula with no school dispute;
  - `SCHOOL_SPECIFIC`: the value depends on the school (brightness, Tứ Hóa, Chủ Mệnh);
  - `UNSOURCED`: shown by the engine but with no source (e.g. the Hóa brightness rows, audit A-02).
- An `UNSOURCED` fact is never used as an operand.
- Whether an `UNSOURCED` fact is displayed at all is a P6 product decision.

## 14. Mapping from existing records (lossless, no invention)

| Existing | Becomes | Notes |
| --- | --- | --- |
| Contextual profile entry (`b3-contextual-stars.v2.json`, 161) | `STAR_PLACEMENT` IU | `classification` maps to research status; `disputes` maps to dispute refs; `confidence` is **dropped** (§9). Node `origin` comes from SPECS `nodeLocators` through the §5.2 table, joined by `entryId` and path. **No default.** |
| Interpretation claims (14) | `STAR_PLACEMENT` IU | `releasePermission` maps to `editorialRelease` |
| Star library records (14 + 12) | `STAR_IDENTITY` IU | Placement-derived sentences keep their anchor attribution (audit A-20) |
| Formations (63) | `FORMATION` IU | `formulaComparison: CONFLICT` sets dispute kind IDENTITY or CODING; never `APPLIES` until resolved |
| Engine chart | `NATAL_FACT` + `chartRef` | Per-fact `factStatus` (§13) |

**Field mappings (normative):**

- **`statement.domain` becomes `domains[]`,** a set of atomic values: CHARACTER, MORALITY, STATUS, OFFICE, VOCATION, WEALTH, PROPERTY, KIN, MARRIAGE, CHILDREN, SERVANTS, TRAVEL, PATRONS, HEALTH, LONGEVITY, DEATH, FORTUNE, FATE, WELLBEING, SEAT_GRADE.
  - The SPECS compound values split on `_AND_` and on the listed parts:
    - `STATUS_AND_WEALTH_GRADE` = {STATUS, WEALTH};
    - `KIN_COUNT` and `KIN_RELATIONS` = {KIN};
    - `TRAVEL_SUPPORT` = {TRAVEL, PATRONS};
    - `TRAVEL_AND_PATRONS` = {TRAVEL, PATRONS};
    - `SUBORDINATES` = {SERVANTS};
    - `STATUS_CHARACTER_HARM` = {STATUS, CHARACTER};
    - `CHARACTER_KIN_FATE` = {CHARACTER, KIN, FATE};
    - `VOCATION_AND_FATE` = {VOCATION, FATE}.
  - `SEAT_GRADE` is a structural grade, not a life domain.
  - A value not listed is a migration error (R-P1-3).
  - Whether a `KIN_COUNT` unit is about children is decided by Claude per unit; it is never inferred.
- **Locators: `{file, startLine, endLine, hash, hashMethod}`.**
  - `hashMethod` is `LF_LINE_SHA256` (profile `line` + `lfLineSha256`, one line) or `LF_SPAN_SHA256` (SPECS `startLine/endLine` + `lfSha256`).
  - The two methods hash different things for the same line. Both are kept and both are verified by recomputation.
- **Locator `role`:** `primary`, `restating` (the same text again: never corroboration), `corroborating` (an independent witness), `counter`, `condition`, `exclusion`, `related`, `context`, `blocking` (evidence that prevents encoding). The profile and SPECS roles map one-to-one by name.

A field with no counterpart is reported, not invented. The migration is Codex's (H-P1-3), reviewed by Claude.
