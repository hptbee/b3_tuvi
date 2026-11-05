# Hao / Tang Môn / Bạch Hổ — private four-star source cohort

Baseline `674313a2` (2026-11-05). Two bounded authored drafts, two explicit meaning gaps. This adds no formula, canonical identity, review, public permission or release; all four remain **WITHHELD**. Placement verification is separate from meaning verification.

| Star | Existing placement evidence | Meaning disposition |
| --- | --- | --- |
| Đại Hao / 大耗 | Reused F01 `SOURCE_PROFILE_AUDITED`; Tân Biên natal Lộc Tồn ring, ordinal 9 | AUTHORED, bounded `大耗退祖`; retain “thoái tổ”, no amount/event certainty |
| Tiểu Hao / 小耗 | Reused F01 `SOURCE_PROFILE_AUDITED`; same ring, ordinal 3 | AUTHORED but **SOURCE_LIMITED**: exact `小耗錢財` lacks a separate predicate; do not invent loss, preservation or poverty |
| Tang Môn / 喪門 | Reused F01 `SOURCE_PROFILE_AUDITED`; natal birth-year Thái Tuế ring, ordinal 2 forward for both sexes | **SOURCE_LIMITED**: individual table attests Mộc only; general meaning remains null |
| Bạch Hổ / 白虎 | Reused F01 `SOURCE_PROFILE_AUDITED`; same natal ring, ordinal 8 | **SOURCE_LIMITED**: individual table attests Kim only; general meaning remains null |

## Exact source boundary

[Authored proposals](candidates.authored.json) reuse existing frozen files; no transcription is rewritten. Source metadata pins both complete LF file and exact inclusive line range. [Generated handoff](handoff.generated.json) binds Vietnamese content digests and source revisions separately, without claiming registered publication identities.

- Qing [attribute table](../../../knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt):103 gives `大小耗屬火小耗錢財大耗退祖`; :111 `喪門木`; :113 `白虎金`. The two Hao clauses are individually differentiated in one passage, not independent texts. The short Tiểu Hao wording remains incomplete; the draft documents that gap instead of filling it from the name.
- Tân Biên [Lộc Tồn ring](../../../knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt):1–12 supplies birth-stem Lộc Tồn, sex/year-polarity direction and Hao ordinals. [Thái Tuế ring](../../../knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-tue.txt):1–6 supplies birth-year anchor and Tang/Bạch ordinals. These are **natal** rules. No annual, viewed-year or period Hao/Tang/Bạch meaning is imported.
- Existing [F01 placement audit](../../../knowledge/research/v3-f01-supporting-placement-audit/README.md) already independently checks all four. Its Quan Phù/Quan Phủ last-ring identity ambiguity does not change the two earlier Hao ordinals. No new global school default or corrected engine table is adopted here.

The Qing file derives from the retained iztro commit `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`; [existing provenance](../../../knowledge/research/juan2-palace/foundational-single-star-packet/source-provenance.json) says it is reused digital content, not a newly acquired authenticated classical edition. Tân Biên is the retained `tan-bien-retypeset-277-cover-1956` working edition. Neither two files from one lineage nor correct hashes prove independent historical corroboration. Authentication and rights remain **UNRESOLVED**.

## Validation and next evidence

```sh
node scripts/release/prepare-supporting-hao-tang-bach.mjs --check
node scripts/release/prepare-supporting-hao-tang-bach.test.mjs
node docs/knowledge/research/v3-f01-supporting-placement-audit/validate.mjs
node docs/knowledge/research/v3-f01-supporting-placement-audit/validate.test.mjs
```

The helper uses existing supporting-content derivation/schema and regression guards. Static claim/source pins reject identity, source, placement/profile, polarity, missing uncertainty and promotion mutations; editorial changes produce a different digest without changing source identity. Tests are proposal integrity/security controls, not independent editorial approval. Frozen F01 expectations are reused instead of copied into a new formula test. No browser, Docker, deployment or hosted CI claim.

Next: independently inspect a complete original Tiểu Hao entry to resolve the terse predicate; obtain individually attributed natal passages for Tang/Bạch before authoring their meanings. Review the narrow Đại Hao paraphrase against the original source and retain its attribution. Future canonical registration is a separate serialized change, then eligible registered current-digest editorial verification and canonical release evaluation. No eligible review occurred in this cohort. No Thương/Sứ, Agent 1, Mệnh, canonical registry, ledger, reviewer file, release artifact or freeze manifest is edited.

Local verification on the `674313a2` baseline plus this private cohort: proposal tests **6/6 PASS** (direct Node test runner), handoff `--check` PASS, documentation links PASS. Reused F01 `checkSources`, `checkHands` and `checkInventory` PASS. The full frozen F01 `validate.test.mjs` is **61/62, exit 1**: its historical `INPUT_PIN:backend/src/engine/combinationMatch.js` expects `d524b699254af55ed72bc68c8b7f827bc4d4f8d8ea8a27252fc86f285208b758`, while current main has `918b94e606d413faf8c2dda10cb4f1d9c649188723a7b9fadf82c9420c7eafff`. An isolated exact-baseline checkout reproduces the same 61/62 failure. The frozen validator and its pins are preserved; this is not a new cohort regression or a full F01 PASS. No new engine formula or source expectation is inferred from that mismatch.
