# Nô Bộc batch 2: release record

**Merging this PR publishes** the unit below (OD-REL-02). This record adopts no owner or domain decision. It claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:that_sat:no_boc:1` | `v3u-UDI6dGhhdF9zYXQ6bm9fYm9jOjE` | J2:725 七殺欺主有剛強之仆，多盜家財 (solo opening) | unfavourable | **RELEASED** (REVISIONS-13 revision 1) | `bfe98744736bd32014f92c94cf0ff1188029a916affa398b6e82ccf52865d104` |

The V3 artifact goes from 80 candidates to 81 and from 68 RELEASED to 69, which is 42 to 43 of 168 released cells. Every earlier RELEASED digest and review is unchanged.

The encoding is in `docs/knowledge/research/v3-p2-no-boc-units-2/README.md`:
- **Gate:** a solo gate (SCOPE-1, D-8a). The Vũ Khúc and Liêm Trinh pairs are governed by the entry's own pair clauses. The Tử Vi pair is UNRESOLVED.
- **Exclusion:** the six-malefic end tail 加羊陀火鈴空劫全，難招 (EX-1, host gate B3-ADJ-v1-016).
- **CO-1 arms:** the batch-1 supporting-star arms, J2:728-731.

**Registration.** The packet is registered as family `noboc2` (`palace: no_boc`) of the Tài Bạch-family registry. Existing family pins are byte-identical.

## Review history

Each review ran in a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`). The subagent read only `bundle.json` (from `prepare-ai-review.mjs --library v3`) and `policy.md`.

| Round | Digest | Decision | Findings | Reviewer agent |
| --- | --- | --- | --- | --- |
| 1 | base `2cc4f7719d52…` (`no-boc-batch2-vi/1`) | **rejected** (recorded) | 3 MEDIUM, 1 LOW | `a19e9267f909814df` |
| 2 | `11e5e280cfbc…` (cohort edited in place to `vi/2`) | approved, **not recorded, discarded** | 1 LOW | `a0ebc50c779164de6` |
| 3 | `bfe98744736b…` (REVISIONS-13 revision 1 of the base) | approved (recorded) | 1 LOW | `a80d3d12daa190431` |

**Round 1** was rejected because `exclusionVi` read the tail 全 ("all") as meeting "any one" of the six malefics. That gave the book a broader condition than it states (MEDIUM in three dimensions). A LOW finding noted inconsistent wording for 多盜.

**Round 2** reviewed a version made by editing the cohort draft in place. That is not the governed revision path, so its report was discarded and never recorded. The base digest was restored.

**Round 3** reviewed the revision, which went through `REVISIONS-13.json` (motivated by the recorded round-1 rejection) and was given its own digest. That revision:
- states the source's 全 as "gặp đủ";
- labels the any-one suppression as a project convention (EX-1);
- uses one wording for 多盜 throughout.

A new fresh reviewer approved it. The rejected digest was never re-reviewed. The open LOW finding is that the convention suppresses more than the source does. This is disclosed, and it errs towards withholding the reading.

**Independence.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether it counts under RELEASE_GOVERNANCE_V2 §3.

## Real-chart behaviour (engine casts, not expert goldens)

`witness-inputs.json` holds 7 casts plus a VCD chart, with these expected results:

| Role | Expected result |
| --- | --- |
| positive | APPLIES |
| malefic in palace | EXCLUDED |
| opposite-only malefic | APPLIES_UNDER_CONVENTION |
| supporting arm (Lộc Tồn) | UNRESOLVED |
| wrong host | DOES_NOT_APPLY |
| Thất Sát + Liêm Trinh | DOES_NOT_APPLY (SCOPE-1) |
| Thất Sát + Tử Vi | UNRESOLVED |

`scripts/release/prepare-no-boc-batch2.test.mjs` replays every case through the canonical executor and the public HTTP surface.
