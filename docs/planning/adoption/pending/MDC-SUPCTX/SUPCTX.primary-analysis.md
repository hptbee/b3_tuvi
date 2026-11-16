# MDC-SUPCTX/1 primary analysis (statements S1-S4)

This is an AI primary analysis for a **draft** AI-delegated domain decision. It is not an owner decision. It records no owner approval, human review, adversarial review, source authentication or rights clearance. The independent adversarial review is **PENDING** and is not written by this author.

- Baseline: `origin/main` `747ddbfc631b1c9a3654f3fe66ba1ca051a05be0`; candidates from `origin/phutinh/contextual-wave-3` `f9a32aaf59675cc234a467d85b364d97988c769f` (#653).
- J2 = `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`). Line numbers are 1-based. Every J2 line cited below was re-read for this analysis.
- J2 quyển 2 palace sections run from the 兄弟宮 heading at J2:553 to the 父母宮 section ending before J2:848 (`Next page卷三`). Headings: J2:553, 576, 600, 633, 663, 687, 712, 737, 765, 789, 817. The lines before J2:553 are star essays (for example 陀羅 J2:466, 地劫 J2:498, 地空 J2:505, 天馬 J2:515).
- p1 registry = `docs/knowledge/research/v3-domain-rulings-p1/conventions.json` (sha256 `87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe`, pinned at `backend/src/knowledge/semantics/domainContracts/contracts.js:43-46`). P2 registry = `docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json` (sha256 `57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e`).

## 0. Premise: the existing decisions do not reach supporting units

| Claim | Evidence | Result |
| --- | --- | --- |
| D8-REG adopts EX-1, DSP-64 and B3-ADJ-v1-016 for M3 unit trees | `docs/planning/M3_DECISION_CONTRACT_D8.md:21` (adopt "for 12 named registry entries"), `:28` ("only 13 of them occur in any M3 unit tree"), `:57` (usage counted "over all 313 units"); `contracts.js:24` | Verified. Scope is the M3 unit set. |
| The M3-D8 record is hash-bound | `docs/planning/adoption/M3-D8.adoption.json:6-9` (`specSha256` `077a0803…`, `reviewedContract`); `contracts.js:17-21` | Verified. Widening D8 scope would change bound bytes. |
| SOLO-DEF is not adopted anywhere | `contracts.js:24` (absent from `D8_REG_IDS`); `p2-conventions.json:6-17` (verdict "PROJECT_CONVENTION pending the H-P2-1 solo_host definition", `:15`) | Verified. |
| MDC-P2SETS/1 reaches only wave 5 P2 palace-family units | `backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md:14`; `contracts.js:213-222` (`P2_REACHABLE_DECISION_KEYS`); `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:266` | Verified. |
| Supporting contextual units use a separate source family | `backend/src/knowledge/semantics/interpretationV3/p2Encoding.js:104`, `:214` (`SUPPORTING_T1`) | Verified. #653 `PROPOSED_PATCHES.md` proposes a new `SUPPORTING_TOAN_THU` family (not on main). |
| #653 fails closed on these operands | #653 `README.md` (Method: "EX-1, DSP-64 and SOLO-DEF are recorded only as related conventions … not adopted for supporting-star entries"; Escalation 1); `candidates.generated.json` `unresolvedOperands.NAMED_TAIL_SCOPE`, `SOLITARY_UNDEFINED`, `XIANG_SHENG_OPERAND` | Verified. |

## S1 `SUP-EX1` (clause a: EX-1 entry level)

- **Registry text:** EX-1 "Own tail in the same entry excludes on host presence" (`conventions.json:324-327`); alternatives PAIR_LEVEL, NO_TAIL (NEUTRALIZE, computable) and ENTRY_LEVEL (`:328-347`).
- **J2 evidence (supporting palace lines with the same shape):** the base verdict is followed in the same single-star entry by a 加/見 tail whose verdict runs against it.
  - J2:840 祿存無克，加空劫羊陀火鈴，早年有破父財，且刑傷… (無克 against 刑傷).
  - J2:680 左輔獨守平和 … 見羊陀火鈴空劫常有災; J2:681 右弼獨守逢災有救 … 見羊陀火鈴空劫災多 (Tật Ách).
  - J2:569 左輔有三人 … 加羊陀火鈴二人; J2:570 右弼三人 … 加羊陀火鈴二人 (Huynh Đệ counts reduced).
  - J2:702-705 文昌 / 文曲 / 左輔 / 右弼 in Thiên Di, each followed by 加羊陀火鈴(空劫).
