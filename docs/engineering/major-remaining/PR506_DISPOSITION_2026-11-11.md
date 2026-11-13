# PR #506 disposition and owner decision package — 2026-11-11

**Recommendation: NO-GO for #506 as it stands.** It cannot be repaired in place under current governance. Supersede it through #530 only after the owner decides how to handle domain-authority history. This file records no decision.

Reverified at #506 head `83ff3b1d`, on top of `main` `5bd73fd9`:

| Original blocker | Status now | Can engineering fix it alone? |
| --- | --- | --- |
| Three frozen Phu Thê D2 files modified | Still failing: freeze `--check` reports `changedExisting=3, pinBlobMismatch=3`. | Partly. The original bytes can be restored. The correction belongs in the successor packet that already exists ([#535](../release-preparation/phu-the-d2-source-successor/README.md)). Its new limb has been shown unreachable, see that README. |
| Domain-authority history invalid (`ADOPTION_HISTORY_INVALID`) | Unchanged. Edge `4bff42f0` removed a D-1/D-6 pin; reproduced by `scripts/trust/audit-domain-history.mjs`. | **No. This needs an owner decision.** All nine #506 units depend on D-1, D-3 L-10 or P2-SETS, which can only load at a base whose ancestry contains this edge. |
| 115/87 artifact is not runtime evidence | Unchanged. Main serves 106 records over 79/168 cells. | Not until the authority question is settled. |
| No current-head QA | Run on #530 (see that PR). Not rerun on #506; it would fail on the two blockers above. | — |

## Owner decision needed: OD-AUTH-HIST-1

The question is what to do about the rewritten pin edge `4bff42f0` (D-1/D-6 pin `455b10b4…` removed, `77007cff…` added).

| Option | Effect | Risk |
| --- | --- | --- |
| **A. Keep v1 as it is** | Runtime stays at its current base. Nine #506 units and all later D-1/D-3/P2-SETS readings stay unserved. | No authority risk. Coverage stops at 79/168 for anything that depends on these decisions. |
| **B. Separately versioned forward-only authority lane** ([FORWARD_OPTIONS](authority-history/FORWARD_OPTIONS.md) row 2) | A new registry with a hash-pinned genesis that keeps the old edge marked invalid. D-1, D-3 L-10 and P2-SETS are re-adopted as fresh records, and runtime wiring is reviewed separately. | More governance code, and it needs the full negative test list from FORWARD_OPTIONS. It does not by itself release anything: the nine digests change (successor lineage) and need fresh eligible reviews. |
| C. Something else the owner names | — | — |

**Recommended: B.** It is the only path to the nine units that keeps immutable history and needs no waiver of the check. A also stays safe if the owner prefers to stop here.

A valid instruction names: the option, the commit it applies at, and the contracts it covers (D-1/D-6, D-3 L-10, P2-SETS). It must come from the owner in a PR or issue comment. Merging a PR does not supply it.

## After B is decided (engineering queue, on #530)

1. Implement the v2 lane with the FORWARD_OPTIONS negative tests. Keep the v1 positive control `57eee207` and the v1 negative control `5bd73fd9` unchanged.
2. Register the Phu Thê successor (same id, `supersedes` digest) without touching the frozen files.
3. Re-derive the nine digests and get fresh independent registered reviews. If a review is unavailable, record REVIEW_NOT_PERFORMED.
4. Run chart→HTTP→React tests (matching, nonmatching, uncertain) and the full suites. Then close #506 as superseded by #530.

Do not merge #506 and #530 together: they would carry duplicate and conflicting Phu Thê content.
