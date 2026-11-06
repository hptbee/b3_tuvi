# Tài Bạch batch 3 (Phá Quân entry and its Tử Vi pair): release record

**Status.** This record covers branch `claude/tai-bach-b2-pha-quan`, which is **stacked on `claude/tai-bach-b1-solo` (PR #413)**. **Merging this pull request publishes** the three units below (OD-REL-02). It must merge after #413.

The record adopts no owner or domain decision. It does not claim that any source is authenticated or that rights are cleared.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:pha_quan:tai_bach:1` | `v3u-UDI6cGhhX3F1YW46dGFpX2JhY2g6MQ` | J2:651 破軍在子午宮，多有金銀寶貝蓄積 | favourable | **RELEASED** (approved) | `a07d6f06759beb8a4560357ad19600de8023313e113c2d729a002ed85a3caa4a` |
| `P2:pha_quan:tai_bach:2` | `v3u-UDI6cGhhX3F1YW46dGFpX2JhY2g6Mg` | J2:652 紫微同先去後生 | mixed | **RELEASED** (approved) | `08926d179c6ad6534651b9e0c51e3ec46a4c76d421e359216ab8139bc6c5468b` |
| `P2:tu_vi:tai_bach:3` | `v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mw` | J2:634 破軍同先難後易 | mixed | **RELEASED** (approved) | `3fa0ab03c35b11106b49d5406dc0f1fbab84c82f00da74a436882f07f68cd706` |

After both #413 and this PR merge, the V3 artifact has 50 candidates, of which **42 are RELEASED**. Coverage ledger v15 shows 24/168 cells RELEASED. Every earlier RELEASED digest and review is unchanged.

## Encoding (packet `docs/knowledge/research/v3-p2-tai-bach-units-3`)

I re-read the attachments against J2:651-652 and J2:634. The packet README records the details. No unit was dropped.

- **Phá Quân opening (J2:651).** The clause states its branches (Tý/Ngọ). At those branches Phá Quân never shares the palace with another main star. The entry's end tail 加空劫極貧 attaches to the whole entry (EX-1).
- **Phá Quân + Tử Vi (J2:652).** The same tail applies, through EX-1.
- **Tử Vi + Phá Quân (J2:634).** The co-host Phá Quân tail runs against 後易, so CO-1 applies it. The Tử Vi mid-line qualifier 加羊陀火鈴空劫不旺 qualifies only the Tử Vi opening.
- **Supporting-star arms.** All CO-1 arms of J2:653-660 are kept, with their malefic halves, because the tail names only 空劫. The editorial text in the exclusion notice keeps the tail's full strength: “gia Không Kiếp cực bần” is rendered as “cực nghèo”.

## Review history (genuine decisions, recorded unchanged)

There was one review round per unit. No round was rejected, malformed or re-run. Each reviewer read both `bundle.json` and `policy.md` in full.

| Record | Decision | Findings | Reviewer agent | Transcript sha256 | Window (UTC, 2026-11-06) | Request ids (unconfirmed with provider) |
| --- | --- | --- | --- | --- | --- | --- |
| Phá Quân :1 | approved | 2 LOW, 8 INFO | `aef25e1fa4951a364` | `263c2b9e5a3e86a80ec726b6f6a730129bd20c8f6aaa8736a6a588241c3bcb8f` | 17:18:39.664Z–17:21:11.523Z | `req_011Cgn4D7SeNSc5EpNztWAAh` … `req_011Cgn4PsfV4jEyAXH6nRSih` (7) |
| Phá Quân :2 | approved | 5 INFO | `a05f843d739eb424c` | `bc1efb677ea6c310557be11e2b7c76392f5a98576555ad0a5afe8a42daba6cd0` | 17:18:39.673Z–17:20:27.984Z | `req_011Cgn4D6dHcv1BNPSdWoeJ2` … `req_011Cgn4Lhg81TfAbSFs8T9BY` (5) |
| Tử Vi :3 | approved | 1 LOW, 10 INFO | `a5c0c56e12d0c6cba` | `0a171fa7d362e1b4ee54892a660fcce3dd6f8d999e48bacd19451f5cec5060e3` | 17:18:39.681Z–17:20:38.257Z | `req_011Cgn4D7RQmbD87ouXcdiqL` … `req_011Cgn4MS43xL8TsMBBPUwGN` (6) |

**Transcripts.** They are at `C:\Users\NCPC\.claude\projects\D--Project-b3-tuvi\7fdb6650-b369-44a2-b154-7f054e713775\subagents\agent-<id>.jsonl`.

**Reviewer setup.** Each reviewer ran in a fresh Claude Code subagent under profile `claude-opus-editorial`, model `claude-opus-5-5`. Each read only its own scratchpad directory, which held `bundle.json` and `policy.md`.

**What the transcripts show.** The only actions are Reads inside that directory, one `date -u` call and one Write of `report.json`. No reviewer saw an author verdict.

**Decision for the owner.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether such a subagent counts as a separate session under RELEASE_GOVERNANCE_V2 §3.

**Open LOW findings.** These were not revised.

- **Văn Xương arm (J2:653).** The arm is broader than the source: the source pairs 陷地 with malefics, and the arm fires on 陷地 alone. The error fails closed.
- **Phá Quân :1 exclusion notice.** The notice does not mention the alternative in which the tail attaches only at pair level.

## Code review

An independent Opus code-review subagent (`aa5f08aa587ae1051`) found no HIGH findings.

| Severity | Finding | Outcome |
| --- | --- | --- |
| MEDIUM | The per-unit solo switch would let a regression change a unit's path silently. | **Fixed.** Each cohort now names its solo units explicitly in `soloIds`, and a mismatch with the unit's co-host presence fails with `EDITORIAL_OR_ANCHOR`. |
| LOW | `branchClause` did not validate `branchIds`. | **Fixed.** `branchIds` must be a non-empty set of distinct integers from 1 to 12. |
| LOW | A bright 羊陀火鈴 star would read APPLIES if brightness became computable. | **Disclosed.** This matches the source, which names only the 陷 seats. It depends on SCH.BRIGHTNESS staying non-computable, so any later brightness adoption must revisit it. |
| LOW | Negative tests for mixed cohorts were missing. | **Added.** A pair unit with solo anchors, and the solo unit with pair anchors, are both refused. |

## Real-chart behaviour (committed runtime, real engine casts; not expert goldens)

`witness-inputs.json` holds 21 casts covering these roles: positive, Không/Kiếp present (EXCLUDED), opposite-only Không/Kiếp (APPLIES_UNDER_CONVENTION, not served), supporting-star arm (UNRESOLVED), wrong host, wrong co-host, wrong branch, solo host for the pair units, and VCD.

The test searches separately for a 羊陀火鈴 grade-arm chart. On it, Phá Quân at Tý/Ngọ with exactly one of Kình Dương, Đà La, Hỏa Tinh or Linh Tinh evaluates UNRESOLVED.

**Where the assertions live.**

- Backend HTTP and privacy: `scripts/release/prepare-tai-bach-batch3.test.mjs`.
- React: `frontend/src/components/ChartReadings.http.integration.test.jsx`. On the Tử Phá chart, the Tử Vi selection carries the "undetermined" note, because of the solo opening's SCOPE-1 ADD alternative.

## Merge order

Merge order is #413 first, then this PR. B3 (Cự Môn pairs) is stacked on this branch.

Whichever change merges later must regenerate the shared release files with their builders rather than hand-merge them:

- `buildV3Release --sync-ledger`, then `--write`;
- `registerTaiBach --write`;
- `freeze-research`;
- the next coverage-ledger version.
