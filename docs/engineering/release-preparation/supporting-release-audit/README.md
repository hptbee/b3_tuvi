# Canonical supporting-star release audit and editorial release

> **Checkpoint 2026-11-14 (source reproducibility, branch `phutinh/source-reproducibility` from `main` `41d99352`).** The sections below are a dated snapshot and are kept as written. The [live matrix](matrix.generated.json) now covers 79 catalog identities and **80 canonical records** (at that checkpoint 79 RELEASED, 1 RECORD_BLOCKED; since #599 on 2026-11-15: 78 RELEASED, 1 SOURCE_BLOCKED (`pha_toai`, still released), 1 RECORD_BLOCKED) (the withheld Tướng Quân primary record; the star itself is served from `supporting-stars-v1.tuong_quan.toan_thu`). Publication is unchanged: the artifact was not touched and `buildStarRelease.mjs --check` still reports 79 released. See [Source-context reproducibility](#source-context-reproducibility) below.

Baseline: `origin/main` `2d34343d`. The [live matrix](matrix.generated.json) covers **79 catalog supporting identities and 45 canonical knowledge records**. Outcome of this change: **37 RELEASED, 8 WITHHELD** (two rejected for missing source text, six `SOURCE_BLOCKED` and never reviewed).

## What happened

1. The refreshed audit (36 review-ready records, Thiên Thương regression-blocked, plus the two records Thiên Tài / Giải Thần that main added; the six later additions Thái Tuế, Quan Phù, Thiếu Âm, Tướng Quân, Đẩu Quân and Phá Toái are source-blocked and were not reviewed) was reviewed by independent Claude Opus reviewers (profile `claude-opus-editorial`, model `claude-opus-5-5`, delegated registration OD-P2-02) through the existing tools: bundles from `prepare-ai-review.mjs`, decisions recorded only with `record-ai-review.mjs`.
2. The first pass reviewed all 39 records at their base digests and **rejected 37**, approving two (Vân Khúc, Hỏa Tinh; four further first-pass approvals were overturned by a second independent reviewer and treated as rejections). The dominant defects were real: public text that states rights, review or authentication status (forbidden by OD-REL-03/04 and false once released); softened or widened source conditions and polarity; adverse women's-chart, men's-chart and period (hạn/lưu niên) readings left out without saying so (OD-INTERP-02); misattributed witnesses/variants; and process or jargon wording.
3. Each rejected record was revised through the existing per-record revision lifecycle (`docs/knowledge/releases/supporting-stars-v1/revisions/REVISIONS-1..6.json`: 63 revisions of 35 records, each motivated by a committed report), by separate author sessions, and then reviewed afresh at the new digest. **Every released record has two independent approvals at its current digest**; any disagreement was treated as a rejection and revised again (a record went through up to five revisions). One approval is the recorded decision; the second independent review report is kept under [second-reviews/](second-reviews/INDEX.json).
4. A late check found a real defect in the content, not in a reviewer: 20 released records carried Han (Chinese) characters in the public Vietnamese text. The public contract forbids that ("Never present … Han source text"; the route leak scan rejects any CJK character). The Han was removed from the wording of all 20, and the interim approvals on the superseded digests were dropped from this unmerged change (their reports are kept outside the repository) and replaced by fresh reviews of the Han-free digests. The release evaluator and the runtime loader now refuse any supporting public content containing Han (`supportingReleaseContentProblems`).
5. A further audit pass found two approved records that still lacked a disclosure (Linh Tinh: three standalone period verses and the per-palace lines; Thiên Hình: further clauses in the source entry). Their fixes were folded into their first revision so that no approval binds a superseded digest (an append-only rule of `check-star-ledger.mjs`, which is unchanged).

## Counts

| | |
| --- | --- |
| Canonical records | 45 |
| RELEASED | 37 |
| WITHHELD | 8 (`thien_tai`, `giai_than`; `thai_tue`, `quan_phu_f9`, `thieu_am`, `tuong_quan`, `dau_quan`, `pha_toai`) |
| Decisions recorded (ledger) | 102 = 37 approvals + 65 rejections |
| Records revised | 35 (63 revisions, six files) |
| Reviewer sessions | independent Opus reviewers per batch; second independent reviewer for every released record |

Per released record the matrix and [second-reviews/INDEX.json](second-reviews/INDEX.json) list the current content digest, the recorded report path and the second review report.

## Remaining blockers

- **`thai_tue`, `quan_phu_f9`, `thieu_am`, `tuong_quan`, `dau_quan` and `pha_toai`** (Thái Tuế, Quan Phù, Thiếu Âm, Tướng Quân, Đẩu Quân, Phá Toái) were registered on main with only minimal anchors ([supporting-d-canonical-completion](../supporting-d-canonical-completion/README.md), [supporting-individual-successors](../supporting-individual-successors/README.md)). The audit classifies them `SOURCE_BLOCKED` (`BLOCKED_FULL_ORIGINAL_CONTEXT`): no review bundle is written and no review was attempted or recorded. They need the complete original source context retained before any editorial review.
- **`thien_tai` and `giai_than`** were rejected on their only review: the retained source text for their meaning clauses is only single-word fragments, so none of the clauses or their conditions (same palace, brightness, Sửu/Mùi, the Điền Trạch / Tài Bạch placement) can be checked against any retained line. Wording cannot fix this; they need the missing source text acquired and retained, then a new review. No source was authenticated and no rights clearance is claimed.
- **Claims metadata, not wording:** for a few records the claims list still marks as excluded a scope that the revised public text now renders or discloses (for example Địa Không's women-only line, Thiên Sứ's period clause, Địa Kiếp's `boat_on_waves` disputed flag, Đà La's theme flags). Structured claims cannot be patched through the revision lifecycle; the public wording is consistent with the retained source.
- **Not run on this host:** `supportingPairProposal.test.mjs` symlink test (EPERM: Windows host without symlink privilege). No full-project suite, browser E2E, hosted CI, Docker or deployment check was run (deferred by AGENTS.md).

## Provenance caveats (read before merging)

Model provenance is a claim, not proof (RELEASE_GOVERNANCE_V2.md section 7). The reviews were produced by Claude Code subagents spawned with the `opus` model option; the harness exposes no API request id to a subagent, and each approval's `provenanceEvidence` says so and claims none. Several `reviewedAt` values were taken from the Node clock once per run, so reports of one run can share a second. Nothing here authenticates a source, clears rights or substitutes for the merging owner's check.

## Reproduce

```sh
node scripts/release/audit-supporting-release.mjs --prepare
node scripts/release/audit-supporting-release.mjs --check
node backend/scripts/buildStarRelease.mjs --check
RESEARCH_CI_BASE=$(git rev-parse origin/main) node scripts/release/check-star-ledger.mjs
node --test backend/test/supporting*.test.mjs backend/test/aiReleasePolicy.test.mjs backend/test/recordRevisions.test.mjs
npm run test --prefix frontend -- Supporting SupportingStarMeaning supportingStarKnowledge --maxWorkers=1 --minWorkers=1
```

`--prepare` writes private local bundles and the metadata matrix, never a report or a decision. Do not commit the bundles.

## Source-context reproducibility

> **Update 2026-11-15 (#599, REVISIONS-11):** `pha_toai` is no longer bound. Its revised digest `4b7e65306095…` holds a recorded gr3 approval, so publication is unchanged and the library stays 79/79 released. The two gr3 reviewers read the private bundle whose canonical review input equals the `--complete-source-context` bundle at that digest: `reviewInputSha256` `40a8ab51b47417e8aca709faa8e31fa93a0878ed9f1f73d4467db748bf6fef54`, recomputed locally from the transcript-named bundle file and from a fresh rebuild. They also read an operator-supplied private excerpt of Tân Biên §8.44, which this manifest does not reproduce, and reviewer A says it relied on that excerpt for the "Phá" dispute. That approval was therefore not made on the reproducible input alone, and the row was not rebound. The manifest lists `pha_toai` under `notReproducible`, with its §3.55 locator in the reason, so the matrix classifies it `SOURCE_BLOCKED` (released, `NOT_REPRODUCIBLE`). A fresh review cannot be recorded at an already decided digest (`record-ai-review.mjs`), so binding it again needs a later decision. The other six rows are unchanged and match under `--verify` (6/6 MATCH). Source authentication and rights stay `UNRESOLVED`.

Added 2026-11-14. Eight records (`thien_tai`, `giai_than`, `thai_tue`, `quan_phu_f9`, `thieu_am`, `dau_quan`, `pha_toai` and the Tướng Quân primary `tuong_quan`) can only be reviewed with the complete original Tân Biên section, not with the retained anchors alone. Their default review bundle is `BLOCKED_FULL_ORIGINAL_CONTEXT`. The seven reviewed records were reviewed from complete contexts held in the Git-ignored folder `.b3/ai-review/source-context/` (a local verification; see "What is and is not verified in CI" below). Before this change the matrix classified all eight as `SOURCE_BLOCKED` permanently, even the released ones.

The [source-context manifest](source-context-manifest.json) (`b3.supporting-private-context-reproduction/2`) now records how to rebuild those private contexts from the authorized PDF. It holds no source text, only:

- the PDF identity: URL, sha256, page count, source and edition id;
- for each context: its `contextSha256` (equal to the committed source definition's `sectionLfSha256` or `parsedSectionLfSha256`), the format, the page, the section number and the transform (a section-number heading substring, or a page-line range with rstrip and an explicit single-space line join);
- for each record it serves: `recordId`, `reviewedDigest` (the approved current digest) and `reviewInputSha256`. `reviewInputSha256` is the sha256 of the canonical complete review bundle without `currentEvaluation`. On 2026-11-14 all seven equalled the review-time private bundles, with only that evaluation snapshot left out.

**Owner decision [OD-SRC-TB-01](../../../planning/adoption/OD-SRC-TB-01.decision.md) (2026-11-14):** no new Tân Biên source text may be committed. Evidence is this locator and hash manifest plus a local rebuild from the PDF. Some Tân Biên evidence files were committed before this decision: `supporting-luu-ha-1` §3.54, `supporting-tanbien-pairs-1/evidence`, the `v3-p2-supporting-*` evidence and the `supporting-campaign/source-audit/*/evidence` files. They are left unchanged for a later decision. `source.reproducibility` never relies on those committed texts. That is why the seven records are `REPRODUCIBLE_WITH_AUTHORIZED_SOURCE` and not `CLEAN_CHECKOUT`, even though their text could be derived from those files.

The manifest supersedes [held-review/context-reproduction.json](../../supporting-campaign/held-review/context-reproduction.json), which binds superseded digests and is kept as history. `scripts/release/recover-supporting-held-context.py` is also kept as history. It needs PyMuPDF and cannot rebuild Thiếu Âm. pypdf alone rebuilds all seven.

**Acquisition and exact locator.** The source is Thái Thứ Lang, *Tử Vi Đẩu Số Tân Biên*, edition `tan-bien-retypeset-277-cover-1956` (`sourceId thai-thu-lang-tan-bien`). It is the public PDF at `https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf`, which is the URL the committed source definitions record. It must be byte-identical: sha256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`, 277 pages. The contexts are §3.47 (p. 45), §3.51 and §3.55 (p. 46), §3.56 (p. 46) and §3.58–3.60 (p. 47). The PDF, its text layer and the rebuilt contexts are never committed ([RIGHTS_MATRIX](../../../knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json) T1-WORK and T1-PDF2014; `sources.json`: "Không chép nguyên văn"). Lawful access to the public download is assumed, not established. Source authentication and rights stay **UNRESOLVED**.

```sh
node scripts/release/rebuild-supporting-source-context.mjs --check                 # tracked manifest vs committed source definitions
node scripts/release/rebuild-supporting-source-context.mjs --pdf /path/to/Tu-vi-dau-so.pdf
node scripts/release/rebuild-supporting-source-context.mjs --verify                # complete bundles vs reviewInputSha256 (local only)
node scripts/release/prepare-ai-review.mjs --library supporting --star thai_tue --complete-source-context
```

`--pdf` sends the PDF bytes to `scripts/release/extract-supporting-source-pages.py` on stdin (pypdf; `python -I`; `B3_PYTHON` selects the interpreter). It needs no particular pypdf version, because the output hash is the guarantee. pypdf 6.20.0 reproduced all seven byte for byte. The command refuses a PDF with the wrong hash (`PDF_HASH_MISMATCH`) and any context whose output differs from the manifest (`CONTEXT_HASH`). It also refuses a manifest that disagrees with the committed source definitions (`SOURCE_DEFINITION_MISMATCH`). It writes nothing unless every context verifies. It writes only `.b3/ai-review/source-context/<sha256>.txt`, creating each file exclusively. The 0600 file and 0700 directory modes apply on POSIX only; on Windows the files inherit the folder's ACLs. After each create it re-checks the real path and every ancestor, and rolls back every file it created if a link appeared (`OUTPUT_SYMLINK`); a failed create also rolls the run back (`OUTPUT_WRITE`). It reads the PDF from the opened file with a 64 MiB bound (`PDF_TOO_LARGE`). It runs the extractor from the system temporary directory, never the checkout; `B3_PYTHON`, if set, must be an absolute path to an existing interpreter. Extractor output over 16 MiB fails as `EXTRACTOR_OUTPUT_LIMIT`. It refuses symlinked or junctioned output components and ancestors (`OUTPUT_SYMLINK`). It refuses an existing file that differs or is hardlinked (`OUTPUT_CONFLICT`). It takes no output-path argument.

**Separate audit dimensions.** Each matrix row reports:

| Dimension | Field | Values |
| --- | --- | --- |
| Publication (from the artifact) | `release` | `released` / `withheld`; `starServedBy` when another record of the same star is served |
| Record integrity | `recordIntegrity` | `INTACT` / `NOT_INTACT` (reasons in `blockers`) |
| Source reproducibility (tracked files only, so `--check` gives the same result on any host) | `source.reproducibility`, `source.reproducibilityBasis`, `source.contextSha256` | `NOT_REQUIRED`, `CLEAN_CHECKOUT` (reserved; never produced while the complete text is untracked), `REPRODUCIBLE_WITH_AUTHORIZED_SOURCE`, `NOT_REPRODUCIBLE` |
| Source authentication, rights | `source.authentication`, `source.rights` | `UNRESOLVED` |

**What is and is not verified in CI.** `--check` and the audit fail closed (`MANIFEST_REVIEW_BINDING`) unless every manifest row:

- matches the committed source definitions;
- has a `reviewedDigest` that is the record's current digest;
- has an approved decision at that digest in the supporting ledger, whose committed report is present with its pinned sha256.

`reviewInputSha256` itself can only be recomputed with the private contexts, by `--verify` on a host that rebuilt them. CI never recomputes it, and no AI report records it. Every reproducible row therefore carries `source.reviewInputBinding: MANIFEST_CLAIM_VERIFIED_LOCALLY_ONLY`. "Reviewed from the complete context" is a local verification (7/7 MATCH on 2026-11-14), not a fact that tracked evidence proves. Free-text manifest fields are limited to bounded printable ASCII, so Vietnamese source text cannot be placed there.

`classification` summarises these dimensions. `RECORD_BLOCKED` is an integrity failure. `SOURCE_BLOCKED` now means only `NOT_REPRODUCIBLE` or an unchecked citation. A released record that is reproducible with the authorized source classifies as `RELEASED`. The matrix no longer embeds `origin/main`. `derivedFrom` holds the artifact's input hashes plus the manifest hash, so `--check` fails only when a tracked input changes.

| Record | Before | After | Source reproducibility |
| --- | --- | --- | --- |
| `thien_tai`, `giai_than`, `thai_tue`, `quan_phu_f9`, `thieu_am`, `dau_quan`, `pha_toai` | SOURCE_BLOCKED (released) | RELEASED | REPRODUCIBLE_WITH_AUTHORIZED_SOURCE |
| `tuong_quan` (primary) | SOURCE_BLOCKED (withheld) | RECORD_BLOCKED (withheld; star served by `tuong_quan.toan_thu`) | NOT_REPRODUCIBLE |
| `tuong_quan.toan_thu` | RELEASED | RELEASED | NOT_REQUIRED |

The Tướng Quân primary record has two problems. Its registered public content carries Han characters (`RECORD_MALFORMED`), so no review bundle can be built. Separately, its §3.67 context hash `a207164e…` is not reproduced by any documented transform of pypdf page 48: four of its five clause hashes reproduce and the last does not. It stays withheld. Nothing here revises it or decides precedence between the two Tướng Quân records.

Commands:

```sh
node scripts/release/audit-supporting-release.mjs --check
node --test backend/test/supportingSourceReproducibility.test.mjs backend/test/supportingReleaseAudit.test.mjs
```
