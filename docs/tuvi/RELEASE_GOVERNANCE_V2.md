# Release governance V2: AI-verified publication

**Status:** canonical. This file is the successor to the human four-gate release process in [STAR_KNOWLEDGE_V2](STAR_KNOWLEDGE_V2.md) §5–7. That process is kept as history and is no longer consulted by the build.

**Policy id:** `b3-release-policy/3` (revision 3 of release policy V2; the predecessor id `b3-release-policy/2` fails closed in the runtimes).

## Revision 3 (b3-release-policy/3)

**Owner decisions (2026-10-24, phase 2).** These supersede the parts of revision 2 below that conflict with them. Everything else in this file stands.

| Id | Decision |
| --- | --- |
| OD-P2-01 | Branch protection or a ruleset on `main` is no longer a precondition for reviewer registration. Every repository-side protection is kept. |
| OD-P2-02 | Claude owns the technical decisions (registry design, model selection) under the owner's delegation. Delegation never authorizes a fabricated identity: where a schema cannot truthfully record a delegated registration, the schema is revised. |
| OD-P2-03 | Claude Fable is optional. The default reviewer is a capable available Claude model; Fable is used only on documented escalation. |
| OD-P2-04 | Classical fidelity is unchanged: the interpretation policy, the rubric and every release criterion of section 2 apply as before. |
| OD-REV-FABLE52-01 | Claude Fable 5.2 (thinking effort low) was the preferred Anthropic escalation reviewer for escalations after 2026-11-14, added add-only beside Fable 5.1, whose history stays verifiable ([record](../planning/adoption/OD-REV-FABLE52-01.decision.md), 2026-11-14; superseded for future escalations by `OD-REV-CARBON-01`). |
| OD-REV-CARBON-01 | Under the 2026-11-18 Antigravity migration, Google Gemini 4 Carbon (Medium) (`gemini-4-carbon-medium`, provider `google`, tier `escalation`) replaces Claude Fable Low (`claude-fable-5-2`) for research verification, source-ambiguity/contradiction checks, advisory review, and future escalation editorial review, added add-only alongside historical Fable 5.1/5.2 profiles ([record](../planning/adoption/OD-REV-CARBON-01.decision.md), 2026-11-17T17:15:00Z). |
| OD-REV-DEFAULT-AGY-01 | Under the Owner's follow-up instruction replacing Opus and Sonnet with Gemini, Google `gemini-4-carbon-high` (primary, replacing Claude Opus, profile `carbon-high-editorial`) and `gemini-4-hydrogen-high` (secondary, replacing Claude Sonnet) are authorized on tier `default`, added add-only alongside frozen historical Anthropic profiles ([record](../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md), 2026-11-17T18:03:00Z). |

**What changed in code.**

- **Policy id.** It is now `b3-release-policy/3`, and the runtimes accept only that. The release criteria (section 2: integrity, regression validation and AI editorial verification) are unchanged.
- **Registry.** The registry is now `b3.ai-reviewers/2` (section 9.2).
  - **One multi-provider model policy for every profile.** `REVIEWER_MODEL_POLICY` in `aiReleasePolicy.js` applies whatever the registration basis (`providers: ['anthropic', 'google']`, with per-model provider pinning via `modelProviders` so cross-provider spoofing is refused). Each tier is bound to its models and exact provider:
    - tier `default`: Google `gemini-4-carbon-high` (primary, replacing Opus, `OD-REV-DEFAULT-AGY-01`) or `gemini-4-hydrogen-high` (secondary, replacing Sonnet, `OD-REV-DEFAULT-AGY-01`), alongside frozen historical Anthropic `claude-opus-5-5` / `claude-sonnet-5-5`;
    - tier `escalation`: Google `gemini-4-carbon-medium` (preferred for new escalations under Antigravity, `OD-REV-CARBON-01`), or historical Anthropic `claude-fable-5-2` (`OD-REV-FABLE52-01`) / `claude-fable-5-1` (`OD-P2-02`) kept so their recorded history verifies.
  - **Anything else is not authorized.** That covers any other provider, model, provider-model mismatch, or tier pairing — including Carbon Medium or Fable registered as `default`, which would otherwise skip `escalationReason` — and any `kind` other than `ai`.
  - **Truthful registration.** A profile records its `tier` and a truthful `registration`, in one of two forms:
    - An **owner record**, `{ basis: OWNER_RECORD, addedBy, registeredAt }`. It is authorized only when `addedBy` is the bootstrap owner or an authorized human product owner at `registeredAt`.
    - A **delegated registration**, `{ basis: OWNER_DELEGATION, decisionId, registeredBy: { kind: "ai-agent", agent, model }, registeredAt }`. It is authorized only when all of the following hold:
      - `decisionId` is a delegation recorded in code (`RECORDED_DELEGATIONS` in `aiReleasePolicy.js`): `OD-P2-02` (`2026-10-24T00:00:00Z`), `OD-REV-FABLE52-01` (`2026-11-14T02:50:00Z`), `OD-REV-CARBON-01` (`2026-11-17T17:15:00Z`), or `OD-REV-DEFAULT-AGY-01` (`2026-11-17T18:03:00Z`);
      - `registeredAt` is on or after that date and not in the future;
      - the profile's provider and model are within the model policy the delegation records, and the registering agent's model is on the delegation's list:
        - OD-P2-02 records the policy of its date, frozen as `OD_P2_02_MODEL_POLICY` (`anthropic`; `claude-opus-5-5`, `claude-sonnet-5-5` default; `claude-fable-5-1` escalation). Widening `REVIEWER_MODEL_POLICY` later never widens it.
        - OD-REV-FABLE52-01 covers only `claude-fable-5-2` (`anthropic`) on tier `escalation`, registered by a `claude-opus-5-5` agent.
        - OD-REV-CARBON-01 covers only `gemini-4-carbon-medium` (`google`) on tier `escalation`, registered by an authorized `gemini-pro-orchestrator-argon`, `gemini-4-argon-high`, or `claude-opus-5-5` agent.
        - OD-REV-DEFAULT-AGY-01 covers only `gemini-4-carbon-high` and `gemini-4-hydrogen-high` (`google`) on tier `default`, registered by an authorized `gemini-pro-orchestrator-argon` or `gemini-4-argon-high` agent.
      - every profile, on every basis, is also within the live `REVIEWER_MODEL_POLICY`;
      - `registeredBy.kind` is `ai-agent`.
  - A delegated registration never names a human: it has no `addedBy`. Its agent is a lower-case slug (`^[a-z0-9][a-z0-9-]{2,63}$`, e.g. `antigravity-argon`, `claude-code`), and no hyphen-delimited part of it may be a human login, a reviewer id or the bootstrap owner.
  - Each delegation records its own model policy. Together with the live `REVIEWER_MODEL_POLICY`, these policies are the compensating control for a registration made without an owner act. Changing any of them is a code change under CODEOWNERS.
- **Escalation.** A review by an `escalation`-tier profile must state `escalationReason` in its report (`AI_ESCALATION_REASON_MISSING` otherwise). A placeholder is refused.
- **Check.** `check-star-ledger.mjs` keeps every base-anchored rule (section 7). It also:
  - allows the registry schema change `/1 -> /2` only from an empty base registry;
  - compares profiles add-only over the `/2` keys (registration and tier included);
  - requires every profile added in a change to pass its registration rules.

