# Post-EOL main-head QA — 31 October 2026

**Research byte integrity is corrected. Owner SSH range verification passes against the Owner-supplied key; complete local OA-1 remains INCOMPLETE. Domain adoption and public V3 release remain blocked.**

The verification cutoff is main `039cf652d09333e22dfbc0262d3e90ecd49d0af8`, including #334 and subsequently merged #335–#338. An earlier complete run applies only to `351d146acf614fba0ffb4a1d1d5e8e48bbd330b0`; its results are not added to or relabeled as the current-head run. Production implementation belongs to Claude; this QA change contains only verification tests, reporting and generated documentation inventory.

[Machine evidence](post-eol-main-qa/039cf652.evidence.json) records exact inventories, commands, exits, hashes and separate run scopes. No original signer file, private review bundle, approval record or source transcription is committed. All 696 recorded source hashes and 53 log hashes were rechecked with zero mismatches.

## Main-head area matrix

| Area | Result | Exact SHA | Findings |
| --- | --- | --- | --- |
| Owner signature | SSH PASS; full local OA-1 INCOMPLETE | signed `783bd7a64aaad07314aaf4a5b6ed8aecb40037d4`; merge `351d146acf614fba0ffb4a1d1d5e8e48bbd330b0` | Owner-supplied key matches; web-flow local trust and OA-0 remain unverified |
| EOL correction | PASS, scoped integrity | `351d146acf614fba0ffb4a1d1d5e8e48bbd330b0` | One config file, three overrides, one appended policy change; frozen bytes unchanged |
| Research integrity | PASS | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | Validator/freeze pass; 127 research regression cases pass; authenticity/rights not established |
| Full backend suite | PASS | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | 281/281 files, 2,071/2,071 cases; zero failed/skipped |
| M1 governance | INERT / activation BLOCKED | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | Closed-gate enforcement passes; credential separation and authenticated caller wiring unresolved |
| M3 domain contracts | CLOSED / fail-closed tests PASS | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | Real adoption pins empty; simulation never establishes actual adoption |
| Unified V2 | Private regression PASS | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | Full tests pass; private coverage reported separately; no public/preview transport activation |
| Security/privacy | Focused PASS; authority limitations remain | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | 13 conformance/attestation/engine-revision cases and 90 trust/readiness cases pass |
| Performance | OBSERVED, no production SLO claim | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | One-/ten-chart private V2 benchmark completes; large payload/heap prevent rollout inference |
| Release readiness | BLOCKED | `039cf652d09333e22dfbc0262d3e90ecd49d0af8` | All four V3 candidates withheld; preparation is not registered review or permission |

## Owner signature and correction scope

The Owner supplied this trust anchor directly through the task, independently of repository/GitHub key discovery:

- Principal: `hptbee`.
- Fingerprint: `SHA256:y+6gI4CImqe/03gxLo7BxY6hgldsdaWUACr7nh1qkpk`.
- Public key fingerprint was independently computed with `ssh-keygen -lf <ephemeral-public-key> -E sha256`: exact match.
- The exact Owner-supplied allowed-signers entry was placed in a mode0600 temporary file **outside the repository**. No private signing key was read, created or used. The temporary public-key/allowed-signers/verifier directory was removed after verification; only result and digest evidence remain.

The verifier was extracted from the trusted pre-correction base, not from the evaluated head:

```sh
git show cd8b4d0edf9cad49b9c643c975853166e726bd89:scripts/trust/verify-owner-range.mjs > <temporary-verifier>
node <temporary-verifier> --allowed-signers <outside-repository-file> \
  --base cd8b4d0edf9cad49b9c643c975853166e726bd89 \
  --head 783bd7a64aaad07314aaf4a5b6ed8aecb40037d4 \
  --merge 351d146acf614fba0ffb4a1d1d5e8e48bbd330b0 \
  --trusted-ref refs/remotes/origin/main --json
```

Trusted verifier SHA-256: `7ef0ca5febb43b28a281aa6a1b5e21c9e1145363dcedb21a08cba87f44688e5f`. Its actual exit is 1 / **INCOMPLETE**, not PASS: ten checks pass and `MERGE_WEBFLOW_SIGNATURE` remains locally UNVERIFIED.

