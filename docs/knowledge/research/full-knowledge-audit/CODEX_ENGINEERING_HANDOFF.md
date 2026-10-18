# Codex engineering handoff

Claude owns research and documentation; Codex owns implementation, registry and runtime changes, validators, CI and data migrations. Each item below is a **proposal for Codex to verify independently**. Nothing is applied automatically. Items that change runtime-visible data need separate authorization.

| ID | Item | Proposal | Evidence | Authorization |
| --- | --- | --- | --- | --- |
| H-01 | `sources.json` edition records for W1 and V1 | Restates PR #81 proposal B1. Add an edition for W1 (NAJ 內閣文庫 子060-0001, IIIF; linked to the Batch 6 provisional witness as the same copy). Add a PROVISIONAL edition for V1 (sha256 `38ca2325…`, 170 pages, publisher Ngân Hà Thư Xã, year unknown). | SOURCE_AND_EDITION_AUDIT §1–3 | **separate**: `sources.json` is runtime-read and frozen (a `frozenOverrides` entry is needed) |
| H-02 | `combination-research.json`: the 39 PASSAGE_NOT_LOCATED entries | Review [formation-evidence-supplement.json](formation-evidence-supplement.json). For the 33 entries with passages, decide whether to update `sourceStatus`, `evidence`, `searchAttempts` and `limitations`. Here COMPLETE_NOW means only that locating is complete. The 17 COMPLETE_NOW entries are candidates for updating the evidence and locator fields, but every one of them still differs from the runtime formula in some condition (see each finding). The 16 with open name or identity questions should stay as they are until HQ-09/HQ-10. Any new `decision` must go through the normal cross-review, never be copied from this packet. | FORMATION_AUDIT | review process; no runtime formula change implied |
| H-03 | Runtime position labels | Map the `combinations.json` position labels to TERMINOLOGY_STANDARD §3. "Hội tụ" and "Toàn cục" have no source definition. | INTERPRETATION_METHOD_AUDIT §3 | engineering |
| H-04 | Structural checks against the engine | Confirm these with the engine at HEAD: (a) combo_62: the catalogue "đồng cung" option can never apply (the executable formula already uses the opposite palace; align the catalogue text); (b) combo_56: the catalogue text could be read as both Hao in one palace (never true); the executable formula is DISABLED; (c) combo_04: the three-star tam hợp condition is redundant (not always true); (d) combo_24 and combo_58 equal Lộc Tồn placements; (e) the 24 same-palace pairs. `vietnamese-source-verification/structural-colocation.mjs` covers the 14-star part. | TERMINOLOGY_STANDARD §4 | engineering |
| H-05 | Runtime data observations (read-only findings) | `required_stars` uses "Tả Phù" for Tả Phụ. `ruleId` is null for combo_18, combo_33, combo_47, combo_52 and combo_53 in `combination-research.json`. Several runtime names are unattested (combo_17, 20, 31, 35, 40, 42, 43, 52, 60). | SUPPORTING_STAR_AUDIT §1; FORMATION_AUDIT | engineering and product |
| H-06 | T034 (tiểu hạn stem) | Re-run the two-review gate; the earlier run stopped on reviewer usage limits | `fortune/modern-minor-stem/STATUS.md` | engineering process |
| H-07 | Frozen manifest entries for this packet | This packet ran `node scripts/research/freeze-research.mjs`, which appends hashes of the new files to `scripts/research/frozen-research-manifest.json`. That is the documented step for a new research packet ([scripts/research/README.md](../../../../scripts/research/README.md)). It rewrites no entry and changes no policy. If Codex treats the manifest as engineering-owned, revert that one file and re-freeze after review. | `freeze-research.mjs --check` | Codex confirms |
| H-08 | Packet validator | None added. Current CI policy runs packet validators only when present, and an empty set passes. A schema check for `KNOWLEDGE_GAP_REGISTER.json` and `formation-evidence-supplement.json` is optional engineering work. | — | engineering |
| H-09 | Formation limitation text | The 24 decided formations say "Passage hash is not a PDF page check". All 24 locators now resolve to pages of the hash-matched PDF (text layer). Codex may cite the page numbers when it next revisits these entries. | EVIDENCE_COMPLETION_LOG action 2 | review process |

## Do not

- Do not treat any formation passage here as a runtime correction.
- Do not change dispositions, claims, decisions or the index from this packet.
- Do not count V1 or H1 as independent Chinese evidence.
- Do not fill the three locator-only cells from T1 or from cohost lines.
