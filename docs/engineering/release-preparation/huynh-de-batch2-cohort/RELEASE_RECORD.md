# Huynh Đệ batch 2: release record

Branch `chinhtinh/huynh-de-2`, base `feature/chinhtinh` 6e8b12cd. **Merging this PR publishes** `P2:that_sat:huynh_de:1`. It adopts no owner or domain decision and claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:that_sat:huynh_de:1` | `v3u-UDI6dGhhdF9zYXQ6aHV5bmhfZGU6MQ` | J2:566 七殺主孤克，在子午寅申宮方有三人，也不和宜各人 (Tý/Ngọ/Dần/Thân) | unfavourable | RELEASED | `e6ba5eaea7f9dcf44fadd134e9f5a833f4cd39563c9eab61dec7a1b58eca8c75` |

Encoding: `docs/knowledge/research/v3-p2-huynh-de-units-2` (family `huynhde2`). It supersedes the remaining-cells row `huynh_de:that_sat` (`OTHER:FAMILY_NOT_ON_BASE`) through `docs/knowledge/research/chinhtinh-remaining-cells-2/successor-rows.json`.

## Review (all rounds disclosed)

One round. The review was done by a fresh Claude Code subagent:
- profile `claude-opus-editorial`, model `claude-opus-5-5`, agent `ac0dff6ac8846a740`;
- given only `bundle.json` and `policy.md`;
- reviewedAt 2026-11-09T05:00:54Z.

It approved the record: every dimension PASS, with INFO findings only. One INFO finding is a limit of the review: the reviewer could not confirm, from the cited lines alone, that Đà La, Địa Không and Địa Kiếp have no entry of their own in the Huynh Đệ section. The section J2:554-575 is in `huynh-de-full-section.txt`; none of the three has a line of its own there. The report was not malformed and was recorded unchanged. The owner decides at merge whether this counts as an independent review (RELEASE_GOVERNANCE_V2 §3).
