# SUPCTX adversarial review (MDC-SUPCTX/1, statements S1-S4)

Independent adversarial review by ai-agent `claude-fable-5-2` (Did not write the package under review.), reviewed at 2026-11-16T05:13:30.066Z. Rendered verbatim from the reviewer's JSON (sha256 `3489499c368d152b26abb8adf71d947f4df9f407e8867d5984aab85e137883df`, committed beside this file as `SUPCTX.adversarial-review.json`). Every value below is the reviewer's text unchanged; only Markdown headings and list markers were added. The package author did not write or edit it.

## schema

b3.adversarial-domain-review/1 (shape mirrors the sections of P2-SETS.adversarial-review.md; the precedent is Markdown and delegatedDecision.js requires an attached docs/**.md, so this JSON must be rendered to .md before a record can bind it by sha256)

## id

SUPCTX.adversarial-review

## role

INDEPENDENT_ADVERSARIAL_REVIEW

## reviewedAt

2026-11-16T05:13:30.066Z

## reviewer

- **kind**: ai-agent
- **model**: claude-fable-5-2
- **effort**: low
- **provenance**: self-reported; not verifiable from the repository
- **independence**: Did not write the package under review.

## disclaimer

AI adversarial review. Not an owner decision. Records no human review, approval, source authentication or rights clearance. No tests were run and nothing in the repository was edited.

## target

- **pr**: 656
- **prState**: DRAFT
- **branch**: origin/domain/supporting-ex1-delegated-draft
- **commit**: 41c07021
- **baseline**: 747ddbfc631b1c9a3654f3fe66ba1ca051a05be0
- **folder**: docs/planning/adoption/pending/MDC-SUPCTX/
- **contract**: MDC-SUPCTX/1
- **contractSha256Claimed**: c48ab647e3fb577a3643f4f43f8ed0a7b1397a4f25a4456e8e61defc33931fc5
- **specSha256Claimed**: fa168e9f80f57b6071ee69932a4fe1e2a0a0ebfb8f28abc02908e66e003b51bf
- **note**: The contract and spec digests were not recomputed by this reviewer. Any accepted text change below changes both digests and the draft record.

## inputsRead

- pending/MDC-SUPCTX: README.md, SUPPORTING_DECISION_CONTRACT_SUPCTX.md, supporting-context-decisions.v1.draft.json, SUPCTX.ai-delegated.draft.json, SUPCTX.primary-analysis.md
- derived-juan2.txt (J2), sha256 recomputed = b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7 (matches); lines 62-64, 68, 82, 403, 417, 436, 467, 507, 552-553, 566-572, 590-595, 620-628, 656, 676-685, 700-711, 730-731, 757-762, 780-786, 805-815, 823, 836-848
- v3-domain-rulings-p1/conventions.json (EX-1, DSP-64, B3-ADJ-v1-016), v3-p2-ref001-star-specs/p2-conventions.json (SOLO-DEF), chinhtinh-decisions-2/DS-SHENGZHI.md (options SZ-A to SZ-D)
- P2-SETS.ai-delegated.json and P2-SETS.adversarial-review.md (precedent), M3_DOMAIN_CONTRACT_RUNTIME.md delegated-decision section, OD-SUP-KV-01 and OD-SUP-PAIR-01 headers
- contextual-wave-3/candidates.generated.json at f9a32aaf (records for J2:569, 593, 625, 627, 706, 807)

## notChecked

- contracts.js and domainContractBatch.js line citations in the primary analysis
- the 47-proposal unlock count as a whole (only the rows named below were checked)
- J3 lines
- the other 41 candidate records

## crossStatementDependencies

- S1 requires S2 (declared). S1 also interacts with S3: on a line with a 獨守 base and an adverse tail (J2:678, 680, 681, 838, 839), a listed malefic in the host makes S3 match and S1 exclude. The result must report both keys as decisive.
- S2 is the only statement that decides a zone. S1 must not fix host presence for any verb S2 does not name (see E1).
- S4 shares no operand with S1-S3. The three lines it touches (J2:571, 593, 594) stay blocked by other operands, so S4 has no product effect in wave 3.

## statements

### S1 `SUP-EX1`

- **id**: S1
- **decision**: SUP-EX1
- **attack**:
  - Follows from EX-1 and the J2 shape (J2:569, 570, 678, 680, 681, 702-705, 840): a favourable or neutral base, then an own tail with a contrary verdict. PAIR_LEVEL has nothing to attach to in a single-star entry. Accepted.
  - DEFECT (softening risk): the phrase "a tail whose verdict is adverse to the base" can be read as "a tail of adverse polarity". On an adverse base with an aggravating tail (J2:682 祿存少年多災 … 見羊陀火鈴四肢必傷殘; J2:627 加火星諸殺孤刑; J2:709 火星獨守出外不安 … 加羊陀空劫招是非), an exclusion would remove the adverse base, which OD-INTERP-02 forbids. The statement names softening tails as outside S1 but not aggravating tails.
  - DEFECT (E1 leak): the statement names no verb, so it can be read as fixing host presence for 有 (J2:625). It must defer the verb list to S2.
  - DEFECT (unlock table): J2:569 and 570 are listed UNLOCKED with no residual operand, but each ends 有空劫欠力不和(睦). #653 encodes that limb as VARIANT with NAMED_TAIL_SCOPE (candidate record for J2:569, limb d), and its verb is 有, which S2 does not decide. With 地空 or 地劫 in the host the base 三人 would be shown while an adverse qualifier of the same entry is undecided.
  - Observation: 擎羊 and 陀羅 always flank 祿存, so they are never in its palace nor in its tam phương tứ chính. For 祿存 entries (J2:682, 706, 731, 783, 809, 840) only 火鈴空劫 can ever trigger the tail. The lists are formulaic (J2:710 lists 鈴 under 鈴星). No wrong result follows, but it shows host presence is a convention and not the literal source meaning; results must say APPLIES_UNDER_CONVENTION, as the contract already requires.
- **disposition**: ACCEPT-WITH-CHANGES
- **exactText**: Clause (a). An own-entry tail whose verdict contradicts a favourable or neutral base excludes the base when at least one star the tail lists is in the host palace (entry level; the tail and the base are in the same single-star entry). The tail verb must be one that SUP-ZONE decides; for any other verb (for example 有, 逢, 同) the exclusion is UNRESOLVED. A tail that aggravates an adverse base and a tail that softens an adverse base are not S1 exclusions: the adverse base is never excluded under S1. The excluding tail's own reading is shown whenever the base is excluded. Where the same entry has a further adverse limb whose verb or operand is undecided, the base result discloses that limb as UNRESOLVED and does not present the base as unqualified. The NO_TAIL alternative stays computable and is reported when decisive. PAIR_LEVEL has no pair sub-clause to attach to in a single-star entry and is disclosed as not applicable. Requires SUP-ZONE.
- **conditions**:
  - Reclassify J2:569 and J2:570 in the README from UNLOCKED to depending on E1 for limb d, or state the disclosure.
  - Each unit states, per tail, whether it is contrary, aggravating or softening, and the editorial review checks that classification.

### S2 `SUP-ZONE`

- **id**: S2
- **decision**: SUP-ZONE
- **attack**:
  - 加 / 見 arm: follows B3-ADJ-v1-016 and P2-KIAN. A host member matches under both the chosen reading and HOST_PLUS_OPPOSITE. Accepted. The wording "disclosed or UNRESOLVED" for a member only in the opposite palace leaves the evaluator a choice exactly where the two registered readings differ; it should be fixed to UNRESOLVED for the opposite palace and disclosure for the 三方.
  - 會 arm: bare 會 is not among DSP-64's examples, so this is an extension. As modified it is invariant across DSP-64, ZONE_TAM_HOP and ZONE_HOST: a host member matches in all three, no member anywhere in tam phương tứ chính fails in all three, and a member only outside the host is UNRESOLVED. Accepted (J2:706).
  - 湊 arm: NOT supported. 湊 occurs four times in J2:553-847 and is never a zone verb. It is a postposed predicate ("gather") governed by another verb or by none: J2:781 同羊陀火鈴空劫湊 (同 = same palace), J2:839 見羊陀火鈴湊, J2:808 見羊陀火鈴空劫，湊勞心欠安 (comma misplaced), J2:823 羊陀湊. Assigning 湊 to DSP-64 has no source basis and contradicts J2:781. 湊 may also imply several stars gathering, which a single-member rule would not capture.
- **disposition**: ACCEPT-WITH-CHANGES
- **exactText**: Clause (b). Bare tail 加 / 見 = presence in the host palace (B3-ADJ-v1-016; P2-KIAN rule). An adverse listed star only in the opposite palace makes the tail UNRESOLVED; an adverse listed star only elsewhere in the 三方 is disclosed on the result; neither is dropped. Unnamed-zone bare 會 is evaluated so that every registered DSP-64 reading agrees: a listed star in the host palace matches, no listed star anywhere in tam phương tứ chính does not match, and a listed star present only outside the host palace is UNRESOLVED. 湊 is not a zone verb: in 見 … 湊 the head verb 見 governs (J2:808, 839); a tail whose only verb is 湊 is UNRESOLVED. Named zones keep their scope.
- **conditions**:
  - Remove 湊 from the spec recommendation string and from the scope.leftUnresolved wording that pairs it with 會.
  - J2:808 and 839 are then decided by the 見 rule; their README class changes from CHART_DEPENDENT (E2) to the ordinary 見 class with the opposite-palace UNRESOLVED arm.

### S3 `SUP-SOLO`

- **id**: S3
- **decision**: SUP-SOLO
- **attack**:
  - J2:467 (若無正星而獨守命者) supports the no-main-star arm, but it is a 陀羅 essay line about Mệnh, outside J2:553-847; its use here is an analogy, as SOLO-DEF itself says. SOLO-DEF's own verdict is "PROJECT_CONVENTION pending the H-P2-1 solo_host definition" and the primary analysis says no contract adopts it. S3 would be its first adoption.
  - In-scope counter-evidence: palace lines contrast 獨守 with other minor stars, not with main stars: J2:678 文昌獨守災少 / 加羊陀火鈴空劫災多 / 同諸吉星一生無災; J2:680, 761, 839; J2:811 得吉星同減憂 / 獨守身心不安; J2:814 加吉星平和 / 獨守辛勤. These fit NO_OTHER_STAR at least as well as the chosen arm.
  - The two readings agree when a main star is present (no match) and when the star is truly alone (match). They differ only when there is no main star but another minor star is present. There the chosen arm returns a positive. For a favourable base this turns a source-ambiguous clause into APPLIES_UNDER_CONVENTION: J2:838 左輔獨守無刑 lists only 羊陀火鈴 in its tail, so 左輔 with 地空 or 地劫 and no main star would show 無刑. A flag alone does not cure that. A fail-closed, computable narrowing exists and is required below.
  - Scope precision: the draft cites no single-star supporting instance of 單守 inside J2:553-847 (its cited instance, J2:507, is an essay line). J2:807 左輔加吉星享福獨守，晚年安寧 has an open attachment (compare J2:814), which S3 must not decide; the README lists J2:807 as UNLOCKED.
- **disposition**: ACCEPT-WITH-CHANGES
- **exactText**: Clause (c). In a single-star supporting entry, 獨守 / 單居 is evaluated so that the SOLO-DEF supporting arm and NO_OTHER_STAR agree as far as the engine can compute: (i) a main star in the palace: does not match; (ii) no main star, and no other star among 文昌 文曲 左輔 右弼 天魁 天鉞 祿存 擎羊 陀羅 火星 鈴星 地空 地劫 nor any star the same entry names: matches under convention; (iii) no main star but another of those stars is present: UNRESOLVED, unless S1 already excludes the base on that star. Tứ Hóa markers are not main stars and are not decided here. The NO_OTHER_STAR alternative is otherwise not computable; every result whose decisive path contains S3 carries ALTERNATIVE_NOT_COMPUTABLE:SOLO-DEF/NO_OTHER_STAR. S3 does not decide which clause 獨守 attaches to where punctuation is open (J2:807): such a unit stays UNRESOLVED.
- **conditions**:
  - Drop 單守 from the statement, or cite an in-scope single-star supporting instance.
  - Reclassify J2:807 in the README as still blocked (punctuation, #653 Escalation 4).
  - The star list in (ii) is a reviewer narrowing that only widens UNRESOLVED; it asserts nothing about 吉 / 殺 set membership and must not be reused as a set definition.

### S4 `SUP-XIANGSHENG`

- **id**: S4
- **decision**: SUP-XIANGSHENG
- **attack**:
  - The 有製 clause cites J2:622, a 破軍 entry. A major-star line is outside this contract's scope, so that clause is dead text here and blurs the scope.
  - The contract says "A decision never turns UNRESOLVED into a negative". S4's only effect is three negatives at 寅 (J2:571, 593, 594). For 祿存 (土) the negative is robust: 木 and 土 generate each other in neither direction. For 文曲 (水) it is not: DS-SHENGZHI records option SZ-B (相生 also true when the star's element generates the palace's), and 水 generates 木, so at 寅 SZ-A says no and SZ-B says yes. A determinate DOES_NOT_APPLY for J2:593 at 寅 would deny a favourable reading (諧老) on a reading the source does not settle.
  - No wave 3 unit gains anything: all three lines remain blocked. Adoption now has no product effect.
- **disposition**: ACCEPT-WITH-CHANGES
- **exactText**: MDC-P2SETS/1 S4 (SZ-A′) restated for this scope: 相生 is decidable only at 寅 (木) for a supporting star with exactly one element stated in J2, and only where the palace-generates-star reading (SZ-A) and the mutual reading (SZ-B) agree. At 寅 a 火 star matches under convention; a 土 or 金 star does not match, and the result reports SUP-XIANGSHENG as decisive; a 水 star is UNRESOLVED (the readings differ). Every other branch and every two-element star is UNRESOLVED. 有製 / 無製 are not decided in this scope.
- **conditions**:
  - Alternatively defer S4 entirely until a unit can use it; this reviewer has no objection to deferral.
  - Reclassify J2:593 at 寅 in the README as UNRESOLVED, not DOES_NOT_APPLY.

## questions

- **followsFromSourceAndConventions**: S1 and the 加 / 見 / 會 arms of S2 follow. The 湊 arm of S2 does not. S3 follows from J2:467 only by analogy and is contradicted in part by in-scope lines. S4 follows from J2:62-63 for the direction SZ-A only.
- **ambiguousToDeterminate**: Yes, in four places, each fixed by the exact text above: S1 with 有 tails (E1) and the trailing 有空劫 limbs at J2:569 and 570; S2 opposite-palace members under 加 / 見 and the 湊 arm; S3 when no main star but another minor star is present, and at J2:807; S4 for 文曲 at 寅.
- **hidesOrSoftensAdverse**: One real risk: S1 as drafted can be read to exclude an adverse base on an aggravating tail. One presentation risk: the J2:569 and 570 base shown without the undecided 欠力不和 qualifier. S3's chosen arm errs toward showing readings, including adverse ones (J2:709, 814, 843), which is the safer direction; the changed text keeps that for the truly solo case. No statement euphemises wording. Kin and offspring counts (J2:569, 570, 623-627) must be shown attributed and never as certain predictions, as in the P2-SETS S4 and S8 conditions.
- **scopePrecision**: J2:553 is the 兄弟宮 heading and J2:847 is a navigation line; the last entry is J2:846. The range is correct and contains no star essay. Inside it the contract must keep excluding major-star entries, joint-subject heads (J2:568, 572, 595, 628, 685, 810, 845), 鬥君 lines (J2:711, 815, 846, temporal) and section introductions (J2:601, 604). The contract's exclusion list covers joint-subject and temporal lines; add section introductions and 鬥君 lines explicitly. Scope leaks found: S4's J2:622 clause (major-star line), and S3's reliance on J2:467 and on 單守 at J2:507 (essay lines). Essay-line units stay out of reach.

## escalations

-
  - **id**: E1
  - **mustResolveBeforeAdoption**: true
  - **resolution**: Reading B. 有 (and 逢, 同) stay UNRESOLVED. B3-ADJ-v1-016 is titled for bare 加 / 見 only. Affects J2:625 and also the trailing limbs of J2:569 and 570, which the draft missed.
-
  - **id**: E2
  - **mustResolveBeforeAdoption**: true
  - **resolution**: Reading A. 見 governs; 湊 is not a zone verb (J2:781, 823). Resolved by the S2 text above.
-
  - **id**: E3
  - **mustResolveBeforeAdoption**: true
  - **resolution**: Disclosure alone is not enough. Adopt the three-way evaluation in the S3 text above; NO_OTHER_STAR need not become fully computable first.
-
  - **id**: E4
  - **mustResolveBeforeAdoption**: false
  - **resolution**: Not blocking. The draft correctly leaves 吉 / 殺 sets and softening tails UNRESOLVED. Extending P2-SETS S1 and S3 to supporting units is a separate decision with its own analysis and review. The proposal sentence "set membership stays under MDC-P2SETS/1" must not be read as that extension.

## delegation

- **instructionId**: OWNER-DELEGATION-2026-11-09
- **finding**: PLAUSIBLE_BY_PRECEDENT_NOT_VERIFIED
- **reasoning**:
  - The instruction is general ("QA and coverage work … make evidence-based recommendations and decisions") and its stated ground is the owner's lack of domain expertise to adjudicate classical interpretations. Coding conventions for classical clauses are that class, and three records (M3-D1-D6, M3-D3, P2-SETS) already rely on it. The runtime document calls it a general delegation.
  - It names no campaign and no contract, and the records that rely on it so far are major-star decisions. Since then the owner has personally answered supporting-star questions (OD-SUP-KV-01 on 2026-11-13, OD-SUP-PAIR-01 on 2026-11-14), so the owner is reachable for this campaign. Those were presentation-model questions, not coding conventions, so they do not show the delegation is withdrawn.
  - This reviewer cannot establish owner intent and does not assert coverage. The draft's own applicability note is right to leave it open. The effective control is unchanged: nothing is active before an owner merge to main of the final record, pin, registration and scope wiring. The PR description should state plainly that it relies on the 2026-11-09 general delegation for a new decision class (first adoption of SOLO-DEF; first contract reaching supporting units), so that the merge is an informed one.
- **recordDefects**:
  - The draft adds a field delegation.applicability that the precedent does not have; check that delegatedDecision.js validation tolerates it, or drop it from the final record.
  - proposalOrigin has locator null: the adjudication text exists only as a quotation relayed by the coordinator. Commit it, or keep saying it is unlocated.
  - analyses.adversarial must be a docs/**.md file with a distinct agent id; this JSON is not yet that file.

## overall

- **verdict**: ACCEPT-WITH-CHANGES
- **perStatement**:
  - **S1**: ACCEPT-WITH-CHANGES
  - **S2**: ACCEPT-WITH-CHANGES
  - **S3**: ACCEPT-WITH-CHANGES
  - **S4**: ACCEPT-WITH-CHANGES
- **summary**: No statement is rejected, and none is acceptable as drafted. Every change in the exact texts above narrows a determinate result to UNRESOLVED or adds a disclosure; none widens a positive. E1, E2 and E3 must be resolved as stated before adoption; E4 need not be. The README unlock counts are overstated and must be recomputed: J2:569 and 570 (有空劫 limb), J2:807 (punctuation) and J2:593 at 寅 change class, and J2:808 and 839 move to the 見 rule. The contract, spec and draft record digests change with the text. The package must stay DRAFT until those are regenerated, a lead selection is recorded and the owner merges.
- **notClaimed**:
  - owner approval
  - editorial review of any unit
  - source authentication
  - rights clearance
  - test results

## tests

NOT_RUN — OWNER-DIRECTED DEVELOPMENT MODE