**Model strategy (OD-P2-02, OD-P2-03, Antigravity migration `OD-REV-CARBON-01` & `OD-REV-DEFAULT-AGY-01`).**

- **Default reviewer.** Google **Gemini 4 Carbon (High)** (`gemini-4-carbon-high`, profile `carbon-high-editorial`, tier `default`) replaces Claude Opus as the primary ordinary reviewer; **Gemini 4 Hydrogen (High)** (`gemini-4-hydrogen-high`) replaces Claude Sonnet as the secondary allowlisted `default`-tier model (`OD-REV-DEFAULT-AGY-01`, unregistered by default). Historical Anthropic `claude-opus-5-5` / `claude-sonnet-5-5` stay allowed for existing ledger history. Under `OD-P2-03`, `escalation`-tier models (`carbon-medium-escalation`, `claude-fable52-escalation`, `claude-fable-escalation`) never replace ordinary first-pass `default` reviews.
- **Escalation reviewer.** `gemini-4-carbon-medium` (display `"Gemini 4 Carbon (Medium)"`, provider `google`, profile `carbon-medium-escalation`, tier `escalation`) replaces `claude-fable-5-2` (`Claude Fable Low`) for future escalation editorial reviews, research verification, source-ambiguity/contradiction checks, and advisory review (`OD-REV-CARBON-01`). Historical profiles `claude-fable-5-1` and `claude-fable-5-2` keep their recorded history and stay allowed. An escalation is used only when a review meets one of these criteria:
  - ambiguous classical Chinese;
  - conflicting traditions or schools;
  - an important missing condition;
  - a severe mistranslation;
  - an unresolved cát/hung polarity;
  - a high-impact fidelity dispute;
  - an ordinary review that cannot reach a verdict.

  Each escalation is one targeted call per case, reviewing only the disputed spans where possible. The report's `escalationReason` names the criterion and the spans.
- **Sonnet.** `claude-sonnet-5-5` is allowed by the delegation but not registered by default.
- **No profile ships.** The shipped registry is empty. Registering a profile is a separate change (section 6, step 0).

**Residual risk (stated plainly).** Repository checks cannot stop malicious direct commits to an unprotected `main`, and they are not equivalent to enforced branch protection.

- **What a pusher can do.** Without protection on `main`, anyone with push access can make any of these forgeries:
  - **The cheapest: a one-commit status record.** Setting `sourceAuthentication: AUTHENTICATED` with `recordedBy: "hptbee"`, a basis and a timestamp passes every check, and it removes the public "unverified" disclosure from every released entry of that record.
  - **A one-commit owner-record profile.** A forged `OWNER_RECORD` profile (`addedBy: "hptbee"`) is indistinguishable from a real one; the model policy only limits which models it can name.
  - **A two-commit forgery.** A delegated or owner-record profile, then in a later commit a forged report and decision, releases a record.
- **What the checks catch.** `check-star-ledger` catches a forgery made in one change, malformed records, a registration outside the delegation's allowlist, rewritten history and orphan reports. It cannot catch a deliberate two-commit forgery, and CI runs after the commit lands.
- **What stays a claim.** Model provenance remains a claim. So do `addedBy`, `registeredBy`, `recordedBy` and `provenanceEvidence` (section 7).
- **The main tripwire.** It is the build's `WARNING … is RELEASED` line, printed for every released record. It appears only in CI and local build logs: nobody is notified, and a status record that removes the disclosure prints no warning at all. A branch ruleset (pull request required, Code Owner review, `ci-gate`, dismiss stale approvals, most-recent-push approval, no bypass) remains strongly recommended. It is no longer a precondition (OD-P2-01).

### Per-record editorial revisions

A rejected record is revised without reassembling its frozen packet. The packet applies one `editorialVersion` to every record, so reassembly would change every identity. The revision mechanism is content plumbing, not a review framework; it was added under OD-P2-02.

- **Where.** Revisions are **release content, not historical research** (Lead decision). They are not under the research freeze.
  - **Path.** They live in `docs/knowledge/releases/<libraryId>/revisions/REVISIONS-<n>.json` (`b3.star-record-revisions/1`: `{ schema, libraryId, policy?, revisions: [...] }`), beside the library's AI ledger and under the same CODEOWNERS entry.
  - **Numbering.** Files start at `REVISIONS-1.json` and apply in numeric order. An absent or empty directory means no revision.
  - **Check rules.** `check-star-ledger` enforces four rules:
    - a file on `main` is immutable;
    - a new file takes the next number, with no gap;
    - nothing but `REVISIONS-<n>.json` may sit in the directory;
    - a symlinked directory is refused.
  - **Both libraries.** The main and supporting libraries follow the same convention. None ships a revision file yet.
- **What one revision does.** It patches one record's Vietnamese wording: for main stars, `summaryVi`, `explainerVi`, `limitationsVi`; for supporting stars, the existing `overviewVi`, `favourableVi`, `unfavourableVi`, `conditionsVi`, `disputesVi`, `limitationsVi` section fields. Both allow labels of existing theme keys. Structured source claims, conditions, polarity, evidence and decisions are never patched, except the add-only disclosure below. Supporting sections use the existing supporting content derivation and schema; no approval or prediction-detector exemption is supplied by a revision.
  - **Add-only disclosure (OD-REV-CLAIMS-01).** Owner decision [OD-REV-CLAIMS-01](../planning/adoption/OD-REV-CLAIMS-01.decision.md) lets a **supporting** revision also carry `patch.claimsPatch`: `{ addDisputedReadings?, markThemesDisputed?, markCohostUnresolved? }`, at least one, no other key. Each operation only discloses a reading the source leaves unresolved.
    - `addDisputedReadings` appends entries with exactly `key`, `affects`, `editorialKind`, `note` and `evidence`. Keys are new. `affects` names only `classification`, an attribute the record has, or `theme:<existing key>`. Every evidence locator is one the record already cites, with the same `lfSha256`, and is listed in `citationsUsed`. A record that had no dispute needs `disputesVi` in the same patch.
    - `markThemesDisputed` lists existing theme keys whose public `disputed` is false. Each theme gets `disputed: true`; the supporting content builder lets that flag add a dispute, never remove one.
    - `markCohostUnresolved` lists `{ conditionKey, cohostAlternatives }` for a non-executable condition that names one `cohostStarId`. The condition gets `cohostStarId: null`, the 2-4 alternative star-id lists (one contains the former co-host) and `cohostBinding: UNRESOLVED_SOURCE_ABBREVIATION`. Its other fields stay, so it stays non-executable.
    - Nothing else: no dispute is removed or edited, no flag goes back to false, no citation is added, no evidence, polarity, gap or status changes, nothing becomes executable, and no secondary record is touched. Every changed digest still needs its own genuine review; the decision clears no rights and authenticates no source.
  - **Main-library structured-claim corrections (`OD-REV-CLAIMS-02`).** [OD-REV-CLAIMS-02](../planning/adoption/OD-REV-CLAIMS-02.decision.md) lets a **main** (`star-library-v2`) revision also carry `patch.claimsPatch`: `{ governsOtherVi?, themePolarities?, disputeNotes?, dropExternalDisputes?, gaps? }`, at least one, no other key. It resolves structured-field contradictions with revised prose without re-assembling the frozen research packet or touching the 11 already released records:
    - `governsOtherVi` updates `attributes.governs.otherVi` (`isSafeText`, max 400 chars, differing from base), requiring `attributes.governs.evidence` locators in `citationsUsed`;
    - `themePolarities` updates existing theme `polarity` values within `['neutral', 'favourable', 'cautionary']`, requiring the targeted theme's `evidence` locators in `citationsUsed`;
    - `disputeNotes` updates (`string`, max 600 chars) or deletes (`null`) existing keys of `editorial.disputeNotes`;
    - `dropExternalDisputes: true` removes only `disputedReadings` carrying `externalEvidence` (never committed-source disputes), `externalWitnesses` blocks, and uncommitted-external `missing_alternative` `sourceCorrections`;
    - `gaps` replaces `gaps` only with a non-empty strict ordered subset of existing `record.gaps` (pruning obsolete notes without adding new ones).
    - When a `star-library-v2` revision carries `claimsPatch`, `motivatedBy` may cite a recorded rejection report of `base.contentDigest` or of an ancestor digest in the same star's revision chain.
    - All validation failures fail closed (`REVISION_CLAIMS_NOT_ALLOWED`, `REVISION_CLAIMS_INVALID`). Every changed digest still stays `WITHHELD` until a fresh genuine AI editorial review approves that exact digest.
  - **Base.** `base` must equal the record as it stands, and a later revision chains to the previous one.
  - **Motivation.** `motivatedBy` names the committed AI review report and decision that prompted it. The decision must be recorded in the AI ledger, or the revision is an orphan and the check fails.
  - **Citations.** `citationsUsed` may list only locators the record already cites.
  - **Author.** `author` is the AI agent that wrote it.
