# Local multi-library Star Review Workbench V2

A read-only local presentation for authorized human reviewers. Every generated page is labelled **INTERNAL REVIEW MATERIAL — NOT PUBLICLY RELEASED.** No operation authorizes a reviewer, writes a decision, changes a digest, rebuilds a release artifact or publishes content.

> **Release now follows [RELEASE_GOVERNANCE_V2](../../docs/tuvi/RELEASE_GOVERNANCE_V2.md)** (`b3-release-policy/2`). The pages show the V2 evaluation and eligibility (the same derivation as the build) and the four human gates as legacy V1 history, no longer consulted. The AI review bundle and recording tools are `scripts/release/prepare-ai-review.mjs` and `scripts/release/record-ai-review.mjs`.

## Commands

Run from the repository root with Node.js; no installation or new dependency is required:

```sh
# Legacy defaults: main library, unchanged IDs and output paths
node scripts/review/generate-star-review.mjs --all
node scripts/review/generate-star-review.mjs --star tu_vi

# Explicit main library: 14 records, libraryId star-library-v2
node scripts/review/generate-star-review.mjs --library main --all
node scripts/review/generate-star-review.mjs --library main --star thien_phu

# Supporting library: 12 records, libraryId supporting-stars-v1
node scripts/review/generate-star-review.mjs --library supporting --all
node scripts/review/generate-star-review.mjs --library supporting --star loc_ton
node scripts/review/generate-star-review.mjs --library supporting --star van_xuong

# Combined: 26 records, grouped by library
node scripts/review/generate-star-review.mjs --library all --all

# Existing npm/CI test entrypoint includes both libraries
node --test scripts/review/generate-star-review.test.mjs
```

Flags may be reordered. Exactly one selection (`--all` or `--star <id>`) is required. Duplicate/conflicting flags, unknown flags/libraries/IDs, wrong-library IDs, output overrides and `--library all --star ...` are rejected before writing. Individual-star selection never falls back to another library or matches a display name. The CLI resolves its own checkout, independently of shell working directory and `STAR_RELEASE_ROOT`.

## Local output

Output is fixed to the Git-ignored `.b3/star-review/`:

```text
.b3/star-review/
  index.md                  # main index, or unified index in all-library mode
  tu_vi.md                  # legacy main-star paths preserved
  ...                       # 14 main packets
  supporting/
    index.md                # supporting-only index
    loc_ton.md
    van_xuong.md
    ...                     # 12 supporting packets
```

Main `--all` generates 15 files (14 packets + index); supporting `--all` generates 13; all-library mode generates 28 (26 packets + two indexes). The root index explicitly groups all-library output into Main Stars V2 and Supporting Stars V1, in their canonical order. Entries show name, ID, library, recorded artifact status, canonical eligibility, gate count, digest and artifact consistency. Names are inert fenced text, not executable links or HTML.

A single-star command refreshes only its packet and supplies the command to generate that library's index. A library-specific command does not delete another library's output. `index.md` reflects the most recent mode that generated it: run `--library all --all` to refresh a unified view after individual/library updates. Open local Markdown files in an authorized local viewer; never upload, serve or commit them.

## What each packet preserves

The shared A–F review structure covers identity/integrity, proposed Vietnamese content, research evidence, unanswered editorial questions, rights questions and the four canonical human gates. Main-star derivation and paragraph/fact shape remain unchanged. Supporting-star content retains its own ordered sections: overview, favourable meanings, unfavourable meanings, conditions/interactions, source differences and limitations. Disputes are optional in the canonical schema: an absent section is explicitly unavailable rather than invented. Currently eleven supporting records have all six sections; Thiên Mã has five.

Supporting classification and aliases retain evidence, notes and uncertainty. Source-backed attributes, theme polarity, raw contextual conditions, source families, disputes, exclusions, not-recorded attributes, gaps, editorial provenance and all remaining record fields are retained. Every packet includes the complete canonical record as fenced JSON so library-specific evidence cannot disappear during presentation. Library witness catalogs include uncited witnesses and do **not** imply independent corroboration. Cited source definitions, registry/edition/rights metadata and recorded verification caveats remain distinct.

