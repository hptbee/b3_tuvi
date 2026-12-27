# Wave 9B Conditional Activation Readiness Package

> **GOVERNANCE LOCK (`INERT` / `WITHHELD`):**
> - `status: "INERT"`
> - `publication: "WITHHELD"`
> - `editorialRelease: "WITHHELD"`
> - `sourceAuthentication: "UNRESOLVED"`
> - `rights: "UNRESOLVED"`
> - `expertVerified: false`
> - `claimedReleasedDelta: 0`
> - `activationStatus: "ACTIVATION_BLOCKED_PENDING_OWNER_GITHUB_DELEGATION_AND_TWO_PR_AUTHORITY_V2"`
>
> Baseline reference (read-only): `anti1-w9-baseline` at commit `559f8e4d526856a90849035ecbdcdee5ab6d3132` (`V3_DOMAIN_AUTHORITY_V2_BASE`: `fd6c5e1ad851531c5b3273fdcfc70be535bb4759`, `v3-release.v1.json` LF SHA-256 `b4faf5b7a1526a962e28d309c5f506c9c5562db6760fa92a892e602ca77a6b90`, `ai-release-ledger.json` LF SHA-256 `f6902ec0b3c2d029bf9e17429b12e7f04882e6cc25c8ce8839f202dd56ac0b43`). Zero runtime code, release ledgers, adoption pins, or immutable historical files were modified.

## Package Contents

