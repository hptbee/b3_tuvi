# P4 research and release validation

Baseline: `2353e8375a5299c7f99c82a7828bf988626b0985` (origin/main).

## Review workbench on Windows and Linux

From the repository root:

```sh
node --test scripts/review/generate-star-review.test.mjs
```

The Docker exclusion regression checks a complete active `.b3` line rather than an LF-delimited substring. Unit fixtures cover LF, CRLF, mixed endings, a final line without a newline, missing rules, misleading substrings, comments and negation-only input. Existing Git-ignore, Dockerfile, private-output, link, hardlink and write-preflight checks remain in place. The test is a check of the required literal rule, not a general Dockerignore parser.

## Frozen Văn Xương proposal

The [compatibility entrypoint](../../../scripts/research/validate-van-xuong-compat.mjs) reuses the [frozen validator](../../knowledge/research/van-xuong-editorial-revision-v2/validate-proposal.mjs). It never edits the proposal, historical pins, source evidence, canonical wording, ledgers or artifacts. Both modes require retrievable Git history and refuse write/root CLI overrides.

```sh
node scripts/research/validate-van-xuong-compat.mjs --historical
node scripts/research/validate-van-xuong-compat.mjs --current
node --test scripts/research/validate-van-xuong-compat.test.mjs
```

**Historical mode** checks the exact frozen proposal path set and LF-normalized contents against its original proposal commit, `161bd35550733a632d677f2b1aebb7cf57dd9443`. It supplies the original validator with canonical inputs from the proposal's research baseline, `17740e17732b999b3690896dc0cf03f659fee72c`. This verifies the proposal against its historical assumptions; it does not certify current sources or release artifacts. It is not a replay of an old Node runtime or dependency installation.

**Current mode** protects that same frozen proposal, then runs its structural, wording/digest, original record, traceability, source registry, source file and source span checks against live research inputs. Only five explicit historical governance pins (two legacy ledgers, the human reviewer registry and two star artifacts) are read from the historical baseline for the frozen validator. Their live differences are reported as `historicalGovernanceDrift`, rather than attributed to proposal corruption. No research/source pin is exempted.

Current artifacts are independently checked by executing the canonical Governance V3 builders with `--check`, for main, supporting and contextual libraries. A historical drift report is not sufficient for success: any proposal or current builder problem makes the command fail. Current release counts are derived, not fixed. A valid synthetic `tu_vi` release in an isolated temporary copy is an explicit positive regression.

```sh
node backend/scripts/buildStarRelease.mjs --check
node backend/scripts/buildContextualRelease.mjs --check
node scripts/release/check-star-ledger.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
```

The ledger and research checks use their supported base resolution. For a local comparison against the sprint baseline, set `RESEARCH_CI_BASE=2353e8375a5299c7f99c82a7828bf988626b0985` in the shell. The compatibility command supplements these base-anchored checks; it does not replace append-only governance validation or research CI. Its tests are registered through the existing research regression entrypoint.

## Release regression boundaries

Production artifact and HTTP tests compare current publication with canonical derivation while retaining catalog identity, public shape, full released content, adapter validation and private-metadata leakage checks. Explicit synthetic no-approval cases keep withholding assertions independent of production release decisions.

Existing coverage is reused:

- `aiReleasePolicy.test.mjs`: missing/invalid approvals, digest/report/profile/time binding, cross-library isolation, separate source authentication and rights status, disclosure and public privacy. The added negative substitutes another record's identity inside an otherwise correctly hashed report and checks that an independently approved peer remains released.
- `starReleaseRuntime.test.mjs` and `supportingStarRelease.test.mjs`: artifact integrity, digest validation, failure closure, public envelopes and adapter compatibility; supporting CLI fixtures also check stale inputs and read-only checks.
- `contextualRelease.test.mjs`: independent release units, source/editorial digest binding, malformed governance, runtime tampering and public leakage. Registration-alone coverage now uses fresh synthetic inputs and checks the actual `candidates` array.
- The three star/supporting/contextual route suites and adapter matrix retain real HTTP boundaries, headers, identity and privacy checks while allowing current canonical publication states.
- `scripts/release/check-star-ledger.test.mjs`: append-only decisions, immutable reports and base authorization.

No real approval is created by these tests. Source authentication, editorial approval, rights status and publication remain separate policy decisions.

## Verification and limitations

Executed locally:

- Workbench suite: 51/51; compatibility suite: 16/16 at final source.
- Nine affected backend files: 96/96 serially; the two files refined afterward passed a fresh 27/27 rerun. These overlap and are not additive counts.
- Existing research and release-governance tooling suites, including registered compatibility coverage: 101/101. The final compatibility source was also verified separately after the import-order refinement.
- Both canonical artifact builders, base-anchored ledger/research checks, frozen scope check (2,223 frozen files, zero changes/additions), documentation link tests and link check: passed.
- Independent full-diff review: no remaining confirmed HIGH/MEDIUM findings. The remaining stale legacy-identity expectation found in review was corrected and verified. A separate tampered-module probe confirmed rejection before import side effects.

Compatibility tests use detached temporary copies, compare inputs before/after validation, and include frozen-file, evidence, malformed-governance and all-three-artifact corruption cases. LF and CRLF are equivalent for text integrity; other source or wording changes fail.

One earlier concurrent targeted backend run reported a real-fetch failure; the serial rerun passed without changing retry, timeout or assertions. The complete backend coverage result and hosted CI state are recorded in the PR.

Local execution is on Windows with Node 22. Linux execution requires the hosted CI result; fixture line-ending coverage alone is not a Linux pass. No browser tests are added or run for this tooling and backend-test change. No production evaluator, governance policy, reviewer profile, frontend UI, research packet, source transcription, release artifact, ledger or review report is changed.