Original paragraphs are fenced verbatim; adaptive fences prevent embedded code fences, Markdown links or HTML in input text from becoming active content. No source prose is printed to stdout. Local source-file existence is only an observation; the tool does not read or authenticate source images or establish historical transcription fidelity. Recomputed content hashes prove integrity of bytes, not authenticity of a classical witness. Related transcriptions remain related; missing rights records, public availability and software licenses never clear underlying books, transcriptions or images.

## Gates, artifacts and readiness documents

The workbench imports each library's configuration and evaluator from the canonical [release builder](../../backend/scripts/buildStarRelease.mjs), with the existing per-library content deriver. It does not implement another approval policy. Each library uses its own packet, ledger, content version and artifact; only authorized reviewers and gate rules are shared.

Read these observations separately:

- **Committed artifact publication:** what the corresponding checked-in artifact records. A mismatched/invalid artifact is explicitly marked UNKNOWN or CONFLICT, retaining any recorded state as untrusted evidence.
- **Canonical evaluated eligibility:** the real evaluator's result for that library's current inputs. Every gate shows recorded history, latest decision, canonical evaluation and blocker reason.
- **Artifact consistency:** whether the committed artifact exactly matches canonical derivation, including library/version, source hashes, membership and public content.
- **Publication readiness:** withheld if eligibility fails or artifact consistency fails. This presentation field is not another gate or a publication operation.
- **Actual deployment:** never attested by this local tool. Even an eligible record and matching artifact do not establish that a live service has deployed it.

All 26 current artifacts are withheld and the shared reviewer registry is empty at baseline `401b120`. That is an observed repository state, not a permanent product rule. Synthetic approved fixtures in tests pass only through the real evaluator and never alter real ledgers/artifacts. Follow [main-star governance](../../docs/tuvi/STAR_KNOWLEDGE_V2.md) or the [supporting-star contract](../../docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md) for actual human review. An AI-generated packet, automated review or passing test grants nothing.

PR #183 provides advisory handoffs for four stars. Read its existing [overview](../../docs/knowledge/release-readiness/first-four-v1/README.md), [readiness matrix](../../docs/knowledge/release-readiness/first-four-v1/READINESS_MATRIX.md), [source/editorial gaps](../../docs/knowledge/release-readiness/first-four-v1/SOURCE_GAPS.md) and [human handoff](../../docs/knowledge/release-readiness/first-four-v1/RELEASE_HANDOFF.md) beside the local packets. These reports are not imported into gate evaluation. Tử Vi is ready to enter human review; Thiên Phủ and Lộc Tồn need source verification; Văn Xương needs content revision and further verification. None is authorized for release. Existing image/collation, wording, attribution and rights blockers still require genuine human judgment; the guide adds no substitute assessment or automatic navigation dependency.

## Safety and reproducibility

Only fixed canonical Markdown paths beneath the ignored root can be written. Every target and its ancestors are preflighted before modifications; symlinks/junctions, nonregular targets and hardlinked output files are rejected. Both libraries are fully built/validated before combined output writes begin. Existing selected indexes are invalidated after preflight, packets are refreshed using exclusive file creation, and indexes are installed last (root index last of all). I/O failure removes selected success indexes; partial packet files can remain and should be regenerated after fixing the failure. This is not an all-files rollback transaction. Input validation/preflight failures do not change existing output.

The local checkout and parent directories must stay under the reviewer's control during generation: this is not a sandbox against simultaneous malicious replacement of directories. Existing `.b3/` Git/Docker exclusions keep generated material out of production contexts. No frontend/backend runtime import, route, reviewer/decision writer, browser UI or CI workflow is introduced.

