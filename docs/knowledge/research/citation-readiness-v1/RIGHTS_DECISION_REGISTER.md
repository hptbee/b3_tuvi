# Rights decision register (Lead)

**This is not legal advice.** C2's matrix is in [rights-readiness/RIGHTS_MATRIX.json](rights-readiness/RIGHTS_MATRIX.json). Every term below was observed on 2026-10-19 and recorded with its URL and hash. Where a fact could not be established, it is marked UNKNOWN. **No row grants release** (RELEASE_AUTHORIZED is NO throughout).

## Repository context

The repository is **public and has no licence** (GitHub API: `license: null`). Anything committed to it is therefore being distributed, not just kept for private reading.

## By source

| Source | Layer | Observed terms | Status | Owner or legal decision |
| --- | --- | --- | --- | --- |
| T1 (Tân Biên; 2014 retypeset PDF) | modern edition, retypeset PDF and hosting site | No licence observed on any layer. The host site claims copyright only over its own content. | RIGHTS_UNCERTAIN; rights holder UNKNOWN | **R-1:** keep, shorten, replace with locator + hash, or seek permission, for 988 occurrences. **R-2:** whether the three PNG crops already committed in `visual-collation/` may stay. |
| V1 (Vũ Tài Lục) | modern edition | No licence observed | RIGHTS_UNCERTAIN; holder UNKNOWN | **R-1**, for 849 occurrences |
| H1 | website contribution | The site terms allow only personal, non-commercial research and **forbid copying without written consent**. The footer conflicts with this by asking for credit when content is republished. | RIGHTS_UNCERTAIN, with a restrictive term observed | **R-1**, for 145 occurrences. H1 is the clearest candidate for replacement with locator + hash. |
| Chinese Wikisource (revs 7913704 / 1963110 / 2268626) | website transcription | Pages are offered under CC BY-SA 4.0 (some older edits may be under 3.0), plus GFDL. Attribution and share-alike apply. Whether the transcription layer is copyrightable is undecided. | EVIDENCE_AVAILABLE, not owner-recorded | **R-3:** record the attribution and share-alike handling for the bounded v3 Qing excerpts. The v3 LICENSE file does not state the licence. |
| iztro | software | MIT | EVIDENCE_AVAILABLE | — |
| iztro | transcription page | MIT, but the footer says "All rights reserved" | RIGHTS_UNCERTAIN (the two notices conflict) | **R-4:** decide how to treat the iztro Q&A excerpts given the conflicting notices |
| NAJ 子060-0001 images | image | Free reproduction, modification and redistribution with no application. Attribution is requested (国立公文書館所蔵), and modifications should be marked. Catalogue metadata is CC0. | EVIDENCE_AVAILABLE, not owner-recorded | **R-5 = OD-5:** record these terms, which is the NAJ part of Source Review gate c8. **No image is committed.** |
| Internet Archive | host | Terms could not be read (the page needs JavaScript) | UNKNOWN | — |
| Classical work (全書, 16th century) | underlying work | Background only: no rights holder would be expected for a work this old. This is a soft inference, not a finding. | — | — |

## Policy as written

Each T1/V1 entry in `sources.json` says "Không chép nguyên văn" ("do not copy verbatim"), and none of them grants reuse.
