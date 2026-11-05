"""Read-only source reconstruction; supply the independently downloaded PDF.

Requires pypdf==6.10.0. Does not download, authenticate or authorize reproduction.
Only the 40-word Quốc Ấn entry is retained; other sections have metadata hashes.
"""
import hashlib
import json
import sys
from pathlib import Path
import pypdf

root = Path(__file__).resolve().parents[2]
packet = root / "docs/engineering/release-preparation/supporting-blessing-1"
audit = json.loads((packet / "source-audit.json").read_text())
if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 scripts/research/verify-supporting-blessing-source.py /path/to/downloaded.pdf")
if pypdf.__version__ != "6.10.0":
    raise SystemExit("Extractor version must be pypdf 6.10.0; do not silently repin")
pdf = Path(sys.argv[1])
digest = lambda value: hashlib.sha256(value).hexdigest()
if digest(pdf.read_bytes()) != audit["pdfSha256"]:
    raise SystemExit("PDF_PIN_MISMATCH")
reader = pypdf.PdfReader(pdf)
for row in audit["sections"]:
    text = reader.pages[row["pdfPage1Based"] - 1].extract_text().replace("\r\n", "\n")
    start = text.index(row["section"])
    text = text[start:text.index(row["nextHeading"], start)].strip()
    if digest(text.encode()) != row["sectionLfSha256"]:
        raise SystemExit("SECTION_PIN_MISMATCH: " + row["section"])
    if row["starIds"] == ["quoc_an"] and (packet / "evidence/t1-quoc-an.txt").read_text() != "\n".join(line.rstrip() for line in text.splitlines()) + "\n":
        raise SystemExit("RETAINED_EXCERPT_MISMATCH")
print("PASS: PDF, four section pins and retained Quốc Ấn excerpt; not source authentication or editorial approval")
