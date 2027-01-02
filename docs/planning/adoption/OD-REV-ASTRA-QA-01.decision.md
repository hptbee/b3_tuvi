# OD-REV-ASTRA-QA-01 — Astra QA authority

**Owner decision recorded; implementation pending verification. NOT an active QA registration or a QA finding.**

Owner instruction supplied in writing on 2027-01-01, Asia/Ho_Chi_Minh:

> Ok ủy quyền luôn Astra (6.2/6.3/6.) làm QA Authority ngang Carbon High từ nay nha, cho full prompt để Dot xử lý cả 3 blocker, merge các PR rồi chạy tiếp đến khi hoàn tất Phase 13

The accompanying owner instruction identifies exactly the three model IDs below (the notation “6.” denotes `gpt-6-astra`, not a wildcard). The prospective QA delegation grants the same independent post-release defect investigation, evidence-confirmed findings and remediation-review scope as Carbon High once the corresponding policy has been accepted. It does not add a Carbon co-sign requirement, remove any existing reviewer, or change reviewer independence, count, escalation or evidence requirements. No findings are retroactively authorized.

| Exact model ID | Owner authorization | Implementation / registration / operation |
| --- | --- | --- |
| `gpt-6.2-astra` | Authorized for future QA under the accepted policy | Pending / not registered / not operational |
| `gpt-6.3-astra` | Authorized for future QA under the accepted policy | Pending / not registered / not operational |
| `gpt-6-astra` | Authorized for future QA under the accepted policy | Pending / not registered / not operational |

No provider identity is inferred. The native Dot catalogue has exposed `gpt-6.3-astra`; a catalogue entry or requested model does not establish which model actually completed a task. The available completed-task metadata does not expose verified executed model, provider or exclusion of fallback. The other two names are the owner's exact requested identifiers, not claims of runtime availability. No independent Astra QA receipt has been established. No global reviewer allowlist, code-owned finding entry, report, reviewer profile, ledger, source, artifact or publication state is changed by this record.

## Distinct authority and acceptance sequence

This record is separate from the domain-only proposal [#1204](https://github.com/hptbee/b3_tuvi/pull/1204) and the editorial owner instruction recorded in [#1208](https://github.com/hptbee/b3_tuvi/pull/1208). A domain ruling evaluates the rule; a QA finding confirms a defect of the old digest; editorial verification independently reviews the replacement digest. None may substitute for another, and neither QA nor editorial authority grants source authentication, rights, human/expert verification or publication by itself.

The existing [AI-QA-POST-RELEASE-01](AI-QA-POST-RELEASE-01.decision.md) and [Release governance V2](../../tuvi/RELEASE_GOVERNANCE_V2.md) remain the live policy. QA uses the code-owned `RECORDED_V3_QA_FINDINGS` registry and `qaFindingProblem` validation, not the editorial `ai-reviewers.json` profile as a substitute. The finding binds one library, star, old digest, report path and LF SHA-256 of its committed report, including real nonempty findings and `defect_confirmed` verdict. Listing a finding itself withholds the affected current digest. Register only genuinely confirmed defects; never list a speculative finding or use the QA path to shop an editorial verdict. A finding motivates at most one matching revision. Its replacement needs its own independently authorized editorial approval of the changed digest. Preserve every historical QA record, report and eligible legacy model.

Before activating any Astra QA model:

1. Independently verify exact completed runtime identity against a trusted host-supported execution record tied to the same task/turn ID. Distinguish requested model, catalogue, task admission and executed model; verify actual completion, exclude fallback/model change and establish provider if the evidence discloses it. If the provider is undisclosed, require a role-specific alternative evidence route explicitly accepted by policy and independently verifiable. Domain receipts, labels, self-attestation, raw private transcript exports, synthetic fixtures or engineering sessions cannot establish QA authority.
2. Independently review and accept a focused policy/validator change on trusted main, establishing the exact verified model/provider tuple or explicitly accepted alternative, with QA-only authorization. Bind each report to task/turn, QA role, independent reviewer and author identities, accepted base/registration, library/star and old digest, exact evidence and rubric, verdict/findings, review commit, completion and applied time, and item-level non-replay even for a batch. Reject unverified or missing receipt, wrong role/model/provider, incomplete or fallback execution, stale/future timestamps, misbound digest or altered report bytes, previously consumed receipt/item, author self-review, or reviewer not active at base. If a model cannot meet this requirement, keep it pending; another verified model can proceed independently.
3. Complete the QA-specific trusted registration mechanism in a separately accepted change before use; do not self-bootstrap authority in a finding PR or use an editorial profile as a QA registration. Independently review the complete policy and regression evidence; do not claim synthetic positive fixtures are actual reviewer results. For production, obtain real separate QA and editorial reviews, preserving the old approvals exactly as history and binding new approvals to the new content digests. A report that refutes the alleged defect remains evidence only and is never listed as confirmed.

There is no new active reviewer or authorization implementation in this record. Carbon High and all previously eligible QA models remain unchanged. This is the owner's written authority record, not a provider attestation, execution receipt, approval, accepted policy, or claim of human/expert verification.

The R53/R54 [fresh-review receipt preflight](../../tuvi/FRESH_REVIEW_RECEIPT_PREFLIGHT.md)
is a separate inactive implementation for structural validation and private replay
protection. It establishes no executed model or new active profile, and cannot
substitute for the acceptance sequence above.
