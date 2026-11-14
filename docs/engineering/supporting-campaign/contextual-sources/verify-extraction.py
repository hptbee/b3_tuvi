#!/usr/bin/env python3
"""Check small committed captures against externally supplied, hash-pinned PDF bytes."""
import hashlib
import json
import pathlib
import sys
import pypdf

folder = pathlib.Path(__file__).resolve().parent
manifest = json.loads((folder / 'sources.json').read_text(encoding='utf-8'))
if len(sys.argv) != 2:
    raise SystemExit('Usage: python3 verify-extraction.py /path/to/Tu-vi-dau-so.pdf')
pdf = pathlib.Path(sys.argv[1])
if hashlib.sha256(pdf.read_bytes()).hexdigest() != manifest['source']['pdfSha256']:
    raise SystemExit('SOURCE_PDF_HASH_MISMATCH')
if pypdf.__version__ != manifest['extraction']['version']:
    raise SystemExit('EXTRACTOR_VERSION_MISMATCH')
reader = pypdf.PdfReader(pdf)
if len(reader.pages) != manifest['source']['pdfPages']:
    raise SystemExit('SOURCE_PDF_PAGE_COUNT_MISMATCH')
for name, source in manifest['sources'].items():
    page = reader.pages[source['pdfPage1Based'] - 1].extract_text().replace('\r\n', '\n')
    capture = page[page.index(source['startText']):page.index(source['endTextExclusive'])].strip() + '\n'
    if hashlib.sha256(capture.encode('utf-8')).hexdigest() != source['fileLfSha256']:
        raise SystemExit('EXTRACTED_SPAN_MISMATCH:' + name)
    actual = (folder / 'evidence' / name).read_text(encoding='utf-8').replace('\r\n', '\n')
    if actual != capture:
        raise SystemExit('CAPTURE_BYTES_MISMATCH:' + name)
print('PASS: 3 captures reproduced from the pinned PDF; not source authentication or rights clearance.')