| Evidence | Result | What it establishes |
| --- | --- | --- |
| Owner-supplied public-key fingerprint | PASS | Exact key binding supplied outside the repository |
| Local SSH owner signature/range | PASS | One commit in the specified base..head is signed by the supplied allowed key |
| Trusted-base ancestry | PASS | Base is an ancestor of observed `origin/main`039cf652 |
| Merge parents/lineage | PASS | Exactly two parents; first parent is base and second is signed head |
| Merge content/tree | PASS | Recomputed merge tree and PR diff match actual merge bytes |
| Trust-root change scope | PASS | One covered path, `scripts/research/research-ci.config.json` |
| GitHub verification metadata | PASS, remote observation | Both commit `783bd7a6` and merge `351d146a` report `verified:true`, `reason:valid`; SSH and web-flow PGP respectively |
| Local web-flow signature | UNVERIFIED | This verifier does not establish web-flow key trust; remote metadata is not relabeled as local cryptographic verification |
| Owner key registration API | NOT_VERIFIED | Connector excludes user endpoints; CLI authentication/public endpoint access was unavailable. The supplied external key, not an inferred registered key, is the local anchor |
| OA-0 credential separation/key custody | BLOCKED / NOT_VERIFIED | No evidence that agent credentials/account privileges have been separated; cryptographic verification does not attest custody |

This verifies the **specific EOL range**, not every later commit, M1/G6, domain decisions or publication permission. A GitHub account name, merge action or Verified badge alone is never treated as human Owner control. Before the Owner supplied the key, the same verifier correctly returned `OWNER_IDENTITY_UNVERIFIED`; that earlier incomplete attempt is retained separately.

PR #334 is merged with base `cd8b4d0e`, signed head `783bd7a6`, merge `351d146a`, exactly one changed file and 26 added lines. The original manifest, three packet files and all Batch 37 history remain byte-equivalent across the correction; exactly one policyChanges entry is appended and the existing prefix preserved. The four authorization strings agree and reference [issue332](https://github.com/hptbee/b3_tuvi/issues/332). That account statement is corroborating scope evidence, not a substitute for the supplied signing-key trust.

| Frozen file under `v3-m3-menh-wave2-existing-reconciliation/` | Adopted LF SHA-256 |
| --- | --- |
| SONNET_BUILD_SPEC.md | `8fed5e3993dbf5e39cf0e36c5e6b5f2f5a5c8bed7084a59c96ddde35c0d2c981` |
| tools/verify-witnesses.mjs | `ef8cc0a4f504a317bbfa2de04a8a753abf2391e047e0e8d0c9395a19eadb33f1` |
| validate-reconciliation.test.mjs | `3b6f877b2a6bd6c65de82e9b8ddf14db90aa060767fe7e42534a19606fabe202` |

Each supersedesPin still equals the original CRLF hash in the unchanged manifest, and every recorded Git blob matches. No unrelated source or research byte was corrected. Canonical research validation passes both against current trusted main and explicitly against the pre-correction base, with one declared/accepted frozenOverrides change and zero problems. This is integrity-policy verification, not source-edition authentication or rights clearance.

## Backend, compatibility and security

The final run started and finished on clean main `039cf652d09333e22dfbc0262d3e90ecd49d0af8`. The canonical runner executed **281/281 unique registered files** (223 unit, 58 integration), reporting **2,071/2,071 cases**, with zero failures, skips, cancellations or todos. The backend npm command and runner exited 0; backend elapsed time was **2,040,393 ms (34m 0.393s)**. Complete inventory, file-level results and log hashes are in the machine evidence.

Canonical coverage is statements/lines **96.06%**, functions **97.99%**, branches **91.09%**. Floors remain unchanged at statements/lines 76.06%, functions 88.67%, branches 82.29%. The full run includes M3 cross-wave/domain contracts, M5/P3, M6 Successor V2, Unified V2, P4/P5 compatibility and private/public isolation. The earlier clean `351d146a` run independently passed 280 files / 2,066 cases in 2,152,729 ms; it is historical evidence only.

The outer local gate is **exit 2 / BLOCKED / INCOMPLETE**, despite backend exit 0: F5 research completeness/reconciliation remains outstanding. Integrity passing does not complete domain research. Separately, current-main tooling/integrity/release execution exits 1: its tooling subset passes 34/35 because the committed EOL test still expected the pre-correction state. This PR corrects that test. The EOL audit itself intentionally reports `AUTHORITY_REVIEW_REQUIRED` (exit 2); it does not consume the external Owner trust anchor and is not a signature verifier.

