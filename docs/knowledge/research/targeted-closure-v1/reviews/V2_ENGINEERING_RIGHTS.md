# V2 review: engineering, rights and release safety (R1, R3, R5, R6), Lead summary

The Lead's summary of an AI review. It is not human or expert review and not legal advice. Reviewer: Opus 5.5 (`claude-opus-5-5`, self-reported), high effort requested. Read-only; no git, no repo edits.

**Verdict:** no BLOCKER, 3 MAJOR, 7 MINOR. Every finding was routed to its owner as one bounded fix batch (minor 5 was the Lead's). No follow-up review round was run; the Lead spot-checked each fix.

## MAJOR

| Id | Finding | Disposition |
| --- | --- | --- |
| V2-M1 | R3 called A1 "not CI-blocking". `backend/test/formationIntegration.test.mjs:15` pins the LF sha256 of `formulaV1.mjs` via `docs/knowledge/formation-engineering-integration.json:7`, and runs under `npm run test:ci`. | Fixed: A1 is runtime-neutral but CI-touching; the A1 PR must update that binding. |
| V2-M2 | R6 preview safeguards did not stop withheld-claim leakage: `/analyze` already returns withheld claim ids; S12 guards only released ids (none exist); S4 omitted `evaluateClaimRelease`. | Fixed: S13 (no linkage to withheld claim ids), S14 (`evaluateClaimRelease` identical with the flag on and off), S15 (join test against `/analyze`); the existing `/analyze` exposure flagged for the owner (roadmap E-02). |
| V2-M3 | R6 understated the release boundary. | Fixed: the preview is a publication channel needing its own recorded release authorization (D-R6-09); accepted risk is an owner policy choice, not clearance; auth and age system listed as prerequisites (D-R6-10); expert-verified fields marked as future fields. |

## MINOR

1. R3 knock-on list incomplete. Fixed: brightness `counts.mjs:26`, wave-3 `counts.mjs:55`, batch-29 `validate-formations.mjs:3`, and the frozen JSON pins that go stale by design.
2. R3 missed the second public route (`POST /analyze` `formulaEvaluations`). Fixed.
3. R5 receipt hashes labelled LF were raw CRLF hashes. Fixed: LF values recorded (`REPIN_MAP` equals the frozen manifest).
4. R5 vocabulary and hash convention. Fixed: the SAFE status defined as "may be recorded as an append-only research proposal; nothing applied"; window-hash convention stated. The Han range in `counts.mjs` already covered Ext-A and compatibility characters when R5 rechecked; no change.
5. NAJ credit Han run not in the contract. Fixed by a Lead CONTRACT amendment.
6. R1 WS1 L440 clauses omitted (卯酉; 六甲六庚 needs a new operator). Fixed.
7. iztro transcription-page tension. Fixed: flagged for the owner (D-R6-11).

## Reproduced by the reviewer

- **R1:** an independent engine run reproduced 647 charts / 14 claims / 9 palaces and the hypothetical 721 of 1,152.
- **R3:** the grid of 259,200 charts with 3,600 formation charts and 36 met, and every candidate count.
- **R5:** 19/19 line and window hashes; the 054 digest needs a variant substitution.
- **Freeze check:** 0 existing manifest entries changed.
- **Leak scan:** the T1 hits are star-name lists and the author name only; there are 0 V1 hits.

## Residual uncertainty

The reviewer did not run the backend test suite; M1 follows from a strict assertion in the code. The leakage analysis is design-level. No H1 corpus was available for the leak scan.