| Artifact | Purpose | Key Verified Facts |
| :--- | :--- | :--- |
| [`ws01-mdc-levelc2-readiness.v1.json`](./ws01-mdc-levelc2-readiness.v1.json) | `MDC-LEVELC/2` (`SUP-LEVELC-DFR/2`) derived-fallback readiness | `39` overlapping `:1` cards (`37` shadowed + `2` EXP-4: `huu_bat:menh:1`, `ta_phu:no_boc:1`), all `39` matched against live `v3-release.v1.json` (`100%` contain `"không ghi câu luận trực tiếp"`). Lists all checklist files + **3 extra missed consumers** (`ChartPrintSummary.jsx:103`, `ChartReadings.jsx:123,127`, `supportingExp4Prepared.js:98,429,447`) and post-#1144 line refs (`readingLayers.js`, `ElevenLayerReadingHub.jsx`, `StarPalaceLayers.jsx`, `hubHelpers.js`, `v3Runtime.js`). Includes exact strict fallback predicate + 12-case negative-control matrix. |
| [`ws07-scope006-formation-matrix.v1.json`](./ws07-scope006-formation-matrix.v1.json) | `Scope-006` 29-formation readiness matrix | `scope006-formation-decisions.v2.json` LF SHA-256 `cce01a6fd020122075f06984544d1a746deb62bef7ebe86d0d91eb394ccd5aba`. **`29/29` `canonicalDefDigest` verified** against live formation catalogs (`15` Cat-B delegated + `14` Cat-C Owner-gated). Upper ceiling `<= 38` (`10 + 28`, `combo_25`/`FD-P3-25` stays `CONTESTED`/`UNRESOLVED`); Cat-B only `<= 25`. Tracks closed fixes (`leaves.js`, `v3ChartReadings.js`) and remaining Gate-2 items (`dinggui-08` `CW-62`, `dingfu-03` v2 re-pin, `v3PublicInterpretations.js` `validLifecycle`, `NEON-P5C-02/04/05`, `P2:liem_trinh:quan_loc` Han check, `formulaV1.mjs` slug mapping). |
| [`ws08-f12-and-exp4-readiness.v1.json`](./ws08-f12-and-exp4-readiness.v1.json) | `F12` transcript-provenance & `EXP-4` readiness | `REVISIONS-48.staged.json` LF SHA-256 `e01ccc1cb3cd3fe97a145106d47fb96ea53f80db1a3fe68ad7fe2090ac4d9c92`. Audits **`12` staged editorial reports** (`10` PR `#1109` base [`8` approved, `2` rejected] + `2` WS2 `+r1` approved), **`12/12` disjoint reviewer sessions**. Stage 1A (`7` non-EXP-4) vs Stage 1B (`3` EXP-4); isolated replay projection `1,236 → 1,243 → 1,246`. Live V3 AI review audit: **`0/1,657`** total (`0/1,400` `carbon-high-editorial`) carry `req_*` API request IDs. References `RELEASE_GOVERNANCE_V2.md:196,282,283` (`L196` = `OD-REL-01`, `L282` = `Provenance evidence / AI_PROVENANCE_EVIDENCE_MISSING`, `L283` = `Separate changes`; `L278` = step 0 profile registration, `L280` = step 2 review). |
| [`ws11-f5s1-and-ws12-d4d5d7-readiness.v1.json`](./ws11-f5s1-and-ws12-d4d5d7-readiness.v1.json) | `F5-S1`, `J1`, and `D4/D5/D7` readiness | Gate 3A: `wave2OverlayReviewAdapter.js`, `pinsDigest` `aa5381e7fa2975b9139b49b50ce41594aa7a14265a2ea78f699f3de1a2761c65`, `J2:135` (`DSP-58` condition-bound) vs `J2:137` (`DSP-10`/`RU.ERSHA` `FAIL_CLOSED_UNRESOLVED`). Gate 3B: `J1 Thiên Lương` absent locally (`3` J1-gated vs `2` `NO_STANDALONE_CLASSICAL_CLAUSE`). `D4/D5/D7`: **`29` keys** in `FORBIDDEN_PUBLIC_LEAK_KEYS` (`m6m7ConsistencyAuditor.js:155-185`) + **`7` regexes** (`:187-195`); budgets `b3.public.temporal-surface/1` (`<= 128 KiB`), D4 (`<= 256 KiB`); **3 temporal parity gaps** vs post-#1144 `readingLayers.js:1611-1679`. Notes parallel PR W9-1 WS-14 fixes (not yet merged on baseline). |
| [`ws13-benchmark-and-editorial-hygiene.v1.json`](./ws13-benchmark-and-editorial-hygiene.v1.json) | Prose hygiene, Level-C math & witness baseline | Live `check-v3-prose-hygiene` (`w9-prose-hygiene.json`): `1,255` candidates (`1,236` released, `19` withheld), **`30` unique `MAJ_EXP` allowlisted offenders** (+ 2 separate derived polish units: `tue_pha:menh:1`, `hong_loan:menh:1`) (`0` regressions; `2` of the `30` — `P2:thien_tuong:tai_bach:2`, `:3` — carry `STALE_REVISION_META`). Level-C math: `847 - 37 - 2 = 808` (`839` supporting + `8` major derived). `23` `stratifiedWitnessCorpus` regression witnesses, `REFERENCE_CHART_001` (`expertVerified: false`), empty golden slot at `TEST_FIXTURES.md:94-96`, `144`-layout benchmark deferred post-activation. |
| [`WAVE9-SCOPE006-LEVELC2-D4D5D7.primary-analysis.md`](../../../planning/adoption/records-2026-12-27/WAVE9-SCOPE006-LEVELC2-D4D5D7.primary-analysis.md) | Paired primary analysis memo | Explicitly `NOT_A_DECISION_RECORD`, `authorType: "AI_PRIMARY_ANALYSIS"`, `ownerDecisionRecorded: false`. Adversarial review is reserved for Wave 9C. |
| [`scripts/qa/verify-wave9-readiness.mjs`](../../../../scripts/qa/verify-wave9-readiness.mjs) | Deterministic standalone verifier | Exit `0` clean / non-zero on any digest, key-count, LF, or governance-lock mutation. |

## Exact Two-PR `AUTHORITY_V2` Activation Checklist

Do **not** execute any step below until the Owner provides a real written GitHub comment permalink (`#issuecomment-`) authorizing `OWNER-DELEGATION-2026-12-26` (and F12 transcript provenance for WS08). Current `gh` relay search returned `[]`.

