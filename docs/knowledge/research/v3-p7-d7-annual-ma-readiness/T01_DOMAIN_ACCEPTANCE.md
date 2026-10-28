# P7-T01 domain acceptance — preparation only

This is an independently checkable domain specification for future canonical temporal contract adoption. It is not an executable IU, owner decision, registered editorial review or publication authorization. Source expectations below come from retained source spans and certified natal facts before any new engine observations. Prior Ref001/F02 results and Sprint R's controls are known; this is a disclosed rederivation, **not a blinded experiment**.

## Exact clause, full retained context and attribution

Clause: **太歲在命宮行者禍福尤緊**.

Q-TAISUI, Qing/iztro Quanshu 卷三, [retained text](../juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt), L148–149 (complete section):

> 論流年太歲吉兇星殺
>
> 凡太歲看三方對照星辰吉兇何如以定禍福，太歲在命宮行者禍福尤緊。如命在子宮太歲到子，又癸生人逢吉則吉逢兇則兇。

W1-TAISUI, Ming NAJ-子060-0001, 冊2 f35L c5–8, [inherited AI transcription](../knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt), L154–157:

> 5 ### ○論流年太歲逢吉凶星殺
>
> 6 凡太歲看三方對照星辰吉凶何如以定禍福太歲在命宮
>
> 7 行者禍福尤緊如命在子宮　太歲到子又癸生人逢吉則
>
> 8 吉遇凶則凶

Use the exact line spans and LF hashes in [frozen sources](../v3-p7-temporal-domain/sources.authored.json), records Q-TAISUI and W1-TAISUI, resolved by [hardening source references](../v3-p7-contract-and-source-hardening/source-refs.json). These are distinct retained Qing-transcription and Ming-print-AI families; no new Ming image reading, expert authentication, independent human witness or rights clearance is claimed. The heading is contextual, not another predicate. Full retained section context is reproduced above; broader chapter context remains available at the linked files and does not supply a complete yearly assessment here.

The preceding instruction inspects 太歲 三方對照 stars to judge good/bad fortune. The selected clause then says its assessment is especially consequential when the pointer reaches natal Mệnh. The following 子/癸 example does not grammatically restrict the preceding general clause under the retained reading. Preserve that disclosed attachment uncertainty; if adoption treats it as unresolved, return semantic `UNRESOLVED`, rather than inventing a 癸-birth gate or silently erasing the dispute. 三方對照 is not a hidden auspicious-star gate on this equality; the undefined rosters/grades cannot generate a good/bad verdict.

Canonical statement: valence **MIXED**, claimKind **EMPHASIS_ONLY** (legacy `MIXED_EMPHASIS`). Vietnamese gloss: “Theo Toàn Thư, khi Thái Tuế đi đến cung Mệnh gốc, cát/hung được xem là đặc biệt hệ trọng. Câu này không tự xác định cát hay hung và không khẳng định một biến cố.” No fortune sign, event, event date, severity score, health prediction or whole-year conclusion follows.

## Complete predicate and identity

`same_branch(left: PERIOD_POINTER_BRANCH, right: NATAL_MENH_BRANCH)`; the left is the viewing-year Thái Tuế pointer under `P7-C-TAISUI` / `quanshu-ming-qing-year-branch-palace-v1`, source `QUANSHU_MING_QING`, period kind `LUU_THAI_TUE`. The right is physical natal Mệnh in the certified committed chart. Branches use **Tý=0, Sửu=1, Dần=2, Mão=3, Thìn=4, Tỵ=5, Ngọ=6, Mùi=7, Thân=8, Dậu=9, Tuất=10, Hợi=11**. Never use Thân, a governs property, star occupancy, minor-period pointer, yearly rotated function, or a function-label string as the physical Mệnh operand.

Condition origin is `SOURCE_STATED`, with Q-TAISUI/W1-TAISUI evidence. Exclusion is the explicit `none_stated` node (Q-TAISUI, `SOURCE_STATED`), whose evaluation is NO_MATCH, not an absent unknown exclusion. No star instance, birth/viewing stem, nominal age, sex, Cục, brightness, Hóa, date of event or favourable/adverse roster is intrinsically required. Unused nullable fields stay null and do not become global missing-input failures.

Bind **both** operands to trusted chart ID/revision, calculation convention digest, source and calculation profiles, exact period ID/kind, context ID and evidence revision/digest. Rederive the context from the committed chart and complete request. A changed revision/profile/year/period/convention/evidence needs a new identity. A cached same-number branch or caller-supplied identity/permission cannot establish trust. Pointer branch equals viewing lunar-year branch by Q-HEADINGS/Q-ANNUAL support, with no natal-function rotation.

Missing viewing year/required Mệnh means preparation `NOT_EVALUABLE`; an unknown lunar year near calendar uncertainty must not be guessed. Preserve native calculation/evidence uncertainty and reason codes separately from future IU applicability. Dated views follow validated B3 UTC+7/Tết convention and guards; a bare civil year near Tết is insufficient. Natal leap/23h provenance remains part of the certified Mệnh context; viewing leap-month flag alone does not change this year pointer. Wrong indices (including one-based 1–12 or Dần-first numbering), stale revision and cross-context substitutions are invalid bindings and must be refused before evaluation, not reported as a clean NO_MATCH.

