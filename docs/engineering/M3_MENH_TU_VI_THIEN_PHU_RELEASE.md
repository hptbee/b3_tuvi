# Tử Vi / Thiên Phủ × Mệnh release record (cohorts `menh-tu-vi-1`, `menh-thien-phu-1`)

**Status:** release record for branch `claude/menh-tu-vi-thien-phu-release-reconciled`. **Merging the pull request publishes** the five records below (automatic release, RELEASE_GOVERNANCE_V2, `b3-release-policy/3`). This record is not an owner decision. It adopts no domain decision (DSP-58, DSP-12, DSP-59/64, D-1, D-8 stay open) and claims no source authentication or rights clearance.

It proposes to close the blocker recorded in [menh-wave2f-verification](release-preparation/menh-wave2f-verification/README.md): "earlier five-reviewer round (14:58–15:01Z) … bundles/verdicts and the reason for repeating review are unavailable". They are now available from the host transcripts and are disclosed in full below. That README also records the Owner's view that these reviews were "not yet valid" and the recommendation of a fresh review if round 1 could not be explained. Whether this explanation satisfies the Owner is decided at merge. If it does not, do not merge: a fresh registered review is the alternative. Machine-readable audit: [review-history-reconciliation.json](release-preparation/menh-wave2f-verification/review-history-reconciliation.json).

## Released records (after merge)

| Unit | Record | J2 | Valence | Content digest |
| --- | --- | ---: | --- | --- |
| `M3:menh:tu_vi:09` | `v3u-TTM6bWVuaDp0dV92aTowOQ` | 128 | unfavourable | `3684c8027ee25dfed99412e8590e575a2db56f343ab90f1ebeb7c42bbf48b335` |
| `M3:menh:tu_vi:19b` | `v3u-TTM6bWVuaDp0dV92aToxOWI` | 138 | unfavourable | `c90316f4cf46fd98612999f89bd5a088b61bdc2beee7cb2a393d45e9a05fe212` |
| `M3:menh:thien_phu:05` | `v3u-TTM6bWVuaDp0aGllbl9waHU6MDU` | 237 | favourable | `d6265b876749ea4e7d48d8f79167705a0e5b229f9c889a472734ecc44776efae` |
| `M3:menh:thien_phu:06a` | `v3u-TTM6bWVuaDp0aGllbl9waHU6MDZh` | 237 | favourable | `7a21c6c90bb13cbc3c2883f4cbd67ec5f58d79aafd3f17c31b610297e59c85e2` |
| `M3:menh:thien_phu:06b` | `v3u-TTM6bWVuaDp0aGllbl9waHU6MDZi` | 237 | unfavourable | `01c03f39999a87373fb820b8fef9e4aabe3da50de639c04ebb26bf2531399d15` |

Text: [Tử Vi candidates](../knowledge/research/v3-m3-menh-tu-vi-editorial/candidates.authored.json) and [Thiên Phủ candidates](../knowledge/research/v3-m3-menh-thien-phu-editorial/candidates.authored.json), unchanged since #362. Units: [wave 2f packet](../knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/README.md), unchanged since #361. Every digest, source revision and editorial version equals [canonical-identities.json](release-preparation/menh-wave2f-verification/canonical-identities.json). After merge: 30 candidates, **28 released**, 2 withheld (`M3:menh:thien_dong:04a`, `P2:that_sat:thien_di:5`, both `AI_NO_DECISION`); Mệnh **8/14** stars and **14/168** cells released ([ledger v10](../knowledge/research/v3-p2-cell-coverage-ledger-v10/README.md)).

## What this change records