Current-main research validation and freeze checks exit 0, with **127/127 research regressions**, **22/22 citation**, **51/51 workbench**, **36/36 ledger**, and **105/105 attestation** cases passing. All three canonical release builders pass `--check`, ledger consistency passes and the actual enforcer reports INERT. The specifically requested two-file research command separately passed **98/98** at `351d146a`; the expanded current-main suite includes those files. The explicit pre-correction-base research validation also exits 0 with zero problems.

Focused delivery verification at QA commit `cacc8b979cdc9b0eca8d10c2812471645a879377` passes **44/44 tooling/readiness cases** plus the standalone domain-pin probe (exit 0). Backend, source, release, trust, research and workflow trees remain byte-equivalent to the fully tested main revision; only verification scripts and this evidence/report change. No frontend, browser E2E or native Windows execution was needed or claimed for this QA-only diff.

#336 resolves C01 by rewording an informational path in `authority.js`'s comment. The prohibited import boundary and test remain intact; no production dependency was removed because none was present. #337 binds the supported engine revision to normalized format 1. Unsupported revision/version/prototype names are refused. This is format/profile validation, not cryptographic proof of who calculated arbitrary internal facts. Public and aggregate paths still recast and bind chart/profile/digest authoritatively.

The existing independent real-chart revision conformance test and C01-C07 suite, plus the new engine-revision suite, pass 13/13 on `039cf652`. They failed against `351d146a` as recorded in the historical evidence. The actual M1 differing-tip reproducer now rejects the conflicting synthetic records; its conformance process exits 0. No fabricated authenticated owner record is used.

Current actual domain pin lists remain empty and proposal files are not adoptions. D8, D1/D6, D3, D8a and D2/D4/D5 remain closed/held. Test-only simulated capabilities are labeled and rejected by production entry points. The trusted-base/OA-1 adapter interfaces are engineering preparation; caller authentication and trusted-base wiring must not be inferred from a pure injected interface or from negative unit tests. No undocumented convention, score, generated synthesis or VCD borrowing is authorized.

## QA-only corrections

1. **Commit-bound EOL audit regression.** Main's tooling test still expected `BASELINE_BLOCKED` at HEAD after the real correction. The corrected test exercises historical unapplied, signed-adoption and current commits; post-adoption commits must retain all three literal LF hashes and superseded CRLF pins. Deliberately dirty working metadata cannot override committed evidence. `adoptionVerified:false` remains required for this audit, which does not perform OA-1 authentication.
2. **Independent head-only pin probe.** The old standalone test had a stale spec hash and assumed the pre-#331 interface. It now creates a valid current-schema synthetic record and checks exact refusal codes: head pin alone gives `TRUSTED_BASE_UNAVAILABLE`; a real pre-head base without its record/pin or OA-1 gives precisely `ADOPTION_NOT_ON_TRUSTED_BASE`, `ADOPTION_PIN_NOT_ON_TRUSTED_BASE`, `OA1_VERIFIER_ABSENT`. Raw Git text preserves LF hashes; unrelated malformed-fixture errors cannot satisfy these checks.

These are QA changes, not production fixes. The prior MEDIUM finding that allowed HEAD to regress to an unapplied state was corrected and independently re-reviewed. Focused QA commands pass; their SHA is recorded separately from the main-head backend run. No remaining introduced HIGH/MEDIUM review finding. A final independent GPT-6 Sol High report/evidence review found no confirmed CRITICAL/HIGH/MEDIUM/LOW findings and rechecked the stored results, source/log hashes and disclosure boundaries. The earlier interrupted runtime-review follow-up is not counted as a successful review.

Claude's #338 also fixes readiness production/tests after adoption: the live applied state is `ALREADY_APPLIED`, explicitly well-formedness only, and candidate emission is refused. My overlapping readiness patch was discarded. The original `351d146a` readiness run failed 5/8; its output is preserved as historical failure, not current failure or PASS.

## First V3 candidate and actual publication

Canonical publication counts remain: 1 general main star (`tu_vi`) released, 13 other main stars withheld, 12 supporting stars withheld, 161 contextual entries withheld and all 4 V3 records withheld. M5 interpretation and M6 synthesis have no public interpretation grant; structural applicability is separate. Existing Tu Vi provenance/rights limitations are neither erased nor retrospectively approved by EOL correction.

