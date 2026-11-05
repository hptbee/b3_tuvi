# Cohort C — two individual drafts, eight explicit source boundaries

Baseline main `2118c710`. New cohort only: Long Trì, Phượng Các, Thai Phụ, Phong Cáo, Đường Phù, Hoa Cái, Địa Giải, Thiên Giải, Thiên Đức and Nguyệt Đức. Existing Agent 2, earlier Agent 1 and Claude content is unchanged.

| Stars | Existing natal placement evidence | General meaning disposition |
| --- | --- | --- |
| Đường Phù | T1 §8.17, reverse eighth inclusive position from natal Lộc Tồn | Individual §3.40 draft; favourable dignity/career/property **and Hổ same-palace adverse imprisonment condition** retained |
| Hoa Cái | T1 §8.30 birth-year triads | Bounded individual §3.44 draft; favourable status/career and adverse **Mộc/Riêu hội hợp** retained |
| Long Trì / Phượng Các | T1 §8.9 year count | SOURCE_LIMITED: shared §3.33 general attribution |
| Thai Phụ / Phong Cáo | T1 §8.19 hour count; separate Văn Khúc-relative statement | SOURCE_LIMITED: shared §3.38; adverse ostentation and favourable credentials both remain relevant |
| Địa Giải / Thiên Giải | T1 §8.18 lunar-month counts | SOURCE_LIMITED: grouped §3.47; cannot borrow Giải Thần's individually named adverse palace clause |
| Thiên Đức / Nguyệt Đức | T1 §8.14 birth-year counts | SOURCE_LIMITED: shared §3.48; small-illness wording is not universal cure; temporal profiles stay separate |

[Authored records](candidates.authored.json) reuse the supporting library's existing editorial/content shape. [Generated handoff](handoff.generated.json) contains proposed content/source digests, no registered approval. [Eight blocked records](blocked.authored.json) keep separate catalog identities and null general meanings. No Han spelling or alias is invented from an office title, a formation nickname or the Vietnamese name. Catalog element metadata is unknown for both drafted stars; retained Mộc/Kim values are explicitly from Tân Biên, never STAR_COLORS.

## Source capture and limits

The [Tân Biên working-edition PDF](https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf) is inspectable through the web PDF text reader. [Acquisition metadata](acquisition.json) records literal LF captures, exact file/span hashes, physical pages and parser line maps. The two bounded captures total **82 words**. Hoa Cái's file is explicitly noncontiguous: original parser lines1362/1363/1364/1367; it does not pretend to contain the full entry.

The PDF's historical registry hash is metadata only, not a new whole-PDF rehash. No original-image comparison occurred. Correct capture hashes prove retained-text integrity, not authenticity or independent historical corroboration. Both source authentication and rights remain UNRESOLVED. The working edition is one source family, not multiple independent witnesses.

Hoa Cái's full entry also has a source-defined Tứ Linh reference and a Mệnh clause with literal token **Tấn**. [Private future locators](future-context.authored.json) preserve those and other directly located contextual statements without normalizing Tấn to Tấu, guessing token bindings or activating P2/P3. The L1 draft explains this bounded scope. Neither a conjunction/disjunction nor the geometry of hội hợp is inferred. Adverse sexual-character wording stays conditional and attributed; it is not deleted or generalized into an unconditional personal trait.

For Đức, the retained Ming temporal passage uses viewed-year 太歲 and a different Nguyệt Đức anchor; the natal T1 Dậu/Tị birth-year rule is not an alias. For Thai/Phong, the source's methods remain separate. School/profile differences are not adopted globally. Classical ministerial 台輔 and a formation called 華蓋 do not automatically establish the corresponding individual stars.

## Verification and next step

```sh
node scripts/release/prepare-supporting-cohort-c.mjs --check
node scripts/release/prepare-supporting-cohort-c.test.mjs
node backend/test/supportingCohortCPlacement.test.mjs
```

Six source/shape/digest/adversarial tests and two direct-engine placement controls pass locally. Source expectations are independent T1 counts/literal cells, not production tables. Existing F01 K/N source pins, hand controls and inventory are reused and pass; their full historical validators are not claimed as rerun or PASS. No formula changes or broad placement re-audit occurred.

Independent source/domain review supports the two bounded individual drafts as inputs to **WITHHELD additive registration**, with the capture limitations above. This is not a registered editorial review. The pure preparation helper pins all claims/source metadata and blocked/future/acquisition sidecars; it rejects promotion, source changes, guessed operands and dropped adverse claims. Wording revisions alter the proposed digest and still require genuine review.

This source PR adds **zero canonical records, approvals or releases**. Next is separately serialized canonical registration for the two source-ready drafts, exact-current review bundles and actual API/client/React withholding tests. Other eight stars need individual attribution/source resolution before authoring. No 10×12 matrix, interaction executor, temporal interpretation, Docker, deployment or hosted-CI claim.