- **Effect.** `backend/src/knowledge/stars/recordRevisions.js` (`effectiveLibraryText`) gives every consumer the same effective packet: the build, ledger sync, `check-star-ledger`, the review tools and the workbench. The revised record gets `editorialVersion` `<base>+<revisionId>`, a chained `sourceRevision`, and a re-derived `publicContent` and `contentDigest`. Every other record is unchanged.
  - **Fail closed.** Any revision problem withholds the whole library and fails `--check` and `--write`, with one of these reasons: `REVISIONS_MALFORMED`, `REVISION_MALFORMED`, `REVISION_DUPLICATE`, `REVISION_UNKNOWN_STAR`, `REVISION_BASE_STALE`, `REVISION_VERSION_INVALID`, `REVISION_PATCH_NOT_ALLOWED`, `REVISION_PATCH_INVALID`, `REVISION_CITATION_UNKNOWN`, `REVISION_REPORT_MISSING`, `REVISION_REPORT_MISMATCH`, `REVISION_CONTENT_INVALID`, or (OD-REV-CLAIMS-01) `REVISION_CLAIMS_NOT_ALLOWED` or `REVISION_CLAIMS_INVALID`.
  - **Provenance.** Artifacts record `derivedFrom.revisionsSha256`; `packetSha256` hashes the effective packet. The runtime is unchanged.
- **After a revision.** `--sync-ledger` moves the record's AI ledger identity to the new digest and keeps every earlier decision as history.
  - **Earlier decisions stop counting.** A rejection of an earlier digest is no longer counted: the record is withheld with `AI_NO_DECISION` until a review of the new digest is recorded. A stale approval still gives `AI_DIGEST_MISMATCH`.
  - **A rejection can land with its revision.** In the base-anchored check, an appended rejection may be bound to a digest that a head revision of that record names as its verified `base.contentDigest`. A revision must cite the rejection of its base, so the two may arrive in one change. An approval still binds only the effective digest.
  - **One review per digest.** This still applies, so a new review always follows new content.

#### V3 pre-publication correction (narrow compatibility fix, 2026-11-01)

V3 text revisions (`b3.v3-editorial-revisions/1`, `backend/src/knowledge/v3Release/v3Revisions.js`) are normally motivated by a recorded **rejection** of the base digest. The Owner directive of 2026-11-01 ([MASTER_ROADMAP](../planning/MASTER_ROADMAP.md) §M2 step 2) asks for the minimal source-faithful revision of the first V3 unit under a new digest with a genuine fresh review, and defers M1, including the former owner correction-path option (OD-3). The only review of that unit's base digest is an unrecorded approval, so no rejection exists and none may be created.

- **Mechanism.** A revision may instead cite `motivatedBy: { kind: "pre_publication_correction", correctionId }`, where `correctionId` is a key of `RECORDED_V3_CORRECTIONS` in code (a change under CODEOWNERS, like `RECORDED_DELEGATIONS`). Today the only entry is `V3-CORR-01`: Vũ Khúc / Thiên Di, base digest `8eb8605e…f538`, its defect list, the cited sha256 of the unrecorded Sprint AB approval (history only, never recorded) and the registering AI agent (never a human).
- **Limits.** A correction binds one record and one base digest, motivates exactly one revision, and is refused (`V3_REVISION_CORRECTION_BASE_REVIEWED`, which withholds the library) while the AI ledger holds any decision, or the repository any report, for that base digest. A corrected base is not offered as a superseded digest, so no chained rejection can be appended to it.
- **Status of this entry.** `V3-CORR-01` is an engineering reading of the M2 directive by an AI agent, not an owner decision; the Owner's review and merge of the change that adds it is the act that accepts it. It settles nothing else: the owner questions OD-3 (correction path) and OD-5 (record as is or polish first) of [OD_M1_GOVERNANCE_CLOSURE](../planning/OD_M1_GOVERNANCE_CLOSURE.md) stay open for every other unit, and no further entry may be added without its own reviewed change.
- **Trade-off (stated plainly).** This is the K1b shape of that document: the genuine earlier approval is cited only by sha256 and stays outside the append-only ledger. That weakens the review-shopping control (§7 "Known limits") for this one unit; the K1a shape would have kept it in the ledger as non-publishing history, but needs checker changes for a chained approval.
- **Unchanged.** The corrected digest is withheld until its own independent review is recorded. One review per digest, the rubric, digest binding, regression validation and automatic publication (OD-REL-02) apply as before. The correction carries no review and grants nothing.

#### V3 same-ID source successor (palace families, 2026-11-13)

A V3 text revision never changes a unit's encoded definition or `servedUnder`. A **source successor** can: a new encoding of the same unit id replaces a frozen unit in place. It generalises the Quan Lộc r2 successor (`quanLocSuccessors.js`, unchanged in behaviour) through `sameIdSuccessors.js`.

- **Encoding registry.** `palace-successor-pins.v1.json` (`palaceSuccessors.js`) is written only by `backend/scripts/registerPalaceSuccessors.mjs`.
  - It is append-only: an existing entry is never rewritten or removed.
  - Each entry pins the successor packet file, the frozen base packet file (sha256), and names the base family and base unit digest. Editing the frozen base packet bytes refuses the successor, and so does a base registration (`palace-registry-pins.v1.json`) that no longer names that family and digest. The registration file itself and the frozen generators are not hashed by this registry; they stay protected by their own pins and the research freeze manifest.
  - Append-only is enforced by the registrar's `--write`; `palaceSourceSuccessors.test.mjs` checks the committed registry against the merge base with the parent branch.
  - One successor per unit id.
  - The encode status is `READY`, or `READY_PENDING_DECISION` on `P2_REACHABLE_DECISION_KEYS` only (`MDC-D1-D6/1#D1` is refused).
  - The compiler matches id **and** digest, so the frozen bytes still resolve to the frozen registration.
