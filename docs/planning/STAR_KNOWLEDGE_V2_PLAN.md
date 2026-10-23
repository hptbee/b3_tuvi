# Integration plan: Star Knowledge V2: successor packet, review governance and public API (2026-10-23)

**Baseline:** `main` at `d13d639`. #170 (Star Knowledge V1) and #164 are merged; no PRs are open. **Branch and worktree:** `claude/star-knowledge-v2` (`.claude/worktrees/star-knowledge-v2`).

## 1. What exists

| Item | State |
| --- | --- |
| V1 packet `docs/knowledge/research/star-library-v1/` | Frozen, `b3.star-library/1`. 14 records, AI-written Vietnamese. `secondReview: pending`; non-granting status values. The validator makes every record permanently non-releasable. |
| Read model `backend/src/knowledge/stars/starLibrary.js` | Not mounted. Release requires `evaluateRecordRelease` (global `RECORD_GRANTS`, empty) plus a human review. |
| Frontend adapter `frontend/src/tuvi/starKnowledge.js` (#167, #168) | `normalizeStarKnowledge(payload, starId)`. Requirements: schema `b3.public-star-knowledge/1`, `starId`, catalog `displayName`, `scope: general`, `publication.state` (`released` / `withheld` / `not_found` / `unsupported`), and for `released`, `audience: public`. `content.paragraphs` holds 1–24 strings of ≤4000 characters, ≤24000 in total, with no `<>` and no control characters. Optional `contentVersion` (≤80). Client mapping: 403 → withheld, 404 → not_found. The client sends no credentials and never calls `/api/meanings`. |
| Packaging | The image copies `backend/src` and selected `docs/knowledge` paths only. `.github/scripts/ci-scope.mjs` treats only `research/fortune` and `research/juan2-palace` as runtime knowledge. |
| Release policy | `RECORD_GRANTS` grants status **values** globally, not per record, so it cannot release one star at a time. |

## 2. Design

### 2.1 Successor packet `star-library-v2` (frozen research)

- **Location and schema:** `docs/knowledge/research/star-library-v2/`, schema `b3.star-library/2`, record ids `star-library-v2.<starId>`. V1 is an input only and is never edited.
- **Assembly.** `assemble-star-library.mjs` builds `STAR_LIBRARY.json` from three inputs:
  - V1;
  - `inputs/source-evidence.json` (Worker A): verified or added locators, disputes, independence levels, gaps;
  - `inputs/editorial-vi.json` (Worker B): revised Vietnamese text.
- **Validator:** `validate-star-library-v2.mjs`, with its test. It checks structure and recomputes line hashes. It also enforces:
  - no granting values;
  - no copied passages (8-word overlap with sources and the legacy seed; Han runs ≤ 4 characters);
  - every record has a `publicContent` block and its `contentDigest`.
- **Public content.** It is derived deterministically from the record, as the paragraphs and facts the API would serve. `contentDigest` is the sha256 of its canonical JSON. This digest is what a human reviewer approves.
- The packet is frozen at the end (`freeze-research`), and research CI validates it as a new packet.

### 2.2 Review and publication governance (mutable, outside the frozen research tree)

- **Reviewers:** `docs/knowledge/releases/authorized-reviewers.json` (`b3.authorized-reviewers/1`).
  - It lists human reviewers only, each with `reviewerId`, `displayName`, `roles` (`research_evidence`, `vietnamese_editorial`, `rights_clearance`, `product_owner`), `kind: human`, `addedBy` and `addedAt`.
  - It is **empty**. Only the product owner adds entries, through a reviewed PR.
- **Ledger:** `docs/knowledge/releases/star-library-v2/review-ledger.json` (`b3.star-release-ledger/1`).
  - One entry per record: `recordId`, `starId`, `contentDigest`, `sourceRevision` (the packet file sha), `editorialVersion`, and `gates`.
  - `gates` holds four append-only decision lists: `research_evidence`, `vietnamese_editorial`, `rights_clearance`, `owner_publication`.
  - Each decision records `decision` (approved / rejected), `reviewerId`, `reviewedAt`, `reviewedDigest` and a note.
- **Eligibility.** A record is eligible only if, for each gate, the latest decision:
  - is `approved`;
  - was made by an authorized human reviewer holding that gate's role;
  - has `reviewedDigest == contentDigest`.

  Any text change changes the digest and voids every prior approval, so re-review is required. Anything missing or malformed means WITHHELD. Tests passing never grant anything.
- AI agents never write decisions. The ledger ships with **no** decisions, and the evaluator rejects unknown or non-human reviewers. There is no signing: authenticity rests on the reviewed pull request (CODEOWNERS plus the owner's branch ruleset) and on the base-anchored append-only check `scripts/release/check-star-ledger.mjs`. The `owner_publication` approver must differ from the approvers of the other three gates.

### 2.3 Runtime artifact and API

- **Runtime artifact.** `backend/scripts/buildStarRelease.mjs` (with `--check`, run in CI) derives `backend/src/knowledge/stars/star-release.v2.json` from the packet, the ledger and the reviewers.
  - Per star, it holds identity and the publication state.
  - **Content appears only for eligible records**, so today the file holds no text and the image ships no draft content.
  - The runtime re-verifies the digest of any served content and fails closed.
- **Routes** (mounted after their contract and leak tests), under the existing `/api` stack with its limiter, hardening headers and JSON 404:
  - `GET /api/stars` returns `{ schema: 'b3.public-star-index/1', stars: [14 per-star envelopes] }`.
  - `GET /api/stars/:starId` returns the per-star `b3.public-star-knowledge/1` envelope. It is 200 for the 14 ids (withheld or released), and 404 `{ error, code: 'STAR_NOT_FOUND' }` for anything else (unknown, malformed or over-long).
  - Released content is `content.paragraphs` plus `content.facts` (with dispute flags) and `contentVersion: 'star-library-v2'`.
  - Withheld records carry identity and status only.
  - There is no legacy-meanings fallback and no interpretation inference.
- **The owner's route decision** for `/api/stars` is the sprint instruction of 2026-10-23, recorded in the handoff doc.

### 2.4 Packaging and CI

- No extra `docs/` copy is needed in the image: the runtime artifact lives in `backend/src`.
- `ci-scope.mjs` treats the star packet and the release files as runtime knowledge, because they feed the artifact check.

## 3. Ownership

| Agent | Model | Owns |
| --- | --- | --- |
| A Domain / source verification | Opus, high | `docs/knowledge/research/star-library-v2/inputs/source-evidence.json` and a source section of the packet README |
| B Vietnamese editorial revision (clean-room) | Opus, high | `docs/knowledge/research/star-library-v2/inputs/editorial-vi.json` and the terminology notes |
| C Schema, governance, runtime and API | Opus, high | the packet assembly, validator and tests; `docs/knowledge/releases/**`; `backend/src/knowledge/stars/**`; `backend/src/routes/starRoutes.js` and its mount in `app.js`; `backend/scripts/buildStarRelease.mjs`; backend tests `starLibraryV2*`, `starRelease*` and `starRoutes*`; `.github/scripts/ci-scope.mjs` and the CI step; `docs/tuvi/STAR_KNOWLEDGE_V2.md` (contract, Codex handoff, reviewer instructions); the contract sections in `PUBLIC_API_CONTRACT_V1.md` |
| D Independent content and provenance review | Opus, high | review notes only (after A, B and C) |
| E Security, release policy and Docker review | Opus, high | review notes only (after C) |
| F Test and integration verification | Sonnet, medium | the cross-frontend adapter matrix test and the image-content check (after C) |

The Lead owns `runTests.mjs`, `TEST_FIXTURES.md`, the roadmap, the progress report, the packet freeze and the PR.

Nobody edits V1, frontend files, other worktrees, `RECORD_GRANTS` or the 14 claims.

## 4. Invariants

- Every star stays WITHHELD at delivery. No human approvals exist, and none are simulated.
- The 647/770 cohort and Calendar V4 behaviour are unchanged.
- No research locator, review metadata or draft text appears in any public response or in the image.
