#!/usr/bin/env python3
"""Recover six previously pinned private contexts; grants no source/release authority."""
import hashlib
import io
import json
import os
from pathlib import Path
import sys

import fitz  # PyMuPDF 1.26.6; parser version and input bytes are pinned below.
import pypdf  # The two original section captures pin pypdf 6.10.0.

PDF_SHA256 = '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
ROWS = [
    ('thai_tue', 47, 7, 20, 10, '3559420875a47988e47a4b9e69e4788391027aa16d5983184c6ef07fb47c3764'),
    ('quan_phu_f9', 47, 29, 38, None, 'ab71978ba15268134bba46d2878dfd98cab974907a505cee74342bce53b85e6b'),
    ('dau_quan', 46, 4, 10, None, 'f049315b0e8b70e336d8c7a7242d044d34d25a79014f5768df802656a354f499'),
    ('pha_toai', 46, 25, 29, None, '337f3c953d4f11d5ee99d9af4c94c4ef7ec819f957f3b74c3ed7de784927020c'),
]

def recover(pdf_path, root):
    if pypdf.__version__ != '6.10.0':
        raise ValueError('PARSER_VERSION_MISMATCH: use pypdf 6.10.0')
    if fitz.VersionBind != '1.26.6':
        raise ValueError('PARSER_VERSION_MISMATCH: use PyMuPDF 1.26.6')
    raw = Path(pdf_path).read_bytes()
    if hashlib.sha256(raw).hexdigest() != PDF_SHA256:
        raise ValueError('PDF_HASH_MISMATCH')
    document = fitz.open(stream=raw, filetype='pdf')
    if len(document) != 277:
        raise ValueError('PDF_PAGE_COUNT')
    # Reject existing symlink components before creating ignored directories.
    directory = root
    for component in ['.b3', 'ai-review', 'source-context']:
        directory = directory / component
        if directory.is_symlink():
            raise ValueError('OUTPUT_SYMLINK')
        directory.mkdir(mode=0o700, exist_ok=True)
    extracted = []
    for star_id, page, start, end, join_at, digest in ROWS:
        lines = [line.strip() for line in document[page - 1].get_text().splitlines()][start - 1:end]
        if join_at is not None:
            # Reproduce the retained parser's one line wrap; no word or punctuation changes.
            lines[join_at:join_at + 2] = [' '.join(lines[join_at:join_at + 2])]
        text = '\n'.join(lines).encode('utf-8')
        if hashlib.sha256(text).hexdigest() != digest:
            raise ValueError('CONTEXT_HASH:' + star_id)
        extracted.append((star_id, digest, text))
    reader = pypdf.PdfReader(io.BytesIO(raw))
    for star_id, page, heading, next_heading, digest in [
        ('thien_tai', 46, '3.56.', None, '152933c7ba2d1b3f6d4ff075d69be5f2dc5daf97e290fbb107df6f99ad2d329c'),
        ('giai_than', 45, '3.47.', '3.48.', '05316a7e2b303d7daf281a89578efb7156074255d3433284d6b722a3207a1bda'),
    ]:
        text = reader.pages[page - 1].extract_text().replace('\r\n', '\n')
        text = text[text.index(heading):]
        if next_heading is not None:
            text = text[:text.index(next_heading)]
        data = text.strip().encode('utf-8')
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError('CONTEXT_HASH:' + star_id)
        extracted.append((star_id, digest, data))
    results = []
    for star_id, digest, text in extracted:
        target = directory / (digest + '.txt')
        if os.path.lexists(target):
            if target.is_symlink() or not target.is_file() or target.stat().st_nlink != 1 or target.read_bytes() != text:
                raise ValueError('OUTPUT_CONFLICT:' + star_id)
        else:
            fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, 'O_NOFOLLOW', 0), 0o600)
            with os.fdopen(fd, 'wb') as stream:
                stream.write(text)
        results.append({'starId': star_id, 'contextSha256': digest})
    return {'verification': 'BYTE_AND_PARSED_TEXT_INTEGRITY_ONLY', 'sourceAuthentication': 'UNRESOLVED',
            'rights': 'UNRESOLVED', 'review': 'REVIEW_NOT_PERFORMED', 'recovered': results,
            'notRecovered': ['thieu_am', 'tuong_quan']}

if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python3 scripts/release/recover-supporting-held-context.py PRIVATE_PDF_PATH')
    print(json.dumps(recover(sys.argv[1], Path(__file__).resolve().parents[2]), ensure_ascii=False, indent=2))
