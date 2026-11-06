# Bệnh Phù authored / Quan Phủ blocked — private source cohort

Baseline `82d8f6c1`. [Authored proposal packet](candidates.authored.json) contains one bounded Bệnh Phù draft and one explicit blocked Quan Phủ identity candidate. [Generated handoff](handoff.generated.json) records **1 authored / 1 blocked**, **0 canonical registrations**, **0 editorial approvals**, **0 releases**. All remain PRIVATE, WITHHELD, editorial review NOT_PERFORMED. Every new evidence key is namespaced `LR3-`.

## Bệnh Phù: individually named, source element absent

The [retained Qing table](../../../knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt) L109 reads exactly **病符主病**, “Bệnh Phù chủ bệnh”. Complete LF file and inclusive span hashes are pinned separately. The adverse traditional meaning is retained explicitly and attributed; no type, severity, organ, timing, diagnosis, treatment, or personal prediction is added. The text does not state an element. The record has **no element attribute**, including no inference of Thổ or Mộc from UI color or an unquoted source. Classification remains unclassified; the illness theme remains unfavourable.

Identity uses retained modern locale key `bingfu`: [Chinese](../../../knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/zh-TW/star.ts) L87 gives 病符; [Vietnamese](../../../knowledge/research/fortune/modern-decadal-mutagen/raw/src/i18n/locales/vi-VN/star.ts) L87 gives Bệnh Phù. The actual engine catalog resolves that name to `benh_phu`. These name mappings supply no interpretive meaning.

Placement independently reuses the [F01 audit](../../../knowledge/research/v3-f01-supporting-placement-audit/README.md) and [Tân Biên natal ring passage](../../../knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-bac.txt) L1–12, retained working edition `tan-bien-retypeset-277-cover-1956`, PDF9–10 §8.4. Birth-year-stem Lộc Tồn anchors the sequence; Bệnh Phù is **ordinal8** (Bác Sĩ at0), after Phi Liêm6 and Hỷ Thần7. Dương nam/âm nữ move forward; âm nam/dương nữ reverse. These are placement operands, not meaning conditions. No annual, viewed-year, period, palace, brightness or combination reading is imported.

The Qing [source identity](../../../knowledge/research/juan2-palace/foundational-single-star-packet/source-identity.json) and [provenance](../../../knowledge/research/juan2-palace/foundational-single-star-packet/source-provenance.json) identify the iztro transcription at `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`; complete retained derived LF hash is `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`. Modern name files have [their retained provenance](../../../knowledge/research/fortune/modern-decadal-mutagen/source-provenance.json) and [manifest](../../../knowledge/research/fortune/modern-decadal-mutagen/manifest.json), against which focused tests check their hashes. Qing and software name mappings share repository ancestry, not independent historical corroboration. No image or original edition was inspected here. Historical authentication and rights remain unresolved.

## Quan Phủ: blocked identity, no forced meaning mapping

The [same Qing table](../../../knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt) L110 gives **官府主官符**. Modern locales L91 independently key `guanfu` to 官府 / Quan Phủ. These retained lines are pinned and recorded as candidate evidence. The actual catalog distinguishes **`quan_phu_1ee7` = Quan Phủ** from **`quan_phu_f9` = Quan Phù**.

However, the Tân Biên natal Bác Sĩ ring literally ends **“Đại Hao, Phục Binh, Quan Phù.”** Its last-member ordinal11 cannot establish that the printed Quan Phù is an authenticated alias or error for 官府/Quan Phủ. [F01's preserved source ambiguity](../../../knowledge/research/v3-f01-supporting-placement-audit/SOURCE_RULES.md) L25 is pinned separately as an existing research disposition, not a classical witness. It explicitly keeps the T1 last member SOURCE_AMBIGUOUS, even when two chart branches coincide.

The packet therefore records **BLOCKED_IDENTITY**, `generalMeaning: null`. The candidate's Qing clause is retained as evidence but **not authored as the meaning of the catalog record**. No correction of T1, collapse into a generic ID, or branch-based inference occurs. This is the precise unresolved boundary for the source-profile proposal, rather than a claim that the modern software identity itself is unknown.

## Validation and next evidence

```sh
node scripts/release/prepare-supporting-loc-ring-three.test.mjs
node scripts/release/prepare-supporting-loc-ring-three.mjs --check
npm run docs:links:test
npm run docs:links
```

Tests cover source-comparative literal clauses, keyed identities, retained ordinal8 and the distinct Quan Phủ/Quan Phù catalog entries. Synthetic mutation tests reject source/authentication changes, invented element or disease condition, adverse-polarity removal, annual substitution, identity collapse, false promotion and personal medical predictions. Existing supporting-content schema and regression guards validate the private draft. Source revision and editorial digest remain separate; tests do not provide independent editorial review or release approval.

Next: independent source/domain review of Bệnh Phù's bounded paraphrase and missing element; separate identity adjudication of T1's final member with inspectable edition evidence. Only after applicable source and editorial gates may a future serialized canonical registration be considered. No canonical/shared files, earlier wave files or release artifacts change here. Full backend runtime CI/browser tests are outside this private preparation change; no full F01 PASS is claimed because its historical engine input-pin mismatch remains.

Local results: **5/5 focused tests PASS**, generated handoff check PASS, reused F01 source/hand/inventory checks PASS, documentation link tests and full scan PASS (1,406 Markdown files). Independent source/domain/editorial review remains pending.

## Canonical Bệnh Phù, blocked Quan Phủ

The proposal-stage metadata above remains distinct from canonical registration. The additive integration after [#401](https://github.com/hptbee/b3_tuvi/pull/401), base `3e43411bec669ec4028eef01d172a6ac6bf35991`, adds **Bệnh Phù only** from this packet and Phi Liêm/Hỉ Thần/Phục Binh from the preceding packet. Canonical cohort matching distinguishes the packet's two investigated identities from its one authored record. Quan Phủ remains BLOCKED_IDENTITY and unregistered; no modernization of the printed Quan Phù subject is assumed. Tướng Quân also stays unregistered/source-limited in the other packet.

[Canonical current-content intake](intake.json) binds all four records, exact source revisions, editorial versions, content digests and private review-bundle hashes. Each independently evaluates as **AI_NO_DECISION / WITHHELD**, integrity and regression valid. Zero registered reviews or publication decisions were created. Source authentication and rights remain UNRESOLVED. Future eligible registered reviewers must inspect their exact bundles, not the historical private handoff.

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star phi_liem
node scripts/release/prepare-ai-review.mjs --library supporting --star hi_than
node scripts/release/prepare-ai-review.mjs --library supporting --star phuc_binh
node scripts/release/prepare-ai-review.mjs --library supporting --star benh_phu
```

The cumulative branch contains 34 canonical supporting records and zero RELEASED; main counts are reported independently until merges. All prior 30 records and ledger/artifact entries are preserved. Backend tests separately validate both source-defined natal sequence directions, absent Bệnh Phù element, adverse polarity, forced blocked selection, source pins, duplicate identities, current-digest intake and actual HTTP withholding. React tests use the real HTTP response and existing disclosure; no private draft is a fallback. No Docker, hosted CI, deployment or browser E2E claim.
