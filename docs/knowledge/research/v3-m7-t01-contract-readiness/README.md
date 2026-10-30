# M7 / P7-T01 Lưu Thái Tuế: contract readiness

**Status: `PROPOSED_NOT_ADOPTED`.** This packet is research and contract-readiness evidence only. It adopts no contract, evaluates no clause and publishes nothing. Execution authorization stays `NONE`, `interpretation: null`, method `NONE`, publication `WITHHELD`.

Scope is limited to the owner-confirmed tuple in [OD-P7-T01-SCOPE-01/v1](../../../planning/OD_P7_T01_SCOPE_DECISION.md):
- source family `QUANSHU_MING_QING`;
- research profile `P7-C-TAISUI`;
- calculation profile `quanshu-ming-qing-year-branch-palace-v1`;
- domain period `LUU_THAI_TUE`;
- claim `MIXED / EMPHASIS_ONLY`.

Out of scope: P7-T02 to T05, Issue #236 (Lưu Hà), Mệnh Wave 1, any publication.

It serves [MASTER_ROADMAP M7](../../../planning/MASTER_ROADMAP.md#m7--temporal-t01-pri-2-separate-track) conditions 1, 2 and 4 as evidence. It satisfies none of them. Each condition still needs its own independent review and owner action.

## Contents

| File | Purpose |
| --- | --- |
| [SOURCE_VERIFICATION.md](SOURCE_VERIFICATION.md) | Re-verified source spans, hashes, witness families, natal-versus-temporal identity, year boundary |
| [CONTRACT_READINESS.md](CONTRACT_READINESS.md) | VERIFIED / PROPOSED / OWNER-DECISION inventory, gaps found in current code, proposed versioned delta |
| [SCENARIOS.md](SCENARIOS.md), [scenarios.json](scenarios.json) | 44 source-bound scenarios (10 positive, 9 negative, 10 unknown, 15 reject) with engine observations (one by code inspection), expected outcomes and reason codes |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | Work classification: decision-free tasks, owner-dependent tasks, M3/M5, publication; effect on this packet |
| [DECISIONS.md](DECISIONS.md) | Owner decision statements (EN + VI) that this packet cannot make. D-T01-1 pins the delta by LF SHA-256. |
| [source-pins.json](source-pins.json) | Source and upstream byte pins re-checked by the validator |
| `validate-t01-contract-readiness.mjs` | Read-only validator. It uses only the B3 calendar and arithmetic, so it runs without `npm ci`. It prints `UNKNOWN / INCOMPLETE` for the engine re-observation when backend dependencies are absent. |
| `observe-runtime.mjs` | Read-only engine observation through the current private T01 path |
| `validate-t01-contract-readiness.test.mjs` | node:test. The engine re-observation is **skipped as UNKNOWN / INCOMPLETE** when backend dependencies are absent; it is never reported as a pass |

## Run

```bash
node docs/knowledge/research/v3-m7-t01-contract-readiness/validate-t01-contract-readiness.mjs
node --test docs/knowledge/research/v3-m7-t01-contract-readiness/validate-t01-contract-readiness.test.mjs
```

The engine re-observation needs `npm ci --prefix backend`. The research CI job does not install it, so hosted research CI checks only the static oracle.

## Key findings

1. **The M4 task 2 natal guard is implemented.** PR #270 implements it: an uncertain natal date closes T01 readiness and the canonical binding (scenarios S-U01 to S-U03).
   - [CURRENT_STATUS F-02 and F-24](../../../planning/CURRENT_STATUS.md) still say the guard is missing. That text is stale.
2. **Readiness and the canonical binding disagree on a caller-supplied year branch.** When the view has a branch but no lunar-year identity (S-U06), readiness reports `READY`. The binding reports `NOT_EVALUABLE` with no reason code.
3. **Natal operand conventions decide real cases.** These are the leap-month day-15 split and the 23:xx Tý rollover (S-P06, S-P07, S-N07, S-N08). The current proposal tests decisiveness only on AST nodes, so it cannot express these.
4. **The Tết year boundary decides results inside the Tết/Lập Xuân window** (S-N02, S-N03). The sources do not state a boundary. B3 computes no solar terms.
5. **Rejections read as unavailable.** The binding currently returns `NOT_EVALUABLE`, not a rejection, for:
   - a conflicting year branch, a view before the natal year, an impossible date or a derived age without a date (S-R05, S-R06, S-R13, S-R14);
   - a profile pin mismatch (S-R15, code inspection).
   Unregistered convention values are accepted silently (S-R12).
6. **The same field names carry different roles.**
   - `sourceProfileId` means the source family in research records and the technical profile in requests.
   - The prepared definition's natal Mệnh operand carries the temporal calculation profile.
7. **The Ming witness has `禍福尤緊` twice.** The second closes the list of three limit/太歲 comparisons in the 二限太歲 section. Identity must therefore bind to spans, not to the phrase.

8. **The 子/癸 example has two readings.** Neither the original Option A (a remark about the fortune sign) nor the alternative (癸 qualifies the 子 example, e.g. 癸祿在子) is chosen. Both leave the emphasis clause general ([DECISIONS D-T01-2](DECISIONS.md#d-t01-2-attachment-of-the-子癸-example)).

No backend, frontend, script, workflow or existing knowledge file is changed by this packet.
