# First V3 release-candidate preparation pilot

Base main `7ad247e0bc02df265b2fb79cb0651026ce74e85c`, after #221. Target: **P2:tham_lang:phuc_duc:2** only. Codex hptbee prepares source/editorial/release-integration evidence; Codex phuontun independently owns P5 and eventual runtime adapter work. This packet changes only its new directory and append-only freeze registrations. No interpretation is published and no canonical identity, approval, release permission, reviewer or ledger entry is created.

The draft preserves *Toàn Thư*'s adverse Liêm–Tham/Phúc Đức clause `廉貞同福薄` (“phúc mỏng”), all cohost/palace conditions, no stated exclusion, source attributes, relation scope and provenance limits. Versioned Vietnamese default wording and optional source explanation are mapped sentence by sentence. Full source line, heading and bounded context are supplied, with hashes and exact source edition. No new favourable conclusion, scope choice or historical authenticity is invented.

## Outcome

- No compatible existing publication identity: the canonical CSI-v1-tu_vi-phuc_duc-08 shares J2:800 but represents a different favourable Tử Vi/Tham Lang clause. General-star records and legacy claims are also incompatible. A complete explicit identity/token/digest **proposal** is supplied; adoption/registration remain pending.
- Current real V3 evaluation: Ref001 APPLIES; existing synthetic `no_cohost` negative DOES_NOT_APPLY. Missing-hour metadata is rejected at preparation, not falsely counted as an actual UNRESOLVED/NOT_EVALUABLE unit witness. #217 placement evidence is reused within its declared limits.
- Existing public contextual runtime still has zero released interpretations. A forged target item is denied; actual public-app normal/query/extra-field requests remain `none_released`, and six private/research paths return404. No release runtime is injected and no database initialized. This is a local route probe, not a deployed frontend/nginx certification.
- Existing tools reject preparation of this unregistered target. The proposed family/definition/content digest is not an existing governance contentDigest; policy3 criteria can be reused after a reviewed family base/adapter is implemented. No bypass is demonstrated as success.
- Two optional next units are inspected but not added to the editorial cohort. No480-row inventory or full P2 source corpus is duplicated.

Read [CANONICAL_IDENTITY_MAPPING.md](CANONICAL_IDENTITY_MAPPING.md), [EDITORIAL_CANDIDATE.md](EDITORIAL_CANDIDATE.md), [SOURCE_FIDELITY_REVIEW.md](SOURCE_FIDELITY_REVIEW.md), [RELEASE_GOVERNANCE_GAP_ANALYSIS.md](RELEASE_GOVERNANCE_GAP_ANALYSIS.md), [READINESS_CHECKLIST.md](READINESS_CHECKLIST.md), [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) and [REVIEW.md](REVIEW.md). Machine-readable [candidate.json](candidate.json), [review-input.json](review-input.json) and authored source/sentence/identity records supply compact target references. Input manifests pin prior research, canonical governance and actual inspected implementation bytes.

## Reproduce

Node24, offline source/contract checks:

```sh
node docs/knowledge/research/v3-p6-release-candidate-pilot/build.mjs --check
node docs/knowledge/research/v3-p6-release-candidate-pilot/validate.mjs
node --test docs/knowledge/research/v3-p6-release-candidate-pilot/validate.test.mjs
```

Live read-only probes need the existing locked backend dependencies, including Ajv8.20.0. They resolve installed dependencies through Node registerHooks; they do not install packages, write backend/node_modules, alter runtime files, inject a released runtime or persist birth data. Default is this checkout's backend; in this cloud worktree the already-installed shared dependency directory was passed explicitly:

```sh
node docs/knowledge/research/v3-p6-release-candidate-pilot/probe.mjs --dependency-root /workspace/b3_tuvi/backend
node docs/knowledge/research/v3-p6-release-candidate-pilot/probe-public.mjs --dependency-root /workspace/b3_tuvi/backend
node docs/knowledge/research/v3-p6-editorial-presentation/capture-release.mjs
node backend/scripts/buildStarRelease.mjs --check
node backend/scripts/buildContextualRelease.mjs --check
node --test backend/test/contextualRelease.test.mjs backend/test/starRuntimePackaging.test.mjs
```

Missing dependencies are an inability to replay, not a passing live test. Offline validation checks captured receipts and pinned sources; it does not claim to rerun the server. The public probe binds an ephemeral loopback port with the normal default app and closes it afterwards. Existing policy/security tests use clearly labelled in-memory synthetic release fixtures, not real pilot approvals. No browser E2E is run for this research-only packet.

Supported readiness: RESEARCH_READY, EDITORIAL_DRAFT_READY, REGISTERED_REVIEW_PENDING, RUNTIME_ADAPTER_PENDING and PUBLICATION_NOT_AUTHORIZED. Identity mapping is proposed, not adopted. No new per-record owner-approval gate is imposed; policy3's automatic release criteria remain unchanged. Rights/source authentication remain UNRESOLVED; only an actual owner record can change them, and this packet does not do so. Independent pre-release assessment is not registered release review or expert approval. Follow the [canonical append-only freeze procedure](../../../../scripts/research/README.md). No auto-merge.