A canonical local review bundle for `P2:vu_khuc:thien_di:2` was prepared through existing tooling only:

- Token `v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy`.
- Current digest `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538`.
- Source revision `a7b064d6f1bb33b1e121fdc4429a7803a004ba8229f372233cef63d5b3dcf64d`.
- Editorial version `c872314b1bedd72c6bbe14af403ea191967e024bf4d0c25fa7b69f4269ca9efe`.
- Canonical checks integrity/regression true, AI verification false; reason `AI_NO_DECISION`.

The bundle remains ignored/private. No registered editorial reviewer was executed and no publication review report, ledger decision, approval timestamp or artifact was written. The Thất Sát **OR** Phá Quân condition and adverse polarity remain source-bound; locator integrity is not independent-source corroboration or authenticity.

[Current candidate prerequisites](../M2_VU_KHUC_RELEASE_READINESS.md) still require legitimate provenance/governance adoption, the Owner-approved editorial correction/revision path, new digest registration where applicable, an actual independent registered review and the applicable exact-content release grant. Source authentication/rights remain unresolved and must be disclosed. EOL authorization grants none of these. Do not manufacture a rejection or record an old approval merely to obtain release. Owner layer-sequencing decisions and hosted validation remain separate prerequisites.

## Performance and resource verification

A secondary c8 report over the **same final-main raw V8 data** covers eight private V1/V2 runtime JavaScript files separately from canonical coverage: lines/statements **100% (1,248/1,248)**, functions **99.04% (104/105)**, branches **88.34% (834/944)**. The `tools.mjs` entry point is outside this `*.js` report. These denominators must not be combined with canonical coverage.

The focused benchmark ran Node 24.19 on Linux x64, a 2-CPU / 8-GiB cgroup, using `node --expose-gc backend/private/unifiedEvidenceV2/tools/bench.mjs --charts=1,10` at main `039cf652`. It exited 0 with empty stderr. Cold initialization took **20,206.12 ms**. One-chart measured prepare/evaluate/project/validate total was **1,533.33 ms**; ten-chart mean **1,157.52 ms**, p50 **1,115.3 ms**, p95 **1,267 ms**, with zero invalid results. Ten-chart wall time was 11,735.05 ms and largest evidence payload **3,815,398 bytes**. Peak sampled RSS was **762.99 MiB**, heap 485.54 MiB, post-GC heap 147.21 MiB.

These are local observations, without a controlled before/after comparison or production SLO claim. Timed phase totals exclude final JSON serialization; batch wall time includes additional overhead. Coverage conversion briefly overlapped initialization. A single benchmark digest does not itself prove repeat determinism: the registered equivalence and fixed-fingerprint regression tests supply that evidence.

The existing private V2 cap remains **6 MiB**, depth 32, 524,288 nodes, 4,096 keys and 24,000-character strings. This payload cap is separate from the existing **256-KiB preview response** and **256-MiB worker bound**. The observed private workload does not establish compatibility with those transport/process limits. No limit was raised and V2 was not wired into a public or preview route.

## Separate verdicts

| Decision | Verdict | Required next action |
| --- | --- | --- |
| Engineering merge readiness of this QA diff | PASS_WITH_LIMITATIONS | Independent review fixes resolved; merge by authorized maintainer; hosted CI remains unrun |
| Research integrity | PASS at main `039cf652` | Keep source authenticity, rights and F5 completeness separate |
| Governance adoption readiness | BLOCKED / INCOMPLETE | Establish OA-0 separation, remaining local merge trust and real trusted-base/caller provenance; do not infer G1/G6/E2 adoption |
| Domain activation readiness | BLOCKED | Obtain genuine scoped Owner adoptions and satisfy each closed domain gate |
| Production readiness for new Unified V2 rollout | BLOCKED | Current backend regression passes; establish bounded transport/resource compatibility and authorized integration first |
| Public V3 release readiness | BLOCKED | Legitimate editorial revision/review and exact digest-bound authorization; all four candidates remain WITHHELD |

No hosted workflow was enabled, dispatched or rerun; hosted status is **NOT_RUN / PENDING_QUOTA**. No branch protection, source evidence, policy, reviewer identity, ledger or public artifact was changed by QA. No PR is merged automatically. Genuine owner decisions, domain activation and publication remain separately governed actions.
