# Cohort D — three bounded individual sources, ten natal identities

Baseline `9acb4678`. Assigned stars are Thái Tuế, Thiếu Dương, Thiếu Âm, Quan Phù, Tử Phù, Tuế Phá, Long Đức, Phúc Đức, Điếu Khách and Trực Phù, not the entire ring. No Agent 1, earlier cohort or Claude source record is changed.

[Identity/placement audit](identity-placement.json) pins the existing Tân Biên natal ring. New direct-engine controls compare independently source-transcribed offsets for the ten identities over all twelve year branches, both sexes and first/last hour/month controls. No production table is the expected-value oracle; no placement formula or default profile changes. Existing F01 work is reused as source evidence, not reauthored.

- Quan Phù is **quan_phu_f9**, Quan Phủ is **quan_phu_1ee7**; bare quan_phu is ambiguous/unsupported. The working edition repeats the first spelling in a Bác Sĩ-ring entry; historical text is not corrected or collapsed.
- Phúc Đức is a star in this namespace, not the functional palace or another Đức star.
- Natal Thái Tuế is driven by birth-year branch. Its name/ID does not authorize annual positions or interpretations.
- Original T1 names are Vietnamese. No Han spelling or alias is invented from memory or incompatible twelve-spirit rosters.

## Three source-ready bounded drafts

[Authored records](candidates.authored.json) use the existing supporting-content schema; [handoff](handoff.generated.json) is proposed identity/digest evidence, not registration or approval.

| Candidate | Retained source scope | Boundaries |
| --- | --- | --- |
| Thiếu Dương | Individually named first sentence at T1 §3.59 / parser1447 | Both bright Nhật and same-palace are required. Shared core and disjunctive Khoa clause are excluded from this narrow meaning; no brightness table/profile is adopted. |
| Tuế Phá | T1 §3.62 / parser1465–1467 | Adverse general core retained; Mệnh/Thân dental statement remains contextual, not diagnosis or an independent functional Thân palace. |
| Điếu Khách | T1 §3.64 / parser1473–1477 | Adverse general core retained. Tang/Hình tail has an unusual negation; its meaning stays unresolved, not silently corrected or interpreted favourably. |

[Capture metadata](acquisition.json) pins **82 words** of literal LF source text, exact local spans and parser mappings from the [working-edition PDF](https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf). Thiếu Dương's capture is the first complete sentence only, explicitly not the whole parser line or shared entry. No original-image comparison, whole-PDF rehash, historical authentication, rights clearance or independent-family corroboration is claimed. Drafts preserve these limits and remain WITHHELD.

## Remaining seven identities

[Four blocked records](blocked.authored.json): Tử/Trực have a shared general entry; Long/Phúc have another shared entry and a source-bound Tứ Đức statement. All four keep null individual meanings and SOURCE_LIMITED. Do not infer individual meanings, forced co-location or a universal protection claim.

Thái Tuế §3.58 and Quan Phù §3.60 have individually named entries with favourable/adverse conditionalities. Thiếu Âm has an explicitly disjunctive Khoa clause in §3.59, while its shared general core remains unpartitioned. Their complete source-faithful drafts and exact local evidence for review are a separate follow-up; they are not silently registered by this batch.

[Private future locators](future-context.authored.json) preserve source-defined Mệnh/body context, co-stars, profile limits and exclusions. The Khoa clause has **Thiếu Dương OR Thiếu Âm** and **same-palace OR opposite-palace**; these are not AND. Khoa school binding is unresolved; no runtime-stamped transformation is substituted. Everything has execution NONE, interpretation null and publication WITHHELD. No 10×12 matrix or automatic combined meaning.

## Validation and next action

```sh
node scripts/release/prepare-supporting-cohort-d.mjs --check
node scripts/release/prepare-supporting-cohort-d.test.mjs
node backend/test/supportingCohortDPlacement.test.mjs
```

Six source/digest/mutation tests and two placement/identity tests PASS. Explicit pins reject promotion, modified source/claims, guessed operands, lost OR alternatives and replaced identity/origin. Independent source/domain and engineering review is required before the separate serialized canonical integration. Even after registration, a genuine eligible registered editorial review is required; none was executed here.

This source slice creates zero canonical records/approvals/releases. Docker, deployment, hosted CI and full-suite PASS are not claimed. Earlier-source hash pins and canonical states are unchanged.
