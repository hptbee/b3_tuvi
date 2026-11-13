# Authority history: forward-only options requiring a decision

Status: **PROPOSAL / NO AUTHORITY GRANTED**. This note does not repair, waive or adopt any domain decision. Baseline: accepted main `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d`; engineering regression integrated at `4d35d34b5dad0bc5a4bf7648a46ebe0e23a6c9ca`. The existing [acceptance audit](../PR506_ACCEPTANCE_AUDIT_2026-11-11.md) remains the issue record.

## Verified historical edge

Commit `4bff42f06779692a8271aeeeec254842f983ba50`, relative to parent `a308a979199c185172c22283c2a78bf894998516`, removed D1/D6 pin `455b10b4…a602f` and added `77007cff…dda51`, while changing the same `M3-D1-D6.ai-delegated.json` identity. The exact digests, paths and edge can be reproduced without changing any files:

```sh
node scripts/trust/audit-domain-history.mjs
node --test scripts/trust/audit-domain-history.test.mjs
node --test backend/test/domainAuthorityHistoryRegression.test.mjs
```

The diagnostic intentionally exits **1** for the historical violation; its tests pass when that violation is detected. It emits `READ_ONLY_DIAGNOSTIC_NO_AUTHORITY`, not an adoption record. It reads Git objects only and never modifies pins, records or acceptance refs. Re-adding a removed pin later cannot change the earlier edge. A new record path alone cannot repair the shared pin-history violation.

## Why existing governance cannot silently repair this

[Runtime governance](../../M3_DOMAIN_CONTRACT_RUNTIME.md) requires one immutable record introduction, no edits/deletions/re-additions, and append-only pins. Current `contracts.js` maps each contract to one fixed record identity. `oa1-adapter.mjs` checks the complete accepted history and the shared pin-list edges. There is no registered history-exception record, epoch reset, successor-selection schema or grandfathered violating edge. Source research successors and editorial revisions authorize neither domain-record rewrites nor a different authority algorithm.

Therefore a compliant correction cannot be implemented merely by appending another current-format record or restoring pins. Existing history stays intact and the old loader must continue refusing `5bd73fd9`; the earlier `57eee207` control remains valid. User authorization to investigate and implement within governance does not supply a missing history-exception decision.

## Decision options

| Option | Evidence/trade-off | Engineering and publication effect |
| --- | --- | --- |
| Retain current v1 authority boundary | Preserves all existing invariants and auditability. Leaves later decisions unavailable because the violating edge remains in their ancestry. | Keep `57eee207` runtime pin and current release gates. Continue independent research, source successors and unblocked engineering; later decision-dependent readings remain unauthorized. No new mechanism or publication authorization is needed. |
| Authorize a separately versioned forward-only authority lane | A new policy must explicitly retain the old violation as invalid, identify the exact historical edge and replacement lineage, and define how fresh records may be accepted without treating rewritten v1 history as valid. This increases governance and verification complexity. | Implement only after an explicit reviewed instruction names the new contract/schema, scope, source evidence and acceptance rules. Use new immutable record identities and a separate append-only registry with a hash-pinned genesis; preserve every old record and pin file. Old v1 checks and the regression rejecting `5bd73fd9` remain unchanged. No automatic fallback or public-request base selection. Fresh scope adoption, independent review, accepted-main ancestry and a separate reviewed runtime wiring change are required before activation. |

The second row is a design option, **not an implemented mechanism or approved policy**. A genesis must explicitly classify prior digests as historical/retired rather than silently activating them. It must not authorize decisions absent from a fresh exact-scope record. The owner may instead require a different solution; this proposal does not choose on the owner's behalf.

## Minimum decision and implementation acceptance

A real decision must identify the selected option, exact reviewed commit, applicable contracts and any intended authority-model change, with its security trade-offs. Record the actual instruction through the existing no-signature written/GitHub workflow; no owner quote, review or permission is supplied here. Merge alone does not authenticate a human or supply the instruction.

For a new lane, require tests for missing/forged genesis, wrong source/contract/spec digests, wrong scopes, unaccepted base, head-only pins, record edits/removal/re-adds, duplicate introduction, pin deletion, cross-contract substitution, ambiguous simultaneous authorities, legacy downgrade, Git-less/shallow/replaced history and unavailable evidence. Fail closed on every unknown operand. Retain positive v1 `57eee207` and negative v1 `5bd73fd9` controls. Do not select the new lane through environment/public request data or auto-adopt it because a file exists.

After real authority adoption, separately reconcile source successors, definition/content digests, editorial review eligibility, and actual HTTP/React positive/negative/unknown behavior. An authority-history solution does not repair frozen source mutations, authenticate editions, clear rights or confer editorial approval. No RELEASED/runtime-authorized count increases from this proposal.
