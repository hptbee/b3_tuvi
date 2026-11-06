"""Adversarial original-context controls; no tracked evidence is mutated."""
import contextlib
import copy
import io
import json
import hashlib
import os
from pathlib import Path
import runpy
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts/research/verify-cohort-a-captures.py"
REGISTRATION = ROOT / "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/registration.json"
PDF = os.environ.get("B3_COHORT_A_PDF")

@unittest.skipUnless(PDF and Path(PDF).is_file(), "NOT_RUN: supply B3_COHORT_A_PDF for actual original-context tests")
class OriginalContextTests(unittest.TestCase):
    def run_capture(self, change=None, files=None):
        original_read = Path.read_text
        value = json.loads(original_read(REGISTRATION))
        if change:
            change(value)
        def read(path, *args, **kwargs):
            if path == REGISTRATION:
                return json.dumps(value, ensure_ascii=False)
            return files[path] if files and path in files else original_read(path, *args, **kwargs)
        with patch.object(Path, "read_text", read), patch.object(sys, "argv", [str(SCRIPT), PDF]), contextlib.redirect_stdout(io.StringIO()) as output:
            runpy.run_path(str(SCRIPT), run_name="__main__")
        return output.getvalue()

    def test_complete_original_context_passes(self):
        self.assertIn("both complete PDF scopes", self.run_capture())

    def test_negative_bool_and_out_of_bounds_offsets_are_rejected(self):
        for key, bad in [("T1_TAI_C1", -48), ("T1_TAI_HEADER", False), ("T1_GIAI_C3", 100000)]:
            with self.subTest(key=key, offset=bad), self.assertRaisesRegex(SystemExit, "INVALID_ANCHOR_CODEPOINT_OFFSET"):
                self.run_capture(lambda d: d["sources"][key]["originalContext"].update(anchorCodepointOffset=bad))

    def test_missing_clause_or_borrowed_context_is_rejected(self):
        for change in [lambda d: d["sources"].pop("T1_TAI_C5"), lambda d: d["sources"]["T1_TAI_C1"]["originalContext"].update(clauseIndex=2)]:
            with self.assertRaisesRegex(SystemExit, "CAPTURE_COHORT_MISMATCH|ORIGINAL_CONTEXT_LOCATOR_MISMATCH"):
                self.run_capture(change)

    def test_full_context_requirement_cannot_be_promoted_away(self):
        with self.assertRaisesRegex(SystemExit, "FALSE_CAPTURE_COMPLETENESS_OR_FIDELITY"):
            self.run_capture(lambda d: d["sources"]["T1_GIAI_C3"]["originalContext"].update(requirement="ANCHORS_ARE_SUFFICIENT"))

    def test_canonical_ranges_cannot_use_python_negative_or_bool_indices(self):
        for start, end in [(-5, -5), (0, 0), (3, 2), (1, 9999), (False, 1)]:
            with self.subTest(start=start, end=end), self.assertRaisesRegex(SystemExit, "INVALID_CANONICAL_LOCATOR_RANGE"):
                self.run_capture(lambda d: d["records"][0]["themes"][0]["evidence"][0].update(startLine=start, endLine=end))

    def test_empty_anchor_cannot_pass_with_consistently_rewritten_hashes(self):
        source = ROOT / "docs/engineering/release-preparation/cohort-a-tai-giai-canonical/evidence/t1-tai-anchors.txt"
        lines = source.read_text().splitlines()
        lines[1] = ""
        text = "\n".join(lines) + "\n"
        digest = hashlib.sha256(text.encode()).hexdigest()
        def change(data):
            for key, definition in data["sources"].items():
                if key.startswith("T1_TAI_"):
                    definition["fileLfSha256"] = digest
            def rewrite(value):
                if isinstance(value, dict):
                    if value.get("source") == "T1_TAI_C1" and "startLine" in value:
                        value["lfSha256"] = hashlib.sha256(b"").hexdigest()
                    for child in value.values():
                        rewrite(child)
                elif isinstance(value, list):
                    for child in value:
                        rewrite(child)
            rewrite(data["records"])
        with self.assertRaisesRegex(SystemExit, "EMPTY_OR_INCOMPLETE_ANCHOR_CAPTURE"):
            self.run_capture(change, {source: text})

if __name__ == "__main__":
    unittest.main()