The five round-2 reports, byte-identical to the reports the round-2 reviewers wrote (checked against each transcript's Write call) and to the WIP commit `c7a25133`, are recorded again with the unchanged `scripts/release/record-ai-review.mjs --library v3`. They sit at the same digest-bound paths they held in `c7a25133`, so no path ever carries a second, different report. Nothing else in the release inputs changes. No report is edited and no ledger decision is rewritten. The round-1 reports were never recorded, so there is no recorded decision to withdraw.

**Why the evidence is here and not in the reports or packets.** A report's `provenanceEvidence` is part of its bytes. The ledger decision pins the report sha256, and the tool never rewrites a report. These five carry only the parent-session reference, which is all a reviewer session can see. The editorial packets are frozen in `scripts/research/frozen-research-manifest.json`. The transcript evidence is therefore recorded in this document and in the audit JSON, as #351 and #353 did.

## What each reviewer saw (bundle-only)

Each reviewer was a fresh Claude Code subagent. Its brief named one directory with two files and told it to read nothing else: no repository file, no git, no web, and no path named inside the bundle.
- `bundle.json` is the bundle `prepare-ai-review.mjs --library v3 --star <record>` writes for the current digest. On current `main` (`6cbc5404`) that tool writes byte-identical bundles: `1a9e290f…` (tu_vi:09), `8588e2b0…` (19b), `309e4eeb…` (05), `512a9d76…` (06a), `b1c9b5d9…` (06b). The full hashes are in the audit JSON.
- `policy.md` is `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md` as a CRLF working copy, sha256 `29e6f88abde54f59a680837b9353409a4c25d800dee62583ea010e90936707dc`. With CRs stripped it equals the current committed LF blob, sha256 `cf165d06b829a9a2f1efc2f9c47597e72ecd1704e7cce9824959a75b70f35624`.

Neither brief stated the author's verdict or any other reviewer's verdict or findings. The round-2 brief differs from round 1 in two ways:
- It spells out the finding key set `{severity, text, locator}`, which round 1 left to "the bundle's rubric".
- It states that a HIGH or MEDIUM finding blocks, where round 1 deferred to "the bundle's blocking severities".

The `provenanceEvidence` sentence is identical in both rounds. The transcripts show each reviewer read only its two files (the three Thiên Phủ reviewers re-read part of `bundle.json` by offset), ran one shell command, `date -u +%Y-%m-%dT%H:%M:%SZ`, whose output equals the report's `reviewedAt`, wrote `report.json` and handed back.

## Review history (both rounds, nothing omitted)

### Round 1: approved, refused for format, never recorded

Five reviewers ran 2026-11-02 14:58:27Z–15:01:35Z. **All five decided `approved`**, with every dimension PASS and only LOW/INFO findings. At 15:01:49.851Z the lead (agent `a3f321b7c27b5d74e`, transcript sha256 `2a4d74010cef88d6b6bb30b23c7b4b911d726ee142eab43ed664eff9fd594210`) ran `record-ai-review.mjs` on all five. Each was refused with `AI_REPORT_MALFORMED` (output at 15:01:50.991Z), and nothing was written. Cause, re-checked now with `readReport()` from `backend/src/knowledge/stars/aiReleasePolicy.js`: every finding object used keys other than `{severity, text, locator}`. Round 1 used shapes such as `{field, note, severity, span}`. At 15:02:08.592Z the lead copied the same `bundle.json` and `policy.md` (same sha256) to `review2-<unit>/` and renamed each round-1 report `report.unrecorded-shape.json`. It then started five new reviewers.

This was a format retry of five approvals. It was not a retry after a rejection. Every round-1 verdict equals its round-2 verdict. The round-1 reports are kept unchanged in [first-round-unrecorded-reports](release-preparation/menh-wave2f-verification/first-round-unrecorded-reports).

| Unit | Round-1 agent | Transcript sha256 | Window (UTC) | reviewedAt | Unrecorded report sha256 |
| --- | --- | --- | --- | --- | --- |
| tu_vi:09 | `a0beba54071728c3c` | `521433db6124ede34ab2fd5d9b13c74ae5e1b6cb95c1b7d4e2ad16f487392025` | 14:58:27.877–15:01:04.062 | 15:00:24Z | `fda2686d26ac6cad81106dbc2adecdb1b1000864d413a0e1695ebffc2bc0dad5` |
| tu_vi:19b | `a6d263ab2aade8a30` | `9b27f1973cf03c043a751a7c22a2f9f42854820d3c76797ebbbd1a3b8b3b0a2f` | 14:58:27.887–15:01:03.666 | 15:00:28Z | `cc1d64f2e5a007576bca32fae3369d2f4e65bd70d7823feff75d0246fcddd570` |
| thien_phu:05 | `a89c36f99fb3e3e68` | `255575da001e3eb328f87eaa827497517ae923c1726ce4107a601b1fd61fb9a1` | 14:58:27.895–15:01:34.840 | 15:00:52Z | `7e53042de1a337898fc841fe83859086b60f3b96f3ab11fd39c17530ee0fe6b0` |
| thien_phu:06a | `a6f9cd162c268640e` | `86588b918cb7e7c2fe9136b700232500ae1219e382300408507350fc8b01985c` | 14:58:27.905–15:01:12.491 | 15:00:39Z | `e627976950b54c480bdb715039a687e630fbbcc00311b76c2b8ff33db5ac2590` |
| thien_phu:06b | `a672c7c937ac064c7` | `b2c57dc176b1ea8cd1cd868b291c298baf33eeb52ab8a4a1453eee122155ef32` | 14:58:27.913–15:01:19.545 | 15:00:43Z | `ffe83a2b850a62be12a38c038ee62b4568411367141c8b425163501867df975d` |

The round-1 request ids are also listed in the audit JSON. They are taken from the host transcripts and were not confirmed with the provider.

### Round 2: approved, recorded (the decisions this change publishes)

| Unit | Round-2 agent | Transcript sha256 | Window (UTC) | reviewedAt | Recorded report sha256 |
| --- | --- | --- | --- | --- | --- |
| tu_vi:09 | `aae6abafe26fb4d4b` | `627bacdd942a7e2b32d6ae33206dfd3cc9d147ab04a450a061403da2d045f86a` | 15:02:52.429–15:04:41.512 | 15:04:01Z | `fa74b916c4e6720341bb80f9eba25b4bbb517e9546a3adacbe2c94e45ae7487d` |
| tu_vi:19b | `ab82ed178685adfe6` | `448842076d155cd16ef8c03359eb0cd6b01e714d46f845b8757017c4f6af1ec2` | 15:02:52.436–15:04:45.952 | 15:04:07Z | `10b79c98c1af70c85c767b186c0a6a77323065030a26acce84334e27abf4be5c` |
| thien_phu:05 | `a1a16d666cecb6954` | `bf9e84397d6e7f28e504a2eab536756e3e526d48b80d17222d89bc9b84e87005` | 15:02:52.444–15:05:35.072 | 15:04:42Z | `18a23a25074a236ba67ac954bad7fd461b4ea2a76852eb366e759b8e19c92110` |
| thien_phu:06a | `a1499610dbd266257` | `c1a087f1fcf64504bec02ff835d0f010a951fa55f18ddb34e5546b0948a23839` | 15:02:52.453–15:05:17.593 | 15:04:30Z | `2464aa5b6f5055c21cb84a29f7f681beb2d0e0fa43da7ea5d8ba043efcae99be` |
| thien_phu:06b | `a742a58e568616303` | `7385bc4794e2ed330eebbaa48aa61f23a057220c03bc509b3bdffd3006de6890` | 15:02:52.464–15:05:18.271 | 15:04:32Z | `5da74abf97661c5e22e92ab56ef58b19ae2eeca9daf0966ec3b18c8f1ac86681` |

All rows are on 2026-11-02. Every round-2 report was decided `approved`, with all seven dimensions PASS and only LOW/INFO findings. Each recorded report's sha256 equals the sha256 of its transcript's Write content.

Finding counts per unit, as round 1 → round 2. Neither round has a HIGH or MEDIUM finding:
- tu_vi:09: LOW 2, INFO 7 → LOW 2, INFO 7.
- 19b: LOW 2, INFO 5 → LOW 3, INFO 8.
- 05: LOW 4, INFO 7 → LOW 5, INFO 7.
- 06a: INFO 6 → LOW 3, INFO 6.
- 06b: LOW 2, INFO 5 → LOW 3, INFO 8.

The two rounds therefore agree on every verdict and on every blocking assessment.

## Provenance (host-recorded claims, not confirmed with the provider)

All ten reviewers ran under parent session `7fdb6650-b369-44a2-b154-7f054e713775`. A subagent has no separate session id, so the agent id is the reviewer identity. Each transcript is `~/.claude/projects/D--Project-b3-tuvi/7fdb6650-b369-44a2-b154-7f054e713775/subagents/agent-<id>.jsonl`; its `.meta.json` and `.prefix.json` sha256 are in the audit JSON. Every assistant turn in all ten transcripts records model `claude-opus-5-5`, and each meta records `model: opus`. A reviewer session cannot see request ids, as each report's `provenanceEvidence` says. The ids below are **from the host transcripts, not confirmed with the provider**. The Owner should check them before merging.

- **tu_vi:09**: `aae6abafe26fb4d4b`. Requests: `req_011CgeJcoywiDvcZ6ptGZQDc`, `req_011CgeJfncQyBr4EFFw77qEj`, `req_011CgeJhtMkfV8mL3YDhhEtF`, `req_011CgeJjzFmGqroJ162bNynB`.
- **tu_vi:19b**: `ab82ed178685adfe6`. Requests: `req_011CgeJcoyw9qgVeEHFTS9xu`, `req_011CgeJfnbBERxE4TXu13zP4`, `req_011CgeJiHnAKSYj9RymRE7z3`, `req_011CgeJkLoHS64s7bCNVJm9T`.
- **thien_phu:05**: `a1a16d666cecb6954`. Requests: `req_011CgeJcp97p7CnZnZNQZq6J`, `req_011CgeJfnp5Ja8GaRV5A6utB`, `req_011CgeJhuwVqXYP7qtT8nQ3L`, `req_011CgeJkvkx68ik6x4jxvsK7`, `req_011CgeJodiMSG2YWYQKxCK7D`.
- **thien_phu:06a**: `a1499610dbd266257`. Requests: `req_011CgeJcp7sNpw23iN8eifnv`, `req_011CgeJfnYSsPnpvkVVpsFoU`, `req_011CgeJhuw1PfCLef9AHf6Ez`, `req_011CgeJk3ErRkDHtgaYHjnmg`, `req_011CgeJnJEZ21ze5g5CBEj4R`.
- **thien_phu:06b**: `a742a58e568616303`. Requests: `req_011CgeJcpD5oMmfUoqNfo49g`, `req_011CgeJfnfQ9TguCFj47JcAX`, `req_011CgeJhv4SgHq1JaWGCJjgH`, `req_011CgeJkBNFpKvjQ8of95JdC`, `req_011CgeJnYaFt3HWQrCRXsB2f`.

These round-2 facts agree with the earlier owner-supplied audit [transcript-verification.json](release-preparation/menh-wave2f-verification/transcript-verification.json).

**Independence.** Each reviewer is a fresh subagent of the session that authored the text. Whether that counts as the "separate review session" of RELEASE_GOVERNANCE_V2 §3 is for the Owner to accept at merge, as for #345, #348, #351 and #353.

## Domain re-review after the DSP-58 guard fix (not an editorial approval)

On 2026-11-05 a fresh Opus subagent re-reviewed `thien_phu:05` and `thien_phu:06a` against the source only. It had read-only access to `derived-juan2.txt` (J2:225–259), `units.src.mjs`, `wave2f-units.json`, the wave 2f README and the Thiên Phủ editorial candidates.
- Agent: `a276e806644cd72b8`.
- Transcript sha256: `2bb32d0d747745f73a3bc5047ff52c89227cf3cc75e92da910e242ec63bbf787`.
- Window: 11:10:42.502Z–11:14:46.635Z.
- Model: `claude-opus-5-5`.
- Request ids (from the host transcript, not confirmed with the provider): 11 ids, listed in the audit JSON.

**Verdict: both JUSTIFIED, no HIGH or MEDIUM finding.**
- Clauses are literal J2:237 substrings, with polarity, seats and stems preserved.
- Male 空劫 is covered by CSI-v1-thien_phu-menh-13.
- Female 空劫 is CONTESTED through the packet's literal J2:246 guard, without adopting DSP-58.
- The DSP-58 widening of 火鈴羊陀 is covered by the J2:237 tptc-zone exclusion peer.

Its LOW and INFO notes are retained here:
- README §R2 omits the widening clause that `units.src.mjs` carries.
- 空 is read as Địa Không only.
- A zone wider than tptc is not guarded.
- `conditionVi` cites engine-enumeration evidence ("only female charts in practice") in reader-facing text.
- Guard relations have `type: null`.

None changes a served result. The packets are frozen, so any wording change is a later revision.

## Serving (real charts, live HTTP → React)

The cases are in `backend/test/v3WaveRelease.integration.test.mjs` (`TV_CASES`, `TP_CASES`, live HTTP against the canonical runtime) and `frontend/src/components/ChartReadings.http.integration.test.jsx` (real `/api/charts/generate`, then `/v3/chart`, rendered in `TuViWorkspace`).

| Birth input (gender 1 male, -1 female) | Selection | Result |
| --- | --- | --- |
| 2013-02-05 h2 female | Tử Vi | released `09` |
| 1973-03-03 h22 male; 1998-12-14 h4 male | Tử Vi | released `19b` |
| 1994-01-16 h2 female (Quý) | Tử Vi | not_evaluable (`09` CONTESTED) |
| 2002-08-03 h14 male | Tử Vi | not_evaluable (`09` CONTESTED) |
| 1990-05-16 h4 female; 2000-03-24 h6 female | Tử Vi | no_applicable |
| 1999-12-23 h4 female | Thiên Phủ | released `05` |
| 1986-10-17 h18 male; 2007-01-10 h6 female | Thiên Phủ | released `06a` |
| 1980-09-03 h18, 1994-08-21 h10, 1964-04-06 h12 male | Thiên Phủ | released `06b` |
| 1979-09-22 h22 female (空劫) | Thiên Phủ | not_evaluable (`05` CONTESTED, DSP-58 guard) |
| 1999-11-09 h2 male (空劫) | Thiên Phủ | not_evaluable (`05` CONTESTED, male verse) |
| 2011-07-22 h20 female (空劫) | Thiên Phủ | not_evaluable (`06a` CONTESTED, DSP-58 guard) |
| 1995-12-04 h4 male (空劫) | Thiên Phủ | not_evaluable (`06a` CONTESTED, male verse) |
| 1985-01-15 h18 male (Thìn); 2020-09-11 h2 male (Mùi) | Thiên Phủ | not_evaluable (`06b` CONTESTED) |
| 2014-07-21 h5 female; 2024-12-15 h18 female | Thiên Phủ | not_evaluable (`06b` CONTESTED) |
| 2001-12-10 h10, 1960-01-02 h0, 1989-06-07 h0 female | Thiên Phủ | no_applicable |
| 1967-07-07 h18 male | both | not_evaluable (uncertain calendar) |

Every response passes the privacy check: no `P2M3:`/`M3:`/`v3u-` id, digest, reviewer, model, path or birth field.

In summary, CONTESTED charts are never served:
- tu_vi:09 on a male or Quý chart;
- 06b at Thìn or Mùi, or on a female chart;
- 05 and 06a with 空劫 on a female chart (DSP-58 guard) or on a male chart (male verse).

The uncertain calendar case 1967-07-07 h18 is `not_evaluable` and never reaches the executor. Responses carry no `P2M3:`/`M3:` id, digest, reviewer, model or path.

## Verification (local, 2026-11-05; not hosted CI)

All commands were run from the repository root on this branch, based on `main` `6cbc5404`. Main has not moved since.

| Check | Result |
| --- | --- |
| `node backend/scripts/buildV3Release.mjs --check` | exit 0: 28 released, 2 withheld (`AI_NO_DECISION`) |
| `node scripts/release/check-star-ledger.mjs` | PASS, base `6cbc5404` |
| Tử Vi and Thiên Phủ editorial validators, plus their tests | OK; tests 2/2 + 2/2 |
| Ledger v10: `build-ledger.mjs --check`, `validate-ledger.mjs`, `node --test validate-ledger.test.mjs` | exit 0; OK; 10/10 |
| `RESEARCH_CI_BASE=6cbc5404cce16790d04871e99fcc88aff20505f3 node scripts/research/validate-research.mjs` | 0 problems, 2 packet checks, base-anchored |
| `node scripts/research/freeze-research.mjs --check` | 0 would-add, 0 changed, 0 blob mismatches. Ledger v10 adds 8 entries; no existing entry changed |
| `node --test backend/test/v3WaveRelease.integration.test.mjs` | 14/14 |
| Every registered backend file (canonical `runTests.mjs` registry, 4 workers, serial files last, continuing past failures) | 289/304 PASS |
| `npx vitest run` (frontend) | 73 files, 1243 tests PASS, including `ChartReadings.http.integration` 47/47 |
| `npm run lint` / `npm run build` (frontend) | exit 0; the built JS holds no unit id, digest, session or agent id (`P2M3:` and `ai-reviews` occur only inside the privacy-filter regex) |
| `node scripts/check-doc-links.mjs`; `git diff --check` | PASS |
| Docker, browser E2E, hosted CI | NOT_RUN. HTTP and component coverage is used because no browser-only risk was identified. No image or deployment claim is made |

**The 15 backend failures are not caused by this change.** Each fails on an untouched `main` `6cbc5404` checkout with the same failing subtest and the same assertion output, after the same LF normalisation and `npm ci`:
- `knowledgeProjectionTrust`, `knowledgeProjectionV2`, `knowledgeProjectionV2Supporting`, `conditionalFoundation.integration`, `knowledgeProjectOperations.integration` and `fixtureClasses`: fixture `git commit` calls hit this machine's global commit signing (key passphrase).
- `p2TravelCohortPreparation`: a POSIX file mode, 0600, is asserted on Windows.
- `supportingPairProposal`: symlink and hardlink handling on Windows.
- `m2VuKhucFixtures`, `productChartReadings` (synthetic approval of all records), `unifiedEvidence` and `unifiedEvidenceV2` (Rule E literals), `unifiedEvidenceV2Regression` (Wave2f checkpoint), `v3PublicGateway` (image allowlist misses `DR-B19D19-LAYER.final-disposition.md`) and `backendHardening` (static import guard): these fail identically on `main`.

A Windows checkout with `core.autocrlf=true` writes CRLF working copies. Full-file-byte source pins then fail until the working copies are rewritten as LF. This produces no Git diff.

## Research packets

- New [ledger v10](../knowledge/research/v3-p2-cell-coverage-ledger-v10/README.md): the same builder as v9, with blob-bound pins against this release artifact. v8 (unmerged WIP snapshot) and v9 (withheld state) are unchanged.
- `freeze-research.mjs` added manifest entries only, for ledger v10. No existing pin changed.

## Not changed here (follow-up)

`docs/planning/CURRENT_STATUS.md` and `docs/planning/MASTER_ROADMAP.md` still state the pre-release position (23 released records, Mệnh 6/14 stars, 12/168 cells). This change leaves them alone by instruction, so a separate status refresh after merge should update them.
