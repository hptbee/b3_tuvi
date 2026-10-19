# Rights, licensing and attribution readiness (C2)

**This is not legal advice.** It records the terms observed on 2026-10-19 and the questions they leave open. Where a right could not be established, it is marked `UNKNOWN`. No rights holder was contacted, and no NAJ image was copied. `RELEASE_AUTHORIZED` is NO for every row. The per-layer detail, with evidence URLs, hashes and quoted terms, is in [RIGHTS_MATRIX.json](RIGHTS_MATRIX.json), which has 17 entries.

## Headline findings

1. **The repository is public and has no licence.** An anonymous GitHub API read returned `"visibility": "public", "license": null` (EV-GH-REPO). v3 had recorded "Whether the repository is public was not checked" (OPTIONS.md:148). Every committed quotation, excerpt and image crop is therefore published, not merely read in private. That raises the stakes of every `RIGHTS_UNCERTAIN` row.
2. **T1, V1 and H1 have no observed licence at any layer.** Their rights holders are `UNKNOWN`. None of these works is classical:
   - T1 is a mid-20th-century work published under a pen name;
   - V1 is a modern translation with commentary;
   - H1 is a modern book.

   The age of the underlying 全書 says nothing about the modern layers built on it.
3. **H1 has the most specific restrictive use term observed.** Other sources carry general reservation notices: "All rights reserved" in the docsach.edu.vn footer (V1 PDF host) and in the iztro documentation footer. The H1 text was captured from tuvi.xemtuong.net, and that site's `quydinh.php` page:
   - limits use to personal, non-commercial research;
   - forbids copying or distribution without written consent.

   The page footer, by contrast, asks reusers to credit the site when they republish. The two statements conflict. Crediting the site would not satisfy the consent clause either way, and the site has not been shown to hold any rights in Nguyễn Phát Lộc's text. These are today's terms; the terms in force when the text was captured are unknown.
4. **The NAJ image reuse terms, the NAJ-image part of criterion c8, are now evidenced.** The NAJ Digital Archive `secondary-use` page allows digitised images to be reproduced, modified and redistributed, for commercial or non-commercial use, with no application. It also makes three requests:
   - credit the source (simplest form: 国立公文書館所蔵);
   - mark modifications;
   - do not present modified data as made by NAJ.

   Catalogue metadata is CC0, and the item 子060-0001 is marked 公開. Recording these terms is still an owner act: `source-identity.json` says `imageReuseTermsChecked: false` and is frozen. Recording them does not make c8 MET and does not make any candidate eligible.
5. **The Wikisource pages are offered under CC BY-SA 4.0, with conditions.** Some older edits may be under 3.0. Whether the transcription layer is copyrightable at all is undecided (an open legal question below). The rendered footer of all three revisions shows CC BY-SA 4.0. The Wikimedia Terms of Use dual-license contributors' text under CC BY-SA and GFDL. They require attribution, by URL to the page and its history. They require share-alike for modified or added content. No public-domain template was found on any rendered page.
   - Revisions 1963110 (2020) and 2268626 (2023-03) predate the Terms of 7 June 2023, so the version that applies to individual edits may be 3.0.
   - The v3 attribution line names the revisions and contributors but does not state the licence.
6. **iztro**:
   - **Software:** clearly MIT. The notice must be kept.
   - **Documentation transcription page:** carries the repository MIT LICENSE, but the page footer says "© 2025 iztro.com All rights reserved." Which notice governs is uncertain.
7. **The three committed PNG crops** in `visual-collation/` are page images rendered from the T1 2014 PDF. No terms page exists for that file, and the host's own right to distribute it is unknown.

## Layer summary