## Source-derived real controls

The fixed natal facts and source comparisons are reused from the [hardening acceptance](../v3-p7-contract-and-source-hardening/CANDIDATE_HARDENING.md) and [Sprint R controls](../../../engineering/INTERPRETATION_R_TEMPORAL_CLAUSE_PREPARATION.md). Gregorian July dates are away from the Tết boundary. Expectations are arithmetic comparisons of source-defined year branch with certified natal Mệnh, independent of the present engine's output.

| Fixture / viewing date | Physical natal Mệnh | Year branch / pointer | Source predicate expectation |
| --- | --- | --- | --- |
| Ref001 / 2029-07-01 | Dậu 9 | Dậu 9 | MATCH |
| Ref001 / 2024-07-01 | Dậu 9 | Thìn 4 | NO_MATCH |
| F02-F03-PT / 2022-07-01 | Dần 2 | Dần 2 | MATCH |
| F02-F03-PT / 2023-07-01 | Dần 2 | Mão 3 | NO_MATCH |

MATCH is a **source-defined expected equality**, not an observed runtime interpretation. Keep the natal inputs unchanged between each pair. Record later engine observations in a separate section/artifact; an engine comparison cannot overwrite expectations. Certified facts cover these fixtures only, not every natal/calendar tradition.

## Negative and uncertainty acceptance

| Case | Required behavior |
| --- | --- |
| Missing year/date or required natal Mệnh | NOT_EVALUABLE preparation; no comparison/meaning |
| Year unresolved in a near-boundary window | No fabricated branch; unavailable preparation with native uncertainty; source-semantic uncertainty remains distinct |
| Explicit year identity conflicts with supplied date | Reject inconsistent binding; do not prefer the convenient match |
| Wrong natal revision or convention digest | Reject stale/untrusted context even if branch numbers coincide |
| Wrong branch-index convention | Reject before comparison; one-based or Dần-first values are not accepted aliases |
| Wrong source/calculation profile | Reject; arithmetic equality is insufficient |
| Wrong period ID/kind or substituted Tiểu hạn | Reject even if pointer value matches |
| Operand copied from another context/chart | Reject both cross-chart and same-chart/different-period substitution |
| Evidence digest drift or missing retained source | Fail closed; no trusted preparation |
| Unknown source attachment/operand meaning | UNRESOLVED semantic leaf, not guessed booleans |
| Missing irrelevant age/sex/brightness/Hóa | Does not block this narrow equality |
| Added favourable/adverse/year-event claim | Reject scope/polarity change |

These mutations are synthetic contract attacks, not independently certified real charts. See [machine-readable acceptance](t01.authored.json).

## Future evaluator, counterfactual and Rule E requirements

Adopt the exact existing [eight-row status contract](../v3-p7-contract-and-source-hardening/status-contract.authored.json): required-input absence → NOT_EVALUABLE; condition NO_MATCH → DOES_NOT_APPLY; exclusion MATCH beats MATCH or UNRESOLVED condition → EXCLUDED; unresolved condition or exclusion otherwise → UNRESOLVED; live declared peer → CONTESTED; then decisive convention → APPLIES_UNDER_CONVENTION, otherwise APPLIES. Test masked unknowns and no-match precedence; neither source uncertainty nor calculation evidence status is itself a manufactured IU result. The explicit no-exclusion node must remain known false.

T01's authored predicate has **no recorded counterfactual rewrites**. That empty list does not waive future convention decisiveness: a result using calendar/natal/source-attachment conventions must preserve node origins and admissible alternatives, apply canonical side-aware NEUTRALIZE only when a required alternative is missing, mark `alternativeMissing`, and reevaluate per §7.2. Do not invent a “Quý only” alternative as authenticated source policy. Neutralization depends on condition/exclusion side and AND/OR/NOT position; use the canonical evaluator, not a second research evaluator.

Rule E requires **declared** `peerEffect` and explicit overlap of function anchors, including different-star and natal/temporal peers. T01's natal function anchor is Mệnh; temporal period/context identity does not automatically exclude an overlapping natal peer. Do not infer contradiction from MIXED valence, invent peer units, discard declared cross-layer peers because their context IDs differ, or silently treat unknown overlap as false. Bind the temporal overlap relation explicitly, disclose unresolved overlap, retain inactive peers and test live APPLIES/UNRESOLVED peer cases before convention-positive results.

NOW: source/predicate specification and four fixed source controls are ready within disclosed uncertainty; existing pointer calculation and private preparation are available. Canonical contract adoption, D-7 scope decision, runtime evaluator integration and registered editorial verification remain blocked. All current outputs retain execution `NONE`, interpretation null, synthesis method `NONE`, publication `WITHHELD`. A hypothetical future APPLIES result still confers no release permission.
