# Khôi–Việt C1 — one private general-meaning proposal

Baseline main: `54e7189a` (merged #369/#370). This is **one pair-level research/editorial proposal**, not two independently supported star meanings. It changes no source packet, current record, V3 registry, reviewer, ledger, release artifact, placement formula or runtime. Agent 1's Xương/Khúc handoffs and Claude's Mệnh work remain untouched.

[Candidate](candidate.authored.json) reuses the existing supporting V1 identity/evidence, classification, attributes, themes, conditions, disputes, exclusions and Vietnamese editorial fields. The small proposal envelope explicitly records `publicationIdentity:null`, `BLOCKED_PAIR_CONTRACT`, source-visible authorship, approval NONE and WITHHELD. It is **not** a canonical library schema adoption, a registered review bundle or an executable interpretation. Individual-star scope cannot be inferred from a pair claim.

## Evidence and meaning

| Evidence | Retained scope and limitation |
| --- | --- |
| Qing Toàn Thư quyển II L85–86 | Pair classified auspicious and Hỏa. No guessed Lục cát group, brightness or new engine alias. |
| Same quyển II L448–451 | Pair entry: conditional scholarly distinction, intelligence/conduct, adverse literary restriction with retained teaching role; the gender-conditioned historical exception is preserved. Temporal parts remain excluded. |
| Qing quyển III L491–496 | Additional pair clauses; adverse chronic-illness wording with explicit sát scope is retained as source-attributed, non-diagnostic prose. Formation/interaction execution remains excluded. |
| Ming frame82L transcription L142–144 | Classification parallel only; AI image transcription, not authenticated corroboration. |
| Tân Biên §8.10 vs modern setup | Canh Ngọ/Dần vs Sửu/Mùi; Tân agrees Ngọ/Dần. Preserve variant, no placement default change. |

All exact paths, inclusive line ranges, LF-span/full-file hashes and family classes are in the candidate. Qing quyển II and III are one textual tradition, not independent classical corroboration. No source image authentication or rights clearance is claimed.

The Vietnamese draft retains both favourable and unfavourable meanings. It does not soften “không thành văn chương tú sĩ” into guaranteed success, omit its retained teaching possibility, erase the source's conditional adverse illness wording, or turn historical female/marriage language into a personal promise. It explicitly leaves unresolved whether a shared pair statement requires one star, both, or some relationship: **no predicate AST is created**. No score, net polarity, formation result, temporal reading or generalized synthesis is produced.

## Reproduce and hand off

```sh
node scripts/release/prepare-supporting-pair-proposal.mjs --check
node backend/test/supportingPairProposal.test.mjs
```

The bounded existing-style preparation script uses strict JSON parsing, fixed source identities/ranges, exact locator verification, existing `buildSupportingPublicContent`/content-shape validator and canonical digest serialization. [Generated handoff](handoff.generated.json) binds source revision, editorial version, derived content digest and complete proposal digest. `proposalDigest` is private integrity metadata, **not** a new publication identity or approval mechanism. Changing content/source/scope invalidates that handoff. The handoff contains no full research bundle.

Next: review the source scope, then resolve the already recorded need for a pair-compatible identity contract through a separate legitimate decision. Only after compatible canonical registration may tooling create a genuine current-content bundle for an eligible registered editorial reviewer. Neither this draft nor a source/code review may be copied into a registered approval. Source authentication and rights stay UNRESOLVED.

## Counts and boundaries

- General records authored in this cohort: **one pair proposal**, not two canonical star records.
- Canonically VERIFIED / editorially approved / RELEASED additions: **0 / 0 / 0**.
- Existing general supporting library stays **12 prepared, 0 released**.
- Existing V3 release artifact stays **23 released / 29**, six withheld.
- No public route or frontend import is added. Runtime still does not recognize this proposal or its two stars as publishable supporting knowledge records.

## Local checks and independent review

Four canonical-runner files (`supportingPairProposal`, `supportingStarContent`, `supportingStarRelease`, `supportingStarRoutes.integration`, under `backend/test/` with `.test.mjs`): **32 tests PASS, exit 0**, two-worker pool **8.716 s**. Seven new focused tests include source/identity mutations, absent or malformed claim locators, forged witness classes, changed editorial/source digests, canonical nonadmission and repeatable safe generation with symlink/dangling-link/hardlink/ancestor controls.

Preparation `--write` then `--check`, existing `supporting-stars-v1/validate-supporting-stars.mjs`, research integrity/freeze, main/supporting and V3 release builders `--check`, accepted-base ledger checks, documentation links and whitespace: **PASS, exit 0**, on the baseline above plus this proposed tree. No canonical release file or historical source bytes changed. Full backend/frontend, browser E2E, hosted CI and Docker/deployment were not run; the latter remain deferred.

Independent source review corrected the precise 宰相婦 rendering to attributed “vợ tể tướng” and clarified unresolved one-versus-both scope. Independent code/security review found and verified fixes for source-family/witness spoofing, missing or malformed per-claim evidence, and dangling output symlinks. Every source now has an exact class tuple, every sourced claim has strict matching locators, and writes use exclusive staging plus atomic replacement. Follow-up source/security reviews and seven focused tests passed; no remaining confirmed HIGH/MEDIUM finding. These reviews are engineering/source checks, not registered editorial approval or source authentication.
