# Canonical identity investigation and proposed mapping

**Resolution: no compatible canonical publication record exists in the inspected baseline.** The stable research/execution identity remains `P2:tham_lang:phuc_duc:2`. It is an authored P2 STAR_PLACEMENT unit, projected as P3-I-011 and referenced by P4/P5. Projections/dossier citations are not new release identities. #221's inventory is reused by one pinned record reference, not copied.

The deterministic investigation checks all161 committed contextual definitions and editorial keys,14 legacy claims and26 general-star records. Exact target ID is absent from each publication family. Near matches retain their precise profile/claim/record references and rejection reasons in candidate.json. Source similarity is insufficient to alias a publication identity.

The important shared-line match is **CSI-v1-tu_vi-phuc_duc-08**. It cites the same J2:800 but means `紫微同晚年快樂`, a favourable Tử Vi/Tham Lang cohost clause with its own branch conditions and exclusions. The pilot means `廉貞同福薄`, an adverse Tham Lang/Liêm Trinh clause. Host, cohost, clause, polarity, predicates and editorial content differ. Neither the shared line nor the phrase “phúc mỏng” in that record's unrelated caution makes it compatible. General Tham Lang/Liêm Trinh records have STAR_IDENTITY scope; the existing general Tử Vi approval is unrelated again. No legacy claim supplies this exact meaning.

## Proposed identity contract — not adopted

[identity-proposal.authored.json](identity-proposal.authored.json) proposes a versioned family base under the unchanged `b3-release-policy/3`. Suggested family: `v3-interpretation-units`. Suggested candidate token: `v3u-` plus unpadded canonical base64url of UTF8 unitId; exact reverse decoding and round-trip checks are mandatory. The target token is `v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI`. The proposed record key is the family plus `.` plus that token. These are **proposal values**, not registered/published records or a silent alias.

The token makes report filenames safe on platforms where raw `P2:` colons are invalid. Bound the unit ID to128 UTF8 bytes, reject controls/invalid Unicode/noncanonical tokens, and store the exact original unitId beside it. A token never replaces the V3 source identity or permits matching by prose. A future family registry must reject duplicate tokens, conflicting source mappings and reused identities with different semantics.

Definition digest binds the exact unit/scope, explicit host/cohost/function-palace anchors, selected literal clause **and its own SHA-256**, original condition/exclusion/alternatives/conventions, attributes, school-binding status, source spans and relations. The whole-line hash alone cannot select between J2:800's different clauses. Editorial digest binds candidate version, every Vietnamese field and complete sentence map. The preparation envelope binds the proposed record key, both digests and the exact proposed public content. Canonical JSON uses recursively sorted keys, UTF8 and no whitespace, cross-checked against the existing helper. It rejects non-JSON values.

This **preparationDigest is not a registered contentDigest**. Current contextual digest schema, library allowlist and runtime reader do not recognize it. Same field names or a syntactically valid hash confer nothing. Canonical identity/digest compatibility remains pending engineering adoption; `IDENTITY_MAPPING_READY` is deliberately not claimed.

## Required implementation decision

Policy3 does not mandate a new content family. Two explicit engineering paths remain: a dedicated V3 family base reusing its evaluator/registry/rubric, or a separately versioned contextual extension preserving full V3 identity and semantics. The dedicated base is the minimal proposal here because the current CSI-only profile and public adapter do not represent this unit. It is not an activated default or new publication policy. Adoption must define identity registry, exact packet/digest schema, reviewer-tool dispatch and authoritative artifact/runtime lookup without editing frozen research or transferring an unrelated approval.