- **Release record.** `V3_PALACE_SOURCE_SUCCESSORS` (`v3Inputs.js`) pins the successor cohort, the base record digest, both unit digests and the new content digest.
  - The base cohort is still derived and verified.
  - The record's lineage carries `supersedes`.
  - Its decision-record citations must pass the existing `citationLane` (v1 or AUTHORITY_V2, never mixed).
  - The published executor loads the same successor.
- **Released units.** No source-successor path exists for a released or once-approved record.
  - The registrar refuses a new successor of a record released in the committed artifact.
  - Each entry declares `baseDecisions`, the record's exact ledger history at registration (rejections only). The build withholds the library (`V3_SOURCE_SUCCESSOR_BASE_APPROVED` / `_BASE_HISTORY`) unless the ledger starts with exactly that history, holds no approval of any digest other than the successor's own, and binds every later decision to a successor digest (the registered one or its verified text-revision chain).
  - The only governed change of a released digest remains the post-release QA-finding text revision, which cannot change the definition.
- **Unchanged.** A successor carries no review. Its new digest is WITHHELD (`AI_NO_DECISION`) until its own independent review is recorded, and no decision on the base transfers. The first entry is `P2:thien_dong:phu_the:1`: rejected `145e7882…` becomes `a30ebd31…`. A successor digest then follows the ordinary text-revision path (that digest was rejected and revised by REVISIONS-20).

#### V3 post-release correction: decision-required source addition (OD-REL-HD-01, option A, 2026-11-15)

[OD-REL-HD-01](../planning/adoption/OD-REL-HD-01.decision.md) records option A. An AI coordinator chose it under the owner's written delegation; it is not an owner-authored statement. A released record cannot get a source successor (see above). When an adopted decision requires a released record to show a source line that its frozen definition does not cite, a governed post-release correction may add exactly that line. The first and only case is MDC-P2SETS/1 S8: the J2:604 notice on every Tử Tức reading.

- **Motivation.** Only a `post_release_correction` revision (`v3Revisions.js`, [AI-QA-POST-RELEASE-01](../planning/adoption/AI-QA-POST-RELEASE-01.decision.md)) may carry `addedSourceRefs`. Any other motivation is refused with `V3_REVISION_SOURCE_ADDITION_NOT_ALLOWED`.
- **Decision-required only.** The listed finding (`RECORDED_V3_QA_FINDINGS`) must declare a `decisionKey`.
  - That key must appear in the code-owned `DECISION_REQUIRED_SOURCE_REFS`. Its only entry is `MDC-P2SETS/1#P2-J2-604 → ['J2-604']`, and adding an entry is a reviewed change.
  - Every added ref must be one of the key's required refs.
  - The key must be a decision of a contract in the committed `AUTHORITY_V2.genesis.json`. This is a static check: whether the key is active on the trusted base remains the runtime authority loader's job.
- **Shape.** Each ref is a J2 single-line locator `J2-<n>`:
  - `LF_SPAN_NO_TERMINAL_LF`;
  - the same `path` and `fullFileSha256` as the record's own J2 refs;
  - `sha256` and `original` recomputed from the committed source bytes at build time;
  - `sourceAuthentication` and `rights` `UNRESOLVED`.
- **Strict report binding.** The finding's sha-bound QA report must name the ref in one of two places:
  - a structured `requiredSourceRefs` array, or
  - as an exact token (`J2:<n>` or `J2-<n>`) in the `defect` text of a finding of severity MEDIUM or above (case-insensitive `medium`, `high`, `major`, `critical`, `blocking`).

  A mention anywhere else does not count. That includes `evidence`, `recommendedFix`, `allegedDefect`, an observation, a lower-severity finding, and a passing or negated mention outside a qualifying `defect` text. A mention inside a qualifying MEDIUM-or-above `defect` text binds even if it is worded as a negation: the code does not parse negation. This is contained by the one-entry `DECISION_REQUIRED_SOURCE_REFS` map and by the code-owned `decisionKey` of the finding entry, since both are reviewed changes.
- **Failure.** Any failure is `V3_REVISION_SOURCE_ADDITION_INVALID` and withholds the library.
- **Storage.** The refs are stored under the record's `editorialDefinition.revision`, cumulative over its chain, and never in `definition`. `sourceRevision` and the encoded conditions, exclusions and polarity are unchanged.
  - A revision's sentence map may cite the definition's refs and the added refs.
  - `prepare-ai-review` lists the added refs among the citations.
  - The field is emitted only when present, so every other revision keeps its bytes and digest.
- **Limits.**
  - Decision records (for example `DECISION-RECORD:P2-SETS`) are never added as refs. They are named in the revision `rationale` only.
  - The corrected digest is WITHHELD until its own fresh editorial review is recorded. One review per digest applies as before.

#### V3 post-publication rejection (OD-PP-1)

Owner decision [OD-PP-1](../planning/adoption/OD-PP-1.decision.md) (K-PP-1 of the [Mệnh post-publication audit](../engineering/release-preparation/menh-post-publication-audit/README.md)) opens one narrow exception to "one review per digest" for a digest that is already approved and released.

- **Mechanism.** `RECORDED_POST_PUBLICATION_REVIEWS` in `backend/src/knowledge/stars/aiReleasePolicy.js` (code-owned, frozen) lists each commissioned review by id (`PP1-…`). An entry binds the library, the record, the reviewed digest, its own report path (`<starId>-<digest12>-pp1.json`, next to the approved report), the LF sha256 of the report bytes, `decision: rejected` and this decision as its basis.
  - `record-ai-review.mjs` accepts a second report for a decided digest only when an entry matches its record, digest, decision and sha256, the earlier decision for that digest is one approval at the ordinary path, and the review is later than the latest decision. It writes the report to the `-pp1` path (never over an existing file) and appends the decision.
  - The evaluator then withholds the record with `AI_REJECTED` instead of `AI_DUPLICATE_REVIEW`. The `-pp1` report must pass the same presence, sha256 and consistency checks as any report.
  - A V3 text revision may cite the `-pp1` path as `motivatedBy`, on the normal rejection path. The build confirms that it is a recorded commissioned rejection of that record's base digest. The revised digest is withheld until its own fresh review.
- **Recorded entries.** The six rejections of the 2026-11-07 Mệnh audit: Phá Quân × Mệnh 04a, 05, 07, 12 and 14, and Thất Sát × Mệnh 19. The audit's two re-approvals (Cự Môn 05, Liêm Trinh 09) are not listed and not recorded. Their earlier approvals stand.
- **Limits.**
  - Only a listed **rejection** is accepted. An approval, an unlisted report, a report whose bytes differ from the listed sha256, an entry for another digest or record, or a second commissioned report all stay refused (`AI_DUPLICATE_REVIEW`, `AI_REPORT_HASH_MISMATCH` or `AI_REPORT_PATH_INVALID`).
  - The mechanism can only withhold. Nothing in it releases or unwithholds a record.
  - Adding an entry is its own reviewed code change under CODEOWNERS.
  - The phase-1 attestation validator (inert until its adoption) still expects the ordinary report path; it would need its own change before it is enforced on a `-pp` report.
- **Unchanged.** One review per digest for ordinary reviews, the rubric, registered profiles, digest binding, regression validation, source authentication and rights. OD-3 for unrecorded approvals is not answered.

**Revision 2 policy id:** `b3-release-policy/2` (superseded by revision 3 above).

