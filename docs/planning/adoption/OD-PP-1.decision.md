# OD-PP-1: post-publication rejection path for V3 records (owner decision)

## Owner instruction (verbatim, in chat, 2026-11-07)

> K-PP-1 rejection path

The owner chose this option from `docs/engineering/release-preparation/menh-post-publication-audit/README.md`, which reads in full:

> **K-PP-1. Post-publication rejection path.** A registered review of a released digest that the owner commissions may be recorded as a rejection. That withholds the record and opens the normal rejection-path revision or a successor registration. The eight reports here would then be recorded as they are, with no re-run.

The account in this repository records this instruction, as the lightweight owner-decision procedure in `AGENTS.md` requires. A merge or account name is an audit trail. It does not prove which human acted. The agent who prepared this record did not make the decision.

## What it authorizes

1. **Commissioned post-publication reviews.** A registered AI editorial review of an already-approved, released digest may be recorded **only** if the review is listed in the code-owned `RECORDED_POST_PUBLICATION_REVIEWS` (in `backend/src/knowledge/stars/aiReleasePolicy.js`, CODEOWNERS). Each entry binds:
   - the record;
   - the reviewed digest;
   - the report sha256;
   - the report path;
   - this decision.

   Adding an entry requires its own reviewed change.
2. **Effect.** Only a commissioned **rejection** is recordable. It is stored under its own report path, with a `-pp<n>` suffix, so the original approved report is never rewritten. It withholds the record with `AI_REJECTED`. A text revision or successor registration may then cite it on the normal rejection path, and must still be reviewed under a fresh digest.
3. **Approvals are not recorded.** A commissioned re-approval of an already-approved digest adds nothing and is not recorded. The earlier approval stands.

## Applied to the 2026-11-07 Mệnh audit

These six commissioned rejections are recorded:
- P2M3:pha_quan:menh:04a, 05, 07, 12, 14;
- M3:menh:that_sat:19.

The two re-approvals (M3:menh:cu_mon:05, M3:menh:liem_trinh:09) stay as evidence in the dossier only. They are not re-run or changed.

## Unchanged

- One review per digest still governs ordinary reviews.
- The rubric, registered profiles, digest binding, regression validation, source authentication, rights and every other gate are unchanged.
- This decision does not answer OD-3 for unrecorded approvals.
