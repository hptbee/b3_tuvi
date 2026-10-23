# Progress report: Star Knowledge V2: successor packet, per-star release gates and public API (2026-10-23)

**Base:** `main` at `d13d639`, after #170 (Star Knowledge V1) and #164. This work is in PR #173 from `claude/star-knowledge-v2`. The plan is [STAR_KNOWLEDGE_V2_PLAN](../STAR_KNOWLEDGE_V2_PLAN.md). The contract, the Codex handoff and the reviewer instructions are in [STAR_KNOWLEDGE_V2](../../tuvi/STAR_KNOWLEDGE_V2.md).

**Every star is WITHHELD.** No human review, rights clearance or owner authorization exists, and none is simulated. The reviewer list and every ledger gate are empty, and the runtime artifact contains no text.

The V1 packet, the frontend, `RECORD_GRANTS`, the 14 claims, Calendar V4 behaviour and the 647/770 cohort are all unchanged.

## What was built

| Part | Result |
| --- | --- |
| Successor packet `star-library-v2` (frozen) | 14 records, `b3.star-library/2`. They are assembled from three inputs: V1 (read-only); verified source evidence (`inputs/source-evidence.json`); and clean-room Vietnamese editorial text (`inputs/editorial-vi.json`, revision 3). Each record's served `publicContent` (paragraphs + facts with dispute flags) is digested into `contentDigest`. |
| Source evidence | All 440 V1 locators were re-verified, plus 165 new ones; 454 locators are checked in all. There are 21 corrections, including Tử Vi theme attributions, Thiên Phủ governs (the commentary layer names Điền Trạch), a new Thiên Lương governs dispute, the Thất Sát element dispute withdrawn, and Phá Quân governs lowered to LOW. **Ming print W1** is a second, independent transmission of the star table. It is an AI-only transcription, so its independence is provisional until a human checks five image lines. Duplicated transcriptions (WS1, WS2) are not counted as corroboration. Confidence is MEDIUM at most. |
| Editorial | About 7,500 words of Vietnamese for non-experts, 9–12 paragraphs per star. Every statement is framed as traditional description. Disputes appear in the text as "các nguồn ghi khác nhau". Cautionary labels are framed ("Sách cổ…"). There is no health, death, fertility or money prediction and no mention of the app. A glossary of 41 terms keeps terminology consistent. Statements resting on uncommitted online text carry plain caveats and assert no value. |
| Governance | Four gates per record: `research_evidence`, `vietnamese_editorial`, `rights_clearance`, `owner_publication`. An approval counts only if all of these hold: it is the latest decision; the reviewer is an authorized `kind: human` reviewer with a `githubLogin` and the gate's role, added in a chain from the owner; it is bound to the current `contentDigest`; its timestamps are valid, not in the future and strictly ordered; and the publishing owner is a different person from the other gates' approvers (separation of duties). A text change voids prior approvals. Release is per star. Additional controls: `check-star-ledger.mjs` enforces append-only history against the merge-base in CI; `.github/CODEOWNERS` covers the releases, the runtime, the build script, the packet, the manifest and `.github/**`. |
| Runtime and API | `buildStarRelease.mjs` (`--check` in CI) derives `backend/src/knowledge/stars/star-release.v2.json`, which holds content only for eligible records. The runtime re-verifies digests and fails closed. `GET /api/stars` returns `b3.public-star-index/1`. `GET /api/stars/:starId` returns `b3.public-star-knowledge/1`, the envelope the merged adapter validates: 200 withheld for the 14 ids, and 404 `STAR_NOT_FOUND` for anything else, with a constant body and no echo. Responses are no-store and use the shared limiter and hardening. |
| Packaging | The image needs no new `docs/` copy, because the artifact lives in `backend/src`. The packet, ledger, reviewers and editorial evidence are excluded, and CI's image contract and `.dockerignore` enforce that. The smoke test checks `/api/stars`. |
| Frontend contract | The real frontend client and `normalizeStarKnowledge` were run against the live app, covering 14 withheld ids, independent per-star release from in-memory fixtures, identity, scope, malformed and oversized payloads, missing or stale gates, corrupt artifacts, and a raw-byte leak scan. No frontend file changed. |

## Review (AI; not human approval)

- **Content and provenance review:**
  - 1 HIGH, fixed: Thiên Phủ governs misattributed.
  - 6 MEDIUM, fixed: unrevised served labels, three dispute flags, weak caveats on uncommitted text, Thái Âm cautionary wording, and W1 independence.
  - LOW items fixed.
  - Tử Vi judged content-ready for human review. Thiên Phủ is ready after the fixes, subject to the checks below.
- **Security, release and Docker review:**
  - 1 HIGH: approval rested on self-declared JSON. Fixed by CODEOWNERS, reviewer logins, separation of duties and owner-chained reviewer additions; enforcement still needs the owner's branch ruleset.
  - 3 MEDIUM, fixed: append-only history, `--sync-ledger` safety, and a boot log for an invalid artifact.
  - LOW items fixed; 13 surviving mutants now killed.
  - No route or leak defect found.
- **Test verification:** no backend defect found.

## Exact conditions for releasing the first star

See [STAR_KNOWLEDGE_V2](../../tuvi/STAR_KNOWLEDGE_V2.md) §7. In short:

1. The owner enables a ruleset on `main` requiring a pull request, Code Owner review and `ci-gate`.
2. The owner adds human reviewers, at least two distinct people covering the four roles, to `authorized-reviewers.json`.
3. Each reviewer records an `approved` decision for the star's current `contentDigest` in the ledger, through a reviewed pull request.
4. `buildStarRelease --write` reports the star RELEASED, and the artifact is committed.
5. The tests that pin "all withheld" are updated in the same pull request.

## Pilot (Tử Vi, Thiên Phủ)

Tử Vi is the best first candidate. Before approving, a human reviewer should check:
- W1-K L120 against the Ming image;
- the "không sáng" rendering of 不入廟;
- that the dropped 謙恭 (khiêm cung) is intended.

For Thiên Phủ, a reviewer should also check the three 令星 readings (W1-K L141 against the image), the Kình Dương / Đà La conflict, and the 祿庫 and 延壽 symbol framing.

## Remaining dependencies

- **Owner:**
  - the branch ruleset;
  - the reviewer appointments;
  - publication authorization per star;
  - the route list now includes `/api/stars`, as this sprint's instruction says.
- **Human reviewers:**
  - research evidence, including five W1 image checks;
  - Vietnamese editorial review;
  - rights and source-use clearance for the iztro transcription family and the Ming print images.
- **Sources:** the Thiên Cơ and Thiên Lương Q&A excerpts are not committed (the WS1 online reading). The Trung thiên classification has no committed witness.
