# Canonical supporting-star release audit and editorial release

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
