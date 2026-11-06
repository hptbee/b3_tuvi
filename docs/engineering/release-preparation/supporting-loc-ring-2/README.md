# Lộc Tồn ring — second private individual cohort

Baseline `4dd6255e` on `a21bd621`. [Four authored proposals](candidates.authored.json) and their [generated handoff](handoff.generated.json) cover individually named Tướng Quân, Phi Liêm, Hỉ Thần and Phục Binh. All remain PRIVATE, **WITHHELD**, **NOT_REGISTERED**, with editorial review **NOT_PERFORMED** and no release permission. No first-cohort file, canonical registry, ledger, formula, runtime, frontend or release artifact changes.

| Catalog identity | Exact Qing table clause | Meaning disposition | Natal Tân Biên ordinal |
| --- | --- | --- | --- |
| `tuong_quan`, Tướng Quân, 將軍 | L104 將軍屬木主威猛欠合 | Mộc; uy mãnh retained; **欠合 unresolved**, full clause retained; SOURCE_LIMITED | 4 |
| `phi_liem`, Phi Liêm, 飛廉 | L106 飛廉屬火主孤 | Hỏa; adverse “chủ cô” retained as cô độc, without importing kinship events | 6 |
| `hi_than`, Hỉ Thần, 喜神 | L107 喜神屬火主喜氣 | Hỏa; favourable hỷ khí, without invented marriage/childbirth conditions | 7 |
| `phuc_binh`, Phục Binh, 伏兵 | L108 伏兵屬火主口舌 | Hỏa; adverse khẩu thiệt retained as điều tiếng/tranh chấp bằng lời | 10 |

## Source and identity limits

All Qing clauses reuse the [retained derived transcription](../../../knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt), complete LF hash `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`. Every exact inclusive line range has its own hash. [Existing source identity](../../../knowledge/research/juan2-palace/foundational-single-star-packet/source-identity.json) and [provenance](../../../knowledge/research/juan2-palace/foundational-single-star-packet/source-provenance.json) identify iztro commit `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`. This is one digital transcription family, without original-edition authentication, image verification or rights clearance. No new acquisition occurred.

Modern names are separately pinned from retained [Chinese locale](../../../knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/zh-TW/star.ts):79–90 and [Vietnamese locale](../../../knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/vi-VN/star.ts):79–90. Matching keys `jiangjun`, `faylian`, `xishen` and `fubing` establish the name correspondence. [Existing provenance](../../../knowledge/research/fortune/modern-decadal-mutagen/source-provenance.json) identifies that same iztro commit; tests compare retained source hashes against its [manifest](../../../knowledge/research/fortune/modern-decadal-mutagen/manifest.json). These software name mappings share repository ancestry with the Qing reproduction: they are not an independent historical witness or meaning authority.

- **Phi Liêm:** the retained [alias map](../../../knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/starAliases.ts):14–22 explicitly distinguishes `Phi Liêm(飛廉)` → `faylian` from `Phi Liêm(蜚廉)` → `feilian`. Only **飛廉**, supported by the Qing clause and natal ring correspondence, is authored. No equivalence with **飛簾** is established, and no 蜚廉 passage is imported. Record aliases stay empty.
- **Hỉ Thần:** the modern `xishen` maps 喜神 to Hỷ Thần; actual engine catalog spells Hỉ Thần and resolves `hi_than`. The same Chinese locale L36 independently identifies `tianxi` as **天喜**, a distinct Thiên Hỷ identity. No Thiên Hỷ meaning, element or placement is imported.
- **Tướng Quân:** 將軍 is not 天相/Thiên Tướng. The complete source clause **威猛欠合** is preserved. “Uy mãnh” stays a neutral descriptive theme; **欠合** remains explicitly disputed, without invented cát/hung interpretation or condition. Both themes carry the uncertainty flag; the record remains SOURCE_LIMITED. The held [single-pass Ming AI transcription](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt) L156 reads `將軍屬木主威猛欠和`. Its line and complete file are pinned separately as **UNVERIFIED_AI_COMPARISON_ONLY**. The header claims Ming NAJ 子060-0001, 冊1 frame84 R column5; no image was reinspected here. The visible disputes section retains this comparison without treating “欠和” as an authenticated correction or resolution of Qing “欠合”.

