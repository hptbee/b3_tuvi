# J2:604 post-release correction of five Tử Tức readings (author side)

> **Update 2026-11-15, editorial round 1: NO RELEASE PATH YET. Do NOT merge #620.**
>
> Ten fresh independent editorial reviews ran, two per corrected digest. Each reviewer was given only its bundle, the policy and the J2:604 line. The reports are kept as **evidence only** in `editorial-round-1/<record>-<A|B>/`, copied byte for byte. They are **not** recorded in the AI ledger or under `ai-reviews/`.
>
> | Record | Digest | Reviewer A | Reviewer B | Releasable |
> |---|---|---|---|---|
> | vu_khuc :1 | `5454db56…` | rejected | approved | no |
> | liem_trinh :1 | `5d6c3661…` | approved | rejected | no |
> | thien_phu :1 | `b513adb8…` | approved | rejected | no |
> | cu_mon :1 | `c3021e06…` | rejected | rejected | no |
> | thien_luong :1 | `6049e457…` | approved | rejected | no |
>
> **Blockers:**
> 1. **J2-604 is not bound (MEDIUM; this failed the rubric in every rejection).** J2:604 is rendered in the public text, but it is not cited in the citations, the `sourceRefs` or the sentence map. Fixing this needs the H-D source addition (#619), which waits on an **owner decision**.
> 2. **cu_mon definition gap (MEDIUM).** J2:617 有吉星同二人 is neither encoded nor disclosed. Changing the definition of an approved record needs a governed path. A text revision cannot do it, and a same-ID source successor is refused for released or once-approved records.
> 3. **Off-by-two lineage labels (all five).** The internal labels say Tả Phù J2:621 and Lộc Tồn J2:625; the correct lines are J2:623 and J2:627. They live in the frozen packet `tu-tuc-units.json`, so fixing them needs a governed packet change.
> 4. **Other findings:**
>    - liem_trinh B: the text may quote the Thiên Phủ peer clause.
>    - The "Lời cổ nhân" label cannot be verified.
>    - The J2:601 rendering drops 主有幾子.
>
> **Merge hazard.** Merging #620 on its own withholds five readings that are currently released: the corrected digests carry no approval, and the base digests are superseded. #620 must not be merged until a release path exists for these records.

> **Update 2026-11-15 (path H-C, branch `release/j2-604-correction-hc`).**
> - **QA findings recorded.** Fresh per-bundle QA reports (V3-QA-05..09, all `defect_confirmed`; Thiên Phủ `servingUnsafe`) are committed under `qa-findings/` and listed in `RECORDED_V3_QA_FINDINGS`.
> - **Revisions landed.** `proposed/REVISIONS-NEXT.json` is now `revisions/REVISIONS-25.json`. The exemption gate is empty, and the ledger and artifact are rebuilt.
> - **Lineage.** J2-604 is **not** in the bound source map. The rationale discloses this weaker lineage, and H-D (#619) is deferred.
> - **Current digests.** These supersede the digest table below:
>   - vu_khuc :1 `5454db56…7062`
>   - liem_trinh :1 `5d6c3661…1ec9`
>   - thien_phu :1 `b513adb8…aee7`
>   - cu_mon :1 `c3021e06…931b`
>   - thien_luong :1 `6049e457…51e7`
> - **Release status.** The five records are WITHHELD (`AI_DIGEST_MISMATCH`) until a fresh editorial review of each new digest is recorded.

**Author:** Claude Code (claude-opus-5-5), an AI agent. This folder records no QA finding, review, approval, owner decision or authorization.
**Status:** `PREPARED_NOT_RECORDED`. The release artifact, AI ledger, revisions directory and trust pins are untouched. All five records stay RELEASED at their current digests until the governed steps below are done.

## Defect

Adopted decision MDC-P2SETS/1 **S8** (`P2-J2-604`) requires the J2:604 notice on every Tử Tức reading. The notice must be attributed, its conditions stay UNRESOLVED, and it never excludes or drops a reading. Sources:
- `backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md` (row S8);
- `docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json`;
- `docs/planning/adoption/v2/AUTHORITY_V2.genesis.json`.

Seven released Tử Tức readings carry the notice in `relationNoticeVi`. Six use the generic form: Thiên Tướng :1, Thất Sát :1 and :2, Phá Quân :1 and :2, Tử Vi :1. Thiên Cơ :7 uses an expanded luminary form because Thái Âm is its co-host.

Five readings released before adoption, in the batch-1 cohort (`tu-tuc-batch1-cohort/RELEASE_RECORD.md`), carry only the J2:601 notice:

| Unit | Proposed finding | Base digest (released, approved) | Proposed new digest |
|---|---|---|---|
| `P2:vu_khuc:tu_tuc:1` | V3-QA-05 | `272899f654a6cc93a137b576d6754fb7de8a92653234b362d4f064a51b0c433d` | `ccc4e53426c9ec5ec4eeb4c1de1afc3708559d809d8d27fcda85dd6cd8d71a40` |
| `P2:liem_trinh:tu_tuc:1` | V3-QA-06 | `b197e47257aba73bf5944b77a8e7b9484e7cfe5d2779316b40c0af4fbd4cca7c` | `4aaac61a975796cb4f56f465e69d03efad58a7ea0648ddc2bc06329ed0187540` |
| `P2:thien_phu:tu_tuc:1` | V3-QA-07 | `a760081b9a2811321fc7d6bf7c506b26355e6ea27aa1abf299906df69414932a` | `2968422eb9a03bb7510dd5f3a83f978b68d7a353bd4bd457b1ac5cb1349ec805` |
| `P2:cu_mon:tu_tuc:1` | V3-QA-08 | `bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289` | `be650c26059b9b4b9889fb729f709eed8f49a60ad890f7fcf819dba0a595706d` |
| `P2:thien_luong:tu_tuc:1` | V3-QA-09 | `1fd1fc71bd42089adfe48656e14b9879101144159e1feaf5dc4697b68f2d6bc9` | `3a776fc2997b770f84a2f4fa29ba9c804eac80d60c0c307e67efe1be9b7c8cbf` |

The proposed digest holds only if `proposed/REVISIONS-NEXT.json` lands byte for byte with these finding ids. `findingId` and `rationale` are part of `editorialVersion`, so they are part of the content digest. If an id is taken, edit `TARGETS` in `build-correction.mjs`, run `--write` again, and use the new digests.

## What was prepared

1. **Code hardening** (commit `8e08a059`, separate from this folder).
   - `sectionScopeNotices.js` gains `J2_604_NOTICE`. Its `text` is the generic form, byte-identical to the released text (the builder asserts this against batch E `L604`). It has no Han characters. Its `required` is the attributed predicate-1 sentence.
   - It also gains `j2_604NoticeProblem`, and the outdated "J2:604 is not ruled" comment is fixed.
   - `v3Policy.js` `recordProblem` now returns `RECORD_MALFORMED` for a Tử Tức record without `required`.
   - **Sequencing gate.** `J2_604_PENDING_CORRECTION` exempts each of the five records only at its exact base digest above. Every other digest is checked, including the corrected successors. With the gate in place, `buildV3Release.mjs --check` passes, and the artifact is unchanged at 155/167 RELEASED.
2. **QA review bundles:** `bundles/qa/*.qa-bundle.json`, one per record at its current digest. Each holds the served text, the S8 requirement, decision file sha256s, J2:604 with its LF line sha256, the compliant peers, the record's lineage and ledger history, the whole J2 子女宮 section (J2:600–632), and the required report shape and path. `manifest.json` lists each bundle's sha256, for the report's `bundleSha256`.
3. **Proposed revisions:** `proposed/REVISIONS-NEXT.json` (`b3.v3-editorial-revisions/1`, `post_release_correction`).
   - Only `relationNoticeVi` changes: `<old notice> + " " + J2_604_NOTICE.text`.
   - Each revision was checked with the same `recordOf` construction as `applyV3Revisions`, and with `validEditorial` and `validPublicContent`. The checks also cover the J2:601 and J2:604 notices, rights wording, Han characters, the sentence-map locators, and that no other field changed.
   - None of the five pairs has Thái Âm or Thái Dương as host or co-host, so the generic form applies and no luminary arm is attached (S8).
4. **Editorial previews:** `bundles/editorial-preview/*.json` hold the proposed public content and digest, for planning only. The canonical editorial bundle must come from `prepare-ai-review` after the revision lands.
5. **Regenerating:** `node docs/engineering/release-preparation/j2-604-tu-tuc-correction/build-correction.mjs --write | --check` rebuilds all of the above from the committed bytes. It writes only to this folder.

## Remaining steps (in order; none may be done by the author of this folder)

1. **Independent QA review.** Each bundle goes to its own fresh registered AI agent (claude-opus-5-5, or claude-fable-5-1 on escalation). That agent did not author this folder or the fix, and it is given only the bundle and `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md`.
   - The agent writes a `b3.v3-qa-finding/1` report to `reportInstructions.writeTo`: `docs/knowledge/releases/v3-interpretation-units/qa-findings/<starId>-<digest12>-qa1.json`.
   - The report must carry a real `reviewedAt` and its own `agentId`.
   - A `not_confirmed` report is kept as evidence outside `qa-findings/` and is never listed. That record's revision is then dropped (see ESCALATION 3).
2. **Recorded findings.** A reviewed code change adds `V3-QA-05`…`V3-QA-09` to `RECORDED_V3_QA_FINDINGS` in `v3Revisions.js`:
   - `qaEntry(starId, baseDigest, <LF sha256 of the committed report>, ['relationNoticeVi lacks the J2:604 notice required by MDC-P2SETS/1 S8 (P2-J2-604)'])`.
   - Only `defect_confirmed` reports are listed.
   - Once listed, a finding withholds its base digest with `V3_QA_FINDING_OPEN`. Land it with step 3 so the record is not dark longer than needed.
3. **Revision.** Copy `proposed/REVISIONS-NEXT.json` to `docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-<N>.json`. N is the next free number: 25 at `e267b36a`. Numbers must be 1..N with no gap. In the same change, delete the five `J2_604_PENDING_CORRECTION` entries, which are inert once the digests change. Then run `node backend/scripts/buildV3Release.mjs --sync-ledger`. This is the integration coordinator's ledger step.
4. **Fresh editorial review of each new digest.**
   - Prepare the bundle: `node scripts/release/prepare-ai-review.mjs --library v3 --star <starId>`.
   - An independent registered reviewer reviews it. Two reviewers are recommended.
   - Record it: `node scripts/release/record-ai-review.mjs --library v3 …`.
   - No earlier approval carries over to the new digest.
5. **Rebuild:** `node backend/scripts/buildV3Release.mjs --write`, then `--check`.
6. **Follow-ups.**
   - Update the five digests in `backend/test/fixtures/v3CommittedRelease.mjs`.
   - Add tests to `backend/test/v3SectionScopeNotices.test.mjs`:
     - `J2_604_NOTICE.text` has no Han and contains `required`;
     - a Tử Tức record without `required` is `J2_604_NOTICE_MISSING`;
     - the exemption matches only the exact listed digest;
     - `v3Policy.js` calls `j2_604NoticeProblem`.
   - After step 3, assert that `J2_604_PENDING_CORRECTION` is empty.
   - Regenerate the docs inventory.

## ESCALATIONS

1. **Lineage cannot cite J2:604.** The frozen batch-1 definitions list J2-601, 607…628 and the support files, but not `J2-604` or `DECISION-RECORD:P2-SETS`. `applyV3Revisions` lets a sentence map cite only existing `sourceRefs`, so the revised `relationNoticeVi` keeps its old sourceIds. The new J2:604 sentence is then traceable only through its public attribution and the rationale.
   - A same-ID source successor could add the locator, but it is refused for released or once-approved records (`palaceSourceSuccessorProblem`).
   - **Options:**
     - (a) The reviewer accepts the rationale-level citation. The compliant records cite `J2-604` in their own lineage, so this is weaker than theirs.
     - (b) A reviewed code change lets a `post_release_correction` add a decision-mandated notice locator.
     - (c) The records stay withheld after step 2 until (b) lands.
   - The reviewer and coordinator must decide. The author does not.
2. **"verbatim" versus no Han.** S8 says 必然絕祀 is quoted "verbatim". Public text may not contain Han characters. This preparation follows the released compliant rendering, which names 必然 as "tất nhiên, tức tất yếu" and keeps the contrast with 恐 ("e"). The QA reviewer should confirm that this satisfies S8.
3. **A refuted finding.** If a QA review returns `not_confirmed`, that record keeps its digest and its `J2_604_PENDING_CORRECTION` entry indefinitely. Deleting that entry would withhold it (`RECORD_MALFORMED`). The owner of S8 must decide what happens then.
