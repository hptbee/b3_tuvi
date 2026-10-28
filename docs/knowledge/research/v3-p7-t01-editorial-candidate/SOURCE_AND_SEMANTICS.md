# T01 source and semantics

Status: **PROPOSED_NOT_ADOPTED**. This successor uses the completed [T01 domain acceptance](../v3-p7-d7-annual-ma-readiness/T01_DOMAIN_ACCEPTANCE.md) from #245; it does not repeat that research or adopt a canonical unit. D-7 remains OPEN, execution NONE, method NONE and publication WITHHELD. [Machine binding](source-binding.authored.json) preserves the complete source records, byte pins and predicate.

## Retained clause and full section

Selected clause: **太歲在命宮行者禍福尤緊**. Literal meaning: when Thái Tuế travels through natal Mệnh, good and bad fortune are especially consequential. Canonical meaning proposal: **MIXED / EMPHASIS_ONLY** (legacy MIXED_EMPHASIS), with fortuneVerdict and eventTiming both null. “尤緊” supplies emphasis, not a severity score, favourable/adverse sign or predicted event.

Q-TAISUI, Qing/iztro 卷三, retained local lines 148–149:

> 論流年太歲吉兇星殺 ​
>
> 凡太歲看三方對照星辰吉兇何如以定禍福，太歲在命宮行者禍福尤緊。如命在子宮太歲到子，又癸生人逢吉則吉逢兇則兇。

W1-TAISUI, NAJ-子060-0001 Ming, 冊2 frame35L columns5–8, inherited AI transcription local lines154–157:

```text
5 ### ○論流年太歲逢吉凶星殺
6 凡太歲看三方對照星辰吉凶何如以定禍福太歲在命宮
7 行者禍福尤緊如命在子宮　太歲到子又癸生人逢吉則
8 吉遇凶則凶
```

The Qing retained artifact is pinned to iztro commit `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`, `docs/zh_TW/learn/ancientBook-3.html`; raw HTML SHA-256 `3b85b99796ee0dbf0f6285bd5c60f7b590e8d124fa52fe229413309dd495245c`, derived text SHA-256 `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b`. These identify a modern mirror/transcription revision, not an authenticated Qing original. W1 is a separate inherited Ming-print-AI family; this sprint makes no new image reading or human/expert authentication claim. Neither family count nor textual agreement establishes predictive validity or rights clearance. Authentication and rights remain UNRESOLVED; traditional validation NONE.

| Source | Inclusive retained lines | LF span SHA-256 | Role |
| --- | --- | --- | --- |
| Q-TAISUI | 148–149 | `2f197ef9ba0656ee0801b659436bbb26b8bf1c0fccafdd751060f2039dd5d7e1` | Full Qing section, clause and example |
| W1-TAISUI | 154–157 | `f5ce7ca215265b9f711b17abb8028843911f862e313fff1def4e9ce4ff923475` | Full inherited Ming section |
| Q-HEADINGS | 175–244 | `b627b71403e1fc5663c5614daef3b6c17c51e70bf2c1cda8b06bbdc68bf3c436` | Annual branch headings support pointer |
| Q-ANNUAL | 5–13 | `9c5933ba265545a7c0c8e19c3b0addb41a20d79b6531e4d087a9cd8633df6a10` | Annual placement context |

Paths, editions, full selected text, raw file hashes and inherited hardening reference hashes are in the machine binding. Frozen span hashing normalizes CRLF to LF, selects inclusive lines, and joins with LF **without appending a trailing LF**. New JSON file hashes instead cover raw UTF-8 bytes including their final LF. These are research evidence pins, never release digests.

## Qualifications and ambiguity retained

The preceding 三方對照 instruction requires inspecting those stars to judge good/bad fortune. It supplies context for the emphasis, not a hidden favourable-star gate on the narrow branch equality. The selected section does not define complete star rosters or grades, so it cannot decide a year's fortune sign. Do not expand 三方對照 into an unadopted natal-only geometric or auspicious-contact algorithm.

The following text retains both the 子 (Tý) example and 癸 (Quý) birth reference, with “gặp cát thì cát, gặp hung thì hung.” The inherited reading treats the emphasis clause as general and the following material as an example, not a Quý-only condition. Its grammatical attachment remains disclosed uncertainty. Future adoption that cannot resolve the attachment or operand meaning must retain a semantic UNRESOLVED leaf; it must not invent a Quý-only restriction or erase the qualification. This packet neither creates an authenticated alternative nor settles the dispute.

## Complete predicate and operand boundary

`same_branch(PERIOD_POINTER_BRANCH, NATAL_MENH_BRANCH)` has SOURCE_STATED origin and Q-TAISUI/W1-TAISUI evidence. Exclusion is explicit `none_stated`, SOURCE_STATED, Q-TAISUI, evaluating NO_MATCH. It is not a null/unknown exclusion. Exact profile tuple:

| Field | Required value |
| --- | --- |
| Source profile | `QUANSHU_MING_QING` |
| Research profile | `P7-C-TAISUI` |
| Calculation profile | `quanshu-ming-qing-year-branch-palace-v1` |
| Period kind | `LUU_THAI_TUE` |
| Branch convention | `TY_ZERO_BASED`: Tý0, Sửu1, Dần2, Mão3, Thìn4, Tỵ5, Ngọ6, Mùi7, Thân8, Dậu9, Tuất10, Hợi11 |

The left operand is the pointer of the exact validated viewing lunar year; the right is the physical natal Mệnh in the trusted chart revision. Both bind chart ID, natal revision and convention digest, context ID, source/calculation profiles, period ID/kind and evidence revision/digest. A same-number operand from another context, school, revision, index convention or Tiểu hạn is invalid. The year pointer does not rotate natal function palaces. “Governs,” Thân and star occupancy cannot substitute for natal Mệnh.

No star instance, sex, nominal age, Cục, brightness, Hóa or birth/viewing stem is intrinsically required by this equality; unused nullable operands remain null. Dated views preserve current validated B3 UTC+7/Tết conversion and guards, not silent Lập Xuân conversion. A civil year near Tết does not establish lunar year. Conflicting explicit-year/date evidence is rejected. Missing or uncertain required year/Mệnh means NOT_EVALUABLE preparation, separately from semantic UNRESOLVED. Existing natal leap/23h conventions remain part of the trusted natal revision; a viewing leap month alone does not change this year pointer.

A match establishes only source-defined emphasis eligibility. It supplies no whole-year, Đại hạn or Tiểu hạn assessment and no concrete wealth, career, marriage or health outcome. These exclusions of unsupported conclusions follow the clause's scope, not topic sanitization. Future status precedence, Rule E, counterfactuals, canonical adoption and release checks remain mandatory; private preparation supplies no public InterpretationUnit or permission.