Placement reuses the existing [F01 supporting audit](../../../knowledge/research/v3-f01-supporting-placement-audit/README.md) and [Tân Biên natal ring passage](../../../knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt):1–12, PDF 9–10 §8.4, retained working edition `tan-bien-retypeset-277-cover-1956`. Birth-year-stem Lộc Tồn anchors the ring; dương nam/âm nữ move forward, âm nam/dương nữ reverse. Ordinals 4/6/7/10 come from the listed order. This placement evidence supplies no meaning or new school adoption. Quan Phù/Quan Phủ is excluded.

The individually named table supplies general short clauses only. No palace, brightness, sex or co-star meaning condition is present; none is invented. Adverse “cô” and “khẩu thiệt” remain in their own sections and themes. No annual/view-year, period or combination reading is transferred. Lack of further adversity in the retained clauses does not establish an absence of adverse traditions. Other Tân Biên interpretive variants have not been adjudicated here. Elements derive from the exact clauses, never UI color.

## Verification and next evidence

```sh
node scripts/release/prepare-supporting-loc-ring-two.test.mjs
node scripts/release/prepare-supporting-loc-ring-two.mjs --check
npm run docs:links:test
npm run docs:links
```

Focused tests distinguish source-comparative literal clauses and keyed name mappings from synthetic engineering mutations. They reject identity substitution, dropped 欠合 uncertainty, adversity/polarity changes, invented annual scope, metadata/authentication tampering and false promotion. Existing content schema and regression guards run without registration; editorial rewording changes the content digest while source revision remains stable. This is proposal integrity, not independent editorial approval. No browser tests or backend runtime CI are needed for these private preparation files. A full F01 validator PASS is not claimed; its historical engine input-pin mismatch remains outside this batch.

Next evidence: collate **欠合** against an inspectable original edition or attributable commentary before completing Tướng Quân meaning; independently review each current-digest Vietnamese paraphrase; inspect complete individual natal entries for contextual/adverse variants; settle rights and historical authentication. Any later canonical registration and eligible editorial review are separate gates. No review has been performed in this cohort.

Local verification: **5/5 focused tests PASS**, generated handoff check PASS, reused F01 source/hand/inventory checks PASS, documentation link tests and full scan PASS. No eligible editorial review or publication approval occurred.

## Canonical integration boundary

The source-only preparation above is a non-granting historical proposal stage. The cumulative canonical follow-up after [#401](https://github.com/hptbee/b3_tuvi/pull/401) registers **only Phi Liêm, Hỉ Thần and Phục Binh** from this exact pinned packet. Tướng Quân stays private, SOURCE_LIMITED, with the complete 欠合/欠和 uncertainty; it is not in the canonical identity list. The fixed descriptor selects the three eligible identities and requires their explicit bounded-source-ready disposition. Tests reject an attempt to register Tướng Quân through that selector.

Source keys `LR2-BAC` preserve the original source bytes while avoiding collision with an older canonical definition. The packet's remaining source metadata stays private; neither the blocked Tướng Quân draft nor its source text is a public fallback. All meanings preserve the original favourable/adverse polarity. There is no executable combination, annual profile, diagnosis, synthesis or permission inference.

The fourth source-ready record in this integration is [Bệnh Phù](../supporting-loc-ring-3/README.md). The four canonical current-content identities, digests and bundle hashes are in its [intake](../supporting-loc-ring-3/intake.json). All remain WITHHELD, with empty review decisions and unresolved source authentication/rights. No registered editorial review was executed. Independent source/domain reviews found no HIGH/MEDIUM; engineering review and exact test evidence are recorded in the PR. Neither constitutes a registered release approval.
