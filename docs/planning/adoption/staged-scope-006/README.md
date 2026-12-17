# Staged `Scope-006` Adoption Records (`STAGED_AWAITING_OWNER_ADOPTION`)

> **Governance Lock (`INERT` / `WITHHELD`):** All files in this directory are pre-validated adoption templates prepared during Anti1 Phase 5C. They contain `<OWNER_COMMENT_URL_OR_DECISION_PR_PLACEHOLDER>` and `status: "STAGED_AWAITING_OWNER_ADOPTION"`, activate `0` runtime decisions, and leave `docs/planning/adoption/v2/` untouched per [`ownerWave5DecisionPackage.test.mjs`](../../../../backend/test/ownerWave5DecisionPackage.test.mjs).

## Mandatory Two-PR Activation Sequence

1. **Pre-condition:** Explicit written Owner instruction on GitHub (e.g., Issue [#1048](https://github.com/hptbee/b3_tuvi/issues/1048) or dedicated Phase 5C/Scope-006 PR) authorizing the `9` consolidated decisions in [OWNER_DECISION_DELTA_PHASE5C.md](../../../engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md) and [OWNER_DECISION_PACKAGE_PHASE5A.md](../../../engineering/release-preparation/phase5a-authority-and-neon-handoff/OWNER_DECISION_PACKAGE_PHASE5A.md).
2. **Adoption PR A (`docs/planning/adoption/v2/` + `contracts.js` / `authorityV2.js` / `adoptionPins.v2.json`):**
   - Populate `ownerStatement.url`, `adoptedAt`, `reviewedCommit`, and `status: "ADOPTED"` strictly for the explicitly authorized subset of decisions.
   - Materialize validated records into `docs/planning/adoption/v2/` and pin `AUTHORITY_V2.scope-006.json` in `V2_SCOPE_EXTENSIONS` and `adoptionPins.v2.json` (`V3_DOMAIN_AUTHORITY_V2_BASE` stays at `Scope-005` `fd6c5e1ad851531c5b3273fdcfc70be535bb4759` until PR A merges to `main`).
3. **Base-Move PR B (`V3_DOMAIN_AUTHORITY_V2_BASE` Advance):**
   - Advance `V3_DOMAIN_AUTHORITY_V2_BASE` in `publishedAuthority.js` / `v3Runtime.js` to the merge commit of Adoption PR A on `main`, and verify `activeDecisions(cap)` and runtime gates pass.
4. **Independent Editorial Review & Release Registration PR C:**
   - Only after runtime readiness + digest stability are verified, dispatch fresh independent `b3-release-policy/3` `carbon-high-editorial` review on `contentDigest` and register in `v3Inputs.js`.

## Staged Files Index

- [`SCOPE006-FORM.adoption.v2.staged.json`](./SCOPE006-FORM.adoption.v2.staged.json) — `MDC-SCOPE006-FORM/2` (`S6-D2P3-EXT`, `S6-D2P5-HOIHOP`, `S6-D2P7-PREFACE`, `S6-D2P8-OPS`, `S6-D1-MENH`, `S6-D3-NATAL`, `S6-SP01-KONG`, `S6-EXT07-OFFSET`)
- [`D4-SUMMARY.adoption.v2.staged.json`](./D4-SUMMARY.adoption.v2.staged.json) — `MDC-D4-SUMMARY/1` (`D4-SUMMARY-V1`)
- [`D5-MENH-STRUCT.adoption.v2.staged.json`](./D5-MENH-STRUCT.adoption.v2.staged.json) — `MDC-D5-MENH-STRUCT/1` (`D5-MENH-STRUCT-V1`, preserving `D5-S2` borrowing `BLOCKED`)
- [`D7-ASSESS.adoption.v2.staged.json`](./D7-ASSESS.adoption.v2.staged.json) — `MDC-D7-ASSESS/1` (`D7-ASSESS-V1`)
- **Umbrella Staged `ownerInstruction.decisionId`:** `OD-DOM-PHASE5-SCOPE006-01` (binds `OD-DEL-CARBON-PHASE5A-01` + approved `OD-S6-*` / `OD-D4-D5-D7-PUBLIC-SURFACE-01`; covers all `11` decisions [`8 + 1 + 1 + 1`] across the `4` staged adoption templates using normative `statementsAdopted` IDs `S1..S8` / `S1`).
- [`AUTHORITY_V2.scope-006.staged.json`](./AUTHORITY_V2.scope-006.staged.json) — Staged `AUTHORITY_V2.scope-006.json` (`extendsGenesisSha256: a5509d0b...` per `parseV2ScopeExtension`, extending after `AUTHORITY_V2.scope-005.json` `7250ac801a3287b660cc5080c5c94d1340ba3190f262f30df81b73c92a271577`)
