# Domain activation packages and post-EOL governance readiness (2026-11)

> **Workflow override (2026-11-01):** Mandatory Owner signing, SSH fingerprints, `allowed-signers` and OA-0/OA-1 proof requirements described in the historical analysis below have been **retired** by Owner instruction. Use explicit GitHub issue/PR decision records, exact source/contract hashes, independent review, and trusted-base checks instead (see [AGENTS.md](../../AGENTS.md#owner-decisions--simplified-workflow-effective-2026-11-01)). This package has **not** adopted any domain decision. The no-signature decision-record runtime is implemented in [M3 runtime](../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md#future-d-8--d-8a-adoption-no-signing); its canonical pins remain empty and default loading stays closed. The analysis and JSON package below are historical preparation, not current signing instructions or an adoption.


**Record identity:** `DAP-2026-11/v1`. **Status: `RECOMMENDED_PENDING_OWNER_ADOPTION`.** This record activates nothing.

| Field | Value |
| --- | --- |
| Prepared by | Lead B, Governance and Domain lead. An AI agent: Claude Opus 5.5 (`claude-opus-5-5`), with Claude Sonnet subagents for tooling (model `sonnet`) and fresh Claude Opus reviewers (model `opus`). An orchestrating agent delegated the work. That delegation is not an owner decision. |
| Baseline | `origin/main` `351d146a` (merge of PR #334) |
| Machine-readable form | [DOMAIN_ACTIVATION_PACKAGES_2026-11.json](DOMAIN_ACTIVATION_PACKAGES_2026-11.json) |
| Not done here | No adoption record, pin, signature, `authorizedBy`, reviewer, approval or authorization is written or implied. No adopted or frozen document, no `authority.js`, no frozen research and no live research config is edited. No GitHub setting is changed; every GitHub fact comes from read-only `GET` calls. |

Labels: `SOURCE_FACT` (checked here, with the method), `ENGINEERING_DECISION`, `OWNER_ADOPTION_REQUIRED`, `BLOCKED`, `SIMULATION` (never a PASS, never production).

## 1. The EOL adoption (PR #334): what it proves

| # | Check | Result | Label |
| --- | --- | --- | --- |
| E1 | `gh api repos/hptbee/b3_tuvi/commits/783bd7a6` | Author and committer `hptbee <hptbee@gmail.com>`, `verification.verified: true`, `reason: "valid"` | `SOURCE_FACT` |
| E2 | `gh api users/hptbee/ssh_signing_keys` | One key, id `1289650`, title "b3 owner signing", `created_at` `2026-10-31T21:31:43+07:00` (14:31:43Z), `ssh-ed25519 …ORxyh`, fingerprint `SHA256:y+6gI4CImqe/03gxLo7BxY6hgldsdaWUACr7nh1qkpk` (computed with `ssh-keygen -lf`) | `SOURCE_FACT` |
| E3 | `gh api repos/hptbee/b3_tuvi/pulls/334` and merge `351d146a` | PR opened and merged by `hptbee`. Base `cd8b4d0e`, head `783bd7a6`. The merge's parents are `cd8b4d0e` and `783bd7a6`; committer `GitHub <noreply@github.com>`, `verified: true`, `reason: "valid"` | `SOURCE_FACT` |
| E4 | `scripts/trust/verify-owner-range.mjs`, run from the agent shell, with an allowed-signers file **created by this agent** in its scratchpad, outside the repository, from the GitHub-listed key in E2 | See §1.1 | `SOURCE_FACT` (verifier behaviour) |
| E5 | `validate-research.mjs`; `freeze-research.mjs --check`; `eol-correction-state` | exit 0, `problems:0`, "Research integrity checks PASSED"; exit 0, `{"wouldAdd":0,"changedExisting":0,"pinBlobMismatch":0,"eolEquivalentPin":0,"overridesUnauthorised":0}`; live config `APPLIED` with no problems | `SOURCE_FACT` (local) |

### 1.1 Verifier runs (they show how the verifier behaves; they are not an owner action)

The allowed-signers file was made by an agent from the GitHub key list, not pinned out of band by the owner. A `VERIFIED_LOCALLY` verdict here therefore shows only that commit `783bd7a6` carries a valid SSH signature by the key GitHub lists for `hptbee`.

| Run | Arguments | Verdict | Exit |
| --- | --- | --- | --- |
| R1 | the listed key; `--base cd8b4d0e --head 783bd7a6 --merge 351d146a` | `INCOMPLETE`. Every check is PASS except `MERGE_WEBFLOW_SIGNATURE`, which is UNVERIFIED by design: GitHub's web-flow key is not available locally. E3 gives the GitHub-side answer, but it came from the agent shell. | 1 |
| R2 | the listed key; `--base cd8b4d0e --head 783bd7a6` | `VERIFIED_LOCALLY`. SIGNED_RANGE 1/1, TRUSTED_BASE PASS, TRUST_ROOT_CHANGES: `M scripts/research/research-ci.config.json` | 0 |
| R3 | a freshly generated unrelated key; same range | `FAILED`, "signature key not found in the allowed-signers file" (negative control) | 1 |
| R4 | the listed key; `--base 7743506c --head cd8b4d0e` (agent commits) | `FAILED`. `cd8b4d0e` is a web-flow merge (an OpenPGP signature, refused), and `44adc931` is unsigned (negative control) | 1 |

### 1.2 Classification

**`OWNER_SIGNED_KEY_ON_AGENT_HOST`.** The adoption is authentically signed by the registered owner key (E1, E2, R2). OA-0 is **not** satisfied, so the signature does not prove that the human owner, rather than a process running under that account, made the commit.

| Fact | Evidence | Label |
| --- | --- | --- |
| The signing key's private half is on the agent host | A private key file sits in the agent OS account's `~/.ssh`, next to the public key whose fingerprint matches E2. The agent OS account can modify the file (ACL `M`). The key type is `ssh-ed25519`, which is not a hardware-backed `sk-` key. This agent never opened, loaded or used the private key. **Incidental evidence:** a reviewer subagent's unsigned scratch commit, made outside the repository, fell through to the global signing config. `ssh-keygen` then asked for a passphrase and failed without one, so no signature was created. The key is therefore passphrase-protected and was not loaded for that session. A passphrase typed on this host remains exposed to processes in the same account. | `SOURCE_FACT` |
| Global git config signs every commit with that key | `gpg.format=ssh`, `user.signingkey` points to that key's `.pub`, and `commit.gpgsign=true`. The owner's "pinned" allowed-signers file is in the same account. An agent commit made without `-c commit.gpgsign=false` tries to sign with the owner key. Today that fails at the passphrase prompt, as above. It would succeed if the key were loaded in an agent or the passphrase cached. | `SOURCE_FACT` |
| Agents still hold the owner's GitHub token | `gh auth status`: logged in as `hptbee` (keyring), scopes `gist, read:org, repo, workflow` | `SOURCE_FACT` |
| Timeline | The key file was written at 20:50 local time (file modification time). The key was registered at 21:31:43 local. The commit's committer date is 14:30:08Z (21:30:08 local), 95 s before registration. Commit dates are chosen by whoever creates the commit, so they do not establish when the signature was made. | `SOURCE_FACT` |

**Consequences.**
- The R-1 integrity blocker named in M3-DFR-D8/1 `activationGate` is technically cleared on `main`: research CI is green and the frozen pins are honoured.
- Its owner authentication is `OWNER_SIGNED_KEY_ON_AGENT_HOST`. That is stronger than the earlier `OWNER_IDENTITY_UNVERIFIABLE`, because an owner-registered key signed it. It is weaker than OA-1 as recommended, which wants a key kept off the agent host or touch-required.
- Every later "owner-signed" commit made on this host has the same limit until OA-0 is done.
- PR #334 itself is not modified or re-adopted.

## 2. Governance and trust readiness

| Gate | State at `351d146a` | Finding | Severity | Status / owner action |
| --- | --- | --- | --- | --- |
| **OA-0** credential separation | Not done (§1.2) | **G-1.** The owner's signing key, its allowed-signers pin, the `hptbee` GitHub token, and a global git config that signs every commit by default are all reachable from the agent account. The key's passphrase is the only barrier, and the passphrase is typed on the same host. OA-1 signatures cannot yet tell the owner from an agent. | CRITICAL (governance; not an engineering defect) | Owner: move the signing key off the agent host, or replace it with an `sk-ssh-ed25519` key (touch required). Remove `commit.gpgsign` and `user.signingkey` from the agent account's global config. Keep the allowed-signers pin outside the agent account. Revoke the agent-reachable `hptbee` token and give agents a separate write-only account (OD_M1_FINAL_DECISIONS OA-0). |
| **OA-1** trusted key verification | One key registered (E2). The verifier works (§1.1). | The verifier proves signatures by the keys in the supplied file. It does not prove who holds them (its own CAVEAT). | — | Owner: pin the fingerprint `SHA256:y+6gI4CI…kpk` out of band, or a replacement key after G-1, in an allowed-signers file kept off the agent host. |
| **Domain adoption procedure** | — | **G-2.** `scripts/trust/oa1-adapter.mjs` verifies a record only when the record path has exactly one commit, and every commit touching `authority.js` from the pin onward is owner-signed and not web-flow. Both checks run with `--full-history`, so merges are included. A GitHub "Create a merge commit" merge (web-flow) therefore makes a record or pin **permanently unverifiable** (`RECORD_HISTORY_NOT_SINGLE_COMMIT`, or a web-flow commit refused). That contradicts OD_M1_FINAL_DECISIONS §4 ("Every owner PR is merged with a GitHub 'Create a merge commit'; fast-forward pushes are not used") and the R-1 runbook §1. | HIGH (procedure conflict; fails closed, no fail-open) | The reconciled procedure is in §4.2. The owner chooses between: (a) a linear fast-forward push of the owner-signed commits for domain adoptions (recommended; GitHub marks the PR merged); or (b) an owner-reviewed adapter change that accepts a web-flow merge whose `^2` chain passed `verify-owner-range` (a, b). This record does not edit OD_M1 §4. |
| **Domain adoption is one-shot per contract version** | — | **G-3.** The record path may have exactly one commit. A record cannot be amended later, for example to add D8 S3 or D3 S3 after a first record with S1/S2. A second tick needs a new contract version (new `adoptionName` and path), which is an engineering change. | MEDIUM (owner-facing) | The owner decides **every** statement of a contract in its single record (§3). |
| **Pin lifetime** | `TRUSTED_ADOPTION_RECORD_SHA256` is empty | **G-4.** After a pin exists, **any** later commit touching `authority.js` that is not owner-signed, such as an agent's comment fix (C01/X1), closes every record pinned before that commit, **permanently**. The verifier's range starts at the earliest commit holding the pin, so the unsigned commit stays in it, and re-signing later cannot remove it. The record cannot take a second commit either (G-3). Recovery needs a new contract version (a new `adoptionName` and path) or a rewrite of `main`. This fails closed. | MEDIUM (operational) | The C01 comment fix to `authority.js` (another lead) should merge **before** any pin. After pinning, `authority.js` becomes owner-only. |
| **Trusted base and E-2** | `run-at-base.mjs` and `makeTrustedBase` are built and tested (81/81 trust tests) but not wired. No production caller builds `trustedBase`: `loadDomainContractAuthority` is called without one everywhere (`backend/src`, `backend/scripts`). | Without base-revision wiring, every present record is `TRUSTED_BASE_UNAVAILABLE`. **The owner's adoption actions are necessary but not sufficient.** | — (known gap) | An owner-reviewed wiring change that injects `makeTrustedBase` loaded from base-revision code (OD_M1 §7), plus the `ci.yml` E-2 change. |
| **M1 attestation activation** | `validate-attestation-enforce.mjs`: `INERT (base 351d146a…): PASSED (0 problem(s)); revision 3.1 not adopted`, exit 0 | None new. G1–G6 are unchanged. | — | OD_M1 §3 steps 4–7 |
| **Domain-contract authority** | Pins verified: spec `077a0803…`, the four MDC texts, `d2-d4-d5-contracts.v1.json` `be5604c4…`, and the D2/D4/D5 docs match their LF pins. The gate is closed. | The `final-trust-domain-head-conformance.mjs` probe (Codex B, T1) now exits 1 on an **assertion about its own fixture**. Its fixture also triggers `DECISION_SPEC_CHANGED` and `TRUSTED_BASE_UNAVAILABLE`, so the T1 head-only activation is refused (#325 trusted-base condition 5). The probe needs a fixture refresh. That is for Codex B; `scripts/verification/` is not edited here. | LOW (QA tooling) | None |
| **Trust-root coverage** | `trust-roots.json` and the generated §4 pathspec cover `domainContracts/`, `stars/`, the spec and the MDC texts (`trust-roots.test.mjs` passes) | `final-trust-audit-conformance.mjs` (T3) still parses the short, superseded pathspec block in OD_M1 §4 and reports 14 missing paths. The generated block below it covers all 14. The residual risk is an owner who copies the short block. `d2-d4-d5-contracts.v1.json` and D2/D4/D5 docs are not trust roots; they have no adoption mechanism and stay inert. | LOW | Codex B: point T3 at the generated block. A later owner-reviewed edit should remove the superseded block. |
| **Actions and repository protection** | `actions/permissions`: `{"enabled": false}`. `branches/main/protection` and `rulesets`: HTTP 403 (Free plan). The repository is private. | Unchanged since OD_M1 V2–V4. Nothing server-side stops a direct push to `main`. | — | ADMIN-1 (enable Actions); CO-1 (Pro plus ruleset, or a recorded Free-plan alternative) |
| **EOL readiness tool after adoption** | Before this change, `eol-correction-readiness.mjs` printed `NOT_READY` (exit 1), and 5 of 8 of its tests failed on `main`. They assumed the live config was unapplied. | **G-5 (fixed here).** The tool now reports `ALREADY_APPLIED` (exit 0) when the real checks hold and the live state is `APPLIED`. The line says this shows well-formedness only, not owner action. It keeps `READY_FOR_OWNER` for `UNAPPLIED` and `NOT_READY` for anything else. `--emit-candidate` writes nothing once the correction is applied (exit 2). The tests use the pre-correction base from Git (`loadBaseConfig`), as #333 did for L4b. | MEDIUM | Fixed: `scripts/research/eol-correction-readiness.mjs` and its test |
| **Latent D-5 marker check** | See §5.3 | **G-6.** `d5S1Trigger` looks for Tuần/Triệt as entries of category `marker` in `palace.stars`. The engine records them as the palace flags `isTuan`/`isTriet`, never as stars (0 of 138,240 casts, §5.2). The `D5_MARKER_READING_OPEN` branch is therefore reachable only on synthetic input. Today this is harmless: no engine cast leaves R-LITERAL empty. It would fail open if a later roster change made R-LITERAL empty while a flag is set. | LOW (latent) | An engineering fix inside `d5VoChinhDieu.js`, which is outside this lead's scope: read the flags as well. Reported, not edited. |

## 3. Domain activation packages

The common mechanism, verified in `authority.js` and `oa1-adapter.mjs`, is in §4. The figures below come from `node backend/scripts/m3DomainContractMetrics.mjs` (read-only), run at `351d146a`. **The gate-closed row is production. Every other row is `SIMULATION`** (capability `SIMULATED_ADOPTION_TEST_ONLY`, `adopted:false`, publication 0). The simulated rows are never adoption, production or release.

### 3.0 M3 impact (actual evaluation, 1,437 ENGINE_CAST witness observations on 496 canonical charts)

Run at `351d146a`. Exit 0, `passed: true`, 26/26 assertions, 1,176 s. Gate-closed outcomes equal `verifyP2Wave1/2` on 1,437 of 1,437 (unit, witness) pairs. Output sha256 `68ad9f97…` (scratch file, not committed).

| Mode | Kind | Positive-eligible | Verified | Partial | Unresolved | Lifted units | Publication |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gate closed (real loader) | **Production (today)** | 20 | 17 | 3 | 0 | 0 | 0 |
| All 8 decisions, real unapproved profile | SIMULATION | 57 | 46 | 11 | 33 | 37 | 0 |
| All 8 decisions + simulated R6 approval | SIMULATION | 88 | 53 | 35 | 33 | 68 | 0 |
| 7 decisions (no DN-COMBINED) + simulated R6 approval | SIMULATION | 81 | 52 | 29 | 33 | 61 | 0 |

A unit counts toward every decision in its lifting combination. Columns 4 and 5 are units lifted by that decision **alone**.

| Decision | Lifts, unapproved profile (SIMULATION) | Lifts, simulated R6 (SIMULATION) | Lifted by this decision alone, unapproved | Alone, simulated R6 |
| --- | ---: | ---: | ---: | ---: |
| `MDC-D8/1#D8-REG` | 16 | 22 | 11 | 11 |
| `MDC-D8/1#D8-L-AGREE/2` | 8 | 18 | 3 | 3 |
| `MDC-D1-D6/1#D1` | 0 (`PROFILE_NOT_APPROVED`) | 31 | 0 | 12 |
| `MDC-D1-D6/1#DN-COMBINED` | 2 | 7 | 1 (`thai_duong:04c`) | 1 |
| `MDC-D1-D6/1#D6` | 0 (display attribution only) | 0 | 0 | 0 |
| `MDC-D3/1#L-10` | 3 | 6 | 0 | 0 |
| `MDC-D3/1#D3-HUA-AGREE` | 1 (`thai_duong:20a`, with L-10 and D8-L-AGREE/2) | 1 | 0 | 0 |
| `MDC-D8A/1#D8A-SOLO` | 15 | 24 | 15 | 15 |

**Fidelity notes for the owner (SIMULATION; no ruling).** The metrics compare each output with the research packets' literal `witness.expected`.
- **D-F1.** `P2M3:pha_quan:menh:21a` `pos_solo`. The spec regression case expects `CONTESTED (Rule E peer)`. With the simulated R6 approval, the peer `pha_quan:19` becomes `DOES_NOT_APPLY`, so the unit becomes `APPLIES_UNDER_CONVENTION`. The integration test documents this as mode-dependent. The spec case holds only while D-1 is unapproved, so it must be re-stated when D-1 activates.
- **D-F2.** `M3:menh:thien_co:16b` `excluded_1` and four alternative-reading witnesses of `thai_am:12` expect `EXCLUDED` but give `DOES_NOT_APPLY` under L-10 (with D1 for `thai_am:12`). Both results are negative, so no positive is created. The difference between "excluded" and "condition not met" needs a domain review before activation.
- **D-F3.** With simulated R6, 20 witnesses whose literal expectation is open become `APPLIES_UNDER_CONVENTION`: 19 were `UNRESOLVED`, and 1 was `CONTESTED` (D-F1). With the unapproved profile there is 1. Separately, open literals close to a **negative** result: 61 `UNRESOLVED`→`DOES_NOT_APPLY` with simulated R6, against 18 unapproved. There is also 1 `UNRESOLVED`→`CONTESTED`. Those literals were written while the decisions were pending, so a decision resolving them is the intended effect. Both the positive and the negative closures still need per-unit editorial review before any release, so that no reading is hidden or weakened (OD-INTERP-02).
- **D-F4.** The spec cases that expect plain `APPLIES` (for example `cu_mon:16` and `pha_quan:02`) are emitted as `APPLIES_UNDER_CONVENTION` by design: the runtime never lifts to plain `APPLIES`. This is the largest class of mismatches with a **positive** literal: 22 witnesses unapproved, 29 with simulated R6 and 28 without DN-COMBINED. The largest class overall with simulated R6 is open→`DOES_NOT_APPLY` (D-F3). Also `CONTESTED`→`UNRESOLVED` (two open classes) occurs 24 times with the gate closed, which is production today, then 13, 10 and 11 in the three simulated modes. It creates no determinate result. These spec cases must be re-stated at activation.

### 3.1 D-8: project coding conventions

| Item | Package |
| --- | --- |
| Contract / spec | Contract `MDC-D8/1` (decision `M3-DFR-D8/1`). Reviewed text `docs/planning/M3_DECISION_CONTRACT_D8.md`, LF sha256 `52340f3c030bf1875eff8b14625ca91190606f2377aae05d3c08fc7bcc5560f0`. Spec `docs/planning/m3-domain-decisions.v1.json` (`M3-DFR/1`), LF sha256 `077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a`. Registry `docs/knowledge/research/v3-domain-rulings-p1/conventions.json` `87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe`. |
| Source evidence | The registry's own text for the 11 ids. All 313 units' `conventions`, `nodes`, `alternatives` and `notComputable` were recounted in M3_DOMAIN_FINAL_REVIEW §3.1. PVE is "not attached to nodes" in the registry, yet `liem_trinh:06` attaches it. 34 units record alternatives under adopted ids that the registry does not list. |
| Recommended option | **ADOPT S1+S2 (D8-REG over the 11 ids; PVE not adopted) and S4. S3 (D8-L-AGREE/2) also, in the same record (G-3).** Rationale: S3 is required by D3-HUA-AGREE, and it only makes results determinate where every recorded alternative agrees. Without S3, those units stay UNRESOLVED. That is safe, but D3 S3 can then never activate. |
| Decisions and statements | `MDC-D8/1#D8-REG` needs {S1, S2}. `MDC-D8/1#D8-L-AGREE/2` needs {S3}. S4 records what stays open. |
| Unresolved disputes | OQ-3, OQ-4, F1, F4, W1A-YEAR-PILLAR, M3W2B-STEM-BRANCH-LIST and OQ-5 stay open, as does "which entry governs the pair" (`D8_WITHHELD`). PVE is withheld. CO-1 and R-GRADE are routed to D-8a, FDEF to D-2, DSP-60 to OQ-4 and TREE-LIMIT to engineering. SI-1, DSP-53, DSP-41, DSP-66 and DSP-55 are deferred. The completeness of the AI-enumerated alternatives is a residual risk. |
| M3 impact | Tag level: 12 strict units for D8-REG alone (`cu_mon:03` and `liem_trinh:06` are withheld). Evaluated: see §3.0 `byDecision`. Production: 0 lifted. |
| Regression (from the spec) | **+** `M3:menh:thien_tuong:17` `APPLIES_UNDER_CONVENTION`, decisive [DSP-64]. **−** `thien_tuong:17` `DOES_NOT_APPLY`. **UNKNOWN** `liem_trinh:06` `UNRESOLVED (CONVENTION_NOT_ADOPTED:PVE)` where Liêm Trinh is present, `DOES_NOT_APPLY` where absent. **Contested** `liem_trinh:11a` `UNRESOLVED (CONVENTION_ALTERNATIVES_DISAGREE)`. **Boundary** a registry hash mismatch gives `REGISTRY_HASH_MISMATCH`; a product over 64 gives `CONVENTION_PRODUCT_LIMIT`. |
| Behaviour closed vs adopted | **Closed (today):** every D8-tagged positive stays `UNRESOLVED (WAVE2_AUTHORITY_PENDING)`. **Adopted and wired:** a positive whose decisive node is an adopted id is `APPLIES_UNDER_CONVENTION`, labelled "theo quy ước của B3", never `APPLIES`, with its flags. Publication stays `WITHHELD` until Release governance V2 is met per record. |
| Owner action | Record `docs/planning/adoption/M3-D8.adoption.json`, `decisionRef.decisionId` `M3-DFR-D8/1`, `statementsAdopted` `["S1","S2","S3","S4"]` (or without S3, knowing G-3). Then §4. The integrity-blocker precondition is met technically (§1.2). |

### 3.2 D-1/D-6: brightness

| Item | Package |
| --- | --- |
| Contract / spec | `MDC-D1-D6/1` (`M3-DFR-D1D6/1`). Text `docs/planning/M3_DECISION_CONTRACT_D1_D6.md` `cd41401076465f8d6f295ac71723ff2f5a3d3fbdc343a97ef2449d49cb7626b6`. Profile `w2-iztro-juan2` v1, content hash `f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555` (`unapproved`, 0 reviewers). Spec as in §3.1. |
| Source evidence | J2:126–386, re-scanned in M3_DOMAIN_FINAL_REVIEW §4.1. It has three cross-line contests: 天梁 申 (J2:338 against J2:341); 太陰 酉戌亥 (J2:258 against J2:260); 貪狼 辰戌丑未 (J2:282 against the table). Display uses T1 (`starStatus.json` `2e354de3…`), and the two differ in 37 of 50 Wave 1 units. B10D18 is an untranscribed Ming Q&A record (SA-09). B4D08 is a Ming 天機 chart, not a profile (SA-08). Both are marked HUMAN_REVIEW_NEEDED. |
| Recommended option | **ADOPT S1+S4 (D1 with A1′ and the attribution rule) and S3 (D6-B display labels).** **S2 (DN-COMBINED) is the owner's call.** DN-AGREE/1 is conservative: it is determinate only at 子 and 午, and it carries a high-latitude and clock-time residual. Under simulation it adds positive-eligible units over the no-DN row (§3.0). Withholding it keeps Thái Dương grade leaves `DN_GRADE_OPEN`, which is safe. The proposal also asks the owner whether to adopt the visible D-6 display change now or defer it; S3 can be deferred without affecting D1. |
| Decisions and statements | `D1` needs {S1, S4}. `DN-COMBINED` needs {S1, S2} and requires D1. `D6` needs {S3}. |
| Unresolved disputes | The B10D18 and B4D08 variants are disclosed in `disputes[]` and never decisive. Whether an AI reviewer counts toward R6 is the owner's question. J2 may hold conflicts a regex cannot see; a human read of J2 is still owed. AM-DAY-NIGHT is open. |
| M3 impact | Tag level: 19 for D-1 with A2. **Production: nothing, even after adoption,** until an R6 approval record with at least two real reviewers covering INF-W2-FOLD-01 exists (`PROFILE_NOT_APPROVED`). Compare §3.0 "real unapproved profile" against "simulated R6 approval". |
| Regression | **+** `M3:menh:cu_mon:16` `APPLIES` after activation. **−** `cu_mon:16` `DOES_NOT_APPLY`. **UNKNOWN** any J2 leaf on an unknown cell `UNRESOLVED (UNKNOWN_CELL)`; `thien_co:10` `UNRESOLVED (OVERLAY_PENDING_QBR01A)`. **Contested** a 陷 leaf at 天梁 申 `CONTESTED (CROSS_LINE_GRADE_CONTEST)`; `tham_lang:04a` `CONTESTED` under J2:282. **Boundary** a 陷 leaf at 太陰 酉 `NO_MATCH` (both grades agree); a Thái Dương grade leaf at an hour other than 子 or 午 (spec: 卯, 酉, 辰) `DN_BOUNDARY_OPEN`; Mệnh at Mùi, Thân or Dậu `DN_GRADE_DISAGREE`. Spec cases that expect `APPLIES` are emitted as `APPLIES_UNDER_CONVENTION` (D-F4). |
| Behaviour closed vs adopted | **Closed:** every brightness leaf is `UNRESOLVED`, and the display is unchanged. **Adopted with no R6:** still `PROFILE_NOT_APPROVED`. **Adopted, R6 and wired:** J2 leaves evaluate. Each reading names the J2 grade and source, never the T1 grade. D6 is attribution only, and the chart display is not wired. |
| Owner action | Record `M3-D1-D6.adoption.json` (`M3-DFR-D1D6/1`), with `statementsAdopted` `["S1","S3","S4"]` or `["S1","S2","S3","S4"]`. Then §4. Separately, a profile approval record (decisionRef `Q-BR-04`, version 1, the hash above, covers `INF-W2-FOLD-01`) naming reviewers who actually reviewed the table. No reviewer may be fabricated. |

### 3.3 D-3: Tứ Hóa

| Item | Package |
| --- | --- |
| Contract / spec | `MDC-D3/1` (`M3-DFR-D3/1`). Text `docs/planning/M3_DECISION_CONTRACT_D3.md` `5904e9906979c947230b28c2374a8300177bb92025b4fcf19a05b847812e5b95`. Five profiles: `quanshu-ming-w1-ai` `2cc2ac72…`, `quanshu-qing-ws2` `0158f95f…`, `t1-tan-bien-8-23` `cbf8f23a…`, `iztro-nanpai-2f00e2ab` `0ee546cd…`, `RUNTIME_ENGINE` `0ee546cd…`. That is four distinct contents. |
| Source evidence | `tuHoaCarrier` over 40 cells: 36 agree. Four are disputed: 庚 Khoa (Ming: Thiên Đồng), 庚 Kỵ (Ming: Thiên Tướng), 辛 Quyền (T1: Thiên Lương) and 壬 Khoa (Ming and Qing: Thiên Phủ). `verifyRuntimeEngineProfile()` reports 0 mismatches. |
| Recommended option | **ADOPT S1+S2+S4 (L-10 with the lexical/temporal guard; the chart-casting table unchanged). Tick S3 (D3-HUA-AGREE) only together with D8 S3.** D3-HUA-AGREE requires `D8-L-AGREE/2`. |
| Decisions and statements | `L-10` needs {S1, S2, S4}. `D3-HUA-AGREE` needs {S3}, and requires L-10 and D8-L-AGREE/2. |
| Unresolved disputes | The 庚, 辛 and 壬 cells stay visible: a result that depends on them is `TU_HOA_PROFILE_DEPENDENT`, with the witnesses named. The 化X lexical reading (MARKER_IN_HOST, HOST_CARRIER) is withheld. The source bytes behind the cells are not verified; profile contents were evaluated. |
| M3 impact | Tag level: **0 strict units for D-3 alone.** `thai_duong:20a` is agreement-gated, `pha_quan:21b` is withheld, and 8 units are guarded. Its value is joint with D-8 (§3.0 `byCombination`). |
| Regression | **+** `P2M3:vu_khuc:menh:05a` determinate under all five profiles, on Giáp, Ất, Bính, Đinh, Mậu, Kỷ and Quý charts only. **−** `pha_quan:21b` `DOES_NOT_APPLY` when the stem or host gate dominates. **UNKNOWN** `pha_quan:21b` `UNRESOLVED (TU_HOA_TEMPORAL_READING_OPEN)`; `thai_am:05e` (化科權祿); `tham_lang:03` `TU_HOA_LEXICAL_HUA_X_OPEN`. **Contested** any Canh Hóa Kỵ unit `TU_HOA_PROFILE_DEPENDENT {thien_tuong, thien_dong}`. **Boundary** chart casting stays `RUNTIME_ENGINE`, byte-identical. |
| Behaviour closed vs adopted | **Closed:** `TU_HOA_BINDING_UNRESOLVED` stays in the primary result. **Adopted and wired:** Hóa leaves are determinate only on unanimity across the five profiles, and natal chart output is unchanged. |
| Owner action | Record `M3-D3.adoption.json` (`M3-DFR-D3/1`), with `statementsAdopted` `["S1","S2","S4"]` or `["S1","S2","S3","S4"]`. Then §4. |

### 3.4 D-8a: SCOPE-1 host-star scope

| Item | Package |
| --- | --- |
| Contract / spec | `MDC-D8A/1` (`M3-DFR-D8A/1`). Text `docs/planning/M3_DECISION_CONTRACT_D8A.md` `621a8ba920d55b469914b612bcec1c1418ff4908841efe6f21acf31c81a88c29`. |
| Source evidence | All 46 encodings are `or(host_stars exact [host], unresolved)`. J2:577, 590 and 665 and the 獨守 lines all sit outside the Mệnh section, and no co-host reading is chosen. Placement geometry gives each of the 9 hosts a solo Mệnh seat. |
| Recommended option | **ADOPT S1+S2 (D8a-0 with solo agreement, HOST-STARS-EXACT/2 fail-closed).** |
| Decisions and statements | `D8A-SOLO` needs {S1, S2} |
| Unresolved disputes | Which reading (REPLACE, DIRECTIONAL or ADD) holds on co-hosted charts stays open. Co-hosted charts stay `UNRESOLVED` with SCOPE-1 decisive. Rule E peers make `liem_trinh:02` `CONTESTED` whenever a peer is live. |
| M3 impact | Tag level: 15 units on solo-host charts only. Calendar certainty is a caller input, not a chart fact (known gap). |
| Regression | **+** `P2M3:pha_quan:menh:02` `APPLIES` in the spec, emitted as `APPLIES_UNDER_CONVENTION` (D-F4), on a solo chart, with SCOPE-1 non-decisive. **−** `pha_quan:02` `DOES_NOT_APPLY`. **UNKNOWN** `pha_quan:02` co-hosted `UNRESOLVED`, decisive SCOPE-1; any of the 15 with an incomplete inventory `UNRESOLVED (INSUFFICIENT_FACTS)`. **Contested** `pha_quan:21a` `CONTESTED (Rule E peer)`. |
| Behaviour closed vs adopted | **Closed:** D-8a-tagged positives stay `UNRESOLVED`. **Adopted and wired:** solo-host charts with a complete 14-star inventory and `COMPUTED` calendar certainty may lift, to `APPLIES_UNDER_CONVENTION`. |
| Owner action | Record `M3-D8A.adoption.json` (`M3-DFR-D8A/1`), with `statementsAdopted` `["S1","S2"]`. Then §4. |

### 3.5 D-2, D-4 and D-5 (kept separate)

`D2-D4-D5-CONTRACTS/v1` (`docs/planning/d2-d4-d5-contracts.v1.json`, LF `be5604c4a06d15ec98bd9ee8c4528337434f6917d808ad2931080db9d582f826`) has **no adoption mechanism**. `authority.js` mints only `MDC-*` keys, so `d245Authority()` is always closed, whatever capability is passed. Adopting D-2, D-4 or D-5 needs a new engineering mechanism, reviewed by the owner, before any owner record could take effect. None of them is part of the four packages above, and none changes their figures.

## 4. Exact owner action (verified in code)

### 4.1 What activation requires

These requirements come from `authority.js` `adoptionRecordProblems`/`trustedBaseProblems`, `contracts.js` and `oa1-adapter.mjs`.
1. **Record.** A file at `docs/planning/adoption/<M3-D8|M3-D1-D6|M3-D3|M3-D8A>.adoption.json`, never an edit of a `.proposed.json` file:
   - strict JSON with exactly the keys `id, schema, status, decisionRef, decision, statementsAdopted, owner, adoptedAt, reviewedCommit, ownerStatement, answers`;
   - `id` `<name>.adoption`, `schema` `b3.owner-adoption/1`, `status` `ADOPTED`, `decision` `ADOPT` (`ADOPT_WITH_CHANGES` and `DECLINE` never activate);
   - `decisionRef` {`spec`: `docs/planning/m3-domain-decisions.v1.json`, `specSha256`: `077a0803…7b67a`, `decisionId`, `reviewedContract`};
   - `owner` {`kind`: `owner`, `login`: `hptbee`};
   - `adoptedAt` an ISO timestamp, not in the future;
   - `reviewedCommit` 40-hex, an ancestor of the trusted base;
   - `ownerStatement` {`kind`: `github-pull-request` \| `github-issue-comment` \| `github-pull-request-review`, `url` in this repository};
   - no placeholder text anywhere (`<…`, TODO, TBD, FIXME, PLACEHOLDER).
2. **Pin.** Add the record's LF sha256 to `TRUSTED_ADOPTION_RECORD_SHA256` in `backend/src/knowledge/semantics/domainContracts/authority.js`, as `'<64 lowercase hex>'` inside the single `Object.freeze([...])`. Any other form fails closed.
3. **Signatures.** The record path's history is exactly **one** commit, SSH-signed by a key in the owner's pinned allowed-signers file. The first commit whose `authority.js` contains the pin, and every later commit touching `authority.js`, must be owner-signed and not web-flow. This uses `--full-history`, so merges are included.
4. **Trusted base.** The record, the spec, the contract text and the pin must already be on the trusted base revision, byte-identical to the evaluated tree. A record or pin added in the change under review never activates.
5. **Not yet built (engineering, owner-reviewed):** a production caller that builds `trustedBase` with `makeTrustedBase` from **base-revision** code and passes it to `loadDomainContractAuthority`; E-2 in `ci.yml`; any route or release consumer. Until then, every record is `TRUSTED_BASE_UNAVAILABLE`, and the four steps above change no output.

### 4.2 Reconciled procedure (resolves G-2; owner's choice)

Steps:
1. **OA-0 first (G-1).** Otherwise each step below is `OWNER_SIGNED_KEY_ON_AGENT_HOST`.
2. Get the statement URL **before** writing the record, because `ownerStatement.url` is inside it. Open an issue in the web UI and post the adoption statement as a comment; use `kind: github-issue-comment`, which `statementOk` accepts. Using a PR for the statement is awkward: the PR would need an earlier, separate owner-signed commit to exist first.
3. On a branch from `origin/main`:
   - write the record with LF line endings only, so its blob contains no CR;
   - commit the record alone, signed (`git commit -S`). That commit must reach `main` only through the fast-forward in step 5;
   - compute the pin over LF-normalised bytes, the way `authority.js` and the adapter hash: `git show HEAD:<path> | tr -d '\r' | sha256sum`. A pin computed over CR bytes never matches, and the record cannot be corrected afterwards (G-3);
   - commit the pin, signed.
   - The record and the pin can also go in one signed commit.
4. Check the commits locally: `node <base copy of verify-owner-range.mjs> --allowed-signers <off-host pin> --base <origin/main> --head HEAD` must give `VERIFIED_LOCALLY`.
5. Land them **linearly**: `git push origin HEAD:main`, a fast-forward with no merge commit. If a PR was opened from this branch, GitHub marks it merged.
   - Do not use "Create a merge commit", "Squash" or "Rebase and merge". Each of them adds web-flow commits that the adapter refuses permanently.
   - This departs from OD_M1 §4 for domain adoptions only. The owner records which rule applies.
6. Post-merge: §4(c) of OD_M1 (`KNOWN_GOOD` ancestry, first-parent trust-root audit). A direct owner-signed commit satisfies it.
7. Decide every statement of a contract in its single record (G-3). Merge the pending C01 `authority.js` comment fix before the first pin (G-4).

## 5. D-5: the Tuần/Triệt-only palace question (options and evidence; no ruling)

### 5.1 The question

D5-S1 (J2:602 如本宮無星曜專看對宮有何星宿主有幾子) triggers only when three readings of 無星曜 agree. Those are R-MAIN (no chính tinh), R-SECTION (no star named in the Tử Tức section, J2:601–631) and R-LITERAL (no star of any class in the engine profile). The open question is this: **does a Tử Tức palace whose only occupants are Tuần (旬空) and/or Triệt (截空 / 截路空亡) count as having stars under R-LITERAL?** The runtime keeps it `UNRESOLVED (D5_MARKER_READING_OPEN)`.

### 5.2 Evidence

| # | Evidence | What it shows | Label |
| --- | --- | --- | --- |
| V1 | J2:601 names 羊陀火玲空劫殺忌. J2:602 names 善星, 貴星, 惡星, 刑殺. J2:605–631 name the 14 main stars and 左右昌曲祿存羊陀火鈴空劫魁鉞, plus 耗/殺/忌 as classes. None of J2:600–632 names 旬空, 截空 or 截路. (`grep 旬\|截` on `derived-juan2.txt` finds only J2:516, 536 and 594.) | Under **R-MAIN**, and under the **candidate** R-SECTION roster (`CANDIDATE_NEEDS_REVIEW`; D5 required evidence 1), a palace with only Tuần/Triệt is **empty**. R-LITERAL is in doubt, and so is the R-SECTION roster itself, given J2:506 (V2). | `SOURCE_FACT` |
| V2 | **Pulling toward "entities":** <ul><li>J2:516 天馬 … 極忌截路空亡.</li><li>J2:536 化科 … 但嫌截路空亡、旬空、亦畏忌天空.</li><li>J2:594 … 加羊陀火鈴空劫見截路空亡孤單.</li></ul> **Pulling toward "a state over the palace":** J2:349 七殺 … 落空亡無威力 ("falls into 空亡"). It is the clearest state-like reading, though J2:506 also allows "lands with 地空". **Ambiguous referent, star-like syntax:** <ul><li>J2:116 空亡惡曜三方見 ("seen" in the 三方, next to 惡曜);</li><li>J2:639 極怕空亡 (怕, like 忌 and 嫌);</li><li>J2:671 加劫殺空亡 (加, the verb used for adding stars).</li></ul> In these three, bare 空亡 could mean 地空 or 旬空/截空, because J2:506 地空乃空亡之神 calls the star 地空 "the spirit of 空亡". | On one side, J2 handles 截路空亡 and 旬空 with the same verbs (忌, 嫌, 見) and in the same lists as stars (天空, 羊陀火鈴空劫). On the other, J2:349 落空亡 reads as a condition a star falls into, not as an occupant. That is one clear line; the other bare-空亡 lines have an unclear referent. J2 never calls them 星 or 星曜, and never places them as occupants (守, 坐). J2:594 lists 空劫 separately from 截路空亡, which supports reading 空 in J2:601 as 地空. **The evidence pulls both ways.** | `SOURCE_FACT` (reading) |
| V3 | METHODS §10: 譚星 天空截空最緊旬空次之 grades 截空 and 旬空 on one scale with 天空, a star. T1 p.53: "Mệnh vô Chính diệu rất cần có Tuần, Triệt án ngữ và Thiên Không Địa Không". T1 treats Tuần/Triệt as **án ngữ** ("guarding over the palace"), distinct from the stars that tọa thủ. V1 p.57 says Toàn Thư gives no ruling. The methods comparison records that claim as conflicting with 譚星要論, a 全書 text. | The schools differ. T1's vocabulary (án ngữ, not tọa thủ) separates markers from occupants. 譚星 grades them alongside a star. There is no direct statement on whether 無星曜 includes them. | `SOURCE_FACT` (cited, from the methods comparison) |
| V4 | TERMINOLOGY_STANDARD: "Tuần / Triệt — 旬空 / 截空 … án ngữ: Tuần/Triệt over the palace". Engine (`tuviRules.mjs` 262–266): Tuần and Triệt are the **palace flags** `isTuan`/`isTriet`, set on a pair of adjacent palaces. They are not in `palace.stars`. `starCatalog` has category `marker` for them, and condition code treats them as `MARKER_NOT_A_STAR`. "Tam Không" counts them differently in T1 and V1 (TERMINOLOGY_STANDARD; FORMATION_AUDIT combo_63). | The project's own model already treats them as non-star markers. That is a modelling choice, not a source ruling. | `SOURCE_FACT` |
| V5 | **Engine scan** (scratch script, read-only, default school profile only): 138,240 casts (60 years × 12 months × 8 days {1,5,9,14,18,23,27,30} × 12 hours × 2 genders). Results for the Tử Tức palace: <ul><li>no chính tinh: 20,736 (15.0 %);</li><li>of those, Tuần or Triệt flagged: 6,336;</li><li>R-SECTION empty and no chính tinh: 3,792 (2.7 %), of which Tuần flagged 625, Triệt 615, either 1,139;</li><li>palaces holding fewer than 2 non-marker stars: **0** (minimum 2, maximum 18);</li><li>markers inside `palace.stars`: 0;</li><li>`d5S1Trigger`: `NO_MATCH` 117,504, `UNRESOLVED (D5_TRIGGER_READING_DISAGREES)` 20,736, `MATCH` 0, `D5_MARKER_READING_OPEN` 0.</li></ul> | Under the current engine roster, **R-LITERAL is never empty**: every Tử Tức holds at least 2 cycle or auxiliary stars. So **the Tuần/Triệt-only case cannot occur on an engine cast, and MATCH is unreachable** whatever is decided. The question becomes live only if R-LITERAL is re-defined, for example as "stars of a source roster". In that case 1,139 of the 3,792 R-MAIN/R-SECTION-empty casts (30 %) carry a flag, and the answer would decide them. | `SOURCE_FACT` (engine; sample, not exhaustive) |

### 5.3 Options (no ruling)

| Option | Reading | Effect today (engine roster) | Effect if R-LITERAL is narrowed to a source roster | Fit with policy |
| --- | --- | --- | --- | --- |
| **T-0 Keep open** (current) | Undecided; `D5_MARKER_READING_OPEN` | None (0 casts) | 1,139/3,792 sample casts stay `UNRESOLVED` | Encodes only what the source supports; disagreement stays visible |
| **T-1 Markers are not stars** | 無星曜 ignores Tuần/Triệt | None | Those casts can `MATCH` and cite the opposite palace as `BORROWING_CONTEXT`. No child count is produced, because D5-S1b is `WITHHELD`. | Matches the project model (V4) and T1's án ngữ vocabulary. It also needs a source-supported reason; V2 leans the other way |
| **T-2 Markers are stars** | A Tuần/Triệt-only palace is occupied, so no borrowing | None | Those casts are `UNRESOLVED (D5_TRIGGER_READING_DISAGREES)`. They have no chính tinh, so `NO_MATCH` cannot arise. | Matches J2's treatment of them as entities a palace meets (V2) and 譚星's grading (V3). It is not stated for 無星曜 |
| **T-3 School-scoped** | Attribute to a school. 全書 states no rule on whether 無星曜 includes them, though J2 speaks of them elsewhere (V2) and 譚星要論 grades them (V3). T1 uses "án ngữ". | None | Determinate only under a named school binding (D5 required evidence 2) | It preserves the school disagreement until the owner decides |

**Latent defect (G-6).** Whatever the owner chooses, `d5S1Trigger` reads markers from `palace.stars`, where the engine never puts them. A correct implementation must also read `isTuan`/`isTriet`. Without that, T-0 and T-2 would silently behave as T-1 on real casts once R-LITERAL can be empty. This is reported to the domain-contract engineering owner and not edited here.

**What the owner would decide.** The question is moot under the current R-LITERAL. It needs an answer only together with a decision to narrow R-LITERAL, which is not proposed. D5 adoption still needs a mechanism (§3.5) and the four pieces of required evidence of D5_VO_CHINH_DIEU_CONTRACT §3.

## 6. Remaining owner actions (in order)

1. **OA-0** (G-1): take the signing key off the agent host or use a touch-required key; remove the agents' default signing config; replace the agent-reachable `hptbee` token with a separate write-only account.
2. **OA-1**: pin the (new) key's fingerprint out of band in an allowed-signers file outside the agent account.
3. **ADMIN-1 / CO-1**: enable Actions; upgrade and add a ruleset, or record the Free-plan alternative.
4. **G-2**: choose the domain-adoption landing rule: linear push (§4.2), or an owner-reviewed adapter change.
5. **E-2 and trusted-base wiring**: review and merge the `ci.yml` change and the production `makeTrustedBase` injection, both built from base code.
6. Per contract, one signed record plus a signed pin (§3, §4): D-8 (S1–S4), D-3 (S1, S2, S4, plus S3 with D-8 S3), D-8a (S1, S2), D-1/D-6 (S1, S3, S4, with S2 optional).
7. D-1 only: an R6 profile approval record with real reviewers (`Q-BR-04`, `INF-W2-FOLD-01`), and the owner's statement on whether an AI reviewer counts.
8. Optional: Batch37 ratification (runbook §7); the G1–G6 M1 decisions (OD_M1 §3).

## 7. Verification of this record

| Command (at `351d146a` plus this change) | Exit | Result |
| --- | ---: | --- |
| `node scripts/trust/verify-owner-range.mjs` R1–R4 (§1.1) | 1 / 0 / 1 / 1 | as in §1.1 |
| `node scripts/research/validate-research.mjs` | 0 | `problems:0`, PASSED |
| `node scripts/research/freeze-research.mjs --check` | 0 | all counters 0 |
| `node scripts/research/eol-correction-readiness.mjs` (before / after G-5) | 1 / 0 | `NOT_READY` / `ALREADY_APPLIED …` |
| `node --test scripts/research/eol-correction-readiness.test.mjs scripts/research/freeze-eol-correction.test.mjs` (before / after G-5) | 1 / 0 | 20/26 / 26/26 pass |
| `node --test scripts/trust/{verify-owner-range,oa1-adapter,run-at-base,trust-roots}.test.mjs` | 0 | 81/81 |
| `node scripts/release/validate-attestation-enforce.mjs` | 0 | `INERT … PASSED`, revision 3.1 not adopted |
| `node --test backend/test/domainContractsD245.test.mjs backend/test/domainContractsTrust.test.mjs` | 0 | 49/49 |
| `node --test backend/test/domainContractsUnit.test.mjs` | 0 | 38/38 |
| `node backend/scripts/m3DomainContractMetrics.mjs` | 0 | §3.0 |
| D-5 engine scan (scratch, read-only) | 0 | §5.2 V5 |
| `node scripts/docs-inventory.mjs`; `node scripts/check-doc-links.mjs` | 0; 0 | regenerated; PASSED |

Known failures on `main`, not introduced here and not fixed here:
- C01 / X1 in `validate-attestation-compat.test.mjs`: the `authority.js` comment, which another lead is fixing.
- `final-chart-revision-conformance.test.mjs` test 8 (C1, `applicability.js`).
- The QA probes T1 and T3 (§2).

## 8. Independent review

Both reviewers were fresh Claude Opus subagents (model `opus`), read-only. Neither is an owner or a registered release reviewer.

| Review | First verdict | Findings and status |
| --- | --- | --- |
| Governance and security | PASS, conditional on M-1 | <ul><li>M-1 (a placeholder in the staged copy): fixed.</li><li>MEDIUM, G-4 recovery wording: fixed.</li><li>LOW items: the statement URL must exist before the record (§4.2 step 2), fixed; the LF-normalised pin hash, fixed; host account names, generalised; passphrase evidence, added to §1.2.</li><li>LOW items not changed (residual): on today's `main` the CLI `READY_FOR_OWNER` and candidate paths run only through `readinessVerdict` and the base-config simulations, not end to end; `alreadyApplied` reads the working-tree config, and the output line already says "well-formedness only".</li></ul> |
| Domain fidelity | FAIL (three MEDIUM; no CRITICAL or HIGH) | <ul><li>MEDIUM, one-sided J2 evidence in §5.2 V2: fixed, with J2:116, 349, 506, 639 and 671 added.</li><li>MEDIUM, "全書 silent" in T-3 and the V1 p.57 conflict: fixed.</li><li>MEDIUM, the plain `APPLIES` vs `APPLIES_UNDER_CONVENTION` difference undisclosed: fixed (D-F4).</li><li>Every LOW item: fixed (D-F3 counts, DN wording, B4D08 status, the D-6 deferral question, the 05a qualifier, the T-2 effect, JSON `requires`, "which entry governs the pair", scan profile, Tam Không).</li></ul> |

**Re-review** (a third fresh Opus subagent, combined scope): FAIL with one MEDIUM. In §5.2 V2 the "state" side was overstated: only J2:349 clearly reads as a state, and J2:116, 639 and 671 have an unclear referent with star-like syntax. Fixed. Two LOW items were also fixed: the D-F4 "largest class" wording, with the `CONTESTED`→`UNRESOLVED` class added; and the §4.2 PR wording. It confirmed every other earlier fix. **Final narrow check** (a fourth fresh Opus subagent, covering V1/V2, D-F4 and §4.2): **PASS**, with no CRITICAL, HIGH or MEDIUM finding. Its one LOW item, wording at J2:349, was applied.
