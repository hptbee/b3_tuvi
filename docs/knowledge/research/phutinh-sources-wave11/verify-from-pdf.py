#!/usr/bin/env python3
"""Reproducible private-PDF verifier for Wave 11 Tan Bien supporting-star sources (OD-SRC-TB-01 compliant)."""

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

SRC_PATH = Path(__file__).resolve().parent / 'sources.authored.json'
EXPECTED_PDF_SHA256 = '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
EXPECTED_PAGE_COUNT = 277

HEADING_RE = re.compile(r'^\s*(\d+\.\d+(?:\.\d+)?)\.?\s+(.+?)\s*$')
FOOTER_RE = re.compile(r'^-\d+-$')


def sha_str(text: str) -> str:
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def is_boilerplate(line: str) -> bool:
    s = line.strip()
    return (not s) or bool(FOOTER_RE.match(s)) or sha_str(s) == 'c1cfbd135a801e0f4097f7c9df0f679b6f0f0f8e1a6cf6eb26f73e470e4dc45e' or s.isdigit()


def check_metadata() -> dict:
    raw = SRC_PATH.read_text(encoding='utf-8')
    if not raw.isascii():
        raise ValueError('OD-SRC-TB-01 violation: sources.authored.json must be strictly ASCII')
    doc = json.loads(raw)
    records = doc.get('records', [])
    if len(records) != 47:
        raise ValueError(f'Expected 47 Wave 11 records, found {len(records)}')
    seen = set()
    for r in records:
        if r['cell'] in seen:
            raise ValueError(f'Duplicate cell {r["cell"]}')
        seen.add(r['cell'])
    return {'status': 'METADATA_OK', 'totalRecords': len(records)}


def verify_pdf(pdf_path: Path) -> dict:
    from pypdf import PdfReader

    if not pdf_path.is_file():
        raise FileNotFoundError(f'PDF not found: {pdf_path}')
    actual_sha = hashlib.sha256(pdf_path.read_bytes()).hexdigest()
    if actual_sha != EXPECTED_PDF_SHA256:
        raise ValueError(f'PDF SHA-256 mismatch: {actual_sha}')
    reader = PdfReader(str(pdf_path))
    if len(reader.pages) != EXPECTED_PAGE_COUNT:
        raise ValueError(f'Page count mismatch: {len(reader.pages)}')

    raw = SRC_PATH.read_text(encoding='utf-8')
    if not raw.isascii():
        raise ValueError('OD-SRC-TB-01 violation')
    records = json.loads(raw)['records']
    cache: dict[int, list[str]] = {}

    def lines_of(p: int) -> list[str]:
        if p not in cache:
            cache[p] = (reader.pages[p - 1].extract_text() or '').splitlines()
        return cache[p]

    # Identify exact header sha once from any page footer+header line (line starting 'Van Dang...' via page 2)
    header_sha = sha_str(lines_of(121)[1].strip())

    def skip_line(l: str) -> bool:
        s = l.strip()
        return (not s) or bool(FOOTER_RE.match(s)) or sha_str(s) == header_sha or s.isdigit()

    for r in records:
        pno = r['page']
        lines = lines_of(pno)
        idx = next((i for i, l in enumerate(lines) if sha_str(l.strip()) == r['headingSha256']), None)
        if idx is None:
            raise ValueError(f'Heading hash not found on p.{pno} for {r["cell"]}')
        kind = r['kind']
        if kind in ('NUMBERED_GROUP_HEADING', 'NUMBERED_INDIVIDUAL_HEADING'):
            parts = []
            hit_next = False
            for nxt in lines[idx + 1:]:
                if HEADING_RE.match(nxt):
                    hit_next = True
                    break
                if not skip_line(nxt):
                    parts.append(nxt.strip())
            if not hit_next and pno < len(reader.pages):
                for nxt in lines_of(pno + 1):
                    if HEADING_RE.match(nxt):
                        break
                    if not skip_line(nxt):
                        parts.append(nxt.strip())
            body = ' '.join(parts)
        elif kind in ('CH3_EXPLICIT_PALACE_BULLET', 'SECTION_6_2_1_BULLET'):
            h = lines[idx].strip()
            parts = [h[h.find(':') + 1:].strip()]
            for nxt in lines[idx + 1:]:
                s = nxt.strip()
                if not s or skip_line(nxt) or HEADING_RE.match(nxt) or s.startswith('-') or s.startswith('+'):
                    break
                parts.append(s)
            body = ' '.join(p for p in parts if p)
        elif kind == 'SECTION_4_2_24_SUBSECTION_BULLET':
            parts = [lines[idx].strip()]
            for nxt in lines[idx + 1:]:
                s = nxt.strip()
                if not s or skip_line(nxt) or HEADING_RE.match(nxt) or s.startswith('+'):
                    break
                parts.append(s)
            body = ' '.join(parts)
        else:
            raise ValueError(f'Unknown kind {kind}')

        if sha_str(body) != r['bodySha256']:
            raise ValueError(f'Body hash mismatch on p.{pno} for {r["cell"]}')

    return {'status': 'PDF_VERIFIED_ALL_47', 'pdfSha256': actual_sha, 'verifiedRecords': len(records)}


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description='Verify Wave 11 Tan Bien ASCII sources.')
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--metadata-check', action='store_true')
    mode.add_argument('--pdf', type=Path)
    args = parser.parse_args(argv)
    res = check_metadata() if args.metadata_check else verify_pdf(args.pdf)
    print(json.dumps(res, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
