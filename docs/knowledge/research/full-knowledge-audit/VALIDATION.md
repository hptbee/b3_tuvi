# Validation

## Checks executed locally

Environment: Windows checkout (`core.autocrlf=true`), Node 22. Base `5c4000b2754f56f61399f461d30973a24e00e33b`.

| Check | Command | Result |
| --- | --- | --- |
| Research CI regression tests | `node --test scripts/research/validate-research.test.mjs` | 23/23 pass |
| Research integrity, base-anchored | `RESEARCH_CI_BASE=5c4000b2754f56f61399f461d30973a24e00e33b node scripts/research/validate-research.mjs` | PASSED before freezing: 1,686 frozen files; after freezing: 1,704; 185 records, 180 comparisons; new packet `full-knowledge-audit` detected; 0 packet checks (no packet validator); 0 policy changes; 0 problems |
| Every in-scope file frozen | `node scripts/research/freeze-research.mjs --check` | exit 1 before freezing (the new packet files were unfrozen). `node scripts/research/freeze-research.mjs` on the final files: `added: 18, changedExisting: 0`; then `--check`: `wouldAdd: 0`, exit 0 (CODEX_ENGINEERING_HANDOFF H-07) |
| Docs link check and its tests | `node scripts/check-doc-links.mjs`; `node --test scripts/check-doc-links.test.mjs` | pass |
| Whitespace | `git diff --check <base>` | clean |
| JSON parse and unique IDs | register 94 unique IDs; supplement 39 unique `combinationId` | pass |
| T1 artifact identity | sha256 of the local PDF | `941b1045…4458`, equal to the registry `contentSha256` |

The existing validators and tests were used **read-only**. No validator, test, workflow or configuration file changed, apart from the manifest append disclosed in H-07.

## Not executed

- Backend and frontend suites: no backend or frontend file changed.
- The GitHub Actions run: results exist only after the push. This file does not claim CI passed.
- Historical batch validators: they are checkpoint-bound by design (`scripts/research/README.md`).

## Scope

Changed since base:
- `docs/knowledge/research/full-knowledge-audit/**` (new);
- `docs/README.md` and `docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md` (appended entries);
- `scripts/research/frozen-research-manifest.json` (appended hashes of the new files only; H-07).

No file under `backend/`, `frontend/`, `.github/` or `docs/knowledge/{interpretation-*,decisions,passages}` changed, and neither did `sources.json`, `combination-research.json`, `KNOWLEDGE_RECORD_INDEX.json` or any earlier packet.

## Independent review

A separate review agent was given read-only access to the repository and to the local source copies. It:
- spot-checked formation incipits at their locators;
- recomputed the structural facts from the repository's placement data;
- viewed the W1 images;
- reconciled counts;
- looked for overclaims.

It confirmed:
- scope;
- the T1 hash;
- JSON validity;
- the baseline counts;
- all 24 same-palace pairs and the Kình/Đà/Lộc and Hao facts, which the engine data confirms (Kình = Lộc + 1 and Đà = Lộc − 1 in `tuviRules.mjs`);
- the W2 cohost lines and the T1/V1 section locators;
- the W1 frame readings for the three cells;
- the dispute observations;
- about 30 formation incipits.

Its findings and how they were handled:

| # | Severity | Finding | Handling |
| --- | --- | --- | --- |
| F1 | MAJOR | combo_04 called "always true". The executable condition is "all three in Mệnh's tam hợp", which holds in about a quarter of charts; it is redundant, not always true. | Corrected everywhere |
| F2 | MAJOR | H-07 described a manifest append that had not yet happened | The freeze step was run on the final files before the CP4 commit |
| F3 | MAJOR | combo_20: V1's own gloss says Thân/Mùi, agreeing with T1; only V1's heading says Dần | Corrected (combo_20; SOURCE_AND_EDITION_AUDIT E5) |
| F4 | MAJOR | Locator-only absence stated as a tradition-level fact | Reworded: absent in W2 and the W1 print (AI read, pending HQ-03); V1 is dependent; other chapters and editions not checked |
| F5 | MAJOR | COMPLETE_NOW used for formations whose findings still show runtime differences | COMPLETE_NOW / PASSAGE_LOCATED is defined as "locating complete" in FORMATION_AUDIT §1 and H-02; all 33 are flagged as differing from the runtime |
| F6 | MINOR | combo_22 relied on a T1 gloss of a different phú and ignored V1's Thiên Hình gloss | V1 p.142 added; wording softened |
| F7 | MINOR | combo_62 "branch can never fire": the executable formula already uses the opposite palace | Restated as catalogue text only |
| F8 | MINOR | combo_14: V1's explanation adds Tứ Mộ | Added |
| F9 | MINOR | The label "defining or nearest" was inconsistent with the count | Relabelled "not dependent-only"; combo_39 counted as dependent-only because its T1 passage is an epithet |
| F10–F12 | MINOR/NIT | V1 page ranges and the W2 line range were truncated; W1 frames 10 and 12 were not read | Ranges extended; the unread frames are stated in the log and in HQ-01 |
| F13 | NIT | A second W1 variant (勞心力) was missing | Added to FKA-MAJ-006, MAJOR_STAR_AUDIT and HQ-01 |
| F14–F15 | NIT | "Shown to relay"; B4D06 relevance | "Consistent with relay"; B4D06 marked tangential |
| F16 | NIT | The null-`ruleId` list was incomplete | combo_18 and combo_33 added |
| F17 | NIT | The index base was not stated | 0-based with Tý = 0 stated; engine formula noted |
| F18 | MINOR | Anchor `CODEX_ENGINEERING_HANDOFF.md#formations` did not exist; VALIDATION.md missing | References changed to "(H-02)"; this file added |

While applying the fixes, this audit also confirmed (formulaV1.mjs) that the executable combo_56 formula is `DISABLED` (`STAR_IDENTITY_UNRESOLVED`). The Song Hao note now concerns the catalogue text only.