- **Why entry level is natural here:** a single-star supporting entry has no co-host pair sub-clause for the tail to attach to, so PAIR_LEVEL (`conventions.json:330-334`) has nothing to bind. Where a line also has a co-host variant (J2:838 廉貞同早刑; J2:623 見紫微天府諸吉星), #653 already encodes it as a separate VARIANT limb that never conditions the base.
- **Scope limit stated by the proposal:** only a tail **adverse to the base**. A tail that softens an adverse base (J2:684 加吉星災少, J2:785 加吉星先無後有, J2:843 加吉星平和, J2:627 加吉星有一人) is not an S1 exclusion. All of those also need the undefined 吉星 set, so they stay UNRESOLVED either way.
- **Policy risk:** low. S1 can only exclude a favourable base on an adverse tail, so it never hides an adverse reading; the adverse tail stays visible as text (Rule E). The NO_TAIL alternative stays computable, so decisiveness is reportable.
- **Verdict:** ADOPT, requires S2.

## S2 `SUP-ZONE` (clause b: 加 / 見 host presence; 會 / 湊 DSP-64)

- **B3-ADJ-v1-016:** "Bare 加 / 見 tails: the host palace is a sufficient gate"; host presence of any listed star suffices; alternative HOST_PLUS_OPPOSITE (`conventions.json:300-311`).
- **P2-KIAN (adopted for wave 5 only):** bare tail 見 = host presence like 加; an adverse listed star only in the opposite palace or 三方 is disclosed or UNRESOLVED, never dropped (`docs/knowledge/research/chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md:90-94`; `P2_DECISION_CONTRACT_SETS.md:28`).
- **Supporting palace lines using 加 / 見 tails:** J2:569, 570, 624, 678, 680, 681, 702-705, 709, 710, 730, 731, 780, 782, 807, 808, 809, 838, 839, 840.
- **DSP-64:** "tam phương tứ chính when the text names no zone (會合, 來相會, 相會, 沖會). Where 三方 or 同垣 is explicit, that zone and nothing wider" (`conventions.json:149-152`); alternatives ZONE_TAM_HOP and ZONE_HOST (`:153-165`).
- **Supporting palace lines using 會 / 湊:** J2:706 會羊陀火鈴空劫; J2:808 見羊陀火鈴空劫，湊勞心欠安; J2:839 見羊陀火鈴湊.
- **Two differences from DSP-64 as registered, both narrower:**
  1. DSP-64's chosen examples are compounds (會合, 相會 …). Bare 會 and 湊 are not listed. The proposal extends DSP-64 to them.
  2. DSP-64 would MATCH a member anywhere in tam phương tứ chính. The proposal makes a member present only outside the host palace UNRESOLVED. This is the P2-KIAN "never dropped" pattern and fails closed.
- **Policy risk:** low to medium. Host presence of a listed malefic decides the exclusion; a malefic only in 三方 or the opposite palace is never silently ignored.
- **Verdict:** ADOPT_WITH_NOTES. The note: the J2:808 and J2:839 tails start with 見 and also contain 湊 (ESCALATION E2).

## S3 `SUP-SOLO` (clause c: 獨守 / 單居 / 單守)

