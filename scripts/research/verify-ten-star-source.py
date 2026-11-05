"""Read-only PDF proof, not authentication, rights clearance or editorial approval.
Usage: python3 scripts/research/verify-ten-star-source.py /path/to/downloaded.pdf
Requires pypdf==6.10.0. Prints hashes/status only, not the copyrighted passages.
"""
import hashlib
import json
import re
import sys
from pathlib import Path
import pypdf

root = Path(__file__).resolve().parents[2]
audit = json.loads((root / "docs/engineering/release-preparation/supporting-ten-star-scope/source-audit.json").read_text())
if len(sys.argv) not in (2, 4) or pypdf.__version__ != "6.10.0":
    raise SystemExit("Supply PDF path, optionally zh/vi dictionary files; extractor must be pypdf 6.10.0")
pdf = Path(sys.argv[1])
sha = lambda value: hashlib.sha256(value).hexdigest()
expected_pdf = "941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458"
if audit["pdfSha256"] != expected_pdf or sha(pdf.read_bytes()) != expected_pdf:
    raise SystemExit("PDF_PIN_MISMATCH")
expected_keys = {"T1_THAI_TOA", "T1_QUAN_PHUC", "T1_GIAI", "T1_QUANG_QUY", "T1_TAI"}
if set(audit["sources"]) != expected_keys or any(r["sourceRef"] not in expected_keys for r in audit["records"]):
    raise SystemExit("MISSING_SOURCE_SCOPE")
quang_quy = audit["sources"]["T1_QUANG_QUY"]
if quang_quy["pdfPages1Based"] != [43, 44] or quang_quy["startHeading"] != "3.35" or quang_quy["endHeadingExclusive"] != "3.36":
    raise SystemExit("TRUNCATED_CROSSPAGE_SCOPE")
reader = pypdf.PdfReader(pdf)
for key, source in audit["sources"].items():
    raw = "\n".join(reader.pages[p - 1].extract_text().replace("\r\n", "\n") for p in source["pdfPages1Based"])
    start = raw.index(source["startHeading"])
    end = raw.index(source["endHeadingExclusive"], start) if source["endHeadingExclusive"] else len(raw)
    text = raw[start:end].strip()
    if sha(raw[start:].split("\n", 1)[0].rstrip().encode()) != source["headerLfSha256"]:
        raise SystemExit("HEADER_PIN_MISMATCH: " + key)
    if sha(text.encode()) != source["sectionLfSha256"]:
        raise SystemExit("SECTION_PIN_MISMATCH: " + key)
    if "clauses" in source:
        clauses = [p.strip() for p in re.split(r"(?m)^- ", text)[1:]]
        actual = [{"index": i + 1, "lfSha256": sha(v.encode())} for i, v in enumerate(clauses)]
        if actual != source["clauses"] or len(actual) != 5:
            raise SystemExit("CLAUSE_PIN_MISMATCH")
    if "placementScope" in source:
        loc = source["placementScope"]
        lines = (root / loc["path"]).read_text().replace("\r\n", "\n").split("\n")
        span = "\n".join(lines[loc["startLine"] - 1:loc["endLine"]])
        if sha(span.encode()) != loc["lfSha256"]:
            raise SystemExit("PLACEMENT_SPAN_MISMATCH")
names_path = root / "docs/engineering/release-preparation/supporting-ten-star-scope/modern-names.json"
if sha(names_path.read_bytes()) != audit["nameDictionary"]["fileLfSha256"]:
    raise SystemExit("NAME_MANIFEST_MISMATCH")
names = json.loads(names_path.read_text())
expected_ids = ["thien_quan", "thien_phuc", "tam_thai", "bat_toa", "giai_than", "thien_tai", "an_quang", "thien_quy"]
if [r["starId"] for r in audit["records"]] != expected_ids or [r["starId"] for r in names["rows"]] != expected_ids:
    raise SystemExit("NAME_COHORT_MISMATCH")
for record, row in zip(audit["records"], names["rows"]):
    correspondence = record["modernNameCorrespondence"]
    if correspondence["dictionaryKey"] != row["dictionaryKey"] or correspondence["nameHan"] != row["nameHan"]:
        raise SystemExit("AUDIT_NAME_CORRESPONDENCE_MISMATCH")
fixed_dictionary_pins = {
    "zh": "319a90e1752e45cf7da911d41e7ccf35b9defb8cec0e39294ef9f4a86b10f062",
    "vi": "5733ac862f38dc80af54e84321af04794381c976cd2946eeea12a92fe74cfb04",
}
if any(names["files"][locale]["sha256"] != pin for locale, pin in fixed_dictionary_pins.items()):
    raise SystemExit("NAME_SOURCE_PIN_MISMATCH")
if len(sys.argv) == 4:
    for locale, file in zip(("zh", "vi"), sys.argv[2:]):
        content = Path(file).read_bytes()
        if sha(content) != names["files"][locale]["sha256"]:
            raise SystemExit("NAME_DICTIONARY_PIN_MISMATCH")
        lines = content.decode().splitlines()
        for row in names["rows"]:
            line = lines[row[locale + "Line"] - 1]
            match = re.fullmatch(r"\s*" + row["dictionaryKey"] + r": '([^']+)',?\s*", line)
            if not match or match[1] != row["nameHan" if locale == "zh" else "nameVi"]:
                raise SystemExit("NAME_CORRESPONDENCE_MISMATCH")
    name_result = "8 modern bilingual name correspondences (not placement/meaning authority)"
else:
    name_result = "raw name dictionaries NOT_RUN; supply both files to verify"
print("PASS: original PDF, five complete scopes, five Thiên Tài clauses, Giải Thần span; " + name_result)
