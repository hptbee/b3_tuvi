# Contradiction and modifier/exclusion framework

**Status:** internal engineering analysis, branch `claude/contradiction-framework` from `main` `681fcdb`, 2026-10-21. AI analysis only. It changes no claim, decision, binding, eligibility predicate, `RECORD_GRANTS`, public route or release. It is not a Source Review score, a panel decision, or human/expert verification. Classifications below are proposals for an owner/reviewer; none is recorded on any claim. Protected source text is described, not quoted (Han runs ≤ 4 characters).

Inputs: [CLAIM_QUALITY_AUDIT](quality/CLAIM_QUALITY_AUDIT.md) §2–§3 (claim numbering #1–#14), [claim semantic audit #8–#14](quality/claim-semantics/CLAIMS_08_14.md) (branch `claude/claim-semantics-08-14`; supersedes CLAIM_QUALITY_AUDIT's over-match hypotheses for #8–#14), [CONDITIONAL_OPERATORS](CONDITIONAL_OPERATORS.md), [KNOWLEDGE_CLAIM_MODEL](../tuvi/KNOWLEDGE_CLAIM_MODEL.md). Pinned by `backend/test/contradictionHandling.test.mjs`.

## 1. Root cause: why no claim declares `contradicts`

### 1.1 Where the field lives and who reads it

| Layer | Location | Behaviour |
| --- | --- | --- |
| Schema (doc only) | `KNOWLEDGE_CLAIM_MODEL.md` field table and example | `contradicts`: list of other `claimId`s, "không gộp im" (never silently merged). No JSON Schema file exists. |
| Validator | `backend/src/knowledge/validateKnowledge.js:299-301` | Only checks that each link target exists (`broken_reference`). Scope is `pilot.claims` only (`:147`). **`interpretation-claims.json` is never passed to this validator**, so a link there is not checked at all. |
| Producer | none | No script, decision record or review template writes `contradicts`. The 13 Juan2 decision records and `tu-phu-dong-cung.json` have no relation field; the review prompts mention contradiction only in prose. The field is absent (not empty) on all 14 interpretation claims and on all 10 pilot claims. |
| Binding | `interpretationBinding.js:157`, `sourcePalaceBinding.js:388` | Runtime claim must be deep-equal to the stored record. A declaration is therefore only effective if written into the stored file itself; an in-memory addition fails binding. |
| Edge detection | `pipeline.js:61-74` (`:69`) | An edge `{fromClaimId, toClaimId}` exists only when the declaring claim **and** its target are both in the statement's *applicable* set (same palace via `relatedPalaces`, or same rule hit). Directional; not de-duplicated. Eligibility is not required. |
| Status | `pipeline.js:111-114` (`:113`) | Any edge → `availabilityStatus: 'contradiction'`, which outranks `eligible_claims_present`; `internalProse` is then null (`:168`). |
| Resolution | `engine/contradiction.js:2-8` | Never selects a winner: `none` with no edges, else `unresolved` with the sides. |
| Topic roll-up | `interpretation/wholeChart.js:21` | Any contradicted statement makes the topic `contradiction`. |
| Prose | `synthesis.js:14` | A claim with a non-empty `contradicts` never yields a sentence, whether or not the target is co-applicable. Today this line is never the deciding gate: any claim carrying the key (even `[]`) also fails the exact binding. |
| Conditional layer (separate) | `knowledge/conditional/evidence.js:46` | A research record with `relations.contradicts` or `CONFLICTING` adds `SOURCE_CONFLICT` and denies release; chart verdict stays separate. |

Current state (measured, cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`, 1152 charts × 13 statements): 0 `contradiction` statuses, 0 edges, 0 topic contradictions.

### 1.2 Classification of the cause

| Candidate cause | Verdict | Evidence |
| --- | --- | --- |
| Missing source relationships | **Primary (process)** | The Juan2 procedure reviewed each claim in isolation (per-claim span, per-claim decision). No step asks "which other claim covers an overlapping chart condition?". Decision records have no relation field. |
| Missing metadata / producer | **Primary (tooling)** | No writer and no validator for interpretation claims: a declaration would be unchecked (`validateKnowledge.js:147` scope) and nothing would prompt one. |
| Representation gap (missing operators / wrong edge type) | **Primary for 2 of the 3 co-fire kinds** | `contradicts` is claim→claim on the same palace. The intra-claim cases (#9, #14; #11 turned out aligned) have no second claim to point at, and the claim-vs-formation case (#1) targets a formula catalog id, not a claim. Neither is expressible. If the owner rules on precedence, their remedy is an exclusion/alternative-case predicate (§3), and three needed operand families are blocked (brightness, marker, tu_hoa). |
| Incomplete detection | Secondary | The path works as designed for declared, co-applicable pairs (tests). It cannot detect undeclared conflicts and ignores cross-palace and dangling targets; that is by design, not a defect. |
| Correctly non-conflicting | **True for the only claim→claim pair** | #2/#6 is COMPLEMENTARY (below); the four opposite-valence same-palace pairs never co-fire (structurally exclusive, audit §3). |

Conclusion: the 0/14 is mostly correct *as a claim→claim statement*: the one representable pair is not a contradiction. The real gaps are (a) no process or validator for relations on interpretation claims, and (b) the co-firing tensions are modifier/exclusion problems that `contradicts` cannot and should not express.

## 2. Co-firing pair classifications

| Pair (#133) | Co-fire | Class | Evidence and reasoning |
| --- | --- | --- | --- |
| Tài Bạch #2 (Tử Vi + Kình/Đà/Hỏa/Linh, adverse 不旺) × #6 (Tử Vi + Phá Quân, 先難後易) | 2 charts | **COMPLEMENTARY** (residual SOURCE_AMBIGUITY on clause attachment) | Both come from one entry of one source (`tai-tuvi-span.txt`, the first line is shared by `tai-tuvi-pha-complete-spans.txt`). The 不旺 clause is an adverse modifier on the Tử Vi entry; the Phá Quân clause is a co-host branch of the same entry. "Not prosperous" and "hard first, easier later" are not logically exclusive, and each approved wording already scopes itself (#2 refuses to use the opening abundance clause; #6 says the gia-sát conditions are unevaluated). One source, one sentence: not a disagreement or multiple traditions. Whether 不旺 scopes over the co-host branches is the open question (audit §5 c10). Runtime today renders both sentences, each attributed; that is the correct surface for COMPLEMENTARY. Must **not** be declared `contradicts` (it would withhold the palace). |
| #1 (Tử Phủ, Giáp, Mệnh Dần/Thân; favourable, certainty wording) × formation `kinh_da_giap_menh` (catalog `hung_bai_cach`) | 2 charts | **UNRESOLVED_SOURCE_DISAGREEMENT** (pending a source ruling; resolves to EXCLUSION of #1 or to GENUINE_CONTRADICTION) | Both cohort hits are Mệnh at Dần with `loc_ton` in Mệnh (probe of the cohort). For a Giáp year, Lộc Tồn sits at Dần, so Kình (Mão) and Đà (Sửu) always flank a Mệnh at Dần: for the **Dần half** of #1's scope the formation is entailed, not coincidental. For Mệnh at Thân (also in #1's scope) Lộc Tồn is in the opposite palace and Kình/Đà do not flank Mệnh, so the formation is not entailed there; the cohort has no Thân hit. The verse behind #1 carries a no-sát condition that review A recorded and review B excluded (`interpretation-decisions/tu-phu-dong-cung.json` `disagreement`). The catalog formation is an unreviewed adverse entry from a different text. If a reviewer rules that flanking Kình/Đà is "sát" for the verse, #1 should not fire there (EXCLUSION, expressible as `not(flank_split)`); if not, two sources give opposite valence on one fully specified condition (GENUINE_CONTRADICTION). Not representable by `contradicts` today (target is a formula, not a claim). |
| Opening clause vs opposite-valence co-host branch, #9 (Nô Bộc Thiên Lương; Thiên Cơ branch 不一心) | 18/92 | **DIFFERENT_CONTEXT, pending owner precedence decision** | Same source sentence. Per the claim semantic audit ([CLAIMS_08_14](quality/claim-semantics/CLAIMS_08_14.md) §2 and #9, branch `claude/claim-semantics-08-14`), co-host clauses are further statements about a star pair, not conditions of the opening, so the single-star claim's textual scope **includes** co-host charts and an over-match is **not** confirmed (OVERMATCH_CONFIRMED: 0). Whether the more specific opposite-direction Cơ clause takes precedence on those 18 charts is an owner/panel decision (c6/c10; audit class REQUIRES_OWNER_DECISION). If the owner rules specific-over-general, the remedy is an ALTERNATIVE_CASE exclusion (`star_absent(Thiên Cơ)`) in a new claim version; if the claim is a textual attribution only, nothing changes. Not a `contradicts` case either way. |
| #11 (Điền Trạch Thiên Cơ; Cự Môn Dậu branch) | 0 opposite-direction (CLAIM_QUALITY_AUDIT's 10/92 hypothesis rejected) | **COMPLEMENTARY** | [CLAIMS_08_14](quality/claim-semantics/CLAIMS_08_14.md) #11 (SEMANTICALLY_ALIGNED): the Dậu clause (不守祖業) agrees with the opening on leaving the ancestral estate; it does not reverse it. The Mão/Dậu clauses are additive. Residual SOURCE_AMBIGUITY only on whether 先大後小 attaches to the Dậu branch alone. Runtime surface: render as is. |
| #14 (Phu Thê Thiên Tướng; Vũ Khúc 少和 branch; 刑克 tail; Liêm 入廟免刑) | Vũ 28/114; tail **52/114** exact (host palace); tail or Vũ 58/114 | **DIFFERENT_CONTEXT, pending owner precedence decision**; the tail is an **EXCLUSION / ALTERNATIVE_CASE candidate**, not an intensifier | [CLAIMS_08_14](quality/claim-semantics/CLAIMS_08_14.md) #14 (REQUIRES_OWNER_DECISION). The Vũ clause is an opposite-direction co-host statement (same treatment as #9). The 刑克 closing clause is an opposite-valence harm clause on a favourable opening, so by §3.2 it is not an OPTIONAL_INTENSIFIER (which keeps direction); if the owner rules it supersedes the opening it becomes an EXCLUSION (`not(or(star_present(six adverse)))`, Không/Kiếp aliases needed); the Liêm 入廟 branch needs `brightness` (blocked). Tail scope (加 over tam phương tứ chính: 93/114; Thiên Không: 54/114) is SOURCE_AMBIGUITY. |

No pair is MULTIPLE_TRADITIONS: every pair either shares one source entry or (for #1) is a commentary-vs-catalog question inside one school profile (`vn-tam-hop-default`). No pair is a confirmed GENUINE_CONTRADICTION.

## 3. Classification framework

### 3.1 Relationship classes (between two applicable units on one chart)

| Class | Definition | Decision rule | Declared as | Runtime surface |
| --- | --- | --- | --- | --- |
| GENUINE_CONTRADICTION | Two units' conditions both hold on the same fully specified chart condition and their outcomes cannot both be true. | Same palace and condition overlap proven by a case; outcomes logically exclusive; no source text says one governs. | `contradicts` on both claims (both directions). | Statement `contradiction`, prose withheld, `contradictionResolution: unresolved`, no winner (current path). |
| DIFFERENT_CONTEXT | Units are separate statements about different, possibly nested conditions (e.g. a single-star opening and a more specific co-host clause of the same entry); they co-fire where the conditions nest. | Source text states the cases separately. Precedence (specific-over-general, or textual attribution only) is an owner decision; only a specific-over-general ruling narrows a predicate. | Never `contradicts`. After a narrowing ruling: an exclusion predicate (§3.2) via a new reviewed claim version. | Until decided: render with the existing `cohost_branches_preserved_not_evaluated`-style limitation; after a narrowing ruling the general unit does not fire there. |
| COMPLEMENTARY | Both hold and the outcomes are compatible or cumulative. | Outcomes not exclusive; source places them in one coherent entry or both are modifiers. | Optionally `supports`; never `contradicts`. | Render both, each attributed (current behaviour). |
| UNRESOLVED_SOURCE_DISAGREEMENT | Whether the units conflict depends on an open source question (verse vs commentary, operand meaning, review A vs B). | A recorded reviewer disagreement or open c10 item decides the class. | Not on the claim. An open item in the decision record; owner may later convert. | Prose withheld for the affected unit with reason `source_disagreement_open` (new limitation; not implemented). |
| MULTIPLE_TRADITIONS | Different schools/editions give different readings for the same condition. | Units have different `schoolId`/`sourceProfile`. | Never `contradicts`; the school gate (`school_mismatch`) already separates them. | Show only the selected profile's unit; mention that other traditions differ, without content. |

Precedence when several apply: UNRESOLVED_SOURCE_DISAGREEMENT > GENUINE_CONTRADICTION > DIFFERENT_CONTEXT > COMPLEMENTARY. MULTIPLE_TRADITIONS is resolved first by profile selection.

### 3.2 Modifier/exclusion taxonomy (inside one source entry)

| Kind | Meaning | Runtime predicate | Operators available | Blocked operand |
| --- | --- | --- | --- | --- |
| MANDATORY_CONDITION | Must hold for the clause to apply at all. | Conjunct under `and`; failure → `conditions_not_met`. | `star_present`, `same_palace`, `branch`, `opposite`, `tam_hop`, `tam_phuong_tu_chinh`, `nhi_hop`, `flank_split`. | brightness (入廟, 旺), tu_hoa, marker. |
| OPTIONAL_INTENSIFIER | Strengthens or weakens the clause in the same direction without changing its scope (e.g. #10's 愈甚 tail, 加吉). An opposite-direction tail is an EXCLUSION or ALTERNATIVE_CASE candidate, never an intensifier. | Separate, non-gating evaluation reported in a `modifiers` trace; never a gate and never silently dropped. Not implemented. | Same leaves; any-of via `or`. | Six-adverse needs Không/Kiếp aliases (`khong_kiep_aliases_not_implemented`). |
| EXCLUSION | Its presence removes the clause (no-sát, "not with X"). | `not(...)` under the claim's `and`; failure → `conditions_not_met`. | `star_absent`, `not` over any leaf. | marker (Tuần/Triệt), brightness (陷). |
| ALTERNATIVE_CASE | A more specific branch of the same entry that replaces the general clause. | `not(<branch condition>)` on the general claim; the branch is its own claim. | `and`/`not` with `star_present`, `branch`. | brightness for brightness-split branches (Liêm 入廟). |
| CONTEXTUAL_NOTE | Retained text that is neither a condition nor an outcome (historical role, gender norms). | No predicate; a `limitations` code only. | — | — |
| SOURCE_AMBIGUITY | Clause scope or operand meaning is unresolved (does 不旺 scope over co-hosts; is flanking sát "sát"). | `unresolved` leaf (`UNSUPPORTED_OPERAND`) — fails closed. | `unresolved` placeholder. | Resolution is a source decision, not an operator. |

The 13 accepted grammar operators are `and`, `or`, `not`, `star_present`, `star_absent`, `same_palace`, `opposite`, `branch`, `tam_hop`, `tam_phuong_tu_chinh`, `nhi_hop`, `flank_split` and the `unresolved` placeholder (`contract.js:8-9`). `brightness`, `marker` and `tu_hoa` are blocked (CONDITIONAL_OPERATORS §"What stays blocked").

### 3.3 Who may declare

- **Proposer:** any engineer or AI reviewer may *propose* a class in a research packet or decision draft. Proposals are data, not declarations.
- **Declaring `contradicts` / `supports` on a claim:** owner decision on a reviewed decision record, with two independent reviewers agreeing on the class and a c9 positive case where both conditions hold. Written into the stored claim, so it passes the exact binding.
- **Exclusions / alternative cases:** a new claim version through the normal Source Review and binding path; never an edit to an existing approved predicate in place.
- **Never:** runtime code, a test, an AI single pass, or a script may write a declaration or pick a winner.

### 3.4 Recommended follow-ups (not done here)

1. Extend `validateKnowledge` (or the binding registry) to check `contradicts`/`supports` targets in `interpretation-claims.json`, and reject a declaration whose class is not GENUINE_CONTRADICTION.
2. Add a "relations" step to the Juan2 decision template: list every claim on the same palace with a co-fire count and a proposed class.
3. Record #1's flanking-sát question as an open item; decide EXCLUSION vs contradiction.
4. Add OPTIONAL_INTENSIFIER tracing so same-direction tails are reported, not hidden; route opposite-direction tails (#12, #13, #14 per CLAIMS_08_14) to an owner EXCLUSION decision.
5. Design an edge type for claim-vs-formation (target a `catalogId`) before any formation is released.

## 4. Behaviour pinned by tests

`backend/test/contradictionHandling.test.mjs` (internal, synthetic fixtures with `usage: 'synthetic_test_fixture'`):

- `contradictionResolution` never selects a winner (`none` / `unresolved`, sides stripped to the two ids).
- Real state: no claim declares `contradicts`/`supports`; 0 contradictions over the 1152-chart cohort, including topic roll-up.
- Baseline: #2 and #6 co-fire and both render on the cohort chart 1988-08-15 06h (gender −1).
- Declared synthetic pair on Tài Bạch: `contradiction` outranks eligible real claims, prose null, only Tài Bạch and its topics affected; ineligible fixtures still raise the conflict.
- Edges are directional and not de-duplicated; a synthetic declaration against a real claim withholds that palace; cross-palace and dangling targets give no edge.
- `approvedSentence` returns null for a claim carrying `contradicts`, but the binding mismatch already forces that; the `synthesis.js:14` guard itself is defence-in-depth and **not separately tested** (removing it still passes; no existing seam can bypass the binding without a production change).
- Topic roll-up uses "any statement": a multi-palace topic (`quan_he`) becomes `contradiction` when only `no_boc` is contradicted.
- The validator rejects a dangling target in the pilot bundle.

No defect was found that needs a code change: every behaviour above matches the documented contract. Two design observations, not changed: the prose gate (`synthesis.js:14`) is stricter than edge detection (it ignores whether the target is co-applicable), and `options.claims` injected at runtime bypass the validator.
