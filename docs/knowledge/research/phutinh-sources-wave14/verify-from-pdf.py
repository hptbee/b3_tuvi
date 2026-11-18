#!/usr/bin/env python3
"""Reproducible metadata, classical-excerpt LF-SHA-256, and optional PDF span verifier for Wave 14 (OD-SRC-TB-01 compliant)."""

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
DIR = Path(__file__).resolve().parent
SRC_PATH = DIR / 'sources.authored.json'
EXPECTED_PDF_SHA256 = '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
EXPECTED_PAGE_COUNT = 277
P0_RETRACTED = {'hoa_cai:no_boc', 'hong_loan:no_boc'}


def sha_str(text: str) -> str:
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def sha_lf_bytes(raw_bytes: bytes) -> str:
    return hashlib.sha256(raw_bytes.replace(b'\r\n', b'\n')).hexdigest()


def check_repo_span(rel: str, file_sha: str, line_start: int, line_end: int, expected_sha: str) -> None:
    target = ROOT / rel
    if not target.is_file():
        raise FileNotFoundError(f'Classical excerpt not found: {target}')
    raw_bytes = target.read_bytes()
    actual_lf_sha = sha_lf_bytes(raw_bytes)
    if actual_lf_sha != file_sha:
        raise ValueError(f'LF SHA-256 mismatch for {rel}: {actual_lf_sha} != {file_sha}')
    lines = raw_bytes.replace(b'\r\n', b'\n').decode('utf-8').splitlines()
    if line_start < 1 or line_end < line_start or line_end > len(lines):
        raise ValueError(f'Lines {line_start}-{line_end} out of range for {rel}')
    span_text = '\n'.join(lines[line_start - 1 : line_end])
    actual_span_sha = sha_str(span_text)
    if actual_span_sha != expected_sha:
        raise ValueError(f'Span {rel}:L{line_start}-{line_end} sha256 mismatch: {actual_span_sha} != {expected_sha}')


def check_metadata() -> dict:
    raw = SRC_PATH.read_text(encoding='utf-8')
    if not re.fullmatch(r'[\x09\x0a\x0d\x20-\x7e]+', raw):
        raise ValueError('OD-SRC-TB-01 violation: sources.authored.json must remain strictly printable ASCII')
    doc = json.loads(raw)
    if doc.get('records') != []:
        raise ValueError(f'Expected 0 new Wave 14 records, found {len(doc.get("records", []))}')
    exhausted = doc.get('exhaustedNoSourceCells', [])
    if len(exhausted) != 475:
        raise ValueError(f'Expected 475 exhausted NO_SOURCE cells, found {len(exhausted)}')
    cells = {e['cell'] for e in exhausted}
    if len(cells) != 475:
        raise ValueError('Duplicate exhausted cell IDs')
    if not P0_RETRACTED.issubset(cells):
        raise ValueError('P0 retracted cells missing from NO_SOURCE set')

    classical_spans = doc.get('s3ClassicalSpans', [])
    for span in classical_spans:
        check_repo_span(
            span['file'],
            span['fileLfSha256'],
            int(span['lineStart']),
            int(span['lineEnd']),
            span['spanLfSha256'],
        )

    for nm in doc.get('s1NearMisses', []):
        if not re.fullmatch(r'[a-f0-9]{64}', nm['spanSha256Hex']):
            raise ValueError(f'Invalid s1NearMisses SHA-256 on {nm["id"]}')
    for trap in doc.get('s2TrapDisproofs', []):
        for loc in trap.get('locators', []):
            if not re.fullmatch(r'[a-f0-9]{64}', loc['sha256']):
                raise ValueError(f'Invalid s2TrapDisproofs SHA-256 on {trap["id"]}')

    return {
        'status': 'METADATA_OK',
        'netNewRecords': 0,
        'exhaustedNoSourceCells': len(exhausted),
        's1NearMissesCount': len(doc.get('s1NearMisses', [])),
        's2TrapDisproofsCount': len(doc.get('s2TrapDisproofs', [])),
        's3ClassicalSpansVerified': len(classical_spans),
    }


def verify_pdf(pdf_path: Path) -> dict:
    from pypdf import PdfReader

    meta = check_metadata()
    if not pdf_path.is_file():
        raise FileNotFoundError(f'PDF not found: {pdf_path}')
    actual_sha = hashlib.sha256(pdf_path.read_bytes()).hexdigest()
    if actual_sha != EXPECTED_PDF_SHA256:
        raise ValueError(f'PDF SHA-256 mismatch: {actual_sha}')
    reader = PdfReader(str(pdf_path))
    if len(reader.pages) != EXPECTED_PAGE_COUNT:
        raise ValueError(f'Page count mismatch: {len(reader.pages)}')

    doc = json.loads(SRC_PATH.read_text(encoding='ascii'))
    cache: dict[int, list[str]] = {}

    def lines_of(p: int) -> list[str]:
        if p not in cache:
            cache[p] = (reader.pages[p - 1].extract_text() or '').splitlines()
        return cache[p]

    s1_verified = 0
    for nm in doc['s1NearMisses']:
        plines = lines_of(nm['page'])
        ls, le = int(nm['lineStart']), int(nm['lineEnd'])
        raw_join = '\n'.join(plines[ls - 1 : le])
        strip_space = ' '.join(l.strip() for l in plines[ls - 1 : le])
        if sha_str(raw_join) != nm['spanSha256Hex'] and sha_str(strip_space) != nm['spanSha256Hex']:
            raise ValueError(f'S1 PDF span hash mismatch on {nm["id"]}')
        s1_verified += 1

    s2_verified = 0
    for trap in doc['s2TrapDisproofs']:
        for loc in trap['locators']:
            plines = lines_of(loc['page'])
            ls, le = int(loc['lineStart']), int(loc['lineEnd'])
            raw_join = '\n'.join(plines[ls - 1 : le])
            strip_space = ' '.join(l.strip() for l in plines[ls - 1 : le])
            if sha_str(raw_join) != loc['sha256'] and sha_str(strip_space) != loc['sha256']:
                raise ValueError(f'S2 PDF locator hash mismatch on {trap["id"]} p.{loc["page"]}')
            s2_verified += 1

    return {
        **meta,
        'status': 'PDF_AND_CLASSICAL_VERIFIED',
        's1PdfSpansVerified': s1_verified,
        's2PdfLocatorsVerified': s2_verified,
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--metadata-check', action='store_true')
    parser.add_argument('--pdf', type=Path)
    args = parser.parse_args()
    if args.pdf:
        print(json.dumps(verify_pdf(args.pdf), indent=2))
    elif args.metadata_check:
        print(json.dumps(check_metadata(), indent=2))
    else:
        parser.error('Pass --metadata-check or --pdf <path>')
        sys.exit(2)