**Owner decisions (2026-10-24, recorded from the owner's instruction in the governance sprint):**

| Id | Decision |
| --- | --- |
| OD-REL-01 | Human review is no longer a mandatory release gate. Claude Fable may act as the final AI editorial reviewer (revision 3, OD-P2-03: the default reviewer is Claude Opus, Fable is the escalation reviewer). |
| OD-REL-02 | A record is published **automatically** once it passes AI editorial verification and the automated regression validation. No per-record owner act is required. |
| OD-REL-03 | Rights clearance cannot be decided by an AI. Where it is unknown it is recorded as `UNRESOLVED`. That status is internal: it does not block publication and is not shown to users. |
| OD-REL-04 | Historical-source authentication is recorded separately and never claimed. When it is unresolved, the published entry carries one short, plain Vietnamese disclosure sentence. |

These sit under the interpretation policy ([INTERPRETATION_EDITORIAL_POLICY](INTERPRETATION_EDITORIAL_POLICY.md)): full classical meaning, polarity, conditions, attribution and disputes are preserved; there is no topic-based hiding; and nothing is presented as a scientific fact, a diagnosis or a certain prediction about the user.

## 1. What is never done

- No human reviewer, signature, authorization record or approval timestamp is fabricated. An AI review is recorded as an AI review (`kind: ai`, with its model id), never as a human one.
- An AI review never claims that a historical source is authenticated or that rights are cleared. Those are separate statuses that start `UNRESOLVED`, and only the product owner can change them, with a stated basis.
- No record is published merely because this policy exists. A record publishes only when its own verification record exists, is bound to its current content digest and passes every check below.

## 2. What publishes a record

A record is **released** only when all of the following hold. Anything else is **withheld**, with a reason code (fail closed).

1. **The record is intact.** Its public content re-derives from the research packet, passes the content shape checks and hashes to its `contentDigest`. These are the existing checks.
2. **Regression validation passes.** This is automatic and needs no ledger entry. The served Vietnamese text has:
   - no certain personal prediction: no health, mortality or fertility claim about the reader as fact, no age at death, no "sẽ chết / sẽ không có con";
   - no raw internal id;
   - no markup or control character.

   These are the Rule G checks of the interpretation linter.
3. **AI editorial verification passes.** The latest decision in the record's AI verification list:
   - is `approved`;
   - was made by an AI reviewer profile listed in `docs/knowledge/releases/ai-reviewers.json`, `kind: ai`, holding the role `ai_editorial_verification`, and authorized by the bootstrap owner or an authorized human product owner. The profile was added no later than the decision;
   - names the profile's exact `model` and `rubricVersion`;
   - has `reviewedDigest` equal to the record's current `contentDigest`;
   - has a valid UTC timestamp that is not in the future and later than any earlier decision in the list;
   - references a committed review report whose sha256 matches. The report names the same record, digest, profile, model, rubric and decision;
   - has every one of the seven rubric dimensions (§3) at `PASS` or `NOT_APPLICABLE`, with none at `FAIL`.

Any change to the content changes its digest. That voids the earlier AI approval, and the record is withheld until it is verified again.

## 3. AI editorial review rubric (`b3-ai-editorial-rubric/1`)

The reviewer evaluates each dimension independently and records a verdict and findings for each:

| Dimension | PASS means |
| --- | --- |
| `source_fidelity` | Every statement is supported by the cited source lines. Nothing is invented, and nothing is copied at length. |
| `conditional_applicability` | The conditions the source states (star, palace, branch, stem, co-host, sex, brightness, Tứ Hóa, zone) are kept exactly. Nothing is generalised beyond them, and no condition is invented. |
| `polarity_preservation` | Favourable and unfavourable readings keep the source's polarity and strength. Nothing is softened, euphemised, omitted or amplified. |
| `vietnamese_accuracy` | The Vietnamese is accurate, natural and correctly toned, with meaningful classical terms kept. |
| `disputes_and_gaps` | Source and school disagreements are shown neutrally, and missing evidence is acknowledged. |
| `unsupported_assertions` | There is no claim beyond the sources. Nothing is presented as scientific fact or diagnosis, and there is no certain prediction about the reader. |
| `provenance_and_rights_constraints` | Attribution is correct. Every documented rights or provenance constraint is respected; for example, a no-reproduction constraint means paraphrase only. The open rights and authentication statuses are recorded as unresolved, not claimed. |

The reviewer must be independent of the content's author. In practice that means a separate review session, given only the review bundle (§6), not the authoring conversation.

## 4. Separate statuses (not gates)

Each ledger entry carries two statuses. Both start as `UNRESOLVED`.

- **`sourceAuthentication`:** `UNRESOLVED` or `AUTHENTICATED`. `AUTHENTICATED` requires a basis (for example, collation of the cited lines against an authenticated print) and the GitHub login of the authorized human product owner who recorded it. An AI may never set it.
  - When it is `UNRESOLVED`, the public entry carries `provenance.sourceAuthentication: "unverified"` and this disclosure: *"Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc."*
- **`rights`:** `UNRESOLVED`, `CLEARED` or `NOT_REQUIRED`. A value other than `UNRESOLVED` requires a basis and an authorized human product owner record. This status is internal and never appears in a public response (OD-REL-03).

## 5. Files

| File | Schema | Role |
| --- | --- | --- |
| `docs/knowledge/releases/ai-reviewers.json` | `b3.ai-reviewers/2` (revision 3; was `/1`) | AI reviewer profiles: `profileId`, `kind: ai`, `provider`, `model`, `rubricVersion`, `roles`, `tier` and `registration` (an owner record or a delegated registration; section 9.2). It ships **empty**: a profile is registered in its own change. |
| `docs/knowledge/releases/<libraryId>/ai-release-ledger.json` | `b3.ai-release-ledger/1` | One entry per record: identity fields, an append-only `aiVerification` decision list, `sourceAuthentication` and `rights`. |
| `docs/knowledge/releases/<libraryId>/ai-reviews/<starId>-<digest12>.json` | `b3.ai-review-report/1` | The reviewer's full report: dimensions, verdicts and findings. Immutable once committed. |
| `docs/knowledge/releases/<libraryId>/review-ledger.json` | `b3.star-release-ledger/1` | The legacy human ledger. It is kept, still append-only, and no longer consulted. |

The release artifacts (`backend/src/knowledge/stars/*.json` and `backend/src/knowledge/contextualRelease/contextual-release.v1.json`) record `policy: "b3-release-policy/3"`. A released star also carries `provenance`.

## 6. Workflow

> **Superseded by OD-P2-01 (revision 3): the ruleset is no longer a precondition.** The paragraph below is kept as the revision 2 record. The ruleset is still strongly recommended, and the residual risk without it is stated in "Revision 3" above. Revision 2 text: release is automatic once a record passes (OD-REL-02), so the reviewed pull request is the only human control, and before any AI reviewer profile was registered the owner had to enable a branch ruleset on `main` that requires:
>
> - a pull request for every change, with no direct push;
> - review by the Code Owners (`.github/CODEOWNERS` covers `docs/knowledge/releases/`, `backend/src/knowledge/stars/` and the release scripts);
> - the required status check `ci-gate`;
> - dismissal of stale approvals when new commits are pushed, and approval of the most recent push;
> - no bypass for anyone, including administrators.
>
> Without that ruleset, any merge to `main` can publish forged content: a hand-written report, an approval and a status change are only JSON files, and the checks in section 7 limit what one change can do but cannot tell a forged report from a real one.

0. **Register the profile (once, its own change).** A profile (by default `claude-opus-5-5`, tier `default`) is added to `ai-reviewers.json` as an owner record or as a delegated registration under OD-P2-02 ("Revision 3"), in a change that changes nothing else apart from the regenerated artifacts. The hash of that file is part of each artifact's `derivedFrom`, so registering (or changing) a profile makes both artifacts stale: run `node backend/scripts/buildStarRelease.mjs --write` and `node backend/scripts/buildContextualRelease.mjs --write` in the same change. `--check` names the changed input: "is stale (derivedFrom changed: ai-reviewers.json (an AI profile was registered or changed)): run scripts/buildStarRelease.mjs --write in this same change". Registration alone releases nothing.
1. **Prepare.** `node scripts/release/prepare-ai-review.mjs --library <main|supporting> --star <id>` writes a review bundle to the Git-ignored `.b3/ai-review/`. The bundle holds the exact public content and digest, the cited source lines, the claims and disputes, the rubric and the report schema.
2. **Review.** The registered default reviewer (Claude Opus) reviews the bundle in a separate session and returns a `b3.ai-review-report/1` JSON report. Only on a documented escalation criterion ("Revision 3") does an escalation-tier profile (Claude Fable) review it, and its report states `escalationReason`.
3. **Record.** `node scripts/release/record-ai-review.mjs --library <id> <report.json>` validates the report against the current record and digest and the registered profile. It then copies the report under `ai-reviews/` and appends the decision. It refuses anything invalid. It cannot verify which model actually produced the report (section 7, "Provenance is a claim").
   - **Provenance evidence (policy rule).** The pull request that records a review must name the review session: the session or transcript reference and the API request id. An approval report must carry the same reference in its `provenanceEvidence` field; an approval without it is refused (`AI_PROVENANCE_EVIDENCE_MISSING`). The owner checks that evidence before merging.
   - **Separate changes.** The profile that made the review must already be on `main`: one change may not both register a profile and record a review or change a status (section 7).
4. **Build.** `node backend/scripts/buildStarRelease.mjs --write`, then `--check`, then commit. A record that passes is released automatically (OD-REL-02). Both commands print a prominent `WARNING … is RELEASED` line for every released record, naming the profile, model and report, so a release is never silent. The warning does not fail the build.

## 7. Integrity controls

- **Digest binding.** Every decision and report is bound to the content digest. One review per digest: a second decision for the same digest or report path withholds the record (`AI_DUPLICATE_REVIEW`).
- **Base-anchored append-only check.** `scripts/release/check-star-ledger.mjs` fails a change that:
  - removes or rewrites an AI decision or a report, or adds a report that no decision references (an orphan);
  - removes or rewrites an AI reviewer profile;
  - appends an AI decision by a profile that is not already registered and owner-authorized **at base**;
  - both adds an AI profile and appends a decision or changes a status, in the same change;
  - sets an authentication or rights status without a record whose `recordedBy` is the bootstrap owner or a human product owner already authorized **at base** (an owner added in the same change does not count);
  - reaches an `ai-reviews/` directory through a symlink.
- **CODEOWNERS** covers `docs/knowledge/releases/`, `backend/src/knowledge/stars/` and the release scripts. It enforces nothing without a branch ruleset on `main`. Since OD-P2-01 the ruleset is no longer a precondition (it was in revision 2); see the residual risk in "Revision 3".
- **Fail closed.** A missing, malformed or duplicate-key governance file withholds every record of its library. A missing or malformed review report withholds only the record whose decision references it. Governance inputs reached through a symlink are refused, so they read as missing.
- **Provenance is a claim, not proof.** Model provenance is not verifiable from the repository. A report is plain JSON that anyone can write; its `profileId`, `model` and `provenanceEvidence` say what produced it but prove nothing. Likewise `addedBy` (registry entries) and `recordedBy` (statuses) are claims about who acted, not provenance, exactly as STAR_KNOWLEDGE_V2 states for the V1 reviewer file. Merging the pull request is an act of trust. A delegated registration's `registeredBy` and `decisionId` are claims as well; the delegation's provider and model allowlist limits what such a claim can register, not who wrote it.
- **Known limits.**
  - **Review shopping.** A trivial edit produces a new digest and so a fresh review; a rejected record can be resubmitted with cosmetic changes until a review passes. Every decision stays in the append-only history, and the owner sees each review in its own pull request.
  - **Backdated timestamps.** `addedAt`, `reviewedAt` and `recordedAt` are only checked for validity, ordering and not being in the future. A backdated value is undetectable; the pull request history is the real time record.

## 8. Contextual interpretations

Contextual interpretations (`b3-contextual-stars/v2`) follow this policy unchanged, as a third library `contextual-stars-v2`. The release unit is one profile entry plus its Vietnamese editorial entry, bound to one digest. The AI ledger is `docs/knowledge/releases/contextual-stars-v2/ai-release-ledger.json`. The derived artifact is `backend/src/knowledge/contextualRelease/contextual-release.v1.json`. The chart-scoped public endpoint is `POST /api/contextual-interpretations`. See [CONTEXTUAL_PUBLICATION_V1](CONTEXTUAL_PUBLICATION_V1.md).

Nothing is released. Registering an AI profile (§6 step 0) also makes the contextual artifact stale: run `node backend/scripts/buildContextualRelease.mjs --write` in the same change.

## 9. Implementation reference

This section fixes the exact shapes the code enforces. Sections 1 to 7 remain the policy.

### 9.1 Code

| Part | Location |
| --- | --- |
| Evaluator (pure, takes file texts) | `backend/src/knowledge/stars/aiReleasePolicy.js`. It reuses the V1 evaluator's packet reading and digest re-derivation (`readPacket`, `recordProblem`) and the human reviewer file and chain (`readReviewers`) of `starReleaseGates.js`. Its only semantics import is the pure text helper `personalPredictionHits` of `contextualQuality.js` (stars to semantics, one way). |
| Build | `backend/scripts/buildStarRelease.mjs`: report, `--write`, `--check`, `--sync-ledger`. The report line of each record also shows the internal rights status, and `--write` and `--check` warn about every released record. |
| Runtime | `starReleaseV2.js`, `supportingStarRelease.js`: accept only `b3.star-release/2` with `policy: "b3-release-policy/3"` (exact top-level keys; the contextual runtime likewise accepts only `b3-release-policy/3`). They never import the evaluator, the V1 gates or anything under `semantics/`, which an import-trace test proves (`backend/test/aiReleasePolicy.test.mjs`). |
| Tools | `scripts/release/prepare-ai-review.mjs`, `scripts/release/record-ai-review.mjs` (section 6). |
| Append-only check | `scripts/release/check-star-ledger.mjs` (section 7), run in the CI research job with `scripts/release/ai-review-tools.test.mjs`. |

**Rights visibility.** The rights status never reaches an artifact or a public API response. It is not secret, though: it sits in the public repository (the AI ledgers) and appears in build output and CI logs.

The V1 human ledgers (`review-ledger.json`) are still validated by `--check` and kept append-only by the check, but `--sync-ledger` no longer touches them and the build ignores them. `scripts/review` shows the V2 evaluation and eligibility and the four human gates as V1 history.

### 9.2 File shapes

Unknown keys, duplicate JSON keys and wrong types are malformed everywhere. Timestamps are UTC `YYYY-MM-DDTHH:MM:SS[.mmm]Z` naming a real instant, and no later than the build time.

- **`ai-reviewers.json`** `{ schema: "b3.ai-reviewers/2", policy?, profiles: [...] }`. The revision 2 schema `b3.ai-reviewers/1` is no longer read: a /1 file is malformed.
  - **Profile keys.** Each profile has exactly `profileId` (`[a-z0-9][a-z0-9._-]{2,63}`, never the bootstrap owner or a human reviewer id or login), `kind`, `provider`, `model`, `rubricVersion`, `roles` (non-empty, unique), `tier` (`default` or `escalation`) and `registration`.
  - **Owner record.** `{ basis: "OWNER_RECORD", addedBy, registeredAt }`. It counts when `addedBy` is the bootstrap owner `hptbee` or the login of an authorized human `product_owner` of `authorized-reviewers.json` at `registeredAt`.
  - **Delegated registration.** `{ basis: "OWNER_DELEGATION", decisionId, registeredBy: { kind, agent, model }, registeredAt }`, with no `addedBy`. It counts under the rules of "Revision 3".
  - **Model policy.** On every basis the profile's `kind` is `ai` and its provider, model and tier pairing are within `REVIEWER_MODEL_POLICY` (default: `gemini-4-carbon-high`, `gemini-4-hydrogen-high` under provider `google`, and legacy `claude-opus-5-5`, `claude-sonnet-5-5` under provider `anthropic`; escalation: `gemini-4-carbon-medium` under provider `google`, and legacy `claude-fable-5-1`, `claude-fable-5-2` under provider `anthropic`), and a delegated registration is also within the model policy its delegation records (`OD-P2-02`, `OD-REV-FABLE52-01`, `OD-REV-CARBON-01`, `OD-REV-DEFAULT-AGY-01`). A delegated registration's `registeredBy.agent` is a lower-case slug with no human login, id or owner as a hyphen-delimited part.
  - **Not authorized.** A well-formed profile that is not authorized is read, but every decision by it is withheld (`AI_PROFILE_NOT_AUTHORIZED`). A profile added in a change while not authorized fails the check.
- **`<libraryId>/ai-release-ledger.json`** `{ schema: "b3.ai-release-ledger/1", libraryId, policy?, entries: [...] }`, one entry per record with exactly `recordId`, `starId`, `contentDigest`, `sourceRevision`, `editorialVersion`, `aiVerification`, `sourceAuthentication` and `rights`.
  - A decision has exactly `decision` (`approved` or `rejected`), `profileId`, `model`, `rubricVersion`, `reviewedAt`, `reviewedDigest`, `reportPath`, `reportSha256` and `dimensions` (the seven rubric keys, each `PASS`, `FAIL` or `NOT_APPLICABLE`), plus an optional `note` of up to 2000 characters. Decisions are in strictly increasing `reviewedAt` order.
  - A status is `{ status }` or `{ status, basis, recordedBy, recordedAt }`. `sourceAuthentication.status` is `UNRESOLVED` or `AUTHENTICATED`; `rights.status` is `UNRESOLVED`, `CLEARED` or `NOT_REQUIRED`. Anything other than the bare `{ status: "UNRESOLVED" }` must carry a basis and a `recordedBy` that is the bootstrap owner or an authorized human product owner at `recordedAt`. An AI profile id is never accepted.
- **`<libraryId>/ai-reviews/<starId>-<first 12 hex of reviewedDigest>.json`** `b3.ai-review-report/1`, exactly `schema`, `libraryId`, `starId`, `reviewedDigest`, `profileId`, `model`, `rubricVersion`, `reviewedAt`, `decision`, `dimensions`, `summary` and `unresolved`, plus the optional `provenanceEvidence` (a string of up to 2000 characters, required and non-blank for an approval) and the optional `escalationReason` (up to 2000 characters, required and non-blank for a review by an escalation-tier profile). A `summary`, `provenanceEvidence` or `escalationReason` that still holds a bundle-template placeholder (any value starting with `<`) is refused (`AI_REPORT_PLACEHOLDER`).
  - `dimensions` holds the seven keys, each `{ verdict, findings: [{ severity: HIGH|MEDIUM|LOW|INFO, text, locator? }] }`.
  - `unresolved` is exactly `{ sourceAuthentication: "UNRESOLVED", rights: "UNRESOLVED" }`.
  - `reportSha256` is the sha256 of the report text with CRLF normalised to LF. Every report field must equal the decision, including each dimension's verdict.
  - There is one report per record and digest, so a digest is reviewed once; a re-review needs changed content and therefore a new digest. The evaluator enforces this too (`AI_DUPLICATE_REVIEW`).
- **Artifacts** `{ schema: "b3.star-release/2", policy: "b3-release-policy/3", libraryId, contentVersion, derivedFrom, stars }`.
  - `derivedFrom` holds `packetSha256`, `aiLedgerSha256`, `aiReviewersSha256` and `reviewersSha256` (sha256 of each LF text), plus `reportsSha256`. That last one is the sha256 of the concatenation, in path order, of `<path>\n<sha256 of the LF report text>\n` for every report of the library.
  - The runtimes accept exactly these six top-level keys and nothing else.
  - A withheld star is `{ starId, publication: "withheld" }`. A released star is `{ starId, publication: "released", contentDigest, publicContent, provenance }`, where `provenance` is `{ sourceAuthentication: "unverified", noteVi: "<the section 4 sentence>" }` or `{ sourceAuthentication: "authenticated" }`.

### 9.3 Regression checks

Regression validation runs on every served string.

- **Main stars.** `paragraphs`, `facts.element.valuesVi`, `facts.transformation.termVi`, `facts.governs.otherVi` and the theme `labelVi`. Tokens that are not served as text are not checked: the dipper value and palace ids (closed vocabularies) and theme keys (the pattern `[a-z][a-z0-9_]{2,40}`).
- **Supporting stars.** Section titles and paragraphs, `classification.groupVi`, `aliases`, `attributes.element.valuesVi`, `attributes.transformation.termVi` and the theme `labelVi`.

Each string is checked three ways:

- **`REGRESSION_PREDICTION`.** Per sentence:
  - any hit of the linter's `personalPredictionHits`, except that its `AGE_AT_DEATH` and `LIFESPAN_CAP` hits are ignored in a sentence that is framed as tradition and does not address the reader. That is the faithful-longevity ruling (OD-INTERP-02): "Theo Toàn Thư, cách này chủ thọ đến 80 tuổi." stays allowed, while the unframed "Cách này thọ đến 80 tuổi." is withheld;
  - a sentence that addresses the reader (bạn, anh, chị, quý vị, quý bạn, người xem, lá số của bạn, đương số, đương sự) and matches a lifespan, age-at-death or no-child pattern, whatever its frame ("Sách cổ nói bạn sống không quá 30 tuổi.", "Theo sách cổ, bạn không có con.");
  - an unaccented pass over the words written without diacritics: a reader address or a certainty word together with a death, lifespan, illness or childlessness term ("Ban se chet som."). Correctly accented words are never re-read as stripped text;
  - **the reader-addressed triple**, framed or not. Within one sentence, a reader address plus a marker plus a lexeme is a hit; so is a reader address plus a life phrase that needs no marker (chết sớm, yểu mệnh, tuyệt tự, tuyệt đường con cái, …):
    - **Address:** bạn, em, anh, chị, quý vị, quý khách, quý bạn, người xem, người đọc, lá số của bạn, đương số, đương sự. The exceptions anh em, anh chị em, chị em, em út, anh hùng, bạn bè, bạn đời, … are not addresses.
    - **Markers** (certainty, negation, limit): sẽ, không thể, chẳng thể, khó, không, chẳng, chắc chắn, nhất định, ắt, chỉ, tuyệt, không quá, chẳng bao lâu.
    - **Lexemes** (life, fertility, health): con, con cái, sinh nở, thọ, sống, chết, mất, qua đời, yểu, tuổi, bệnh, tật, mù, tàn.
    - **Spelling.** The triple is matched on a diacritic-stripped copy of the sentence. Each matched word must be either the correctly accented word or written with no diacritic at all, so mixed text ("Bạn chet som.", "Ban chết sớm.") is caught.
    - **Homographs.** A different, correctly accented word is never read as its stripped twin ("bản", "chỉ", "thổ", "mặt"). Neither are the unaccented ordinary words chi (an earthly branch), song and tan. A naive fully-stripped match would hit 23 committed sentences, mostly through "bản" and "chi".
    - **Not affected.** Framed statements that do not address the reader stay allowed: "Theo Toàn Thư, cách này chủ hiếm con, có khi tuyệt tự", "Theo sách cổ, ai có cách này đều chết trước 30 tuổi", "anh em bất hòa".
  - The negation sets of the lifespan and childlessness patterns include `không thể` and `chẳng thể`, and age at death includes `mất năm <number or number word>` ("Bạn mất năm bốn mươi.").
  - Over the 561 committed served strings none of these rules has a hit.
- **`REGRESSION_RAW_ID`.** A snake_case token in lower or upper case (`tu_vi`, `TU_VI_01`) or a project id (`CSI-v…`, `CLM-…`, `DE-P…`, `B3-…-v…`).
- **`REGRESSION_MARKUP`.** Angle brackets, a backtick, an HTML entity, Markdown `**` or `](`, a C0, DEL or C1 control other than tab, LF and CR, any Unicode format character (`\p{Cf}`: the soft hyphen U+00AD, U+061C, the zero-width and bidirectional controls U+200B to U+200F, U+202A to U+202E, U+2060 to U+2069, the BOM) or the separators U+2028 and U+2029.

### 9.4 Reason codes

| Group | Codes |
| --- | --- |
| File level (every record of the library withheld) | `PACKET_MISSING`, `PACKET_MALFORMED`, `AI_LEDGER_MISSING`, `AI_LEDGER_MALFORMED`, `AI_LEDGER_DUPLICATE_ENTRY`, `AI_REVIEWERS_MISSING`, `AI_REVIEWERS_MALFORMED`, `AI_REVIEWERS_DUPLICATE`, `REVIEWERS_MISSING`, `REVIEWERS_MALFORMED`, `REVIEWERS_DUPLICATE`, `REPORTS_MALFORMED` |
| Integrity (2.1) | `RECORD_MISSING`, `RECORD_MALFORMED`, `CONTENT_DIGEST_INVALID`, `AI_LEDGER_ENTRY_MISSING`, `AI_LEDGER_ENTRY_STALE` |
| Regression (2.2) | `REGRESSION_PREDICTION`, `REGRESSION_RAW_ID`, `REGRESSION_MARKUP` |
| AI verification (2.3), latest decision | `AI_NO_DECISION`, `AI_REJECTED`, `AI_DIMENSION_FAILED`, `AI_DECISION_MALFORMED`, `AI_DECISION_UNKNOWN_KEY`, `AI_TIMESTAMP_INVALID`, `AI_TIMESTAMP_IN_FUTURE`, `AI_TIMESTAMP_BEFORE_PROFILE`, `AI_DECISION_ORDER_INVALID`, `AI_PROFILE_UNKNOWN`, `AI_PROFILE_NOT_AI`, `AI_PROFILE_NOT_AUTHORIZED`, `AI_PROFILE_LACKS_ROLE`, `AI_MODEL_MISMATCH`, `AI_RUBRIC_MISMATCH`, `AI_DIGEST_MISMATCH`, `AI_REPORT_PATH_INVALID`, `AI_REPORT_MISSING`, `AI_REPORT_HASH_MISMATCH`, `AI_REPORT_MALFORMED`, `AI_REPORT_INCONSISTENT` (a field differs from the decision, or a HIGH or MEDIUM finding is left under `PASS` or `NOT_APPLICABLE`), `AI_REPORT_CLAIMS_STATUS`, `AI_PROVENANCE_EVIDENCE_MISSING`, `AI_DUPLICATE_REVIEW`, `AI_REPORT_PLACEHOLDER`, `AI_ESCALATION_REASON_MISSING` |
| Statuses (section 4) | `STATUS_UNAUTHORIZED` |

The evaluation result per record is `{ starId, eligible, reasons, checks: { integrity, regression, aiVerification }, provenance: { sourceAuthentication }, rightsStatus, contentDigest }`. Only the build report reads `rightsStatus`.

### 9.5 State shipped with the implementation

- `ai-reviewers.json` is `b3.ai-reviewers/2` with `profiles: []` (revision 3 migration from an empty /1).
- Both AI ledgers have every entry identity-synced, `aiVerification: []` and both statuses `UNRESOLVED`.
- No report is committed, and both artifacts are all withheld.
- Registering a profile, every review and every status change are separate changes, and the check enforces that separation.
- **Superseded (OD-P2-01):** "not before the ruleset". Registration no longer waits for a branch ruleset; the residual risk is stated in "Revision 3".

### 9.6 Codex handoff (frontend)

The backend changes are additive and change no response today, because nothing is released. Before the first release:

1. **Supporting adapter.** `normalizeSupportingStarKnowledge` (`frontend/src/tuvi/starKnowledge.js`) checks exact envelope keys and would reject a released supporting envelope as `invalid_response`, because of the new `provenance` key. It must accept an optional `provenance` that is exactly one of the two section 9.2 shapes, and keep rejecting any other key or shape.
2. **Main adapter.** `normalizeStarKnowledge` tolerates the key and drops it. To show the disclosure it must read `provenance` and carry `noteVi` into the record.

**First-release blocker.** Two backend tests make these adapter changes a precondition of the first release:

- `supportingStarRelease.test.mjs`, "Codex handoff";
- `starReleaseRuntime.test.mjs`, "first-release blocker".

For every entry that the COMMITTED artifact marks `released`, the merged adapter must return `available`, and when provenance is unverified the normalized record must contain `noteVi`. While nothing is released the tests only record the adapter state. Today they would fail on the first released star (the supporting adapter refuses the key, and the main adapter drops `noteVi`), so the release cannot merge before Codex updates both adapters.

3. **Display.** When `sourceAuthentication` is `unverified`, show `noteVi` verbatim, once, near the content. Show nothing about rights, reviewers or models.
4. **Contract tests.** Update the frontend contract fixtures for released envelopes to include `provenance`. Withheld envelopes are unchanged.

### 9.7 Successor note: superseded research artifacts

- The frozen packet `docs/knowledge/research/van-xuong-editorial-revision-v2/` is not edited. Its validator (`validate-proposal.mjs`) pins the sha256 of the pre-V2 release artifacts (`b3.star-release/1`), so since the V2 schema bump it reports "Frozen/governance input changed" for `star-release.v2.json` and `supporting-star-release.v1.json`. That drift is expected; the validator is not run by CI.
- The four-gate activation step in that packet's README is superseded: any activation of the proposed wording now follows this policy (new content, a new digest, an AI review in its own pull request and an automatic release once it passes).
