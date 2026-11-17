#!/usr/bin/env python3
"""Reproducible private-PDF verifier for Wave 9-10 Tan Bien supporting-star sources (OD-SRC-TB-01 compliant)."""

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
AUDIT_PATH = Path(__file__).resolve().parent / 'audit-matrix.json'
W9_PATH = ROOT / 'docs/knowledge/research/phutinh-sources-wave9/sources.authored.json'
W10_PATH = ROOT / 'docs/knowledge/research/phutinh-sources-wave10/sources.authored.json'
EXPECTED_PDF_SHA256 = '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
EXPECTED_PAGE_COUNT = 277

HEADING_RE = re.compile(r'^\s*(\d+\.\d+(?:\.\d+)?)\.?\s+(.+?)\s*$')
BULLET_RE = re.compile(r'^\s*[-+\u2022]\s*([^:]+):(.*)$')
CATEGORIES = (
    'VERIFIED_INDIVIDUAL',
    'VERIFIED_GROUP',
    'VERIFIED_CONDITIONAL',
    'REQUIRES_HUMAN_ADJUDICATION',
    'INSUFFICIENT_EVIDENCE',
    'MISATTRIBUTED',
)


def sha_str(text: str) -> str:
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def load_metadata():
    audit_raw = AUDIT_PATH.read_text(encoding='utf-8')
    if not audit_raw.isascii():
        raise ValueError('OD-SRC-TB-01 violation: audit-matrix.json must be strictly ASCII')
    audit = json.loads(audit_raw)
    w9 = json.loads(W9_PATH.read_text(encoding='utf-8'))
    w10 = json.loads(W10_PATH.read_text(encoding='utf-8'))
    return audit, w9['records'], w10['records']


def check_metadata() -> dict:
    audit, w9_records, w10_records = load_metadata()
    expected = [(9, r) for r in w9_records] + [(10, r) for r in w10_records]
    if len(expected) != 126:
        raise ValueError(f'Expected 126 source records across Wave 9+10, found {len(expected)}')
    rows = audit.get('records', [])
    if len(rows) != 126:
        raise ValueError(f'Expected 126 audit records, found {len(rows)}')

    expected_by_key = {(w, r['cell']): r for w, r in expected}
    seen_cells = set()
    counts = {cat: 0 for cat in CATEGORIES}

    for row in rows:
        cell = row['cell']
        if cell in seen_cells:
            raise ValueError(f'Duplicate audit record for cell {cell}')
        seen_cells.add(cell)
        src = expected_by_key.get((row['wave'], cell))
        if src is None:
            raise ValueError(f'Audit row does not match Wave 9/10 record: wave={row["wave"]} cell={cell}')
        for field in ('starId', 'palaceId', 'chapter', 'page', 'section', 'kind', 'attribution'):
            if row[field] != src[field]:
                raise ValueError(f'Field mismatch {field} for {cell}')
        if row['recordedHeadingSha256'] != src['headingSha256']:
            raise ValueError(f'headingSha256 mismatch for {cell}')
        if row['recordedBodySha256'] != src['bodySha256']:
            raise ValueError(f'bodySha256 mismatch for {cell}')
        if not re.fullmatch(r'[a-f0-9]{64}', row['exactSingleSpanBodySha256']):
            raise ValueError(f'Invalid exactSingleSpanBodySha256 for {cell}')
        cat = row['auditCategory']
        if cat not in counts:
            raise ValueError(f'Unknown auditCategory {cat} for {cell}')
        counts[cat] += 1

    if audit['summary']['countsByCategory'] != counts:
        raise ValueError(f'Summary counts mismatch: {audit["summary"]["countsByCategory"]} != {counts}')
    if audit['summary']['retractionsRequired'] != ['hoa_cai:no_boc', 'hong_loan:no_boc']:
        raise ValueError(f'Unexpected retractionsRequired: {audit["summary"]["retractionsRequired"]}')
    return {'status': 'METADATA_OK', 'totalRecords': len(rows), 'countsByCategory': counts}


