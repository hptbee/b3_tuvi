# Star Library V2: per-record editorial revisions

This root holds **per-record editorial revisions** of the frozen packet [`star-library-v2/STAR_LIBRARY.json`](../star-library-v2/STAR_LIBRARY.json). The policy is in [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md) (Revision 3, "Per-record editorial revisions").

The packet applies one `editorialVersion` to all 14 records, so reassembling it to fix one record would change every record's identity. A revision patches **one record's Vietnamese wording** instead. It is content plumbing: a revision is never a review decision or an approval.

## Files

| File | Role |
| --- | --- |
| `REVISIONS.json` | `b3.star-record-revisions/1`: `{ schema, libraryId: "star-library-v2", policy, revisions: [...] }`. |
| `REVISIONS-2.json`, `REVISIONS-3.json`, … | Later revisions. A revision file is frozen once on `main`, so new revisions go into the next numbered file. Files apply in order. |
| `validate-revisions.mjs`, `validate-revisions.test.mjs` | Research CI validator and tests. Every file must apply cleanly to the packet, and every revised record must pass the release integrity checks. |

## A revision

A revision has exactly these keys:

- `revisionId`: `<starId>.r<n>`, for example `tu_vi.r1`.
- `starId`.
- `base: { recordId, contentDigest, sourceRevision, editorialVersion }`. It must equal the record as it stands: the packet record, or the output of the previous revision of that star (chaining).
- `editorialVersion`: `<base.editorialVersion>+<revisionId>`.
- `motivatedBy: { reportPath, reviewedDigest, decision }`. It names the committed AI review report of the record at `base.contentDigest`, for example `docs/knowledge/releases/star-library-v2/ai-reviews/tu_vi-99b7f5b1dab3.json`. The report must exist and match, and the review must be recorded in the AI ledger.
- `patch`: only these keys:
  - `summaryVi` (string);
  - `explainerVi` (string list);
  - `limitationsVi` (string list);
  - `themeLabelsVi` (`{ themeKey: labelVi }`, existing theme keys only).
- `citationsUsed`: locator ids (`<source>:<startLine>-<endLine>`) the record already cites. No new citation.
- `rationale: [{ finding, change }]`.
- `author: { kind: "ai-agent", agent, model, method }`.

A revision never patches attributes, theme keys or polarity, disputes, gaps or status.

## Effect

`backend/src/knowledge/stars/recordRevisions.js`, `effectiveLibraryText(packetText, revisionsTexts, { reports })`, returns the packet with each revised record replaced:

- the patch is applied, and `editorial.themeLabelsVi` and `editorial.wordingSha256` are kept in sync;
- `editorialVersion` becomes the new value;
- `sourceRevision` becomes `sha256(base.sourceRevision + "\n" + sha256(canonicalJson(revision)))`;
- `publicContent` and `contentDigest` are re-derived.

Every other record is unchanged. Every consumer reads this effective packet:

- `buildStarRelease` (derive, `--check`, `--sync-ledger`);
- `check-star-ledger`;
- `prepare-ai-review` and `record-ai-review`;
- `scripts/review`.

Any problem withholds the whole library and fails `--check` and `--write` with its reason.

## Workflow

1. Add the revision, motivated by a committed review report.
2. Run `node backend/scripts/buildStarRelease.mjs --sync-ledger`. The record's AI ledger entry moves to the new digest, and the earlier decisions stay as history.
3. Run `node backend/scripts/buildStarRelease.mjs --write`, then `--check`.
4. Freeze the new file with `node scripts/research/freeze-research.mjs`.

The revised record stays withheld (`AI_NO_DECISION`) until a new review of its new digest is recorded. A rejection of an earlier digest does not count.
