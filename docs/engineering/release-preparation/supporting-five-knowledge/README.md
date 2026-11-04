# Five-star general knowledge — private, digest-bound proposals

Base: placement/source PR #374, commit `a8a7f0f1197889eb528ead5d54e8e6e71fe54cdc`, from main `b13363d364e0e0676dc56b04206e0019916d5d53` (merged #368–#372). This follow-up concerns only Hình, Diêu/Riêu, Đào Hoa, Hồng Loan and Hỷ. No other-agent meaning, frozen packet, reviewer, ledger, release artifact or production runtime is modified.

[Five drafts](candidates.authored.json) reuse supporting V1 record/content fields and its pure content derivation/validator. They are **proposals**, not an adopted library schema or current-content registered review bundles. Exact digests, source revisions and editorial versions are in the [handoff](handoff.generated.json). `proposalDigest` binds the private definition; it grants no publication identity or authority.

| Star | Identity / placement | General source coverage | Authored / technical boundary | Registered editorial / public |
| --- | --- | --- | --- | --- |
| Hình | 天刑; placement verified in #369/#374 | Retained pinned Qing Q&A; T1 comparison remains remote observation | Vietnamese draft; local core/hash/shape checks pass. Source-grade difference and unclear 三不子兮 remain open. | NOT_PERFORMED / WITHHELD |
| Diêu/Riêu | 天姚/Thiên Diêu explicit modern bilingual profile; T1 Riêu correspondence, not Y | Retained pinned Qing Q&A | Vietnamese draft; local core/hash/shape checks pass. 六合重逢, 雙魚 and 善顏色 unresolved; no invented meanings or predicates. | NOT_PERFORMED / WITHHELD |
| Đào Hoa | Placement verified; global Han alias OPEN (modern 咸池 is called Hàm Trì) | Retained element header; general §3.36 only remote observations under shared Đào–Hồng heading | **SOURCE_LIMITED**. Draft/shape/hash checks are not original-source verification. | NOT_PERFORMED / WITHHELD |
| Hồng Loan | 紅鸞, source-bound year placement verified | Same shared §3.36 scope; element header retained | **SOURCE_LIMITED**. Preserve original OR, sex and adverse branches; do not assert uniquely individual attribution. | NOT_PERFORMED / WITHHELD |
| Thiên Hỷ | 天喜; opposite-Hồng placement verified | Own bounded T1 first favourable bullet | Short independent draft, local core/hash/shape checks pass; do not borrow adverse clauses or extend to the unretained next bullet. | NOT_PERFORMED / WITHHELD |

All five remain **AUTHORED private proposals**. Newly canonical VERIFIED / editorially approved / RELEASED: **0 / 0 / 0**. There are three retained original-text meaning cores and two observation-derived source-limited drafts, not five completed canonical records. Source authentication and rights remain UNRESOLVED for every source.

## Fidelity and exclusions

Hình retains the monk/Daoist exception and severe cô hình/yểu/bần wording, alongside its conditional favourable branch. Its 天喜神 epithet does not merge its identity with Thiên Hỷ. Diêu retains harsh source language, adverse conditions and favourable source branch qualifications without predicting illness/death or assigning moral facts to a reader. No original term is guessed into a new operand.

Đào/Hồng's shared heading is not two independent witnesses. The source's Đào **OR** Hồng is not changed to AND. Unretained source material, including severe sex-qualified and adverse branches, is explicitly a blocker rather than being silently dropped from a supposedly complete record. The [remote notes](evidence/t1-observations.txt) are **AI observations, not original text**; their hash cannot establish source meaning. They cannot be promoted into an original witness by changing a flag.

The five stars are not merged into generic “đào hoa.” Conditions are source prose only; there is no executable condition AST, new combination, palace matrix, brightness profile, formation, temporal reading, score or synthesis. Unsupported dipper/transformation/element/classification fields remain absent or unclassified.

## Reproduce

```sh
node scripts/release/prepare-supporting-five.mjs --check
node backend/test/supportingFiveKnowledge.test.mjs
# Regenerate metadata only, never a registered review or release artifact:
node scripts/release/prepare-supporting-five.mjs --print > docs/engineering/release-preparation/supporting-five-knowledge/handoff.generated.json
```

The bounded preparation tool checks strict identities, every claim locator and source pin/class, canonical content shape and digests. It rejects unrelated but correctly hashed meaning citations, changed source/class, cross-star aliases, invented adverse Hỷ themes, scope activation and forged approval status. The CLI is read-only; stdout contains metadata only.

## Next work and registration boundary

1. Materialize and independently compare sufficient original T1 §3.31/3.32/3.36 material; retain the exact shared scope, explicit OR, sex and severe qualifications. Current PDF raw bytes were not freshly hashed and no image authentication is claimed.
2. Resolve Đào Hoa's Han/profile correspondence and individual attribution. Preserve Riêu/Diêu's school naming and unknown readings. General source prose does not authorize adopting D-1/D-6 brightness.
3. Reconcile a separate additive registration for evidence-ready records. The frozen 12-record packet cannot be edited; existing record revisions patch wording of existing records, not new identities/source claims. This cohort does not smuggle five drafts into that mechanism or invent a replacement governance framework. An integration change must preserve all old digests and shared concurrent work.
4. After legitimate canonical registration, generate fresh canonical current-content bundles and obtain a genuine eligible registered editorial review. These private proposal digests/reviews are not transferable approvals. No registered reviewer run was performed here.

Canonical supporting library stays **12 prepared / 0 released**; V3 stays **23/29 released**, six withheld. Docker/deployment/hosted CI remain DEFERRED. No full-suite, E2E or deployed-product claim.

## Local verification and reviews

Four registered backend files (`supportingFiveKnowledge`, `supportingStarContent`, `supportingStarRelease`, `supportingStarRoutes.integration`, suffix `.test.mjs`) passed **32 tests, exit 0**, bounded pool **8.204 s**. The seven new tests cover exact/malformed/unrelated source locators, cross-star identity/alias substitution, observation promotion, digest changes, non-granting states and retained adverse/favourable source conditions.

Preparation `--check`, research integrity/freeze, both main/supporting and V3 builders `--check`, accepted-base ledger, documentation links and whitespace: **PASS, exit 0**. No canonical record or frozen-source byte changed. Full backend/frontend/browser suites and Docker/hosted checks were not run.

Independent source/domain review corrected two MEDIUM fidelity issues: the explicit monk/Daoist exception in Hình and the listed-branch/unresolved-Song-Ngư scope of Diêu's favourable verse. A follow-up independently passed seven tests and found no remaining HIGH/MEDIUM. Independent engineering/security review corrected two MEDIUM provenance issues: valid-but-unrelated meaning citations and cross-star Han/alias substitution. Exact bounded maps and negative tests now enforce both; follow-up review passed. These reviews do not supply registered editorial approval or historical source authentication.
