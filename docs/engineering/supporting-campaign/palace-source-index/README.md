# Supporting-star palace heading source index

Discovery metadata only. This packet adds no interpretation, executable predicate,
canonical registration, editorial approval or release. It does not authenticate an
edition or establish rights. Existing precise clauses remain separate evidence.

## Coverage and limits

The working Tân Biên retypeset PDF attributed to Vân Đằng Thái Thứ Lang has
277 PDF pages and SHA-256
`941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
The cover's 1956 designation does not verify an original 1956 edition. Image
verification was not performed; source authentication and rights are unresolved.
Only PDF pages 52–224, chapters 4–15, are scanned. This is one source-family
witness, not independent corroboration across traditions.

For 79 catalog identities × 12 palaces (948 possible lookups), this scan locates
54 individual-heading cells and 27 additional group-only cells. The other 867
lookups mean `NO_EXPLICIT_ACCEPTED_HEADING_LOCATED_IN_THIS_EDITION`, bounded to
these pages and this exact-name method. They do not mean no source exists.
574 numeric headings were scanned: 54 individual, 19 group, 13 context and 488
unmapped/non-supporting/unresolved headings. There are 73 matched heading records,
81 sparse cells, 12 chapter contexts and 173 page pins. These are discovery counts,
not authored or released coverage.

Chapter 3 general-star clauses, body mentions, temporal chapters, abbreviated
headings, unregistered spelling variants and other editions are outside scope.
Exact full catalog names and registered spelling aliases are accepted after NFC,
casefold and whitespace normalization. No accent repair, short-name expansion or
identity inference is performed. Quan Phù/Quan Phủ and Thiên Không/Địa Không stay
distinct. An exact lexical match still requires source-specific identity review.
A generic reference to the Phúc Đức palace does not establish the Phúc Đức star.
Shared headings remain group evidence; they cannot supply individual meanings.
The Mệnh chapter is explicitly joint Mệnh/Thân, with exclusive scope unresolved.

The eleven existing higher-precision cells are retained by selector and source
span hash. A missing heading here must never downgrade their evidence. In
particular, chapter 3 clauses may support cells absent from this scan. Chapter
context and ancestors must be reviewed before turning any located section into
an interpretation: Tật Ách context, for example, cannot be silently discarded.

## Schema and provenance

`census.generated.json` uses `b3.supporting-palace-heading-census/1`:

- `catalogIdentities`: `[starId, nameVi]`; actual catalog identity input and
  registered spelling aliases are hash-pinned by `identityInputsSha256`.
- `locatedCells`: `[starId, palaceId, individualHeadingIds, groupHeadingIds]`.
  Only located cells are stored; `lookup()` derives all 948 statuses. If both
  kinds exist, the lookup reports individual while preserving group references.
- `headings`: exact heading text and stable `T1:page:line:section` ID, source
  chapter scope, ancestor IDs and section span coordinates/hashes.
- `otherHeadingOutline`: `[headingId, title, lfHeadingSha256, kind]`; abbreviated
  and unresolved headings remain visible without assigning guessed identities.
- `pagePins`: `[pdfPage1Based, physicalLineCount, lfPageSha256]`.
- `chapterContexts`: intro spans before the first full-name-led heading; these
  are review context, never executable global conditions.
- `higherPrecisionEvidence`: existing file/selector/span-hash references, not a
  duplicate source corpus or a second 948-row interpretation matrix.

All coordinates are physical, 1-based and inclusive. pypdf 6.10.0 extraction
normalizes CRLF to LF, retains spaces and hashes UTF-8. Spans join physical lines
with LF and no terminal LF. Sections stop at the next parsed numeric heading;
page furniture and interrupted/subordinate section boundaries require inspection.
Metadata validation checks identities, scope, classification, authority limits,
reference consistency and bounded coordinates. Only exact-PDF replay verifies
page/span hashes against source bytes. Neither mode verifies semantic fidelity.

## Reproduction

Use Python with `pypdf==6.10.0` and the repository's supported Node 22 environment.
The PDF is an external input; no complete book copy is committed. Obtain the exact
working bytes through the source URL recorded in `source.url`, subject to rights,
or reuse an existing local copy. An alternate PDF is rejected before parsing.
From the repository root:

```sh
python3 docs/engineering/supporting-campaign/palace-source-index/test_index.py
python3 docs/engineering/supporting-campaign/palace-source-index/build.py --metadata-check
python3 docs/engineering/supporting-campaign/palace-source-index/build.py --pdf /path/to/exact-working.pdf
```

The last command rebuilds in memory and compares exact serialized output; it does
not write. Add `--write` only for explicit deterministic regeneration. No PDF
means source reproduction is NOT_RUN; metadata success must not be reported as
source replay. Do not rewrite pins to accept changed source bytes.

Seven focused tests cover all lookups, exact identity/alias rejection, group and
joint scope, preservation of precise evidence, adversarial metadata mutations,
physical-space hashing and the wrong-PDF preparse guard. They are engineering
controls, not independent source/domain approval. Finalization additionally
replayed the exact local PDF successfully. During recovery, metadata-only checks
were found to accept fabricated authentication/search flags and out-of-range
coordinates; narrow rejection checks and regression mutations now cover them.
Generated source data and hashes were unchanged.

## Next targeted candidates (flags only)

1. **Thiên Không × Mệnh, chapter 3 §3.22:** reuse the existing precise source
   evidence; inspect the complete Đào/Hồng clause, identity aliases, cohost/zone
   geometry, placement compatibility and joint/exclusive scope. This chapter is
   outside the heading scan. No runtime rule or approval is proposed here.
2. **Đẩu Quân × Quan Lộc, chapter 3:** retain its existing precise context and
   inspect the complete clause and operands. Do not convert its general meaning
   into a palace claim or treat heading absence as missing evidence. Additional
   exact headings at Điền (PDF155 §7.31), Tài (PDF195 §12.29), Tử Tức
   (PDF204 §13.3.26) and Phu Thê (PDF215 §14.32) are discovery leads only.

These flags require source/domain and editorial decisions through existing
workflows. They add no new implementation or publication authority.

Independent engineering/source-extraction review found no HIGH/MEDIUM issues. A LOW
metadata issue allowed consistently renamed heading IDs; IDs are now bound to
page/line/section and a mutation test covers it. Source data and hashes are unchanged.
