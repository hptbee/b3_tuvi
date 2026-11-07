# Tài Bạch batch 4 (Cự Môn pairs): release record

**Status.** This is the release record for branch `claude/tai-bach-b3-cu-mon-pairs`, which is **stacked on `claude/tai-bach-b1-solo` (PR #413)**. **Merging this PR publishes** the four units below (OD-REL-02). It must merge after #413.

**About B2.** The Phá Quân batch (PR #416) was withdrawn before merge. Its entry carries the grade-keyed adverse clause 陷宮破不祖聚 (J2:651). Under the retained R-GRADE convention, that clause leaves all three units UNRESOLVED on every chart while D-1 remains open. This batch was therefore rebuilt directly on #413. It keeps its cohort id `tai-bach-batch4-cohort` and packet `v3-p2-tai-bach-units-4`.

This record adopts no owner or domain decision. It claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_co:tai_bach:2` | `v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6Mg` | J2:636 巨門同鬧中求取 | mixed | **RELEASED** | `bd339bc44dcfc85506776b2b797cb5bf9afa38fb66d9d9ebcc259a31219229ab` |
| `P2:cu_mon:tai_bach:2` | `v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjI` | J2:647 天機同財氣生身，所作不一 | mixed | **RELEASED** | `87e1e5eb10e2d83192b5b64a6ef950149ffe0a901deb4a1d919c315e784847ec` |
| `P2:thien_dong:tai_bach:2` | `v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDoy` | J2:640 巨門同財氣進退 | mixed | **RELEASED** | `a698f0b3eabf82e376e205785a62e11b8bf19203ce91354024a8ba893ed1a69a` |
| `P2:cu_mon:tai_bach:3` | `v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjM` | J2:647 天同同白手成家 | favourable | **RELEASED** | `05ad1db22bbb5f7e9ee8799ec67d0b148aa2f20fe93391f2bd64438c91ff2c60` |

After #413 and this PR merge, the V3 artifact has 51 candidates, of which **43 are RELEASED**.

Coverage ledger v15 (built from v14) shows 23/168 cells RELEASED, no new cell compared with v14: the Thiên Cơ, Cự Môn and Thiên Đồng × Tài Bạch cells were already RELEASED by batch 2.

Every earlier RELEASED digest and review is unchanged.

## Encoding (packet `docs/knowledge/research/v3-p2-tai-bach-units-4`)

Each pair is read from both entries. Each unit is excluded by the six malefics in Tài Bạch, through two routes:

- its own end-of-entry tail (EX-1);
- the co-host entry's tail (CO-1). The co-host tail lists the same six stars, so EX-1 PAIR_LEVEL can never be decisive here. It is disclosed as not computable.

For Thiên Đồng :2, the own tail 加四殺空劫或九流人生財成家 carries its own verdict, which is not encoded. The unit is therefore withheld wherever that tail fires.

Further rules:

- **CO-1 supporting-star arms (J2:653-656).** These are kept as UNRESOLVED arms.
- **The clause after 天同同白手成家.** The text continues 九流人吉, a note about the person's walk of life. It is not encoded; it is disclosed in `detailVi`.
- **Adverse limb.** The adverse limb 所作不一 of Cự Môn :2 is kept in the served paragraph.

No unit was dropped. Every quote, attachment and tail was re-read against J2:636, 640 and 646-647.

## Review history (genuine decisions, recorded unchanged; one round each, none rejected, malformed or re-run)

| Record | Decision | Findings | Reviewer agent | Transcript sha256 | Window (UTC, 2026-11-06) | Request ids (unconfirmed with provider) |
| --- | --- | --- | --- | --- | --- | --- |
| Thiên Cơ :2 | approved | 2 LOW, 7 INFO | `aa65a9c93d495908b` | `9a6fe84ac8d57ee4e4c6a4c1cc68438ed7e0416482c6467ad404fa05f3a62e5b` | 17:45:53.169Z–17:47:14.269Z | `req_011Cgn6HWvNnuE46ibuEvoqi` … `req_011Cgn6P7NhALDcrJNEHbiPt` (5) |
| Cự Môn :2 | approved | 2 LOW, 4 INFO | `a5bb1a06353a68d69` | `97dba71e2cdc0675de1aa656a3bd3b37b6b1125291f5e3135726b888bdee2f8d` | 17:45:53.176Z–17:47:13.624Z | `req_011Cgn6HXGws9mZr8M3VKYHU` … `req_011Cgn6P542xnJUosvcLPiUn` (5) |
| Thiên Đồng :2 | approved | 1 LOW, 5 INFO | `a5c8bc5b456e06be1` | `c151ba9179a6ef31ab4e5f9ae2d0dc4b97e309348350d9ea1a4890756ef36a3a` | 17:45:53.183Z–17:47:29.702Z | `req_011Cgn6HXW6YjPjkDBndkLL5` … `req_011Cgn6QEiV575ZAyf7D8nN9` (5) |
| Cự Môn :3 | approved | 1 LOW, 7 INFO | `aa62c23be09192830` | `2583dcc49848bb1be9bf686aa9451533544d20eb8b3bf1b6b25d663be7a1e190` | 17:45:53.189Z–17:47:21.731Z | `req_011Cgn6HXGwqj9nRqdDiJG8X` … `req_011Cgn6PdZ9XNbxTwnGuHduZ` (5) |

**Transcripts.** The full transcripts are at `C:\Users\NCPC\.claude\projects\D--Project-b3-tuvi\7fdb6650-b369-44a2-b154-7f054e713775\subagents\agent-<id>.jsonl`.

**Reviewer setup.** Each review ran in a fresh Claude Code subagent with profile `claude-opus-editorial` and model `claude-opus-5-5`. Each reviewer read only `bundle.json` and `policy.md`, in full, in its own scratchpad directory. The transcripts show only those Reads, one `date -u` and one Write of `report.json`.

**Independence: decision for the owner.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether it counts as a separate session under RELEASE_GOVERNANCE_V2 §3.

**Open LOW findings.** None of these was revised.

- "nhiều tranh đua" is an interpretive gloss of 鬧中.
- "hay đổi thay" slightly stretches 所作不一.
- "không ổn định" is an editorial reading of 進退.
- In `exclusionVi`, the numbering covers only two of three cases.
- The Văn Xương arm is broader than the source, which fails closed.

## Code review

An independent Opus code-review subagent (`aa92f34058833e8ba`) reviewed the same packet and wiring on the withdrawn B2 base. It found no HIGH or MEDIUM issues.

- **Stale cohort comment (LOW):** fixed.
- **Validator lacks a `solo_host` role (LOW):** covered by the release test, which checks it.
- **No assertion that each alternative differs from the base (LOW):** disclosed; no assertion added.
- **No witness with a supporting star and a malefic together (LOW):** disclosed; no witness added.

This batch also carries the soloIds hardening from the B2 review: batch 2 declares its solo units explicitly, and a mismatch fails closed.

## Real-chart behaviour (committed runtime, real engine casts; not expert goldens)

`witness-inputs.json` holds 28 casts. The roles are:

- **positive:** convention-free APPLIES;
- **malefic in Tài Bạch:** EXCLUDED;
- **malefic only in the opposite palace:** APPLIES_UNDER_CONVENTION, not served;
- **supporting-star arm:** UNRESOLVED;
- **wrong host, wrong co-host, solo host:** DOES_NOT_APPLY;
- **VCD.**

**Where these are tested.**

- Backend HTTP, privacy and the solo-anchor refusal: `scripts/release/prepare-tai-bach-batch4.test.mjs`.
- React: `frontend/src/components/ChartReadings.http.integration.test.jsx`. Each host's solo opening shows the "undetermined" note there, because of SCOPE-1 ADD.

## Merge order

The merge order is #413, then this PR. B4 (Thái Âm / Thiên Lương / Tham Lang) was **not opened**. Each of its four units carries a grade-keyed adverse clause: Thái Âm 陷宮成敗不聚 (plus co-host Thái Dương 陷宮勞碌不遂), Thiên Lương 陷宮辛勤求財度日 and Tham Lang 陷地貧窮. Under R-GRADE these leave every unit UNRESOLVED on every chart until D-1, so all four were dropped.

Whichever merges later must regenerate these with the builders rather than hand-merge them:

- `buildV3Release --sync-ledger`, then `--write`;
- `registerTaiBach --write`;
- `freeze-research`;
- the next ledger version.