- **Registry text:** SOLO-DEF chosen = "No other main star in the palace: host_stars exact with the host (main star), or with no stars (supporting star). This follows J2:467 … by analogy"; alternative NO_OTHER_STAR `NOT_COMPUTABLE_YET` (`p2-conventions.json:9-11`). Engineering readiness: "a supporting subject additionally requires its presence and an empty main roster" (`docs/engineering/M3_PREDICATE_READINESS.md:9`); "do not count Tứ Hóa markers as extra main stars" (`docs/engineering/INTERPRETATION_P2_ENCODING_COMPATIBILITY.md:54`).
- **J2 evidence for the supporting arm:** J2:467 (陀羅 essay) 若無正星而獨守命者, which defines 獨守 for a supporting star as "with no main star (正星)". It is the only line that glosses 獨守, and it is a star essay about Mệnh, not a palace section, so applying it to palace sections is an analogy.
- **Supporting palace lines using the term:** 獨守 J2:678, 680, 681, 709, 730, 761, 786, 807, 838, 839, 843; 單居 J2:623.
- **Counter-evidence that must be disclosed:** several lines set 獨守 against the presence of auspicious minor stars, not main stars: J2:678 文昌獨守災少 … 同諸吉星一生無災; J2:680 左輔獨守平和，加吉星災少; J2:761 陀羅獨守平常，加吉星亦虛名而已; J2:839 右弼獨守無刑，加吉星得父母庇蔭. That contrast is compatible with NO_OTHER_STAR (no other star at all). Under the chosen arm, a chart with 左輔 and 文昌 but no main star matches both 獨守 and 加吉星. This is the reason the NO_OTHER_STAR flag must be carried on every result.
- **Punctuation risk:** J2:807 左輔加吉星享福獨守，晚年安寧 can be read as 享福 + 獨守晚年安寧 or 享福獨守 + 晚年安寧 (#653 Escalation 4).
- **Policy risk:** medium. A positive base can be shown where the stricter reading would not match. The flag `ALTERNATIVE_NOT_COMPUTABLE:SOLO-DEF/NO_OTHER_STAR` keeps this visible, as D8-REG does for EX-1 (`M3_DECISION_CONTRACT_D8.md:48`, `:69`).
- **Verdict:** ADOPT_WITH_NOTES. The adversarial review should test the J2:678/680/761/839 contrast specifically.

## S4 `SUP-XIANGSHENG` (MDC-P2SETS/1 S4 restated)

- **Adopted P2 text:** "相生 decidable only at 寅 (木) for single-element stars; 有製 at J2:622 = 紫微/天府/天梁 present; 無製 UNRESOLVED" (`P2_DECISION_CONTRACT_SETS.md:25`; `RECOMMENDED_DECISIONS.md:53-56`). Direction: the palace element generates the star element (`docs/knowledge/research/chinhtinh-decisions-2/DS-SHENGZHI.md:40`).
- **J2 mechanism:** J2:62-63 (廉真屬火在寅宮，乃木鄉能生廉真之火); J2:64 (受製 is the reverse).
- **Supporting-star elements stated in J2:** 祿存屬土 J2:68 and 祿存土 J2:436; 文曲屬水 J2:82 and 文曲水 J2:403; 左輔土 J2:417. All single-element.
- **Supporting palace lines using 相生:** J2:571 祿存相生有兄弟; J2:594 祿存相生無克; J2:593 文曲相生會太陰諸吉星諧老; J2:838 加文昌相生無刑 (a VARIANT limb in #653).
- **Effect:** 木 generates neither 土 nor 水, so at 寅 相生 is false for 祿存 and 文曲, and every other branch stays UNRESOLVED. S4 therefore yields **no positive result** in wave 3. It makes three proposals determinately DOES_NOT_APPLY at 寅 only (J2:571, 593, 594).
- **Why a restatement and not an amendment:** `MDC-P2SETS/1` is hash-bound by its v1 and v2 records (`docs/planning/adoption/P2-SETS.ai-delegated.json:7-10`, `docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json:7-10`). Editing its scope line (`P2_DECISION_CONTRACT_SETS.md:14`) would break those bindings.
- **Policy risk:** low. Only a source-stated mechanism decides; no favourable reading is asserted.
- **Verdict:** ADOPT_WITH_NOTES. The note: no wave 3 unit gains a positive result from S4.

## What stays UNRESOLVED (not decided here)

- 吉星 / 諸吉 / 會吉 / 有吉 and bare 殺 sets. The proposal says "set membership stays under MDC-P2SETS/1", but P2-SETS does not reach supporting units, so these stay UNRESOLVED. 10 wave 3 proposals are blocked by this alone (see README).
- 耗忌 (J2:656, 730, 731, 593), 截路空亡 (J2:594), 多/少/眾 thresholds (J2:841), 破殺 identity (J2:623).
- Star essays before J2:553 (J2:499-509 地劫 / 地空; J2:516 天馬) and J3 verses: outside the stated scope.

## ESCALATIONS

- **E1 — tail verb 有.** J2:625 文昌三人 … 有擎陀火鈴空劫只可一子之分. Clause (b) names only 加 / 見 / 會 / 湊; clause (a) speaks of "its listed star is in the host palace" without naming a verb. Reading A: (a) sets host presence for every own tail, so 有 is covered. Reading B: (b) is the full verb list, so 有 stays UNRESOLVED. This decides `SUP-CTX3:van_xuong:tu_tuc:J2-L625`.
- **E2 — 見 … 湊.** J2:839 見羊陀火鈴湊 and J2:808 見羊陀火鈴空劫，湊勞心欠安. Reading A: 見 governs (host presence, opposite/三方 disclosed or UNRESOLVED). Reading B: 湊 widens to tam phương tứ chính (outside host UNRESOLVED). Both give EXCLUDED on host presence and UNRESOLVED when a member sits only outside the host in 三方; the draft counts them as chart-dependent.
- **E3 — 獨守 and auspicious co-stars.** J2:678, 680, 761, 839 (see S3). Whether the SOLO-DEF supporting arm is acceptable with only a disclosure, or whether NO_OTHER_STAR must become computable first.
- **E4 — "set membership stays under MDC-P2SETS/1".** If the intent was to extend P2-SETS S1 (吉) and S3 (殺) to supporting units as well, that is a separate statement this draft does not contain. S1 would also need a rule for softening tails (J2:684, 785, 843, 627), which clause (a) leaves out.

## Revision 2: author response to the adversarial review

The independent adversarial review ([SUPCTX.adversarial-review.md](SUPCTX.adversarial-review.md), `claude-fable-5-2`) is ACCEPT-WITH-CHANGES on S1-S4. The author accepts every required change. The contract statements are now the reviewer's exact texts. The analysis above is kept as first written; where it conflicts with this section, this section prevails.

- **S1.** Narrowed in three ways:
  - Only a tail that contradicts a favourable or neutral base excludes it. An aggravating tail never excludes an adverse base (J2:682, 627, 709).
  - Only verbs that S2 decides count.
  - An undecided adverse limb of the same entry is disclosed. This covers the 有空劫 limbs at J2:569 and 570, and the 廉貞同早刑 limb at J2:838.
- **S2.** 湊 is dropped as a zone verb (J2:781, 808, 823, 839). A listed star found only in the opposite palace now gives UNRESOLVED, not a disclosure. Bare 會 is evaluated so that every DSP-64 reading agrees.
- **S3.** The draft's flag-only approach is replaced by the reviewer's three-way rule. This answers the J2:678/680/761/811/814/839 counter-evidence. 單守 is dropped because its only cited instance (J2:507) is an essay line. J2:807 stays UNRESOLVED.
- **S4.** The text is applied rather than deferred. A 水 star at 寅 is now UNRESOLVED, because SZ-A and SZ-B differ there. The 有製 / 無製 clause is dropped, since J2:622 is a major-star line.
- **Scope.** Section introductions (J2:601, 604) and 鬥君 lines (J2:711, 815, 846) are now excluded explicitly. None of the 47 wave 3 proposals uses one of these lines.
- **Escalations.** E1 resolves to reading B, E2 to reading A, and E3 to the three-way S3 rule. E4 is not blocking.
- **Unlock counts.** Recomputed in the README (revision 2): 9 unlocked, 2 unlocked with a disclosed unresolved limb, 7 chart-dependent, 20 still blocked, 4 host-only and 5 out of scope. 20 of the 39 exclusions become computable.
