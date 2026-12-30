# Decision Contract — `MDC-LEVELC-MAJOR/2` (`MAJ-LEVELC-DFR/2`) — Major Controlled `derived_fallback` Regime

- **Contract ID:** `MDC-LEVELC-MAJOR/2` (`adoptionName: "MAJ-LEVELC-V2"`)
- **Decision Spec:** [`levelc-major-decisions.v2.json`](./levelc-major-decisions.v2.json) (`id: "MAJ-LEVELC-DFR/2"`, LF SHA-256 `6e485d426a3d4dc61a3b8da2ed231a391b161dd16ff2f9c94b1edacfe9a1455d`)
- **Supersedes (upon active adoption, overlapping major cells only):** [`MDC-LEVELC-MAJOR/1`](../contracts-2026-12-07/DECISION_CONTRACT_LEVELC_MAJOR.md) (`MAJ-LEVELC-DFR/1` stays active for uncovered major cells where `authorizedExplicit.length === 0`)
- **Authority Lane:** `AUTHORITY_V2` (`AUTHORITY_V2.scope-009.json`, Commit 2)
- **Delegation Reference:** [`OD-DEL-CARBON-PHASE13-01`](../OD-DEL-CARBON-PHASE13-01.decision.md) (`OWNER-DELEGATION-2026-12-30`, `AI_DELEGATED_DOMAIN_DECISION`)
- **Primary Analysis:** [`PHASE13-SCOPE009-CONTRACTS.primary-analysis.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.primary-analysis.md) (`agentId: a778130b6f994671a`, `conversationId: c756eff2-3076-4385-8741-cb3ea950c74a`, LF SHA-256 `f04b6cac13a0a643903caa112f48b880b1a39ae8f105778b89bd88f65db23131`)
- **Independent Adversarial Review:** [`PHASE13-SCOPE009-CONTRACTS.adversarial-review.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.adversarial-review.md) (`agentId: a474f78c0e8d4e9b5`, `conversationId: d8041991-2038-4aa3-9733-00949897e645`, LF SHA-256 `971ea039a889d1b35be494ebde769fae5d8cd80320a931d701d730c85f4bd1f5`)
- **Governance Status:** `PROPOSED_AWAITING_OWNER_MERGE_TO_MAIN` · `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `expertVerified: false` · `claimedReleasedDelta: 0`

## Normative Statements (`S1`–`S4`)

### `S1` -> `MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01` (Runtime `derived_fallback` Predicate)
- Authorizes serving one of the `8` existing `MAJOR_LEVELC_DERIVED_UNIT_IDS` `:1` cards under typed runtime regime **`derived_fallback`** (`explicitRulePresent: false`) on an overlapping major `star×palace` cell if and only if:
  1. All `4` `MDC-LEVELC-MAJOR/2` decision keys (`#OD-MAJ-FALLBACK-01`, `#OD-MAJ-FALLBACK-PEER-01`, `#OD-MAJ-FALLBACK-CLEANROOM-01`, `#OD-MAJ-FALLBACK-NEGCTRL-01`) are active in `AUTHORITY_V2` (`majLevelC2Active === true`);
  2. The cell's `:1` card satisfies `S3` below; and
  3. On the cast chart, `explicitResults.length > 0 && explicitResults.every(r => r.conventionFree === true && r.result === 'DOES_NOT_APPLY')`.
- In `v3Runtime.js`, if `majLevelC2Active === false` on an overlapping major cell (`authorizedExplicit.length > 0`), `:1` fallback MUST remain suppressed fail-closed (never falling back to `MDC-LEVELC-MAJOR/1` `derived_rule`).

### `S2` -> `MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01` (`formation_peer` Non-Suppression & Consumer Alignment)
- Preserves `isFormationRecord` / `formation_peer` non-suppressing coexistence (`peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false }`).
- Post-base-move implementation (`P13E-01`) aligns all `9` backend consumers (`v3Runtime.js`, `derivedMajorBasis.js`, `releasedSynthesisSections.js`, `temporalNatalOverlay.js`, `sharedTemporalDisplay.js`, `deepStarPalaceInteractions.js`, `supportingExp4Prepared.js`, `check-v3-reachability.mjs`, `check-v3-prose-hygiene.mjs`) so major `derived_fallback` never enters `explicitCellKeys` and is tagged with `MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01`.

### `S3` -> `MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01` (Pure Zero-I/O `v3Policy.js` Per-Cell Truthfulness Gate)
- `v3Policy.js` remains a pure, zero-I/O, zero-Git artifact evaluator (`buildV3Release.mjs`) and is **untouched** during Scope-009 Adoption PR A and Base-Move PR B so `MAJOR_LEVELC_OVERLAP_HELD` keeps `P2:thien_phu:phu_the:2` `WITHHELD` (`claimedReleasedDelta === 0`).
- Post-base-move (`P13E-01`), `v3Policy.js` lifts `MAJOR_LEVELC_OVERLAP_HELD` strictly **per cell** only when that cell's `:1` record in `packet`:
  1. is `eligible === true`,
  2. has moved off all `8` frozen pre-fallback `contentDigest`s (`e8efaa4a0922...`, `6b1b8ff6c50e...`, `30728bf97d6b...`, `09f806c812f8...`, `3a5e0a696a95...`, `9768c0dbabfa...`, `bbe70b161518...`, `bfc753f52840...`) via an AI-reviewed post-QA concise complement revision (`< 600` words, clean-room `OD-SRC-TB-01`, `OD-INTERP-01/02`, `Rule G`, zero numeric scoring, fresh `b3-release-policy/3` review), AND
  3. has **zero** absence-claim regex match across **all** `servedTexts(pc)` (including `conditionVi`, `sourceExplanationVi`, `paragraphs`, `summaryVi`, `exclusionVi`, `relationNoticeVi`).

### `S4` -> `MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01` (Negative-Control Exclusions)
- Unconditionally blocks `derived_fallback` whenever any authorized explicit major record on the cell returns `EXCLUDED` (even convention-free), `undetermined` (including `EX-1` / `CO-1`), `CONTESTED`, `UNRESOLVED`, or `not_evaluable`; preserves truthful `no_applicable` / `not_evaluable` responses.

## Explicit `leftUnresolved`

- Unrevised `:1` major Level-C cards still carrying pre-fallback digests or absence claims.
- All `9` non-delegable external holds (`OD-SRC-TB-01`, `GATE-PLATE-NAJ-03`, `OD-RIGHTS-WIKISOURCE-02`, `GATE-HIST-AUTH-04`, etc.).
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.
