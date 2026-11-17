# External classical selections — provenance screening v1

This versioned research packet indexes four items from the external repository at the exact commit in [sources.json](sources.json). It stores identifiers, paths, source-file hashes, scoped observations and the local J2 comparison locator; it does not copy passages or register a release source. The classifications are research cautions, not findings that a named author fabricated a text or that all material in a file has the same provenance.

The upstream describes the files as classical selections. Modern-register wording, a modern financial classification and a placement assertion require the full named historical edition, exact textual boundaries and independent comparison before any item could become a verbatim classical citation. The local J2 Tài Bạch span supplies context for one comparison; it cannot prove a universal absence across editions. The placement observation compares the scope of two software descriptions; it does not establish that either calculation is correct in every school.

The upstream code license is MIT; that assertion does not itself settle the rights or historical accuracy of the underlying selections. Source authentication, edition and rights remain **UNRESOLVED**. Do not import these items into release interpretation, or count them as independent classical witnesses, on the basis of this packet. The related [external comparison](../external-source-comparison-v1/README.md) separates software tables, datasets and restricted lecture material.

To check the exact identifiers and file bytes without executing upstream code:

```sh
node scripts/research/validate-external-classics-screening.mjs <upstream-checkout>
node --test scripts/research/validate-external-classics-screening.test.mjs
```

The validator checks the pinned upstream commit, three LF-normalized file hashes, four identifiers at their stated lines, and the local J2 full-file and span hashes. It does not authenticate the edition, assess every sentence or decide the meaning of an entry. This engineering packet is outside the frozen research manifest, so that manifest does not enforce immutability here; preserve this version and add any correction as a versioned successor.