def extract_spans(lines: list[str], match_idx: int, kind: str) -> tuple[str, str]:
    if kind == 'NUMBERED_GROUP_HEADING':
        body_lines = []
        for nxt in lines[match_idx + 1 : match_idx + 6]:
            if HEADING_RE.match(nxt):
                break
            if nxt.strip():
                body_lines.append(nxt.strip())
        recorded_body = ' '.join(body_lines)

        single_lines = []
        for nxt in lines[match_idx + 1 :]:
            s = nxt.strip()
            if not s:
                continue
            if HEADING_RE.match(nxt) or s.isdigit():
                break
            single_lines.append(s)
            if len(single_lines) >= 12:
                break
        exact_single_body = ' '.join(single_lines)
        return recorded_body, exact_single_body

    if kind == 'SECTION_6_2_1_BULLET':
        bm = BULLET_RE.match(lines[match_idx])
        if bm is None:
            raise ValueError('Matched line is not a 6.2.1 bullet')
        nxt_line = lines[match_idx + 1] if match_idx + 1 < len(lines) else ''
        recorded_body = (bm.group(2) + ' ' + nxt_line).strip()

        single_parts = [bm.group(2).strip()]
        for nxt in lines[match_idx + 1 :]:
            s = nxt.strip()
            if not s or HEADING_RE.match(nxt) or BULLET_RE.match(nxt) or s.isdigit():
                break
            single_parts.append(s)
        exact_single_body = ' '.join(p for p in single_parts if p)
        return recorded_body, exact_single_body

    raise ValueError(f'Unsupported kind: {kind}')


def verify_pdf(pdf_path: Path) -> dict:
    try:
        from pypdf import PdfReader
    except ImportError as exc:
        raise RuntimeError('pypdf is required for --pdf verification') from exc

    if not pdf_path.is_file():
        raise FileNotFoundError(f'PDF not found: {pdf_path}')
    actual_sha = hashlib.sha256(pdf_path.read_bytes()).hexdigest()
    if actual_sha != EXPECTED_PDF_SHA256:
        raise ValueError(f'PDF SHA-256 mismatch: {actual_sha} != {EXPECTED_PDF_SHA256}')

    reader = PdfReader(str(pdf_path))
    if len(reader.pages) != EXPECTED_PAGE_COUNT:
        raise ValueError(f'Page count mismatch: {len(reader.pages)} != {EXPECTED_PAGE_COUNT}')

    meta = check_metadata()
    audit, _, _ = load_metadata()
    page_cache: dict[int, list[str]] = {}

    for row in audit['records']:
        pno = row['page']
        if pno not in page_cache:
            page_cache[pno] = (reader.pages[pno - 1].extract_text() or '').splitlines()
        lines = page_cache[pno]
        match_idx = next(
            (i for i, line in enumerate(lines) if sha_str(line.strip()) == row['recordedHeadingSha256']),
            None,
        )
        if match_idx is None:
            raise ValueError(f'Heading SHA-256 not found on page {pno} for {row["cell"]}')
        recorded_body, exact_single_body = extract_spans(lines, match_idx, row['kind'])
        if sha_str(recorded_body) != row['recordedBodySha256']:
            raise ValueError(f'recordedBodySha256 mismatch on page {pno} for {row["cell"]}')
        if sha_str(exact_single_body) != row['exactSingleSpanBodySha256']:
            raise ValueError(f'exactSingleSpanBodySha256 mismatch on page {pno} for {row["cell"]}')

    return {
        'status': 'PDF_VERIFIED_ALL_126',
        'pdfSha256': actual_sha,
        'pageCount': len(reader.pages),
        'verifiedRecords': meta['totalRecords'],
        'countsByCategory': meta['countsByCategory'],
    }


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description='Verify Wave 9-10 Tan Bien audit matrix.')
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--metadata-check', action='store_true', help='Offline ASCII and cross-wave metadata checks')
    mode.add_argument('--pdf', type=Path, help='Path to local hash-verified Tu-vi-dau-so.pdf (never committed)')
    args = parser.parse_args(argv)

    result = check_metadata() if args.metadata_check else verify_pdf(args.pdf)
    print(json.dumps(result, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
