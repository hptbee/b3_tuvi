# Actual source-access limitations (this run, 2026-10-18)

| Resource | Access this run | What was actually done | Limitation |
| --- | --- | --- | --- |
| NAJ catalogue `file/1078787` | **Reachable** (browser) | Holding record read directly | Image reuse terms not inspected. The metadata licence is shown as CC0. |
| NAJ IIIF regions (31 in the PR #78 manifest + 2 in PR #81) | **Reachable** | 33/33 re-fetched; byte-identical hashes | Re-fetching proves the images are the same as those read before, not that earlier readings were correct |
| NAJ full frames | Reachable | Selected frames re-viewed for identity checks | No human paleographer |
| archive.org `20260506_20260506_1217` | **Reachable** | Metadata plus leaves n0, n129, n140, n147 fetched; Batch 6 hashes reproduced; the blind reader used leaves listed in [WITNESS_DEPENDENCY_MATRIX.md](WITNESS_DEPENDENCY_MATRIX.md) | Same digitization as NAJ: not independent |
| V1 PDF (docsach) | Reachable | Re-downloaded; hash identical | No colophon or year in the file; the Chinese base (竹林 printing) was not read |
| V2 Google Books | Snippet search only | Six snippets re-observed | No page images; 600-page content beyond the snippets unknown |
| T1 PDF | Reachable | Re-downloaded; hash = registry | Only one edition; re-typeset, not a scan |
| H1 web excerpt | Reachable | Re-fetched; Thiên Cơ section text identical | Excerpt only; printed Hàm Số not seen |
| Thiên Lương *Nghiệm Lý* | No readable copy found (earlier runs) | Not retried | Bibliographic only |
| Batch 34–36 environment | CONNECT 403 to NAJ | — | Those runs' "0 images read" statements remain true for those runs |

**Readers.** All glyph readings in B3 for this copy are AI visual readings:
- Batch 6 (Codex) leaves S90, S135, S140, S145 and S147;
- the PR #78 Claude reading;
- the PR #81 blind AI pass (12 questions, NAJ route);
- this run's blind AI pass (archive.org route, same digitization).

Agreement among them is consistency evidence, **not** independent authentication of original-source wording, and **not** a human expert check.
