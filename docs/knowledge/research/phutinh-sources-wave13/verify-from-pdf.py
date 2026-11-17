#!/usr/bin/env python3
"""Reproducible private-PDF and classical-excerpt verifier for Wave 13 sources (OD-SRC-TB-01 compliant)."""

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


def check_repo_span(rel: str, file_sha: str, lines_range: tuple[int, int], expected_sha: str) -> None:
    target = ROOT / rel
    if not target.is_file():
        raise FileNotFoundError(f'Classical excerpt not found: {target}')
    raw_bytes = target.read_bytes()
    actual_lf_sha = sha_lf_bytes(raw_bytes)
    if actual_lf_sha != file_sha:
        raise ValueError(f'LF SHA-256 mismatch for {rel}: {actual_lf_sha} != {file_sha}')
    lines = raw_bytes.replace(b'\r\n', b'\n').decode('utf-8').splitlines()
    start_ln, end_ln = lines_range
    if start_ln < 1 or end_ln < start_ln or end_ln > len(lines):
        raise ValueError(f'Lines {start_ln}-{end_ln} out of range for {rel}')
    span_text = '\n'.join(lines[start_ln - 1 : end_ln])
    actual_span_sha = sha_str(span_text)
    if actual_span_sha != expected_sha:
        raise ValueError(f'Span {rel}:L{start_ln}-{end_ln} sha256 mismatch: {actual_span_sha} != {expected_sha}')


def check_classical_record(rec: dict) -> None:
    rel = rec.get('file')
    if not rel:
        raise ValueError(f'Missing file for classical record {rec["cell"]}')
    check_repo_span(rel, rec['fileLfSha256'], (rec['line'], rec['line']), rec['headingSha256'])
    check_repo_span(rel, rec['fileLfSha256'], (rec['bodyStartLine'], rec['bodyEndLine']), rec['bodySha256'])
    for cspan in rec.get('corroboratingSpans', []):
        check_repo_span(
            cspan['file'],
            cspan['fileLfSha256'],
            (cspan['startLine'], cspan['endLine']),
            cspan['sha256'],
        )


def check_metadata() -> dict:
    raw = SRC_PATH.read_text(encoding='utf-8')
    if not raw.isascii():
        raise ValueError('OD-SRC-TB-01 violation: sources.authored.json must be strictly ASCII')
    doc = json.loads(raw)
    records = doc.get('records', [])
    if len(records) != 9:
        raise ValueError(f'Expected 9 Wave 13 records, found {len(records)}')
    seen = set()
    tb_count = 0
    cls_count = 0
    for r in records:
        cell = r['cell']
        if cell in seen:
            raise ValueError(f'Duplicate cell {cell}')
        if cell in P0_RETRACTED:
            raise ValueError(f'P0 retracted cell cannot be added: {cell}')
        seen.add(cell)
        if not re.fullmatch(r'[a-f0-9]{64}', r['headingSha256']) or not re.fullmatch(r'[a-f0-9]{64}', r['bodySha256']):
            raise ValueError(f'Invalid SHA-256 format on {cell}')
        if r.get('sourceId') == 'thai-thu-lang-tan-bien':
            tb_count += 1
            if r.get('pdfSha256') != EXPECTED_PDF_SHA256:
                raise ValueError(f'Unexpected pdfSha256 on {cell}')
        else:
            cls_count += 1
            check_classical_record(r)
    if tb_count != 4 or cls_count != 5:
        raise ValueError(f'Expected 4 Tan Bien + 5 Classical records, got {tb_count} + {cls_count}')
    return {
        'status': 'METADATA_OK',
        'totalRecords': len(records),
        'tanBienRecords': tb_count,
        'classicalRecords': cls_count,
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

    records = json.loads(SRC_PATH.read_text(encoding='ascii'))['records']
    cache: dict[int, list[str]] = {}

    def lines_of(p: int) -> list[str]:
        if p not in cache:
            cache[p] = (reader.pages[p - 1].extract_text() or '').splitlines()
        return cache[p]

    verified_tb = 0
    verified_cls = 0
    for r in records:
        if r.get('sourceId') != 'thai-thu-lang-tan-bien':
            check_classical_record(r)
            verified_cls += 1
            continue

        pno = r['page']
        plines = lines_of(pno)
        h_parts = [plines[ln - 1].strip() for ln in r['headingLines']]
        if sha_str(' '.join(h_parts)) != r['headingSha256']:
            raise ValueError(f'Heading hash mismatch on p.{pno} for {r["cell"]}')

        b_parts = []
        for sp in r['bodySpans']:
            splines = lines_of(sp['page'])
            for ln in sp['lines']:
                b_parts.append(splines[ln - 1].strip())
        if sha_str(' '.join(b_parts)) != r['bodySha256']:
            raise ValueError(f'Body hash mismatch on p.{pno} for {r["cell"]}')

        for extra_group in ('palaceScopeSpans', 'definitionSpans'):
            for sp in r.get(extra_group, []):
                splines = lines_of(sp['page'])
                sp_text = ' '.join(splines[ln - 1].strip() for ln in sp['lines'])
                if sha_str(sp_text) != sp['sha256']:
                    raise ValueError(f'{extra_group} hash mismatch p.{sp["page"]} for {r["cell"]}')
        verified_tb += 1

    return {
        'status': 'PDF_VERIFIED_ALL_4_PLUS_5_CLASSICAL',
        'pdfSha256': actual_sha,
        'verifiedRecords': meta['totalRecords'],
        'verifiedTanBien': verified_tb,
        'verifiedClassical': verified_cls,
    }


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description='Verify Wave 13 Tan Bien ASCII and classical excerpt sources.')
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--metadata-check', action='store_true')
    mode.add_argument('--pdf', type=Path)
    args = parser.parse_args(argv)
    res = check_metadata() if args.metadata_check else verify_pdf(args.pdf)
    print(json.dumps(res, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
