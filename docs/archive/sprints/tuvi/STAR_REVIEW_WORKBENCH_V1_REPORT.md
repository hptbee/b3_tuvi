# Star Knowledge review workbench V1

Base: `393a9bc02f7824264e3e43c48491fffb04f79dfa`; isolated branch `codex/star-review-workbench`.

## Delivered scope

A deterministic Node CLI presents the existing 14 canonical V2 records as local Markdown packets plus an index. Commands: `node scripts/review/generate-star-review.mjs --all` or `--star tu_vi`; npm aliases and [usage guide](../../../../scripts/review/README.md) are provided. Output is fixed to `.b3/star-review/`, already Git-ignored and excluded from Docker context. Generated private review material is never committed. No server, HTML application, approval UI or public endpoint was added.

Each packet includes complete unchanged Vietnamese proposed public paragraphs, structured facts, favourable/cautionary themes, disputes/qualifications, precise existing locators, source-family/independence definitions, registry/edition metadata, recorded verification gaps and rights caveats. Missing metadata/files stay explicitly unavailable. Editorial and rights checklists are human questions, never decisions. Content is fenced inert text, with adaptive fences to prevent Markdown/HTML injection while retaining original words.

Canonical `buildPublicContent`, `contentDigestOf` and `evaluateStarRelease` are reused, not reimplemented. Recorded artifact publication is shown separately from freshly evaluated eligibility; neither is a live-service attestation. All 14 current records show WITHHELD, all four gate decisions missing, no eligible record. Exact recorded/recomputed digests and content derivation consistency are visible; no digest is rewritten.

The writer preflights every selected output and ancestor before writing. Traversal/unknown CLI flags are rejected; output cannot be redirected to frontend/public or a research path. Symlinks, junctions and multiply-linked files are refused; exclusive file creation prevents following replacement file symlinks. Source/ledger inputs are never writable through this CLI. The local checkout and parent directories are trusted: simultaneous malicious directory replacement is outside this tool's threat model, not a claim of race-proof multi-user sandboxing.

## Independent review and verification

Agent A owned generator and usage guide; Agent B independently authored tests and reviewed the complete implementation, CLI, CI registration and packaging. Lead integrated npm commands, CI test registration, root navigation and this report. B3 implementation/verification and independent review instructions were followed; canonical skill bodies were read from B3 Git HEAD where local skill directories were empty.

Two LOW usability findings were fixed and freshly reviewed: a fenced witness key was embedded in a Markdown heading, and a fresh single-star packet linked a nonexistent index. Source headings are now valid Markdown; single-star output gives the exact `--all` command instead of a broken index link. No remaining confirmed HIGH/MEDIUM findings. Review covered correctness, fidelity, security, local resource use, maintainability and implementation residue; no application hot path changed, so no specialist performance or browser pass was needed.

Executed on Windows:

- `node --test scripts/review/generate-star-review.test.mjs`: **20/20 passed**, no skips. Covers all 14 literal identities, canonical digests, complete paragraph/theme/dispute/locator fidelity, missing sources/decisions, forged/invalid reviewer approval, strict CLI, no input mutation, deterministic bytes and filesystem escape/partial-write safeguards.
- Relevant backend/script suites (star library V2, gates, runtime, packaging and append-only ledger tests): **38/38 passed**.
- CI scope/gate/workflow regression suites: **44/44 passed**. The new workbench tests are registered in the existing research CI job; the job does not generate packets.
- Base-anchored research validation: **PASS**, 2,198 frozen files, zero problems/policy changes. Frozen-manifest check: `wouldAdd: 0`, `changedExisting: 0`. Current append-only ledger check passed.
- `node backend/scripts/buildStarRelease.mjs --check`: **PASS**, 0 released / 14 withheld; artifact unchanged.
- Both CLI modes executed. Two `--all` runs produced byte-identical 15-file sets; all packets/index carry the internal-not-public label. Git tracking check proves zero generated output files tracked. Existing Docker/build COPY/import tests confirm output/tooling are excluded from production.
- Documentation checker/regressions, syntax and diff-format checks pass (final scan count recorded in PR if changed by documentation additions).

No backend or frontend implementation, research packet, source registry, reviewer list, review ledger, digest, artifact, editorial policy or release permission changed. Claude's active Contextual Interpretation V2 branch ownership was inspected; its plan, editorial policies, semantic/domain/profile files and research packets were avoided. No new dependency or broad Playwright E2E suite was introduced.

## Limits and delivery

Source files are observed for local availability, not reauthenticated. Existing source-family/rights/verification statements are presented as recorded and must be assessed by authorized humans. Passing tests and generated checklists do not authenticate classical sources, clear rights or grant publication. The workbench never writes reviewer identities or decisions; legitimate review follows Star Knowledge V2 sections 5–7.

Local packets exist in this checkout; other checkouts must run the CLI themselves. Do not upload, serve or commit them. Hosted/Linux CI is not inferred from Windows receipts; Draft jobs remain skipped until ready. No merge or deployment. Remaining work is genuine human source/editorial/rights/owner review, not automatic activation or a second interpretation engine.