| Source | Layer | Rights holder | Observed terms | Status |
| --- | --- | --- | --- | --- |
| T1 | authored work | UNKNOWN | none | RIGHTS_UNCERTAIN, OWNER_DECISION_NEEDED |
| T1 | 2012 Thời đại edition | UNKNOWN | none; not opened | RIGHTS_UNCERTAIN |
| T1 | 2014 retypeset PDF (tuvithuchanh.com) | UNKNOWN | footer "Copyright @ 2022 by" the site; no terms page | RIGHTS_UNCERTAIN |
| T1 | Internet Archive 2017 scan | UNKNOWN | no licence metadata; IA terms not observable | RIGHTS_UNCERTAIN |
| V1 | translation and commentary | UNKNOWN | none | RIGHTS_UNCERTAIN, HUMAN_REVIEW_NEEDED (139 PROJECT_WORDING occurrences) |
| V1 | 1973 imprint (unverified) | UNKNOWN | none | RIGHTS_UNCERTAIN |
| V1 | docsach.edu.vn PDF | UNKNOWN | footer "All rights reserved"; no policy page | RIGHTS_UNCERTAIN |
| H1 | book | UNKNOWN | none | RIGHTS_UNCERTAIN |
| H1 | xemtuong.net web excerpt | UNKNOWN | personal non-commercial research only; no copying without written consent | RIGHTS_UNCERTAIN, EVIDENCE_AVAILABLE |
| 全書 | classical work | UNKNOWN (none identified) | n/a | EVIDENCE_AVAILABLE |
| 全書 | Wikisource transcription | contributors in page history | CC BY-SA 4.0 (older edits possibly 3.0) + GFDL | EVIDENCE_AVAILABLE |
| 全書 | iztro transcription | UNKNOWN | MIT vs "All rights reserved" | RIGHTS_UNCERTAIN |
| iztro | software | "All Contributors" (as stated) | MIT | EVIDENCE_AVAILABLE |
| NAJ | physical copy 子060-0001 | NAJ holds the object | 公開 | EVIDENCE_AVAILABLE |
| NAJ | digital images (W1) | NAJ as provider | free reuse; attribution requested | EVIDENCE_AVAILABLE, OWNER_DECISION_NEEDED |
| NAJ | catalogue metadata | NAJ | CC0 | EVIDENCE_AVAILABLE |
| all | repository distribution | n/a | public, no licence | OWNER_DECISION_NEEDED |

## What the evidence does not show

- **Being accessible is not permission.** The T1, V1 and H1 files were served publicly, and that confers no right to reproduce them.
- **Attribution alone does not authorise reuse.** For T1, V1 and H1 no licence was observed, so citing the source does not license the copy. Owner acceptance of the T1 PDF (`authenticated: true`) is a decision about the working text, not a rights clearance.
- **Having the terms is not having c8.** NAJ's terms answer only the NAJ-image part of c8. They leave open the parts of c8 that concern Wikisource, iztro and the uncommitted Qing lines. They do not authorise any release, and the Source Review candidates stay at 0 of 19 eligible.

## Recommended low-risk handling (owner to decide)

1. Add no new T1, V1 or H1 text. New files use locator, hash and length.
2. Choose among the v3 options with the repository's public status in view:
   - **H1:** the site's no-copy term makes it the strongest case for option (c), replacing the text with locator plus hash.
   - **V1:** its PROJECT_WORDING rows are the most exposed use.
3. Next to `qing-excerpts/`, add an explicit notice: CC BY-SA 4.0 (earlier edits possibly 3.0) / GFDL, with the revision and history URLs. Keep excerpt text out of project wording and runtime data.
4. Record the NAJ terms through an owner-authorised addendum: the URL, retrieval date 2026-10-19 and sha256 `ad98ef4a…dd1e`. Adopt the 国立公文書館所蔵 credit as policy. Cite NAJ, not the Internet Archive re-upload. Keep committing URLs and hashes, never images.
5. Decide whether the three T1 PNG crops stay.
6. Consider adding a repository licence or notice that excludes third-party material.

## Open decisions

**Owner:**

- the v3 quotation option for each source, given that the repository is public;
- reconciling the H1 written-consent term;
- whether the three T1 PNG crops stay;
- the Wikisource licence notice and the scope of share-alike;
- the iztro footer conflict;
- the NAJ c8 addendum;
- reconciling the "Không chép nguyên văn" note on `ziwei-quanshu-tradition` with the committed Qing excerpts;
- whether the repository stays public, and whether it gets a licence.

**Legal:**

- whether T1, V1 and H1 are protected, and in which jurisdiction;
- whether a quotation or research exception covers the inventoried amounts;
- what effect website terms have on text the site did not author;
- whether a transcription of a public-domain text contains any copyrightable contribution;
- which iztro notice governs.
