#!/usr/bin/env python3
"""Page-text extractor for rebuild-supporting-source-context.mjs; grants no source, review or release authority.

Reads the authorized PDF bytes from stdin (never a path, so the bytes hashed are the bytes parsed), checks the
expected sha256, and prints JSON to stdout: the pypdf version, the PDF sha256, the page count and the
extract_text() of each requested 1-based page with CRLF normalized to LF. It writes no file. The caller applies the
committed manifest transforms and verifies every output hash; the extractor version is reported, not trusted.
Run with `python -I`.
"""
import hashlib
import io
import json
import sys


def main(argv):
    if len(argv) < 3 or any(not page.isdigit() for page in argv[2:]):
        raise SystemExit('Usage: python -I extract-supporting-source-pages.py EXPECTED_PDF_SHA256 PAGE [PAGE ...] < PDF')
    expected = argv[1]
    raw = sys.stdin.buffer.read()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != expected:
        raise SystemExit('PDF_HASH_MISMATCH')
    try:
        import pypdf
    except ImportError:
        raise SystemExit('EXTRACTOR_UNAVAILABLE: pypdf is not installed')
    reader = pypdf.PdfReader(io.BytesIO(raw))
    pages = {}
    for page in sorted({int(p) for p in argv[2:]}):
        if page < 1 or page > len(reader.pages):
            raise SystemExit('PDF_PAGE_RANGE')
        pages[str(page)] = reader.pages[page - 1].extract_text().replace('\r\n', '\n')
    sys.stdout.write(json.dumps({'extractor': 'pypdf', 'version': pypdf.__version__, 'pdfSha256': digest,
                                 'pageCount': len(reader.pages), 'pages': pages}, ensure_ascii=True))


if __name__ == '__main__':
    main(sys.argv)
