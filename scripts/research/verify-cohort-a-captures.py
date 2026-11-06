"""Verify bounded UTF-8 captures against complete original context.

Requires pypdf 6.10.0 and the registered PDF supplied locally. This verifies
bytes/locators, not editorial fidelity, source authentication or rights.
"""
import hashlib
import json
import re
import sys
from pathlib import Path
import pypdf

root = Path(__file__).resolve().parents[2]
directory = "docs/engineering/release-preparation/cohort-a-tai-giai-canonical"
data = json.loads((root / directory / "registration.json").read_text())
if len(sys.argv) != 2 or pypdf.__version__ != "6.10.0":
    raise SystemExit("Supply original PDF; requires pypdf 6.10.0")
sha = lambda s: hashlib.sha256(s).hexdigest()
pdf = Path(sys.argv[1])
expected_pdf = "941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458"
if sha(pdf.read_bytes()) != expected_pdf:
    raise SystemExit("PDF_PIN_MISMATCH")
reader = pypdf.PdfReader(pdf)
specs = {
    "TAI": (46, "3.56", None, 5, "152933c7ba2d1b3f6d4ff075d69be5f2dc5daf97e290fbb107df6f99ad2d329c"),
    "GIAI": (45, "3.47", "3.48", 3, "05316a7e2b303d7daf281a89578efb7156074255d3433284d6b722a3207a1bda"),
}
expected_keys = {"T1_TAI_HEADER", "T1_GIAI_HEADER", "T1_GIAI_PLACEMENT"}
expected_keys |= {f"T1_TAI_C{i}" for i in range(1, 6)} | {f"T1_GIAI_C{i}" for i in range(1, 4)}
if set(data["sources"]) != expected_keys:
    raise SystemExit("CAPTURE_COHORT_MISMATCH")
for key, source in data["sources"].items():
    if key == "T1_GIAI_PLACEMENT":
        expected_path = "docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-an-giai.txt"
    else:
        stem = "tai" if key.startswith("T1_TAI_") else "giai"
        expected_path = directory + f"/evidence/t1-{stem}-anchors.txt"
    if source["path"] != expected_path:
        raise SystemExit("UNSAFE_OR_WRONG_CAPTURE_PATH")
    capture = (root / expected_path).read_text().replace("\r\n", "\n")
    if sha(capture.encode()) != source["fileLfSha256"]:
        raise SystemExit("CAPTURE_FILE_PIN_MISMATCH")
    if key == "T1_GIAI_PLACEMENT":
        continue
    family = "TAI" if key.startswith("T1_TAI_") else "GIAI"
    page, heading, next_heading, count, section_hash = specs[family]
    capture_lines = capture.splitlines()
    if len(capture_lines) != count + 1 or any(not anchor.strip() for anchor in capture_lines):
        raise SystemExit("EMPTY_OR_INCOMPLETE_ANCHOR_CAPTURE")
    raw = reader.pages[page - 1].extract_text().replace("\r\n", "\n")
    start = raw.index(heading)
    section = raw[start:raw.index(next_heading, start) if next_heading else None].strip()
    clauses = [s.strip() for s in re.split(r"(?m)^- ", section)[1:]]
    index = 0 if key.endswith("HEADER") else int(key.rsplit("C", 1)[1])
    context = source["originalContext"]
    if len(clauses) != count or sha(section.encode()) != section_hash:
        raise SystemExit("COMPLETE_SOURCE_SCOPE_MISMATCH")
    if context["pdfSha256"] != expected_pdf or context["pdfPage1Based"] != page or context["section"] != heading or context["sectionLfSha256"] != section_hash or context["clauseIndex"] != index:
        raise SystemExit("ORIGINAL_CONTEXT_LOCATOR_MISMATCH")
    original = section.split("\n", 1)[0].rstrip() if index == 0 else clauses[index - 1]
    anchor = capture_lines[index]
    offset = context["anchorCodepointOffset"]
    if type(offset) is not int or offset < 0 or offset + len(anchor) > len(original):
        raise SystemExit("INVALID_ANCHOR_CODEPOINT_OFFSET")
    if sha(original.encode()) != context["clauseLfSha256"] or original[offset:offset + len(anchor)] != anchor:
        raise SystemExit("ORIGINAL_ANCHOR_MISMATCH")
    if source["captureScope"] != "VERBATIM_MINIMAL_ANCHOR_NOT_COMPLETE_SOURCE_CLAUSE" or "FULL_ORIGINAL_PDF_SECTION_REQUIRED" not in context["requirement"]:
        raise SystemExit("FALSE_CAPTURE_COMPLETENESS_OR_FIDELITY")

def locators(value):
    if isinstance(value, dict):
        if "source" in value and "startLine" in value:
            yield value
        for child in value.values():
            yield from locators(child)
    elif isinstance(value, list):
        for child in value:
            yield from locators(child)

for locator in locators(data["records"]):
    if locator["source"] not in data["sources"]:
        raise SystemExit("UNDECLARED_CAPTURE_SOURCE")
    source = data["sources"][locator["source"]]
    lines = (root / source["path"]).read_text().replace("\r\n", "\n").rstrip("\n").split("\n")
    start, end = locator["startLine"], locator["endLine"]
    if type(start) is not int or type(end) is not int or start < 1 or end < start or end > len(lines):
        raise SystemExit("INVALID_CANONICAL_LOCATOR_RANGE")
    span = "\n".join(lines[start - 1:end])
    if sha(span.encode()) != locator["lfSha256"]:
        raise SystemExit("CANONICAL_UTF8_LOCATOR_MISMATCH")
print("PASS: both complete PDF scopes, all eight full clause hashes, ten bounded UTF-8 anchors and every canonical locator; no editorial approval")