`readReviewInputs(root, library = 'main')` loads one library's canonical inputs and source-availability observations. `buildReviewPackets(inputs, { now, library = 'main' })` is pure; `buildUnifiedReviewPackets({ main, supporting }, { now })` composes both libraries. `writeReviewPackets(root, packets)` accepts only the fixed output allowlist. The CLI exposes no root/output override. For identical input texts, availability and evaluation time, packet bytes are deterministic; no generation timestamp or machine path is added. The real evaluator still uses current time to reject future decisions, so gate results can legitimately change as time advances. Tests fix `now` where needed.

## Validation at this sprint baseline

Executed on Windows against latest main `401b120b881c8002cb7b6bb9a13754d7571ba73c` on 2026-10-24:

- Workbench entrypoint: **42/42 passed**, no skips (20 legacy + 22 multi-library/security tests), including cross-library substitutions, synthetic releases through the real evaluator and injected disk failure. Both independent reviewers found no unresolved HIGH/MEDIUM engineering issue. LOW DF-01 (duplicate missing-limitations message) was fixed and freshly verified.
- Both-library content/gates/runtime/packaging plus append-only ledger suites: **57/57 passed**, no skips.
- Existing research CI regression suites: **84 passed, 0 failed, 1 skipped** out of 85. The existing citation-remediation symlink test is explicitly skipped by its unchanged Windows platform guard; it was **NOT RUN**, not a pass. New workbench nested-junction/hardlink tests did execute and pass.
- Base-anchored research integrity: **2,205 frozen files**, zero problems/policy changes. Frozen check: zero additions/changed entries. Append-only reviewer/ledger check passed. Both release artifacts match canonical inputs: main 0 released / 14 withheld; supporting 0 released / 12 withheld.
- Real CLI smoke commands above generated main **14/14**, supporting **12/12**, combined **26/26** review packets. All **26** digests were independently recomputed with a test-side canonical JSON + SHA-256 oracle; all **104** gate results matched current canonical withholding, and all **26** artifacts matched canonical inputs. Two complete CLI runs produced byte-identical **28-file** sets, with every local index link resolving and canonical input texts unchanged.
- Independent fidelity probes additionally verified every complete canonical record, all 126 supporting paragraphs and all 136 per-record referenced witness/registry/edition presentations. Supporting research retained 71 actual sections, 84 themes, 119 conditions, 25 disputes, 200 exclusions and two aliases. These are repository-data preservation observations, not new research judgments.
- All required individual commands (including Lộc Tồn and Văn Xương) and legacy defaults were exercised. Git tracks zero generated packets; both sample main/supporting paths are ignored. Documentation links (977 files), checker regression tests, Node syntax and whitespace checks passed.

Primary reproduction commands:

```sh
node --test scripts/review/generate-star-review.test.mjs
node --test backend/test/starLibraryV2.test.mjs backend/test/starReleaseGates.test.mjs backend/test/starReleaseRuntime.test.mjs backend/test/starRuntimePackaging.test.mjs backend/test/supportingStarContent.test.mjs backend/test/supportingStarRelease.test.mjs scripts/release/check-star-ledger.test.mjs
node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
node scripts/release/check-star-ledger.mjs
node backend/scripts/buildStarRelease.mjs --check
node scripts/check-doc-links.mjs
node scripts/check-doc-links.test.mjs
git diff --check
```

Integrity checks resolve the trusted `origin/main` merge-base by default. For the exact sprint receipt, set `RESEARCH_CI_BASE=401b120b881c8002cb7b6bb9a13754d7571ba73c` before running them. Do not use a non-authoritative local fallback to claim a base-anchored pass. No `--write`, ledger sync or research-manifest write command is needed.

These are engineering regressions and synthetic security checks, not expert source authentication, copyright clearance or publication approval. Hosted CI is separate; repository policy skips Draft PR jobs until ready for review. No Playwright run is needed for this local CLI tool. No backend runtime, research, release ledger/artifact, reviewer registry, frontend, CI workflow or `backend/scripts/runTests.mjs` changes are included.
