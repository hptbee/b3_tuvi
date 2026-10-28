# Bounded independent research review

Review date: 2026-10-28. Baseline: `7f72285e62a7324d5ead0dbb9c872a0ed0ee1d20`. Target: Sprint V research packet, proposed reviewer contract and fixtures, not a registered publication review.

## Review provenance and result

The parent assigned separate read-only session `/root/v_independent_review`, configured `gpt-6.1-sol`, reasoning `medium`, with no authorship of the reviewed packet. The parent reports that reviewer inspected all 16 packet files then present, canonical policy/code, original Chinese and cohort bindings, independently executed the research validator (8 tests passing plus proposal mutation controls), and found no confirmed HIGH or MEDIUM issue. This records the configured host assignment and session evidence available to this workflow; it does not externally attest the actual provider/model execution. The reviewer is not an eligible registered release reviewer under current Anthropic-only policy.

The independent review preceded this `REVIEW.md` and the final README command addition. **Final review-file/addendum and appended freeze-manifest recheck are PENDING**; the parent must update this status after executing them. This packet does not claim final frozen-packet acceptance while that evidence is missing.

The authoring research sessions and parent separately checked policy/source locators, exact proposed tuple, legacy delegation scope, current V3 withheld status and research-only boundaries. This document summarizes supplied independent-review evidence; its own author did not perform that independent review and does not substitute self-review for it.

## Executed verification evidence

| Check | Actual evidence/result | Scope |
| --- | --- | --- |
| Independent research validation | Parent-reported `/root/v_independent_review` execution: 8 tests PASS and proposal mutation controls PASS | Research contract and mechanical adversarial controls, not real editorial verdicts |
| Independent source-pin anchoring | Reviewer checked all 33 source pins against raw bytes from `git show` at baseline `7f72285e62a7324d5ead0dbb9c872a0ed0ee1d20`, all matching | Verifies baseline anchoring in addition to working-tree consistency |
| Existing focused release tests | Parent execution: `node --test scripts/release/ai-review-tools.test.mjs backend/test/v3Publication.test.mjs`; `/tmp/v-existing-release-tests.log`: 15 PASS, 0 failures/skips | Existing tool and V3 publication behavior; tests use temporary fixtures rather than canonical approvals |
| Main/supporting builder | Parent `node backend/scripts/buildStarRelease.mjs --check`, PASS; `/tmp/v-main-builder.log` | Existing main-library Tử Vi release warning refers to its historical approved report; no new release was created |
| Contextual builder | Parent `node backend/scripts/buildContextualRelease.mjs --check`, PASS; `/tmp/v-contextual-builder.log` | Current artifact matches derivation |
| V3 builder | Parent and policy-audit session `node backend/scripts/buildV3Release.mjs --check`, PASS; parent log `/tmp/v-v3-builder.log` | All four records WITHHELD / AI_NO_DECISION |
| Deterministic research build | Parent generated `/tmp/v-build-a.json` and `/tmp/v-build-b.json`, byte-identical | Baseline generation, no publication artifact mutation |
| Documentation checker tests | Parent `/tmp/v-docs-tests.log`: `check-doc-links.test.mjs: all assertions passed` | Checker behavior |
| Packet links | Initial author run failed only because this planned `REVIEW.md` did not yet exist; after file creation `node scripts/check-doc-links.mjs` PASS, 1199 Markdown files scanned | Parent reruns if integration changes files |
| Whitespace | Earlier unstaged `git diff --check` did not inspect the untracked packet, so it established no packet whitespace result. Parent's staged check found Markdown trailing spaces; those were removed. | Final `git diff --cached --check` **PENDING** after restaging corrected files |
| Research registration/freeze | Necessary append-only manifest registration and final freeze validation | **PENDING parent integration**, no final PASS claimed here |

Temporary `/tmp` logs are local execution evidence, not durable external provider attestation or canonical release reports. The parent final report must preserve actual commands/results for checks completed after this document was written.

## What the fixtures establish

The eight automated tests validate raw-byte source pins and mutation controls, real V3 derivation/withholding, refusal of a tampered pinned source, preserved dimensions and HIGH/MEDIUM blockers, current provider/model/delegation constraints, in-memory report/decision binding mutations, fixture structure, and independent boolean applicability witnesses. `validate.mjs` separately rejects altered proposal identity, tier, authority, delegation, activation requirements and policy compatibility. These are assertions about current mechanics and a proposed research contract, not implementation of the future OpenAI eligibility/manifest policy.

The semantic mutation examples in [rubric acceptance](EDITORIAL_RUBRIC_ACCEPTANCE.md) are manual research expectations. They cover missing qualifiers, cohost OR changed to AND, removed synthetic exclusion, wrong functional palace, reversed polarity, omitted controversy, false source authentication and overconfident prediction; digest alteration and same-author review add integrity/independence controls. Passing fixture checks does not demonstrate an AI actually recognized each Vietnamese or classical semantic fault. Null exclusions and absent alternative arrays in the real four cases are not fabricated into source evidence. A genuine independent registered editorial review remains required for every release verdict.

## Findings and limits

No confirmed HIGH/MEDIUM finding was reported by the independent bounded review. The proposal remains blocked, rather than implemented: `openai` / `gpt-6.1-sol` / `medium` is the exact proposed host tuple, requiring independently inspected durable identity evidence and explicit owner authorization. Current code admits no GPT release reviewer. Future changes must freeze OD-P2-02's historical Claude scope before broadening global policy, enforce provenance/Medium and author separation, preserve append-only history, and separate registration from use.

Repository metadata cannot cryptographically prove external model identity or reviewer independence. Actual branch protection is unknown: the parent's API inspection returned 403 “Resource not accessible by integration”. Source authentication and rights remain unresolved. No new canonical profile, report, decision or publication was created by this research work; the four V3 records remain withheld. Research review is ineligible as registered publication approval.
