# Mệnh D-8a cohort 1: Tham Lang 05a, Thiên Lương 02 / 07a, Thất Sát 19

**Status:** release record for branch `claude/menh-d8a-units` (base `main` `b2fe16ff`, the merge of the D-8a adoption, #391). **Merging the pull request publishes** the four records below automatically (OD-REL-02).

They are the first public Mệnh readings for Tham Lang, Thiên Lương and Thất Sát. Each is served only under the owner-adopted decision D-8a (`MDC-D8A/1#D8A-SOLO`), through the new gateway rule. This record adopts nothing further, and it claims neither source authentication nor rights clearance.

| Unit | Clause | Polarity | Released digest |
| --- | --- | --- | --- |
| `M3:menh:tham_lang:05a` | J2:272 女命平常 | neutral | `8f16ae437727f79ad2342ce5db8937bfb391181b495ee3c8636a35d74999a030` |
| `M3:menh:thien_luong:02` | J2:332 厚重清秀，聰明耿直，心無私曲好濟施，有壽 | favourable | `811549910f93542c873f7069871ff1f92aee97803851a08fe79879d1a6c6f3dd` |
| `M3:menh:thien_luong:07a` | J2:333 女命有男子之誌 | neutral | `d56d8984011bb24f8cf729c273d9230f3dc36363451c0ec7b80d403be95505d0` |
| `M3:menh:that_sat:19` | J2:361 女命愁逢七殺星… | mixed | `cc85b0998da8b498b01246377c51e2530836478a7da28531ef550eb53dd7453e` |

## What publishes them

**Adoption.** The Owner's written decision `ADOPT M3-DFR-D8A/1 at 7957930652239e5a18b902e44f3afea771c46c8d: S1, S2.` is recorded in `docs/planning/adoption/M3-D8A.adoption.json`, pinned (`b00cd033…`) and merged in #391. Loaded from the accepted merge `b2fe16ff`, it yields exactly `MDC-D8A/1#D8A-SOLO`.

**Measured effect.** The real owner capability (not the simulation) newly verifies 12 Mệnh units, from 17 to 29. Each lift is UNRESOLVED → APPLIES_UNDER_CONVENTION, and none becomes plain APPLIES. These four are the new-star units among the 12. The other eight belong to stars already released at Mệnh and are not part of this change.

**Gateway rule.** On 2026-11-05 (UTC) the Owner chose to present such readings as plain APPLIES, with the dependency disclosed in the reviewed prose. The rule is in [INTERPRETATION_F_PUBLIC_GATEWAY](../../INTERPRETATION_F_PUBLIC_GATEWAY.md), section "Served under an owner-adopted decision". A declared record (cohort schema /2, `servedUnder`) is served only when all of these hold:

- the decision is active from the pinned accepted base;
- the cross-wave evaluation under the owner capability is lifted by exactly the declared decisions;
- the evaluation has no flags, no reasons and no decisive convention.

If anything fails, the record is withheld from that chart. Undeclared records never use the capability.

## Review history (six genuine decisions, all recorded)

| Record | Reviewed digest | Decision | Report sha256 (LF) |
| --- | --- | --- | --- |
| Tham Lang 05a | `8f16ae43…` | approved | `7d621a7b56cf620c42f9430b0cb053a15da020fe9e0ca6e715e666d72cf8b6d9` |
| Thiên Lương 02, round 1 | `7e77cf59…` | rejected | `45d69aed9d8dffbf55a859f72dd68b20f83abcacd061491d9f9934200d429d5a` |
| Thiên Lương 02, round 2 | `81154991…` | approved | `0c258886721e7061361b1f620aef6f884b940e03f549657e749a468d46cfe114` |
| Thiên Lương 07a | `d56d8984…` | approved | `2766d13e9737a1e1b070e5619c180e9d7e81ca22458a064c0c33b7fd22cbc744` |
| Thất Sát 19 | `cc85b099…` | approved | `319572f3e7e39744a1656c81fb74f0d1296b9a88323eb15a5c9cb7ceb9df0b2d` |

**Thiên Lương 02, round 1, rejected on `polarity_preservation` (MEDIUM).** The relation notice omitted two passages:

- the end of J2:332: 逢天機耗殺清閑，僧道受製誥；六壬生人，亥卯未宮安命者，富貴雙全;
- the female-chart line J2:333, with its adverse 陷地加殺傷夫克子又淫賤.

`REVISIONS-7.json` revised only the cited Vietnamese fields on the rejection path. The revision preserves `servedUnder` (`v3Revisions.js`). A fresh reviewer approved the new digest.

**LOW findings** across the reviews are wording only and were not acted on. They include:

- "đứng một mình" against "chính tinh duy nhất";
- "cách đọc thống nhất của trang";
- minor gloss choices;
- the paraphrase of unreleased neighbouring clauses.

## Independence and provenance (host-recorded claims, not confirmed with the provider)

**Setup.** Each review was a fresh Claude Code subagent (host-recorded model `claude-opus-5-5`, profile `claude-opus-editorial`), spawned from parent session `64dff3d2-68d7-4308-8ab7-8d27cf69ab6e`.

**Inputs.** Each reviewer read only its own scratchpad review directory. It held the bundle from `prepare-ai-review.mjs --library v3`, every cited file from Git blobs (LF), the full J2 transcription, the gateway contract and a hash manifest. Each reviewer verified the hashes itself.

**Round 2.** The Thiên Lương 02 round-2 reviewer had no access to round 1. The text and the revision were authored by the parent session, which reviewed nothing.

**Deviations, disclosed.** Two reviewers stepped outside their review directory:

- **Thiên Lương 07a** ran one `ls` of the scratchpad root. That shows file and folder names only; it read none of them.
- **Tham Lang 05a** wrote a helper script at `scratchpad/reviewtool/write_report.py`.

No reviewer read another review directory, the repository, Git or the web. The only other reads were each session's own tool-output overflow file.

| Review | Transcript | Window (UTC, 2026-11-05) | Request ids |
| --- | --- | --- | --- |
| Tham Lang 05a | `subagents/agent-a121b6e2ef59c66dc.jsonl` | 17:31:29.059Z–17:36:25.080Z | `req_011CgkBNsMuNLHkwdQCRAzay`, `req_011CgkBPYdJznVL45ojQedTj`, `req_011CgkBQ4A5622X1hHWhHC3o`, `req_011CgkBS83HqjsQKbV7G1AcJ`, `req_011CgkBSgjoUEZcp4REVaJBP`, `req_011CgkBTVHVZin11aVCAoWkL`, `req_011CgkBUBAc84bCYtAQ5iksv`, `req_011CgkBUi1WHiKpipnZNg7Ak`, `req_011CgkBVApnsokiyxZMLDaWm`, `req_011CgkBXJj7untcCY3iwDUN2`, `req_011CgkBZG99H6DFxenSmyxAV`, `req_011CgkBbpjzuqWFvbssoKULr`, `req_011CgkBfYxbqVhGbtgrhH7dZ`, `req_011CgkBg99QfkqM87BXrApFG`, `req_011CgkBjMmFY56mEW7pvtDXj` |
| Thiên Lương 02 round 1 | `subagents/agent-aecb1c0a42d250a4d.jsonl` | 17:31:29.067Z–17:36:28.618Z | `req_011CgkBNsnhT5H4kzT5HkaFq`, `req_011CgkBPWTL3FJzfbT6SR7DV`, `req_011CgkBPw9PcQaH65Pjyzant`, `req_011CgkBS2yCA3e4Gy2eDkeGy`, `req_011CgkBSTbmk974RL2736kHa`, `req_011CgkBTCHZMf9mypKB5xx1U`, `req_011CgkBTuntM8AUhFTa5EixC`, `req_011CgkBUTqhtmm9WA7TycZQw`, `req_011CgkBV3NaPXnTk6vBbepJd`, `req_011CgkBbVGV1JLfpBKWcQ6Z7`, `req_011CgkBfYX45yKdaQTMMw8TP`, `req_011CgkBj5aAob9UyNCMVXEEm`, `req_011CgkBjjaRLEwr6t4HLHUiG` |
| Thiên Lương 02 round 2 | `subagents/agent-ab612cb05c6bb4ac5.jsonl` | 17:38:13.816Z–17:41:21.312Z | `req_011CgkBthWQmmbr3c11MTAwn`, `req_011CgkBuLDmF5L4hAUebxsqa`, `req_011CgkBuppy4XsT9TzCtnrm8`, `req_011CgkBwRGBQyTjjkV5aoB7t`, `req_011CgkBx4kvtcgbpC6wZ4bg4`, `req_011CgkBxpxVK6YHEctFLCEDb`, `req_011CgkBybTAHf9nZqMdbapep`, `req_011CgkBz7g6VDrY46wizsViD`, `req_011CgkC3PCLGkSsNsFFjpeTP`, `req_011CgkC6d94jG7mVxZkyyyVS`, `req_011CgkC7YPLxteGo9xyyDk8d` |
| Thiên Lương 07a | `subagents/agent-a96cf2382ea2e632f.jsonl` | 17:31:29.075Z–17:35:55.063Z | `req_011CgkBNseH1VEcFTmQHcEWC`, `req_011CgkBPUWWPiQhvV9qR5zZX`, `req_011CgkBPvooJVePgzoU7gtRt`, `req_011CgkBS37rimPfnwUbCoPZd`, `req_011CgkBSg29BUytN3uqhZsUc`, `req_011CgkBTNK45rRc5iKCwYzJm`, `req_011CgkBUAjp8A7Maujb8wN2z`, `req_011CgkBUjjS3787E1hbNEKDD`, `req_011CgkBVK1BXAs8AHvYxCTp3`, `req_011CgkBYSuGHQcxhwgSzkDAE`, `req_011CgkBbKxdysYBfffdKEEoc`, `req_011CgkBc3debySUGCuc32uzg`, `req_011CgkBeTFWh8vhvMmJfsi4W`, `req_011CgkBgpZyFJ2yFkBdRq5PL`, `req_011CgkBhTYxn1Mue1bG79DRT` |
| Thất Sát 19 | `subagents/agent-a058bc8779b37b946.jsonl` | 17:31:29.084Z–17:34:34.237Z | `req_011CgkBNssAcLcNeMmf6pufH`, `req_011CgkBPcmbD5MY2Eb6zLRpA`, `req_011CgkBQ6HoVJ8dpErtKjDSG`, `req_011CgkBS7rs6KqwxRBgd3FNh`, `req_011CgkBSqEGnnvqUGGHW2ij3`, `req_011CgkBTcPdT3HxKm1wusZrn`, `req_011CgkBUQR5WXVjHE8bK6qud`, `req_011CgkBWfk8GnAoTQ4tSEsK2`, `req_011CgkBXFnkh6MzkhekFUniQ`, `req_011CgkBaoQ7MtWuviioVj4HN`, `req_011CgkBbPRFZmKx1hE2TbLHw` |

## Real-chart behaviour (committed runtime, real owner capability, real engine casts)

These are engine-cast regression observations, not expert natal goldens.

| Unit | Chart (civil date, hour, sex) | Public result |
| --- | --- | --- |
| Tham Lang 05a | 2011-09-18 22h, female; Tham Lang the only main star in Mệnh | `released` (exact content) |
| Tham Lang 05a | 1975-12-21 08h, male | `no_applicable` |
| Tham Lang 05a | 1963-05-09 16h and 2020-07-14 10h, female; co-hosted | `not_evaluable` |
| Thiên Lương 02 + 07a | 2020-09-18 08h, female; solo | `released`, both readings |
| Thiên Lương 02 | 2017-09-21 04h, male; solo | `released`, 02 only |
| Thiên Lương | 1981-10-12 14h, female; co-hosted | `not_evaluable` |
| Thất Sát 19 | 1978-12-28 16h, female; solo | `released` (exact content) |
| Thất Sát 19 | 1982-09-18 09h, male; and two host-absent charts | `no_applicable` |
| Thất Sát 19 | 1988-12-20 18h, female; co-hosted | `not_evaluable` |

**Where these are asserted.**

- Real HTTP to React: `frontend/src/components/ChartReadings.http.integration.test.jsx`, 56/56.
- Runtime and gateway clauses: `backend/test/v3DomainServed.integration.test.mjs`. It also checks that without the owner capability, or with a simulated one, no declared record is served.
- No response contains private input, internal ids, decision keys or conventions.
