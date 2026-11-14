#!/usr/bin/env python3
"""Reproduce this exact bounded working-edition section; grants no authentication."""
import argparse
import hashlib
from pathlib import Path
import pypdf
PDF_SHA256 = '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
SECTION_SHA256 = '05316a7e2b303d7daf281a89578efb7156074255d3433284d6b722a3207a1bda'
p = argparse.ArgumentParser()
p.add_argument('pdf')
p.add_argument('--write', action='store_true')
a = p.parse_args()
if pypdf.__version__ != '6.10.0':
    raise SystemExit('REQUIRE_PYPDF_6_10_0')
raw = Path(a.pdf).read_bytes()
if hashlib.sha256(raw).hexdigest() != PDF_SHA256:
    raise SystemExit('PDF_HASH_MISMATCH')
page = pypdf.PdfReader(a.pdf).pages[44].extract_text().replace('\r\n', '\n')
section = page[page.index('3.47.'):page.index('3.48.')].strip().encode('utf-8')
if hashlib.sha256(section).hexdigest() != SECTION_SHA256:
    raise SystemExit('SECTION_HASH_MISMATCH')
target = Path(__file__).parent / 'evidence/t1-section-3.47.txt'
if a.write:
    target.write_bytes(section)
elif target.read_bytes() != section:
    raise SystemExit('CAPTURE_MISMATCH')
print('Exact five-line section matches; original trailing spaces and no terminal LF preserved.')
