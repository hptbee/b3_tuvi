# Proposed canonical identities

These are **PROPOSED** research identities in the existing `v3-interpretation-units` family. They create no canonical record, reviewer report, decision, ledger entry or public artifact. [identity-proposals.authored.json](identity-proposals.authored.json) is the machine-readable proposal; it references the complete Vietnamese proposal in [candidates.authored.json](candidates.authored.json) and the frozen source units by exact JSON pointer and hash.

| Original source unit | Proposed token | Host / function palace / cohost requirement |
|---|---|---|
| `P2:vu_khuc:thien_di:2` | `v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy` | Vũ Khúc / Thiên Di / Thất Sát **or** Phá Quân |
| `P2:thien_luong:no_boc:2` | `v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI` | Thiên Lương / Nô Bộc / Thiên Cơ |
| `P2:thien_tuong:quan_loc:5` | `v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ` | Thiên Tướng / Quan Lộc / Vũ Khúc |

The record key is `v3-interpretation-units.` followed by the token. Tokens use the existing `tokenOf` convention: unpadded base64url of the exact UTF-8 P2 unit ID, validated by reverse decoding and exact round trip. No P3 projection, shared source line, general-star entry or legacy CSI approval supplies an alias. The existing Tham Lang/Phúc Đức pilot is excluded from this new cohort and keeps its canonical identity unchanged.

The Vũ Khúc clause's two cohosts are alternatives, never a requirement that both occur. A future public record must retain the source's full disjunction in `conditionVi` and the source definition; the cohost identity list must not be interpreted as a conjunction; selecting one witness cannot silently narrow the definition. No new predicate follows from a reference chart.

All proposed `contentDigest`, `sourceRevision` and `editorialVersion` values remain null. The existing `recordOf` recipe hashes a complete adopted source definition and editorial definition, then binds their revisions, identity, exact public content and provenance disclosure. The proposal supplies that recipe and frozen input references; it does not manufacture a final canonical definition or reuse the pilot digest. `cohort-vi/1` names this text proposal; canonical `editorialVersion` must hash all eight Vietnamese editorial fields and complete statement/source mappings. Changing wording, conditions, polarity, source binding or relation disclosure requires recomputation and fresh current-content review.

Before adoption, bind verified source spans, edition/family/context, every source condition/exclusion, original semantic unit and all applicable P1 relations to a versioned definition. Preserve absence of a source exclusion as null. Do not turn compatibility into an exclusion or choose an unapproved scope winner. Source authentication and rights stay independently UNRESOLVED.

The current canonical source derivation, policy record allowlist, public-content validation and published executor intentionally recognize only the existing pilot. New identities therefore need bounded registration and tooling/execution integration through the normal engineering change. Proposal validity does not make `prepare-ai-review --library v3` accept a new token today. See [GOVERNANCE_HANDOFF.md](GOVERNANCE_HANDOFF.md).