### Step 0 — Preconditions
1. Real Owner GitHub `#issuecomment-` permalink recorded verbatim in `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js`.
2. Paired Wave 9C `INDEPENDENT_ADVERSARIAL_REVIEW` document committed alongside `WAVE9-SCOPE006-LEVELC2-D4D5D7.primary-analysis.md` with distinct `agentId`.
3. Resolve remaining Gate-2 items listed in `ws07-scope006-formation-matrix.v1.json` (including reconciling the 5-entry roster difference between `scope006-formation-decisions.v2.json` and `FORMATION_READINESS_ROSTER`).

### Step 1 — `Adoption PR A` (Metadata, Scope Extension & Append-Only Pins Only)
1. Materialize approved `AUTHORITY_V2.scope-NNN.json` extending `AUTHORITY_V2.genesis.json` / `scope-005` with the real `#issuecomment-` permalink.
2. Append its LF SHA-256 to both `V2_SCOPE_EXTENSIONS` (`authorityV2.js`) and `V3_V2_SCOPE_EXTENSIONS` (`v3Inputs.js`).
3. Register approved contract entries (`MDC-LEVELC/2`, `MDC-SCOPE006-FORM/2`, `MDC-D4-SUMMARY/1`, `MDC-D5-MENH-STRUCT/1`, `MDC-D7-ASSESS/1`) in `contracts.js`.
4. Append reviewed adoption record LF SHA-256s to `adoptionPins.v2.json` without modifying prior pins.
5. **Do NOT advance `V3_DOMAIN_AUTHORITY_V2_BASE` in PR A.**

### Step 2 — `Base-Move PR B` (Runtime Trust-Base Advancement)
1. In a separate reviewed PR after PR A merges to `origin/main`, advance `V3_DOMAIN_AUTHORITY_V2_BASE` in `v3Runtime.js` to the exact 40-char PR A merge SHA.
2. Execute post-base-move consumer edits (WS01 checklist + 3 extra consumers, WS12 3 temporal parity fixes, WS07 Gate-2 closures) and negative-control test suites.
3. Run fresh digest-bound `b3-release-policy/3` AI editorial reviews on every new or modified card (zero approvals transfer from old digests).

## Exact Blockers Table

| Workstream | Blocker | Type | Current State |
| :--- | :--- | :--- | :--- |
| All (`AUTHORITY_V2`) | Real Owner GitHub `#issuecomment-` relay permalink (`gh` search returned `[]`) | Governance | `BLOCKED` |
| WS01 (`MDC-LEVELC/2`) | Unadopted contract + 3 extra missed consumers + 39 cards exceeding 600 public words / containing `"không ghi câu luận trực tiếp"` | Governance / Code / Editorial | `INERT / WITHHELD` |
| WS07 (`Scope-006`) | Unadopted `scope-006` + `CW-62` (`dinggui-08`), `dingfu-03` v2 re-pin, `NEON-P5C-02/04/05`, `combo_25` `CONTESTED`, `5`-entry roster mismatch, Han cleanup on `P2:liem_trinh:quan_loc` | Governance / Code / Source | `INERT / WITHHELD` |
| WS08 (`F12` / `EXP-4`) | `0/1,657` live V3 reports expose `req_*`; Owner F12 transcript-provenance confirmation required before ledger recording | Governance / Provenance | `INERT / WITHHELD` |
| WS11 (`F5-S1` / `J1`) | `J2:137` `DSP-10`/`RU.ERSHA` `FAIL_CLOSED_UNRESOLVED`; `J1 Thiên Lương` absent locally; `0` ready for authoring today | Source / Contract | `INERT / WITHHELD` |
| WS12 (`D4/D5/D7`) | Unadopted `MDC-D4-SUMMARY/1`, `MDC-D5-MENH-STRUCT/1`, `MDC-D7-ASSESS/1`; 3 temporal parity gaps vs `readingLayers.js:1611-1679`; PR W9-1 WS-14 not yet merged | Governance / Code | `INERT / WITHHELD` |
| WS13 (Hygiene / Goldens) | `30` unique `MAJ_EXP` allowlisted prose offenders; `0` expert-verified golden charts (`TEST_FIXTURES.md:94-96`); `144`-layout benchmark deferred | Editorial / QA | `INERT / DEFERRED` |
